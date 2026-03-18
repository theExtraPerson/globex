import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvoicesService } from '../invoices/invoices.service';
import { ShipmentStatus, ShipmentType, Prisma } from '@prisma/client';
import {
  CreateShipmentDto,
  UpdateShipmentDto,
  ShipmentResponseDto,
  ShipmentListResponseDto,
  ShipmentCreatedResponseDto,
} from './dto/shipment.dto';

@Injectable()
export class ShipmentsService {
  constructor(
    private prisma: PrismaService,
    private invoicesService: InvoicesService,
  ) { }

  /**
   * Generate unique tracking number
   * Format: GLX-YYYY-XXXXX (GLX-2026-ABC12)
   */
  private async generateTrackingNumber(): Promise<string> {
    const year = new Date().getFullYear().toString().slice(-2);
    let trackingNumber: string;
    let exists = true;

    while (exists) {
      const random = Math.random().toString(36).substring(2, 7).toUpperCase();
      trackingNumber = `GLX-${year}-${random}`;

      const existing = await this.prisma.shipment.findUnique({
        where: { trackingNumber },
      });

      exists = !!existing;
    }

    return trackingNumber;
  }

  /**
   * Calculate estimated delivery date based on shipment type
   */
  private calculateEstimatedDelivery(type: ShipmentType): Date {
    const now = new Date();
    let days = 14; // default

    switch (type) {
      case ShipmentType.AIR_FREIGHT:
        days = 3;
        break;
      case ShipmentType.SEA_FREIGHT:
        days = 21;
        break;
      case ShipmentType.ROAD_TRANSPORT:
        days = 7;
        break;
      case ShipmentType.RAIL_FREIGHT:
        days = 10;
        break;
    }

    now.setDate(now.getDate() + days);
    return now;
  }

