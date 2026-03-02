# Week 6 Resend Integration - Quick Reference Guide

## 📁 File Structure & Quick Links

### Backend Services (Location: `backend/api/src/notifications/`)

```
backend/api/src/notifications/
├── notification.service.ts (450 lines)
│   ├── Class NotificationService
│   ├── Resend client initialization
│   ├── 4 Email templates:
│   │   ├── createShipmentCreatedTemplate()
│   │   ├── createStatusUpdateTemplate()
│   │   ├── createDeliveryReminderTemplate()
│   │   └── createDeliveryConfirmedTemplate()
│   ├── sendNotification() - Send single email
│   └── sendBatchNotifications() - Send multiple emails
│
├── shipment-event.handler.ts (300 lines)
│   ├── Class ShipmentEventHandler
│   ├── handleShipmentCreated() - Email on creation
│   ├── handleShipmentStatusUpdate() - Email on status change
│   ├── handleDeliveryReminder() - Email 24h/6h/1h before
│   ├── handleDeliveryConfirmed() - Email on delivery
│   └── shouldEmailOnStatusChange() - Filter logic
│
├── socket-notification.bridge.ts (350 lines)
│   ├── Class SocketIONotificationBridge
│   ├── Socket.io event listeners (5 types)
│   ├── shipment:created listener
│   ├── shipment:status:updated listener
│   ├── delivery:reminder listener
│   ├── delivery:confirmed listener
│   ├── shipments:batch:update listener
│   └── Emit methods for manual triggering
│
└── notification-database.service.ts (400 lines)
    ├── Class NotificationDatabaseService
    ├── logNotification() - Log sent email
    ├── updateNotificationStatus() - Update status
    ├── logDeliveryAttempt() - Track retries
    ├── logEngagementEvent() - Track opens/clicks
    ├── getFailedNotificationsForRetry() - Get failed emails
    ├── getNotificationStats() - Analytics query
    ├── getNotificationPreferences() - Get user prefs
    └── updateNotificationPreferences() - Save prefs
```

### Frontend Services (Location: `src/services/`)

```
src/services/
├── notificationTriggerService.ts (150 lines)
│   ├── Class NotificationTriggerService
│   ├── triggerShipmentCreated() - Emit creation event
│   ├── triggerStatusUpdate() - Emit status event
│   ├── triggerDeliveryReminder() - Emit reminder event
│   ├── triggerDeliveryConfirmed() - Emit confirmed event
│   └── triggerBatchUpdate() - Emit batch event
│
└── socketService.ts (1500+ lines - EXISTING)
    └── Used by notificationTriggerService
```

### Database (Location: `backend/api/migrations/`)

```
backend/api/migrations/
└── notification_schema.sql (300 lines)
    ├── TABLE notifications (email log)
    ├── TABLE notification_delivery_attempts (retry tracking)
    ├── TABLE notification_events (engagement)
    ├── TABLE notification_templates (editable templates)
    ├── TABLE notification_preferences (user opt-in/out)
    ├── TABLE notification_audit_log (audit trail)
    ├── VIEW notification_stats (daily stats)
    └── VIEW daily_notification_summary (analytics)
```

### Documentation (Location: `root/`)

```
workspace/
├── NOTIFICATIONS.md (400 lines)
│   ├── Architecture overview
│   ├── Setup instructions
│   ├── 5 usage examples
│   ├── Email template reference
│   ├── Socket.io events table
│   ├── Logging & debugging
│   ├── Testing procedures
│   └── Troubleshooting
│
├── INTEGRATION_GUIDE.md (600 lines)
│   ├── System architecture diagram
│   ├── Backend initialization code
│   ├── Frontend integration code
│   ├── Database migration steps
│   ├── Testing for each phase
│   ├── Production deployment
│   ├── Monitoring setup
│   └── Complete code examples
│
├── RESEND_CHECKLIST.md (400 lines)
│   ├── File summary with stats
│   ├── 7-phase implementation plan
│   ├── Phase-by-phase checkboxes
│   ├── Integration point specifics
│   ├── Quick start commands
│   ├── Common issues & fixes
│   └── Success metrics
│
└── RESEND_STATUS.md (300 lines)
    ├── Session summary
    ├── Deliverables checklist
    ├── Architecture overview
    ├── Next steps for each team
    ├── Key metrics
    ├── Success criteria
    └── File locations
```

---

## 🎯 Quick Start (5 minutes)

### Backend Initialization

**File to Edit**: `backend/api/src/main.ts`

```typescript
// Add these imports at the top
import { initializeNotificationService } from './notifications/notification.service';
import { SocketIONotificationBridge } from './notifications/socket-notification.bridge';

// Inside server creation (after Express app and Socket.io setup)
const RESEND_API_KEY = process.env.RESEND_API_KEY || 're_g4h4ETjL_FFCggG5UteDADvPh1S4ESGMK';
initializeNotificationService(RESEND_API_KEY);
console.log('✅ Resend Email Service Initialized');

const notificationBridge = new SocketIONotificationBridge(io);
console.log('✅ Socket.io Notification Bridge Ready');
```

