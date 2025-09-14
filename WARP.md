# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Globex is a freight shipping web application built with React, TypeScript, and Tailwind CSS. It's a logistics platform that enables users to track shipments, manage quotes, and handle freight operations between Canada and Uganda, supporting both CAD and UGX currencies.

## Development Commands

### Core Development Tasks
- **Start development server**: `npm run dev`
- **Build for production**: `npm run build`
- **Preview production build**: `npm run preview`
- **Lint code**: `npm run lint`

### Single Test/File Operations
- **Run specific component**: Navigate to browser at `http://localhost:5173` and use React Router paths
- **Test specific page**: Use browser navigation to `/login`, `/dashboard`, `/tracking`, etc.
- **Debug single component**: Use React Developer Tools in browser

## Architecture Overview

### Application Structure
The application follows a standard React SPA architecture with the following key patterns:

**Main Application Flow**: `main.tsx` → `App.tsx` → Page Components
- **Entry Point**: `main.tsx` initializes providers and seeds data
- **Routing**: Uses React Router v5.3.4 with Switch/Route pattern
- **UI Framework**: HeroUI (custom component library) with Tailwind CSS
- **State Management**: React Context API for authentication and local data management

### Key Architectural Components

**Context Providers**:
- `AuthContext`: Handles user authentication, login/logout, role management
- `HeroUIProvider`: UI component theming and configuration
- Wrapping hierarchy: HeroUI → Auth → Router → App

**Data Management Layer**:
- `dataManager.ts`: Generic CRUD operations with localStorage persistence
- `database.ts`: Database schema definitions and structured data management
- **Storage Strategy**: Client-side localStorage with automatic data seeding
- **Data Models**: User, Shipment, Quote, Notification, Invoice entities

**UI Architecture**:
- **Theme System**: Custom HeroUI theme with light/dark modes, blue/orange color scheme
- **Component Structure**: Layout (Navbar/Footer) + Page Components
- **Responsive Design**: Mobile-first Tailwind CSS implementation

### Data Flow Patterns

**Authentication Flow**:
1. User logs in → AuthContext validates → Sets user in localStorage → Updates app state
2. Protected routes check `isAuthenticated` from context
3. Mock authentication (any email/password works, admin@globex.com for admin role)

**Shipment Management Flow**:
1. Data seeded on app initialization (`seedInitialData()`)
2. Shipments tracked with status updates and history
3. Notifications generated for status changes
4. Real-time updates via localStorage watching

**Key Business Logic**:
- Tracking numbers follow format: `GLX-{timestamp}-{random}`
- Support for 3 shipment types: sea_freight, air_freight, road_transport
- Dual currency pricing (CAD/UGX)
- Status progression: pending → in_transit → customs_clearance → out_for_delivery → delivered

### Component Organization

**Page Components** (`src/pages/`):
- `home.tsx`: Landing page with service overview
- `dashboard.tsx`: User dashboard with shipment overview
- `tracking.tsx`: Shipment tracking interface
- `login.tsx`/`register.tsx`: Authentication pages
- `contact.tsx`: Contact information and forms
- `locations.tsx`: Service locations with map integration

**Reusable Components** (`src/components/`):
- `navbar.tsx`: Main navigation with auth state
- `footer.tsx`: Site footer
- `theme-switcher.tsx`: Light/dark theme toggle

**Core Utilities** (`src/utils/`):
- `dataManager.ts`: Business logic and data operations
- `database.ts`: Database schema and JSON DB implementation

### Technology Stack Integration

**Styling System**:
- Tailwind CSS 4.1.11 with custom HeroUI theme configuration
- Custom color schemes, shadows (neumorphic, clay effects)
- CSS-in-JS approach with theme context switching

**Development Tooling**:
- **Bundler**: Vite 6.3.5 with React plugin
- **TypeScript**: Strict mode enabled with bundler module resolution
- **Linting**: ESLint with React/TypeScript rules
- **CSS Processing**: PostCSS with Tailwind integration

**External Integrations**:
- Leaflet for map functionality (tracking page)
- HeroUI component library for consistent UI
- Framer Motion for animations
- React Router for navigation

### Data Persistence Strategy

**Client-Side Storage**:
- All data persists in browser localStorage
- Automatic data seeding on first app load
- Generic DataManager class for CRUD operations
- Key prefixing for data organization (`globex_*`)

**Mock Backend Simulation**:
- Authentication delays simulate API calls (1.5s)
- Sample data includes realistic shipment scenarios
- Database schema designed for future backend integration

### Key Configuration Files

**Build Configuration**:
- `vite.config.ts`: Development server, plugins, build settings
- `tsconfig.json`: TypeScript compiler options with strict mode
- `tailwind.config.js`: Extensive theme customization with HeroUI integration

**Package Management**:
- Uses npm with package-lock.json
- Major dependencies: React 18, TypeScript 5.7, Tailwind 4.1, HeroUI 2.8

## Development Notes

### Mock Data and Authentication
- Any email/password combination works for login
- Use `admin@globex.com` for admin role access
- Sample data auto-seeds on first app launch
- Data persists across browser sessions via localStorage

### Theme and Styling
- Supports light/dark theme switching
- Custom color palette (blue primary, orange secondary)
- Neumorphic design elements with custom shadows
- Responsive design with mobile-first approach

### Map Integration
- Leaflet maps configured for location tracking
- Requires network access for tile loading
- Integrated in tracking and locations pages

### Development Server
- Runs on `http://localhost:5173` by default
- Hot module replacement enabled
- Configured to allow external host connections
