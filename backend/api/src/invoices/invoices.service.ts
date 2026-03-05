import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceResponseDto, InvoiceListResponseDto } from './dto/invoice.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class InvoicesService {
    constructor(private prisma: PrismaService) { }

    /**
     * Get paginated list of user's invoices
     */
    async findAll(
        userId: string,
        page: number = 1,
        limit: number = 10,
        status?: string,
    ): Promise<InvoiceListResponseDto> {
        const skip = (page - 1) * limit;

        const where: Prisma.InvoiceWhereInput = {
            userId,
            ...(status && { status: status as any }),
        };

        const [invoices, total] = await Promise.all([
            this.prisma.invoice.findMany({
                where,
                include: {
                    items: true,
                    shipment: {
                        select: {
                            trackingNumber: true,
                            origin: true,
                            destination: true,
                            type: true,
                            status: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.invoice.count({ where }),
        ]);

        return {
            data: invoices.map((inv) => this.formatResponse(inv)),
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }

    /**
     * Get a single invoice by ID (only accessible by owner)
     */
    async findById(id: string, userId: string): Promise<InvoiceResponseDto> {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id },
            include: {
                items: true,
                shipment: {
                    select: {
                        trackingNumber: true,
                        origin: true,
                        destination: true,
                        type: true,
                        status: true,
                    },
                },
            },
        });

        if (!invoice) {
            throw new NotFoundException('Invoice not found');
        }

        if (invoice.userId !== userId) {
            throw new ForbiddenException('You do not have access to this invoice');
        }

        return this.formatResponse(invoice);
    }

    /**
     * Format invoice to response shape
     */
    private formatResponse(invoice: any): InvoiceResponseDto {
        return {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            shipmentId: invoice.shipmentId,
            amount: invoice.amount,
            currency: invoice.currency,
            status: invoice.status,
            paymentMethod: invoice.paymentMethod,
            dueDate: invoice.dueDate,
            paidAt: invoice.paidAt,
            items: invoice.items.map((item: any) => ({
                id: item.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                total: item.total,
            })),
            shipment: invoice.shipment
                ? {
                    trackingNumber: invoice.shipment.trackingNumber,
                    origin: invoice.shipment.origin,
                    destination: invoice.shipment.destination,
                    type: invoice.shipment.type,
                    status: invoice.shipment.status,
                }
                : undefined,
            createdAt: invoice.createdAt,
            updatedAt: invoice.updatedAt,
        };
    }
}
