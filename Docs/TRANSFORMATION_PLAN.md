# 🚀 Globex Platform Transformation Plan

**Objective:** Convert Globex from a static marketing website into a **Production-Grade Freight Management SaaS Platform**

**Timeline:** 11 weeks | **Current State:** Vite + React SPA (marketing site) | **Target:** Full-stack logistics operations system

---

## 📊 Executive Overview

### Current Reality
- **Frontend:** React 18 + Vite + TailwindCSS ✅
- **Backend:** None (localStorage only) ❌
- **Database:** Client-side JSON mock ❌
- **Auth:** Mock context ❌
- **Integrations:** None ❌
- **Deployment:** Static hosting ready, no API infrastructure ❌

### Target Capability

After transformation, Globex enables:
```
Customer → Freight Booking → Quote Engine → Shipment Tracking → Payment → Invoice
                                              ↓
                            Admin Control Center → Logistics Operations
                                              ↓
                            Real-time Notifications → SMS/Email/Push
                                              ↓
                            Analytics Dashboard → Business Intelligence
```

---

## 🏗️ Recommended System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        GLOBEX PLATFORM                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FRONTEND LAYER                    BACKEND LAYER                 │
│  ├─ web/                           ├─ apps/api/                 │
│  │  ├─ customer portal             │  ├─ auth module            │
│  │  └─ react-query cache           │  ├─ shipments module       │
│  ├─ admin/                         │  ├─ pricing module         │
│  │  └─ ops dashboard               │  ├─ payments module        │
│  └─ socket.io client               │  ├─ notifications module   │
│                                    │  └─ tracking module        │
│  PERSISTENCE                       │                             │
│  ├─ Zustand (client state)         │  WORKERS                   │
│  └─ React Query (server state)     │  ├─ BullMQ jobs           │
│                                    │  └─ notification queue      │
│                                    │                             │
│  DATABASE (PostgreSQL)             │                             │
│  ├─ users table                    │                             │
│  ├─ shipments table                │  STORAGE                   │
│  ├─ quotes table                   │  └─ AWS S3 / Cloudinary   │
│  ├─ invoices table                 │                             │
│  ├─ shipment_events table          │  QUEUE BROKER              │
│  └─ payments table                 │  └─ Redis for caching      │
│                                    │                             │
│  EXTERNAL INTEGRATIONS             │                             │
│  ├─ Stripe (Payments)              │  MONITORING                │
│  ├─ Flutterwave (Africa)           │  └─ Error tracking         │
│  ├─ SMS/Email (Twilio/SendGrid)    │                             │
│  ├─ Geo APIs (GPS tracking)        │  CI/CD                     │
│  └─ Port Authority APIs            │  └─ GitHub Actions         │
│                                    │                             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 💾 Directory Structure (Target)

```
globex/
├── apps/
│   ├── web/                       ← Customer portal (your current Vite app lives here)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── stores/            ← Zustand stores (NEW)
│   │   │   ├── services/          ← API client (NEW)
│   │   │   └── types/
│   │   └── package.json
│   │
│   └── admin/                     ← Operations dashboard (NEW)
│       ├── src/
│       │   ├── pages/
│       │   ├── components/
│       │   └── layout/
│       └── package.json
│
├── backend/
│   ├── api/                       ← NestJS REST API (NEW)
│   │   ├── src/
│   │   │   ├── auth/              ← Auth module
│   │   │   ├── users/             ← Users management
│   │   │   ├── shipments/         ← Shipment lifecycle
│   │   │   ├── quotes/            ← Rate engine
│   │   │   ├── invoices/          ← Billing
│   │   │   ├── payments/          ← Payment webhooks
│   │   │   ├── notifications/     ← Email/SMS dispatch
│   │   │   ├── tracking/          ← GPS & status updates
│   │   │   ├── admin/             ← Admin operations
│   │   │   └── shared/            ← Common utilities
│   │   └── package.json
│   │
│   ├── workers/                   ← Background jobs (NEW)
│   │   ├── src/
│   │   │   ├── jobs/
│   │   │   │   ├── email-notifications.job.ts
│   │   │   │   ├── shipment-updates.job.ts
│   │   │   │   └── analytics-sync.job.ts
│   │   │   └── queue.service.ts
│   │   └── package.json
│   │
│   └── prisma/                    ← Database layer (NEW)
│       ├── schema.prisma
│       └── migrations/
│
├── database/
│   └── postgres/
│       ├── init.sql               ← Schema bootstrap
│       └── seed.ts                ← Sample data
│
├── integrations/
│   ├── stripe/                    ← Payment provider
│   ├── twilio/                    ← SMS/Email
│   └── carriers/                  ← Shipping APIs
│
├── docs/
│   ├── API.md                     ← API documentation
│   ├── DEPLOYMENT.md
│   └── DATABASE_SCHEMA.md
│
├── docker-compose.yml             ← Local dev environment
├── .github/
│   └── workflows/
│       └── deploy.yml             ← CI/CD pipeline
│
└── .env.example                   ← Environment template
```

