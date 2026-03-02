# Complete Resend + Socket.io + Database Integration Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                     │
├─────────────────────────────────────────────────────────────────┤
│  Dashboard.tsx           TrackingPage.tsx      WarehouseOps.tsx  │
│      ↓                       ↓                       ↓            │
│  notificationTriggerService.triggerStatusUpdate()               │
│      ↓                                                           │
│  socketService.emit('shipment:status:updated', payload)        │
│      ↓                                                           │
│  Socket.io Client Connection                                   │
└──────────────────────────────┬──────────────────────────────────┘
                               ↓
                    Socket.io WebSocket
                               ↓
┌──────────────────────────────┬──────────────────────────────────┐
│              Backend (Node.js + Express + Socket.io)             │
├──────────────────────────────┬──────────────────────────────────┤
│                              ↓                                   │
│    SocketIONotificationBridge.on('shipment:status:updated')     │
│              ↓                              ↓                    │
│  shipmentEventHandler.                 notificationDatabaseService
│  handleShipmentStatusUpdate()          .logNotification()       │
│              ↓                              ↓                    │
│  notificationService.                  Supabase Table
│  sendNotification()                    'notifications'          │
│              ↓                                                   │
│  Resend.emails.send()                                          │
│              ↓                                                   │
└──────────────────────────────┬──────────────────────────────────┘
                               ↓
                    Resend Email Service
                               ↓
                        SMTP Gateway
                               ↓
                      Recipient Email
```

## Step 1: Backend Configuration

### 1.1 Environment Variables (.env)

```bash
# Resend Email Service
RESEND_API_KEY=re_g4h4ETjL_FFCggG5UteDADvPh1S4ESGMK
RESEND_FROM_EMAIL=notifications@globex-freight.com
RESEND_SUPPORT_EMAIL=support@globex-freight.com

# Supabase Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# Socket.io
SOCKET_IO_PORT=3000
SOCKET_IO_CORS_ORIGIN=http://localhost:5173,https://globex-freight.com
```

### 1.2 Initialize Services in Main Server File

**File: backend/api/src/main.ts**

```typescript
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

