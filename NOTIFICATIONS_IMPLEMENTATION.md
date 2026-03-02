# 📨 Notification System - Implementation Guide

## Overview

This is a comprehensive notification system for Globex freight shipping, featuring:
- **Email Notifications** via Resend API
- **Real-time Updates** via Socket.io WebSocket
- **Database Logging** to Supabase
- **Mobile-Optimized UI** with Toast & Modal components
- **REST Testing Endpoints** for development

---

## 🏗️ Architecture

### Backend (NestJS)

```
notifications/
├── notifications.module.ts      # Central module, exports all services
├── notifications.gateway.ts     # WebSocket gateway (5 event handlers)
├── notifications.controller.ts  # REST testing endpoints
├── services/
│   ├── notification.service.ts          # Core email sending logic
│   ├── shipment-event.handler.ts        # Event-specific handlers
│   ├── notification-database.service.ts # Supabase logging
│   └── socket-notification.bridge.ts    # Socket.io integration
```

### Frontend (React)

```
src/
├── components/
│   └── notifications/
│       ├── NotificationToast.tsx   # Toast & Bell icon with badge
│       └── NotificationModal.tsx   # Detailed notification modal
├── contexts/
│   └── NotificationContext.tsx     # Global state provider
├── hooks/
│   └── useNotifications.ts         # Custom hook for state management
├── services/
│   ├── notificationApiService.ts   # API client for test endpoints
│   └── notificationTriggerService.ts # Socket.io event emitter
└── pages/
    └── notification-test.tsx       # Testing dashboard
```

---

## ⚙️ Setup Instructions

### 1. **Backend Configuration**

#### Environment Variables (`.env`)

```bash
# Resend Email Service
RESEND_API_KEY=re_xxxxxxxxxxxxx

# Supabase Database
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=xxxxxxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxxxxxxxxx

# Email Configuration
NOTIFICATIONS_FROM_EMAIL=notifications@globex-freight.com
NOTIFICATIONS_FROM_NAME=Globex Freight

# Socket.io
SOCKET_IO_NAMESPACE=/notifications
SOCKET_IO_CORS_ORIGIN=http://localhost:5173
```

#### Dependencies

```bash
cd backend/api
npm install
# Already installed: @nestjs/websockets@10.1.1, socket.io
```

#### Start Development Server

```bash
npm run start:dev
```

**Expected Output:**
```
🚀 Globex API listening on port 3000
✅ Resend Email Service Configured (API Key: re_xxx...)
✅ Socket.io Notification Gateway Initialized
📡 Notifications namespace: /notifications
```

### 2. **Frontend Setup**

#### Dependencies

```bash
npm install
# Already included: @heroui/react, framer-motion, lucide-react, axios
```

#### Update Main Entry Point

The `NotificationProvider` is already wrapped in `main.tsx`. No additional setup needed.

```tsx
// main.tsx
<NotificationProvider>
  <Router>
    <App />
  </Router>
</NotificationProvider>
```

#### Start Development Server

```bash
npm run dev
```

### 3. **Database Migration**

#### Option A: Supabase Dashboard

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Copy contents of `backend/api/migrations/notification_schema.sql`
3. Paste and execute
4. Verify tables created: `notification`, `failed_notifications`, etc.

#### Option B: Using supabase-js CLI

```bash
cd backend/api
# Make sure SUPABASE_ACCESS_TOKEN is set
supabase db push
```

**Tables Created:**
- `notification` - All sent notifications
- `failed_notifications` - Failed attempts for retry
- `notification_events` - Event tracking
- `notification_channels` - Channel preferences
- `notification_templates` - Email templates

---

## 🧪 Testing the System

### Quick Start

1. **Open Test Dashboard**
   ```
   http://localhost:5173/notification-test
   ```

2. **Check Health Status**
   - Verify Resend, Supabase, and Socket.io are all ✅ Configured

3. **Test Basic Email**
   - Click "📧 Test Send Email"
   - Check inbox within 5 minutes
   - Toast notification appears on screen

4. **Test Advanced Notifications**
   - Enter email and tracking number
   - Test "Shipment Created" or "Status Update"
   - Verify email + toast + modal display

### API Endpoints

#### GET `/api/notifications/test/send-email`

```bash
curl http://localhost:3000/api/notifications/test/send-email
```

**Response:**
```json
{
  "success": true,
  "message": "Test email sent successfully",
  "data": {
    "recipientEmail": "test@example.com",
    "messageId": "msg_1234567890",
    "sentAt": "2024-01-15T10:30:00Z"
  },
  "timestamp": "2024-01-15T10:30:00.123Z"
}
```

#### POST `/api/notifications/test/shipment-created`

