import { Injectable, NotFoundException, ForbiddenException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceResponseDto, InvoiceListResponseDto } from './dto/invoice.dto';
import { Prisma } from '@prisma/client';
import { INVOICE_DUE_DAYS, INVOICE_PREFIX, FUEL_SURCHARGE_PCT, HANDLING_PCT, HANDLING_MIN_CAD, DELIVERY_FEE_CAD } from '../common/domain';

const toNumber = (value: any): number =>
    value === null || value === undefined ? value : Number(value);
const round2 = (value: number): number => Math.round(value * 100) / 100;

@Injectable()
export class InvoicesService {
    private readonly logger = new Logger(InvoicesService.name);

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
     * Outstanding balance for a customer: unpaid/partially paid invoices net of
     * settled payments, with the overdue slice called out separately.
     */
    async getOutstanding(userId: string): Promise<{
        currency: string;
        outstanding: number;
        overdue: number;
        count: number;
        invoices: Array<{
            id: string;
            invoiceNumber: string | null;
            status: string;
            dueDate: Date;
            amount: number;
            paid: number;
            balance: number;
            overdue: boolean;
        }>;
    }> {
        const invoices = await this.prisma.invoice.findMany({
            where: {
                userId,
                status: {
                    in: ['PENDING', 'PARTIALLY_PAID', 'PAYMENT_FAILED', 'OVERDUE'],
                },
            },
            orderBy: { dueDate: 'asc' },
        });

        if (invoices.length === 0) {
            return { currency: 'CAD', outstanding: 0, overdue: 0, count: 0, invoices: [] };
        }

        const settled = await this.prisma.payment.groupBy({
            by: ['invoiceId'],
            where: {
                invoiceId: { in: invoices.map((invoice) => invoice.id) },
                status: 'SUCCEEDED',
            },
            _sum: { amount: true },
        });

        const settledByInvoice = new Map<string, number>(
            settled.map((row) => [row.invoiceId, toNumber(row._sum.amount) || 0]),
        );

        const now = new Date();
        let outstanding = 0;
        let overdue = 0;

        const rows = invoices.map((invoice) => {
            const amount = toNumber(invoice.amount);
            const paid = settledByInvoice.get(invoice.id) || 0;
            const balance = round2(Math.max(0, amount - paid));
            const isOverdue = invoice.dueDate < now && balance > 0;

            outstanding += balance;
            if (isOverdue) overdue += balance;

            return {
                id: invoice.id,
                invoiceNumber: invoice.invoiceNumber,
                status: invoice.status,
                dueDate: invoice.dueDate,
                amount,
                paid: round2(paid),
                balance,
                overdue: isOverdue,
            };
        });

        return {
            currency: invoices[0].currency || 'CAD',
            outstanding: round2(outstanding),
            overdue: round2(overdue),
            count: rows.length,
            invoices: rows,
        };
    }

