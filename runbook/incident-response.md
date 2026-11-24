# Idiomark Incident Response Runbook

> **Last Updated:** 2026-02-19
> **Owner:** [TEAM-LEAD-PLACEHOLDER]
> **Review Frequency:** Quarterly

---

## Quick Reference

| Severity | Response Time | Resolution Target | Escalation |
|----------|---------------|-------------------|------------|
| P1 - Critical | 15 minutes | 4 hours | Immediate |
| P2 - High | 1 hour | 24 hours | Within 2 hours |
| P3 - Medium | 4 hours | 72 hours | Next business day |
| P4 - Low | 24 hours | 1 week | As needed |

### Emergency Contacts

| Role | Name | Phone | Slack |
|------|------|-------|-------|
| Incident Commander | [NAME] | [PHONE] | @incident-commander |
| On-Call Engineer | [NAME] | [PHONE] | @oncall |
| Security Lead | [NAME] | [PHONE] | @security-lead |
| Engineering Manager | [NAME] | [PHONE] | @eng-manager |
| Legal/Compliance | [NAME] | [PHONE] | @legal |
| Communications | [NAME] | [PHONE] | @comms |

### Critical Channels

- **Incident Slack:** `#incidents`
- **War Room:** `#war-room` (created during P1)
- **Status Page:** `https://status.idiomarkprotocol.com`
- **PagerDuty:** [PAGERDUTY-LINK-PLACEHOLDER]

---

## Severity Classifications

### P1 - Critical (Sev1)

**Definition:** Complete service outage or severe security breach affecting all users.

**Examples:**
- API completely down (all requests failing)
- Database unreachable or corrupted
- OAuth token leak or exposure
- Crypto key compromise (AWS KMS/Azure KV)
- PII/personality profile data breach
- Ransomware or active attack

**Response:**
1. Page on-call immediately
2. Create war room Slack channel
3. Notify incident commander within 5 minutes
4. Begin incident log
5. Assess if security incident (if yes, see `security-incident.md`)

### P2 - High (Sev2)

**Definition:** Significant degradation affecting substantial portion of users or single critical feature.

**Examples:**
- API latency >5s for >10% of requests
- Single OAuth provider down (Twitter, Reddit, etc.)
- Personality extraction jobs failing
- Database replica lag >5 minutes
- Elevated error rates (>5% failures)
- Single availability zone outage

**Response:**
1. Page on-call within 15 minutes
2. Post to `#incidents` channel
3. Begin investigation within 1 hour
4. Update status page if user-facing

### P3 - Medium (Sev3)

**Definition:** Limited impact affecting small subset of users or non-critical features.

**Examples:**
- Single user data extraction failure
- Web UI bugs not blocking core flow
- Delayed background job processing
- Monitoring/alerting false positives
- Performance degradation <2x normal

**Response:**
1. Create ticket/JIRA issue
2. Investigate during business hours
3. Update user if they reported the issue

### P4 - Low (Sev4)

**Definition:** Minor issues with workarounds or cosmetic problems.

**Examples:**
- Typos in UI
- Documentation errors
- Non-critical logging issues
- Feature requests disguised as bugs

**Response:**
1. Add to backlog
2. Address in next sprint or as capacity allows

---

## Incident Response Workflow

### Phase 1: Detection & Triage (0-15 min)

```bash
# 1. Acknowledge the alert
# PagerDuty: Click "Acknowledge" or reply "ACK" to SMS

# 2. Create incident channel
# Slack: /incident create [brief-description]
# Or manually: Create #inc-YYYY-MM-DD-brief-description

# 3. Assign incident commander
# The first responder is IC until relieved

# 4. Post initial assessment to #incidents
```

**Initial Assessment Template:**
```
INCIDENT DETECTED: [Brief description]
Time: [YYYY-MM-DD HH:MM UTC]
Severity: [P1/P2/P3]
Impact: [User-facing / Internal only]
Services Affected: [API / Web / OAuth / Database]
Current Status: [Investigating / Identified / Mitigating]
IC: [@username]
```

