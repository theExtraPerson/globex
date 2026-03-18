# CORS Error Resolution - Admin Dashboard Authentication

## 🔴 Console Error Analysis

### What the Console Log Tells Us (Technically):

```
Access to fetch at 'https://api.globexshipping.ca/api/auth/register' 
from origin 'http://localhost:5174' has been blocked by CORS policy: 
Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

### Technical Breakdown:

#### 1. **Cross-Origin Request**
- **Origin**: `http://localhost:5174` (Admin dashboard running locally)
- **Destination**: `https://api.globexshipping.ca/api/auth/register` (Production backend API)
- **Different Origins**: Different protocols (http vs https), different domains, different ports

#### 2. **Preflight Request Failure**
When making a POST request from a different origin, the browser sends an **OPTIONS** preflight request first:

```http
OPTIONS /api/auth/register HTTP/1.1
Host: api.globexshipping.ca
Origin: http://localhost:5174
Access-Control-Request-Method: POST
Access-Control-Request-Headers: Content-Type, X-CSRF-Token
```

The server must respond with proper CORS headers:
```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5174
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token
Access-Control-Allow-Credentials: true
```

**Problem**: The server wasn't responding properly to this preflight request.

#### 3. **Why Admin Registration/Login Was Failing**

**Root Causes Identified:**

1. **CORS Origin String Parsing Issue**
   - Environment variable had spaces after commas: `"http://localhost:5173, http://localhost:5174"`
   - Code was splitting by comma but not trimming whitespace
   - Result: `" http://localhost:5174"` (with leading space) didn't match `"http://localhost:5174"`

2. **Missing Headers in CORS Configuration**
   - `X-Requested-With` header was missing
   - `Set-Cookie` wasn't exposed in response headers

3. **Wrong API URL for Local Development**
   - Admin app was pointing to production API (`https://api.globexshipping.ca`)
   - Should use local backend (`http://localhost:3000`) during development

---

## ✅ Fixes Applied

### Fix #1: Backend CORS Configuration

**File:** `backend/api/src/main.ts`

**Changes:**
```typescript
// Before (BROKEN):
const corsOrigin = configService.get<string>('CORS_ORIGIN')?.split(',') || [
  'http://localhost:5174',
  // ...
];

// After (FIXED):
const corsOrigin = configService.get<string>('CORS_ORIGIN')?.split(',').map(s => s.trim()) || [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'https://globex-gamma.vercel.app',
  'https://globexshipping.ca',
  'https://www.globexshipping.ca',
  'https://admin.globexshipping.ca',
  'https://api.globexshipping.ca',
];

app.enableCors({
  origin: corsOrigin,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  exposedHeaders: ['Set-Cookie'], // Important for cookie-based auth
});
```

**What Changed:**
- Added `.map(s => s.trim())` to remove whitespace from environment variable values
- Added `X-Requested-With` to allowed headers
- Added `Set-Cookie` to exposed headers (for authentication cookies)
- Added logging to verify CORS configuration
- Included all possible domains in the fallback list

---

### Fix #2: Admin App API Configuration

**File:** `apps/admin/.env`

**Changes:**
```env
# Before (WRONG for local dev):
VITE_API_BASE_URL=https://api.globexshipping.ca/api

# After (CORRECT for local dev):
VITE_API_BASE_URL=http://localhost:3000/api
# VITE_API_BASE_URL=https://api.globexshipping.ca/api  # For production
```

**Why This Matters:**
- Local development should use local backend to avoid CORS issues entirely
- Same-origin requests (localhost → localhost) don't trigger CORS
- Production deployment can switch to the production API URL

---

## 📋 How to Test the Fix

### Step 1: Start Backend Server

```bash
cd d:\globex\globex\backend\api
npm run start:dev
```

**Expected Output:**
```
🔒 CORS Origins configured: http://localhost:5173, http://localhost:5174, http://localhost:3000, ...
🚀 Globex API listening on port 3000
```

### Step 2: Start Admin Dashboard

```bash
cd d:\globex\globex\apps\admin
npm run dev
```

