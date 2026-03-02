import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from './providers/stripe.service';
import {
  PaymentIntentCreateRequest,
  PaymentIntentResponse,
  CheckoutSessionCreateRequest,
  CheckoutSessionResponse,
} from './interfaces/payment-provider.interface';
import { PaymentCurrency } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
  ) {}

  /**
   * Create a payment intent for direct charge (mobile SDK, custom forms)
   * Used for Stripe Payment Element, Apple Pay, Google Pay
   */
  async createPaymentIntent(
    invoiceId: string,
    userId: string,
    amount: number,
    currency: PaymentCurrency,
  ): Promise<PaymentIntentResponse> {
    // Verify invoice exists and belongs to user
    const invoice = await this.validateInvoice(invoiceId, userId);

    // Create payment intent with Stripe
    const intent = await this.stripeService.createPaymentIntent({
      amount,
      currency,
      invoiceId,
      customerId: userId,
      metadata: {
        userId,
        invoiceNumber: invoice.invoiceNumber,
      },
    });

    // Store payment record in database
    await this.prisma.payment.create({
      data: {
        invoiceId,
        userId,
        provider: 'STRIPE',
        transactionId: intent.id,
        amount,
        currency,
        status: 'PENDING',
        metadata: {
          clientSecret: intent.clientSecret,
          intentId: intent.id,
        },
      },
    });

    return intent;
  }

  /**
   * Create a checkout session for hosted payment page
   * User is redirected to Stripe-hosted page
   */
  async createCheckoutSession(
    invoiceId: string,
    userId: string,
    amount: number,
    currency: PaymentCurrency,
    customerEmail: string,
    successUrl: string,
    cancelUrl: string,
  ): Promise<CheckoutSessionResponse> {
    // Verify invoice
    const invoice = await this.validateInvoice(invoiceId, userId);

    // Create session
    const session = await this.stripeService.createCheckoutSession({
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

    // Store payment record
    await this.prisma.payment.create({
      data: {
        invoiceId,
        userId,
        provider: 'STRIPE',
        transactionId: session.id,
        amount,
        currency,
        status: 'PENDING',
        metadata: {
          sessionId: session.id,
          url: session.url,
        },
      },
    });

    return session;
  }

  /**
   * Handle webhook from Stripe and update invoice status
   */
  async handleStripeWebhook(event: any): Promise<void> {
    // Parse webhook event
    const payload = this.stripeService.parseWebhookEvent(event);

    if (!payload) {
      return; // Event not handled
    }

    // Find payment record by transaction ID
    const payment = await this.prisma.payment.findFirst({
      where: {
        transactionId: payload.transactionId,
      },
      include: {
        invoice: true,
      },
    });

    if (!payment) {
      console.warn(`Payment record not found for transaction ${payload.transactionId}`);
      return;
    }

    // Update payment status
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: payload.status.toUpperCase(),
        metadata: {
          ...payment.metadata,
          stripeEventType: event.type,
          processedAt: new Date().toISOString(),
        },
      },
    });

    // If payment succeeded, update invoice
    if (payload.status === 'succeeded') {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          paymentMethod: 'STRIPE',
        },
      });

      // TODO: Trigger payment confirmation notification
      // await this.notificationsService.sendPaymentConfirmation(payment.userId, payment.invoiceId);
    }

    // If payment failed, update invoice
    if (payload.status === 'failed') {
      await this.prisma.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          status: 'PAYMENT_FAILED',
        },
      });

      // TODO: Trigger payment failure notification
      // await this.notificationsService.sendPaymentFailed(payment.userId, payment.invoiceId);
    }
  }

  /**
   * Get payment status by ID
   */
  async getPaymentStatus(paymentId: string, userId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
      },
      include: {
        invoice: true,
      },
    });

    if (!payment) {
      throw new UnauthorizedException('Payment not found or access denied');
    }

    return payment;
  }

  /**
   * Get all payments for a user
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

    return {
      payments,
      total,
      limit,
      offset,
    };
  }

  /**
   * Get all payments for an invoice
   */
  async getInvoicePayments(invoiceId: string, userId: string) {
    // Verify user access to invoice
    await this.validateInvoice(invoiceId, userId);

    return this.prisma.payment.findMany({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Request refund for a payment
   */
  async refundPayment(paymentId: string, userId: string, amount?: number) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId,
        status: 'SUCCEEDED',
      },
    });

    if (!payment) {
      throw new BadRequestException('Payment not found or cannot be refunded');
    }

    try {
      const refund = await this.stripeService.refundPayment(
        payment.transactionId,
        amount,
      );

      // Update payment status to refunded
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: 'REFUNDED',
          metadata: {
            ...payment.metadata,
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
   * Get payment statistics for dashboard
   */
  async getPaymentStats(userId?: string) {
    const where = userId ? { userId } : {};

    const [total, succeeded, failed, pending] = await Promise.all([
      this.prisma.payment.aggregate({
        where,
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { ...where, status: 'SUCCEEDED' },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { ...where, status: 'FAILED' },
        _count: true,
      }),
      this.prisma.payment.aggregate({
        where: { ...where, status: 'PENDING' },
        _count: true,
      }),
    ]);

    return {
      totalRevenue: succeeded._sum.amount || 0,
      totalAttempts: total._count,
      successfulPayments: succeeded._count,
      failedPayments: failed._count,
      pendingPayments: pending._count,
    };
  }

  /**
   * Validate that invoice exists and user has access
   */
  private async validateInvoice(invoiceId: string, userId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: {
        id: invoiceId,
        userId,
      },
    });

    if (!invoice) {
      throw new UnauthorizedException('Invoice not found or access denied');
    }

    if (invoice.status === 'PAID') {
      throw new BadRequestException('Invoice is already paid');
    }

    return invoice;
  }

  /**
   * Get Stripe publishable key for frontend
   */
  getStripePublishableKey(): string {
    return this.stripeService.getPublishableKey();
  }
}