```bash
curl -X POST http://localhost:3000/api/notifications/test/shipment-created \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "customer@example.com",
    "trackingNumber": "GLX-2024-001",
    "recipientName": "John Doe",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA"
  }'
```

#### POST `/api/notifications/test/status-update`

```bash
curl -X POST http://localhost:3000/api/notifications/test/status-update \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "customer@example.com",
    "trackingNumber": "GLX-2024-001",
    "status": "IN_TRANSIT",
    "location": "Chicago, IL",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA"
  }'
```

#### GET `/api/notifications/stats`

```bash
curl http://localhost:3000/api/notifications/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSent": 145,
    "totalFailed": 3,
    "successRate": "97.9%",
    "avgSendTime": "1.2s",
    "lastWeek": {
      "total": 42,
      "failed": 1,
      "byType": {
        "shipment:created": 15,
        "shipment:status:updated": 20,
        ...
      }
    }
  }
}
```

#### GET `/api/notifications/failed`

```bash
curl http://localhost:3000/api/notifications/failed
```

#### GET `/api/notifications/health`

```bash
curl http://localhost:3000/api/notifications/health
```

---

## 📱 Frontend Integration

### 1. **Using NotificationContext Hook**

```tsx
import { useNotificationContext } from '../contexts/NotificationContext';

function MyComponent() {
  const { addNotification, showModal } = useNotificationContext();

  const handleAction = () => {
    // Show toast notification
    addNotification('Shipment created!', 'success', {
      title: '✅ Success',
      trackingNumber: 'GLX-2024-001',
      duration: 5000,
    });

    // Show detailed modal
    showModal(
      '✅ Shipment Created',
      'Your shipment is ready for pickup',
      'success',
      {
        trackingNumber: 'GLX-2024-001',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
      }
    );
  };

  return <button onClick={handleAction}>Create Shipment</button>;
}
```

### 2. **Emitting Socket.io Events**

Events are automatically triggered when shipments are created/updated. The system handles:

- **shipment:created** - When new shipment booked
- **shipment:status:updated** - When status changes
- **delivery:reminder** - 24 hours before delivery
- **delivery:confirmed** - When delivered
- **shipments:batch:update** - Warehouse bulk operations

### 3. **Component Integration Examples**

#### In ShipmentBookingFlow.tsx

```tsx
import { notificationTriggerService } from '../services/notificationTriggerService';

const handleBooking = async (data) => {
  const result = await createShipment(data);
  
  // Automatically triggers email + Socket event
  notificationTriggerService.triggerShipmentCreated({
    shipmentId: result.id,
    trackingNumber: result.trackingNumber,
    recipientEmail: result.recipientEmail,
    origin: result.origin,
    destination: result.destination,
    estimatedDelivery: result.estimatedDelivery,
  });
};
```

#### In Dashboard Status Update

```tsx
const handleStatusChange = (shipmentId, newStatus) => {
  updateShipmentStatus(shipmentId, newStatus);
  
  // Trigger status update notification
  notificationTriggerService.triggerStatusUpdate({
    trackingNumber: shipment.trackingNumber,
    recipientEmail: shipment.recipientEmail,
    status: newStatus,
    location: 'NYC Distribution Center',
  });
};
```

#### In Warehouse QR Scan

```tsx
const handleQRScan = async (trackingNumbers) => {
  const results = await processWarehouseScan(trackingNumbers);
  
  // Trigger batch update
  notificationTriggerService.triggerBatchUpdate({
    shipmentIds: trackingNumbers,
    action: 'DISPATCHED',
    location: 'NYC Warehouse',
    timestamp: new Date(),
  });
};
```

---

## 🎨 UI Components

### NotificationToast

**Located at:** `src/components/notifications/NotificationToast.tsx`

**Features:**
- Auto-dismiss (configurable duration, default 4s)
- 4 types: success (green), error (red), info (blue), warning (yellow)
- Fixed bottom-right corner with responsive padding
- Icon-based with close button
- Framer Motion animations

**Usage:**
```tsx
const { addNotification } = useNotificationContext();

addNotification('Shipment dispatched!', 'success', {
  title: '✅ Shipment Created',
  trackingNumber: 'GLX-2024-001',
  duration: 5000, // 5 seconds
});
```

### NotificationModal

**Located at:** `src/components/notifications/NotificationModal.tsx`

**Features:**
- Full-screen overlay with gradient header
- Detailed shipment information display
- Route visualization (Origin → Destination)
- Status timeline
- Action buttons (Dismiss, Track)
- Fully responsive (mobile-first)

**Usage:**
```tsx
const { showModal } = useNotificationContext();

showModal(
  '✅ Shipment Created',
  'Your shipment has been created and is ready for dispatch',
  'success',
  {
    trackingNumber: 'GLX-2024-001',
    status: 'CREATED',
    location: 'New York, NY',
    eta: '2024-01-20T15:00:00Z',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
  }
);
```

