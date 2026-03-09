# Admin Dashboard - Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies
```bash
cd apps/admin
npm install
```

### 2. Start Development Server  
```bash
npm run dev
```

Open [http://localhost:5174](http://localhost:5174) in your browser.

### 3. Login with Mock Credentials

**Admin Account** (Full Access):
- Email: `admin@globex.com`
- Password: `admin123`

**Dispatcher (USA)**:
- Email: `dispatcher.us@globex.com`
- Password: `dispatcher123`
- Access: USA shipments only

## 📱 Pages Overview

| Path | Component | Purpose | Features |
|------|-----------|---------|----------|
| `/` | Dashboard | Analytics home | KPI cards, charts, activity feed |
| `/shipments` | Shipments | Manage shipments | Filter, bulk actions, detail modal |
| `/quotes` | Quotes | Approve pricing | Decision workflow, multi-currency |
| `/users` | Users | Manage users | CRUD, role assignment, activity |
| `/analytics` | Analytics | Business metrics | Trends, performance, segmentation |
| `/payments` | Payments | Track payments | Status, statistics, export |
| `/settings` | Settings | Configuration | Account, security, notifications |

## 🎨 Key Features

### Authentication & RBAC
- 4 user roles: Admin, Dispatcher, Carrier, Support
- Country-scoped access for dispatchers
- Permission-based menu and feature visibility
- Session persistence with sessionStorage

### Data Management
- Real-time filtering and searching
- Multi-select bulk operations
- Detail modals for viewing/editing
- Pagination and sorting
- Responsive tables and layouts

### Analytics & Reporting
- KPI metric cards with trends
- Recharts visualizations (5+ types)
- Revenue and shipment trends
- Customer and country analysis
- Export functionality

### Animations & UX
- Framer Motion on all components
- Staggered entrance animations
- Smooth transitions and hover effects
- Dark mode support throughout
- Mobile-responsive design

## 🔧 Configuration

### Environment Variables
Create `.env.local` (copy from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
```

### Build for Production
```bash
npm run build
```

Output goes to `dist/` directory.

## 📊 Component Hierarchy

```
App (Router)
├── AdminLayout (Main Container)
│   ├── Sidebar (Navigation)
│   │   └── Dynamic menu items
│   ├── Topbar (Search, Profile, Settings)
│   └── Outlet (Page Content)
│       ├── Dashboard
│       ├── Shipments
│       ├── Quotes
│       ├── Analytics
│       ├── Users
│       ├── Payments
│       └── Settings
└── AdminContext (RBAC, Auth, Filters)
```

## 🛠️ Developer Commands

```bash
# Development
npm run dev              # Start dev server

# Production
npm run build           # Build for production
npm run preview         # Preview production build

# Quality
npm run type-check      # Type checking
npm run lint            # Linting (when configured)
```

## 📚 Project Structure

```
src/
├── App.tsx              # Router setup
├── main.tsx             # Entry with providers
├── index.css            # Global styles
├── types/admin.ts       # TypeScript definitions
├── contexts/            # State management
├── layouts/             # Layout components
└── pages/               # Page components
```

## 🔄 Workflow

### Adding a New Admin Feature

1. **Add Type** in `src/types/admin.ts`
   ```typescript
   interface NewFeature {
     id: string;
     // ... properties
   }
   ```

2. **Add Permission** in `src/contexts/AdminContext.tsx`
   ```typescript
   ROLE_PERMISSIONS = {
     ADMIN: { canUseNewFeature: true, ... },
     // ...
   }
   ```

3. **Create Page** in `src/pages/NewFeature.tsx`
   ```typescript
   import { useAdmin } from '../contexts/AdminContext';
   
   export const NewFeaturePage: React.FC = () => {
     const { hasPermission } = useAdmin();
     
     if (!hasPermission('canUseNewFeature')) {
       return <div>Access Denied</div>;
     }
     
     return <div>Feature UI</div>;
   }
   ```

4. **Add Route** in `src/App.tsx`
   ```typescript
   <Route path="/new-feature" element={<NewFeaturePage />} />
   ```

5. **Add Navigation** in `src/layouts/AdminLayout.tsx`
   ```typescript
   NAVIGATION_ITEMS.push({
     id: 'new-feature',
     label: 'New Feature',
     path: '/admin/new-feature',
     permission: 'canUseNewFeature'
   })
   ```

## 🎯 Next Steps

### Immediate (This Sprint)
- [ ] Connect to backend API endpoints
- [ ] Replace mock data with real API calls
- [ ] Implement real authentication
- [ ] Set up WebSocket for real-time updates

### Short-term (Next Sprint)
- [ ] Add email notification service
- [ ] Implement audit logging
- [ ] Create report generation
- [ ] Set up automated tests

### Medium-term (Future)
- [ ] Mobile app version
- [ ] Custom dashboard widgets
- [ ] Advanced filtering presets
- [ ] Multi-language support

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Use a different port
npm run dev -- --port 5175
```

### TypeScript Errors  
```bash
# Check types
npm run type-check

# Clear cache
rm -rf node_modules/.vite
```

### Styles Not Loading
```bash
# Rebuild Tailwind
rm -rf dist
npm run build
```

## 📖 Additional Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [HeroUI Components](https://heroui.com/docs/guide/introduction)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Documentation](https://vitejs.dev/guide/)

## ❓ FAQ

**Q: How do I test different roles?**
A: Use the mock login credentials. Each role shows different features based on permissions.

**Q: Where is the real data coming from?**
A: Currently using mock data in each page. Update AdminContext and add API service layer for real data.

**Q: Can I customize colors/theme?**
A: Yes! Update `tailwind.config.js` and `src/index.css` for custom styling.

**Q: How do I add a new page?**
A: Create a new `.tsx` file in `src/pages/`, add to router in App.tsx, and add to navigation items.

**Q: Is this production-ready?**
A: The UI is production-ready. Replace mock auth and API with real backend before deploying.

---

**Happy Building! 🚀**

