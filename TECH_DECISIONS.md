# 🛠️ Globex Technical Decisions & Rationale

## Summary of Technology Choices

This document explains **why** each technology was chosen for the Globex platform transformation.

---

## Frontend Architecture

### ✅ React 18 + Vite (KEEP)
**Why:** Already established, fast builds, excellent DX for team familiarity

**Alternatives Considered:**
- Next.js: Not needed yet; adds server-side complexity. Consider for Phase 5.
- Vue/Svelte: Team knows React; switching costly

---

### ✅ TailwindCSS (KEEP)
**Why:** Already in use; utility-first CSS great for SaaS dashboards

**HeroUI + TailwindCSS Combo:**
- HeroUI provides pre-built components (modals, forms, tables)
- TailwindCSS provides styling flexibility
- Together: Fast component development w/ customization

---

### ✅ Zustand for State Management (ADD)
**Why:** Lightweight, minimal boilerplate (vs Redux), perfect for SaaS auth + shipment state

**Store Pattern:**
```typescript
// Easy to use
const user = userStore((state) => state.user);
userStore.getState().login(credentials);
```

**Alternatives Considered:**
- Redux: Overkill for this app; too verbose
- Recoil: Experimental; Zustand more stable
- Context API: Fine, but Zustand better for persistence & dev tools

---

### ✅ React Query (@tanstack/react-query) (ADD)
**Why:** Industry standard for server-state management; automatic caching, refetching, deduplication

**Why NOT Redux?**
- Redux is for client state (UI, filters, forms)
- React Query is for **server state** (shipments, users, shipment tracking)
- They work together perfectly

**Example:**
```typescript
// Auto-refetch every 30 seconds
useQuery({
  queryKey: ['shipments', userId],
  queryFn: () => api.getShipments(userId),
  staleTime: 30000,
});
```

---

### ✅ React Hook Form + Zod (ADD)
**Why:** Minimal re-renders, excellent validation, small bundle size

**Perfect for:**
- Quote forms (weight, dimensions, destination)
- Shipment booking (multi-step)
- Authentication forms

**Zod Schema Example:**
```typescript
const quoteSchema = z.object({
  origin: z.string().min(2),
  destination: z.string().min(2),
  weight: z.number().positive(),
});
```

---

### ✅ React Router v6 (UPGRADE)
**Why:** Modern routing, nested routes, RBAC support

**Breaking Changes from v5:**
- `<Switch>` → `<Routes>`
- `component={Page}` → `element={<Page />}`
- `useHistory()` → `useNavigate()`

**Why now?** v5 is outdated; v6 needed for advanced routing patterns (protected routes, admin panel separation)

---

### ✅ Socket.io for Real-Time (OPTIONAL Phase 2)
**Why:** Live tracking updates without polling

**When Needed:**
- Dispatchers need instant GPS updates
- Customers want real-time delivery notifications
- Not critical for MVP; nice-to-have for Phase 2

**Alternative:** Server-Sent Events (simpler, if one-way updates sufficient)

---

## Backend Architecture

### ✅ NestJS (Node.js Framework) (NEW)
**Why:** Enterprise-grade Node framework; excellent for microservices later

| Feature | NestJS | Express | Others |
|---------|--------|---------|--------|
| Structure | Modules, DI | Minimal | Varies |
| Scalability | ⭐⭐⭐⭐⭐ | ⭐⭐ | Varies |
| Type Safety | Built-in TS | Manual | Varies |
| Testing | Excellent | Manual | Varies |
| Learning Curve | Moderate | Shallow | Varies |

**Why not Express?**
- Express is minimal; needs lots of manual setup (auth, validation, DI)
- NestJS provides structure → scales to 10+ engineers
- Future: easy to split into microservices

**Why not Fastify?**
- Faster, but NestJS can wrap Fastify anyway
- For Globex, network isn't bottleneck; database is
- Better ecosystem for enterprise patterns

**Why not Django/Flask?**
- Team knows Node/TypeScript
- Full-stack TypeScript consistent

---

