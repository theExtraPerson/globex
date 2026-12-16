import {
    IsString,
    IsOptional,
    IsBoolean,
    IsPhoneNumber,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateAddressDto {
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    label: string; // e.g. "Home", "Office", "Warehouse"

    @IsString()
    @MinLength(5)
    @MaxLength(300)
    address: string;

    @IsString()
    @MinLength(1)
    @MaxLength(100)
    city: string;

    @IsString()
    @MinLength(1)
    @MaxLength(100)
    country: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}

export class UpdateAddressDto {
    @IsOptional()
    @IsString()
    @MaxLength(100)
    label?: string;

    @IsOptional()
    @IsString()
    @MaxLength(300)
    address?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    city?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    country?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}

export class AddressResponseDto {
    id: string;
    userId: string;
    label: string;
    address: string;
    city: string;
    country: string;
    phone: string | null;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
}
