# Admin Dashboard - Quick Start Guide 🚀

## Getting Started in 5 Minutes

### 1. Start Backend Server
```bash
cd backend/api
npm run start:dev
# Backend runs on http://localhost:3000
```

### 2. Start Admin Frontend
```bash
cd apps/admin
npm run dev
# Admin runs on http://localhost:5174
```

### 3. Login to Admin Dashboard
- **URL**: http://localhost:5174/login
- **Default Admin Credentials** (check your database seed):
  - Email: `admin@globex.com`
  - Password: Check your `.env` or seed file

---

## Page URLs Cheat Sheet

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/dashboard` | Main analytics & KPIs |
| Shipments | `/shipments` | Manage shipments |
| Quotes | `/quotes` | Approve/reject quotes |
| Users | `/users` | User management |
| Analytics | `/analytics` | Advanced analytics |
| Payments | `/payments` | Invoice tracking |
| Settings | `/settings` | System settings |
| Profile | `/profile` | Your profile ✨ NEW |

---

## Role-Based Access

### ADMIN Role
✅ Can access: ALL pages  
✅ Can approve quotes  
✅ Can manage users  
✅ Can view payments  

### DISPATCHER Role
✅ Can access: Shipments, Quotes, Analytics  
❌ Cannot: Manage users, View payments  
🌍 Country-specific data only  

### SUPPORT Role
✅ Can access: Shipments (view only)  
❌ Cannot: Edit anything, View analytics  

---

## Common Tasks

### Approve a Quote
1. Go to `/quotes`
2. Find pending quote
3. Click "View Details"
4. Add approval notes (optional)
5. Click "Approve Quote"
6. Quote converts to shipment automatically

### Update Shipment Status
1. Go to `/shipments`
2. Search/filter for shipment
3. Click action menu (⋮)
4. Select "View Details"
5. Choose new status
6. Add location/notes
7. Click "Update Shipment"

### Manage Users
1. Go to `/users`
2. Search for user
3. Click action menu (⋮)
4. Options:
   - View/Edit details
   - Change role
   - Toggle status (Active/Inactive)

### Edit Your Profile
1. Go to `/profile`
2. Click "Edit Profile"
3. Update information
4. Click "Save Changes"
5. Change password in Security tab

---

## Keyboard Shortcuts

- `Ctrl/Cmd + K` - Global search (coming soon)
- `Esc` - Close modals
- `Enter` - Submit forms

---

## Troubleshooting

### Dashboard shows "Loading..." forever
**Solution**: Check if backend is running at `http://localhost:3000`

### "Failed to load" errors
**Solution**: 
1. Verify backend is running
2. Check browser console for errors
3. Confirm API URL in `.env`: `VITE_API_BASE_URL=http://localhost:3000/api`

### Can't see any data
**Solution**: 
1. Make sure you're logged in as admin
2. Check if database has seed data
3. Run: `cd backend/api; npx prisma db seed`

### Page redirects to login
**Solution**: Your session expired. Login again.

---

## Testing Checklist

Quick verification before deployment:

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Login works
- [ ] Dashboard displays data
- [ ] Can navigate to all pages
- [ ] Shipment search works
- [ ] Can update shipment status
- [ ] Quote approval works
- [ ] User management works
- [ ] Profile editing works

---

## Environment Variables

Required in `apps/admin/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
VITE_AUTH_TOKEN_KEY=<generate-random-key>
VITE_AUTH_REFRESH_KEY=<generate-random-key>
```

For production, update `VITE_API_BASE_URL` to your production API URL.

---

## Build for Production

```bash
cd apps/admin

# Type check
npm run type-check

# Build
npm run build

# Preview production build
npm run preview
```

Output will be in `apps/admin/dist/`

---

## Support

### Documentation
- Full implementation guide: `ADMIN_DASHBOARD_PRODUCTION_READY.md`
- Real-time integration details: `ADMIN_DASHBOARD_REALTIME_IMPLEMENTATION.md`

### Common Issues
See the full documentation for detailed troubleshooting.

---

## Next Steps

1. ✅ Test all pages with real data
2. ✅ Verify RBAC permissions work
3. ✅ Test on different browsers
4. ✅ Build for production
5. 🚀 Deploy!

---

**Happy Administering!** 🎉