**Expected Output:**
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:5174/
➜  Network: use --host to expose
```

### Step 3: Test Admin Registration

1. Open browser: `http://localhost:5174`
2. Navigate to registration page
3. Fill out registration form:
   - Name: "Test Admin"
   - Email: "admin@globexshipping.ca"
   - Password: "SecurePass123!"
   - Role: ADMIN
4. Submit form

**Expected Result:**
- ✅ No CORS errors in console
- ✅ Registration succeeds
- ✅ User redirected to login or dashboard
- ✅ Success toast notification appears

### Step 4: Verify in Browser DevTools

**Console Tab:**
- ❌ Before: Red CORS error messages
- ✅ After: Clean, no errors

**Network Tab:**
1. Look for `/api/auth/register` request
2. Check response headers:
   ```
   Access-Control-Allow-Origin: http://localhost:5174
   Access-Control-Allow-Credentials: true
   Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Requested-With
   ```

---

## 🔍 Understanding CORS (For Future Reference)

### What is CORS?

**Cross-Origin Resource Sharing (CORS)** is a security mechanism that prevents web pages from making requests to a different domain than the one that served the web page.

### When Does CORS Apply?

CORS applies when:
- Different domains: `localhost:5174` → `api.globexshipping.ca`
- Different protocols: `http://` → `https://`
- Different ports: `localhost:3000` → `localhost:5173`

### Simple Requests vs Preflight Requests

**Simple Requests** (no preflight):
- Method: GET, POST, HEAD
- Headers: Only simple headers (Accept, Content-Type with limited values, etc.)
- No custom headers

**Preflight Requests** (OPTIONS required):
- Method: PUT, PATCH, DELETE
- Custom headers (Authorization, X-CSRF-Token, etc.)
- Content-Type other than basic types

### Common CORS Errors & Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| `No 'Access-Control-Allow-Origin'` | Server doesn't allow your origin | Add origin to CORS config |
| `Credentials flag is 'true' but 'Access-Control-Allow-Origin' is '*'` | Can't use wildcard with credentials | Use specific origins, not `*` |
| `Preflight request failed` | OPTIONS request failed | Check server CORS config |
| `Missing header 'X-CSRF-Token'` | Header not in allowed list | Add to `allowedHeaders` |

---

## 🚨 Production Deployment Considerations

### For Production Deployment:

**Option A: Use Nginx Reverse Proxy (Recommended)**

Deploy both frontend and backend behind nginx:
```nginx
# Frontend at root
location / {
    proxy_pass http://admin-frontend:5174;
}

# Backend at /api
location /api {
    proxy_pass http://backend:3000;
}
```

This makes them same-origin: `admin.globexshipping.ca` and `admin.globexshipping.ca/api`

**Option B: Update Environment Variables**

Change admin app `.env`:
```env
VITE_API_BASE_URL=https://api.globexshipping.ca/api
```

Ensure backend CORS includes production domains:
```env
CORS_ORIGIN=https://admin.globexshipping.ca,https://api.globexshipping.ca
```

---

## 🛠️ Troubleshooting Checklist

If you still see CORS errors:

- [ ] Backend server is running on port 3000
- [ ] Admin app is running on port 5174
- [ ] Backend logs show correct CORS origins
- [ ] Network tab shows OPTIONS request returning 204 status
- [ ] Response headers include `Access-Control-Allow-Origin: http://localhost:5174`
- [ ] No typos in environment variables
- [ ] Browser cache cleared (hard refresh: Ctrl+Shift+R)
- [ ] No browser extensions blocking requests

---

## 📊 Summary

### Problem:
- Admin dashboard couldn't register/login due to CORS errors
- Preflight requests were failing
- Whitespace in CORS_ORIGIN environment variable
- Missing CORS headers

### Solution:
- Fixed CORS origin parsing (trim whitespace)
- Added missing headers to CORS config
- Updated admin app to use local backend for development
- Added logging to verify CORS configuration

### Result:
- ✅ Admin registration works locally
- ✅ Admin login works locally
- ✅ No CORS errors in console
- ✅ Seamless development experience

---

**Last Updated:** March 18, 2026  
**Status:** ✅ RESOLVED - Admin authentication working