  /**
   * Create shipment from quote
   */
  async createFromQuote(
    dto: CreateShipmentDto,
    userId: string,
  ): Promise<ShipmentCreatedResponseDto> {
    // Fetch quote
    const quote = await this.prisma.quote.findUnique({
      where: { id: dto.quoteId },
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    // Validate quote ownership for authenticated users
    if (quote.userId && quote.userId !== userId) {
      throw new ForbiddenException('You do not have access to this quote');
    }

    // Check if quote is still valid
    if (quote.status === 'EXPIRED' || new Date() > quote.validUntil) {
      throw new BadRequestException('Quote has expired');
    }

    if (quote.status !== 'PENDING' && quote.status !== 'ACCEPTED') {
      throw new BadRequestException(`Cannot create shipment from ${quote.status} quote`);
    }

    // Check if shipment already exists for this quote
    if (quote.shipmentId) {
      throw new ConflictException('Shipment already exists for this quote');
    }

    // Generate unique tracking number
    const trackingNumber = await this.generateTrackingNumber();
    const estimatedDelivery = this.calculateEstimatedDelivery(
      (dto.type as ShipmentType) || ShipmentType.SEA_FREIGHT,
    );

    // Create shipment and update quote in transaction
    const shipment = await this.prisma.shipment.create({
      data: {
        userId,
        trackingNumber,
        origin: quote.origin,
        destination: quote.destination,
        weight: quote.weight,
        dimensions: quote.dimensions,
        description: quote.description,
        type: (dto.type as ShipmentType) || ShipmentType.SEA_FREIGHT,
        status: ShipmentStatus.CONFIRMED, // Change to CONFIRMED to trigger invoice
        cadPrice: quote.cadPrice,
        ugxPrice: quote.ugxPrice,
        estimatedDelivery,
        recipientName: dto.recipientName,
        recipientAddress: dto.recipientAddress,
        recipientPhone: dto.recipientPhone,
        pickupLocation: dto.pickupLocation,
        pickupDate: dto.pickupDate,
        specialInstructions: dto.specialInstructions,
      },
      include: {
        events: true,
      },
    });

    // Create initial CONFIRMED event
    await this.prisma.shipmentEvent.create({
      data: {
        shipmentId: shipment.id,
        status: ShipmentStatus.CONFIRMED,
        location: dto.pickupLocation || quote.origin,
        notes: 'Shipment confirmed and invoice generated',
      },
    });

    // Automatically generate invoice for confirmed shipment
    try {
      await this.invoicesService.generateForShipment(shipment.id);
    } catch (error) {
      // Log error but don't fail the shipment creation
      console.error('Failed to generate invoice:', error);
    }

    // Update quote to mark as ACCEPTED and link shipment
    await this.prisma.quote.update({
      where: { id: quote.id },
      data: {
        status: 'ACCEPTED',
        shipmentId: shipment.id,
      },
    });

    return {
      id: shipment.id,
      trackingNumber: shipment.trackingNumber,
      status: ShipmentStatus.CONFIRMED, // Return CONFIRMED status
      estimatedDelivery: shipment.estimatedDelivery,
      cadPrice: shipment.cadPrice,
      ugxPrice: shipment.ugxPrice,
      recipientName: shipment.recipientName,
      origin: shipment.origin,
      destination: shipment.destination,
      createdAt: shipment.createdAt,
    };
  }

  /**
   * Get shipment by ID
   */
  async findById(id: string, userId?: string): Promise<ShipmentResponseDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id },
      include: {
        events: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    // Check ownership if userId provided
    if (userId && shipment.userId !== userId) {
      throw new ForbiddenException('You do not have access to this shipment');
    }

    return this.formatResponse(shipment);
  }

  /**
   * Get shipment by tracking number (public endpoint)
   */
  async findByTrackingNumber(trackingNumber: string): Promise<ShipmentResponseDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { trackingNumber },
      include: {
        events: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    return this.formatResponse(shipment);
  }

  /**
   * Public tracking response with limited fields
   */
  async findPublicByTrackingNumber(trackingNumber: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { trackingNumber },
      include: {
        events: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    return this.formatPublicResponse(shipment);
  }

  /**
   * List user's shipments with pagination and filters
   */
  async findAll(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: ShipmentStatus,
  ): Promise<ShipmentListResponseDto> {
    const skip = (page - 1) * limit;

    const where: Prisma.ShipmentWhereInput = {
      userId,
      ...(status && { status }),
    };

    const [shipments, total] = await Promise.all([
      this.prisma.shipment.findMany({
        where,
        include: {
          events: {
            orderBy: { timestamp: 'desc' },
            take: 3, // Get only latest 3 events for list view
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.shipment.count({ where }),
    ]);

    return {
      data: shipments.map((s) => this.formatResponse(s)),
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Update shipment details (recipient, special instructions, etc)
   */
  async update(
    id: string,
    dto: UpdateShipmentDto,
    userId: string,
  ): Promise<ShipmentResponseDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    if (shipment.userId !== userId) {
      throw new ForbiddenException('You do not have access to this shipment');
    }

    // Only allow updates to PENDING shipments
    if (shipment.status !== ShipmentStatus.PENDING) {
      throw new BadRequestException('Can only update PENDING shipments');
    }

    const updated = await this.prisma.shipment.update({
      where: { id },
      data: {
        recipientAddress: dto.recipientAddress || shipment.recipientAddress,
        recipientPhone: dto.recipientPhone || shipment.recipientPhone,
        specialInstructions: dto.specialInstructions || shipment.specialInstructions,
      },
      include: {
        events: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    return this.formatResponse(updated);
  }

  /**
   * Cancel shipment (mark as CANCELLED)
   */
  async cancel(id: string, userId: string): Promise<ShipmentResponseDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    if (shipment.userId !== userId) {
      throw new ForbiddenException('You do not have access to this shipment');
    }

    // Only allow cancellation of PENDING shipments
    if (![ShipmentStatus.PENDING, ShipmentStatus.CONFIRMED].includes(shipment.status as any)) {
      throw new BadRequestException('Cannot cancel shipment in current status');
    }

    const updated = await this.prisma.shipment.update({
      where: { id },
      data: { status: ShipmentStatus.CANCELLED },
      include: {
        events: {
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    // Create CANCELLED event
    await this.prisma.shipmentEvent.create({
      data: {
        shipmentId: id,
        status: ShipmentStatus.CANCELLED,
        notes: 'Shipment cancelled by customer',
      },
    });

    return this.formatResponse(updated);
  }

  /**
   * Format shipment response
   */
  private formatResponse(shipment: any): ShipmentResponseDto {
    return {
      id: shipment.id,
      userId: shipment.userId,
      trackingNumber: shipment.trackingNumber,
      recipientName: shipment.recipientName,
      recipientAddress: shipment.recipientAddress,
      recipientPhone: shipment.recipientPhone,
      origin: shipment.origin,
      destination: shipment.destination,
      weight: shipment.weight,
      dimensions: shipment.dimensions,
      description: shipment.description,
      type: shipment.type,
      status: shipment.status,
      cadPrice: shipment.cadPrice,
      ugxPrice: shipment.ugxPrice,
      estimatedDelivery: shipment.estimatedDelivery,
      actualDelivery: shipment.actualDelivery,
      pickupLocation: shipment.pickupLocation,
      pickupDate: shipment.pickupDate,
      specialInstructions: shipment.specialInstructions,
      events: shipment.events.map((e: any) => ({
        id: e.id,
        shipmentId: e.shipmentId,
        status: e.status,
        location: e.location,
        latitude: e.latitude,
        longitude: e.longitude,
        notes: e.notes,
        timestamp: e.timestamp,
      })),
      createdAt: shipment.createdAt,
      updatedAt: shipment.updatedAt,
    };
  }

  private formatPublicResponse(shipment: any) {
    return {
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      type: shipment.type,
      origin: shipment.origin,
      destination: shipment.destination,
      estimatedDelivery: shipment.estimatedDelivery,
      updatedAt: shipment.updatedAt,
      events: shipment.events.map((e: any) => ({
        status: e.status,
        location: e.location,
        timestamp: e.timestamp,
      })),
    };
  }
}
