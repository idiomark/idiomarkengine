# Authentication & Encryption Deployment Guide

**Version:** 1.0.0
**Last Updated:** 2025-02-13
**Target Audience:** DevOps Engineers, System Administrators

---

## Prerequisites

### Required Software

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | 20+ LTS | Runtime |
| pnpm | 8+ | Package manager |
| PostgreSQL | 16+ | Primary database |
| Redis | 7+ | Session cache & rate limiting |
| git | Latest | Version control |

### Required Hardware

**Minimum Development:**
- 2 CPU cores
- 4 GB RAM
- 20 GB storage

**Production Recommended:**
- 4+ CPU cores
- 8+ GB RAM
- 50+ GB SSD storage
- Separate database server (RDS)

---

## Environment Variables

### Required Variables

```bash
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=pcp_protocol
POSTGRES_USER=pcp_user
POSTGRES_PASSWORD=your_secure_password_here

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
REDIS_DB=0

# API Configuration
API_PORT=3000
NODE_ENV=production
API_URL=https://api.pcp.org

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_minimum_32_characters

# Frontend Configuration
NEXT_PUBLIC_API_URL=https://api.pcp.org

# OAuth (optional, for future Google/GitHub login)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Email (for production MFA verification tokens)
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_resend_api_key
SMTP_FROM=noreply@pcp.org

# Monitoring (optional)
DATADOG_API_KEY=
NEWRELIC_LICENSE_KEY=
```

### Generate Secure Secrets

```bash
# JWT Secret (32+ bytes)
openssl rand -base64 32

# Database Password (24+ bytes)
openssl rand -base64 24

# Redis Password (24+ bytes)
openssl rand -base64 24
```

---

## Local Development Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-org/pcp-protocol.git
cd pcp-protocol
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Start Services (Docker)

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: pcp_protocol
      POSTGRES_USER: pcp_user
      POSTGRES_PASSWORD: dev_password_123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass dev_password_123
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

Start services:

```bash
docker-compose up -d
```

### 4. Initialize Database

```bash
cd packages/api
pnpm db:migrate
pnpm db:seed
```

### 5. Start Development Servers

```bash
# Terminal 1: API server
cd packages/api
pnpm dev

# Terminal 2: Web app
cd web
pnpm dev
```

### 6. Verify Setup

```bash
# Check API health
curl http://localhost:3000/api/health

# Check web app
open http://localhost:3001
```

---

## Production Deployment

### Architecture Options

#### Option A: Single Server (Small Production)

```
┌────────────────────────────────────┐
│  Nginx (SSL Termination)      │
│  - Port 443 → 3000             │
└──────────────┬───────────────────┘
               │
        ┌──────┴────────────────────┐
        │  PM2 Process Manager         │
        │  - API: 4 instances          │
        │  - Web: 2 instances          │
        └──────┬────────────────────┘
                 │
        ┌──────────────────────────────────────────────────┐
        │  Single Ubuntu 22.04 LTS Server           │
        │  - PostgreSQL (local)                     │
        │  - Redis (local)                           │
        └──────────────────────────────────────────────────┘
```

**Pros:** Simple, cost-effective
**Cons:** Single point of failure, limited scalability
**Suitable for:** < 10,000 users

---

#### Option B: Microservices (Scalable Production)

```
┌────────────────────────────────────┐
│  Load Balancer (HAProxy/Nginx)│
└────────────────┬────────────────┘
                 │
        ┌──────────────────────────────────────────────────────────┐
        │  Application Servers (Auto-scaling group)          │
        │  ┌────────────┐  ┌────────────┐  ┌────────────┐  │
        │  │  API #1     │  │  API #2     │  │  API #3     │  │
        │  │  (Fastify)   │  │  (Fastify)   │  │  (Fastify)   │  │
        │  └──────────────┘  └──────────────┘  └──────────────┘  │
        └──────────────────────────────────────────────────────────────────┘
                            │
        ┌──────────────────────────────────────────────────────────────────┐
        │  Database Servers (Managed Cloud)                        │
        │  ┌───────────────────┐  ┌───────────────────┐            │
        │  │  PostgreSQL (RDS)  │  │  Redis (Elasticache) │            │
        │  └───────────────────┘  └───────────────────┘            │
        └──────────────────────────────────────────────────────────────────────────┘
```

**Pros:** Highly available, scalable
**Cons:** Complex, higher cost
**Suitable for:** > 10,000 users