---

## 📦 Phase 1: Foundation (Weeks 1-3)

### Sprint 1.1: Frontend Dependency Upgrades

**Objective:** Modernize React + Router stack while maintaining existing components.

**Actions:**
```bash
cd apps/web

# Router v6 upgrade (BREAKING - critical)
npm uninstall react-router-dom
npm install react-router-dom@6

# State management + API client
npm install zustand @tanstack/react-query axios

# Form validation
npm install react-hook-form zod

# Auth tokens
npm install jwt-decode

# Real-time (optional, for live tracking)
npm install socket.io-client
```

**Migration Notes:**
- React Router v5 `<Switch>` → v6 `<Routes>`
- Extract routes to separate component
- Wrap app with `<BrowserRouter>`
- Implement protected route wrapper

**Estimate:** 3 days | **Deliverable:** App.tsx refactored with v6 routing

---

### Sprint 1.2: Backend Infrastructure Setup

**Objective:** Initialize NestJS API with database connectivity.

**Actions:**
```bash
# Create backend folder
mkdir -p backend/api backend/workers

# Bootstrap NestJS project
npx @nestjs/cli@latest new backend/api --package-manager npm --skip-git

# Install core dependencies
cd backend/api
npm install @nestjs/common @nestjs/core @nestjs/jwt @nestjs/passport @nestjs/config
npm install @prisma/client prisma
npm install passport passport-jwt bcrypt

# Install dev dependencies
npm install --save-dev @types/bcrypt @types/passport-jwt
```

**Prisma Setup:**
```bash
npx prisma init
# Creates: prisma/schema.prisma + .env.local
```

**Estimate:** 2 days | **Deliverable:** NestJS project skeleton with Prisma configured

---

### Sprint 1.3: Database Schema Design

**Objective:** Design & implement PostgreSQL schema matching Globex business logic.

**Create File:** `backend/prisma/schema.prisma`

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ========== USERS ==========
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String
  name          String
  phone         String?
  company       String?
  role          UserRole  @default(CUSTOMER)
  avatar        String?
  
  // Relations
  shipments     Shipment[]
  quotes        Quote[]
  invoices      Invoice[]
  notifications Notification[]
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([email])
  @@index([role])
}

enum UserRole {
  CUSTOMER
  DISPATCHER
  ADMIN
  CARRIER
  SUPPORT
}

// ========== QUOTES ==========
model Quote {
  id            String    @id @default(cuid())
  userId        String?
  user          User?     @relation(fields: [userId], references: [id])
  
  origin        String
  destination   String
  weight        Float
  dimensions    String
  description   String?
  
  cadPrice      Float
  ugxPrice      Float
  
  status        QuoteStatus @default(PENDING)
  validUntil    DateTime
  
  shipmentId    String?
  shipment      Shipment? @relation(fields: [shipmentId], references: [id])
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([userId])
  @@index([status])
}

enum QuoteStatus {
  PENDING
  ACCEPTED
  CONVERTED
  EXPIRED
  REJECTED
}

// ========== SHIPMENTS ==========
model Shipment {
  id                String    @id @default(cuid())
  userId            String
  user              User      @relation(fields: [userId], references: [id])
  
  trackingNumber    String    @unique
  origin            String
  destination       String
  weight            Float
  dimensions        String
  description       String?
  
  type              ShipmentType @default(SEA_FREIGHT)
  status            ShipmentStatus @default(PENDING)
  
  cadPrice          Float
  ugxPrice          Float
  
  estimatedDelivery DateTime
  actualDelivery    DateTime?
  
  // Relations
  events            ShipmentEvent[]
  invoice           Invoice?
  quote             Quote?
  
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  @@index([userId])
  @@index([status])
  @@index([trackingNumber])
}