### Frontend Integration - Shipment Creation

**File to Edit**: `src/pages/` or component handling shipment creation

```typescript
import { notificationTriggerService } from '@/services/notificationTriggerService';

// After creating shipment successfully:
notificationTriggerService.triggerShipmentCreated({
  shipmentId: response.id,
  trackingNumber: response.trackingNumber,
  recipientName: formData.recipientName,
  recipientEmail: formData.recipientEmail,
  origin: formData.origin,
  destination: formData.destination,
  estimatedDelivery: response.estimatedDelivery,
});
```

### Frontend Integration - Status Update

```typescript
import { notificationTriggerService } from '@/services/notificationTriggerService';

// When updating shipment status:
notificationTriggerService.triggerStatusUpdate({
  shipmentId: shipment.id,
  trackingNumber: shipment.trackingNumber,
  previousStatus: shipment.status,
  newStatus: 'DISPATCHED',
  location: 'NYC Distribution Center',
  origin: shipment.origin,
  destination: shipment.destination,
  recipientEmail: shipment.recipientEmail,
  recipientName: shipment.recipientName,
  estimatedDelivery: shipment.estimatedDelivery,
});
```

---

## 📊 Component Reference

### Email Service Hierarchy

```
notificationTriggerService (Frontend)
    ↓
socketService.emit() (Socket.io Client)
    ↓
SocketIONotificationBridge (Socket.io Server)
    ↓
shipmentEventHandler (Event Routing)
    ↓
notificationService.sendNotification() (Resend)
    ↓
notificationDatabaseService.logNotification() (Supabase)
    ↓
Email Inbox + Database Log
```

### Data Flow Example: Shipment Status Update

```
1. Warehouse Staff scans QR code
   ↓
2. QRCodeScanner triggers: handleScanData(scanData)
   ↓
3. UPDATE shipment status to 'IN_TRANSIT'
   ↓
4. notificationTriggerService.triggerStatusUpdate({...})
   ↓
5. socketService.emit('shipment:status:updated', payload)
   ↓
6. SocketIONotificationBridge receives event
   ↓
7. shipmentEventHandler.handleShipmentStatusUpdate(payload)
   ↓
8. notificationService.sendNotification({...})
   ↓
9. Resend sends email
   ↓
10. notificationDatabaseService.logNotification(...)
    ↓
11. Database records: notifications.status = 'sent'
    ↓
12. io.emit('notification', {...}) - Real-time update
    ↓
13. Dashboard shows: "Status updated to IN_TRANSIT"
    ↓
14. User receives email: "Your shipment is on the way"
```

---

## 🔧 Configuration Reference

### Environment Variables

```bash
# Resend Email Service (REQUIRED)
RESEND_API_KEY=re_g4h4ETjL_FFCggG5UteDADvPh1S4ESGMK
RESEND_FROM_EMAIL=notifications@globex-freight.com
RESEND_SUPPORT_EMAIL=support@globex-freight.com

# Supabase Database (REQUIRED)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Socket.io (REQUIRED)
SOCKET_IO_PORT=3000
SOCKET_IO_CORS_ORIGIN=http://localhost:5173,https://globex-freight.com
```

### Email Trigger Statuses

```typescript
// These statuses will automatically send emails:
const emailOnStatusChange = [
  'DISPATCHED',        // Shipment left origin
  'IN_TRANSIT',        // In transport
  'OUT_FOR_DELIVERY',  // Final delivery
  'DELIVERED',         // Delivered
  'CUSTOMS_CLEARED',   // Cleared customs
];

// These do NOT trigger emails (avoid spam):
// PENDING, CONFIRMED, PACKED, CANCELLED, RETURNED, etc.
```

### Delivery Reminder Timing

```typescript
// Reminders sent at these intervals BEFORE estimated delivery:
const reminderTimes = [24, 6, 1]; // hours

// Only checks at these exact hours, not continuously
// Schedule check every 30 minutes in production
```

---

## 📈 Key Functions Reference

### Sending Notifications (Backend)

```typescript
// Send single notification
const result = await notificationService.sendNotification({
  email: 'user@example.com',
  type: 'status_update',
  trackingNumber: 'GLX-001',
  status: 'DISPATCHED',
  origin: 'NYC',
  destination: 'LA',
  subject: 'Status Update - GLX-001',
});
// Returns: { success: true, messageId: 'msg_123' } or { success: false, error: 'msg' }

// Send batch notifications
const results = await notificationService.sendBatchNotifications([
  { email: 'user1@example.com', type: 'status_update', ... },
  { email: 'user2@example.com', type: 'status_update', ... },
]);
// Returns: { success: 2, failed: 0, results: [...] }
```

