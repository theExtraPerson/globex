import { Injectable, Logger, BadRequestException, NotFoundException, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ShipmentStatus } from '@prisma/client';
import { SocketIONotificationBridge } from '../notifications/socket-notification.bridge';
import { SmsService } from '../notifications/sms/sms.service';
import { getTrackingStageLabel } from '../common/tracking-stages';
import { UpdateShipmentStatusDto, ShipmentEventDto } from './dto/shipment.dto';

@Injectable()
export class ShipmentEventsService {
  private logger = new Logger('ShipmentEventsService');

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

  constructor(
    private prisma: PrismaService,
    private socketBridge: SocketIONotificationBridge,
    @Optional() private smsService?: SmsService,
  ) { }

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
    actor?: { userId: string; email?: string },
  ): Promise<ShipmentEventDto> {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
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

    const previousStatus = shipment.status;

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

    // Persist proof of delivery when provided on DELIVERED transition
    if (dto.status === ShipmentStatus.DELIVERED && dto.pod) {
      await this.prisma.podRecord.upsert({
        where: { shipmentId },
        create: {
          shipmentId,
          deliveredBy: dto.pod.deliveredBy,
          photoUrl: dto.pod.photoUrl,
          signatureUrl: dto.pod.signatureUrl,
          notes: dto.pod.notes,
        },
        update: {
          deliveredBy: dto.pod.deliveredBy,
          photoUrl: dto.pod.photoUrl,
          signatureUrl: dto.pod.signatureUrl,
          notes: dto.pod.notes,
        },
      });
    }

    // Persist in-app notification for the shipment owner
    const stageLabel = getTrackingStageLabel(dto.status);
    try {
      await this.prisma.notification.create({
        data: {
          userId: shipment.userId,
          title: 'Shipment Status Update',
          message: `Shipment ${shipment.trackingNumber} is now ${stageLabel}`,
          type: dto.status === ShipmentStatus.DELIVERED ? 'SUCCESS' : 'INFO',
          relatedType: 'shipment',
          relatedId: shipmentId,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to persist in-app notification: ${error}`);
    }

    // Optional SMS through the provider stub (gated on the user's preference)
    try {
      const preference = await this.prisma.notificationPreference?.findUnique({
        where: { userId: shipment.userId },
        select: { sms: true },
      });

      if (preference?.sms && this.smsService) {
        await this.smsService.sendToUser(
          shipment.userId,
          `Globex: ${shipment.trackingNumber} is now ${stageLabel}.`,
        );
      }
    } catch (error) {
      this.logger.warn(`Failed to dispatch SMS status notification: ${error}`);
    }

    // Trigger email + realtime notification (best effort, never fails the update)
    try {
      await this.socketBridge.emitShipmentUpdate({
        shipmentId,
        trackingNumber: shipment.trackingNumber,
        previousStatus,
        newStatus: dto.status,
        location: dto.location,
        origin: shipment.origin,
        destination: shipment.destination,
        recipientName: shipment.recipientName || shipment.user.name,
        recipientEmail: shipment.user.email,
        estimatedDelivery: shipment.estimatedDelivery?.toISOString(),
        userId: shipment.userId,
      });
    } catch (error) {
      this.logger.error(`Failed to dispatch status notification: ${error}`);
    }

    // Audit trail for operational status changes
    if (actor?.userId) {
      try {
        await this.prisma.auditLog.create({
          data: {
            userId: actor.userId,
            action: 'SHIPMENT_STATUS_UPDATE',
            resource: 'Shipment',
            resourceId: shipmentId,
            oldValues: { status: previousStatus },
            newValues: { status: dto.status, location: dto.location },
          },
        });
      } catch (error) {
        this.logger.error(`Audit logging failed: ${error}`);
      }
    }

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
