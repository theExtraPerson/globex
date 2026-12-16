import { IsString, IsNumber, IsEnum, IsOptional, IsEmail } from 'class-validator';

export enum PaymentCurrency {
  CAD = 'CAD',
  UGX = 'UGX',
  USD = 'USD',
  AED = 'AED',
}

export class CreatePaymentIntentDto {
  @IsString()
  invoiceId: string;

  @IsNumber()
  amount: number;

  @IsEnum(PaymentCurrency)
  currency: PaymentCurrency;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class CreateCheckoutSessionDto {
  @IsString()
  invoiceId: string;

  @IsNumber()
  amount: number;

  @IsEnum(PaymentCurrency)
  currency: PaymentCurrency;

  @IsEmail()
  customerEmail: string;

  @IsString()
  successUrl: string;

  @IsString()
  cancelUrl: string;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class PaymentWebhookDto {
  // Dynamic body - structure depends on payment provider
  [key: string]: any;
}

export class PaymentStatusDto {
  @IsString()
  paymentId: string;

  @IsString()
  @IsEnum(['succeeded', 'failed', 'pending', 'processing'])
  status: string;

  @IsNumber()
  amount: number;

  @IsString()
  currency: string;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class RefundRequestDto {
  @IsString()
  transactionId: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  reason?: string;
}