### NotificationBell

**Features:**
- Shows notification count badge
- Pulse animation when new notifications
- Click to navigate to notifications
- Mobile-responsive

---

## 📊 Monitoring & Debugging

### Check Service Status

```bash
# Health check endpoint
curl http://localhost:3000/api/notifications/health | jq
```

### View Notification Statistics

```bash
# Get stats from last 7 days
curl http://localhost:3000/api/notifications/stats | jq
```

### Monitor Failed Notifications

```bash
# Get failed notifications for retry
curl http://localhost:3000/api/notifications/failed | jq
```

### View Database Logs

```sql
-- Check all notifications
SELECT * FROM notification ORDER BY created_at DESC LIMIT 20;

-- Check failed notifications
SELECT * FROM failed_notifications ORDER BY created_at DESC LIMIT 10;

-- Get stats by event type
SELECT event_type, COUNT(*) as count, AVG(send_time_ms) as avg_time
FROM notification
WHERE created_at > NOW() - INTERVAL 7 DAY
GROUP BY event_type;

-- Check delivery success rate
SELECT 
  COUNT(*) as total,
  SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) as delivered,
  ROUND(SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as success_rate
FROM notification
WHERE created_at > NOW() - INTERVAL 30 DAY;
```

---

## 🐛 Troubleshooting

### Issue: Email not being sent

**Check 1:** RESEND_API_KEY is set
```bash
echo $RESEND_API_KEY
```

**Check 2:** Resend health check
```bash
curl http://localhost:3000/api/notifications/health | jq '.services.resend'
```

**Check 3:** View failed notifications
```bash
curl http://localhost:3000/api/notifications/failed | jq
```

### Issue: Socket.io not connecting

**Check 1:** Server started correctly
```bash
# Should see "✅ Socket.io Notification Gateway Initialized"
npm run start:dev
```

**Check 2:** CORS configuration
```bash
# Update SOCKET_IO_CORS_ORIGIN in .env to match frontend URL
SOCKET_IO_CORS_ORIGIN=http://localhost:5173
```

**Check 3:** Browser DevTools Network tab
- Look for WebSocket connection to `ws://localhost:3000/notifications`

### Issue: Database not logging notifications

**Check 1:** Supabase connection
```bash
curl http://localhost:3000/api/notifications/health | jq '.services.supabase'
```

**Check 2:** Database tables exist
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

**Check 3:** Migration ran successfully
```sql
SELECT COUNT(*) FROM notification;
```

---

## 🔐 Security Considerations

1. **API Keys**: Never commit `.env` files. Use `.env.example` for reference
2. **Email Validation**: Emails are validated before sending
3. **Rate Limiting**: Consider adding rate limits to test endpoints
4. **CORS**: Configure SOCKET_IO_CORS_ORIGIN to allowed domains only
5. **Authentication**: Consider adding API key authentication to endpoints

---

## 📦 Email Templates

Email templates are stored in Supabase and managed via the notification service:

- **Shipment Created**: Confirmation with tracking number
- **Status Update**: Current location and ETA
- **Delivery Reminder**: 24-hour pre-delivery notice
- **Delivery Confirmed**: Completion confirmation
- **Batch Update**: Warehouse operation summary

Templates support HTML + plain text fallback.

---

## 🚀 Next Steps

1. **Test the System**
   - Navigate to `/notification-test`
   - Run all tests
   - Verify emails arrive in 5 minutes

2. **Integrate with Shipments**
   - Shipment creation → Auto-email trigger ✅
   - Status updates → Auto-email trigger (ready for Dashboard)
   - Warehouse operations → Auto-email trigger (ready for Warehouse)

3. **Monitor Production**
   - Set up email alerts for failed notifications
   - Monitor delivery success rates
   - Track average send times

4. **Customize Templates**
   - Update email templates in Supabase
   - Add branding/logos
   - Localize for multiple languages

---

## 📚 API Reference

All endpoints return standardized response format:

```json
{
  "success": boolean,
  "message": string,
  "data": any,
  "error": string (if failed),
  "timestamp": ISO8601
}
```

---

## 💡 Performance Tips

- **Batch Operations**: Use `triggerBatchUpdate()` for multiple shipments
- **Caching**: Statistics are cached for 1 minute
- **Database Optimization**: Indexes created on event_type, status, created_at
- **Connection Pooling**: Socket.io handles concurrent connections efficiently

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- Tracking numbers should be unique per shipment
- Emails are sent asynchronously (returns immediately)
- Database logging happens after email sending
- Socket.io events broadcast to all connected clients by default

---

**Last Updated:** January 2024  
**System Version:** 1.0.0  
**Status:** Production Ready ✅
