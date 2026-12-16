import {
    Controller,
    Get,
    Param,
    Query,
    UseGuards,
    Request,
    Res,
    HttpCode,
    HttpStatus,
    BadRequestException,
} from '@nestjs/common';
import { Response } from 'express';
import { InvoicesService } from './invoices.service';
import {
    InvoiceResponseDto,
    InvoiceListResponseDto,
    GetInvoicesQueryDto,
} from './dto/invoice.dto';
import { JwtGuard } from '../auth/guards/jwt.guard';

@Controller('invoices')
export class InvoicesController {
    constructor(private readonly invoicesService: InvoicesService) { }

    /**
     * GET /api/invoices
     * List authenticated user's invoices with pagination
     */
    @Get()
    @UseGuards(JwtGuard)
    async findAll(
        @Request() req: any,
        @Query('page') page: string = '1',
        @Query('limit') limit: string = '10',
        @Query('status') status?: string,
    ): Promise<InvoiceListResponseDto> {
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));

        return this.invoicesService.findAll(req.user.id, pageNum, limitNum, status);
    }

    /**
     * GET /api/invoices/outstanding
     * Outstanding balance summary for the authenticated customer
     */
    @Get('outstanding')
    @UseGuards(JwtGuard)
    async getOutstanding(@Request() req: any) {
        return this.invoicesService.getOutstanding(req.user.id);
    }

    /**
     * GET /api/invoices/:id/document
     * Print-ready invoice/receipt document (HTML → browser PDF)
     */
    @Get(':id/document')
    @UseGuards(JwtGuard)
    async getDocument(
        @Param('id') id: string,
        @Request() req: any,
        @Res() res: Response,
    ): Promise<void> {
        const html = await this.invoicesService.renderDocument(id, req.user.id);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Content-Disposition', `inline; filename="invoice-${id}.html"`);
        res.send(html);
    }

    /**
     * GET /api/invoices/:id
     * Get single invoice with line items and shipment info
     */
    @Get(':id')
    @UseGuards(JwtGuard)
    @HttpCode(HttpStatus.OK)
    async findById(
        @Param('id') id: string,
        @Request() req: any,
    ): Promise<InvoiceResponseDto> {
        if (!id) throw new BadRequestException('Invoice ID is required');
        return this.invoicesService.findById(id, req.user.id);
    }
}
