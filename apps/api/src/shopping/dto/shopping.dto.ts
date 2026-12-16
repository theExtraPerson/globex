import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsNumber,
  IsUrl,
  Min,
  MaxLength,
  MinLength,
  ValidateNested,
  ArrayMaxSize,
  IsArray,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ShoppingRequestStatus, ShoppingSource } from '@prisma/client';

const SHOPPING_SOURCES: ShoppingSource[] = ['ONLINE_STORE', 'PHYSICAL_STORE', 'ANY'];
const SHOPPING_STATUSES: ShoppingRequestStatus[] = [
  'SUBMITTED',
  'REVIEWING',
  'QUOTED',
  'APPROVED',
  'PURCHASING',
  'IN_TRANSIT',
  'COMPLETED',
  'CANCELLED',
];

export class CreateShoppingItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsUrl({ require_protocol: false })
  @MaxLength(500)
  url?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  specsNotes?: string;
}

export class CreateShoppingRequestDto {
  @IsOptional()
  @IsEnum(ShoppingSource)
  source?: ShoppingSource;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  storeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  storeUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  productLink?: string;

  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  itemDescription: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  specsNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsIn(['CAD', 'UGX', 'USD'])
  currency?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => CreateShoppingItemDto)
  items?: CreateShoppingItemDto[];
}

export class UpdateShoppingRequestDto {
  @IsOptional()
  @IsEnum(ShoppingSource)
  source?: ShoppingSource;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  storeName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  storeUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  productLink?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  itemDescription?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  specsNotes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsIn(['CAD', 'UGX', 'USD'])
  currency?: string;
}

export class UpdateShoppingStatusDto {
  @IsIn(SHOPPING_STATUSES)
  status: ShoppingRequestStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  adminNotes?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  quotedAmountCad?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  quotedAmountUgx?: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  quotationNotes?: string;
}

export class ShoppingItemResponseDto {
  id: string;
  name: string;
  url: string | null;
  quantity: number;
  unitPrice: number | null;
  specsNotes: string | null;
}

export class ShoppingRequestResponseDto {
  id: string;
  reference: string;
  userId: string;
  source: ShoppingSource;
  storeName: string | null;
  storeUrl: string | null;
  productLink: string | null;
  itemDescription: string;
  quantity: number;
  specsNotes: string | null;
  photoUrl: string | null;
  estimatedCost: number | null;
  currency: string;
  status: ShoppingRequestStatus;
  quotedAmountCad: number | null;
  quotedAmountUgx: number | null;
  quotedAt: Date | null;
  quotationNotes: string | null;
  adminNotes: string | null;
  items: ShoppingItemResponseDto[];
  createdAt: Date;
  updatedAt: Date;
}
