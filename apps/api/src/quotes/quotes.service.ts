import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PricingService } from './pricing.service';
import { QuoteNotificationsService } from './quote-notifications.service';
import { QUOTE_VALIDITY_HOURS } from '../common/domain';
import {
  CreateQuoteDto,
  UpdateQuoteDto,
  QuoteResponseDto,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  FreightType,
} from './dto/quote.dto';

const toNumber = (value: any): number =>
  value === null || value === undefined ? value : Number(value);

@Injectable()
export class QuotesService {
  constructor(
    private prisma: PrismaService,
    private pricingService: PricingService,
    private quoteNotifications: QuoteNotificationsService,
  ) { }

  /**
   * Create a new quote
   */
  async create(
    createQuoteDto: CreateQuoteDto,
    userId?: string,
  ): Promise<QuoteResponseDto> {
    const { origin, destination, weight, dimensions, description, declaredValue, type } = createQuoteDto;

    // Calculate pricing (lane-aware, chargeable weight, rate snapshot)
    const pricing = await this.pricingService.calculateQuote({
      weight,
      declaredValue,
      dimensions,
      origin,
      destination,
      mode: type,
    });

    // Quote is valid for a bounded window
    const validUntil = new Date();
    validUntil.setHours(validUntil.getHours() + QUOTE_VALIDITY_HOURS);

    // Create quote in database
    const quote = await this.prisma.quote.create({
      data: {
        userId, // Optional: can be null for anonymous quotes
        origin,
        destination,
        weight,
        dimensions: dimensions ?? `${weight}kg`,
        description,
        type: type ?? 'SEA_FREIGHT',
        declaredValue: declaredValue ?? null,
        laneId: pricing.laneId ?? null,
        cadPrice: pricing.cadPrice,
        ugxPrice: pricing.ugxPrice,
        exchangeRate: pricing.exchangeRate,
        status: 'PENDING',
        validUntil,
      },
    });

    // Notify the owner (in-app inbox + optional SMS) before returning the quote
    await this.quoteNotifications.notifyQuoteCreated(quote, userId);

    return this.formatQuoteResponse(quote, pricing.breakdown);
  }

  /**
   * Get quote by ID
   */
  async findById(id: string, userId?: string): Promise<QuoteResponseDto> {
    const quote = await this.prisma.quote.findUnique({
      where: { id },
    });

    if (!quote) {
      throw new NotFoundException(`Quote ${id} not found`);
    }

    // Check if user is owner or admin (userId check not needed for public quotes)
    if (userId && quote.userId && quote.userId !== userId) {
      throw new ForbiddenException('You do not have access to this quote');
    }

    // Recalculate breakdown
    const breakdown = this.getBreakdown(Number(quote.weight), toNumber(quote.cadPrice));

    return this.formatQuoteResponse(quote, breakdown);
  }

