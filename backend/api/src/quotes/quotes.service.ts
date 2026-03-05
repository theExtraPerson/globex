import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PricingService } from './pricing.service';
import {
  CreateQuoteDto,
  UpdateQuoteDto,
  QuoteResponseDto,
  FreightType,
} from './dto/quote.dto';

@Injectable()
export class QuotesService {
  constructor(
    private prisma: PrismaService,
    private pricingService: PricingService,
  ) { }

  /**
   * Create a new quote
   */
  async create(
    createQuoteDto: CreateQuoteDto,
    userId?: string,
  ): Promise<QuoteResponseDto> {
    const { origin, destination, weight, dimensions, description, type, declaredValue } = createQuoteDto;

    // Calculate pricing
    const { cadPrice, ugxPrice, breakdown } = this.pricingService.calculateQuote(
      weight,
      declaredValue,
    );

    // Quote is valid for 48 hours
    const validUntil = new Date();
    validUntil.setHours(validUntil.getHours() + 48);

    // Create quote in database
    const quote = await this.prisma.quote.create({
      data: {
        userId, // Optional: can be null for anonymous quotes
        origin,
        destination,
        weight,
        dimensions,
        description,
        cadPrice,
        ugxPrice,
        status: 'PENDING',
        validUntil,
      },
    });

    return this.formatQuoteResponse(quote, breakdown);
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
    const breakdown = this.getBreakdown(quote.weight, quote.cadPrice);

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
      const breakdown = this.getBreakdown(quote.weight, quote.cadPrice);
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

    // Recalculate pricing if weight or value changed
    let newCadPrice = quote.cadPrice;
    let newUgxPrice = quote.ugxPrice;

    if (
      updateQuoteDto.weight !== undefined ||
      updateQuoteDto.declaredValue !== undefined
    ) {
      const weight = updateQuoteDto.weight || quote.weight;
      const declaredValue = updateQuoteDto.declaredValue || undefined;

      const { cadPrice, ugxPrice } = this.pricingService.calculateQuote(
        weight,
        declaredValue,
      );

      newCadPrice = cadPrice;
      newUgxPrice = ugxPrice;
    }

    // Update quote
    const updated = await this.prisma.quote.update({
      where: { id },
      data: {
        weight: updateQuoteDto.weight || quote.weight,
        dimensions: updateQuoteDto.dimensions || quote.dimensions,
        description: updateQuoteDto.description || quote.description,
        cadPrice: newCadPrice,
        ugxPrice: newUgxPrice,
      },
    });

    const breakdown = this.getBreakdown(updated.weight, updated.cadPrice);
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
   * Convert quote to shipment
   * This marks the quote as ACCEPTED and creates a new shipment
   */
  async convertToShipment(
    quoteId: string,
    userId: string,
  ): Promise<{ shipmentId: string; trackingNumber: string }> {
    const quote = await this.prisma.quote.findUnique({
      where: { id: quoteId },
    });

    if (!quote) {
      throw new NotFoundException(`Quote ${quoteId} not found`);
    }

    // Verify ownership
    if (quote.userId !== userId) {
      throw new ForbiddenException('You cannot convert this quote');
    }

    // Check if quote is still valid
    if (quote.validUntil < new Date()) {
      throw new BadRequestException('Quote has expired');
    }

    if (quote.status !== 'PENDING') {
      throw new BadRequestException('Only pending quotes can be converted');
    }

    // Generate tracking number
    const trackingNumber = await this.generateTrackingNumber();

    // Create shipment from quote
    const shipment = await this.prisma.shipment.create({
      data: {
        userId,
        origin: quote.origin,
        destination: quote.destination,
        weight: quote.weight,
        dimensions: quote.dimensions,
        description: quote.description,
        trackingNumber,
        status: 'PENDING',
        type: 'SEA_FREIGHT', // Default since Quote doesn't have type
        cadPrice: quote.cadPrice,
        ugxPrice: quote.ugxPrice,
        estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default 14 days
      },
    });

    // Mark quote as accepted
    await this.prisma.quote.update({
      where: { id: quoteId },
      data: { status: 'ACCEPTED' },
    });

    // Create initial shipment event
    await this.prisma.shipmentEvent.create({
      data: {
        shipmentId: shipment.id,
        status: 'PENDING',
        location: quote.origin,
        notes: 'Shipment created from quote',
      },
    });

    return {
      shipmentId: shipment.id,
      trackingNumber,
    };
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
      weight: quote.weight,
      dimensions: quote.dimensions,
      description: quote.description,
      type: quote.type,
      declaredValue: quote.declaredValue,
      cadPrice: quote.cadPrice,
      ugxPrice: quote.ugxPrice,
      status: quote.status,
      validUntil: quote.validUntil,
      createdAt: quote.createdAt,
      updatedAt: quote.updatedAt,
      // Handle different property names or missing breakdown
      breakdown: breakdown || (quote as any).breakdown || this.getBreakdown(quote.weight, quote.cadPrice),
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
    // Calculate pricing components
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

  /**
   * Helper: Generate unique tracking number
   */
  private generateTrackingNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `GLOBEX-${timestamp}-${random}`;
  }
}
