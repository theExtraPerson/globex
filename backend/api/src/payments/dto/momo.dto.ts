import { IsString, IsNumber, IsOptional, IsPhoneNumber, IsEnum } from 'class-validator';

export class InitiateMoMoDto {
    @IsString()
    invoiceId: string;

    @IsNumber()
    amount: number;

    @IsPhoneNumber()
    phoneNumber: string;

    @IsString()
    @IsOptional()
    currency?: string = 'UGX';
}

export enum MomoTransactionStatus {
    PENDING = 'PENDING',
    SUCCESSFUL = 'SUCCESSFUL',
    FAILED = 'FAILED',
    CANCELLED = 'CANCELLED',
}