  /**
   * List quotes (paginated)
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    userId?: string,
  ): Promise<{ data: QuoteResponseDto[]; total: number; page: number }> {
    const skip = (page - 1) * limit;

    // If userId provided, only show their quotes; otherwise show all non-expired
    const where = userId
      ? { userId }
      : {
        AND: [
          { userId: null }, // Only public quotes
          { validUntil: { gt: new Date() } }, // Not expired
        ],
      };

    const [quotes, total] = await Promise.all([
      this.prisma.quote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.quote.count({ where }),
    ]);

    const data = quotes.map((quote) => {
      const breakdown = this.getBreakdown(Number(quote.weight), toNumber(quote.cadPrice));
      return this.formatQuoteResponse(quote, breakdown);
    });

    return { data, total, page };
  }

  /**
   * Update quote (only if not expired and status is PENDING)
   */
  async update(
    id: string,
    updateQuoteDto: UpdateQuoteDto,
    userId?: string,
  ): Promise<QuoteResponseDto> {
    const quote = await this.prisma.quote.findUnique({
      where: { id },
    });

    if (!quote) {
      throw new NotFoundException(`Quote ${id} not found`);
    }

    // Check ownership
    if (quote.userId && quote.userId !== userId) {
      throw new ForbiddenException('You cannot modify this quote');
    }

    // Check if expired
    if (quote.validUntil < new Date()) {
      throw new BadRequestException('Quote has expired');
    }

    // Check if can still be modified
    if (quote.status !== 'PENDING') {
      throw new BadRequestException(
        'Only pending quotes can be modified',
      );
    }

    // Recalculate pricing if weight or value changed (numbers, not Decimal refs)
    let newCadPrice: number = Number(quote.cadPrice);
    let newUgxPrice: number = Number(quote.ugxPrice);
    let newExchangeRate: number | null =
      quote.exchangeRate == null ? null : Number(quote.exchangeRate);

    if (
      updateQuoteDto.weight !== undefined ||
      updateQuoteDto.declaredValue !== undefined ||
      updateQuoteDto.dimensions !== undefined
    ) {
      const weight = updateQuoteDto.weight ?? Number(quote.weight);
      const declaredValue = updateQuoteDto.declaredValue ?? undefined;

      const pricing = await this.pricingService.calculateQuote({
        weight,
        declaredValue,
        dimensions: updateQuoteDto.dimensions ?? quote.dimensions,
        origin: quote.origin,
        destination: quote.destination,
        mode: quote.type,
      });

      newCadPrice = pricing.cadPrice;
      newUgxPrice = pricing.ugxPrice;
      newExchangeRate = pricing.exchangeRate;
    }

    // Update quote
    const updated = await this.prisma.quote.update({
      where: { id },
      data: {
        weight: updateQuoteDto.weight ?? quote.weight,
        dimensions: updateQuoteDto.dimensions || quote.dimensions,
        description: updateQuoteDto.description || quote.description,
        cadPrice: newCadPrice,
        ugxPrice: newUgxPrice,
        exchangeRate: newExchangeRate,
      },
    });

    const breakdown = this.getBreakdown(Number(updated.weight), toNumber(updated.cadPrice));
    return this.formatQuoteResponse(updated, breakdown);
  }

  /**
   * Mark quote as expired/deleted
   */
  async delete(id: string, userId?: string): Promise<void> {
    const quote = await this.prisma.quote.findUnique({
      where: { id },
    });

    if (!quote) {
      throw new NotFoundException(`Quote ${id} not found`);
    }

    // Check ownership
    if (quote.userId && quote.userId !== userId) {
      throw new ForbiddenException('You cannot delete this quote');
    }

    await this.prisma.quote.update({
      where: { id },
      data: { status: 'EXPIRED' },
    });
  }

  /**
   * Helper: Format quote response with breakdown
   */
  private formatQuoteResponse(
    quote: any,
    breakdown?: any,
  ): QuoteResponseDto {
    return {
      id: quote.id,
      userId: quote.userId,
      origin: quote.origin,
      destination: quote.destination,
      weight: toNumber(quote.weight),
      dimensions: quote.dimensions,
      description: quote.description,
      type: quote.type,
      declaredValue: toNumber(quote.declaredValue),
      cadPrice: toNumber(quote.cadPrice),
      ugxPrice: toNumber(quote.ugxPrice),
      exchangeRate: toNumber(quote.exchangeRate),
      status: quote.status,
      validUntil: quote.validUntil,
      createdAt: quote.createdAt,
      updatedAt: quote.updatedAt,
      // Handle different property names or missing breakdown
      breakdown: breakdown || (quote as any).breakdown || this.getBreakdown(Number(quote.weight), toNumber(quote.cadPrice)),
    };
  }

  /**
   * Helper: Reverse-calculate breakdown from weight and total
   * Note: This is approximate since we don't have original declaredValue
   */
  private getBreakdown(
    weight: number,
    totalCad: number,
  ): { baseCharge: number; fuelSurcharge: number; insurance: number; total: number } {
    // Approximate pricing components from stored weight/total (flat-rate assumption)
    const baseCharge = weight * 14;
    const fuelSurcharge = baseCharge * 0.05;
    const insurance = totalCad - baseCharge - fuelSurcharge;

    return {
      baseCharge: Math.round(baseCharge * 100) / 100,
      fuelSurcharge: Math.round(fuelSurcharge * 100) / 100,
      insurance: Math.max(0, Math.round(insurance * 100) / 100),
      total: Math.round(totalCad * 100) / 100,
    };
  }
}
