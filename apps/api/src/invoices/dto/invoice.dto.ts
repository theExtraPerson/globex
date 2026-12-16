import { IsOptional, IsString, IsNumber, IsEnum, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class InvoiceItemDto {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export class InvoiceResponseDto {
    id: string;
    invoiceNumber: string | null;
    shipmentId: string;
    amount: number;
    currency: string;
    exchangeRate?: number | null;
    status: string;
    paymentMethod: string | null;
    dueDate: Date;
    paidAt: Date | null;
    items: InvoiceItemDto[];
    createdAt: Date;
    updatedAt: Date;
    shipment?: {
        trackingNumber: string;
        origin: string;
        destination: string;
        type: string;
        status: string;
    };
}

export class InvoiceListResponseDto {
    data: InvoiceResponseDto[];
    total: number;
    page: number;
    limit: number;
    pages: number;
}

export class GetInvoicesQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit?: number = 10;

    @IsOptional()
    @IsString()
    status?: string;
}
