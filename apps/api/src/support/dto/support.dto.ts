import {
  IsString,
  IsOptional,
  IsIn,
  IsNumber,
  IsArray,
  IsBoolean,
  MaxLength,
  MinLength,
  Min,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ClaimStatus,
  ClaimType,
  RefundRequestStatus,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '@prisma/client';

export const CURRENCIES = ['CAD', 'UGX', 'USD'] as const;

const TICKET_CATEGORIES: TicketCategory[] = [
  'SHIPMENT',
  'INVOICE',
  'SHOPPING',
  'ACCOUNT',
  'OTHER',
];
const TICKET_PRIORITIES: TicketPriority[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];
const TICKET_STATUSES: TicketStatus[] = [
  'OPEN',
  'PENDING_CUSTOMER',
  'RESOLVED',
  'CLOSED',
];
const CLAIM_TYPES: ClaimType[] = ['LOST', 'DAMAGED', 'DELAYED', 'PARTIAL_LOSS'];
const CLAIM_STATUSES: ClaimStatus[] = [
  'OPEN',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'SETTLED',
];
const REFUND_STATUSES: RefundRequestStatus[] = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'PROCESSED',
];

// ========== TICKETS ==========

export class CreateTicketDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  subject: string;

  @IsOptional()
  @IsIn(TICKET_CATEGORIES)
  category?: TicketCategory;

  @IsOptional()
  @IsIn(TICKET_PRIORITIES)
  priority?: TicketPriority;

  @IsString()
  @MinLength(5)
  @MaxLength(5000)
  message: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contactName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  shipmentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  invoiceId?: string;
}

export class AddTicketMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  body: string;

  @IsOptional()
  @IsBoolean()
  internal?: boolean;
}

export class UpdateTicketDto {
  @IsOptional()
  @IsIn(TICKET_STATUSES)
  status?: TicketStatus;

  @IsOptional()
  @IsIn(TICKET_PRIORITIES)
  priority?: TicketPriority;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  assignedToId?: string | null;
}

export class TicketQueryDto {
  @IsOptional()
  @IsIn(TICKET_STATUSES)
  status?: TicketStatus;

  @IsOptional()
  @IsIn(TICKET_CATEGORIES)
  category?: TicketCategory;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;
}

// ========== CLAIMS ==========

export class CreateClaimDto {
  @IsString()
  @MinLength(3)
  @MaxLength(40)
  shipmentId: string;

  @IsIn(CLAIM_TYPES)
  type: ClaimType;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  claimedAmount: number;

  @IsOptional()
  @IsIn(CURRENCIES)
  currency?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  evidenceUrls?: string[];
}

export class UpdateClaimDto {
  @IsIn(CLAIM_STATUSES)
  status: ClaimStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  resolution?: string;
}

// ========== REFUND REQUESTS ==========

export class CreateRefundRequestDto {
  @IsOptional()
  @IsString()
  @MaxLength(40)
  paymentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  invoiceId?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsIn(CURRENCIES)
  currency?: string;

  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  reason: string;
}

export class DecideRefundRequestDto {
  @IsIn(['APPROVE', 'REJECT'])
  decision: 'APPROVE' | 'REJECT';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  note?: string;
}

export class RefundQueryDto {
  @IsOptional()
  @IsIn(REFUND_STATUSES)
  status?: RefundRequestStatus;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;
}
