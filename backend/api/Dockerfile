# Backend API Dockerfile
FROM node:18-alpine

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
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder"
RUN npx prisma generate

# Build the application
RUN npm run build

# Start the application
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
