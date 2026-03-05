import {
    Controller,
    Get,
    Param,
    Query,
    UseGuards,
    Request,
    HttpCode,
    HttpStatus,
    BadRequestException,
} from '@nestjs/common';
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