### ✅ PostgreSQL (ADD)
**Why:** Relational data; perfect for logistics (shipments, invoices, relationships)

**Why NOT NoSQL?**
```
Shipment → User (FK)
Shipment → Invoice (FK)
Invoice → Payment (FK)
ShipmentEvent → Shipment (FK)

These foreign key relationships demand SQL.
```

**Why NOT MySQL?**
- PostgreSQL: JSONB, better window functions, more advanced
- For small scale: doesn't matter. PostgreSQL grows better.

**Hosting Options:**
- **Supabase** (managed PostgreSQL + auth): Easiest
- **Render**: Simple, affordable
- **AWS RDS**: More control, scaling options
- **DigitalOcean**: Middle ground

---

### ✅ Prisma ORM (ADD)
**Why:** Type-safe, modern ORM; minimal boilerplate

**Example:**
```typescript
const shipments = await prisma.shipment.findMany({
  where: { userId },
  include: { events: true },
});
// Fully typed ✅
```

**Why NOT TypeORM?**
- TypeORM: More mature, but verbose decorators
- Prisma: Modern, simpler syntax, built-in migrations
- We're building new; Prisma is better choice

**Why NOT Knex?**
- Knex is query builder; Prisma is full ORM
- Requires manual schema management

---

### ✅ JWT Authentication (ADD)
**Why:** Stateless, scalable, industry standard

**Flow:**
```
1. User login → server returns JWT
2. Client stores in localStorage (or HttpOnly cookie)
3. Client includes in Authorization header
4. Server validates JWT signature
5. No server session storage needed
```

**Why NOT Sessions?**
- Sessions require server-side storage (Redis/DB)
- Multiple servers → session sharing complexity
- JWT: stateless, perfect for serverless/auto-scaling

**Why HttpOnly Cookies + JWT?**
- Better security (XSS protection)
- Implement in Phase 2 if needed
- For MVP: localStorage fine

---

### ✅ BullMQ + Redis for Job Queue (Phase 3)
**Why:** Reliable async job processing; perfect for notifications

**Example Jobs:**
```typescript
// User requests invoice → immediately returns
// Job queued asynchronously
emailQueue.add('send-invoice', { invoiceId }, {
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 },
});
```

**Why NOT Cron Jobs?**
- Cron: runs at fixed times; not reliable
- BullMQ: queues jobs, retries on failure, rate limiting

**Why NOT RabbitMQ/Kafka?**
- Overkill for Phase 1
- Redis simpler to setup
- Scale to RabbitMQ in Phase 4 if needed

---

## Payment Integration

### ✅ Stripe (Primary)
**Why:** Industry standard; supports cards, bank transfers, many currencies

**Handles:**
- CAD billing (primary for Canada)
- USD, EUR (future markets)
- Subscription payments (future)

---

### ✅ Flutterwave (Secondary)
**Why:** Best for Africa; supports mobile money

**Handles:**
- UGX payments (MTN Mobile Money, Airtel Money)
- Perfect for Uganda customer base

**Why Both?**
- Canadian customers → Stripe
- African customers → Flutterwave
- Reduces friction for regional customers

---

### Why NOT PayPal?
- Higher fees
- Less popular in Uganda
- Stripe + Flutterwave covers needs

---

## Notifications

### ✅ SendGrid for Email (Phase 3)
**Why:** Reliable, good deliverability, easy API

**Templates:**
- Welcome email
- Shipment confirmation
- Status updates
- Invoice receipts
- Payment confirmations

---

### ✅ Twilio for SMS (Phase 3)
**Why:** Clear choice for SMS; supports multiple countries

**Messages:**
- Shipment dispatched alert
- Customs delay notification
- Delivery confirmation
- OTP for 2FA (future)

---

### ✅ Firebase Cloud Messaging for Push (Phase 3 Optional)
**Why:** Cross-platform push for web + mobile

**When needed:** Mobile app launch (Phase 5)

---

## Deployment & Infrastructure

### ✅ Vercel for Frontend (Keep)
**Why:** Optimized for Next.js and React; instant deployments

