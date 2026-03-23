# Backend Build Error Troubleshooting Guide

## Error: "Cannot find module '/app/dist/main'"

This error means the TypeScript build step failed, and the `dist/` folder was never created.

---

## ✅ Fixes Applied

### 1. Added Memory Limit Configuration
```dockerfile
ENV NODE_OPTIONS="--max-old-space-size=4096"
```
Prevents out-of-memory errors during compilation.

### 2. Enhanced Error Reporting
```dockerfile
RUN echo "Building application..." && npm run build || (echo "Build failed!" && exit 1)
```
Now shows actual TypeScript errors instead of failing silently.

### 3. Build Verification
```dockerfile
RUN ls -la dist/ || (echo "Dist folder not found after build!" && exit 1)
```
Ensures dist folder exists before starting the app.

---

## 🔍 How to Debug

### Step 1: Test Build Locally

Run this in your `backend/api` directory:

```bash
cd backend/api

# Clean previous builds
npm run prebuild

# Run build and capture all output
npm run build 2>&1 | tee build.log

# View the log
cat build.log
```

Look for errors like:
- `TS2307: Cannot find module...`
- `TS2304: Cannot find name...`
- `TS2345: Argument of type...`

### Step 2: Check Railway Build Logs

1. Go to Railway dashboard
2. Select your project
3. Click on the latest deployment
4. Scroll to the `npm run build` step
5. Look for TypeScript errors above it

### Step 3: Common Issues & Solutions

#### Issue: Missing Module Exports

**Error:** `TS2307: Cannot find module '@nestjs/throttler'`

**Solution:** The module might not be installed. Run:
```bash
npm install @nestjs/throttler
```

#### Issue: Import Path Errors

**Error:** `TS2307: Cannot find module './common/guards/csrf.guard'`

**Solution:** Check if the file exists and path is correct.

#### Issue: Circular Dependencies

**Error:** Build hangs or fails with strange import errors

**Solution:** Refactor to avoid circular imports between modules.

#### Issue: Type Mismatches

**Error:** `TS2345: Argument of type 'X' is not assignable to parameter of type 'Y'`

**Solution:** Fix the type mismatch or use proper type assertions.

---

## 🚀 Quick Fix Commands

### Reinstall Dependencies
```bash
cd backend/api
rm -rf node_modules package-lock.json
npm install
```

### Clean Build
```bash
npm run prebuild
npm run build
```

### Check TypeScript Errors Only
```bash
npx tsc --noEmit
```

---

## 📋 Pre-Deployment Checklist

Before deploying to Railway, verify:

- [ ] `npm run build` completes successfully locally
- [ ] `dist/` folder exists after build
- [ ] `dist/main.js` file exists
- [ ] No TypeScript errors in console
- [ ] All dependencies are listed in `package.json`
- [ ] `.env` file has all required variables
- [ ] Prisma schema is valid (`npx prisma validate`)

---

## 🔧 If Build Still Fails

### Option 1: Skip Migration Deploy (Temporary)

If `prisma migrate deploy` is causing issues:

```dockerfile
CMD ["sh", "-c", "npm run start:prod"]
```

⚠️ **Warning:** Only do this temporarily. You'll need to run migrations manually.

### Option 2: Use Development Build

For debugging only (not production):

```dockerfile
CMD ["npm", "run", "start:dev"]
```

This uses `nest start` which compiles on-the-fly.

### Option 3: Increase Build Timeout

Add to Dockerfile:

```dockerfile
ENV NPM_CONFIG_FETCH_RETRIES=5
ENV NPM_CONFIG_FETCH_RETRY_MINTIMEOUT=20000
ENV NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=60000
```

---

## 📊 Expected Build Output

A successful build should show:

```
Building application...

> globex-api@0.0.1 build
> nest build

Found 0 errors. Watching for file changes.

dist/
├── src/
│   ├── app.module.js
│   ├── main.js
│   ├── auth/
│   ├── users/
│   └── ...
└── ...
```

---

## 🎯 Next Steps

1. **Commit the updated Dockerfile**
   ```bash
   git add backend/api/Dockerfile
   git commit -m "fix: Add build error reporting and memory limits"
   git push
   ```

2. **Check Railway build logs** for the actual error message

3. **Fix the TypeScript error** shown in the logs

4. **Redeploy** once errors are fixed

---

## 💡 Pro Tips

- Always test builds locally before deploying
- Use `npx tsc --noEmit` for quick type checking
- Keep an eye on import paths - they're the most common issue
- If a module is missing, check both `dependencies` and `devDependencies`
- NestJS CLI (`nest build`) provides better error messages than `tsc`

---

**The updated Dockerfile will now show you exactly what's wrong with the build!** 🎯