enum ShipmentType {
  SEA_FREIGHT
  AIR_FREIGHT
  ROAD_TRANSPORT
  RAIL_FREIGHT
}

enum ShipmentStatus {
  PENDING
  CONFIRMED
  PACKED
  DISPATCHED
  IN_TRANSIT
  CUSTOMS_CLEARANCE
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
}

// ========== SHIPMENT EVENTS ==========
model ShipmentEvent {
  id            String    @id @default(cuid())
  shipmentId    String
  shipment      Shipment  @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  
  status        ShipmentStatus
  location      String?
  latitude      Float?
  longitude     Float?
  notes         String?
  
  timestamp     DateTime  @default(now())
  
  @@index([shipmentId])
  @@index([timestamp])
}

// ========== INVOICES ==========
model Invoice {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  shipmentId    String    @unique
  shipment      Shipment  @relation(fields: [shipmentId], references: [id])
  
  amount        Float
  currency      String    @default("CAD")
  status        InvoiceStatus @default(PENDING)
  
  dueDate       DateTime
  paidAt        DateTime?
  
  paymentId     String?   @unique
  payment       Payment?  @relation(fields: [paymentId], references: [id])
  
  items         InvoiceItem[]
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([userId])
  @@index([status])
}

enum InvoiceStatus {
  PENDING
  PAID
  OVERDUE
  CANCELLED
  REFUNDED
}

model InvoiceItem {
  id            String    @id @default(cuid())
  invoiceId     String
  invoice       Invoice   @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  
  description   String
  quantity      Int
  unitPrice     Float
  total         Float
  
  @@index([invoiceId])
}

// ========== PAYMENTS ==========
model Payment {
  id            String    @id @default(cuid())
  invoiceId     String    @unique
  invoice       Invoice   @relation(fields: [invoiceId], references: [id])
  
  amount        Float
  currency      String
  status        PaymentStatus @default(PENDING)
  
  gateway       PaymentGateway
  transactionId String
  
  webhook       Json?
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([status])
  @@index([transactionId])
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
  REFUNDED
}

enum PaymentGateway {
  STRIPE
  FLUTTERWAVE
  MTN_MOMO
}

// ========== NOTIFICATIONS ==========
model Notification {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  title         String
  message       String
  type          NotificationType
  read          Boolean   @default(false)
  
  relatedType   String?
  relatedId     String?
  
  channels      String[]  @default(["IN_APP"])
  
  createdAt     DateTime  @default(now())
  
  @@index([userId])
  @@index([read])
}

enum NotificationType {
  INFO
  SUCCESS
  WARNING
  DANGER
}
```

**Estimate:** 2 days | **Deliverable:** Prisma schema complete and migrations generated

---

### Sprint 1.4: Authentication Module (NestJS)

**Objective:** Implement JWT-based authentication with role-based access control (RBAC).

**Create:** `backend/api/src/auth/` module

**Key Files:**
- `auth.module.ts` - JWT + Passport strategy
- `auth.service.ts` - Login/register logic
- `jwt.strategy.ts` - JWT validation
- `auth.guard.ts` - Route protection
- `roles.guard.ts` - Role-based access

**Estimate:** 3 days | **Deliverable:** `/auth/login`, `/auth/register`, `/auth/refresh` endpoints

---

## 🚢 Phase 2: Core Logistics (Weeks 4-7)

### Sprint 2.1: Quote Engine Module

**Objective:** Build rate calculation service + REST API.

**Backend Structure:**
```
backend/api/src/quotes/
├── quotes.controller.ts
├── quotes.service.ts
├── quotes.module.ts
├── dto/
│   ├── create-quote.dto.ts
│   └── update-quote.dto.ts
└── pricing.service.ts
```

**Core Logic:**
```typescript
// Pricing calculation
baseRate = weight × RATE_PER_KG[route]
surcharges = fuel + insurance + handling
totalQuote = baseRate + surcharges

