# Nginx Reverse Proxy Deployment Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│          globexshipping.ca (Nginx Reverse Proxy)        │
│  Port 80 (HTTP) / Port 443 (HTTPS)                      │
└─────────────────────────────────────────────────────────┘
        ↙              ↓              ↘
    ┌───────┐    ┌──────────┐    ┌───────────┐
    │       │    │          │    │           │
┌─────────┐  ┌────────┐  ┌─────────┐
│Frontend │  │Backend │  │Database │
│  :5173  │  │ :3000  │  │ :5432   │
└─────────┘  └────────┘  └─────────┘
    React     NestJS     PostgreSQL
    + Vite    + Prisma   + Redis
```

## Prerequisites

- Docker & Docker Compose installed
- Git
- Domain: `globexshipping.ca` (registered and DNS configured)
- SSL certificates (optional but recommended)

## File Summary

Created/Updated files:
- ✅ `nginx.conf` - Nginx reverse proxy configuration
- ✅ `docker-compose.yml` - Full stack Docker Compose setup
- ✅ `Dockerfile.frontend` - React frontend container
- ✅ `backend/api/Dockerfile` - NestJS backend container
- ✅ `.env.production` - Frontend production environment
- ✅ `backend/api/.env.production` - Backend production environment
- ✅ `vite.config.ts` - Updated Vite configuration

## Deployment Steps

### 1. Update Hosts File (Local Testing)

To test locally before deploying to production:

```bash
# Edit /etc/hosts (Linux/Mac) or C:\Windows\System32\drivers\etc\hosts (Windows)
echo "127.0.0.1 globexshipping.ca" | sudo tee -a /etc/hosts
```

### 2. Start All Services

```bash
# From project root
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f nginx
```

Expected output:
```
✓ globex-postgres is running
✓ globex-redis is running
✓ globex-api is running on port 3000
✓ globex-web is running on port 5173
✓ globex-nginx is running on ports 80 & 443
```

### 3. Initialize Database

```bash
# Enter backend container
docker-compose exec backend bash

# Run migrations
npx prisma migrate deploy

# Seed sample data
npm run db:seed

# Exit container
exit
```

### 4. Verify Setup

Test the routing:

```bash
# Frontend (should load React app)
curl http://localhost

# Backend API (should return JSON)
curl http://localhost/api/health

# WebSocket endpoint
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" \
  http://localhost/api/notifications
```

### 5. Production Domain Setup

Once ready to deploy to production:

1. **Update DNS Records**
   ```
   A Record: globexshipping.ca → YOUR_SERVER_IP
   A Record: www.globexshipping.ca → YOUR_SERVER_IP
   ```

2. **Configure SSL (Using Let's Encrypt)**
   
   ```bash
   # Install Certbot
   sudo apt-get install certbot python3-certbot-nginx
   
   # Generate certificate
   sudo certbot certonly --standalone -d globexshipping.ca -d www.globexshipping.ca
   
   # Certificates will be at:
   # /etc/letsencrypt/live/globexshipping.ca/fullchain.pem
   # /etc/letsencrypt/live/globexshipping.ca/privkey.pem
   ```

3. **Update nginx.conf**
   
   Uncomment the HTTPS section in `nginx.conf` and update paths:
   ```nginx
   ssl_certificate /etc/letsencrypt/live/globexshipping.ca/fullchain.pem;
   ssl_certificate_key /etc/letsencrypt/live/globexshipping.ca/privkey.pem;
   ```

4. **Reload Nginx**
   ```bash
   docker-compose exec nginx nginx -s reload
   ```

### 6. Environment Variables

Before deploying, update production secrets:

**Backend (.env.production)**
```env
# Database - use production database URI
DATABASE_URL="postgresql://prod_user:SECURE_PASSWORD@prod-host:5432/globex_prod"

# JWT Secrets - generate strong random values
JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)

# Stripe keys - from Stripe dashboard (production keys)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...

# Email service
RESEND_API_KEY=re_...
```

**Frontend (.env.production)**
```env
VITE_API_URL=https://globexshipping.ca/api
```

## Architecture Benefits

✅ **Single Public Domain**
   - globexshipping.ca serves everything
   - No separate API domain needed
   - Cleaner user experience

✅ **Stable API Endpoint**
   - All API calls to `/api/*` path
   - No hardcoded IPs or ports
   - Easy to scale backend independently

✅ **Concurrent Serving**
   - Frontend and backend run independently
   - Nginx orchestrates routing
   - Services can be updated separately

✅ **Environment Consistency**
   - Same configuration across dev/prod
   - Environment variables manage differences
   - No localhost references in production

✅ **WebSocket Support**
   - Real-time notifications work seamlessly
   - `/api/notifications` properly routed
   - Upgrades handled by nginx

## Development vs Production

### Development (Docker Compose)
```
Frontend: http://localhost:5173
Backend: http://localhost:3000
Proxy: http://localhost (via nginx)
DB: localhost:5432
```

### Production (Docker Compose on Server)
```
Frontend: https://globexshipping.ca
Backend: https://globexshipping.ca/api
Proxy: https://globexshipping.ca (via nginx)
DB: private network on server
```

## Monitoring & Troubleshooting

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f nginx
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Check Health
```bash
# Backend health check
curl http://localhost/api/health

# Database connection
docker-compose exec backend npx prisma db execute --stdin < /dev/stdin

# Redis
docker-compose exec redis redis-cli ping
```

### Restart Services
```bash
# Restart one service
docker-compose restart backend

# Rebuild and restart
docker-compose up -d --build
```

### Database Issues
```bash
# Reset database (development only)
docker-compose exec backend npx prisma migrate reset

# View database
docker-compose exec postgres psql -U postgres -d globex_dev
```

## Port Reference

| Service   | Port  | Purpose                    |
|-----------|-------|---------------------------|
| Nginx     | 80    | HTTP traffic               |
| Nginx     | 443   | HTTPS traffic (optional)   |
| Frontend  | 5173  | Development Vite server    |
| Backend   | 3000  | NestJS API server          |
| PostgreSQL| 5432  | Database (internal only)   |
| Redis     | 6379  | Cache (internal only)      |

## Security Checklist

- [ ] Update JWT secrets with strong random values
- [ ] Use production database credentials
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure firewall to only allow ports 80, 443
- [ ] Set up database backups
- [ ] Monitor API logs for suspicious activity
- [ ] Keep Docker images updated
- [ ] Use secrets management for credentials
- [ ] Enable rate limiting on API endpoints
- [ ] Configure CORS to specific origins only

## Next Steps

1. Deploy to your server using Docker
2. Point DNS to server IP
3. Obtain SSL certificate
4. Update nginx.conf with HTTPS configuration
5. Monitor application logs
6. Set up automated backups
7. Configure monitoring/alerting

## References

- [Nginx Documentation](https://nginx.org/en/docs/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Let's Encrypt](https://letsencrypt.org/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Vite Documentation](https://vitejs.dev/)
