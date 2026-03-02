export interface PaymentIntentCreateRequest {
  amount: number;
  currency: 'CAD' | 'UGX' | 'USD' | 'AED';
  invoiceId: string;
  customerId: string;
  metadata?: Record<string, any>;
}

export interface PaymentIntentResponse {
  id: string;
  clientSecret: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'succeeded' | 'requires_capture' | 'canceled';
  metadata?: Record<string, any>;
}

export interface CheckoutSessionCreateRequest {
  invoiceId: string;
  amount: number;
  currency: 'CAD' | 'UGX' | 'USD' | 'AED';
  customerId: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, any>;
}

export interface CheckoutSessionResponse {
  id: string;
  url?: string;
  clientSecret?: string;
  publishableKey?: string;
}

export interface WebhookEvent {
  id: string;
  type: string;
  data: any;
  timestamp: number;
}

export interface PaymentWebhookPayload {
  invoiceId: string;
  status: 'succeeded' | 'failed' | 'pending';
  transactionId: string;
  amount: number;
  currency: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface IPaymentProvider {
  // Create a payment intent
  createPaymentIntent(
    request: PaymentIntentCreateRequest,
  ): Promise<PaymentIntentResponse>;

  // Create a checkout session (for hosted checkout)
  createCheckoutSession(
    request: CheckoutSessionCreateRequest,
  ): Promise<CheckoutSessionResponse>;

  // Verify webhook signature
  verifyWebhook(rawBody: string, signature: string): boolean;

  // Parse webhook event
  parseWebhookEvent(event: any): PaymentWebhookPayload | null;

  // Get payment intent status
  getPaymentIntentStatus(intentId: string): Promise<any>;

  // Refund payment
  refundPayment(transactionId: string, amount?: number): Promise<any>;

  // Validate credentials
  validateCredentials(): Promise<boolean>;
}