**Benefits:**
- Zero-config deployments
- Automatic preview builds on PRs
- Global CDN
- Edge functions (future optimization)

---

### ✅ Render or AWS for Backend
**Why:** Both work; choose based on complexity

| Choice | Best For | Cost |
|--------|----------|------|
| **Render** | Simplicity, fast deployment | ~$12-50/mo |
| **AWS EC2** | Full control, scaling | ~$20-200+/mo |
| **Railway** | Middle ground | ~$5-50/mo |

**Recommendation for MVP:** Start with Render (simple); move to AWS as load increases

---

### ✅ Supabase / Neon for Managed PostgreSQL
**Why:** Zero DevOps; automatic backups, scaling

**Cost:** ~$25/mo startup, scales as usage grows

---

### ✅ S3 or Cloudinary for File Storage
**Why:** Reliable, scalable document storage

**Choose based on:**
- **AWS S3:** Full control, integrates with AWS
- **Cloudinary:** Image optimization included, simpler setup

**For Globex:** Start with Cloudinary (simpler); migrate to S3 if needed

---

## CI/CD

### ✅ GitHub Actions
**Why:** Integrated with GitHub; free for public/private repos

**Pipeline:**
```yaml
1. Lint (eslint, prettier)
2. Build (tsc, vite, nest)
3. Test (jest, if tests exist)
4. Deploy (frontend to Vercel, backend to Render)
5. Migrate DB (prisma migrate deploy)
```

---

## Monitoring & Logging

### ✅ Sentry for Error Tracking (Phase 4)
**Why:** Catches production errors; team gets alerted

### ✅ PostHog for Analytics (Phase 4 Optional)
**Why:** Open-source analytics; understand user behavior

---

## Development Tools

### ✅ Docker Compose for Local Dev
**Why:** Replicate production locally; team consistency

**Services:**
- PostgreSQL
- Redis
- Backend API
- Frontend dev server

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: dev
    ports:
      - "5432:5432"
  
  redis:
    image: redis:7
    ports:
      - "6379:6379"
```

---

## Decision Rules for Future Tech

**Add a technology only if:**
1. ✅ Solves a real problem
2. ✅ Team has time to learn it
3. ✅ Long-term benefit > learning curve
4. ❌ Don't: "Everyone is using it"
5. ❌ Don't: "It's new and shiny"

---

## Tech Stack Summary Table

| Layer | Technology | Why | Alternative |
|-------|-----------|-----|-------------|
| **Frontend** | React 18 | Established, fast | Vue, Svelte |
| **Styling** | TailwindCSS + HeroUI | Utilities + components | Bootstrap, Material-UI |
| **State (Client)** | Zustand | Lightweight, persistent | Redux, Recoil |
| **State (Server)** | React Query | Industry standard | SWR, Apollo |
| **Forms** | React Hook Form + Zod | Minimal, type-safe | Formik, Unform |
| **Routing** | React Router v6 | Modern, flexible | TanStack Router |
| **Real-time** | Socket.io (optional) | Mature ecosystem | WebSocket, SSE |
| **Backend** | NestJS | Enterprise structure | Express, Fastify |
| **Database** | PostgreSQL | Relational, powerful | MySQL, MongoDB |
| **ORM** | Prisma | Modern, type-safe | TypeORM, Sequelize |
| **Auth** | NestJS JWT + Passport | Stateless, scalable | Sessions, OAuth2 |
| **Jobs** | BullMQ + Redis | Reliable, explicit | Bull, Bee-queue |
| **Payments** | Stripe + Flutterwave | Global + African | PayPal, Square |
| **Notifications** | SendGrid + Twilio | Industry standard | Mailgun, Firebase |
| **Deployment** | Vercel + Render | Simple, fast | AWS, DigitalOcean |
| **Database** | Supabase / Neon | Managed, scalable | RDS, PlanetScale |
| **CI/CD** | GitHub Actions | Integrated, free | GitLab CI, Jenkins |

---

**Last Updated:** 2026-02-27  
**Status:** Ready for implementation
