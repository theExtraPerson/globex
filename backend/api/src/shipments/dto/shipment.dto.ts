import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsDateString,
  Min,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ShipmentStatus, ShipmentType } from '@prisma/client';

export enum FreightType {
  SEA_FREIGHT = 'SEA_FREIGHT',
  AIR_FREIGHT = 'AIR_FREIGHT',
  ROAD_TRANSPORT = 'ROAD_TRANSPORT',
  RAIL_FREIGHT = 'RAIL_FREIGHT',
}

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
  @IsEnum(FreightType)
  type?: FreightType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  declaredValue?: number;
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
