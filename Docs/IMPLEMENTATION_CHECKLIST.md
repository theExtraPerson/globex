# 🎯 Globex Transformation Implementation Checklist

## Phase 1: Foundation (Weeks 1-3)

### Week 1: Frontend Upgrades & Backend Setup

#### Sprint 1.1: React Router v6 Migration
- [x] Review React Router v5 → v6 breaking changes
- [x] Update imports in [App.tsx](src/App.tsx)
  - [x] Replace `<Switch>` with `<Routes>`
  - [x] Replace `<Route component={Page} />` with `<Route element={<Page />} />`
  - [x] Update path definitions
- [x] Wrap App with `<BrowserRouter>`
- [x] Test routing manually
- [x] Fix any navigation link issues
- [x] Verify all existing pages still route correctly

#### Sprint 1.1: State Management Setup
- [x] Install Zustand: `npm install zustand`
- [x] Create `apps/web/src/stores/authStore.ts`
  - [x] defineState (user, token, isLoading)
  - [x] Actions (login, logout, setUser)
- [x] Create `apps/web/src/stores/shipmentStore.ts`
- [x] Update [AuthContext.tsx](src/contexts/AuthContext.tsx) to use Zustand or convert entirely
- [x] Test auth state persistence

#### Sprint 1.1: API Client Setup
- [x] Install axios + React Query: `npm install axios @tanstack/react-query`
- [x] Create `apps/web/src/services/apiClient.ts`
  - [x] Configure base URL (will point to backend)
  - [x] Add interceptors for JWT tokens
  - [x] Handle 401 errors (token expiry)
- [x] Create `apps/web/src/hooks/useAuth.ts` (React Query wrapper)
- [x] Create `apps/web/src/hooks/useShipments.ts`
- [x] Create `apps/web/src/hooks/useQuotes.ts`

#### Sprint 1.2: NestJS Backend Initialization
- [x] Create `backend/api` directory: `npx @nestjs/cli@latest new backend/api`
- [x] Remove default NestJS files (AppModule boilerplate)
- [x] Install core packages:
  ```bash
  npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
  npm install @prisma/client prisma
  npm install @nestjs/config dotenv
  ```
- [x] Copy `.env.example` to `.env.local`
- [x] Run `npx prisma init`
- [x] Verify NestJS dev server starts: `npm run start:dev`

### Week 2: Database & Auth

#### Sprint 1.3: PostgreSQL Setup
- [x] Install PostgreSQL locally or use Supabase
  ```bash
  docker run --name postgres -e POSTGRES_PASSWORD=postgres -d postgres
  ```
- [x] Create database: `CREATE DATABASE globex_dev;`
- [x] Create [Prisma schema](backend/prisma/schema.prisma) with:
  - [x] Users table
  - [x] Quotes table
  - [x] Shipments table
  - [x] ShipmentEvents table
  - [x] Invoices table
  - [x] Payments table
  - [x] Notifications table
- [x] Run initial migration: `npx prisma migrate dev --name init`
- [x] Verify Prisma Studio: `npx prisma studio`
- [x] Create database seed script: `prisma/seed.ts`
  - [x] Insert sample users
  - [x] Insert sample quotes
  - [x] Insert sample shipments
- [x] Run seed: `npx prisma db seed`

#### Sprint 1.4: Authentication Module
- [x] Create `backend/api/src/auth/` directory
- [x] Generate auth module: `nest g module auth`
- [x] Generate auth service: `nest g service auth`
- [x] Create `auth.controller.ts` with endpoints:
  - [x] POST `/auth/register`
  - [x] POST `/auth/login`
  - [x] POST `/auth/refresh`
  - [x] POST `/auth/logout` (built-in via stateless JWT)
- [x] Create `jwt.strategy.ts` for JWT validation
- [x] Create `jwt.guard.ts` for route protection
- [x] Create `roles.guard.ts` for RBAC
- [x] Test endpoints with Postman/curl
- [x] Integrate JWT into user context

#### Sprint 1.4: Users Module
- [x] Generate users module: `nest g resource users`
- [x] Create [User DTO](backend/api/src/users/dto/user.dto.ts) with validation
- [x] Implement endpoints:
  - [x] POST `/users` - Create user (admin only)
  - [x] GET `/users` - List users (admin, dispatcher)
  - [x] GET `/users/:id` - Get user profile (admin, dispatcher)
  - [x] PUT `/users/:id` - Update profile (admin, dispatcher)
  - [x] DELETE `/users/:id` - Delete user (admin only)
  - [x] POST `/users/:id/deactivate` - Deactivate user (admin only)
  - [x] POST `/users/:id/activate` - Activate user (admin only)
