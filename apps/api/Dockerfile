# Globex Freight API — production image (Railway / any Docker host)
#
# Build context: REPO ROOT (pnpm workspace). e.g.:
#   docker build -f apps/api/Dockerfile .
# On Railway: root directory = repo root, Dockerfile = apps/api/Dockerfile.
#
# All secrets are injected by the platform at RUNTIME. Nothing is hardcoded.
# Required at runtime: DATABASE_URL, DIRECT_URL, JWT_SECRET, JWT_REFRESH_SECRET
# Optional:        CORS_ORIGIN, REDIS_URL, RESEND_API_KEY, STRIPE_*, SUPABASE_*,
#                  FLUTTERWAVE_*, MOMO_*, EMAIL_FROM, RATE_LIMIT_MAX_REQUESTS

FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

WORKDIR /app

# Workspace manifests first so dependency installation is a cacheable layer.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/api/package.json apps/api/package.json

# Install ONLY the API's dependency graph (globex-api has no workspace deps).
RUN pnpm install --frozen-lockfile --filter globex-api

# Copy the API source and build config.
COPY apps/api ./apps/api

WORKDIR /app/apps/api

# Generate the Prisma client (no database connection required) and compile.
RUN pnpm exec prisma generate
RUN pnpm exec nest build
RUN test -f dist/main.js || (echo "Build failed: dist/main.js not found" && exit 1)

ENV NODE_ENV=production
EXPOSE 3000

# Apply pending migrations, then start. PORT is provided by the platform.
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && node dist/main"]
