import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsDateString,
  IsEmail,
  Min,
  MinLength,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ShipmentStatus, ShipmentType, DeliveryOption } from '@prisma/client';

// ShipmentType (Prisma) is the single freight-mode vocabulary.
export const FreightType = ShipmentType;

export class CreateShipmentDto {
  @IsString()
  quoteId: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  recipientName: string;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  recipientAddress: string;

  @IsString()
  @MinLength(5)
  @MaxLength(20)
  recipientPhone: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  recipientEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  pickupLocation?: string;

  @IsOptional()
  @IsDateString()
  pickupDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialInstructions?: string;

  @IsOptional()
  @IsEnum(ShipmentType)
  type?: ShipmentType;

  // Delivery vs collection at destination
  @IsOptional()
  @IsEnum(DeliveryOption)
  deliveryOption?: DeliveryOption;

  @IsOptional()
  @IsString()
  deliveryAddressId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  declaredValue?: number;
}

// Recipient details are mandatory at conversion time; the controller must not
// create shipments with empty recipient strings.
export class ConvertShipmentDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  recipientName: string;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  recipientAddress: string;

  @IsString()
  @MinLength(5)
  @MaxLength(20)
  recipientPhone: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  recipientEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  pickupLocation?: string;

  @IsOptional()
  @IsDateString()
  pickupDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialInstructions?: string;
}

export class UpdateShipmentDto {
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  recipientAddress?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(20)
  recipientPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  specialInstructions?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  declaredValue?: number;

  @IsOptional()
  @IsEnum(DeliveryOption)
  deliveryOption?: DeliveryOption;

  @IsOptional()
  @IsString()
  deliveryAddressId?: string;
}

export class PodDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  deliveredBy?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  signatureUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateShipmentStatusDto {
  @IsEnum(ShipmentStatus)
  status: ShipmentStatus;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  // Proof of delivery, accepted only on the DELIVERED transition
  @IsOptional()
  @ValidateNested()
  @Type(() => PodDto)
  pod?: PodDto;
}

export class ShipmentEventDto {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  location?: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
  timestamp: Date;
}

export class ShipmentResponseDto {
  id: string;
  userId: string;
  trackingNumber: string;
  recipientName: string | null;
  recipientAddress: string | null;
  recipientPhone: string | null;
  origin: string;
  destination: string;
  weight: number;
  chargeableWeight?: number | null;
  dimensions: string;
  description?: string;
  type: ShipmentType;
  status: ShipmentStatus;
  cadPrice: number;
  ugxPrice: number;
  estimatedDelivery: Date;
  actualDelivery?: Date;
  pickupLocation?: string | null;
  pickupDate?: string | null;
  specialInstructions?: string | null;
  deliveryOption?: DeliveryOption;
  deliveryAddressId?: string | null;
  events: ShipmentEventDto[];
  createdAt: Date;
  updatedAt: Date;
}

export class ShipmentListResponseDto {
  data: ShipmentResponseDto[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export class ShipmentCreatedResponseDto {
  id: string;
  trackingNumber: string;
  status: ShipmentStatus;
  estimatedDelivery: Date;
  cadPrice: number;
  ugxPrice: number;
  recipientName: string;
  origin: string;
  destination: string;
  createdAt: Date;
}
