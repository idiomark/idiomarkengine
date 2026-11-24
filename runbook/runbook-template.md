# Runbook Template

> Use this template to create new operational runbooks. Copy this file and fill in the sections.

---

# [RUNBOOK TITLE]

> **Last Updated:** [YYYY-MM-DD]
> **Owner:** [@username or Team]
> **Review Frequency:** [Monthly/Quarterly/Annually]
> **Related Runbooks:** [Links to related runbooks]

---

## Quick Reference

| Key Info | Value |
|----------|-------|
| Service | [Service name] |
| Impact if Down | [User/business impact] |
| Dependencies | [Upstream/downstream services] |
| On-Call | [Link to PagerDuty/schedule] |
| Dashboards | [Link to relevant dashboards] |

### Emergency Contacts

| Role | Name | Contact |
|------|------|---------|
| Primary Owner | [Name] | [Slack/Phone] |
| Secondary | [Name] | [Slack/Phone] |
| Escalation | [Name] | [Slack/Phone] |

---

## Overview

### Purpose

[2-3 sentences describing what this runbook covers and when to use it]

### Scope

- **In Scope:** [What this runbook covers]
- **Out of Scope:** [What this runbook does NOT cover - link to other runbooks]

### Architecture Diagram

```
[ASCII diagram or link to architecture diagram]

Example:
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   API GW    │────▶│   Lambda    │
└─────────────┘     └─────────────┘     └─────────────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │  PostgreSQL │
                                        └─────────────┘
```

### Key Components

| Component | Description | Location/ARN |
|-----------|-------------|--------------|
| [Component 1] | [Brief description] | [AWS ARN or URL] |
| [Component 2] | [Brief description] | [AWS ARN or URL] |

---

## Prerequisites

### Access Requirements

- [ ] AWS Console access to [account/region]
- [ ] Database read/write access
- [ ] SSH access to [servers]
- [ ] VPN connectivity
- [ ] Admin access to [service]

### Tools Required

```bash
# Verify you have required tools installed
aws --version          # AWS CLI v2+
psql --version         # PostgreSQL client
node --version         # Node.js v18+
jq --version           # JSON processor

# Install missing tools
# brew install awscli postgresql node jq
```

### Environment Variables

```bash
# Set up environment (copy to your shell)
export AWS_PROFILE=idiomark-prod
export AWS_REGION=us-east-1
export DATABASE_URL=[FROM SECRETS MANAGER]
export LOG_LEVEL=debug

# Verify connection
aws sts get-caller-identity
psql $DATABASE_URL -c "SELECT 1;"
```

---

## Common Operations

### Operation 1: [Operation Name]

**Purpose:** [Why you would do this]

**When to Use:** [Trigger conditions]

**Steps:**

```bash
# Step 1: [Description]
[command]

# Step 2: [Description]
[command]

# Step 3: [Description]
[command]
```

**Expected Output:**
```
[Example of successful output]
```

**Troubleshooting:**

| Error | Cause | Solution |
|-------|-------|----------|
| [Error message] | [Cause] | [Solution] |
| [Error message] | [Cause] | [Solution] |

---

### Operation 2: [Operation Name]

**Purpose:** [Why you would do this]

**When to Use:** [Trigger conditions]

**Steps:**

1. [Step 1 description]
   ```bash
   [command if applicable]
   ```

2. [Step 2 description]
   - Sub-step a
   - Sub-step b

3. [Step 3 description]

---

## Troubleshooting

### Symptom 1: [Problem Description]

**Symptoms:**
- [Observable behavior 1]
- [Observable behavior 2]

**Diagnosis:**

```bash
# Check [component] status
[diagnostic command]

# Check logs for errors
aws logs tail /aws/lambda/[function] --since 10m | grep -i error

# Check metrics
aws cloudwatch get-metric-statistics \
  --namespace [NAMESPACE] \
  --metric-name [METRIC] \
  --period 300 \
  --statistics Average \
  --start-time $(date -u -d '1 hour ago' +%Y-%m-%dT%H:%M:%SZ) \
  --end-time $(date -u +%Y-%m-%dT%H:%M:%SZ)
```

**Root Causes & Solutions:**

| Likely Cause | How to Verify | Solution |
|--------------|---------------|----------|
| [Cause 1] | [Verification step] | [Fix steps] |
| [Cause 2] | [Verification step] | [Fix steps] |

---

### Symptom 2: [Problem Description]

[Same structure as Symptom 1]

---

## Rollback Procedures

### When to Rollback

