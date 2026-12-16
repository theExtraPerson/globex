import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { ShipmentsService } from '../shipments/shipments.service';
import {
  CreateQuoteDto,
  UpdateQuoteDto,
  QuoteResponseDto,
  QuoteListResponseDto,
} from './dto/quote.dto';
import { JwtGuard } from 'src/auth/guards/jwt.guard';
import { OptionalJwtGuard } from 'src/auth/guards/optional-jwt.guard';
import { ConvertShipmentDto } from '../shipments/dto/shipment.dto';

@Controller('quotes')
export class QuotesController {
  constructor(
    private quotesService: QuotesService,
    private shipmentsService: ShipmentsService,
  ) { }

  /**
   * POST /api/quotes
   * Create a new quote (authenticated or anonymous)
   */
  @Post()
  @UseGuards(OptionalJwtGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createQuoteDto: CreateQuoteDto,
    @Request() req?: any,
  ): Promise<QuoteResponseDto> {
    // Extract user ID if authenticated
    const userId = req?.user?.id;
    return this.quotesService.create(createQuoteDto, userId);
  }

  /**
   * GET /api/quotes
   * List quotes (paginated)
   * - If authenticated: returns user's quotes only
   * - If anonymous: returns public, non-expired quotes
   */
  @Get()
  @UseGuards(OptionalJwtGuard)
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Request() req?: any,
  ): Promise<QuoteListResponseDto> {
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
    const userId = req?.user?.id;

    const result = await this.quotesService.findAll(pageNum, limitNum, userId);

    return {
      data: result.data,
      total: result.total,
      page: result.page,
      limit: limitNum,
    };
  }

  /**
   * GET /api/quotes/:id
   * Get single quote by ID
   * - Authenticated users can view only their own quotes
   * - Anonymous users can view public quotes
   */
  @Get(':id')
  async findById(
    @Param('id') id: string,
    @Request() req?: any,
  ): Promise<QuoteResponseDto> {
    const userId = req?.user?.id;
    return this.quotesService.findById(id, userId);
  }

  /**
   * PATCH /api/quotes/:id
   * Update quote details (only weight, dimensions, description, declaredValue)
   * - Only quote owner can update
   * - Only pending quotes can be updated
   * - Quote must not be expired
   */
  @Patch(':id')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateQuoteDto: UpdateQuoteDto,
    @Request() req: any,
  ): Promise<QuoteResponseDto> {
    if (!req.user?.id) {
      throw new BadRequestException('User ID not found in request');
    }
    return this.quotesService.update(id, updateQuoteDto, req.user.id);
  }

  /**
   * DELETE /api/quotes/:id
   * Mark quote as expired/deleted
   * - Only quote owner can delete
   */
  @Delete(':id')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: string,
    @Request() req: any,
  ): Promise<void> {
    if (!req.user?.id) {
      throw new BadRequestException('User ID not found in request');
    }
    await this.quotesService.delete(id, req.user.id);
  }

  /**
   * POST /api/quotes/:id/convert
   * Convert quote to shipment and create shipment record
   * - Only quote owner can convert
   * - Only pending, non-expired quotes can be converted
   * - Returns shipment details
   */
  @Post(':id/convert')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.CREATED)
  async convertToShipment(
    @Param('id') id: string,
    @Body() convertDto: ConvertShipmentDto,
    @Request() req: any,
  ): Promise<any> {
    if (!req.user?.id) {
      throw new BadRequestException('User ID not found in request');
    }

    // Recipient fields are required by ConvertShipmentDto (validated by the
    // global ValidationPipe) — no more empty-string shipments.
    return this.shipmentsService.createFromQuote(
      { ...convertDto, quoteId: id },
      req.user.id,
    );
  }
}
