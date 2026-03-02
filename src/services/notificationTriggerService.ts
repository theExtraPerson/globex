import { socketService } from './socketService';

/**
 * Frontend notification trigger service
 * Emits events to backend which handles email notifications via Resend
 */

interface ShipmentNotificationPayload {
  shipmentId: string;
  trackingNumber: string;
  recipientName?: string;
  recipientEmail: string;
  origin: string;
  destination: string;
  estimatedDelivery?: string;
  previousStatus?: string;
  newStatus?: string;
  location?: string;
}

class NotificationTriggerService {
  /**
   * Trigger shipment created notification
   * Sends email via backend Resend service
   */
  triggerShipmentCreated(payload: ShipmentNotificationPayload): void {
    if (!socketService.isConnected()) {
      console.warn('⚠️ Socket not connected. Cannot trigger shipment created notification.');
      return;
    }

    console.log('📤 Triggering shipment created notification:', payload.trackingNumber);

    socketService.emit('shipment:created', {
      shipmentId: payload.shipmentId,
      trackingNumber: payload.trackingNumber,
      recipientName: payload.recipientName,
      recipientEmail: payload.recipientEmail,
      origin: payload.origin,
      destination: payload.destination,
      estimatedDelivery: payload.estimatedDelivery,
      clientTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Trigger shipment status update notification
   * Sends email for DISPATCHED, IN_TRANSIT, DELIVERED, etc.
   */
  triggerStatusUpdate(payload: ShipmentNotificationPayload): void {
    if (!socketService.isConnected()) {
      console.warn('⚠️ Socket not connected. Cannot trigger status update notification.');
      return;
    }

    if (!payload.newStatus || !payload.previousStatus) {
      console.error('❌ Missing required fields: previousStatus and newStatus');
      return;
    }

    console.log('📤 Triggering status update notification:', {
      trackingNumber: payload.trackingNumber,
      newStatus: payload.newStatus,
    });

    socketService.emit('shipment:status:updated', {
      shipmentId: payload.shipmentId,
      trackingNumber: payload.trackingNumber,
      previousStatus: payload.previousStatus,
      newStatus: payload.newStatus,
      location: payload.location,
      origin: payload.origin,
      destination: payload.destination,
      recipientName: payload.recipientName,
      recipientEmail: payload.recipientEmail,
      estimatedDelivery: payload.estimatedDelivery,
      clientTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Trigger delivery reminder notification
   * Sends email at 24h, 6h, and 1h before delivery
   */
  triggerDeliveryReminder(payload: {
    shipmentId: string;
    trackingNumber: string;
    recipientEmail: string;
    origin: string;
    destination: string;
    estimatedDelivery: string;
    hoursUntilDelivery: number;
  }): void {
    if (!socketService.isConnected()) {
      console.warn('⚠️ Socket not connected. Cannot trigger delivery reminder notification.');
      return;
    }

    console.log('📤 Triggering delivery reminder notification:', {
      trackingNumber: payload.trackingNumber,
      hoursUntilDelivery: payload.hoursUntilDelivery,
    });

    socketService.emit('delivery:reminder', {
      ...payload,
      clientTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Trigger delivery confirmed notification
   * Sends email when shipment is delivered
   */
  triggerDeliveryConfirmed(payload: ShipmentNotificationPayload): void {
    if (!socketService.isConnected()) {
      console.warn('⚠️ Socket not connected. Cannot trigger delivery confirmed notification.');
      return;
    }

    console.log('📤 Triggering delivery confirmed notification:', payload.trackingNumber);

    socketService.emit('delivery:confirmed', {
      shipmentId: payload.shipmentId,
      trackingNumber: payload.trackingNumber,
      recipientName: payload.recipientName,
      recipientEmail: payload.recipientEmail,
      origin: payload.origin,
      destination: payload.destination,
      clientTimestamp: new Date().toISOString(),
    });
  }

  /**
   * Trigger batch shipment update notification
   * Used by warehouse operations for bulk updates
   */
  triggerBatchUpdate(payload: {
    shipmentIds: string[];
    status: string;
    location?: string;
  }): void {
    if (!socketService.isConnected()) {
      console.warn('⚠️ Socket not connected. Cannot trigger batch update notification.');
      return;
    }

    console.log('📤 Triggering batch update notification:', {
      count: payload.shipmentIds.length,
      status: payload.status,
    });

    socketService.emit('shipments:batch:update', {
      ...payload,
      clientTimestamp: new Date().toISOString(),
    });
  }
}

export const notificationTriggerService = new NotificationTriggerService();

export default NotificationTriggerService;
