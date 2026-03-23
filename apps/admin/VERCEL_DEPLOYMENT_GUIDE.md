# Admin Dashboard - Vercel Deployment Guide

## Issue: 404 Error on Direct Navigation

When accessing `https://admin.globexshipping.ca/register` directly, you get a Vercel 404 page because:

- **React Router** handles routing client-side (in the browser)
- **Vercel** tries to find an actual `/register` file on the server
- Without proper configuration, Vercel returns 404 for non-existent files

## ✅ Solution Implemented

Created `vercel.json` with SPA rewrites to route all requests through `index.html`, allowing React Router to handle the routing.

## Files Created/Updated

### 1. `apps/admin/vercel.json` ✨ NEW
```json
{
  "rewrites": [
    {
      "source": "/((?!assets|.*\\..*).*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

This configuration:
- ✅ Rewrites all non-asset routes to `index.html`
- ✅ Allows React Router to handle `/login`, `/register`, `/dashboard`, etc.
- ✅ Sets proper caching headers for static assets
- ✅ Prevents 404 errors on direct navigation

## Deployment Steps

### Option 1: Deploy via Vercel CLI (Recommended)

```bash
# Navigate to admin directory
cd apps/admin

# Update environment variables for production
# Edit .env and uncomment the production API URL:
# VITE_API_BASE_URL=https://api.globexshipping.ca/api

# Build the application
npm run build

# Deploy to Vercel
vercel --prod
```

### Option 2: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Configure project:
   - **Framework Preset**: Vite
   - **Root Directory**: `apps/admin`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm ci`
5. Add environment variables:
   ```
   VITE_API_BASE_URL=https://api.globexshipping.ca/api
   VITE_AUTH_TOKEN_KEY=tt2BwrY9cphkhO7cE/jMet1JOwjgEd9eplMqGKnQ/A56C8djizrLOWwLD7B1ON3S
   VITE_AUTH_REFRESH_KEY=F0eg2r4JQ1IGYo2n7PMcTf0+V4Zoizj0PajTxKxrTuMS0WpiMYt67fLpWxTH5s29
   VITE_WS_URL=wss://api.globexshipping.ca
   VITE_APP_NAME=Globex Admin
   VITE_APP_VERSION=1.0.0
   ```
6. Click "Deploy"

### Option 3: Deploy via Git Integration

If you have a separate Vercel project for admin:

1. Commit the new `vercel.json` file:
   ```bash
   git add apps/admin/vercel.json
   git commit -m "feat: Add Vercel configuration for admin app SPA routing"
   git push
   ```

2. Vercel will automatically redeploy with the new configuration

## Verify Deployment

After deployment, test these routes:

✅ `https://admin.globexshipping.ca/` → Should redirect to `/login`  
✅ `https://admin.globexshipping.ca/login` → Login page  
✅ `https://admin.globexshipping.ca/register` → Register page (NO MORE 404!)  
✅ `https://admin.globexshipping.ca/dashboard` → Dashboard (if authenticated)  
✅ `https://admin.globexshipping.ca/users` → Users management  
✅ `https://admin.globexshipping.ca/shipments` → Shipments management  

## Environment Configuration

### Development (.env)
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### Production (.env.production or Vercel Environment Variables)
```env
VITE_API_BASE_URL=https://api.globexshipping.ca/api
```

⚠️ **Important**: Before deploying to production, update the `.env` file or set environment variables in Vercel dashboard to use the production API URL.

## Troubleshooting

### Still Getting 404?

1. **Check if vercel.json was deployed**:
   - Go to your Vercel project
   - Check "Settings" → "Git" → "Ignored Build Step"
   - Ensure `vercel.json` is included in the deployment

2. **Clear Vercel cache**:
   - Go to Vercel Dashboard
   - Select your project
   - Click "Settings" → "Build & Development Settings"
   - Click "Redeploy"

3. **Check build output**:
   - Verify `dist/` directory contains `index.html`
   - Check that all routes are properly bundled

### API Connection Issues?

If the admin panel loads but can't connect to the API:

1. Verify `VITE_API_BASE_URL` is set correctly in Vercel environment variables
2. Check that CORS is configured on the backend (already fixed ✅)
3. Test API endpoint: `https://api.globexshipping.ca/api/health`

## Additional Configuration

### Custom Domain Setup

If using a custom domain (`admin.globexshipping.ca`):

1. Go to Vercel Project → Settings → Domains
2. Add `admin.globexshipping.ca`
3. Update DNS records:
   - Type: `CNAME`
   - Name: `admin`
   - Value: `cname.vercel-dns.com`

### Performance Optimization

The `vercel.json` includes asset caching headers for optimal performance:
- Static assets (JS, CSS, images) are cached for 1 year
- HTML pages are not cached to ensure fresh content
- This provides the best balance of performance and freshness

## Next Steps

1. ✅ Commit and push `vercel.json` to trigger automatic deployment
2. ✅ Update environment variables in Vercel dashboard
3. ✅ Test all routes work correctly
4. ✅ Monitor deployment logs for any issues

---

**Your admin dashboard is now fully configured for Vercel deployment!** 🚀
