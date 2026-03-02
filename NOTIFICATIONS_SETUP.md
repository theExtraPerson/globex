# 🚀 Quick Setup Checklist

## Pre-Flight Checks

### ✅ Code & Dependencies

- [x] NotificationTestPage created at `src/pages/notification-test.tsx`
- [x] NotificationContext integrated in `src/main.tsx`
- [x] Route added to `src/App.tsx`
- [x] Backend dependencies installed: `@nestjs/websockets@10.1.1`, `socket.io`
- [x] Frontend components created: Toast, Modal, Context, Hook
- [x] API service client created: `notificationApiService.ts`
- [x] ShipmentBookingFlow updated with trigger

### ✅ Backend Files

- [x] `backend/api/src/notifications/notifications.module.ts`
- [x] `backend/api/src/notifications/notifications.gateway.ts`
- [x] `backend/api/src/notifications/notifications.controller.ts`
- [x] `backend/api/src/app.module.ts` (updated with NotificationsModule)
- [x] `backend/api/src/main.ts` (updated with initialization logging)

### ✅ Frontend Files

- [x] `src/components/notifications/NotificationToast.tsx`
- [x] `src/components/notifications/NotificationModal.tsx`
- [x] `src/hooks/useNotifications.ts`
- [x] `src/contexts/NotificationContext.tsx`
- [x] `src/services/notificationApiService.ts`
- [x] `src/pages/notification-test.tsx`

---

## 🔧 Environment Setup

### Step 1: Backend Environment Variables

Create or update `backend/api/.env`:

```bash
# Core Services
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://...

# Resend Email Service
RESEND_API_KEY=re_your_api_key_here

# Supabase Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Email Configuration
NOTIFICATIONS_FROM_EMAIL=notifications@globex-freight.com
NOTIFICATIONS_FROM_NAME=Globex Freight

# Socket.io
SOCKET_IO_NAMESPACE=/notifications
SOCKET_IO_CORS_ORIGIN=http://localhost:5173
SOCKET_IO_CORS_CREDENTIALS=true

# Optional: Email Service Config
EMAIL_REPLY_TO=support@globex-freight.com
MAX_RETRY_ATTEMPTS=3
RETRY_DELAY_MS=5000
```

### Step 2: Verify Backend Setup

```bash
cd backend/api
npm install  # Already done - 12 packages added
npm run start:dev
```

**Expected Log Output:**
```
[Nest] 01/15/2024, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 01/15/2024, 10:30:01 AM     LOG [InstanceLoader] AppModule dependencies initialized
🚀 Globex API listening on port 3000
[Nest] 01/15/2024, 10:30:02 AM     LOG [InstanceLoader] NotificationsModule dependencies initialized
✅ Resend Email Service Configured (API Key: re_xxx...)
✅ Socket.io Notification Gateway Initialized
📡 Notifications namespace: /notifications
```

### Step 3: Backend Health Check

```bash
curl http://localhost:3000/api/notifications/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "All services running",
  "data": {
    "uptime": "00:02:35",
    "services": {
      "resend": {
        "configured": true,
        "apiKey": "re_xxx..."
      },
      "supabase": {
        "configured": true,
        "url": "https://xxx.supabase.co"
      },
      "socketio": {
        "configured": true,
        "namespace": "/notifications"
      }
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## 🎯 Testing Workflow

### Step 1: Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend/api
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### Step 2: Open Test Dashboard

```
http://localhost:5173/notification-test
```

### Step 3: Run Tests in Order

#### Test 1: Health Check (Automatic)
- Page loads automatically displays service status
- ✅ All should show "Configured"

#### Test 2: Basic Email Test
1. Click "📧 Test Send Email"
2. Wait for toast notification
3. Check inbox for email from `notifications@globex-freight.com`
4. Expected subject: "Test Email from Globex Notifications"

#### Test 3: Shipment Created
1. Enter recipient email (or keep test@example.com)
2. Keep or change tracking number
3. Click "🚀 Test Shipment Created"
4. Verify toast appears
5. Verify modal shows shipment details
6. Check email for shipment confirmation

#### Test 4: Status Update
1. Change status dropdown (try "IN_TRANSIT")
2. Click "📤 Test Status Update"
3. Verify modal shows status change
4. Check email for status update

#### Test 5: View Statistics
1. Click "📊 Load Statistics"
2. Verify shows sent/failed counts
3. Verify breakdown by event type

---

## 📊 Database Setup

### Option 1: Supabase Dashboard (Recommended)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Open **SQL Editor**
4. Create new query
5. Copy from `backend/api/migrations/notification_schema.sql`
6. Run (should complete in <5 seconds)
7. Verify tables created

### Option 2: Command Line

```bash
# Install Supabase CLI if not already
npm install -g supabase

# Login
supabase login

# Run migration
cd backend/api
supabase db push

# Or use psql directly if you have credentials
psql $DATABASE_URL < migrations/notification_schema.sql
```

### Step 3: Verify Database Setup

```sql
-- Check tables created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name LIKE 'notification%';

-- Expected tables:
-- - notification
-- - failed_notifications
-- - notification_events
-- - notification_channels
-- - notification_templates

-- Check if table is empty (first time setup)
SELECT COUNT(*) FROM notification;  -- Should be 0
```

---

## ✅ Integration Verification

### Frontend Integration

```bash
# Check if NotificationProvider is wrapping App
grep -r "NotificationProvider" src/main.tsx
```

**Expected output:**
```
<NotificationProvider>
  <Router>
    <App />
  </Router>
