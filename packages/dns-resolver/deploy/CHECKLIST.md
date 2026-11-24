# Idiomark Test Environment — Quick Reference

## When Ready to Deploy

### Pre-Flight Checklist

- [ ] Test machine has Docker 24+ installed
- [ ] At least 4GB RAM, 8GB recommended
- [ ] 20GB+ free disk space
- [ ] Ports 53, 3001, 9000, 9090, 3000 available
- [ ] Git access to clone repository

---

## One-Line Setup

```bash
# Clone and start (on test machine)
git clone <your-repo> idiomark-test && \
cd idiomark-test/packages/dns-resolver && \
cp deploy/.env.example deploy/.env && \
docker compose -f deploy/docker-compose.yml up -d
```

---

## Quick Verification Commands

```bash
# 1. Check all services are running
docker compose -f deploy/docker-compose.yml ps

# 2. Test DNS resolution
dig @localhost _idiomark._tcp.usr_abc123.idiomark.cloud TXT

# 3. Test orchestrator
curl http://localhost:3001/health

# 4. Test storage
curl http://localhost:9000/idiomark-cloud/usr_abc123_v7.idiomark

# 5. View logs
docker compose -f deploy/docker-compose.yml logs -f

# 6. Access monitoring
open http://localhost:3000  # Grafana (admin/admin)
```

---

## Service URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| **Orchestrator API** | http://localhost:3001 | - |
| **DNS Admin** | http://localhost:9191 | admin/pdnsadmin |
| **MinIO Console** | http://localhost:9001 | minioadmin/minioadmin |
| **Grafana** | http://localhost:3000 | admin/admin |
| **Prometheus** | http://localhost:9090 | - |

---

## Common Commands

```bash
# Start all services
docker compose -f deploy/docker-compose.yml up -d

# Stop all services
docker compose -f deploy/docker-compose.yml down

# View logs
docker compose -f deploy/docker-compose.yml logs -f

# Restart a service
docker compose -f deploy/docker-compose.yml restart orchestrator

# Rebuild and restart
docker compose -f deploy/docker-compose.yml up -d --build

# Remove everything (including data)
docker compose -f deploy/docker-compose.yml down -v
```

---

## Test Cases

```bash
# Run from packages/dns-resolver directory

# 1. Unit tests
pnpm test

# 2. Integration demo
npx tsx examples/demo.ts

# 3. Manual DNS test
dig @localhost _idiomark._tcp.usr_abc123.idiomark.cloud TXT

# 4. Manual API test
curl http://localhost:3001/claims/usr_abc123 \
  -H "X-Idiomark-Requester: claude.ai" \
  -H "X-Idiomark-Purpose: creative_writing_ai" | jq
```

---

## Troubleshooting

```bash
# DNS not working?
docker compose logs pdns
dig @localhost -p 53 idiomark.cloud ANY

# Orchestrator not responding?
docker compose logs orchestrator
curl http://localhost:3001/health

# Storage issues?
docker compose logs minio
open http://localhost:9001

# Port conflicts?
sudo lsof -i :53
sudo lsof -i :3001
```

---

## Clean Slate

```bash
# Complete reset
docker compose -f deploy/docker-compose.yml down -v --rmi all
docker system prune -a
```

---

*Ready when you are. No rush.*
