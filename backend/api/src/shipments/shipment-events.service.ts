import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ShipmentStatus } from '@prisma/client';
import { UpdateShipmentStatusDto, ShipmentEventDto } from './dto/shipment.dto';

@Injectable()
export class ShipmentEventsService {
  // Define valid state transitions
  private readonly validTransitions: Record<ShipmentStatus, ShipmentStatus[]> = {
    [ShipmentStatus.PENDING]: [
      ShipmentStatus.CONFIRMED,
      ShipmentStatus.CANCELLED,
    ],
    [ShipmentStatus.CONFIRMED]: [
      ShipmentStatus.PACKED,
      ShipmentStatus.CANCELLED,
    ],
    [ShipmentStatus.PACKED]: [
      ShipmentStatus.DISPATCHED,
      ShipmentStatus.CANCELLED,
    ],
    [ShipmentStatus.DISPATCHED]: [
      ShipmentStatus.IN_TRANSIT,
      ShipmentStatus.CUSTOMS_CLEARANCE,
    ],
    [ShipmentStatus.IN_TRANSIT]: [
      ShipmentStatus.CUSTOMS_CLEARANCE,
      ShipmentStatus.OUT_FOR_DELIVERY,
    ],
    [ShipmentStatus.CUSTOMS_CLEARANCE]: [
      ShipmentStatus.IN_TRANSIT,
      ShipmentStatus.OUT_FOR_DELIVERY,
    ],
    [ShipmentStatus.OUT_FOR_DELIVERY]: [ShipmentStatus.DELIVERED],
    [ShipmentStatus.DELIVERED]: [],
    [ShipmentStatus.CANCELLED]: [],
  };

  constructor(private prisma: PrismaService) {}

  /**
   * Validate state transition
   */
  private validateTransition(
    currentStatus: ShipmentStatus,
    newStatus: ShipmentStatus,
  ): boolean {
    const allowedTransitions = this.validTransitions[currentStatus];
    return allowedTransitions.includes(newStatus);
  }

  /**
   * Update shipment status and create event
   */
  async updateStatus(
    shipmentId: string,
    dto: UpdateShipmentStatusDto,
  ): Promise<ShipmentEventDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    // Validate transition
    if (!this.validateTransition(shipment.status, dto.status)) {
      throw new BadRequestException(
        `Cannot transition from ${shipment.status} to ${dto.status}. Valid transitions: ${this.validTransitions[shipment.status].join(', ')}`,
      );
    }

    // Update shipment status
    await this.prisma.shipment.update({
      where: { id: shipmentId },
      data: {
        status: dto.status,
        ...(dto.status === ShipmentStatus.DELIVERED && {
          actualDelivery: new Date(),
        }),
      },
    });

    // Create event record
    const event = await this.prisma.shipmentEvent.create({
      data: {
        shipmentId,
        status: dto.status,
        location: dto.location,
        latitude: dto.latitude,
        longitude: dto.longitude,
        notes: dto.notes,
      },
    });

    // TODO: Trigger notification for status change
    // await this.notificationService.notifyStatusChange(shipmentId, dto.status);

    return this.formatEventResponse(event);
  }

  /**
   * Get all events for a shipment
   */
  async getShipmentEvents(shipmentId: string): Promise<ShipmentEventDto[]> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    const events = await this.prisma.shipmentEvent.findMany({
      where: { shipmentId },
      orderBy: { timestamp: 'desc' },
    });

    return events.map((e) => this.formatEventResponse(e));
  }

  /**
   * Create manual event (for warehouse/driver updates)
   */
  async createEvent(
    shipmentId: string,
    status: ShipmentStatus,
    location?: string,
    latitude?: number,
    longitude?: number,
    notes?: string,
  ): Promise<ShipmentEventDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
    });

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    const event = await this.prisma.shipmentEvent.create({
      data: {
        shipmentId,
        status,
        location,
        latitude,
        longitude,
        notes,
      },
    });

    return this.formatEventResponse(event);
  }

  /**
   * Get valid next statuses for a shipment
   */
  getValidNextStatuses(currentStatus: ShipmentStatus): ShipmentStatus[] {
    return this.validTransitions[currentStatus];
  }

  /**
   * Format event response
   */
  private formatEventResponse(event: any): ShipmentEventDto {
    return {
      id: event.id,
      shipmentId: event.shipmentId,
      status: event.status,
      location: event.location,
      latitude: event.latitude,
      longitude: event.longitude,
      notes: event.notes,
      timestamp: event.timestamp,
    };
  }
}
