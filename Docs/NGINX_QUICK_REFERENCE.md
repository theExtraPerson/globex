# Nginx Reverse Proxy - Quick Reference

## Quick Start (Local Development)

```bash
# Start all services
docker-compose up -d

# View status
docker-compose ps

# View logs
docker-compose logs -f nginx
```

Then access:
- **Frontend**: http://localhost (via nginx)
- **Backend API**: http://localhost/api (via nginx)
- **Direct Frontend**: http://localhost:5173
- **Direct Backend**: http://localhost:3000

## Architecture

```
┌─────────────────────────────────────────────┐
│         Nginx Reverse Proxy                 │
│         Port 80/443                         │
└─────────────────────────────────────────────┘
        ↙           ↓           ↘
    [Frontend]  [API Routes]  [WebSockets]
    :5173        :3000/api     :3000/notifications
```

## Environment Variables

**Frontend** (`.env` or `.env.production`)
```env
VITE_API_URL=http://localhost:3000/api      # Dev
VITE_API_URL=https://globexshipping.ca/api  # Prod
```

**Backend** (`.env.local` or `.env.production`)
```env
API_PORT=3000
CORS_ORIGIN="http://localhost:5173,https://globexshipping.ca"
DATABASE_URL="postgresql://..."
```

## Nginx Configuration

File: `nginx.conf`

Key sections:
- **Frontend Route**: `location /` → proxy to :5173
- **API Route**: `location /api/` → proxy to :3000
- **WebSocket**: `location /api/notifications` → proxy with upgrade

## Common Commands

```bash
# Start/Stop
docker-compose up -d                    # Start all services
docker-compose down                     # Stop all services
docker-compose restart backend          # Restart backend
docker-compose up -d --build            # Rebuild and start

# Logs
docker-compose logs -f nginx            # Nginx logs
docker-compose logs -f backend          # API logs
docker-compose logs -f frontend         # Frontend logs

# Database
docker-compose exec backend npx prisma migrate dev --name migration_name
docker-compose exec backend npm run db:seed
docker-compose exec postgres psql -U postgres -d globex_dev

# Docker
docker ps                               # List running containers
docker-compose ps                       # List compose services
docker system prune                     # Clean up unused images
```

## Testing Endpoints

```bash
# Frontend (should load HTML)
curl http://localhost

# API health check
curl http://localhost/api/health

# API example (quotes)
curl -X GET http://localhost/api/quotes

# API with auth header
curl -X GET http://localhost/api/quotes \
  -H "Authorization: Bearer YOUR_TOKEN"

# WebSocket test
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" \
  http://localhost/api/notifications
```

## Nginx Files

- Main config: `/workspaces/globex/nginx.conf`
- Inside container: `/etc/nginx/conf.d/default.conf`

Edit config and reload:
```bash
docker-compose exec nginx nginx -s reload
```

## Production Setup

1. Update environment variables in `.env.production` files
2. Configure DNS to point to server IP
3. Obtain SSL certificate (Let's Encrypt)
4. Uncomment HTTPS section in nginx.conf
5. Update certificate paths to match server location
6. Deploy with: `docker-compose -f docker-compose.yml up -d`

## Troubleshooting

**API calls return 502 Bad Gateway**
- Check if backend is running: `docker-compose ps`
- View nginx logs: `docker-compose logs nginx`
- Check backend logs: `docker-compose logs backend`

**Frontend shows blank page**
- Check VITE_API_URL is set correctly
- View frontend logs: `docker-compose logs frontend`
- Check browser console for CORS errors

**WebSocket connection fails**
- Ensure backend is running
- Check /api/notifications is properly configured in nginx.conf
- Verify WebSocket upgrade headers in nginx config

**Database connection error**
- Verify DATABASE_URL is correct
- Check postgres container is healthy: `docker-compose ps`
- Test connection: `docker-compose exec postgres psql -U postgres`

## Scaling Considerations

- **Multiple Backend Instances**: Add more backend services in docker-compose.yml, configure nginx upstream load balancing
- **Multiple Frontend**: Not recommended - single instance sufficient
- **Database**: Move to managed service (RDS, Supabase) in production
- **Redis**: Move to managed service (ElastiCache, Memorystore) in production

## References

- Nginx Configuration: See [nginx.conf](nginx.conf)
- Deployment Details: See [NGINX_DEPLOYMENT_GUIDE.md](NGINX_DEPLOYMENT_GUIDE.md)
- Docker Compose: See [docker-compose.yml](docker-compose.yml)
