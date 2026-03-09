# Resend Notification Integration Guide

## Overview

This document explains how to use the Resend email notification system integrated with Socket.io for real-time shipment updates and persistent email notifications.

## Architecture

```
Frontend (Trigger) 
    ↓
notificationTriggerService.emit() 
    ↓
Socket.io Client 
    ↓
Socket.io Server 
    ↓
SocketIONotificationBridge 
    ↓
shipmentEventHandler 
    ↓
NotificationService (Resend) 
    ↓
Recipient Email
```

## Setup

### 1. Initialize Resend Service (Backend)

```typescript
// In your backend server initialization (e.g., main.ts)
import { initializeNotificationService } from './notifications/notification.service';

const API_KEY = process.env.RESEND_API_KEY || 're_g4h4ETjL_FFCggG5UteDADvPh1S4ESGMK';
initializeNotificationService(API_KEY);
console.log('✅ Resend notifications enabled');
```

### 2. Setup Socket.io Notification Bridge (Backend)

```typescript
// In your Socket.io server setup
import { SocketIONotificationBridge } from './notifications/socket-notification.bridge';

const io = new Server(httpServer, {
  cors: { origin: '*' }
});

// Initialize notification bridge
new SocketIONotificationBridge(io);
console.log('✅ Socket.io notification bridge initialized');
```

## Frontend Usage Examples

### Example 1: Trigger Shipment Created Notification

```typescript
import { notificationTriggerService } from '@/services/notificationTriggerService';

// When a new shipment is created
const handleShipmentCreated = (shipmentData) => {
  notificationTriggerService.triggerShipmentCreated({
    shipmentId: shipmentData.id,
    trackingNumber: shipmentData.trackingNumber,
    recipientName: shipmentData.recipientName,
    recipientEmail: shipmentData.recipientEmail,
    origin: shipmentData.origin,
    destination: shipmentData.destination,
    estimatedDelivery: shipmentData.estimatedDelivery,
  });
};
```

### Example 2: Trigger Status Update Notification

```typescript
// When a shipment status changes (e.g., marked as DISPATCHED)
const handleStatusChange = (trackingNumber, oldStatus, newStatus, location?) => {
  notificationTriggerService.triggerStatusUpdate({
    shipmentId: shipmentData.id,
    trackingNumber,
    previousStatus: oldStatus,
    newStatus,
    location,
    origin: shipmentData.origin,
    destination: shipmentData.destination,
    recipientEmail: shipmentData.recipientEmail,
    recipientName: shipmentData.recipientName,
    estimatedDelivery: shipmentData.estimatedDelivery,
  });
};
```

### Example 3: Trigger Delivery Reminder

```typescript
// Calculate hours until delivery and send reminder
const handleDeliveryReminder = (shipmentData) => {
  const now = new Date();
  const deliveryDate = new Date(shipmentData.estimatedDelivery);
  const hoursUntilDelivery = Math.round(
    (deliveryDate.getTime() - now.getTime()) / (1000 * 60 * 60)
  );

  // Only send at 24h, 6h, 1h marks
  if ([24, 6, 1].includes(hoursUntilDelivery)) {
    notificationTriggerService.triggerDeliveryReminder({
      shipmentId: shipmentData.id,
      trackingNumber: shipmentData.trackingNumber,
      recipientEmail: shipmentData.recipientEmail,
      origin: shipmentData.origin,
      destination: shipmentData.destination,
      estimatedDelivery: shipmentData.estimatedDelivery,
      hoursUntilDelivery,
    });
  }
};
```

### Example 4: Trigger Delivery Confirmed

```typescript
// When shipment is marked as DELIVERED
const handleDeliveryComplete = (shipmentData) => {
  notificationTriggerService.triggerDeliveryConfirmed({
    shipmentId: shipmentData.id,
    trackingNumber: shipmentData.trackingNumber,
    recipientName: shipmentData.recipientName,
    recipientEmail: shipmentData.recipientEmail,
    origin: shipmentData.origin,
    destination: shipmentData.destination,
  });
};
```

### Example 5: Warehouse Batch Update

```typescript
// From warehouse operations when scanning multiple shipments
const handleBatchScan = (scannedShipmentIds, newStatus) => {
  notificationTriggerService.triggerBatchUpdate({
    shipmentIds: scannedShipmentIds,
    status: newStatus,
    location: 'Warehouse A - Loading Bay 2',
  });
};
```

## Email Templates

The notification service includes pre-built HTML email templates for:

### 1. Shipment Created
- **Trigger**: New shipment is registered
- **Email Contains**: Tracking number, origin, destination, ETA, track link
- **Status**: PENDING → CONFIRMED

### 2. Status Update
- **Trigger**: Significant status changes (DISPATCHED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, CUSTOMS_CLEARED)
- **Email Contains**: New status, current location, progress, track link
- **Status**: Any of: DISPATCHED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, CUSTOMS_CLEARED

### 3. Delivery Reminder
- **Trigger**: 24 hours, 6 hours, or 1 hour before estimated delivery
- **Email Contains**: ETA, shipment details, preparation instructions
- **Status**: IN_TRANSIT or OUT_FOR_DELIVERY

