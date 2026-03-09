# Globex Admin Dashboard

Professional, role-based admin dashboard for Globex shipping platform with comprehensive shipment management, analytics, and administrative tools.

## Features

### Authentication & Authorization
- **Role-Based Access Control (RBAC)** with 4 user roles:
  - **Admin**: Global access to all features
  - **Dispatcher**: Country-scoped access (CA, US, CN, AE)
  - **Carrier**: Assigned-only shipment access
  - **Support**: View-only global access

- **Permission Matrix**: Granular permission system for each role
- **Session Management**: Secure session handling with sessionStorage
- **Two-Factor Authentication**: Enabled by default for all admin accounts

### Pages & Features

#### 1. **Dashboard** (`/`)
- **KPI Cards**: Total shipments, revenue, pending quotes, delivery metrics
- **Revenue Trend Chart**: 30-day revenue visualization with Recharts
- **Shipment Status Distribution**: Pie chart showing shipment states
- **Freight Type Analysis**: Bar chart comparing freight types
- **Recent Activity Feed**: Real-time shipment event tracking

#### 2. **Shipments** (`/shipments`)
- **Advanced Filtering**: By status, freight type, customer, tracking number
- **Bulk Actions**: Update status for multiple shipments
- **Detail Modal**: View and edit individual shipment information
- **Status Management**: Update shipment status with validation
- **Pagination**: 10 shipments per page with sorting

#### 3. **Quotes** (`/quotes`)
- **Quote Approval Workflow**: Decide on customer pricing quotes
- **Multi-Currency Display**: Show pricing in CAD and UGX
- **Status Tracking**: PENDING, ACCEPTED, REJECTED, EXPIRED
- **Permission-Based Actions**: Only admins can approve/reject
- **Approval Notes**: Capture reasoning for decisions

#### 4. **Analytics** (`/analytics`)
- **Business KPIs**: Revenue, shipments, on-time rate, order value
- **Revenue Trends**: 6-month trend analysis
- **Delivery Performance**: On-time vs late by freight type
- **Top Routes**: Revenue-ranked shipment routes
- **Country Distribution**: Shipment volume by country
- **Customer Segmentation**: Enterprise, SMB, Startup breakdown

#### 5. **Users** (`/users`)
- **User Management**: Create, read, update users
- **Role Assignment**: Set user roles dynamically
- **Country Assignment**: Assign users to specific countries
- **Activity Tracking**: View user shipment counts and values
- **User Profiles**: Complete contact and account information

#### 6. **Payments** (`/payments`)
- **Payment Tracking**: Monitor customer payments
- **Status Management**: COMPLETED, PENDING, OVERDUE, REFUNDED
- **Payment Details Modal**: Full transaction information
- **Multi-Currency Support**: CAD, USD, CNY, AED currencies
- **Payment Statistics**: Completed, pending, overdue counts
- **Export Functionality**: Download payment reports

#### 7. **Settings** (`/settings`)
- **Account Settings**: Email, name, role, country
- **Security**: Password management with requirements
- **Display Preferences**: Theme, time format, currency display
- **Notifications**: Configure email, push, and SMS alerts
- **API Keys**: Manage integration API keys
- **System Configuration**: Data retention, maintenance windows

### Technical Stack

#### Frontend
- **React 18.3.1**: Modern UI framework
- **TypeScript 5.3.3**: Type-safe development
- **React Router 6.21.0**: Client-side routing
- **HeroUI 2.8.2**: Professional component library
- **Framer Motion 11.18.2**: Kinetic animations
- **Recharts 2.12.0**: Data visualization

#### Build Tools
- **Vite 5.0.11**: Fast build and development server
- **Tailwind CSS**: Utility-first styling

### Project Structure

```
apps/admin/
├── src/
│   ├── App.tsx                    # Router setup
│   ├── main.tsx                   # Entry point
│   ├── index.css                  # Global styles
│   ├── components/
│   │   └── (Hero UI components)
│   ├── contexts/
│   │   └── AdminContext.tsx       # RBAC & Auth
│   ├── layouts/
│   │   └── AdminLayout.tsx        # Main container
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Shipments.tsx
│   │   ├── Quotes.tsx
│   │   ├── Users.tsx
│   │   ├── Analytics.tsx
│   │   ├── Payments.tsx
│   │   └── Settings.tsx
│   └── types/
│       └── admin.ts              # TypeScript types
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## Getting Started

### Installation

```bash
cd apps/admin
npm install
```

### Development

```bash
npm run dev
```

This starts the dev server at `http://localhost:5174`

### Build

```bash
npm run build
```

Generates optimized production build in `dist/` directory

### Type Checking

```bash
npm run type-check
```

## Mock Authentication

For testing without backend, use these credentials:

| Email | Password | Role | Country |
|-------|----------|------|---------|
| admin@globex.com | admin123 | ADMIN | GLOBAL |
| dispatcher.us@globex.com | dispatcher123 | DISPATCHER | USA |
| dispatcher.ca@globex.com | dispatcher123 | DISPATCHER | Canada |
| dispatcher.cn@globex.com | dispatcher123 | DISPATCHER | China |

## Configuration

### Environment Variables

Create a `.env.local` file based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
```

## API Integration Points

Current mock data, ready to replace with:

- `GET /api/admin/shipments` - Fetch shipments
- `PUT /api/admin/shipments/{id}` - Update shipment
- `GET /api/admin/quotes` - Fetch quotes
- `POST /api/admin/quotes/{id}/approve` - Approve quote
- `POST /api/admin/quotes/{id}/reject` - Reject quote
- `GET /api/admin/users` - Fetch users
- `POST /api/admin/users` - Create user
- `GET /api/admin/payments` - Fetch payments
- `GET /api/admin/analytics` - Fetch metrics

## Styling & Customization

### Theme

Dark mode is default. Toggle via HeroUI's theme provision:

```tsx
import { useTheme } from '@heroui/react';

const { theme, setTheme } = useTheme();
setTheme('light'); // or 'dark'
```

### Colors

Tailwind CSS color palette with HeroUI semantic tokens:
- Primary: Blue-600
- Success: Green-600
- Warning: Yellow-600
- Danger: Red-600

### Animations

All animations via Framer Motion:
- Staggered page entrance
- Smooth component transitions
- Hover state animations
- Modal animations

## Security Considerations

⚠️ **Production Deployment Checklist:**

- [ ] Replace mock authentication with real API
- [ ] Implement JWT token handling
- [ ] Add request signing/validation
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Implement rate limiting
- [ ] Add audit logging for all admin actions
- [ ] Regular security updates for dependencies
- [ ] Implement RBAC on backend (trust but verify)
- [ ] Add two-factor authentication via backend

## Performance Optimization

- Code-split pages with React.lazy()
- Memoize expensive computations (useMemo)
- Debounce search inputs
- Virtual scrolling for large lists
- Lazy load images and charts
- Minified production builds

## Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Advanced reporting with custom date ranges
- [ ] Bulk CSV import for shipments
- [ ] Email notification integration
- [ ] Audit log viewer
- [ ] Custom dashboard widgets
- [ ] Mobile app version
- [ ] Dark/light theme switcher UI
- [ ] Multi-language support
- [ ] Advanced filtering saved views

## Support

For issues or questions, contact the development team or check the project documentation.

## License

Proprietary - Globex Shipping Platform
