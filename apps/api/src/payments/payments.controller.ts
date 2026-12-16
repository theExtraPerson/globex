import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Res,
  Query,
  BadRequestException,
  RawBodyRequest,
  Headers,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { PaymentsService } from './payments.service';
import { JwtGuard } from '../auth/guards/jwt.guard';
import {
  CreatePaymentIntentDto,
  CreateCheckoutSessionDto,
  PaymentCurrency,
} from './dto/payment.dto';
import { InitiateMoMoDto } from './dto/momo.dto';
import { StripeService } from './providers/stripe.service';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(
    private paymentsService: PaymentsService,
    private stripeService: StripeService,
  ) { }

  /**
   * POST /payments/payment-intent
   * Create a payment intent for direct charge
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
   * POST /payments/momo/initiate
   * Initiate MTN MoMo push payment
   */
  @Post('momo/initiate')
  @UseGuards(JwtGuard)
  async initiateMomoPayment(
    @Req() req: any,
    @Body() initiateMoMoDto: InitiateMoMoDto,
  ) {
    const { invoiceId, amount, phoneNumber, currency } = initiateMoMoDto;
    const userId = req.user.id;

    return this.paymentsService.createPaymentIntent(
      invoiceId,
      userId,
      amount,
      (currency as PaymentCurrency) || PaymentCurrency.UGX,
      'MOMO',
      { phoneNumber },
    );
  }

  /**
   * GET /payments/momo/status/:referenceId
   * Poll status of a MoMo transaction
   */
  @Get('momo/status/:referenceId')
  @UseGuards(JwtGuard)
  async getMomoStatus(@Param('referenceId') referenceId: string) {
    return this.paymentsService.getMomoStatus(referenceId);
  }

  /**
   * POST /payments/checkout-session
   * Create a hosted checkout session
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
   * Stripe webhook endpoint
   */
  @Post('webhook/stripe')
  async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    const rawBody = req.rawBody;
    if (!rawBody || !signature) {
      throw new BadRequestException('Missing webhook signature');
    }

    const isValid = this.stripeService.verifyWebhook(rawBody.toString(), signature);
    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    return this.paymentsService.handleWebhook('STRIPE', JSON.parse(rawBody.toString()));
  }

  /**
   * POST /payments/webhook/flutterwave
   * Flutterwave webhook endpoint
   */
  @Post('webhook/flutterwave')
  async handleFlutterwaveWebhook(
    @Req() req: any,
    @Headers('verif-hash') signature: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing webhook signature');
    }

    const isValid = this.paymentsService.verifyFlutterwaveWebhook(JSON.stringify(req.body), signature);
    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    return this.paymentsService.handleWebhook('FLUTTERWAVE', req.body);
  }

  /**
   * POST /payments/webhook/momo
   * MTN MoMo callback endpoint
   */
  @Post('webhook/momo')
  async handleMomoWebhook(
    @Req() req: any,
    @Headers('X-Callback-Signature') signature?: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing webhook signature');
    }

    const isValid = this.paymentsService.verifyMomoWebhook(JSON.stringify(req.body), signature);
    if (!isValid) {
      throw new BadRequestException('Invalid webhook signature');
    }

    return this.paymentsService.handleWebhook('MOMO', req.body);
  }


  /**
   * GET /payments/:id/receipt
   * Print-ready receipt document (HTML → browser PDF)
   */
  @Get(':id/receipt')
  @UseGuards(JwtGuard)
  async getReceipt(
    @Req() req: any,
    @Param('id') paymentId: string,
    @Res() res: Response,
  ): Promise<void> {
    const html = await this.paymentsService.getReceipt(paymentId, req.user.id);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `inline; filename="receipt-${paymentId}.html"`);
    res.send(html);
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
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('ADMIN')
  async getPaymentStats(@Query('userId') userId?: string) {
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
