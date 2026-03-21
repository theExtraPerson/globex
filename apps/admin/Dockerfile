# Admin Dashboard Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src
COPY public ./public
COPY index.html vite.config.ts tsconfig.json tsconfig.node.json postcss.config.js tailwind.config.js ./

# Build for production
RUN npm run build

# Expose port
EXPOSE 5174

# Start the development server (or use nginx to serve dist in production)
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "5174"]