    /**
     * Print-ready invoice document. Rendered as HTML so the browser's
     * "Save as PDF" produces the downloadable invoice/receipt.
     */
    async renderDocument(invoiceId: string, userId: string): Promise<string> {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                items: true,
                shipment: {
                    select: {
                        trackingNumber: true,
                        origin: true,
                        destination: true,
                        type: true,
                        weight: true,
                        dimensions: true,
                        recipientName: true,
                        recipientAddress: true,
                        deliveryOption: true,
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

        const customer = await this.prisma.user.findUnique({
            where: { id: invoice.userId },
            select: { name: true, email: true, company: true },
        });

        const amount = toNumber(invoice.amount);
        const rows = invoice.items
            .map(
                (item) => `
            <tr>
              <td>${item.description}</td>
              <td class="num">${item.quantity}</td>
              <td class="num">CAD ${toNumber(item.unitPrice).toFixed(2)}</td>
              <td class="num">CAD ${toNumber(item.total).toFixed(2)}</td>
            </tr>`,
            )
            .join('');

        const ugxEquivalent = invoice.exchangeRate
            ? `≈ UGX ${Math.round(amount * toNumber(invoice.exchangeRate)).toLocaleString()}`
            : '';

        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${invoice.invoiceNumber || 'Invoice'}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #1f2937; margin: 0; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #FF8C00; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: 0.5px; }
    .brand span { color: #FF8C00; }
    .muted { color: #6b7280; font-size: 12px; }
    .meta { text-align: right; }
    .meta h1 { margin: 0 0 4px; font-size: 20px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #f3f4f6; text-align: left; padding: 10px; border-bottom: 1px solid #e5e7eb; }
    td { padding: 10px; border-bottom: 1px solid #f3f4f6; }
    .num { text-align: right; }
    .totals { margin-top: 20px; margin-left: auto; width: 300px; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 6px 0; }
    .totals .grand { border-top: 2px solid #1f2937; margin-top: 8px; padding-top: 10px; font-weight: 700; font-size: 16px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #fef3c7; color: #92400e; }
    .footer { margin-top: 40px; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 12px; }
    @media print { body { padding: 0; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">GLOBEX <span>FREIGHT</span></div>
      <div class="muted">Canada ↔ East Africa freight forwarding</div>
      <div class="muted">support@globex-freight.com</div>
    </div>
    <div class="meta">
      <h1>${invoice.status === 'PAID' ? 'Receipt' : 'Invoice'}</h1>
      <div class="muted">${invoice.invoiceNumber || invoice.id}</div>
      <div class="muted">Issued ${invoice.createdAt.toLocaleDateString()}</div>
      <div class="muted">Due ${invoice.dueDate.toLocaleDateString()}</div>
      <div style="margin-top:8px"><span class="badge">${String(invoice.status).replace(/_/g, ' ')}</span></div>
    </div>
  </div>

  <div class="grid">
    <div>
      <div class="muted">BILLED TO</div>
      <div><strong>${customer?.company || customer?.name || 'Customer'}</strong></div>
      <div>${customer?.name || ''}</div>
      <div>${customer?.email || ''}</div>
    </div>
    <div>
      <div class="muted">SHIPMENT</div>
      <div><strong>${invoice.shipment?.trackingNumber || '—'}</strong></div>
      <div>${invoice.shipment ? `${invoice.shipment.origin} → ${invoice.shipment.destination}` : ''}</div>
      <div>${invoice.shipment ? `${invoice.shipment.weight} kg • ${invoice.shipment.dimensions}` : ''}</div>
      <div>${invoice.shipment ? `Handover: ${invoice.shipment.deliveryOption === 'PICKUP' ? 'Customer collects' : 'Delivery to address'}` : ''}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr><th>Description</th><th class="num">Qty</th><th class="num">Unit price</th><th class="num">Amount</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal</span><span>CAD ${amount.toFixed(2)}</span></div>
    <div class="grand"><span>Total due</span><span>CAD ${amount.toFixed(2)}</span></div>
    ${ugxEquivalent ? `<div class="muted"><span></span><span>${ugxEquivalent}</span></div>` : ''}
  </div>

  <div class="footer">
    Payment is by card, mobile money or bank transfer. Quote the invoice number above with your payment.
    Questions? support@globex-freight.com
  </div>

  <p class="no-print" style="margin-top:24px; font-size:12px; color:#6b7280;">
    Tip: use your browser's Print dialog to save this document as a PDF.
  </p>
</body>
</html>`;
    }

    /**
     * Format invoice to response shape
     */
    private formatResponse(invoice: any): InvoiceResponseDto {
        return {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber,
            shipmentId: invoice.shipmentId,
            amount: toNumber(invoice.amount),
            currency: invoice.currency,
            exchangeRate: toNumber(invoice.exchangeRate),
            status: invoice.status,
            paymentMethod: invoice.paymentMethod,
            dueDate: invoice.dueDate,
            paidAt: invoice.paidAt,
            items: invoice.items.map((item: any) => ({
                id: item.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: toNumber(item.unitPrice),
                total: toNumber(item.total),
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
        const invoiceNumber = await this.nextInvoiceNumber();

        // Calculate due date from shared domain constant
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + INVOICE_DUE_DAYS);

        // Create invoice items from shipment details
        const items = this.createInvoiceItems(shipment);

        // Calculate total amount
        const totalAmount = items.reduce((sum, item) => sum + item.total, 0);

        // Snapshot the effective CAD→UGX rate used when the quote was priced
        const cad = toNumber(shipment.cadPrice);
        const ugx = toNumber(shipment.ugxPrice);
        const exchangeRate = cad > 0 ? round2(ugx / cad) : null;

        // Create invoice in transaction
        const invoice = await this.prisma.invoice.create({
            data: {
                userId: shipment.userId,
                shipmentId: shipment.id,
                invoiceNumber,
                amount: totalAmount,
                currency: 'CAD', // Default currency
                exchangeRate,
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
     * Generate unique invoice number (INV-YYYY-XXXXX) via an atomic Counter.
     * `upsert ... increment` is serialized by the DB row lock, so concurrent
     * invoice creations can never collide (unlike the old findUnique probe loop).
     */
    private async nextInvoiceNumber(): Promise<string> {
        const year = new Date().getFullYear();
        const key = `${INVOICE_PREFIX}-${year}`;

        const counter = await this.prisma.$transaction(async (tx) => {
            return tx.counter.upsert({
                where: { id: key },
                create: { id: key, value: 1 },
                update: { value: { increment: 1 } },
            });
        });

        const paddedCounter = counter.value.toString().padStart(5, '0');
        return `${INVOICE_PREFIX}-${year}-${paddedCounter}`;
    }

    /**
     * Create invoice items from shipment details.
     *
     * The quoted price is DECOMPOSED (not topped up) across the deliverable
     * line groups so the invoice total always equals what the customer was
     * quoted: freight / fuel / customs / handling / delivery.
     */
    private createInvoiceItems(shipment: any): Array<{
        description: string;
        quantity: number;
        unitPrice: number;
        total: number;
    }> {
        const quoted = round2(toNumber(shipment.cadPrice));

        const isPickup = shipment.deliveryOption === 'PICKUP';
        let fuel = round2(quoted * FUEL_SURCHARGE_PCT);
        let handling = round2(Math.max(HANDLING_MIN_CAD, quoted * HANDLING_PCT));
        let customs = round2(toNumber(shipment.dutiesAmount) || 0);
        let delivery = isPickup ? 0 : DELIVERY_FEE_CAD;

        // Guard tiny quotes: extras can never exceed the quoted price.
        const extras = round2(fuel + handling + customs + delivery);
        if (extras > quoted && extras > 0) {
            const factor = quoted / extras;
            fuel = round2(fuel * factor);
            handling = round2(handling * factor);
            customs = round2(customs * factor);
            delivery = round2(delivery * factor);
        }

        let freight = round2(
            quoted - (fuel + handling + customs + delivery),
        );

        // Absorb any residual cents into the freight line so the sum is exact.
        const lines = [
            { label: `Freight charges (${String(shipment.type).replace(/_/g, ' ').toLowerCase()})`, amount: freight },
            { label: 'Fuel surcharge', amount: fuel },
            { label: 'Customs and duties', amount: customs },
            { label: 'Handling and processing', amount: handling },
            { label: isPickup ? 'Collection at Globex office' : 'Final delivery', amount: delivery },
        ];

        const sum = round2(lines.reduce((acc, line) => acc + line.amount, 0));
        const residual = round2(quoted - sum);
        if (residual !== 0) {
            lines[0].amount = Math.max(0, round2(lines[0].amount + residual));
        }

        return lines
            .filter((line) => line.amount > 0)
            .map((line) => ({
                description: line.label,
                quantity: 1,
                unitPrice: line.amount,
                total: line.amount,
            }));
    }

}
