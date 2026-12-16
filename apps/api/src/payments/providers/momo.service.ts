import { Injectable, BadRequestException, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import {
    IPaymentProvider,
    PaymentIntentCreateRequest,
    PaymentIntentResponse,
    CheckoutSessionCreateRequest,
    CheckoutSessionResponse,
    PaymentWebhookPayload,
} from '../interfaces/payment-provider.interface';

@Injectable()
export class MomoService implements IPaymentProvider {
    private readonly baseUrl: string;
    private readonly subscriptionKey: string;
    private readonly apiUser: string;
    private readonly apiKey: string;
    private readonly environment: string;

    private readonly logger = new Logger(MomoService.name);

    constructor(private configService: ConfigService) {
        this.subscriptionKey = this.configService.get<string>('MTN_MOMO_SUBSCRIPTION_KEY');
        this.apiUser = this.configService.get<string>('MTN_MOMO_API_USER');
        this.apiKey = this.configService.get<string>('MTN_MOMO_API_KEY');
        this.environment = this.configService.get<string>('MTN_MOMO_ENVIRONMENT', 'sandbox');

        if (!this.subscriptionKey || !this.apiUser || !this.apiKey) {
            this.logger.warn('MTN MoMo credentials not fully configured');
        }

        this.baseUrl = this.environment === 'production'
            ? 'https://proxy.mtn.com'
            : 'https://sandbox.momodeveloper.mtn.com';
    }

    /**
     * MTN MoMo uses "Request to Pay" for push notifications
     */
    async createPaymentIntent(
        request: PaymentIntentCreateRequest,
    ): Promise<PaymentIntentResponse> {
        const referenceId = randomUUID();
        const token = await this.getAccessToken();

        try {
            const response = await fetch(`${this.baseUrl}/collection/v1_0/requesttopay`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-Reference-Id': referenceId,
                    'X-Target-Environment': this.environment,
                    'Content-Type': 'application/json',
                    'Ocp-Apim-Subscription-Key': this.subscriptionKey,
                },
                body: JSON.stringify({
                    amount: request.amount.toString(),
                    currency: request.currency,
                    externalId: request.invoiceId,
                    payer: {
                        partyIdType: 'MSISDN',
                        partyId: request.metadata?.phoneNumber || '',
                    },
                    payerMessage: `Payment for Globex Invoice ${request.invoiceId}`,
                    payeeNote: 'Globex Shipping Payment',
                }),
            });

            if (response.status !== 202) {
                const error = await response.json();
                throw new Error(error.message || 'Momo Request to Pay failed');
            }

            return {
                id: referenceId,
                clientSecret: '', // Not used for push-based MoMo
                amount: request.amount,
                currency: request.currency,
                status: 'processing',
                metadata: {
                    ...request.metadata,
                    referenceId,
                },
            };
        } catch (error) {
            throw new BadRequestException(`MTN MoMo Error: ${error.message}`);
        }
    }

    async createCheckoutSession(
        request: CheckoutSessionCreateRequest,
    ): Promise<CheckoutSessionResponse> {
        // MTN MoMo doesn't have a hosted checkout page in the same way Stripe does.
        // Usually, we'd trigger a push notification here as well.
        const intent = await this.createPaymentIntent({
            amount: request.amount,
            currency: request.currency,
            invoiceId: request.invoiceId,
            customerId: request.customerId,
            metadata: request.metadata,
        });

        return {
            id: intent.id,
            url: '', // No URL for direct push
        };
    }

    verifyWebhook(rawBody: string, signature: string): boolean {
        // MTN MoMo callbacks usually don't have a signature header in sandbox
        // In production, we should verify the source IP or use a custom hash if provided
        return true;
    }

    parseWebhookEvent(event: any): PaymentWebhookPayload | null {
        // MTN MoMo callback body format
        if (event.status === 'SUCCESSFUL') {
            return {
                invoiceId: event.externalId || '',
                status: 'succeeded',
                transactionId: event.financialTransactionId || event.externalId,
                amount: parseFloat(event.amount),
                currency: event.currency,
                timestamp: new Date(),
                metadata: event,
            };
        } else if (event.status === 'FAILED') {
            return {
                invoiceId: event.externalId || '',
                status: 'failed',
                transactionId: event.financialTransactionId || event.externalId,
                amount: parseFloat(event.amount),
                currency: event.currency,
                timestamp: new Date(),
                metadata: event,
            };
        }
        return null;
    }

    async getPaymentIntentStatus(referenceId: string): Promise<any> {
        const token = await this.getAccessToken();
        try {
            const response = await fetch(`${this.baseUrl}/collection/v1_0/requesttopay/${referenceId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-Target-Environment': this.environment,
                    'Ocp-Apim-Subscription-Key': this.subscriptionKey,
                },
            });
            return await response.json();
        } catch (error) {
            throw new BadRequestException(`MoMo Status Check Failed: ${error.message}`);
        }
    }

    async refundPayment(transactionId: string, amount?: number): Promise<any> {
        // MTN MoMo refund is complex (requires Disburse API usually)
        throw new BadRequestException('Refund not implemented for MTN MoMo provider.');
    }

    async validateCredentials(): Promise<boolean> {
        try {
            await this.getAccessToken();
            return true;
        } catch {
            return false;
        }
    }

    private async getAccessToken(): Promise<string> {
        const auth = Buffer.from(`${this.apiUser}:${this.apiKey}`).toString('base64');

        try {
            const response = await fetch(`${this.baseUrl}/collection/token/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Ocp-Apim-Subscription-Key': this.subscriptionKey,
                },
            });

            const data = await response.json();
            if (!data.access_token) {
                throw new Error('Failed to obtain MoMo access token');
            }
            return data.access_token;
        } catch (error) {
            throw new InternalServerErrorException(`MoMo Auth Error: ${error.message}`);
        }
    }
}
