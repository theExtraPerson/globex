import { Injectable, Logger } from '@nestjs/common';
import { Server } from 'socket.io';
import { ShipmentEventHandler } from './shipment-event.handler';

/**
 * SocketIONotificationBridge connects server-side events with email notifications.
 * Client-originated notification triggers are intentionally disabled.
 */
@Injectable()
export class SocketIONotificationBridge {
  private io: Server;
  private logger = new Logger('SocketIONotificationBridge');

  constructor(private shipmentEventHandler: ShipmentEventHandler) { }

  /**
   * Initialize with Socket.io server
   */
  initialize(io: Server): void {
    this.io = io;
    this.logger.log('Socket.io bridge initialized (server-only emission)');
  }

  /**
   * Manually emit shipment update with notifications
   */
  async emitShipmentUpdate(data: {
    shipmentId: string;
    trackingNumber: string;
    previousStatus: string;
    newStatus: string;
    location?: string;
    origin: string;
    destination: string;
    recipientName?: string;
    recipientEmail: string;
    estimatedDelivery?: string;
    userId?: string;
  }): Promise<void> {
    // Send email notification
    await this.shipmentEventHandler.handleShipmentStatusUpdate({
      ...data,
      timestamp: new Date(),
    });

    // Notify the shipment owner in real time (private room)
    if (data.userId && this.io) {
      this.io.to(data.userId).emit('shipment:status:updated', {
        ...data,
        serverTimestamp: new Date().toISOString(),
      });
    }

    // Broadcast sanitized update (no PII) for staff dashboards
    if (this.io) {
      this.io.emit('shipment:status:updated', {
        shipmentId: data.shipmentId,
        trackingNumber: data.trackingNumber,
        previousStatus: data.previousStatus,
        newStatus: data.newStatus,
        location: data.location,
        origin: data.origin,
        destination: data.destination,
        serverTimestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Manually emit delivery reminder
   */
  async emitDeliveryReminder(data: {
    shipmentId: string;
    trackingNumber: string;
    recipientEmail: string;
    origin: string;
    destination: string;
    estimatedDelivery: string;
    hoursUntilDelivery: number;
  }): Promise<void> {
    // Send email reminder
    await this.shipmentEventHandler.handleDeliveryReminder({
      ...data,
      timestamp: new Date(),
    });

    // Broadcast reminder
    this.io.emit('delivery:reminder', {
      ...data,
      serverTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Get Socket.io instance
   */
  getIO(): Server {
    return this.io;
  }
}