---

### Database Setup

#### PostgreSQL (Managed or Self-Hosted)

```sql
-- Create database and user
CREATE DATABASE pcp_protocol;
CREATE USER pcp_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE pcp_protocol TO pcp_user;

-- Enable required extensions
\c pcp_protocol
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";  -- For UUID functions
```

#### Redis (Managed or Self-Hosted)

```bash
# Enable authentication (redis.conf)
requirepass your_redis_password

# Set memory limit (redis.conf)
maxmemory 2gb
maxmemory-policy allkeys-lru

# Enable persistence (redis.conf)
save 900 1
save 300 10
save 60 10000
```

---

### API Server Deployment

#### 1. Build API Package

```bash
cd packages/api
pnpm build
```

#### 2. Create Systemd Service

`/etc/systemd/system/pcp-api.service`:

```ini
[Unit]
Description=PCP Protocol API Server
After=network.target

[Service]
Type=simple
User=pcp
WorkingDirectory=/var/www/pcp-api
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=POSTGRES_HOST=postgres.internal
Environment=POSTGRES_PORT=5432
Environment=POSTGRES_DB=pcp_protocol
Environment=POSTGRES_USER=pcp_user
Environment=POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
Environment=REDIS_HOST=redis.internal
Environment=REDIS_PORT=6379
Environment=REDIS_PASSWORD=${REDIS_PASSWORD}
Environment=JWT_SECRET=${JWT_SECRET}
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

#### 3. Configure PM2

```bash
# Start 4 API instances
pm2 start server.js -i 4 --name pcp-api

# Save PM2 config
pm2 save
pm2 startup
```

#### 4. Configure Nginx

`/etc/nginx/sites-available/pcp-api.conf`:

```nginx
upstream pcp_api {
    least_conn;
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
}

