# 🚀 Globex: Start Here (Week 1 Quick Start)

This guide gets you started **today**. Focus on these concrete actions.

---

## 🎯 THIS WEEK'S GOAL
Upgrade frontend routing, add state management, initialize backend API.

---

## ✅ TASK 1: Router v6 Migration (Monday-Tuesday)

### 1.1 Install React Router v6
```bash
cd apps/web

# Remove old version
npm uninstall react-router-dom

# Install new version
npm install react-router-dom@6
```

### 1.2 Update [App.tsx](src/App.tsx)

**Current (v5):**
```tsx
import { Switch, Route } from 'react-router-dom';

function App() {
  return (
    <Switch>
      <Route exact path="/" component={HomePage} />
      <Route path="/login" component={LoginPage} />
    </Switch>
  );
}
```

**New (v6):**
```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
}

// In main.tsx wrap entire app
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
```

### 1.3 Update Links
**Old:**
```tsx
<Link to="/">Home</Link>
```

**Same (no change needed):**
```tsx
<Link to="/">Home</Link>
```

✅ **Test:** `npm run dev` and verify all pages load

---

## ✅ TASK 2: Frontend State Management (Wednesday)

### 2.1 Install Zustand
```bash
npm install zustand axios @tanstack/react-query zod react-hook-form
```

### 2.2 Create Auth Store

**Create file:** `apps/web/src/stores/authStore.ts`

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthState {
  // State
  user: { id?: string; email?: string; name?: string; role?: 'customer' | 'admin' } | null;
  token: string | null;
  isLoading: boolean;

  // Actions
  setUser: (user: AuthState['user']) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // State
      user: null,
      token: localStorage.getItem('auth_token'),
      isLoading: false,

      // Actions
      setUser: (user) => set({ user }),
      setToken: (token) => {
        set({ token });
        if (token) {
          localStorage.setItem('auth_token', token);
        } else {
          localStorage.removeItem('auth_token');
        }
      },
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => {
        set({ user: null, token: null });
        localStorage.removeItem('auth_token');
      },
    }),
    {
      name: 'auth-store',
    }
  )
);
```

### 2.3 Create API Client

**Create file:** `apps/web/src/services/apiClient.ts`

```typescript
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to every request
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 (token expired)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default client;
```

### 2.4 Create hooks folder

**Create file:** `apps/web/src/hooks/useAuth.ts`

```typescript
import apiClient from '../services/apiClient';
import { useAuthStore } from '../stores/authStore';

export function useLogin() {
  const { setUser, setToken, setLoading } = useAuthStore();

  return async (email: string, password: string) => {
    setLoading(true);
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      setToken(data.access_token);
      setUser(data.user);
      return data;
    } finally {
      setLoading(false);
    }
  };
}

export function useLogout() {
  const { logout } = useAuthStore();
  return logout;
}

export function useCurrentUser() {
  return useAuthStore((state) => state.user);
}
```

### 2.5 Create .env file
**Create:** `apps/web/.env.local`

```
VITE_API_URL=http://localhost:3000
```

✅ **Test:** Verify Zustand store persists state in localStorage

---

## ✅ TASK 3: Backend Initialization (Thursday-Friday)

### 3.1 Create Backend Directory
```bash
mkdir -p backend/api
cd backend/api

# Initialize NestJS
npx @nestjs/cli@latest new . --skip-git
```

### 3.2 Install Core Dependencies
```bash
npm install @nestjs/config @nestjs/jwt @nestjs/passport passport passport-jwt
npm install @prisma/client prisma bcrypt
npm install --save-dev @types/bcrypt @types/passport-jwt
```

### 3.3 Setup Environment

**Create:** `backend/api/.env.local`

```
# Database
DATABASE_URL="postgresql://postgres:dev@localhost:5432/globex_dev"

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRATION="7d"

# API
API_PORT=3000
API_ENV="development"

# CORS
CORS_ORIGIN="http://localhost:5173"
```

### 3.4 Initialize Prisma
```bash
cd backend/api
npx prisma init
```

### 3.5 Setup PostgreSQL (Local)
**Option A: Docker**
```bash
docker run --name globex-postgres \
  -e POSTGRES_PASSWORD=dev \
  -e POSTGRES_DB=globex_dev \
  -p 5432:5432 \
  -d postgres:15