</NotificationProvider>
```

### Backend Integration

```bash
# Check if NotificationsModule is imported
grep -r "NotificationsModule" backend/api/src/app.module.ts
```

**Expected output includes:**
```typescript
imports: [
  ...other modules,
  NotificationsModule,
]
```

---

## 🧪 Manual Testing (Curl Commands)

### 1. Test Email Endpoint

```bash
# Basic email test
curl http://localhost:3000/api/notifications/test/send-email

# With verbose output
curl -v http://localhost:3000/api/notifications/test/send-email | jq
```

### 2. Test Shipment Created

```bash
curl -X POST http://localhost:3000/api/notifications/test/shipment-created \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "your.email@example.com",
    "trackingNumber": "GLX-TEST-001",
    "recipientName": "Test User",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA"
  }' | jq
```

### 3. Test Status Update

```bash
curl -X POST http://localhost:3000/api/notifications/test/status-update \
  -H "Content-Type: application/json" \
  -d '{
    "recipientEmail": "your.email@example.com",
    "trackingNumber": "GLX-TEST-001",
    "status": "IN_TRANSIT",
    "location": "Chicago, IL",
    "origin": "New York, NY",
    "destination": "Los Angeles, CA"
  }' | jq
```

### 4. Check Statistics

```bash
curl http://localhost:3000/api/notifications/stats | jq
```

### 5. Health Check

```bash
curl http://localhost:3000/api/notifications/health | jq '.data.services'
```

---

## 🔍 Debugging Tips

### Frontend Debugging

**Check NotificationContext:**
```tsx
// In any component with useNotificationContext
const notifications = useNotificationContext();
console.log('Notifications:', notifications);
```

**Check Toast Display:**
- Open browser DevTools
- Look for toast element: `.fixed.bottom-0.right-0`
- Verify animation working

**Check Modal Display:**
- Click notification bell
- Modal should overlay center of screen
- Verify z-index (should be 50)

### Backend Debugging

**Check Socket.io Connection:**
```bash
# Server logs should show
[Nest] 01/15/2024 LOG [NotificationsGateway] Client connected
[Nest] 01/15/2024 LOG [NotificationsGateway] Socket connection: socket_id_here
```

**Check Email Sending:**
```bash
# Enable verbose logging in development
DEBUG=nestjs:* npm run start:dev
```

**Check Database Logging:**
```sql
-- Recent notifications
SELECT id, event_type, recipient_email, status, created_at 
FROM notification 
ORDER BY created_at DESC 
LIMIT 5;
```

---

## ⚠️ Common Issues & Solutions

### Issue: "Cannot find module 'NotificationContext'"

**Solution:**
```bash
# Verify file exists
ls -la src/contexts/NotificationContext.tsx

# Verify import path in main.tsx
grep "NotificationContext" src/main.tsx
```

### Issue: Socket.io not connecting

**Solution:**
1. Check backend is running
2. Verify CORS in `.env`: `SOCKET_IO_CORS_ORIGIN=http://localhost:5173`
3. Check browser console for WebSocket errors
4. Verify port 3000 is accessible

### Issue: Email not arriving

**Solution:**
1. Check Resend API key in `.env`
2. Verify recipient email is valid
3. Check spam/junk folder
4. Wait 5+ minutes (Resend sometimes delays)
5. Check `failed_notifications` table for errors

### Issue: Database tables not created

**Solution:**
```bash
# Verify Supabase credentials
echo $SUPABASE_URL
echo $SUPABASE_SERVICE_ROLE_KEY

# Run migration again
psql $DATABASE_URL < backend/api/migrations/notification_schema.sql

# Check for errors
SELECT * FROM pg_stat_statements LIMIT 1;
```

---

## 📱 Mobile Testing Checklist

- [ ] Toast notification fits on mobile screen
- [ ] Toast dismisses properly on mobile
- [ ] Modal is fully responsive on mobile
- [ ] Touch targets are at least 44px (buttons, close)
- [ ] Readable on mobile (text size, contrast)
- [ ] No horizontal scroll required

---

## 🎉 Success Criteria

You'll know everything is working when:

1. ✅ Backend health check passes (all services configured)
2. ✅ Test email arrives in inbox within 5 minutes
3. ✅ Toast notification appears after sending email
4. ✅ Modal shows with correct shipment details
5. ✅ Database shows notification record after test
6. ✅ Statistics show accurate counts
7. ✅ Components are responsive on mobile

---

## 📞 Support

### Resources

- [Resend Documentation](https://resend.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [NestJS WebSockets](https://docs.nestjs.com/websockets/gateways)
- [Socket.io Documentation](https://socket.io/docs/)

### Getting Help

1. Check `NOTIFICATIONS_IMPLEMENTATION.md` for detailed docs
2. Review error logs in backend console
3. Check browser DevTools Network tab for Socket.io
4. Use test endpoints to verify each component individually

---

## ✨ Next Steps

Once everything is working:

1. **Integrate with Real Shipments**
   - Update `ShipmentBookingFlow` ✅ (already done)
   - Update Dashboard status change handlers
   - Update Warehouse QR scan handlers

2. **Customize Email Templates**
   - Update templates in Supabase
   - Add company branding
   - Localize for different regions

3. **Monitor Production**
   - Set up email alerts for failures
   - Monitor delivery success rates
   - Optimize send times based on data

4. **Performance Optimization**
   - Cache email templates
   - Batch database inserts
   - Optimize Socket.io broadcasts

---

**Status:** ✅ Ready for Testing  
**Last Updated:** January 2024  
**Estimated Setup Time:** 15-30 minutes
