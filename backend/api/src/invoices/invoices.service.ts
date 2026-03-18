import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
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

    /**
     * Automatically generate invoice for a confirmed shipment
     */
    async generateForShipment(shipmentId: string): Promise<InvoiceResponseDto> {
        // Check if invoice already exists for this shipment
        const existingInvoice = await this.prisma.invoice.findUnique({
            where: { shipmentId },
        });

        if (existingInvoice) {
            throw new BadRequestException('Invoice already exists for this shipment');
        }

        // Get shipment details
        const shipment = await this.prisma.shipment.findUnique({
            where: { id: shipmentId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!shipment) {
            throw new NotFoundException('Shipment not found');
        }

        // Generate unique invoice number
        const invoiceNumber = await this.generateInvoiceNumber();

        // Calculate due date (14 days from today)
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);

        // Create invoice items from shipment details
        const items = this.createInvoiceItems(shipment);

        // Calculate total amount
        const totalAmount = items.reduce((sum, item) => sum + item.total, 0);

        // Create invoice in transaction
        const invoice = await this.prisma.invoice.create({
            data: {
                userId: shipment.userId,
                shipmentId: shipment.id,
                invoiceNumber,
                amount: totalAmount,
                currency: 'CAD', // Default currency
                status: 'PENDING',
                dueDate,
                items: {
                    create: items,
                },
            },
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

        return this.formatResponse(invoice);
    }

    /**
     * Generate unique invoice number (INV-YYYY-XXXXX)
     */
    private async generateInvoiceNumber(): Promise<string> {
        const year = new Date().getFullYear();
        let invoiceNumber: string;
        let exists = true;
        let counter = 1;

        while (exists && counter < 100000) {
            const paddedCounter = counter.toString().padStart(5, '0');
            invoiceNumber = `INV-${year}-${paddedCounter}`;

            const existing = await this.prisma.invoice.findUnique({
                where: { invoiceNumber },
            });

            exists = !!existing;
            counter++;
        }

        if (exists) {
            throw new Error('Could not generate unique invoice number');
        }

        return invoiceNumber;
    }

    /**
     * Create invoice items from shipment details
     */
    private createInvoiceItems(shipment: any): Array<{
        description: string;
        quantity: number;
        unitPrice: number;
        total: number;
    }> {
        const items = [];

        // Base shipping charge
        items.push({
            description: `Freight charges (${shipment.type})`,
            quantity: 1,
            unitPrice: shipment.cadPrice,
            total: shipment.cadPrice,
        });

        // Add handling fee
        const handlingFee = Math.max(25, shipment.cadPrice * 0.05); // Min $25 or 5%
        items.push({
            description: 'Handling and processing fee',
            quantity: 1,
            unitPrice: handlingFee,
            total: handlingFee,
        });

        // Add insurance if applicable
        if (shipment.description && shipment.description.toLowerCase().includes('fragile')) {
            const insurance = shipment.cadPrice * 0.03; // 3% for fragile items
            items.push({
                description: 'Insurance coverage',
                quantity: 1,
                unitPrice: insurance,
                total: insurance,
            });
        }

        return items;
    }
}