```

**Option B:** Download PostgreSQL installer and create `globex_dev` database

### 3.6 Create Prisma Schema

**Edit:** `backend/api/prisma/schema.prisma`

Replace entire file with:

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// Users
model User {
  id    String     @id @default(cuid())
  email String     @unique
  password String
  name  String
  phone String?
  role  UserRole   @default(CUSTOMER)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  shipments Shipment[]
  quotes    Quote[]
  invoices  Invoice[]

  @@index([email])
}

enum UserRole {
  CUSTOMER
  DISPATCHER
  ADMIN
  CARRIER
}

// Quotes
model Quote {
  id          String   @id @default(cuid())
  userId      String?
  user        User?    @relation(fields: [userId], references: [id])
  
  origin      String
  destination String
  weight      Float
  dimensions  String
  description String?
  
  cadPrice    Float
  ugxPrice    Float
  
  status      QuoteStatus @default(PENDING)
  validUntil  DateTime
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([status])
}

enum QuoteStatus {
  PENDING
  ACCEPTED
  CONVERTED
  EXPIRED
}

// Shipments
model Shipment {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  
  trackingNumber  String   @unique
  origin          String
  destination     String
  weight          Float
  dimensions      String
  description     String?
  
  type            ShipmentType @default(SEA_FREIGHT)
  status          ShipmentStatus @default(PENDING)
  
  cadPrice        Float
  ugxPrice        Float
  
  estimatedDelivery DateTime
  actualDelivery    DateTime?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  events  ShipmentEvent[]
  invoice Invoice?

  @@index([userId])
  @@index([status])
  @@index([trackingNumber])
}

enum ShipmentType {
  SEA_FREIGHT
  AIR_FREIGHT
  ROAD_TRANSPORT
}

enum ShipmentStatus {
  PENDING
  CONFIRMED
  DISPATCHED
  IN_TRANSIT
  CUSTOMS_CLEARANCE
  OUT_FOR_DELIVERY
  DELIVERED
  CANCELLED
}

// Shipment Events (status history)
model ShipmentEvent {
  id        String @id @default(cuid())
  shipmentId String
  shipment  Shipment @relation(fields: [shipmentId], references: [id], onDelete: Cascade)
  
  status    ShipmentStatus
  location  String?
  notes     String?
  timestamp DateTime @default(now())

  @@index([shipmentId])
}

// Invoices
model Invoice {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  
  shipmentId String  @unique
  shipment  Shipment @relation(fields: [shipmentId], references: [id])
  
  amount    Float
  currency  String   @default("CAD")
  status    InvoiceStatus @default(PENDING)
  
  dueDate   DateTime
  paidAt    DateTime?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
  @@index([status])
}

enum InvoiceStatus {
  PENDING
  PAID
  OVERDUE
  CANCELLED
}
```

### 3.7 Run Migration
```bash
npx prisma migrate dev --name init
```

This creates the database schema! ✅

### 3.8 Test Backend Starts
```bash
npm run start:dev
```

You should see:
```
[NestFactory] Starting Nest application...
```

### 3.9 View Database
```bash
npx prisma studio
```

Opens interactive database viewer at http://localhost:5555

---

## ✅ TASK 4: Create Docker Compose (Friday)

**Create file:** `docker-compose.yml` (in root)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: dev
      POSTGRES_DB: globex_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

Run with:
```bash
docker-compose up -d
```

---

## 📋 Week 1 Checklist

- [ ] React Router v6 installed
- [ ] All pages route correctly (test each page link)
- [ ] Zustand auth store created and persists to localStorage
- [ ] API client created with auth interceptors
- [ ] Environment variables in `.env.local`
- [ ] NestJS project initialized
- [ ] Prisma schema created
- [ ] PostgreSQL database running (Docker or local)
- [ ] Database migrations completed
- [ ] NestJS dev server starts without errors
- [ ] Prisma Studio opens successfully
- [ ] Docker Compose configured

---

## 🧪 Quick Test Commands

```bash
# Frontend
cd apps/web
npm run dev
# → http://localhost:5173 should load

# Backend
cd backend/api
npm run start:dev
# → http://localhost:3000 should respond

# Database
npx prisma studio
# → http://localhost:5555 (view database)

# Docker
docker-compose ps
# → shows postgres and redis running
```

---

## 🔑 Key Files Created This Week

```
apps/web/
├── src/
│   ├── stores/
│   │   └── authStore.ts          ✅ NEW
│   ├── services/
│   │   └── apiClient.ts          ✅ NEW
│   ├── hooks/
│   │   └── useAuth.ts            ✅ NEW
│   └── App.tsx                   ✅ UPDATED
│   └── .env.local                ✅ NEW

backend/api/
├── prisma/
│   └── schema.prisma             ✅ NEW
├── .env.local                    ✅ NEW
└── [NestJS files]                ✅ NEW

docker-compose.yml                ✅ NEW
```

---

## ⚠️ Common Issues & Fixes

### Issue: "DATABASE_URL not found"
**Fix:** Create `backend/api/.env.local` with PostgreSQL URL

### Issue: "Port 5432 already in use"
**Fix:** Stop existing PostgreSQL or use different port:
```bash
docker run -p 5433:5432 postgres:15  # Use 5433 instead
```

### Issue: "Cannot find module '@nestjs/common'"
**Fix:** Run `npm install` in backend/api directory

### Issue: React Router links not working
**Fix:** Verify `<BrowserRouter>` wraps entire app in main.tsx

### Issue: Axios 401 errors
**Fix:** Ensure backend running on correct URL in .env.local

---

## 📞 Need Help?

1. Check the full [TRANSFORMATION_PLAN.md](TRANSFORMATION_PLAN.md) for detailed explanations
2. Review [TECH_DECISIONS.md](TECH_DECISIONS.md) for why each tool was chosen
3. Use [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) for comprehensive phase tasks

---

**Status:** Ready to start  
**Estimated Time:** 40 hours  
**Start Date:** Today  
**Target Completion:** End of Week 1

Good luck! 🚀