- [Trigger condition 1]
- [Trigger condition 2]
- [Error rate exceeds X%]
- [Customer reports severe issues]

### Rollback Steps

```bash
# Step 1: Verify current state
[command to check current deployment]

# Step 2: Execute rollback
[rollback command]

# Step 3: Verify rollback
[verification command]

# Step 4: Monitor
[monitoring command]
```

### Rollback Verification

```bash
# Verify service is healthy
curl -s https://api.idiomarkprotocol.com/health | jq

# Check error rates
[command]

# Monitor for [specific issue]
[command]
```

---

## Verification & Health Checks

### Automated Health Checks

```bash
# Quick health check script
#!/bin/bash
echo "Checking service health..."

# API Health
curl -sf https://api.idiomarkprotocol.com/health || echo "API UNHEALTHY"

# Database Connectivity
psql $DATABASE_URL -c "SELECT 1;" || echo "DATABASE UNREACHABLE"

# Redis/Cache
redis-cli ping || echo "REDIS UNREACHABLE"

# Recent Errors
ERROR_COUNT=$(aws logs tail /aws/lambda/idiomark-api --since 5m 2>/dev/null | grep -i error | wc -l)
if [ $ERROR_COUNT -gt 10 ]; then
  echo "HIGH ERROR COUNT: $ERROR_COUNT"
fi

echo "Health check complete."
```

### Manual Verification Checklist

- [ ] API responds to health check
- [ ] Database queries return expected results
- [ ] No elevated error rates in logs
- [ ] Response times within SLA
- [ ] No alerts firing
- [ ] Recent deployments successful

---

## Monitoring & Alerts

### Key Metrics

| Metric | Warning Threshold | Critical Threshold | Dashboard Link |
|--------|-------------------|-------------------|----------------|
| Error Rate | >1% | >5% | [Link] |
| Latency (p99) | >2s | >5s | [Link] |
| CPU Utilization | >70% | >90% | [Link] |
| Memory | >80% | >95% | [Link] |
| DB Connections | >70% | >90% | [Link] |

### Alert Response

| Alert | Severity | Response |
|-------|----------|----------|
| [Alert name] | P1 | [Action] |
| [Alert name] | P2 | [Action] |
| [Alert name] | P3 | [Action] |

### Dashboards

- **Primary Dashboard:** [Link]
- **Database Dashboard:** [Link]
- **Error Tracking:** [Link]
- **Cost Dashboard:** [Link]

---

## Maintenance Windows

### Scheduled Maintenance

**Frequency:** [Daily/Weekly/Monthly]

**Duration:** [Expected duration]

**Impact:** [User impact description]

**Procedure:**

1. [Pre-maintenance step]
2. [Maintenance step]
3. [Post-maintenance verification]

### Emergency Maintenance

**Authorization Required:** [Who can authorize]

**Communication:**
1. Post to #incidents
2. Update status page
3. Notify [stakeholders]

**Procedure:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

---

## Dependencies

### Upstream Dependencies

| Service | Provider | Impact if Down | Status Page |
|---------|----------|----------------|-------------|
| AWS | Amazon | Complete outage | status.aws.amazon.com |
| Vercel | Vercel | Web UI down | www.vercel-status.com |
| Twitter API | Twitter | OAuth/extraction fails | api.twitterstat.us |

### Downstream Dependencies

| Service | Consumer | Impact if We're Down |
|---------|----------|---------------------|
| [Service] | [Consumer] | [Impact] |

### Dependency Health Checks

```bash
# Check upstream services
curl -sf https://status.aws.amazon.com/ || echo "AWS status unreachable"

# Check critical APIs
curl -sf https://api.twitter.com/1.1/account/verify_credentials.json || echo "Twitter API issue"
```

---

## Runbook Metadata

### Change History

| Date | Author | Changes |
|------|--------|---------|
| [YYYY-MM-DD] | [Name] | Initial version |

### Related Documentation

- [Link to architecture docs]
- [Link to API documentation]
- [Link to on-call guide]
- [Link to post-mortems]

### Feedback

Found an issue with this runbook? Contact [@username] or create a PR to [repo].

---

## Appendix

### Useful Commands

```bash
# [Category of commands]
[command 1]
[command 2]
[command 3]
```

### Configuration Files

| File | Location | Purpose |
|------|----------|---------|
| [File name] | [Path] | [Description] |

### Environment-Specific Notes

**Production:**
- [Production-specific notes]

**Staging:**
- [Staging-specific notes]

**Development:**
- [Development-specific notes]

---

*Template Version: 1.0*
*Last Template Update: 2026-02-19*
