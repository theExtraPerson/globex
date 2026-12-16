import { Injectable, BadRequestException, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from './providers/stripe.service';
import { FlutterwaveService } from './providers/flutterwave.service';
import { MomoService } from './providers/momo.service';
import {
  PaymentIntentCreateRequest,
  PaymentIntentResponse,
  CheckoutSessionCreateRequest,
  CheckoutSessionResponse,
  IPaymentProvider,
} from './interfaces/payment-provider.interface';
import { PaymentCurrency } from './dto/payment.dto';
import { PaymentStatus } from '@prisma/client';
import { RECEIPT_PREFIX } from '../common/domain';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private stripeService: StripeService,
    private flutterwaveService: FlutterwaveService,
    private momoService: MomoService,
  ) { }

  private getProvider(currency: string, providerHint?: string): IPaymentProvider {
    if (providerHint === 'MOMO') return this.momoService;
    if (providerHint === 'FLUTTERWAVE') return this.flutterwaveService;
    if (providerHint === 'STRIPE') return this.stripeService;

    // Default routing
    return currency === 'UGX' ? this.flutterwaveService : this.stripeService;
  }

  /**
   * Create a payment intent for direct charge
   */
  async createPaymentIntent(
    invoiceId: string,
    userId: string,
    amount: number,
    currency: PaymentCurrency,
    providerHint?: string,
    metadata?: Record<string, any>,
  ): Promise<PaymentIntentResponse> {
    const invoice = await this.validateInvoice(invoiceId, userId);
    const provider = this.getProvider(currency, providerHint);

    const intent = await provider.createPaymentIntent({
      amount,
      currency,
      invoiceId,
      customerId: userId,
      metadata: {
        userId,
        invoiceNumber: invoice.invoiceNumber,
        ...metadata,
      },
    });

    await this.prisma.payment.create({
      data: {
        invoiceId,
        userId,
        provider: providerHint || (currency === 'UGX' ? 'FLUTTERWAVE' : 'STRIPE'),
        transactionId: intent.id,
        amount,
        currency,
        status: PaymentStatus.PENDING,
        metadata: {
          clientSecret: intent.clientSecret,
          intentId: intent.id,
          ...metadata,
        },
      },
    });

    return intent;
  }

  /**
   * Create a checkout session for hosted payment page
   */
  async createCheckoutSession(
    invoiceId: string,
    userId: string,
    amount: number,
    currency: PaymentCurrency,
    customerEmail: string,
    successUrl: string,
    cancelUrl: string,
    providerHint?: string,
  ): Promise<CheckoutSessionResponse> {
    const invoice = await this.validateInvoice(invoiceId, userId);
    const provider = this.getProvider(currency, providerHint);

    const session = await provider.createCheckoutSession({
      invoiceId,
      amount,
      currency,
      customerId: userId,
      customerEmail,
      successUrl,
      cancelUrl,
      metadata: {
        userId,
        invoiceNumber: invoice.invoiceNumber,
      },
    });

    await this.prisma.payment.create({
      data: {
        invoiceId,
        userId,
        provider: providerHint || (currency === 'UGX' ? 'FLUTTERWAVE' : 'STRIPE'),
        transactionId: session.id,
        amount,
        currency,
        status: PaymentStatus.PENDING,
        metadata: {
          sessionId: session.id,
          url: session.url,
        },
      },
    });

    return session;
  }

  /**
   * Handle webhook from a payment provider
   */
  async handleWebhook(providerName: 'STRIPE' | 'FLUTTERWAVE' | 'MOMO', event: any): Promise<void> {
    const provider = this.getProvider('', providerName);
    const payload = provider.parseWebhookEvent(event);

    if (!payload) return;

    const payment = await this.prisma.payment.findFirst({
      where: { transactionId: payload.transactionId },
      include: { invoice: true },
    });

    if (!payment) {
      this.logger.warn(`Payment record not found for transaction ${payload.transactionId}`);
      return;
    }

    // Idempotency: duplicate webhook deliveries for an already-final state are no-ops
    const newStatus = payload.status.toUpperCase() as PaymentStatus;
    if (payment.status === newStatus && (newStatus === PaymentStatus.SUCCEEDED || newStatus === PaymentStatus.FAILED)) {
      return;
    }

    const currentMetadata = (payment.metadata as any) || {};

    // Receipt numbers are issued exactly once, on the first success.
    const receiptNumber =
      payload.status === 'succeeded' && !payment.receiptNumber
        ? await this.nextReceiptNumber()
        : undefined;

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: payload.status.toUpperCase() as PaymentStatus,
        ...(receiptNumber ? { receiptNumber } : {}),
        metadata: {
          ...currentMetadata,
          providerEvent: event.type || 'webhook',
          processedAt: new Date().toISOString(),
        },
      },
    });

    if (payload.status === 'succeeded') {
      await this.reconcileInvoiceAfterSuccess(payment.invoiceId, providerName);
    }

    if (payload.status === 'failed') {
      // Only flag the invoice as failed if nothing has actually settled yet
      const settled = await this.sumSucceededPayments(payment.invoiceId);
      if (settled <= 0) {
        await this.prisma.invoice.update({
          where: { id: payment.invoiceId },
          data: { status: 'PAYMENT_FAILED' },
        });
      }
    }
  }

  /**
   * Atomic receipt number (RCP-YYYY-XXXXX) via the shared Counter table.
   */
  private async nextReceiptNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const key = `${RECEIPT_PREFIX}-${year}`;

    const counter = await this.prisma.$transaction(async (tx) => {
      return tx.counter.upsert({
        where: { id: key },
        create: { id: key, value: 1 },
        update: { value: { increment: 1 } },
      });
    });

    return `${RECEIPT_PREFIX}-${year}-${counter.value.toString().padStart(5, '0')}`;
  }

  /**
   * Sum of SUCCEEDED payments for an invoice (Decimal-safe, in invoice currency)
   */
  private async sumSucceededPayments(invoiceId: string): Promise<number> {
    const succeeded = await this.prisma.payment.findMany({
      where: { invoiceId, status: PaymentStatus.SUCCEEDED },
      select: { amount: true, currency: true },
    });
    return succeeded.reduce((sum, p) => sum + Number(p.amount), 0);
  }

  /**
   * Mark invoice PAID only when succeeded payments cover the amount;
   * otherwise PARTIALLY_PAID (Plan item 1.4).
   */
  private async reconcileInvoiceAfterSuccess(invoiceId: string, providerName: string): Promise<void> {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return;

    const settled = await this.sumSucceededPayments(invoiceId);
    const due = Number(invoice.amount);
    const fullyPaid = settled + 0.005 >= due; // tolerate 2dp rounding

    await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: fullyPaid ? 'PAID' : 'PARTIALLY_PAID',
        paidAt: fullyPaid ? new Date() : invoice.paidAt,
        paymentMethod: providerName,
      },
    });
  }

  /**
   * Verify Flutterwave webhook signature
   */
  verifyFlutterwaveWebhook(payload: string, signature: string): boolean {
    return this.flutterwaveService.verifyWebhook(payload, signature);
  }

  /**
   * Verify MoMo webhook signature
   */
  verifyMomoWebhook(payload: string, signature: string): boolean {
    return this.momoService.verifyWebhook(payload, signature);
  }


  /**
   * Request refund for a payment
   */
  async refundPayment(paymentId: string, userId: string, amount?: number) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        status: PaymentStatus.SUCCEEDED,
      },
    });

    if (!payment) {
      throw new BadRequestException('Payment not found or cannot be refunded');
    }

    try {
      const provider = payment.provider === 'FLUTTERWAVE' ? this.flutterwaveService : this.stripeService;
      const refund = await provider.refundPayment(payment.transactionId, amount);

      const currentMetadata = (payment.metadata as any) || {};

      await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: PaymentStatus.REFUNDED,
          metadata: {
            ...currentMetadata,
            refundId: refund.id,
            refundedAmount: amount || payment.amount,
            refundedAt: new Date().toISOString(),
          },
        },
      });

      return refund;
    } catch (error) {
      throw new BadRequestException(`Refund failed: ${error.message}`);
    }
  }

  /**
   * Get statistics
   */
  async getPaymentStats(userId?: string) {
    const where = userId ? { userId } : {};

    const [totalAgg, succeeded, failed, pending] = await Promise.all([
      this.prisma.payment.aggregate({
        where,
        _sum: { amount: true },
        _count: true,
      }),
      this.prisma.payment.findMany({
        where: { ...where, status: PaymentStatus.SUCCEEDED },
      }),
      this.prisma.payment.count({
        where: { ...where, status: PaymentStatus.FAILED },
      }),
      this.prisma.payment.count({
        where: { ...where, status: PaymentStatus.PENDING },
      }),
    ]);

    const totalRevenue = succeeded.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    return {
      totalRevenue,
      totalAttempts: totalAgg._count,
      successfulPayments: succeeded.length,
      failedPayments: failed,
      pendingPayments: pending,
    };
  }

  /**
   * Get payment details
   */
  async getPaymentStatus(paymentId: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: { id: paymentId, userId },
      include: { invoice: true },
    });
    if (!payment) throw new UnauthorizedException('Payment not found');
    return payment;
  }

  /**
   * Print-ready payment receipt (HTML → browser PDF).
   */
  async getReceipt(paymentId: string, userId: string): Promise<string> {
    const payment = await this.prisma.payment.findFirst({
      where: { id: paymentId, userId },
      include: {
        invoice: { include: { shipment: { select: { trackingNumber: true } } } },
      },
    });

    if (!payment) throw new UnauthorizedException('Payment not found');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, company: true },
    });

    const amount = Number(payment.amount);

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${payment.receiptNumber || payment.transactionId}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #1f2937; padding: 40px; }
    .header { display: flex; justify-content: space-between; border-bottom: 3px solid #10B981; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; }
    .brand span { color: #FF8C00; }
    .muted { color: #6b7280; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 16px; }
    td { padding: 10px; border-bottom: 1px solid #f3f4f6; }
    td:first-child { color: #6b7280; width: 40%; }
    .total { margin-top: 24px; font-size: 20px; font-weight: 800; }
    .footer { margin-top: 40px; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 12px; }
    @media print { body { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">GLOBEX <span>FREIGHT</span></div>
      <div class="muted">Payment receipt</div>
    </div>
    <div style="text-align:right">
      <div class="muted">Receipt</div>
      <div><strong>${payment.receiptNumber || 'Pending issuance'}</strong></div>
      <div class="muted">${payment.updatedAt.toLocaleDateString()}</div>
    </div>
  </div>

  <table>
    <tr><td>Paid by</td><td>${user?.company || user?.name || 'Customer'}</td></tr>
    <tr><td>Email</td><td>${user?.email || '—'}</td></tr>
    <tr><td>Invoice</td><td>${payment.invoice?.invoiceNumber || payment.invoiceId}</td></tr>
    <tr><td>Shipment</td><td>${payment.invoice?.shipment?.trackingNumber || '—'}</td></tr>
    <tr><td>Provider</td><td>${payment.provider}</td></tr>
    <tr><td>Transaction</td><td>${payment.transactionId}</td></tr>
    <tr><td>Status</td><td>${payment.status}</td></tr>
  </table>

  <div class="total">${payment.currency} ${amount.toFixed(2)}</div>

  <div class="footer">
    Globex Freight · support@globex-freight.com · Keep this receipt for your records.
  </div>
  <p class="no-print" style="margin-top:24px; font-size:12px; color:#6b7280;">
    Tip: use your browser's Print dialog to save this receipt as a PDF.
  </p>
</body>
</html>`;
  }

  /**
   * Get user payments
   */
  async getUserPayments(userId: string, limit = 20, offset = 0) {
    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where: { userId },
        include: { invoice: true },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      this.prisma.payment.count({ where: { userId } }),
    ]);
    return { payments, total, limit, offset };
  }

  /**
   * Get invoice payments
   */
  async getInvoicePayments(invoiceId: string, userId: string) {
    await this.validateInvoice(invoiceId, userId);
    return this.prisma.payment.findMany({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Validate invoice
   */
  private async validateInvoice(invoiceId: string, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, userId },
    });

    if (!invoice) throw new UnauthorizedException('Invoice not found');
    if (invoice.status === 'PAID') throw new BadRequestException('Invoice is already paid');
    if (invoice.status === 'CANCELLED') throw new BadRequestException('Invoice is cancelled');

    return invoice;
  }

  /**
   * Get MoMo transaction status from provider
   */
  async getMomoStatus(referenceId: string) {
    return this.momoService.getPaymentIntentStatus(referenceId);
  }

  getStripePublishableKey(): string {
    return this.stripeService.getPublishableKey();
  }

  getFlutterwavePublicKey(): string {
    return this.configService.get<string>('FLUTTERWAVE_PUBLIC_KEY');
  }
}
