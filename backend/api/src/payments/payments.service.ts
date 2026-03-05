import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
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

@Injectable()
export class PaymentsService {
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
      console.warn(`Payment record not found for transaction ${payload.transactionId}`);
      return;
    }

    const currentMetadata = (payment.metadata as any) || {};

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: payload.status.toUpperCase() as PaymentStatus,
        metadata: {
          ...currentMetadata,
          providerEvent: event.type || 'webhook',
          processedAt: new Date().toISOString(),
        },
      },
    });

    if (payload.status === 'succeeded') {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          paymentMethod: providerName,
        },
      });
    }

    if (payload.status === 'failed') {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: { status: 'PAYMENT_FAILED' },
      });
    }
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
