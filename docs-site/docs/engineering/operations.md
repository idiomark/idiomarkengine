# PCP Protocol - Operations Runbook

> **Last Updated**: 2026-02-11
> **Maintainer**: Operations Team
> **On-Call**: @pcp-on-call

## Table of Contents

1. [Overview](#overview)
2. [Alerting & Monitoring](#alerting--monitoring)
3. [Incident Response](#incident-response)
4. [Common Operations](#common-operations)
5. [Deployment](#deployment)
6. [Scaling Procedures](#scaling-procedures)
7. [Backup & Recovery](#backup--recovery)
8. [Security Incidents](#security-incidents)

---

## Overview

This runbook contains operational procedures for the PCP Protocol infrastructure. It is designed for on-call engineers responding to production incidents.

### Infrastructure Components

| Component | Purpose | Owner |
|------------|-----------|--------|
| **Web API** | Extraction and analysis endpoints | Backend Team |
| **Worker Pool** | Async job processing | Platform Team |
| **Cache Layer** | Redis caching | Data Team |
| **Database** | Metadata storage | Data Team |
| **CDN** | Static asset delivery | Infra Team |
| **Monitoring** | Metrics and alerting | SRE Team |

### Environments

| Environment | URL | Purpose |
|-------------|------|---------|
| **Production** | api.pcp.dev | Live traffic |
| **Staging** | staging-api.pcp.dev | Pre-production testing |
| **Development** | dev.pcp.dev | Feature development |

### Service Status

- **Status Page**: https://status.pcp.dev
- **Incident Dashboard**: https://grafana.pcp.dev/d/incidents
- **Error Budget**: https://grafana.pcp.dev/d/error-budget

---

## Alerting & Monitoring

### Alert Channels

| Channel | Purpose | Escalation |
|----------|---------|-------------|
| `#pcp-alerts-critical` | P0 incidents | Immediate (5 min) |
| `#pcp-alerts-high` | P1 incidents | 15 minutes |
| `#pcp-alerts-info` | P2+ incidents | 1 hour |
| `on-call@pcp.dev` | Email / SMS | Critical only |

### Alert Severity Levels

| Severity | Response Time | Example |
|----------|---------------|----------|
| **P0 - Critical** | 5 minutes | Complete service outage |
| **P1 - High** | 15 minutes | Significant degradation |
| **P2 - Medium** | 1 hour | Partial degradation |
| **P3 - Low** | Next business day | Minor issues |

### Key Metrics

#### SLO Indicators

| Metric | SLO | Alert Threshold |
|--------|------|----------------|
| **API Availability** | 99.9% | < 99.5% (P1) |
| **API Latency (p95)** | < 500ms | > 1000ms (P1) |
| **API Latency (p99)** | < 1000ms | > 2000ms (P2) |
| **Error Rate** | < 0.1% | > 0.5% (P1) |
| **Worker Queue Depth** | < 1000 | > 5000 (P2) |

#### Business Metrics

| Metric | Target | Alert Threshold |
|--------|---------|----------------|
| **Extraction Success Rate** | > 95% | < 90% (P2) |
| **Analysis Accuracy** | > 0.8 confidence | < 0.7 avg (P2) |
| **Adapter Health** | 100% | Any adapter unhealthy (P2) |

### Dashboards

1. **Main Dashboard**: https://grafana.pcp.dev/d/main
   - Request rate, latency, errors
   - Adapter health
   - Queue depth

2. **LLM Usage**: https://grafana.pcp.dev/d/llm
   - Token consumption
   - Cost tracking
   - Provider health

3. **Cache Performance**: https://grafana.pcp.dev/d/cache
   - Hit rate
   - Memory usage
   - Eviction rate

---

## Incident Response

### Incident Lifecycle

```
Detection → Triage → Response → Resolution → Post-Mortem
```

### Step 1: Detection and Acknowledgment

**When**: PagerDuty / Slack alert fires

**Actions**:
1. Acknowledge alert in Slack
2. Join incident channel: `#pcp-incident-{timestamp}`
3. Set severity level based on impact
4. Create incident ticket: https://pcp.dev/incidents/new

**Severity Assessment**:

| Criteria | Severity |
|----------|-----------|
| Complete service outage, all users affected | P0 |
| Major degradation, most users affected | P1 |
| Partial degradation, some users affected | P2 |
| Minor issue, workarounds available | P3 |

### Step 2: Triage

**Goal**: Understand scope and impact

**Checklist**:
- [ ] Verify alert is not false positive
- [ ] Determine affected users (all / subset)
- [ ] Check status page for recent changes
- [ ] Review error rate spike correlation
- [ ] Check recent deployments

**Commands**:

```bash
# Check recent deployments
pcp-ops deployments recent

# Check error logs
pcp-ops logs --since 1h --level error

# Check service health
pcp-ops health --all

# Compare with baseline
pcp-ops metrics compare --baseline 24h-ago
```

### Step 3: Response

**Goal**: Restore service or implement workaround

**Decision Tree**:

```
Is the issue recent (< 1 hour)?
├─ Yes: Can we rollback last deployment?
│   ├─ Yes: Rollback → Verify → Document
│   └─ No: Continue investigation
└─ No: Continue investigation

Is a specific component failing?
├─ Yes: Can we restart the component?
│   ├─ Yes: Restart → Monitor → Document
│   └─ No: Check component-specific runbook
└─ No: Check dependency health

Is the issue related to external dependencies?
├─ Yes: Check provider status pages
│   ├─ Provider outage: Wait / Enable fallback
│   └─ Provider degradation: Enable caching
└─ No: Deep dive investigation required
```

**Common Mitigations**:

```bash
# Rollback deployment
pcp-ops deployments rollback <version>

# Restart service
pcp-ops services restart --service api

# Enable maintenance mode
pcp-ops maintenance enable --reason "Investigating issues"

# Scale up workers
pcp-ops workers scale --replicas 10

# Clear cache (if cache corruption suspected)
pcp-ops cache flush --all
```

### Step 4: Resolution

**Goal**: Confirm service is restored

**Verification Checklist**:
- [ ] Primary metrics恢复正常
- [ ] Error rate below threshold
- [ ] No active alerts firing
- [ ] Sample requests succeed
- [ ] Internal smoke tests pass

**Commands**:

```bash
# Run smoke tests
pcp-ops test smoke

# Verify health endpoints
curl https://api.pcp.dev/health

# Check recent logs for errors
pcp-ops logs --since 5m --level error
```

### Step 5: Post-Incident

**Goal**: Learn and prevent recurrence

**Actions**:
1. Update incident ticket with timeline
2. Draft post-mortem document
3. Schedule post-mortem meeting (if P0/P1)
4. Create follow-up tasks
5. Update runbook if new procedure discovered

**Post-Mortem Template**:

```markdown
# Post-Mortem: {Incident Title}

**Date**: YYYY-MM-DD
**Severity**: P0 / P1 / P2 / P3
**Duration**: X hours
**Incident ID**: INC-{number}

## Summary

[2-3 sentence summary of what happened and impact]

## Timeline

| Time (UTC) | Event |
|-------------|--------|
| 14:23 | Alert fired |
| 14:25 | Incident declared |
| ... | ... |

## Root Cause

[What caused the incident? Use 5 Whys if needed]

## Resolution

[How was it fixed?]

## Impact

- **Users Affected**: {number or percentage}
- **Duration**: {time}
- **Error Budget Consumed**: {percentage}

## Follow-up Actions

| Action | Owner | Due Date |
|--------|--------|----------|
| ... | ... | ... |
```

---

## Common Operations

### Health Checks

#### Check All Services

```bash
pcp-ops health check --all

# Output example:
# ✓ API: healthy (latency: 45ms)
# ✓ Workers: healthy (12/12 replicas)
# ✓ Cache: healthy (hit rate: 87%)
# ✓ Database: healthy (connections: 45/100)
# ⚠ GitHub Adapter: rate limited (resets in 5m)
```

#### Check Specific Service

```bash
pcp-ops health check --service api
pcp-ops health check --service workers
pcp-ops health check --adapter github
```

### Log Access

#### Recent Logs

```bash
# Last 100 lines
pcp-ops logs tail

# Filter by level
pcp-ops logs tail --level error

# Filter by service
pcp-ops logs tail --service api

# Since specific time
pcp-ops logs tail --since 1h
```

#### Log Search

```bash
# Search for errors
pcp-ops logs search "ERROR"

# Search with context
pcp-ops logs search "timeout" --context 5

# Search time range
pcp-ops logs search "failed" --from "2025-02-11T10:00:00Z" --to "2025-02-11T12:00:00Z"
```

### Metrics Access

#### Current Metrics

```bash
# API metrics
pcp-ops metrics api

# Output:
# Requests/sec: 145
# p50 Latency: 45ms
# p95 Latency: 234ms
# p99 Latency: 567ms
# Error Rate: 0.05%

# Worker metrics
pcp-ops metrics workers

# Output:
# Queue Depth: 234
# Processing Rate: 45/sec
# Avg Job Duration: 12.3s
```

#### Historical Metrics

```bash
# Compare with baseline
pcp-ops metrics compare --baseline yesterday

# Custom time range
pcp-ops metrics query "rate(requests[5m])" --from 1h ago

# Top errors
pcp-ops metrics errors --top 10
```

### Cache Operations

#### View Cache Stats

```bash
pcp-ops cache stats

# Output:
# Memory: 1.2GB / 4GB (30%)
# Hit Rate: 87.3%
# Keys: 1,234,567
# Evictions: 456
```

#### Flush Cache

```bash
# Flush all cache
pcp-ops cache flush --all

# Flush specific pattern
pcp-ops cache flush --pattern "github:*"

# Flush expired only
pcp-ops cache flush --expired
```

#### Warm Cache

```bash
# Pre-load common queries
pcp-ops cache warm --sources github,twitter --samples 100
```

### Adapter Operations

#### Check Adapter Health

```bash
pcp-ops adapters health

# Output:
# github: ✓ healthy (rate limit: 4873/5000)
# twitter: ✓ healthy (rate limit: 87/100)
# reddit: ⚠ degraded (high latency: 2.3s)
```

#### Test Adapter

```bash
pcp-ops adapters test github --auth token=xxx

# Output:
# ✓ Authentication: passed
# ✓ Fetch content: passed (234 items)
# ✓ Normalize: passed
# Performance: OK (avg: 234ms)
```

#### Disable/Enable Adapter

```bash
# Disable adapter globally
pcp-ops adapters disable github --reason "Rate limit issues"

# Enable adapter
pcp-ops adapters enable github

# View disabled adapters
pcp-ops adapters list --disabled
```

---

## Deployment

### Deployment Process

#### Pre-Deployment Checklist

- [ ] All tests passing in CI
- [ ] Code reviewed and approved
- [ ] Changelog updated
- [ ] No active P0/P1 incidents
- [ ] Staging deployment verified
- [ ] Rollback plan documented

#### Deployment Commands

```bash
# Deploy to staging
pcp-ops deploy --env staging --version 1.2.3

# Verify staging
pcp-ops test smoke --env staging

# Deploy to production
pcp-ops deploy --env production --version 1.2.3

# Monitor deployment
pcp-ops deployments status --env production
```

#### Deployment Verification

```bash
# Check version
curl https://api.pcp.dev/version

# Run smoke tests
pcp-ops test smoke --env production

# Check error rate
pcp-ops metrics errors --since 5m

# Rollback if issues
pcp-ops deployments rollback --env production
```

### Deployment Strategies

#### Rolling Deployment (Default)

```bash
pcp-ops deploy --strategy rolling --replicas 10
```

**Process**: Replace 2 replicas at a time, verify health, continue.

**Duration**: ~5 minutes for 10 replicas

**Rollback**: 2 minutes

#### Blue-Green Deployment

```bash
pcp-ops deploy --strategy blue-green
```

**Process**: Deploy to new infrastructure, verify, switch traffic.

**Duration**: ~10 minutes

**Rollback**: Instant (traffic switch)

#### Canary Deployment

```bash
pcp-ops deploy --strategy canary --percentage 10
```

**Process**: Deploy to 10% of traffic, monitor, gradually increase.

**Duration**: ~30 minutes (with monitoring)

**Rollback**: Instant (percentage adjustment)

---

## Scaling Procedures

### Horizontal Scaling

#### Scale API Servers

```bash
# Scale to specific replica count
pcp-ops scale api --replicas 20

# Auto-scale based on CPU
pcp-ops scale api --auto --min 5 --max 50 --target-cpu 70
```

#### Scale Workers

```bash
# Scale worker pool
pcp-ops scale workers --replicas 50

# Scale based on queue depth
pcp-ops scale workers --auto --queue-threshold 1000
```

### Vertical Scaling

```bash
# Upgrade instance type
pcp-ops instances upgrade --service api --type m5.2xlarge

# Apply changes
pcp-ops instances apply --rolling
```

### Database Scaling

#### Read Replicas

```bash
# Add read replica
pcp-ops database add-replica --region us-west-2

# Promote replica to primary
pcp-ops database promote --replica replica-2
```

#### Connection Pooling

```bash
# Update connection limits
pcp-ops database config --max-connections 500 --pool-size 100
```

### Cache Scaling

```bash
# Scale Redis cluster
pcp-ops cache scale --cluster-mode replication --shards 8

# Add Redis node
pcp-ops cache add-node --region eu-west-1
```

---

## Backup & Recovery

### Backup Schedule

| Data Type | Frequency | Retention |
|------------|------------|------------|
| **Database** | Hourly | 30 days |
| **Cache** | Daily | 7 days |
| **Logs** | Continuous | 90 days |
| **PCP Files** | On-demand | Forever (user-owned) |

### Backup Operations

#### Create Backup

```bash
# Database backup
pcp-ops backup database --name "pre-deploy-$(date +%Y%m%d)"

# Cache backup
pcp-ops backup cache

# Configuration backup
pcp-ops backup config --include-secrets
```

#### List Backups

```bash
pcp-ops backup list

# Output:
# ID: backup-20250211-001 | Type: database | Size: 2.3GB | Date: 2025-02-11 10:00:00
# ID: backup-20250211-002 | Type: cache | Size: 1.1GB | Date: 2025-02-11 11:00:00
```

### Recovery Procedures

#### Database Recovery

```bash
# List available backups
pcp-ops backup list --type database

# Restore specific backup
pcp-ops backup restore backup-20250211-001 --env staging

# Point-in-time recovery
pcp-ops backup restore --to "2025-02-11T10:30:00Z"
```

#### Cache Recovery

```bash
# Cache is ephemeral - flush and rebuild
pcp-ops cache flush --all

# Warm cache from common queries
pcp-ops cache warm --sources github,twitter --samples 1000
```

#### Disaster Recovery

**Scenario**: Complete region failure

```bash
# Activate DR region
pcp-ops dr activate --region eu-west-1

# Verify DR environment
pcp-ops health check --region eu-west-1

# Switch DNS
pcp-ops dns switch --region eu-west-1

# Monitor
pcp-ops metrics watch --region eu-west-1
```

---

## Security Incidents

### Incident Classification

| Type | Response Time | Escalation |
|------|---------------|-------------|
| **Data Breach** | Immediate | C-Suite, Legal |
| **Unauthorized Access** | 15 minutes | Security Team Lead |
| **DDoS Attack** | 5 minutes | CTO, Infra Lead |
| **Vulnerability Disclosure** | 24 hours | Security Team |

### Security Response Procedures

#### Active Attack

```bash
# Enable incident mode
pcp-ops security incident-mode enable --reason "Active attack detected"

# Block malicious IPs
pcp-ops firewall block --ip 192.168.1.100 --reason "Attack source"

# Enable rate limiting
pcp-ops security rate-limit --threshold 10/minute

# Enable CAPTCHA
pcp-ops security captcha enable

# Scale for DDoS resilience
pcp-ops scale api --replicas 100
```

#### Data Breach Response

1. **Containment** (0-30 minutes)
   - Identify affected systems
   - Isate affected systems
   - Preserve evidence

2. **Investigation** (30 min - 24 hours)
   - Determine breach scope
   - Identify affected data
   - Assess impact

3. **Notification** (24-72 hours)
   - Legal review
   - User notification
   - Regulatory filing (if required)

4. **Remediation** (1-7 days)
   - Patch vulnerabilities
   - Enhance monitoring
   - Update policies

### Security Audits

```bash
# Run security scan
pcp-ops security scan --type vulnerability

# Check for secrets in code
pcp-ops security scan --type secrets

# Compliance check
pcp-ops security compliance --standard SOC2
```

---

## Runbook Maintenance

### Update Procedures

When to update this runbook:
- After any major incident
- When new procedures are added
- When architecture changes
- Quarterly review

### Update Process:

1. Create branch: `runbook/update-{date}`
2. Edit relevant sections
3. Submit PR with `runbook` label
4. Review and approve
5. Merge and deploy

---

## Emergency Contacts

| Role | Name | Contact |
|-------|-------|----------|
| **On-Call Engineer** | [Name] | +1 (555) XXX-XXXX |
| **Engineering Lead** | [Name] | +1 (555) XXX-XXXX |
| **CTO** | [Name] | +1 (555) XXX-XXXX |
| **Legal** | legal@pcp.dev | legal@pcp.dev |

### External Contacts

| Service | Contact |
|---------|----------|
| **Cloud Provider** | AWS Support: 1-800-XXX-XXXX |
| **CDN Provider** | Cloudflare: support@cloudflare.com |
| **LLM Provider - Anthropic** | support@anthropic.com |
| **LLM Provider - OpenAI** | support@openai.com |

---

**For questions about this runbook, contact:** ops@pcp.dev