### Logging Notifications (Backend)

```typescript
// Log sent notification
await notificationDatabaseService.logNotification(
  { shipmentId: 'ship-123', trackingNumber: 'GLX-001', ... },
  { status: 'sent', resendMessageId: 'msg_123' }
);

// Update notification status
await notificationDatabaseService.updateNotificationStatus(
  'notification-id',
  { status: 'sent', resendMessageId: 'msg_123' }
);

// Get failed notifications for retry
const failed = await notificationDatabaseService.getFailedNotificationsForRetry(24);
```

### Triggering Notifications (Frontend)

```typescript
// Import in any component
import { notificationTriggerService } from '@/services/notificationTriggerService';

// Trigger shipment created email
notificationTriggerService.triggerShipmentCreated({...});

// Trigger status update email
notificationTriggerService.triggerStatusUpdate({...});

// Trigger delivery reminder (for reminders)
notificationTriggerService.triggerDeliveryReminder({
  shipmentId: 'ship-123',
  trackingNumber: 'GLX-001',
  recipientEmail: 'user@example.com',
  hoursUntilDelivery: 24,
  // ... other fields
});

// Trigger delivery confirmed email
notificationTriggerService.triggerDeliveryConfirmed({...});

// Trigger batch update (warehouse scanning)
notificationTriggerService.triggerBatchUpdate({
  shipmentIds: ['123', '456', '789'],
  status: 'IN_TRANSIT',
  location: 'NYC Hub',
});
```

---

## 🧪 Testing Checklist

### Before Going Live

- [ ] Email service initialized: Check logs for `✅ Resend Email Service Initialized`
- [ ] Socket.io bridge ready: Check logs for `✅ Socket.io Notification Bridge Ready`
- [ ] Database connected: Verify tables exist in Supabase
- [ ] Test email sent: Check your inbox for test email
- [ ] Database logged: Query `SELECT * FROM notifications LIMIT 1;`
- [ ] Real-time update received: Check browser console for Socket.io events
- [ ] Email templates render: Check Resend dashboard email preview
- [ ] Retry logic works: Manually mark notification as 'failed', test retry

### After Going Live

- [ ] Monitor success rate: Daily query `SELECT success_rate_percent FROM daily_notification_summary;`
- [ ] Check bounce rate: Monitor Resend dashboard
- [ ] Review engagement: Query opens, clicks, bounces
- [ ] Test user preferences: Disable notifications and verify no email sent
- [ ] Load test: Send 100+ emails/hour, verify no failures
- [ ] Error monitoring: Set up alerts for failed notifications > 5%

---

## 🐛 Debugging Tips

### Email not sending?

```bash
# 1. Check service initialization
grep -r "✅ Resend Email Service" logs/

# 2. Verify API key
echo $RESEND_API_KEY

# 3. Check Socket.io event emission
grep -r "📤 Triggering" logs/

# 4. Check database logging
SELECT COUNT(*) FROM notifications WHERE status = 'failed';

# 5. Check Resend dashboard
# → https://resend.com/emails (check error logs, bounce list)
```

### Socket.io not connected?

```javascript
// In browser console
console.log(socketService.isConnected()); // Should be true

// If false, check:
// 1. Backend is running: curl http://localhost:3000
// 2. CORS origin is correct: check SOCKET_IO_CORS_ORIGIN env var
// 3. Socket.io client is initialized: grep -r "socketService.connect" src/

// Manually connect
socket.connect();
```

### Database not logging?

```bash
# Check Supabase credentials
echo $SUPABASE_URL
echo $SUPABASE_SERVICE_ROLE_KEY

# Check table exists
psql -h ... -U ... -d ... -c "SELECT COUNT(*) FROM notifications;"

# Check for errors in logs
grep -r "Supabase\|notification_database" logs/
```

---

## 📞 Support Resources

- **Resend Docs**: https://resend.com/docs
- **Socket.io Docs**: https://socket.io/docs/
- **Supabase Docs**: https://supabase.com/docs
- **TypeScript Handbook**: https://www.typescriptlang.org/docs/
- **This Project Docs**: See NOTIFICATIONS.md and INTEGRATION_GUIDE.md

---

## ✅ Completion Status

**Week 6 Resend Integration - Ready for Implementation**

- ✅ All backend services created
- ✅ All frontend services created
- ✅ Database schema prepared
- ✅ 4 professional email templates
- ✅ Comprehensive documentation
- ✅ Implementation checklist provided
- ✅ Quick start guide ready

**Estimated Setup Time**: 8-10 hours

**Estimated Testing Time**: 4-6 hours

**Ready to Deploy**: After backend initialization + database migration

---

**Last Updated**: Current Session

**Next Step**: Backend team to initialize services in `main.ts`