- [x] Add password hashing (bcrypt)
- [x] Test RBAC (customer can't create other users)
- [x] All API tests passed (7/7)

### Week 3: Core Infrastructure

#### Sprint 1.4 (continued): Config & Middleware
- [ ] Setup ConfigModule in `app.module.ts`
  - [ ] Load `.env` vars
  - [ ] Define config schema
- [ ] Add global middleware:
  - [ ] CORS configuration
  - [ ] Helmet security headers
  - [ ] Error handling middleware
  - [ ] Request logging middleware
- [ ] Create global exception filter
- [ ] Setup validation pipes with `class-validator`

#### Verification
- [ ] [ ] All 3 auth endpoints working (register, login, refresh)
- [ ] [ ] User can login and receive JWT token
- [ ] [ ] Protected routes reject requests without token
- [ ] [ ] Admin endpoints only accessible to admin role
- [ ] [ ] Database migrations clean and seeded
- [ ] [ ] Frontend can make API calls to backend

---

## Phase 2: Core Logistics (Weeks 4-7)

### Week 4: Quote Engine

#### Sprint 2.1: Pricing Service
- [ ] Create `backend/api/src/quotes/` directory
- [ ] Generate quotes module: `nest g resource quotes`
- [ ] Create `pricing.service.ts` with logic:
  ```
  calculateQuote(origin, destination, weight, type) {
    baseRate = RATES[route]
    weight_charge = weight × baseRate
    fuel_surcharge = weight_charge × FUEL_SURCHARGE
    insurance = weight × INSURANCE_PER_KG
    total = weight_charge + fuel_surcharge + insurance
    return { cadPrice: total, ugxPrice: total × CAD_TO_UGX_RATE }
  }
  ```
- [ ] Create [CreateQuoteDto](backend/api/src/quotes/dto/create-quote.dto.ts)
- [ ] Implement endpoints:
  - [ ] POST `/quotes` - Create quote for anonymous/authenticated user
  - [ ] GET `/quotes/:id` - Get quote details
  - [ ] GET `/quotes` - List user's quotes (paginated)
  - [ ] PATCH `/quotes/:id` - Update quote details
  - [ ] DELETE `/quotes/:id` - Mark quote as expired
  - [ ] POST `/quotes/:id/convert` - Convert quote to shipment
- [ ] Test pricing calculations with different routes
- [ ] Test quote validity period (24/48 hours)

#### Sprint 2.1: Frontend Quote Form
- [ ] Update/create [QuoteForm component]
  - [ ] Use `react-hook-form` for form management
  - [ ] Use `zod` for validation
  - [ ] Origin/destination dropdowns with cities
  - [ ] Weight and dimensions inputs
  - [ ] Freight type selector (air/sea/road)
- [ ] Create `useQuotes.ts` hook (React Query)
- [ ] Implement form submission → API call
- [ ] Display quote results with both currencies
- [ ] Add quote comparison feature

### Week 5: Shipment Booking

#### Sprint 2.2: Shipment Service
- [ ] Create `backend/api/src/shipments/` directory
- [ ] Generate shipments module: `nest g resource shipments`
- [ ] Create `shipment.service.ts` with:
  - [ ] Create shipment from quote
  - [ ] Generate tracking number: `generateTrackingNumber()`
  - [ ] Initialize status as PENDING
  - [ ] Create initial ShipmentEvent (PENDING status)
- [ ] Create [CreateShipmentDto](backend/api/src/shipments/dto/)
- [ ] Implement endpoints:
  - [ ] POST `/shipments` - Create from quote
  - [ ] GET `/shipments/:id` - Get shipment details
  - [ ] GET `/shipments` - List user's shipments (with filters)
  - [ ] PATCH `/shipments/:id` - Update (admin updating status)
  - [ ] GET `/tracking/:trackingNumber` - Public tracking (no auth)
- [ ] Test shipment creation workflow
- [ ] Verify tracking number uniqueness

#### Sprint 2.2: Shipment Events
- [ ] Create `shipment-events.service.ts`
- [ ] Implement status update workflow:
  - [ ] Each status change → creates ShipmentEvent
  - [ ] Store location, notes, timestamp
  - [ ] Trigger notifications for status changes
- [ ] Create endpoint: PATCH `/shipments/:id/status`
  - [ ] Admin only
  - [ ] Validate state transitions (PENDING → DISPATCHED, etc.)
  - [ ] Create event record automatically

#### Sprint 2.2: Frontend Booking Flow
- [ ] Update [NewShipmentPage](src/pages/new-shipment.tsx)
  - [ ] Step 1: Quote creation form
  - [ ] Step 2: Review quote
  - [ ] Step 3: Provide shipping details (recipient, pickup time)
  - [ ] Step 4: Confirmation & booking
- [ ] Implement multi-step form with Framer Motion animations
- [ ] Show tracking number upon successful booking
- [ ] Add email confirmation (trigger notification job)

### Week 6: Customer Dashboard & Tracking

#### Sprint 2.3: Dashboard Refactor
- [ ] Update [DashboardPage](src/pages/dashboard.tsx)
  - [ ] Replace mock data with React Query
  - [ ] Fetch user's shipments: `GET /shipments?userId=X`
  - [ ] Display shipments in cards
  - [ ] Show status badges (color-coded)
  - [ ] Show ETA countdown, and invoke timely reminders [pop up notifications]
  - [ ] Quick actions: new shipment, pay invoice, contact support
- [ ] Create dashboard components:
  - [ ] `ShipmentCard.tsx` - Display shipment summary
  - [ ] `QuickStats.tsx` - In transit, delivered, pending counts
  - [ ] `RecentActivity.tsx` - Timeline of recent events
  - [ ] `ActionButtons.tsx` - Quick actions bar
- [ ] Add filters: by status, by date range
- [ ] Implement infinite scroll/pagination

#### Sprint 2.3: Tracking Page
- [ ] Refactor [TrackingPage](src/pages/tracking.tsx)
  - [ ] Accept `?trackingNumber=` query param (public)
  - [ ] Fetch shipment from `GET /tracking/{trackingNumber}`
  - [ ] Display shipment overview
  - [ ] Build timeline UI using TailwindCSS
- [ ] Create timeline component:
  - [ ] Show all ShipmentEvents in chronological order
  - [ ] Use icons for status (Icon from @tabler/icons-react)
  - [ ] Show timestamps and locations
  - [ ] Highlight current status
- [ ] Implement Leaflet map:
  - [ ] Show current shipment location (if GPS available)
  - [ ] Show origin → destination route
  - [ ] Mark waypoints from events

#### Sprint 2.4: Real-Time Updates (Optional)
- [ ] Install Socket.io: `npm install socket.io socket.io-client`
- [ ] Backend: Setup Socket.io server in NestJS
  - [ ] Listen to warehouse/driver GPS updates
  - [ ] Emit `shipment.updated` event
- [ ] Frontend: Connect Socket.io client
  - [ ] Subscribe to shipment updates
  - [ ] Update tracking page in real-time
  - [ ] Show "last updated" timestamp
- [ ] Test with manual status updates from admin

### Week 7: QA & Integration Testing

- [ ] End-to-end test: Quote → Shipment → Tracking
- [ ] Test with multiple browsers (Chrome, Firefox, Safari)
- [ ] Test responsive design on mobile
- [ ] Performance test (Lighthouse)
- [ ] Load test API endpoints
- [ ] Database transaction testing
- [ ] Error handling (network failures, invalid input)

---

## Phase 3: Operations & Payments (Weeks 8-9)

### Week 8: Admin Dashboard

#### Sprint 3.1: Admin App Setup
- [ ] Create separate app: `mkdir -p apps/admin`
- [ ] Copy React/Vite config from web app
- [ ] Setup admin routes differently from customer portal
- [ ] Create dedicated layout: `AdminLayout.tsx`
- [ ] Implement admin guards (only accessible to ADMIN/DISPATCHER role)

#### Sprint 3.1: Admin Pages
- [ ] Create `apps/admin/src/pages/`:
  - [ ] `dashboard.tsx` - Overview KPIs
    - [ ] Total shipments
    - [ ] Revenue this month
    - [ ] Pending quotes
    - [ ] In transit/delivered counts
  - [ ] `shipments.tsx` - Dispatch management
    - [ ] Table of all shipments
    - [ ] Filter by status
    - [ ] Bulk status update
    - [ ] Assign to carriers (future)
  - [ ] `quotes.tsx` - Quote management
    - [ ] Pending quotes for review
    - [ ] Approve/reject quotes
  - [ ] `users.tsx` - Customer & employee management
  - [ ] `payments.tsx` - Payment verification
  - [ ] `analytics.tsx` - Business metrics

#### Sprint 3.1: Admin Components
- [ ] Create `ShipmentManagementTable.tsx`
  - [ ] Columns: ID, customer, origin, destination, status, ETA
  - [ ] Row actions: view details, update status, add notes
- [ ] Create `StatusUpdateForm.tsx`
  - [ ] Dropdown for valid next statuses
  - [ ] Text field for notes/location
  - [ ] POST to `/shipments/:id/status`
- [ ] Create `AnalyticsCharts.tsx`
  - [ ] Revenue by week/month
  - [ ] Shipments by route
  - [ ] On-time delivery %

### Week 9: Payments System

#### Sprint 3.2: Stripe Integration
- [ ] Register Stripe account (test mode)
- [ ] Create `backend/api/src/payments/stripe.service.ts`
- [ ] Implement:
  - [ ] Create payment intent: `stripe.paymentIntents.create()`
  - [ ] Create checkout session for invoices
  - [ ] Handle webhook: `POST /payments/webhook/stripe`
    - [ ] Listen to `charge.succeeded` event
    - [ ] Update invoice status to PAID
    - [ ] Trigger payment confirmation notification
- [ ] Create endpoint: `POST /payments/create-session`
  - [ ] Body: `{ invoiceId, amount, currency }`
  - [ ] Response: `{ sessionId, clientSecret }`

#### Sprint 3.2: Flutterwave Integration
- [ ] Register Flutterwave account
- [ ] Create `backend/api/src/payments/flutterwave.service.ts`
- [ ] Implement checkout initialization
- [ ] Handle Flutterwave webhook: `POST /payments/webhook/flutterwave`
- [ ] Support payment methods:
  - [ ] Mobile money (MTN, Airtel, Vodafone)
  - [ ] Bank transfer
  - [ ] Card payment

#### Sprint 3.2: Invoice & Payment Flow
- [ ] Create `backend/api/src/invoices/` module
  - [ ] Generate invoice on shipment delivery
  - [ ] Create invoice endpoint: `POST /invoices`
  - [ ] List invoices: `GET /invoices?userId=X`
- [ ] When shipment status = DELIVERED:
  - [ ] Create Invoice record
  - [ ] Generate invoice PDF (optional: use pdfkit)
  - [ ] Send invoice email to customer
  - [ ] Create payment link

#### Sprint 3.2: Frontend Payment UI
- [ ] Create `PaymentModal.tsx` component
  - [ ] Show invoice details
  - [ ] Select payment method (Stripe or Flutterwave)
  - [ ] Redirect to payment gateway
- [ ] Create `InvoiceCard.tsx`
  - [ ] Show invoice amount, status, due date
  - [ ] "Pay Now" button
- [ ] Update [InvoicesPage](src/pages/invoices.tsx)
  - [ ] Fetch invoices from API
  - [ ] Filter by status (pending, paid, overdue)
  - [ ] Display invoice list with payment actions

#### Sprint 3.3: Notification System
- [ ] Install BullMQ: `npm install bullmq redis`
- [ ] Setup Redis (local or cloud)
- [ ] Create `backend/notifications/` module:
  - [ ] `email.service.ts` - SendGrid integration
  - [ ] `sms.service.ts` - Twilio integration
  - [ ] `notifications.queue.ts` - Job processing
- [ ] Create notification jobs:
  - [ ] `shipment-created.job.ts` - Send welcome email
  - [ ] `shipment-updated.job.ts` - Send status update SMS
  - [ ] `payment-received.job.ts` - Send receipt email
  - [ ] `delivery-confirmed.job.ts` - Send POD document
- [ ] Setup SendGrid:
  - [ ] Create email templates (transaction emails)
  - [ ] Send test email
- [ ] Setup Twilio:
  - [ ] Add SMS sending capability
  - [ ] Test SMS delivery
- [ ] Trigger notifications from shipment/payment services:
  - [ ] Service calls `notificationService.enqueue()`
  - [ ] Job added to BullMQ queue
  - [ ] Worker processes asynchronously

---

## Phase 4: Optimization & Deployment (Weeks 10-11)

### Week 10: Security & Performance

#### Sprint 4.1: Security Hardening
- [ ] Add Helmet: `npm install helmet`
  - [ ] Setup in `main.ts`
- [ ] Add rate limiting:
  - [ ] `npm install @nestjs/throttler`
  - [ ] Limit login attempts (5 per 15 min)
  - [ ] Limit API endpoints (100 req/min)
- [ ] Validate all inputs with pipes
  - [ ] `ValidationPipe` from `@nestjs/common`
  - [ ] Verify DTO types
- [ ] HTTPS enforced (production only)
- [ ] CSRF protection for forms
- [ ] SQL injection prevention (Prisma safe by default)
- [ ] XSS protection (React safe by default)
- [ ] Secure password reset flow:
  - [ ] Send token via email
  - [ ] Token expires in 1 hour
  - [ ] Hash passwords with bcrypt

#### Sprint 4.1: Environment Security
- [ ] Move secrets to `.env.local` (gitignored)
- [ ] Use separate `.env` for different environments
- [ ] Document required environment variables in `.env.example`
- [ ] Never commit actual secrets

#### Sprint 4.2: Frontend Performance
- [ ] Code splitting with React lazy:
  ```tsx
  const DashboardPage = lazy(() => import('./pages/dashboard'));
  ```
- [ ] Optimize images (compress, WebP format)
- [ ] Setup React Query staleTime appropriately
- [ ] Implement pagination for lists
- [ ] Run Lighthouse audit: `npm run audit`
- [ ] Target scores: Performance >80, Accessibility >90

#### Sprint 4.2: Backend Performance
- [ ] Add database indexes on frequently queried fields
- [ ] Implement Redis caching:
  - [ ] Cache popular routes (pricing tables)
  - [ ] Cache user preferences
- [ ] Pagination for list endpoints
- [ ] Query optimization (select only needed fields)

### Week 11: Deployment Pipeline

#### Sprint 4.3: GitHub Actions CI/CD
- [ ] Create `.github/workflows/deploy.yml`
  - [ ] Lint check
  - [ ] Build check
  - [ ] Test suite (if tests exist)
  - [ ] Deploy to Vercel (frontend)
  - [ ] Deploy to Render/AWS (backend)
  - [ ] Run database migrations

#### Sprint 4.3: Frontend Deployment
- [ ] Deploy `apps/web` to Vercel
  - [ ] Connect GitHub repo
  - [ ] Set environment variables
  - [ ] Configure preview deployments
- [ ] Setup custom domain
- [ ] Configure HTTPS/SSL
- [ ] Setup CDN for static assets

#### Sprint 4.3: Backend Deployment
- [ ] Choose platform: Render, AWS, Railway, or DigitalOcean
- [ ] Create Dockerfile for API:
  ```dockerfile
  FROM node:18-alpine
  WORKDIR /app
  COPY package*.json ./
  RUN npm install --production
  COPY dist ./dist
  EXPOSE 3000
  CMD ["node", "dist/main.js"]
  ```
- [ ] Push to Docker registry
- [ ] Deploy to server
- [ ] Setup environment variables in production
- [ ] Run migrations: `npx prisma migrate deploy`
- [ ] Setup monitoring (error tracking)

#### Sprint 4.3: Database Deployment
- [ ] Use managed PostgreSQL (Supabase, Railway, Heroku)
- [ ] Backup strategy (daily backups)
- [ ] Setup connection pooling (pgBouncer)
- [ ] Monitor database performance

#### Sprint 4.3: Admin App Deployment
- [ ] Deploy `apps/admin` to separate Vercel project
- [ ] Authenticate with separate domain
- [ ] Setup role-based access at reverse proxy level (optional)

---

## Final Verification Checklist

### Functionality
- [ ] User can register → receive confirmation email
- [ ] User can login → dashboard loads with their shipments
- [ ] User can create quote → displays price in CAD & UGX
- [ ] User can convert quote → shipment created with tracking #
- [ ] User can track shipment → public tracking works
- [ ] User can view invoice → pay with Stripe or Flutterwave
- [ ] Admin can update shipment status → customer notified
- [ ] Notifications sent correctly (email, SMS, in-app)

### Security
- [ ] JWT tokens expire correctly
- [ ] Admin endpoints reject unauthorized requests
- [ ] Passwords hashed (never stored plain)
- [ ] API enforces rate limiting
- [ ] HTTPS enforced in production
- [ ] Environment variables not exposed in logs
- [ ] Database credentials secure

### Performance
- [ ] Frontend Lighthouse >80
- [ ] API responds <500ms average
- [ ] Database queries optimized (<100ms)
- [ ] Static assets cached
- [ ] No memory leaks in frontend

### DevOps
- [ ] CI/CD pipeline runs on every push
- [ ] Automated tests pass (if implemented)
- [ ] Database migrations safe
- [ ] Rollback capability verified
- [ ] Error monitoring working (Sentry/LogRocket)

---

**Status:** Ready to begin implementation  
**Last Updated:** 2026-02-27