### Phase 2: Investigation (15-60 min)

```bash
# Check service health
curl -s https://api.idiomarkprotocol.com/health | jq

# Check AWS resources
aws ec2 describe-instances --query 'Reservations[*].Instances[*].[InstanceId,State.Name]'
aws rds describe-db-instances --query 'DBInstances[*].[DBInstanceIdentifier,DBInstanceStatus]'
aws lambda list-functions --query 'Functions[*].FunctionName'

# Check recent deployments
aws codedeploy list-deployments --application-name idiomark-api

# Check CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Errors \
  --dimensions Name=FunctionName,Value=idiomark-extract \
  --start-time $(date -u -d '1 hour ago' +%Y-%m-%dT%H:%M:%SZ) \
  --end-time $(date -u +%Y-%m-%dT%H:%M:%SZ) \
  --period 300 \
  --statistics Sum

# Check PostgreSQL connection
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Check Redis status
redis-cli ping
redis-cli info stats | grep instantaneous_ops_per_sec

# Check OAuth token status (if OAuth issues)
# Verify token encryption keys are accessible
aws kms describe-key --key-id alias/idiomark-oauth-tokens
```

### Phase 3: Mitigation (Varies)

**Quick Fixes by Common Issues:**

#### API Down
```bash
# Restart ECS service
aws ecs update-service --cluster idiomark-prod --service idiomark-api --force-new-deployment

# Or if Lambda
aws lambda update-function-code --function-name idiomark-api --s3-bucket idiomark-deployments --s3-key latest/api.zip
```

#### Database Issues
```bash
# Check connection count
psql $DATABASE_URL -c "SELECT count(*), state FROM pg_stat_activity GROUP BY state;"

# Kill long-running queries if needed
psql $DATABASE_URL -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'active' AND query_start < NOW() - INTERVAL '5 minutes';"

# Failover to replica (LAST RESORT)
aws rds failover-db-cluster --db-cluster-identifier idiomark-prod-cluster
```

#### OAuth Provider Down
```bash
# Disable affected provider in feature flags
# This prevents users from hitting a broken flow
aws ssm put-parameter --name "/idiomark/feature/twitter-extract" --value "false" --type String --overwrite

# Update status page
# Use statuspage.io API or manual update
```

### Phase 4: Resolution & Recovery

1. **Verify fix is working**
   ```bash
   # Run health checks
   curl -s https://api.idiomarkprotocol.com/health
   curl -s https://api.idiomarkprotocol.com/v1/status

   # Check error rates returning to normal
   aws logs tail /aws/lambda/idiomark-api --since 5m | grep -i error | wc -l
   ```

2. **Update status page** (if user-facing)

3. **Notify stakeholders**

4. **Document timeline** (see template below)

5. **Schedule post-mortem** (required for P1/P2)

---

## Escalation Paths

### Engineering Escalation

```
On-Call Engineer (15 min)
    |
    v
Team Lead (30 min, if no response)
    |
    v
Engineering Manager (1 hour)
    |
    v
VP Engineering / CTO
```

### Security Escalation

```
On-Call Engineer
    |
    v (if security-related)
Security Lead (IMMEDIATE)
    |
    v
Legal/Compliance (within 1 hour if data breach)
    |
    v
CEO (if breach requires public notification)
```

### Vendor Escalation

