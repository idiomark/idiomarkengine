# Idiomark Test Environment Deployment Guide

> Deploy Idiomark DNS Resolver to a separate test machine

## Overview

This guide sets up a complete Idiomark test environment on a separate machine with:
- **DNS Server** (PowerDNS/Bind9) — Handles idiomark.cloud zone
- **Idiomark Orchestrator** — API server for claims and consent
- **Edge Function** — Cloudflared for local edge simulation
- **Storage** — MinIO for S3-compatible storage
- **Monitoring** — Prometheus + Grafana dashboards

---

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| OS | Ubuntu 22.04+ / Debian 12+ | Or any Linux with Docker |
| Docker | 24+ | Docker Compose v2 |
| RAM | 4GB+ | 8GB recommended |
| Disk | 20GB+ | For storage and logs |
| CPU | 2+ cores | 4 recommended |

---

## Quick Start

```bash
# 1. Clone repository on test machine
git clone <your-repo> idiomark-test
cd idiomark-test/packages/dns-resolver

# 2. Configure environment
cp .env.example .env
nano .env  # Edit your settings

# 3. Start all services
docker compose up -d

# 4. Run tests
pnpm test

# 5. View logs
docker compose logs -f

# 6. Open monitoring dashboard
open http://localhost:3000  # Grafana
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        TEST MACHINE                                     │
│                                                                          │
│  ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐       │
│  │  PowerDNS       │   │  Idiomark            │   │  MinIO          │       │
│  │  (port 53)      │──▶│  Orchestrator   │   │  (port 9000)    │       │
│  │                 │   │  (port 3001)    │   │                 │       │
│  └─────────────────┘   └─────────────────┘   └─────────────────┘       │
│          │                     │                     │                   │
│          └─────────────────────┴─────────────────────┘                 │
│                                │                                        │
│                        ┌───────▼────────┐                               │
│                        │  Cloudflared   │                               │
│                        │  (Edge Proxy)  │                               │
│                        │  (port 443)    │                               │
│                        └────────────────┘                               │
│                                                                          │
│  ┌─────────────────┐   ┌─────────────────┐                             │
│  │  Prometheus     │   │  Grafana        │                             │
│  │  (port 9090)    │   │  (port 3000)    │                             │
│  └─────────────────┘   └─────────────────┘                             │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Services

| Service | Port | Purpose |
|---------|------|---------|
| **PowerDNS** | 53 | DNS server for idiomark.cloud zone |
| **Idiomark Orchestrator** | 3001 | API for claims and consent |
| **MinIO** | 9000 | S3-compatible storage |
| **Cloudflared** | 443 | Edge proxy (simulates Cloudflare) |
| **Prometheus** | 9090 | Metrics collection |
| **Grafana** | 3000 | Monitoring dashboard |

---

## Configuration

### Environment Variables (.env)

```bash
# DNS Configuration
DNS_DOMAIN=idiomark.cloud
DNS_NS1=ns1.idiomark.cloud
DNS_NS2=ns2.idiomark.cloud

# Orchestrator Configuration
ORCHESTRATOR_PORT=3001
ORCHESTRATOR_LOG_LEVEL=debug

# Storage Configuration
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
MINIO_BUCKET=idiomark-cloud

# Edge Configuration
EDGE_PORT=443
EDGE_UPSTREAM=http://orchestrator:3001

# Monitoring
PROMETHEUS_PORT=9090
GRAFANA_PORT=3000
GRAFANA_ADMIN_PASSWORD=admin
```

---

## Network Setup

### Option 1: Local DNS Testing

Configure your test machine to use the local DNS server:

```bash
# Edit resolv.conf
sudo nano /etc/resolv.conf

# Add or replace:
nameserver 127.0.0.1
```

### Option 2: External Machine Testing

From another machine, point to your test machine's DNS:

```bash
# On the client machine
sudo nano /etc/resolv.conf

# Add:
nameserver <test-machine-ip>
```

---

## Verification

### Test DNS Resolution

```bash
# Test DNS records
dig @localhost _idiomark._tcp.usr_abc123.idiomark.cloud TXT

# Expected output:
# ; <<>> DiG 9.18.1 <<>> @localhost _idiomark._tcp.usr_abc123.idiomark.cloud TXT
# ...
# _idiomark._tcp.usr_abc123.idiomark.cloud. 300 IN TXT "v=idiomark1;..."

# Test with nslookup
nslookup -type=TXT _idiomark._tcp.usr_abc123.idiomark.cloud localhost
```

### Test Orchestrator API

```bash
# Health check
curl http://localhost:3001/health

# Get claims
curl http://localhost:3001/claims/usr_abc123 \
  -H "X-Idiomark-Requester: claude.ai" \
  -H "X-Idiomark-Purpose: creative_writing_ai"

# Get consent policy
curl http://localhost:3001/consent/usr_abc123
```

### Test End-to-End Resolution

```bash
cd packages/dns-resolver
npx tsx examples/demo.ts
```

---

## Monitoring

### Grafana Dashboards

Access at: `http://localhost:3000`

| Dashboard | Metrics |
|-----------|---------|
| **DNS Queries** | QPS, response time, error rate |
| **Orchestrator** | Request rate, latency, consent decisions |
| **Storage** | Bucket size, API calls |
| **Edge** | Cache hit rate, latency by PoP |

Default credentials:
- Username: `admin`
- Password: `admin` (change on first login)

### Prometheus Queries

```promql
# DNS query rate
rate(dns_queries_total[5m])

# Orchestrator request latency
histogram_quantile(0.95, rate(orchestrator_request_duration_seconds_bucket[5m]))

# Consent allow rate
rate(consent_decisions{decision="allow"}[5m]) / rate(consent_decisions[5m])
```

---

## Troubleshooting

### DNS Not Resolving

```bash
# Check PowerDNS is running
docker compose ps pdns

# Check DNS logs
docker compose logs pdns

# Test DNS directly
dig @localhost -p 53 idiomark.cloud ANY
```

### Orchestrator Not Responding

```bash
# Check orchestrator logs
docker compose logs orchestrator

# Check health endpoint
curl http://localhost:3001/health

# Restart orchestrator
docker compose restart orchestrator
```

### Storage Issues

```bash
# Check MinIO is running
docker compose ps minio

# Check MinIO logs
docker compose logs minio

# Access MinIO console
open http://localhost:9001
# Username: minioadmin
# Password: minioadmin
```

---

## Security Notes

⚠️ **This is a TEST environment**

- Do NOT use production credentials
- Do NOT expose to public internet
- Change default passwords
- Use firewall rules to restrict access

```bash
# Firewall rules (ufw example)
sudo ufw allow 22    # SSH
sudo ufw allow 53    # DNS (if internal access needed)
sudo ufw allow 3001  # Orchestrator (if internal access needed)
sudo ufw enable
```

---

## Cleanup

```bash
# Stop all services
docker compose down

# Remove volumes (deletes all data)
docker compose down -v

# Remove everything including images
docker compose down -v --rmi all
```

---

## Next Steps

After test environment is verified:

1. **Add more test entities** — Create additional DNS records
2. **Load testing** — Use k6 or artillery for stress tests
3. **Integration testing** — Test with external clients
4. **Monitoring setup** — Configure alerts and notifications
5. **Production planning** — Document learnings for production deployment

---

## Support

- Logs: `docker compose logs -f <service>`
- Status: `docker compose ps`
- Restart: `docker compose restart <service>`
- Rebuild: `docker compose up -d --build`
