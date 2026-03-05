import { Injectable, Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { ShipmentEventHandler } from './shipment-event.handler';

/**
 * SocketIONotificationBridge connects Socket.io events with email notifications
 * Sends real-time updates AND persistent email notifications together
 */

@Injectable()
export class SocketIONotificationBridge {
  private io: Server;
  private logger = new Logger('SocketIONotificationBridge');

  constructor(private shipmentEventHandler: ShipmentEventHandler) { }

  /**
   * Initialize with Socket.io server and setup event handlers
   */
  initialize(io: Server): void {
    this.io = io;
    this.initializeEventHandlers();
  }

  /**
   * Initialize Socket.io event listeners for shipment updates
   */
  private initializeEventHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log('✅ Socket connected:', socket.id);

      /**
       * Event: Shipment created
       * Payload: { shipmentId, trackingNumber, recipientName, recipientEmail, origin, destination, estimatedDelivery }
       */
      socket.on('shipment:created', async (data) => {
        try {
          this.logger.log(`📦 Received shipment:created event: ${data.trackingNumber}`);

          // Send email notification
          await this.shipmentEventHandler.handleShipmentCreated({
            shipmentId: data.shipmentId,
            trackingNumber: data.trackingNumber,
            recipientName: data.recipientName,
            recipientEmail: data.recipientEmail,
            origin: data.origin,
            destination: data.destination,
            estimatedDelivery: data.estimatedDelivery,
            timestamp: new Date(),
          });

          // Broadcast real-time update to all connected clients
          this.io.emit('shipment:created', {
            ...data,
            serverTimestamp: new Date().toISOString(),
          });

          // Notify specific user
          socket.emit('notification', {
            type: 'shipment_created',
            message: `Shipment ${data.trackingNumber} has been created`,
            trackingNumber: data.trackingNumber,
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.error('🔴 Error handling shipment:created:', error);
          socket.emit('notification:error', {
            message: 'Failed to process shipment creation',
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

      /**
       * Event: Shipment status update
       * Payload: { shipmentId, trackingNumber, previousStatus, newStatus, location, origin, destination, recipientName, recipientEmail, estimatedDelivery }
       */
      socket.on('shipment:status:updated', async (data) => {
        try {
          this.logger.log(`📍 Received shipment:status:updated event: ${data.trackingNumber} → ${data.newStatus}`);

          // Send email notification for significant status changes
          await this.shipmentEventHandler.handleShipmentStatusUpdate({
            shipmentId: data.shipmentId,
            trackingNumber: data.trackingNumber,
            previousStatus: data.previousStatus,
            newStatus: data.newStatus,
            location: data.location,
            origin: data.origin,
            destination: data.destination,
            recipientName: data.recipientName,
            recipientEmail: data.recipientEmail,
            estimatedDelivery: data.estimatedDelivery,
            timestamp: new Date(),
          });

          // Broadcast real-time update to all connected clients
          this.io.emit('shipment:status:updated', {
            ...data,
            serverTimestamp: new Date().toISOString(),
          });

          // Notify specific user with real-time status change
          socket.emit('notification', {
            type: 'status_update',
            message: `Shipment ${data.trackingNumber} status changed to ${data.newStatus}`,
            trackingNumber: data.trackingNumber,
            status: data.newStatus,
            location: data.location,
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.error('🔴 Error handling shipment:status:updated:', error);
          socket.emit('notification:error', {
            message: 'Failed to process status update',
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

      /**
       * Event: Delivery reminder
       * Payload: { shipmentId, trackingNumber, recipientEmail, origin, destination, estimatedDelivery, hoursUntilDelivery }
       */
      socket.on('delivery:reminder', async (data) => {
        try {
          this.logger.log(`⏰ Received delivery:reminder event: ${data.trackingNumber} (${data.hoursUntilDelivery}h)`);

          // Send email reminder for significant time windows
          await this.shipmentEventHandler.handleDeliveryReminder({
            shipmentId: data.shipmentId,
            trackingNumber: data.trackingNumber,
            recipientEmail: data.recipientEmail,
            origin: data.origin,
            destination: data.destination,
            estimatedDelivery: data.estimatedDelivery,
            hoursUntilDelivery: data.hoursUntilDelivery,
            timestamp: new Date(),
          });

          // Broadcast reminder to all connected clients (for dashboard display)
          this.io.emit('delivery:reminder', {
            ...data,
            serverTimestamp: new Date().toISOString(),
          });

          // Notify specific user with pop-up reminder
          socket.emit('notification', {
            type: 'delivery_reminder',
            message: `Your shipment ${data.trackingNumber} is arriving in ${data.hoursUntilDelivery} hours`,
            trackingNumber: data.trackingNumber,
            hoursUntilDelivery: data.hoursUntilDelivery,
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.error('🔴 Error handling delivery:reminder:', error);
          socket.emit('notification:error', {
            message: 'Failed to process delivery reminder',
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

      /**
       * Event: Delivery confirmed
       * Payload: { shipmentId, trackingNumber, recipientName, recipientEmail, origin, destination }
       */
      socket.on('delivery:confirmed', async (data) => {
        try {
          this.logger.log(`✅ Received delivery:confirmed event: ${data.trackingNumber}`);

          // Send delivery confirmation email
          await this.shipmentEventHandler.handleDeliveryConfirmed({
            shipmentId: data.shipmentId,
            trackingNumber: data.trackingNumber,
            previousStatus: 'OUT_FOR_DELIVERY',
            newStatus: 'DELIVERED',
            recipientName: data.recipientName,
            recipientEmail: data.recipientEmail,
            origin: data.origin,
            destination: data.destination,
            timestamp: new Date(),
          });

          // Broadcast confirmation to all connected clients
          this.io.emit('delivery:confirmed', {
            ...data,
            serverTimestamp: new Date().toISOString(),
          });

          // Notify specific user
          socket.emit('notification', {
            type: 'delivery_confirmed',
            message: `Shipment ${data.trackingNumber} has been delivered`,
            trackingNumber: data.trackingNumber,
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.error('🔴 Error handling delivery:confirmed:', error);
          socket.emit('notification:error', {
            message: 'Failed to process delivery confirmation',
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

      /**
       * Event: Batch shipment updates (warehouse operations)
       * Payload: { shipmentIds: string[], status: string, location?: string }
       */
      socket.on('shipments:batch:update', (data) => {
        try {
          this.logger.log(`📦 Received shipments:batch:update event: ${data.shipmentIds.length} items → ${data.status}`);

          // Broadcast batch update to all connected clients
          this.io.emit('shipments:batch:update', {
            ...data,
            serverTimestamp: new Date().toISOString(),
          });

          socket.emit('notification', {
            type: 'batch_update',
            message: `${data.shipmentIds.length} shipments updated to ${data.status}`,
            count: data.shipmentIds.length,
            status: data.status,
            timestamp: new Date().toISOString(),
          });
        } catch (error) {
          console.error('🔴 Error handling shipments:batch:update:', error);
          socket.emit('notification:error', {
            message: 'Failed to process batch update',
            error: error instanceof Error ? error.message : String(error),
          });
        }
      });

      socket.on('disconnect', () => {
        console.log('❌ Socket disconnected:', socket.id);
      });
    });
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
  }): Promise<void> {
    // Send email notification
    await this.shipmentEventHandler.handleShipmentStatusUpdate({
      ...data,
      timestamp: new Date(),
    });

    // Broadcast real-time update
    this.io.emit('shipment:status:updated', {
      ...data,
      serverTimestamp: new Date().toISOString(),
    });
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
