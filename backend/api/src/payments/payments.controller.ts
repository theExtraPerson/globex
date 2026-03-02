import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Query,
  BadRequestException,
  RawBodyRequest,
  Header,
} from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { JwtGuard } from '../auth/guards/jwt.guard';
import {
  CreatePaymentIntentDto,
  CreateCheckoutSessionDto,
  PaymentCurrency,
} from './dto/payment.dto';
import { StripeService } from './providers/stripe.service';

@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private stripeService: StripeService,
  ) {}

  /**
   * POST /payments/payment-intent
   * Create a payment intent for direct charge
   * Used for Stripe Payment Element, Apple Pay, Google Pay
   *
   * Request body:
   * {
   *   invoiceId: "inv_123",
   *   amount: 100.50,
   *   currency: "CAD"
   * }
   *
   * Response:
   * {
   *   id: "pi_123",
   *   clientSecret: "pi_123_secret",
   *   amount: 100.50,
   *   currency: "CAD",
   *   status: "requires_payment_method"
   * }
   */
  @Post('payment-intent')
  @UseGuards(JwtGuard)
  async createPaymentIntent(
    @Req() req: any,
    @Body() createPaymentIntentDto: CreatePaymentIntentDto,
  ) {
    const { invoiceId, amount, currency } = createPaymentIntentDto;
    const userId = req.user.id;

    return this.paymentsService.createPaymentIntent(
      invoiceId,
      userId,
      amount,
      currency as PaymentCurrency,
    );
  }

  /**
   * POST /payments/checkout-session
   * Create a Stripe-hosted checkout session
   * User is redirected to this URL for payment
   *
   * Request body:
   * {
   *   invoiceId: "inv_123",
   *   amount: 100.50,
   *   currency: "CAD",
   *   customerEmail: "user@example.com",
   *   successUrl: "https://app.example.com/success",
   *   cancelUrl: "https://app.example.com/cancel"
   * }
   *
   * Response:
   * {
   *   id: "cs_123",
   *   url: "https://checkout.stripe.com/..."
   * }
   */
  @Post('checkout-session')
  @UseGuards(JwtGuard)
  async createCheckoutSession(
    @Req() req: any,
    @Body() createCheckoutSessionDto: CreateCheckoutSessionDto,
  ) {
    const { invoiceId, amount, currency, customerEmail, successUrl, cancelUrl } =
      createCheckoutSessionDto;
    const userId = req.user.id;

    return this.paymentsService.createCheckoutSession(
      invoiceId,
      userId,
      amount,
      currency as PaymentCurrency,
      customerEmail,
      successUrl,
      cancelUrl,
    );
  }

  /**
   * POST /payments/webhook/stripe
   * Stripe webhook endpoint for payment notifications
   * Must be registered in Stripe dashboard
   * Webhook secret stored in STRIPE_WEBHOOK_SECRET env var
   *
   * Handles events:
   * - charge.succeeded
   * - charge.failed
   * - payment_intent.succeeded
   * - payment_intent.payment_failed
   * - charge.dispute.created
   */
  @Post('webhook/stripe')
  async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Header('stripe-signature') signature: string,
  ) {
    const rawBody = req.rawBody;

    if (!rawBody || !signature) {
      throw new BadRequestException('Missing webhook signature');
    }

    // Verify webhook signature
    const isValid = this.stripeService.verifyWebhook(rawBody.toString(), signature);
    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    // Parse event
    let event: any;
    try {
      event = JSON.parse(rawBody.toString());
    } catch (error) {
      throw new BadRequestException('Invalid JSON in webhook body');
    }

    // Handle event
    await this.paymentsService.handleStripeWebhook(event);

    return { received: true };
  }

  /**
   * GET /payments/:id
   * Get payment details
   */
  @Get(':id')
  @UseGuards(JwtGuard)
  async getPaymentStatus(@Req() req: any, @Param('id') paymentId: string) {
    const userId = req.user.id;
    return this.paymentsService.getPaymentStatus(paymentId, userId);
  }

  /**
   * GET /payments/invoice/:invoiceId
   * Get all payments for an invoice
   */
  @Get('invoice/:invoiceId')
  @UseGuards(JwtGuard)
  async getInvoicePayments(@Req() req: any, @Param('invoiceId') invoiceId: string) {
    const userId = req.user.id;
    return this.paymentsService.getInvoicePayments(invoiceId, userId);
  }

  /**
   * GET /payments
   * Get user's payment history
   * Query params: limit, offset
   */
  @Get()
  @UseGuards(JwtGuard)
  async getUserPayments(
    @Req() req: any,
    @Query('limit') limit: string = '20',
    @Query('offset') offset: string = '0',
  ) {
    const userId = req.user.id;
    return this.paymentsService.getUserPayments(userId, parseInt(limit), parseInt(offset));
  }

  /**
   * POST /payments/:id/refund
   * Request refund for a payment
   *
   * Request body (optional):
   * {
   *   amount: 50.25  // Partial refund amount, omit for full refund
   * }
   */
  @Post(':id/refund')
  @UseGuards(JwtGuard)
  async refundPayment(
    @Req() req: any,
    @Param('id') paymentId: string,
    @Body() body?: { amount?: number },
  ) {
    const userId = req.user.id;
    return this.paymentsService.refundPayment(paymentId, userId, body?.amount);
  }

  /**
   * GET /payments/stats/overview
   * Get payment statistics (admin only)
   * Query params: userId (optional - filter by user)
   */
  @Get('stats/overview')
  @UseGuards(JwtGuard)
  async getPaymentStats(@Query('userId') userId?: string) {
    // TODO: Add admin role check
    return this.paymentsService.getPaymentStats(userId);
  }

  /**
   * GET /payments/config/stripe
   * Get Stripe publishable key for frontend
   * No authentication required
   */
  @Get('config/stripe')
  getStripeConfig() {
    return {
      publishableKey: this.paymentsService.getStripePublishableKey(),
    };
  }
}
