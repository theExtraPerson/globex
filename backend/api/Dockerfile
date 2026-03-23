# Backend API Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN apk add --no-cache openssl
RUN npm ci

# Copy source code
COPY src ./src
COPY tsconfig.json tsconfig.build.json ./

# Copy Prisma schema
COPY prisma ./prisma

# Generate Prisma client
ENV DATABASE_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true
ENV DIRECT_URL=postgresql://postgres.vpvsnsrjrammhvhvebzx:Glob3xshipping23@aws-1-eu-west-1.pooler.supabase.com:5432/postgres
ENV CORS_ORIGIN=http://localhost:5173,http://localhost:5174,http://localhost:3000,https://globexshipping.ca,https://www.globexshipping.ca,https://admin.globexshipping.ca,https://api.globexshipping.ca,https://globex-gamma.vercel.app

RUN npx prisma generate

# Build the application
RUN npm run build

# Start the application
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
