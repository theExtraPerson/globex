import { getNotificationService } from './notification.service';

/**
 * ShipmentEventHandler integrates Socket.io events with email notifications
 * Sends emails when shipment status changes while keeping real-time updates in sync
 */

interface ShipmentUpdateEvent {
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
  timestamp: Date;
}

interface ShipmentCreatedEvent {
  shipmentId: string;
  trackingNumber: string;
  recipientName: string;
  recipientEmail: string;
  origin: string;
  destination: string;
  estimatedDelivery?: string;
  timestamp: Date;
}

interface DeliveryReminderEvent {
  shipmentId: string;
  trackingNumber: string;
  recipientEmail: string;
  origin: string;
  destination: string;
  estimatedDelivery: string;
  hoursUntilDelivery: number;
  timestamp: Date;
}

class ShipmentEventHandler {
  private emailOnStatusChange = [
    'DISPATCHED',
    'IN_TRANSIT',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CUSTOMS_CLEARED',
  ];

  /**
   * Handle shipment created event
   */
  async handleShipmentCreated(event: ShipmentCreatedEvent): Promise<void> {
    const notificationService = getNotificationService();
    if (!notificationService) {
      console.warn('⚠️ Notification service not available for shipment created event');
      return;
    }

    try {
      console.log('📤 Processing shipment created event:', event.trackingNumber);
      
      const result = await notificationService.sendNotification({
        email: event.recipientEmail,
        type: 'shipment_created',
        trackingNumber: event.trackingNumber,
        shipmentId: event.shipmentId,
        recipientName: event.recipientName,
        origin: event.origin,
        destination: event.destination,
        estimatedDelivery: event.estimatedDelivery,
        subject: `Shipment Created - ${event.trackingNumber}`,
      });

      if (result.success) {
        console.log(`✅ Shipment created email sent to ${event.recipientEmail}`);
      } else {
        console.error(`❌ Failed to send shipment created email: ${result.error}`);
      }
    } catch (error) {
      console.error('🔴 Error processing shipment created event:', error);
    }
  }

  /**
   * Handle shipment status update event
   */
  async handleShipmentStatusUpdate(event: ShipmentUpdateEvent): Promise<void> {
    const notificationService = getNotificationService();
    if (!notificationService) {
      console.warn('⚠️ Notification service not available for status update event');
      return;
    }

    // Only send email for significant status changes
    if (!this.emailOnStatusChange.includes(event.newStatus)) {
      console.log(`⏭️ Skipping email for status ${event.newStatus} (not in email list)`);
      return;
    }

    try {
      console.log('📤 Processing status update event:', {
        trackingNumber: event.trackingNumber,
        newStatus: event.newStatus,
      });

      const result = await notificationService.sendNotification({
        email: event.recipientEmail,
        type: 'status_update',
        trackingNumber: event.trackingNumber,
        shipmentId: event.shipmentId,
        status: event.newStatus,
        location: event.location,
        origin: event.origin,
        destination: event.destination,
        subject: `${event.newStatus} - ${event.trackingNumber}`,
      });

      if (result.success) {
        console.log(`✅ Status update email sent to ${event.recipientEmail} (${event.newStatus})`);
      } else {
        console.error(`❌ Failed to send status update email: ${result.error}`);
      }
    } catch (error) {
      console.error('🔴 Error processing status update event:', error);
    }
  }

  /**
   * Handle delivery reminder event
   */
  async handleDeliveryReminder(event: DeliveryReminderEvent): Promise<void> {
    const notificationService = getNotificationService();
    if (!notificationService) {
      console.warn('⚠️ Notification service not available for delivery reminder event');
      return;
    }

    // Only send reminder for significant time windows
    const sendReminder = event.hoursUntilDelivery === 24 ||
                        event.hoursUntilDelivery === 6 ||
                        event.hoursUntilDelivery === 1;

    if (!sendReminder) {
      console.log(`⏭️ Skipping reminder for ${event.hoursUntilDelivery} hours until delivery`);
      return;
    }

    try {
      console.log('📤 Processing delivery reminder event:', {
        trackingNumber: event.trackingNumber,
        hoursUntilDelivery: event.hoursUntilDelivery,
      });

      const result = await notificationService.sendNotification({
        email: event.recipientEmail,
        type: 'delivery_reminder',
        trackingNumber: event.trackingNumber,
        shipmentId: event.shipmentId,
        origin: event.origin,
        destination: event.destination,
        estimatedDelivery: event.estimatedDelivery,
        subject: `Delivery Arriving in ${event.hoursUntilDelivery} Hours - ${event.trackingNumber}`,
      });

      if (result.success) {
        console.log(
          `✅ Delivery reminder email sent to ${event.recipientEmail} (${event.hoursUntilDelivery}h)`
        );
      } else {
        console.error(`❌ Failed to send delivery reminder email: ${result.error}`);
      }
    } catch (error) {
      console.error('🔴 Error processing delivery reminder event:', error);
    }
  }

  /**
   * Handle delivery confirmed event
   */
  async handleDeliveryConfirmed(event: ShipmentUpdateEvent): Promise<void> {
    const notificationService = getNotificationService();
    if (!notificationService) {
      console.warn('⚠️ Notification service not available for delivery confirmed event');
      return;
    }

    try {
      console.log('📤 Processing delivery confirmed event:', event.trackingNumber);

      const result = await notificationService.sendNotification({
        email: event.recipientEmail,
        type: 'delivery_confirmed',
        trackingNumber: event.trackingNumber,
        shipmentId: event.shipmentId,
        recipientName: event.recipientName,
        origin: event.origin,
        destination: event.destination,
        subject: `Your shipment has been delivered`,
      });

      if (result.success) {
        console.log(`✅ Delivery confirmation email sent to ${event.recipientEmail}`);
      } else {
        console.error(`❌ Failed to send delivery confirmation email: ${result.error}`);
      }
    } catch (error) {
      console.error('🔴 Error processing delivery confirmed event:', error);
    }
  }

  /**
   * Check if a status change should trigger an email
   */
  shouldEmailOnStatusChange(status: string): boolean {
    return this.emailOnStatusChange.includes(status);
  }

  /**
   * Get list of statuses that trigger emails
   */
  getEmailTriggerStatuses(): string[] {
    return this.emailOnStatusChange;
  }
}

export const shipmentEventHandler = new ShipmentEventHandler();

export default ShipmentEventHandler;