// Example routes
Toronto → Kampala: $14/kg
Vancouver → Uganda: $12/kg
Montreal → Entebbe: $15/kg
```

**API Endpoints:**
```
POST   /quotes              → Create quote
GET    /quotes/:id          → Fetch quote
GET    /quotes?userId=X     → List user quotes
PATCH  /quotes/:id          → Update quote
DELETE /quotes/:id          → Cancel quote
POST   /quotes/:id/convert  → Convert to shipment
```

**Frontend Component:** `apps/web/src/components/QuoteForm.tsx`

**Estimate:** 4 days | **Deliverable:** Full quote lifecycle working end-to-end

---

### Sprint 2.2: Shipment Booking System

**Objective:** Convert quotes → shipments with tracking number generation.

**Backend Services:**
- Shipment creation from quote
- Tracking number generation (GLX-2026-000123)
- Status workflow automation
- Shipment validation

**API Endpoints:**
```
POST   /shipments              → Create from quote
GET    /shipments/:id          → Get shipment details
GET    /shipments?userId=X     → User's shipments
PATCH  /shipments/:id/status   → Update status (admin only)
GET    /tracking/:number       → Public tracking
```

**Event System:**
Each status change → creates `ShipmentEvent` record → triggers notifications

**Estimate:** 3 days | **Deliverable:** Shipments can be created and tracked

---

### Sprint 2.3: Customer Dashboard & Tracking

**Objective:** Build React dashboard pulling real API data.

**Frontend Pages & Components:**

**`apps/web/src/pages/dashboard.tsx`**
- Shipment overview cards
- Quick stats (in transit, delivered, pending)
- Recent shipments table
- Action buttons (new shipment, view tracking)

**`apps/web/src/components/ShipmentCard.tsx`**
- Enhanced with API calls
- Real-time status updates via React Query

**`apps/web/src/pages/tracking.tsx`**
- Public tracking page (no login required)
- Timeline visualization with TailwindCSS
- Leaflet map showing current location (if GPS available)

**React Query Setup:**
```typescript
// apps/web/src/hooks/useShipments.ts
export function useShipments() {
  return useQuery({
    queryKey: ['shipments'],
    queryFn: () => apiClient.get('/shipments'),
    staleTime: 30000, // 30 seconds
  });
}
```

**Estimate:** 4 days | **Deliverable:** Dashboard pulls live data from API

---

### Sprint 2.4: Real-Time Tracking UI

**Objective:** Build shipment timeline + GPS visualization.

**Components:**
- **Timeline:** status flow (pending → packed → dispatched → delivered)
- **Leaflet Map:** current shipment location
- **Status Badge:** color-coded status
- **ETA Countdown:** estimated delivery timer

**Optional WebSocket Enhancement:**
```typescript
// Enable real-time updates for dispatchers
io.emit('shipment.updated', { shipmentId, status, location })
```

**Estimate:** 3 days | **Deliverable:** Tracking pages fully functional

---

## 📊 Phase 3: Operations & Payments (Weeks 8-9)

### Sprint 3.1: Admin Logistics Dashboard

**Objective:** Build operations control center for dispatchers/admins.

**`apps/admin/` structure:**
```
admin/
├── src/
│   ├── pages/
│   │   ├── dashboard.tsx        ← Overview KPIs
│   │   ├── shipments.tsx        ← Dispatch management
│   │   ├── users.tsx            ← User management
│   │   ├── quotes.tsx           ← Quote approval
│   │   └── analytics.tsx        ← Business metrics
│   ├── components/
│   │   ├── ShipmentForm.tsx     ← Update status
│   │   └── AdminLayout.tsx
│   └── hooks/
│       └── useAdmin.ts          ← Admin permissions
└── package.json
```

**Capabilities:**
- Update shipment status in real-time
- Assign shipments to carriers
- Verify payments
- View customer management
- Export reports (CSV/PDF)

**Estimate:** 4 days | **Deliverable:** Admin panel deployed and operational

---

### Sprint 3.2: Payments Integration

**Objective:** Integrate Stripe + Flutterwave for invoice payment.

**Backend Implementation:**

`backend/api/src/payments/`
- Stripe integration (cards, bank transfers)
- Flutterwave integration (African payment methods)
- Webhook handlers for payment confirmation
- Idempotency keys for safe retries

**Payment Flow:**
```
Invoice Created → Payment Link Generated → Customer Pays → Webhook → Status Updated
```

**API Endpoints:**
```
POST   /payments/create-session    → Stripe checkout session
POST   /payments/webhook/stripe    → Stripe webhook handler
POST   /payments/webhook/flutterwave → Flutterwave webhook
GET    /invoices/:id/status        → Payment status check
```

**Frontend:**
```typescript
// apps/web/src/components/PaymentButton.tsx
import { loadStripe } from '@stripe/js';