| Vendor | Support Tier | Phone | Portal |
|--------|-------------|-------|--------|
| AWS | Business Support | 1-800-XXX-XXXX | [AWS Support](https://console.aws.amazon.com/support) |
| Azure | Standard | 1-800-XXX-XXXX | [Azure Support](https://portal.azure.com/#blade/Microsoft_Azure_Support/HelpAndSupportBlade) |
| Vercel | Pro | N/A | [Vercel Support](https://vercel.com/support) |
| Supabase | Pro | N/A | [Supabase Support](https://supabase.com/support) |

---

## Communication Templates

### Internal: Incident Declared

```
Subject: [INCIDENT] [P1/P2/P3] - [Brief Description]

INCIDENT DECLARED
Time: [YYYY-MM-DD HH:MM UTC]
Severity: [P1/P2/P3]
IC: [@username]

Summary:
[2-3 sentence description of the issue]

Impact:
- [User impact]
- [Business impact]

Current Actions:
- [ ] [Action 1]
- [ ] [Action 2]

Next Update: [Time]
War Room: #inc-[date]-[description]
```

### Internal: Incident Resolved

```
Subject: [RESOLVED] [P1/P2/P3] - [Brief Description]

INCIDENT RESOLVED
Duration: [X hours Y minutes]
IC: [@username]

Root Cause:
[2-3 sentence description]

Resolution:
[What was done to fix it]

Impact:
- [Users affected]
- [Duration of impact]

Post-Mortem: Scheduled for [Date/Time]
Action Items:
- [ ] [Action 1] - Owner: [@username]
- [ ] [Action 2] - Owner: [@username]
```

### Customer: Service Disruption

```
Subject: Idiomark - Service Disruption

We are currently experiencing a service disruption affecting [feature/service].

Impact: Users may experience [specific impact]
Start Time: [YYYY-MM-DD HH:MM UTC]
Status: [Investigating / Identified / Mitigating]

We will provide updates every [30 minutes / 1 hour] until resolved.

Current Workaround: [If applicable]

We apologize for any inconvenience. Check status.idiomarkprotocol.com for real-time updates.

— Idiomark Team
```

### Customer: Service Restored

```
Subject: [RESOLVED] Idiomark - Service Disruption

The service disruption has been resolved.

Issue: [Brief description]
Duration: [X hours Y minutes]
Resolution: [Brief fix description]

All services are operating normally. No action is required on your part.

If you continue to experience issues, please contact support@idiomarkprotocol.com.

We apologize for the inconvenience and thank you for your patience.

— Idiomark Team
```

### Public: Status Page Update

```
Investigating: We are investigating reports of [issue].
[YYYY-MM-DD HH:MM UTC]

Identified: The issue has been identified as [cause]. We are implementing a fix.
[YYYY-MM-DD HH:MM UTC]

Monitoring: A fix has been implemented and we are monitoring the results.
[YYYY-MM-DD HH:MM UTC]

Resolved: This incident has been resolved.
[YYYY-MM-DD HH:MM UTC]
```

---

## Incident Timeline Template

Copy this into your incident channel or document:

```markdown
# Incident Timeline: [INCIDENT-NAME]

**Date:** [YYYY-MM-DD]
**Severity:** [P1/P2/P3]
**IC:** [@username]

## Timeline

| Time (UTC) | Event | Action | Owner |
|------------|-------|--------|-------|
| HH:MM | Alert triggered | [Description] | System |
| HH:MM | Incident declared | [First responder name] | @username |
| HH:MM | War room created | #inc-[name] | @username |
| HH:MM | [Event] | [Action taken] | @username |
| HH:MM | [Event] | [Action taken] | @username |
| HH:MM | Root cause identified | [Description] | @username |
| HH:MM | Fix deployed | [Description] | @username |
| HH:MM | Monitoring | [Description] | @username |
| HH:MM | Incident resolved | [Description] | @username |

## Metrics

- **Time to Detect (TTD):** [X minutes]
- **Time to Acknowledge (TTA):** [X minutes]
- **Time to Mitigate (TTM):** [X hours/minutes]
- **Time to Resolve (TTR):** [X hours/minutes]
- **Total Duration:** [X hours/minutes]

## Impact

- **Users Affected:** [Number or percentage]
- **Requests Failed:** [Number]
- **Data Impact:** [Any data loss/corruption]

## Next Steps

1. Post-mortem scheduled: [Date/Time]
2. [Action item]
3. [Action item]
```

---

## Post-Mortem Requirements

### Required for All P1 and P2 Incidents

**Timeline:** Post-mortem must be scheduled within 48 hours and completed within 5 business days.

### Post-Mortem Template

```markdown
# Post-Mortem: [Incident Name]

**Date:** [YYYY-MM-DD]
**Severity:** [P1/P2]
**Authors:** [@user1, @user2]
**Status:** [Draft / In Review / Complete]

## Summary

[2-3 paragraph overview of what happened]

## Impact

- **Duration:** [X hours Y minutes]
- **Users Affected:** [Number/percentage]
- **Customer Impact:** [Description]
- **Revenue Impact:** [If applicable]

## Root Cause

[Detailed explanation of the root cause]

## Trigger

[What caused the incident to occur at this specific time]

## Detection

[How the incident was detected - alert, customer report, etc.]

## Timeline

[Use timeline from incident]

## Resolution

[How the incident was resolved]

## What Went Well

- [Thing 1]
- [Thing 2]

## What Could Be Improved

- [Area 1]
- [Area 2]

## Action Items

| Action | Owner | Due Date | Status |
|--------|-------|----------|--------|
| [Action 1] | @username | YYYY-MM-DD | Open |
| [Action 2] | @username | YYYY-MM-DD | Open |

## Lessons Learned

[Key takeaways for the team]

## Appendix

- [Links to logs, dashboards, screenshots]
- [Links to related incidents]
- [Any other relevant documentation]
```

---

## On-Call Procedures

### Pre-Shift Checklist

- [ ] Review outstanding alerts
- [ ] Check status page for any ongoing issues
- [ ] Verify access to all systems (AWS, Azure, PagerDuty, Slack)
- [ ] Confirm escalation contacts are available

### During Shift

- Acknowledge all alerts within SLA
- Update incident channels regularly
- Hand off un-resolved issues at shift end
- Document all actions taken

### Handoff Template

```
ON-CALL HANDOFF
Date: [YYYY-MM-DD]
Outgoing: @username
Incoming: @username

Ongoing Issues:
- [Issue 1]: [Status]
- [Issue 2]: [Status]

Things to Watch:
- [Item 1]
- [Item 2]

Recent Deployments:
- [Deploy 1]
- [Deploy 2]
```

---

## Tools & Dashboards

### Monitoring

- **CloudWatch Dashboard:** [LINK-PLACEHOLDER]
- **Grafana:** [LINK-PLACEHOLDER]
- **Sentry:** [LINK-PLACEHOLDER]
- **Vercel Analytics:** [LINK-PLACEHOLDER]

### Logs

- **CloudWatch Logs:** `/aws/lambda/idiomark-*`, `/aws/rds/idiomark-*`
- **Vercel Logs:** [LINK-PLACEHOLDER]
- **Application Logs:** `s3://idiomark-logs-prod/`

### Status Page

- **Management:** https://manage.statuspage.io
- **Public:** https://status.idiomarkprotocol.com

### Runbooks

- [Security Incident Runbook](./security-incident.md)
- [Runbook Template](./runbook-template.md)

---

## Appendix: Quick Commands Reference

```bash
# Check all service health
curl -s https://api.idiomarkprotocol.com/health | jq

# View recent Lambda errors
aws logs tail /aws/lambda/idiomark-api --since 10m | grep -i error

# Check database connections
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Get current deployments
aws ecs describe-services --cluster idiomark-prod --services idiomark-api

# Rollback last deployment
aws ecs update-service --cluster idiomark-prod --service idiomark-api --task-definition idiomark-api:PREVIOUS

# Check KMS key status
aws kms describe-key --key-id alias/idiomark-oauth-tokens

# Force SSL certificate check
openssl s_client -connect api.idiomarkprotocol.com:443 -servername api.idiomarkprotocol.com

# Quick load test
hey -n 100 -c 10 https://api.idiomarkprotocol.com/health
```

---

*This runbook is a living document. Update it as processes evolve and after each incident post-mortem.*