### 4. Delivery Confirmed
- **Trigger**: Shipment marked as DELIVERED
- **Email Contains**: Delivery confirmation, invoice link, support contact
- **Status**: DELIVERED

## Environment Variables

Add to your `.env` or `.env.local`:

```
RESEND_API_KEY=re_g4h4ETjL_FFCggG5UteDADvPh1S4ESGMK
RESEND_FROM_EMAIL=notifications@globex-freight.com
RESEND_SUPPORT_EMAIL=support@globex-freight.com
```

## Socket.io Events Reference

### Client → Server Events

| Event | Payload | Purpose |
|-------|---------|---------|
| `shipment:created` | `{ shipmentId, trackingNumber, recipientEmail, ... }` | Notify on new shipment |
| `shipment:status:updated` | `{ trackingNumber, previousStatus, newStatus, location, recipientEmail, ... }` | Notify on status change |
| `delivery:reminder` | `{ trackingNumber, recipientEmail, hoursUntilDelivery, ... }` | Remind before delivery |
| `delivery:confirmed` | `{ trackingNumber, recipientName, recipientEmail, ... }` | Confirm delivery |
| `shipments:batch:update` | `{ shipmentIds[], status, location }` | Batch warehouse update |

### Server → Client Events (Real-time)

| Event | Description |
|-------|-------------|
| `notification` | User-specific in-app notification |
| `shipment:created` | Public shipment creation broadcast |
| `shipment:status:updated` | Public status update broadcast |
| `delivery:reminder` | Public reminder broadcast |
| `delivery:confirmed` | Public delivery broadcast |
| `shipments:batch:update` | Batch update broadcast |
| `notification:error` | Error in processing notification |

## Logging & Debugging

All notification events are logged with prefixes:

- ✅ Success: `✅ [action]`
- 📤 Sending: `📤 [event] [details]`
- 📍 Status: `📍 [action]`
- ⏰ Reminder: `⏰ [action]`
- ⚠️ Warning: `⚠️ [warning]`
- 🔴 Error: `🔴 [error]`

Example logs:
```
📤 Triggering shipment created notification: GLX-26-ABC12
✉️ Notification sent: {to: user@example.com, type: shipment_created, messageId: msg_123}
✅ Shipment created email sent to user@example.com
```

## Integration with Dashboard

### Display Notifications

In your dashboard, listen for Socket.io notifications:

```typescript
import { useNotifications } from '@/hooks/useSocket';

export const DashboardPage = () => {
  const [notifications, setNotifications] = useState([]);
  
  useNotifications(user?.id, (notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 10));
    // Show toast, modal, or badge
  });

  return (
    // Render notifications
  );
};
```

### Display Delivery Reminders

In your tracking page:

```typescript
import { useDeliveryReminders } from '@/hooks/useSocket';

export const TrackingPage = () => {
  useDeliveryReminders(user?.id, (reminder) => {
    // Show pop-up: "Your shipment arriving in 6 hours!"
    showReminderPopup(reminder);
  });
};
```

## Best Practices

1. **Always check Socket connection** before triggering notifications
2. **Include recipient email** in all payload objects
3. **Use proper status values** (DISPATCHED, IN_TRANSIT, DELIVERED, etc.)
4. **Handle network failures** gracefully (e.g., queue failed emails)
5. **Avoid duplicate emails** by de-duplicating status changes
6. **Test with personal email** before going to production

## Testing

### Test Email Sending

```typescript
import { getNotificationService } from '@/notifications/notification.service';

const notifService = getNotificationService();
notifService.sendNotification({
  email: 'test@example.com',
  type: 'shipment_created',
  trackingNumber: 'GLX-TEST-001',
  origin: 'New York',
  destination: 'Los Angeles',
  recipientName: 'Test User',
});
```

### Test Socket.io Events

In your browser console:

```javascript
// Connect and emit test event
socket.on('connect', () => {
  socket.emit('shipment:status:updated', {
    shipmentId: 'test-123',
    trackingNumber: 'GLX-TEST-001',
    previousStatus: 'PENDING',
    newStatus: 'DISPATCHED',
    origin: 'NYC',
    destination: 'LA',
    recipientEmail: 'user@example.com',
  });
});
```

## Troubleshooting

### Email not sending
- Check `RESEND_API_KEY` is set correctly
- Verify recipient email is valid
- Check server logs for `🔴` error messages
- Ensure notification service is initialized: `initializeNotificationService(apiKey)`

### Socket events not triggering
- Verify Socket.io connection: `socketService.isConnected()`
- Check browser console for warnings
- Ensure `SocketIONotificationBridge` is initialized on server
- Verify CORS settings allow your frontend URL

### Duplicate emails
- Implement de-duplication by tracking sent notification IDs
- Use event timestamps to prevent resends within 60 seconds
- Store sent notifications in database and check before sending

## Next Steps

1. ✅ Set `RESEND_API_KEY` in production `.env`
2. ✅ Integrate notification triggers in shipment creation flow
3. ✅ Add notification triggers in warehouse operations
4. ✅ Create front-end notification UI components
5. ✅ Test end-to-end: create shipment → receive email
6. ✅ Monitor Resend dashboard for delivery status
7. ✅ Implement email analytics and open tracking
