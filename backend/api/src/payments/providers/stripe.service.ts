import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  IPaymentProvider,
  PaymentIntentCreateRequest,
  PaymentIntentResponse,
  CheckoutSessionCreateRequest,
  CheckoutSessionResponse,
  PaymentWebhookPayload,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class StripeService implements IPaymentProvider {
  private stripe: Stripe;
  private webhookSecret: string;
  private readonly publishableKey: string;

  private readonly logger = new Logger(StripeService.name);

  constructor(private configService: ConfigService) {
    const secretKey = this.configService.get<string>('VITE_STRIPE_SECRET_KEY');
    this.publishableKey = this.configService.get<string>('VITE_STRIPE_PUBLISHABLE_KEY');
    this.webhookSecret = this.configService.get<string>('VITE_STRIPE_WEBHOOK_SECRET');

    if (!secretKey) {
      this.logger.warn('VITE_STRIPE_SECRET_KEY is not configured. Stripe operations will fail.');
      return;
    }

    this.stripe = new Stripe(secretKey, {
      apiVersion: '2026-02-25.clover',
    });
  }

  async createPaymentIntent(
    request: PaymentIntentCreateRequest,
  ): Promise<PaymentIntentResponse> {
    if (!this.stripe) {
      throw new InternalServerErrorException('Stripe is not configured');
    }
    try {
      // Convert currency code to Stripe's format if needed
      const stripeAmount = this.convertToSmallestUnit(request.amount, request.currency);

      const intent = await this.stripe.paymentIntents.create({
        amount: stripeAmount,
        currency: request.currency.toLowerCase(),
        customer: request.customerId,
        metadata: {
          invoiceId: request.invoiceId,
          ...request.metadata,
        },
        description: `Payment for invoice ${request.invoiceId}`,
      });

      return {
        id: intent.id,
        clientSecret: intent.client_secret || '',
        amount: request.amount,
        currency: request.currency,
        status: intent.status as any,
        metadata: intent.metadata,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to create payment intent: ${error.message}`);
    }
  }

  async createCheckoutSession(
    request: CheckoutSessionCreateRequest,
  ): Promise<CheckoutSessionResponse> {
    if (!this.stripe) {
      throw new InternalServerErrorException('Stripe is not configured');
    }
    try {
      // Convert currency code
      const stripeAmount = this.convertToSmallestUnit(request.amount, request.currency);

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card', 'acss_debit'],
        line_items: [
          {
            price_data: {
              currency: request.currency.toLowerCase(),
              product_data: {
                name: `Invoice Payment - ${request.invoiceId}`,
                description: `Payment for invoice ${request.invoiceId}`,
              },
              unit_amount: stripeAmount,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        customer_email: request.customerEmail,
        success_url: request.successUrl,
        cancel_url: request.cancelUrl,
        metadata: {
          invoiceId: request.invoiceId,
          customerId: request.customerId,
          ...request.metadata,
        },
      });

      return {
        id: session.id,
        url: session.url || '',
      };
    } catch (error) {
      throw new BadRequestException(`Failed to create checkout session: ${error.message}`);
    }
  }

  verifyWebhook(rawBody: string, signature: string): boolean {
    try {
      if (!this.webhookSecret) {
        console.warn('STRIPE_WEBHOOK_SECRET not configured - webhook verification skipped');
        return true; // Allow webhooks in development if secret not set
      }

      this.stripe.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
      return true;
    } catch (error) {
      console.error('Webhook signature verification failed:', error.message);
      return false;
    }
  }

  parseWebhookEvent(event: any): PaymentWebhookPayload | null {
    try {
      switch (event.type) {
        case 'charge.succeeded':
          return this.parseChargeSucceeded(event.data.object);

        case 'charge.failed':
          return this.parseChargeFailed(event.data.object);

        case 'charge.dispute.created':
          return this.parseChargeDispute(event.data.object, 'failed');

        case 'payment_intent.succeeded':
          return this.parsePaymentIntentSucceeded(event.data.object);

        case 'payment_intent.payment_failed':
          return this.parsePaymentIntentFailed(event.data.object);

        default:
          console.log(`Unhandled Stripe webhook event: ${event.type}`);
          return null;
      }
    } catch (error) {
      console.error('Failed to parse webhook event:', error.message);
      return null;
    }
  }

  private parseChargeSucceeded(charge: any): PaymentWebhookPayload {
    return {
      invoiceId: charge.metadata?.invoiceId || '',
      status: 'succeeded',
      transactionId: charge.id,
      amount: charge.amount / 100, // Stripe stores in cents
      currency: charge.currency.toUpperCase(),
      timestamp: new Date(charge.created * 1000),
      metadata: charge.metadata,
    };
  }

  private parseChargeFailed(charge: any): PaymentWebhookPayload {
    return {
      invoiceId: charge.metadata?.invoiceId || '',
      status: 'failed',
      transactionId: charge.id,
      amount: charge.amount / 100,
      currency: charge.currency.toUpperCase(),
      timestamp: new Date(charge.created * 1000),
      metadata: charge.metadata,
    };
  }

  private parseChargeDispute(dispute: any, status: 'failed' | 'pending'): PaymentWebhookPayload {
    return {
      invoiceId: dispute.metadata?.invoiceId || '',
      status,
      transactionId: dispute.charge,
      amount: dispute.amount / 100,
      currency: dispute.currency.toUpperCase(),
      timestamp: new Date(dispute.created * 1000),
      metadata: { disputeReason: dispute.reason, ...dispute.metadata },
    };
  }

  private parsePaymentIntentSucceeded(intent: any): PaymentWebhookPayload {
    return {
      invoiceId: intent.metadata?.invoiceId || '',
      status: 'succeeded',
      transactionId: intent.id,
      amount: intent.amount / 100,
      currency: intent.currency.toUpperCase(),
      timestamp: new Date(intent.created * 1000),
      metadata: intent.metadata,
    };
  }

  private parsePaymentIntentFailed(intent: any): PaymentWebhookPayload {
    return {
      invoiceId: intent.metadata?.invoiceId || '',
      status: 'failed',
      transactionId: intent.id,
      amount: intent.amount / 100,
      currency: intent.currency.toUpperCase(),
      timestamp: new Date(intent.created * 1000),
      metadata: intent.metadata,
    };
  }

  async getPaymentIntentStatus(intentId: string): Promise<any> {
    try {
      return await this.stripe.paymentIntents.retrieve(intentId);
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve payment intent: ${error.message}`);
    }
  }

  async refundPayment(transactionId: string, amount?: number): Promise<any> {
    try {
      const refund = await this.stripe.refunds.create({
        charge: transactionId,
        amount: amount ? this.convertToSmallestUnit(amount, 'CAD') : undefined,
      });

      return {
        id: refund.id,
        status: refund.status,
        amount: (refund.amount || 0) / 100,
        timestamp: new Date(refund.created * 1000),
      };
    } catch (error) {
      throw new BadRequestException(`Failed to refund payment: ${error.message}`);
    }
  }

  async validateCredentials(): Promise<boolean> {
    try {
      await this.stripe.charges.list({ limit: 1 });
      return true;
    } catch (error) {
      console.error('Stripe credentials validation failed:', error.message);
      return false;
    }
  }

  /**
   * Convert currency amount to Stripe's smallest unit
   * Stripe stores amounts in the smallest currency unit:
   * - USD, CAD, AED: cents (multiply by 100)
   * - UGX: whole units (multiply by 1)
   */
  private convertToSmallestUnit(amount: number, currency: string): number {
    const zeroDecimalCurrencies = ['UGX', 'JPY', 'KRW'];

    if (zeroDecimalCurrencies.includes(currency)) {
      return Math.round(amount);
    }

    return Math.round(amount * 100);
  }

  /**
   * Get the publishable key for frontend usage
   */
  getPublishableKey(): string {
    return this.publishableKey;
  }
}