server {
    listen 443 ssl http2;
    server_name api.pcp.org;

    ssl_certificate /etc/letsencrypt/live/pcp.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pcp.org/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    # Rate limiting (optional)
    limit_req_zone $binary_remote_addr zone=api_limit:10m/s rate=5r/m;

    location / {
        proxy_pass http://pcp_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/pcp-api.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

### Web App Deployment

#### 1. Build Web App

```bash
cd web
pnpm build
```

#### 2. Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**vercel.json** configuration:

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1"],
  "env": {
    "NEXT_PUBLIC_API_URL": "https://api.pcp.org"
  }
}
```

#### Alternative: Self-Host with Nginx

`/etc/nginx/sites-available/pcp-web.conf`:

```nginx
upstream pcp_web {
    least_conn;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}

server {
    listen 443 ssl http2;
    server_name pcp.org;

    ssl_certificate /etc/letsencrypt/live/pcp.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pcp.org/privkey.pem;

    location / {
        proxy_pass http://pcp_web;
        proxy_http_version 1.1;
    }
}
```

---

## Database Migrations

### Run Migrations

```bash
cd packages/api
pnpm db:migrate
```

### Migration Files

Located in: `packages/api/src/db/migrations/`

| File | Description |
|------|-------------|
| 001_encrypted_profiles.sql | Add AES-256-GCM encrypted profile columns |

### Rollback

```bash
cd packages/api
pnpm db:rollback
```

---

## SSL/TLS Configuration

### Let's Encrypt (Recommended)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d pcp.org -d api.pcp.org

# Auto-renewal (configured automatically)
sudo certbot renew --dry-run
```

### Manual SSL (Self-Signed or Corporate)

```bash
# Generate self-signed certificate (development only)
openssl req -x509 -nodes -days 365 -newkey rsa:4086 \
  -keyout /etc/ssl/private/pcp.key \
  -out /etc/ssl/certs/pcp.crt
```

---

## Monitoring & Logging

### Application Logging

```javascript
// Use structured logging (JSON)
fastify.log.info({
  event: 'user_signup',
  userId: user.id,
  ip: request.ip,
  userAgent: request.headers['user-agent'],
})
```

### Metrics (Prometheus Format)

```javascript
// Expose metrics at /metrics
fastify.get('/metrics', async (request, reply) => {
  const metrics = [
    `http_requests_total{method="${request.method}",route="${request.routerPath}",status="${reply.statusCode"} ${requestCounter}`,
    `http_request_duration_seconds{route="${request.routerPath}"} ${requestDuration}`,
  ].join('\n')

  reply.type('text/plain').send(metrics)
})
```

### Health Checks

**API Health:** `GET /api/health`

```json
{
  "status": "ok",
  "timestamp": "2025-02-13T10:00:00.000Z",
  "database": "connected",
  "redis": "connected",
  "version": "1.0.0"
}
```

**Database Health:**

```bash
curl -f http://localhost:3000/api/health || exit 1
```

---

## Backup Strategy

### PostgreSQL Backups

```bash
# Daily backup (cronjob)
0 2 * * * * pg_dump -Fc -U pcp_user pcp_protocol | gzip > /backups/pcp_$(date +\%Y\%m\%d).sql.gz

# Keep 30 days
find /backups -name "pcp_*.sql.gz" -mtime +30 -delete
```

### Redis Persistence

```bash
# RDB snapshot every hour
redis-cli BGSAVE /backups/pcp_redis_snapshot.rdb 3600 1
```

---

## Security Hardening

### Firewall (UFW)

```bash
# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

### fail2ban (Brute Force Protection)

`/etc/fail2ban/jail.local/nginx-noscript.conf`:

```ini
[nginx-noscript]
enabled = true
port = http,https
filter = nginx-noscript
logpath = /var/log/nginx/*.log
maxretry = 5
findtime = 600
bantime = 3600
```

### Security Headers (Nginx)

```nginx
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'" always;
```

---

## Disaster Recovery

### Database Recovery

```bash
# Restore from backup
gunzip < /backups/pcp_2025_02_13.sql.gz | psql -U pcp_user pcp_protocol
```

### Redis Recovery

```bash
# Restore from RDB snapshot
redis-cli --rdb /backups/pcp_redis_snapshot.rdb
```

### Git Recovery

```bash
# Tag production releases
git tag -a v1.0.0 -m "Production release 1.0.0"
git push origin v1.0.0

# Rollback if needed
git checkout v0.9.9
```

---

## Troubleshooting

### Common Issues

**Issue:** API won't start
```
Solution: Check environment variables are set
env | grep POSTGRES
```

**Issue:** Database connection failed
```
Solution: Verify PostgreSQL is running
sudo systemctl status postgresql
```

**Issue:** Redis connection timeout
```
Solution: Check Redis is accessible
redis-cli -h localhost -p your_redis_password ping
```

**Issue:** Rate limiting not working
```
Solution: Verify Redis INCR is working
redis-cli INCR test:counter
```

### Debug Mode

```bash
# Enable debug logging
DEBUG=* pnpm dev
```

---

## Scalability Planning

### Vertical Scaling (Scale Up)

| Users | CPU | RAM | Database |
|--------|-----|-----|----------|
| 1,000 | 2 cores | 4 GB | Shared |
| 10,000 | 4 cores | 8 GB | Managed Small |
| 50,000 | 8 cores | 16 GB | Managed Medium |

### Horizontal Scaling (Scale Out)

| Users | API Instances | Web Instances | Database |
|--------|--------------|--------------|----------|
| 10,000 | 4 | 2 | Managed Small |
| 50,000 | 8 | 4 | Managed Medium + Read Replica |
| 100,000+ | 16+ | 8+ | Managed Large + Connection Pooler |

---

## Production Checklist

### Pre-Launch

- [ ] Environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Database migrated and seeded
- [ ] Redis persistence enabled
- [ ] fail2ban configured
- [ ] Firewall rules applied
- [ ] Monitoring integrated (Datadog/NewRelic)
- [ ] Backup jobs scheduled
- [ ] Health check endpoint verified
- [ ] Rate limiting tested
- [ ] MFA flow tested

### Post-Launch

- [ ] Monitor error rates (< 0.1%)
- [ ] Monitor response times (p50 < 200ms)
- [ ] Monitor database connections
- [ ] Review security logs daily
- [ ] Test backup restoration weekly
- [ ] Update dependencies monthly
- [ ] Security audit quarterly

---

## Related Documentation

- [Architecture](./AUTH_ARCHITECTURE.md) - System design overview
- [API Reference](./AUTH_API_REFERENCE.md) - Endpoint documentation
- [Security](./SECURITY.md) - Security analysis
- [Developer Guide](./DEVELOPER.md) - Contributing guide

---

## Support

For deployment issues:
- 📧 Create GitHub issue with logs
- 💬 Join `#pcp-protocol` on Discord
- 📧 Email: ops@pcp.org (production emergencies only)

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-02-13 | Initial deployment guide |
