# Backend API Dockerfile - Multi-Stage Build

# ========================================
# Build Stage
# ========================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install ALL dependencies (including devDependencies for build)
RUN apk add --no-cache openssl
RUN npm ci

# Copy source code, config, AND nest-cli.json
COPY src ./src
COPY tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma
COPY nest-cli.json ./

# Set environment variables for Prisma generation
ENV DATABASE_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true
ENV DIRECT_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:5432/postgres
ENV CORS_ORIGIN=http://localhost:5173,http://localhost:5174,http://localhost:3000,https://globexshipping.ca,https://www.globexshipping.ca,https://admin.globexshipping.ca,https://api.globexshipping.ca,https://globex-gamma.vercel.app

# Generate Prisma client
RUN npx prisma generate

# Build the application with NestJS CLI (now configured with nest-cli.json)
RUN echo "Building application..." && npm run build || (echo "Build failed! Check TypeScript errors above" && exit 1)

# Verify dist folder exists and has main.js
RUN ls -la dist/ && ls -la dist/main.js || (echo "Build verification failed - dist/main.js not found!" && exit 1)

# ========================================
# Runtime Stage
# ========================================
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install ONLY production dependencies
RUN apk add --no-cache openssl
RUN npm ci --only=production

# Copy built artifacts from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Set runtime environment variables
ENV NODE_ENV=production
ENV DATABASE_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true
ENV DIRECT_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:5432/postgres
ENV CORS_ORIGIN=http://localhost:5173,http://localhost:5174,http://localhost:3000,https://globexshipping.ca,https://www.globexshipping.ca,https://admin.globexshipping.ca,https://api.globexshipping.ca,https://globex-gamma.vercel.app

# Start the application
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