const stripe = await loadStripe(STRIPE_KEY);
await stripe.redirectToCheckout({ sessionId });
```

**Estimate:** 4 days | **Deliverable:** End-to-end payment processing working

---

### Sprint 3.3: Notification System

**Objective:** Multi-channel alerts (Email, SMS, Push).

**Backend Services:**
```
notifications/
├── email.service.ts      ← SendGrid integration
├── sms.service.ts        ← Twilio integration
├── push.service.ts       ← Firebase Cloud Messaging
└── notifications.queue.ts ← BullMQ async dispatch
```

**Triggers:**
- New shipment created → customer notified
- Shipment dispatched → customer + carrier notified
- Delivery confirmed → invoice emailed
- Payment received → receipt emailed
- Customs clearance → alerts sent
- Delivery delayed → SMS alert

**Installation:**
```bash
npm install bullmq redis nestjs-bullmq
npm install twilio @sendgrid/mail
npm install firebase-admin
```

**Estimate:** 3 days | **Deliverable:** Notification queue operational

---

## 🎯 Phase 4: Optimization & Deployment (Weeks 10-11)

### Sprint 4.1: Security Hardening

**Implement:**

```typescript
// 1. CORS configuration
app.enableCors({
  origin: 'https://globex.app',
  credentials: true,
});

// 2. Rate limiting
import { ThrottlerModule } from '@nestjs/throttler';
@Module({
  imports: [ThrottlerModule.forRoot([
    { ttl: 60, limit: 100 }, // 100 requests/minute
  ])],
})

// 3. Helmet security headers
app.use(helmet());

// 4. Input validation
@Post()
create(@Body() createQuoteDto: CreateQuoteDto) { ... }
```

**Estimate:** 2 days

---

### Sprint 4.2: Frontend Performance Tuning

**Actions:**
- React Query caching strategy
- Code splitting with React lazy()
- Image optimization
- Bundle size analysis

```bash
npm install --save-dev webpack-bundle-analyzer
```

**Estimate:** 2 days

---

### Sprint 4.3: Deployment Pipeline

**Deploy to:**
- **Frontend:** Vercel (apps/web)
- **Admin:** Vercel (apps/admin)
- **API:** Render or AWS EC2
- **Database:** Supabase PostgreSQL
- **Storage:** AWS S3

**GitHub Actions Workflow:**
```yaml
# .github/workflows/deploy.yml
name: Deploy Globex
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm install
      - run: npm run lint
      - run: npm run test
  
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - run: npm run build --workspace=apps/web
      - run: vercel deploy --prod

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - run: npm run build --workspace=backend/api
      - run: render deploy --prod
```

**Estimate:** 3 days

---

## 🔑 Critical Modules Summary

| Module | Purpose | Status | Complexity |
|--------|---------|--------|-----------|
| **Auth** | JWT + RBAC | Phase 1 | ⭐⭐ |
| **Quotes** | Rate calculation | Phase 2 | ⭐⭐⭐ |
| **Shipments** | Booking & tracking | Phase 2 | ⭐⭐⭐ |
| **Payments** | Stripe + Flutterwave | Phase 3 | ⭐⭐⭐ |
| **Notifications** | Email/SMS/Push | Phase 3 | ⭐⭐ |
| **Admin** | Operations dashboard | Phase 3 | ⭐⭐⭐⭐ |
| **Analytics** | Business intelligence | Phase 4 | ⭐⭐⭐ |

---

## 📋 Week-by-Week Breakdown

| Week | Sprint | Deliverable | Dependencies |
|------|--------|-------------|--------------|
| 1 | 1.1-1.2 | Upgraded frontend, NestJS skeleton | Node 18+ |
| 2 | 1.3-1.4 | Database schema, auth endpoints | PostgreSQL |
| 3 | 1.4 (cont) | JWT working, protected routes | ✅ |
| 4 | 2.1 | Quote engine complete | Auth module |
| 5 | 2.2-2.3 | Shipment booking + dashboard | Quote engine |
| 6 | 2.4 | Tracking UI + real-time | Shipment module |
| 7 | 2.1-2.4 (QA) | Core features tested | Dev database |
| 8 | 3.1-3.2 | Admin panel, payments | Core features |
| 9 | 3.3 | Notifications operational | BullMQ + Redis |
| 10 | 4.1-4.2 | Security + performance | All modules |
| 11 | 4.3 | Deployed to production | Ready for launch |

---

## 🛠️ Essential Dependencies by Phase

### Phase 1 (Frontend)
```json
{
  "zustand": "^4.x",
  "@tanstack/react-query": "^5.x",
  "axios": "^1.x",
  "react-hook-form": "^7.x",
  "zod": "^3.x",
  "jwt-decode": "^4.x",
  "react-router-dom": "^6.x"
}
```

### Phase 1 (Backend)
```json
{
  "@nestjs/common": "^10.x",
  "@nestjs/core": "^10.x",
  "@nestjs/jwt": "^12.x",
  "@nestjs/passport": "^10.x",
  "@prisma/client": "^5.x",
  "passport": "^0.7.x",
  "passport-jwt": "^4.x",
  "bcrypt": "^5.x"
}
```

### Phase 2
```json
{
  "@nestjs/config": "^3.x",
  "@nestjs/typeorm": "^10.x",
  "socket.io": "^4.x",
  "socket.io-client": "^4.x"
}
```

### Phase 3
```json
{
  "stripe": "^14.x",
  "flutterwave-node-v3": "^1.x",
  "bullmq": "^4.x",
  "twilio": "^4.x",
  "@sendgrid/mail": "^7.x",
  "firebase-admin": "^12.x"
}
```

---

## 🚀 Quick Start Commands

```bash
# Phase 1.1: Router upgrade
cd apps/web
npm install react-router-dom@6 zustand @tanstack/react-query axios