// Import notification services
import { initializeNotificationService } from './notifications/notification.service';
import { SocketIONotificationBridge } from './notifications/socket-notification.bridge';
import { notificationDatabaseService } from './notifications/notification-database.service';

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io with CORS
const io = new Server(httpServer, {
  cors: {
    origin: process.env.SOCKET_IO_CORS_ORIGIN?.split(',') || '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

// Initialize Resend notification service
const RESEND_API_KEY = process.env.RESEND_API_KEY;
if (RESEND_API_KEY) {
  initializeNotificationService(RESEND_API_KEY);
  console.log('✅ Resend Email Service Initialized');
} else {
  console.warn('⚠️ RESEND_API_KEY not found in environment variables');
}

// Initialize Socket.io notification bridge
const notificationBridge = new SocketIONotificationBridge(io);
console.log('✅ Socket.io Notification Bridge Initialized');

// Verify Supabase connection
const supabaseClient = notificationDatabaseService.getSupabaseClient();
if (supabaseClient) {
  console.log('✅ Supabase Notification Database Connected');
} else {
  console.warn('⚠️ Supabase not configured. Notification logging disabled.');
}

// Start server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log('📨 Email notifications: ' + (RESEND_API_KEY ? 'ENABLED' : 'DISABLED'));
  console.log('🔌 Socket.io: ENABLED');
});

export { httpServer, io };
```

## Step 2: Frontend Integration

### 2.1 Initialize Socket.io in Frontend

**File: src/index.tsx or src/main.tsx**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { socketService } from './services/socketService';

// Initialize Socket.io connection on app load
socketService.connect('user-id-or-session-id');

console.log('🔌 Socket.io connected, ready to receive notifications');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 2.2 Use in Dashboard Component

**File: src/pages/dashboard.tsx**

```typescript
import { useCallback } from 'react';
import { useGetShipments } from '@/hooks/useGetShipments';
import { useNotifications } from '@/hooks/useSocket';
import { notificationTriggerService } from '@/services/notificationTriggerService';

export const DashboardPage = () => {
  const user = useAuthContext().user;
  const { data: shipments } = useGetShipments();

  // Listen for incoming notifications
  useNotifications(user?.id, (notification) => {
    console.log('📬 Received notification:', notification);
    // Show toast, update UI, etc.
  });

  // Handle status change (e.g., user marks shipment as dispatched)
  const handleMarkAsDispatched = useCallback((shipment) => {
    // Update backend first
    updateShipmentStatus(shipment.id, 'DISPATCHED').then(() => {
      // Trigger email notification
      notificationTriggerService.triggerStatusUpdate({
        shipmentId: shipment.id,
        trackingNumber: shipment.trackingNumber,
        previousStatus: shipment.status,
        newStatus: 'DISPATCHED',
        location: shipment.currentLocation,
        origin: shipment.origin,
        destination: shipment.destination,
        recipientEmail: shipment.recipientEmail,
        recipientName: shipment.recipientName,
        estimatedDelivery: shipment.estimatedDelivery,
      });
    });
  }, []);

  return (
    <div>
      {/* Dashboard UI */}
      {shipments?.map((shipment) => (
        <ShipmentCard
          key={shipment.id}
          shipment={shipment}
          onMarkAsDispatched={handleMarkAsDispatched}
        />
      ))}
    </div>
  );
};
```

### 2.3 Use in Warehouse Operations

**File: src/pages/warehouse-operations.tsx**

```typescript
import { notificationTriggerService } from '@/services/notificationTriggerService';

export const WarehouseOperationsPage = () => {
  const handleBatchScan = (scannedShipments: any[]) => {
    const shipmentIds = scannedShipments.map((s) => s.id);
    const newStatus = 'IN_TRANSIT';

    // Trigger batch notification
    notificationTriggerService.triggerBatchUpdate({
      shipmentIds,
      status: newStatus,
      location: 'Warehouse A - Loading Bay 2',
    });

    // Update each shipment in database
    scannedShipments.forEach((shipment) => {
      notificationTriggerService.triggerStatusUpdate({
        shipmentId: shipment.id,
        trackingNumber: shipment.trackingNumber,
        previousStatus: shipment.status,
        newStatus: newStatus,
        location: 'Warehouse A - Loading Bay 2',
        origin: shipment.origin,
        destination: shipment.destination,
        recipientEmail: shipment.recipientEmail,
      });
    });
  };

  return (
    <div>
      {/* Warehouse UI with QR scanner */}
      <QRCodeScanner onScan={handleBatchScan} />
    </div>
  );
};
```

## Step 3: Database Logging

### 3.1 Run Migration

```bash
# Apply the notification schema to Supabase
psql -U postgres -h your-db-host -d postgres -f backend/api/migrations/notification_schema.sql
```

Or use Supabase Dashboard:
1. Go to SQL Editor
2. Click "New Query"
3. Copy contents of `notification_schema.sql`
4. Run the query

### 3.2 Verify Tables Created

```bash
# Check that tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name LIKE 'notification%';
```

Expected output:
```
notification_event
notification_preferences
notification_delivery_attempts
notification_templates
notifications
notification_audit_log
```

## Step 4: Sending Notifications

### 4.1 Test Email Sending

```typescript
// In your backend routes or services
import { getNotificationService } from './notifications/notification.service';

const testSendEmail = async () => {
  const notificationService = getNotificationService();

  if (!notificationService) {
    console.error('Notification service not initialized');
    return;
  }

  const result = await notificationService.sendNotification({
    email: 'test@example.com',
    subject: 'Test Email Subject',
    type: 'shipment_created',
    trackingNumber: 'GLX-TEST-001',
    shipmentId: 'shipment-123',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    recipientName: 'Test User',
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  console.log('Send result:', result);
  // Output: { success: true, messageId: 'msg_123456...' }
};
```

### 4.2 Test Socket.io Events

**Browser Console:**

```javascript
// Connect to server
const socket = io('http://localhost:3000');

// Emit test notification
socket.on('connect', () => {
  socket.emit('shipment:status:updated', {
    shipmentId: 'test-123',
    trackingNumber: 'GLX-TEST-001',
    previousStatus: 'PENDING',
    newStatus: 'DISPATCHED',
    location: 'New York Distribution Center',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    recipientEmail: 'test@example.com',
    recipientName: 'Test User',
  });
});

// Listen for response
socket.on('notification', (data) => {
  console.log('Notification received:', data);
});
```

## Step 5: Monitoring & Analytics

### 5.1 View Notification Stats

```typescript
import { notificationDatabaseService } from './notifications/notification-database.service';

// Get stats for last 7 days
const fromDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
const toDate = new Date();

const stats = await notificationDatabaseService.getNotificationStats(fromDate, toDate);
console.log('Stats:', stats);

// Output:
// [
//   {
//     notification_date: '2024-01-20',
//     notification_type: 'status_update',
//     total_sent: 42,
//     successfully_sent: 40,
//     failed: 2,
//     bounced: 0,
//     success_rate_percent: 95.24
//   },
//   ...
// ]
```

### 5.2 Check Failed Notifications

```typescript
// Get notifications that failed and need retry
const failedNotifications = await notificationDatabaseService.getFailedNotificationsForRetry(24);

console.log(`Found ${failedNotifications.length} failed notifications`);

// Retry sending
for (const notification of failedNotifications) {
  const result = await notificationService.sendNotification({
    email: notification.recipient_email,
    type: notification.notification_type,
    trackingNumber: notification.tracking_number,
    // ... other fields from notification object
  });

  if (result.success) {
    await notificationDatabaseService.updateNotificationStatus(notification.id, {
      status: 'sent',
      resendMessageId: result.messageId,
    });
  }
}
```

### 5.3 Dashboard Widget

Create a notification status dashboard:

```typescript
export const NotificationStatusWidget = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      const fromDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const toDate = new Date();
      const data = await notificationDatabaseService.getNotificationStats(fromDate, toDate);
      setStats(data);
    };

    loadStats();
  }, []);

  return (
    <div className="notification-status">
      <h3>Last 24 Hours</h3>
      {stats?.map((row) => (
        <div key={row.notification_type}>
          <span>{row.notification_type}</span>
          <span>{row.total_sent} sent</span>
          <span>{row.success_rate_percent}% success</span>
        </div>
      ))}
    </div>
  );
};
```

## Step 6: User Preferences

### 6.1 Notification Preferences UI

```typescript
export const NotificationPreferencesPage = () => {
  const user = useAuthContext().user;
  const [preferences, setPreferences] = useState(null);

  useEffect(() => {
    const loadPreferences = async () => {
      const prefs = await notificationDatabaseService.getNotificationPreferences(user.id);
      setPreferences(prefs);
    };
    loadPreferences();
  }, [user.id]);

  const handleUpdatePreferences = async (newPrefs) => {
    await notificationDatabaseService.updateNotificationPreferences(user.id, newPrefs);
    setPreferences(newPrefs);
  };

  return (
    <form onSubmit={(e) => handleUpdatePreferences(getFormData(e))}>
      <label>
        <input
          type="checkbox"
          checked={preferences?.shipment_created || false}
          onChange={(e) =>
            handleUpdatePreferences({
              ...preferences,
              shipment_created: e.target.checked,
            })
          }
        />
        Notify me when shipments are created
      </label>

      <label>
        <input
          type="checkbox"
          checked={preferences?.status_updates || false}
          onChange={(e) =>
            handleUpdatePreferences({
              ...preferences,
              status_updates: e.target.checked,
            })
          }
        />
        Notify me of status updates
      </label>

      <label>
        <input
          type="checkbox"
          checked={preferences?.delivery_reminders || false}
          onChange={(e) =>
            handleUpdatePreferences({
              ...preferences,
              delivery_reminders: e.target.checked,
            })
          }
        />
        Send delivery reminders
      </label>

      <button type="submit">Save Preferences</button>
    </form>
  );
};
```

## Step 7: Troubleshooting

### Issue: Emails not sending
**Solution:**
- Verify `RESEND_API_KEY` is correct
- Check Resend dashboard for error logs
- Verify recipient email is valid
- Check backend logs: `npm run dev 2>&1 | grep -E "(✉️|🔴)"`

### Issue: Socket.io events not received
**Solution:**
- Verify Socket.io server is running: `curl http://localhost:3000`
- Check CORS settings allow frontend origin
- Verify `socketService.isConnected()` returns true
- Check browser console for connection errors

### Issue: Database not logging
**Solution:**
- Verify Supabase credentials are correct
- Run migration: `.sql` file
- Check `notificationDatabaseService.getSupabaseClient()` is not null
- Verify `notifications` table exists: `SELECT COUNT(*) FROM notifications;`

## Next Steps

1. ✅ Deploy backend with Resend + Socket.io integration
2. ✅ Configure `.env` variables on production server
3. ✅ Run database migration on production Supabase
4. ✅ Test end-to-end: create shipment → receive email
5. ✅ Monitor Resend dashboard for delivery rates
6. ✅ Set up automated retry job for failed emails
7. ✅ Create admin dashboard for notification monitoring
8. ✅ Implement webhook handlers for Resend bounce/complaint events
