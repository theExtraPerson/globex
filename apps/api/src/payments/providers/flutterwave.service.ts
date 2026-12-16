import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    IPaymentProvider,
    PaymentIntentCreateRequest,
    PaymentIntentResponse,
    CheckoutSessionCreateRequest,
    CheckoutSessionResponse,
    PaymentWebhookPayload,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class FlutterwaveService implements IPaymentProvider {
    private readonly secretKey: string;
    private readonly publicKey: string;
    private readonly encryptionKey: string;
    private readonly baseUrl = 'https://api.flutterwave.com/v3';

    private readonly logger = new Logger(FlutterwaveService.name);

    constructor(private configService: ConfigService) {
        this.secretKey = this.configService.get<string>('FLUTTERWAVE_SECRET_KEY');
        this.publicKey = this.configService.get<string>('FLUTTERWAVE_PUBLIC_KEY');
        this.encryptionKey = this.configService.get<string>('FLUTTERWAVE_ENCRYPTION_KEY');

        if (!this.secretKey) {
            this.logger.warn('FLUTTERWAVE_SECRET_KEY is not configured');
        }
    }

    async createPaymentIntent(
        request: PaymentIntentCreateRequest,
    ): Promise<PaymentIntentResponse> {
        // Flutterwave doesn't have a direct "Payment Intent" like Stripe
        // We'll simulate it or use their "Charge" API if needed
        // For now, we'll focus on Checkout Sessions as they are more common
        throw new BadRequestException('Payment Intent not implemented for Flutterwave. Use Checkout Session instead.');
    }

    async createCheckoutSession(
        request: CheckoutSessionCreateRequest,
    ): Promise<CheckoutSessionResponse> {
        if (!this.secretKey) {
            throw new InternalServerErrorException('Flutterwave is not configured');
        }
        try {
            const response = await fetch(`${this.baseUrl}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.secretKey}`,
                },
                body: JSON.stringify({
                    tx_ref: `globex_${request.invoiceId}_${Date.now()}`,
                    amount: request.amount,
                    currency: request.currency,
                    redirect_url: request.successUrl,
                    customer: {
                        email: request.customerEmail,
                        name: request.metadata?.customerName || 'Globex Customer',
                    },
                    meta: {
                        invoiceId: request.invoiceId,
                        userId: request.customerId,
                        ...request.metadata,
                    },
                    customizations: {
                        title: 'Globex Shipping Payment',
                        description: `Payment for Invoice ${request.invoiceId}`,
                        logo: 'https://globexshipping.ca/logo.png',
                    },
                }),
            });

            const data = await response.json();

            if (data.status !== 'success') {
                throw new Error(data.message || 'Flutterwave payment initialization failed');
            }

            return {
                id: data.data.link.split('/').pop() || request.invoiceId,
                url: data.data.link,
            };
        } catch (error) {
            throw new BadRequestException(`Flutterwave Session Error: ${error.message}`);
        }
    }

    verifyWebhook(rawBody: string, signature: string): boolean {
        const secretHash = this.configService.get<string>('FLUTTERWAVE_WEBHOOK_HASH');
        return signature === secretHash;
    }

    parseWebhookEvent(event: any): PaymentWebhookPayload | null {
        // Flutterwave webhook event is the transaction object directly
        if (event.status === 'successful') {
            return {
                invoiceId: event.meta?.invoiceId || '',
                status: 'succeeded',
                transactionId: event.id.toString(),
                amount: event.amount,
                currency: event.currency,
                timestamp: new Date(event.created_at),
                metadata: event.meta,
            };
        } else if (event.status === 'failed') {
            return {
                invoiceId: event.meta?.invoiceId || '',
                status: 'failed',
                transactionId: event.id.toString(),
                amount: event.amount,
                currency: event.currency,
                timestamp: new Date(event.created_at),
                metadata: event.meta,
            };
        }
        return null;
    }

    async getPaymentIntentStatus(intentId: string): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/transactions/${intentId}/verify`, {
                headers: {
                    Authorization: `Bearer ${this.secretKey}`,
                },
            });
            return await response.json();
        } catch (error) {
            throw new BadRequestException(`Verification failed: ${error.message}`);
        }
    }

    async refundPayment(transactionId: string, amount?: number): Promise<any> {
        try {
            const response = await fetch(`${this.baseUrl}/refunds`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.secretKey}`,
                },
                body: JSON.stringify({
                    id: transactionId,
                    amount,
                }),
            });
            return await response.json();
        } catch (error) {
            throw new BadRequestException(`Refund failed: ${error.message}`);
        }
    }

    async validateCredentials(): Promise<boolean> {
        return !!this.secretKey && !!this.publicKey;
    }
}
