import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { ShipmentType } from '@prisma/client';

// Single freight-mode vocabulary across quotes/shipments (Prisma ShipmentType).
export const FreightType = ShipmentType;
export type FreightType = ShipmentType;

export class CreateQuoteDto {
  @IsString()
  origin: string; // e.g., "Toronto, CA"

  @IsString()
  destination: string; // e.g., "Kampala, UG"

  @IsNumber()
  @Min(0.1)
  weight: number; // in kilograms

  @IsString()
  @IsOptional()
  dimensions?: string; // e.g., "200x150x100 cm"

  @IsString()
  @IsOptional()
  description?: string; // Item description

  @IsEnum(ShipmentType)
  @IsOptional()
  type?: ShipmentType;

  @IsNumber()
  @IsOptional()
  @Min(0)
  declaredValue?: number; // For insurance calculation (in CAD)
}

export class UpdateQuoteDto {
  @IsNumber()
  @IsOptional()
  @Min(0.1)
  weight?: number;

  @IsString()
  @IsOptional()
  dimensions?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  declaredValue?: number;
}

export class QuoteResponseDto {
  id: string;
  userId?: string;
  origin: string;
  destination: string;
  weight: number;
  dimensions?: string;
  description?: string;
  type: ShipmentType;
  declaredValue?: number;
  cadPrice: number;
  ugxPrice: number;
  exchangeRate?: number;
  status: string;
  validUntil: Date;
  createdAt: Date;
  updatedAt: Date;
  breakdown?: {
    baseCharge: number;
    fuelSurcharge: number;
    insurance: number;
    total: number;
  };
}

export class QuoteListResponseDto {
  data: QuoteResponseDto[];
  total: number;
  page: number;
  limit: number;
}