# Phase 1.2: Backend setup
mkdir -p backend/api backend/workers
npx @nestjs/cli@latest new backend/api

# Phase 1.3: Database
cd backend/api
npm install @prisma/client prisma
npx prisma init

# Phase 1.4: First migration
npx prisma migrate dev --name init

# Phase 2+: Add features iteratively
npm install stripe flutterwave-node-v3 bullmq
```

---

## 📝 Key Implementation Files to Create

```
PRIORITY 1 (Week 1-2):
[ ] apps/web/src/stores/authStore.ts          → Zustand auth
[ ] apps/web/src/services/apiClient.ts        → Axios config
[ ] apps/web/src/App.tsx                      → Router v6 setup
[ ] backend/api/src/auth/auth.module.ts       → Auth service
[ ] backend/api/src/users/users.module.ts     → Users CRUD
[ ] backend/prisma/schema.prisma              → DB schema

PRIORITY 2 (Week 3-5):
[ ] backend/api/src/quotes/quotes.service.ts  → Pricing logic
[ ] backend/api/src/shipments/shipments.service.ts → Booking
[ ] apps/web/src/hooks/useShipments.ts        → React Query
[ ] apps/web/src/pages/dashboard.tsx          → Dashboard v2
[ ] apps/web/src/pages/tracking.tsx           → Tracking v2

PRIORITY 3 (Week 6-9):
[ ] apps/admin/ (complete app)                → Operations UI
[ ] backend/api/src/payments/                 → Stripe+Flutterwave
[ ] backend/api/src/notifications/            → BullMQ queue
[ ] .github/workflows/deploy.yml              → CI/CD

PRIORITY 4 (Week 10-11):
[ ] docker-compose.yml                        → Local dev
[ ] docs/API.md                               → API docs
[ ] docs/DEPLOYMENT.md                        → Deploy guide
```

---

## ✅ Success Criteria

- [ ] React Router v6 migration complete
- [ ] NestJS API serving all core modules
- [ ] PostgreSQL database operational with migrations
- [ ] JWT auth protecting endpoints
- [ ] Quote → Shipment → Payment workflow functional
- [ ] Customer dashboard pulling live API data
- [ ] Admin panel dispatchers can update shipments
- [ ] Notifications sent on shipment status changes
- [ ] Stripe and Flutterwave webhooks processing payments
- [ ] CI/CD pipeline deploying on every merge
- [ ] All core pages (login, booking, tracking, dashboard) work end-to-end
- [ ] Lighthouse performance score >80
- [ ] Zero security vulnerabilities in `npm audit`

---

## 🎯 Post-Launch Roadmap

**Weeks 12-16:** Beta testing with pilot customers

**Weeks 17-20:** Advanced features
- Real-time GPS tracking with WebSocket
- Analytics & reporting dashboard
- Customer API for partners
- Mobile app (React Native)
- Machine learning for ETA prediction

**Ongoing:**
- Carrier integrations (DHL, Maersk, FedEx)
- Port authority API connections
- Customs clearance automation
- Advanced billing (volume discounts, contracts)
- Sustainability metrics (carbon tracking)

---

**Generated:** 2026-02-27 | **Status:** Ready for implementation
