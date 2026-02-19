# PCP Protocol - Cloud Provider Decision Matrix

**Document Version:** 1.0
**Date:** 2026-02-19
**Status:** Decision Required
**Timeline:** 30 days to production launch

---

## Executive Summary

This document analyzes three cloud deployment strategies for the PCP Protocol:

1. **AWS-Only** - Single vendor approach
2. **Vercel + AWS Hybrid** - Best-of-breed for Next.js + crypto
3. **Azure-Only** - Enterprise-focused alternative

**Recommendation: Vercel + AWS Hybrid**

For a 30-day timeline with existing AWS KMS and Azure Key Vault implementations, the hybrid approach offers the fastest time-to-market while leveraging existing code investments.

---

## Current State Analysis

### Existing Infrastructure Code

| Component | Implementation Status | Location |
|-----------|----------------------|----------|
| AWS KMS Provider | Complete | `packages/core/src/crypto/key-provider/providers/aws-kms.ts` |
| Azure Key Vault Provider | Complete | `packages/core/src/crypto/key-provider/providers/azure-kv.ts` |
| SoftHSM2 Provider | Complete | `packages/core/src/crypto/key-provider/providers/softhsm.ts` |
| Software Provider | Complete | `packages/core/src/crypto/key-provider/software-provider.ts` |

### Application Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Web Frontend | Next.js 16.1.6 | React 19, Tailwind, Framer Motion |
| Backend API | Fastify 4.26 | Node.js, TypeScript |
| Database | PostgreSQL | Currently using Neon (serverless) |
| Cache | Redis (optional) | ioredis, in-memory fallback |
| Auth | JWT + OAuth | next-auth 5.0 beta |

### Key Dependencies

```
# Crypto (already implemented)
@aws-sdk/client-kms         # AWS KMS
@azure/keyvault-keys        # Azure Key Vault
@azure/identity             # Azure auth
pkcs11js                    # SoftHSM2

# API
fastify, @fastify/postgres, @fastify/redis, @fastify/jwt
jose (JWT operations)
pg (PostgreSQL)
ioredis (Redis)

# Web
next, react, tailwindcss, framer-motion
```

---

## Option 1: AWS-Only

### Architecture Overview

```
                                    ┌─────────────────────────────────────────┐
                                    │           AWS Cloud                      │
                                    │                                          │
    Users ──── Route 53 ───────────►│    ┌─────────────────────────────────┐   │
                                    │    │  CloudFront (CDN + WAF)         │   │
                                    │    └──────────────┬──────────────────┘   │
                                    │                   │                      │
                                    │    ┌──────────────▼──────────────────┐   │
                                    │    │  Application Load Balancer      │   │
                                    │    └──────────────┬──────────────────┘   │
                                    │                   │                      │
                                    │    ┌──────────────▼──────────────────┐   │
                                    │    │  ECS Fargate                    │   │
                                    │    │  ┌─────────────┐ ┌────────────┐ │   │
                                    │    │  │ Next.js Web │ │ Fastify API│ │   │
                                    │    │  │ (SSR)       │ │            │ │   │
                                    │    │  └─────────────┘ └────────────┘ │   │
                                    │    └──────────────┬──────────────────┘   │
                                    │                   │                      │
                                    │    ┌──────────────┴──────────────────┐   │
                                    │    │                                 │   │
                                    │    ▼                                 ▼   │
                                    │  ┌──────────┐                 ┌─────────┐│
                                    │  │ RDS      │                 │   KMS   ││
                                    │  │PostgreSQL│                 │  (HSM)  ││
                                    │  └──────────┘                 └─────────┘│
                                    │                                          │
                                    │  ┌──────────┐                 ┌─────────┐│
                                    │  │ Elasti   │                 │   S3    ││
                                    │  │  Cache   │                 │ (files) ││
                                    │  └──────────┘                 └─────────┘│
                                    │                                          │
                                    └─────────────────────────────────────────┘
```

### Services Required

| Service | Purpose | Tier | Monthly Cost Est. |
|---------|---------|------|-------------------|
| ECS Fargate | Container hosting | 2 vCPU, 4GB | $50-80 |
| RDS PostgreSQL | Database | db.t4g.micro | $15-25 |
| ElastiCache | Redis cache | cache.t4g.micro | $12-20 |
| KMS | Key management | Standard | $1-5 |
| S3 | File storage | Standard | $5-10 |
| CloudFront | CDN | Free tier | $0-10 |
| Route 53 | DNS | Hosted zone | $0.50 |
| WAF | Security | 1 Web ACL | $5-10 |
| CloudWatch | Logging | Basic | $5-10 |
| Secrets Manager | Secrets | 3 secrets | $1.50 |
| **Total** | | | **$95-170/month** |

### Cost Assumptions

- **Traffic:** 10,000 monthly active users
- **Database:** 10GB storage, moderate queries
- **Cache:** Minimal session storage
- **KMS Operations:** ~100,000/month ($0.03/10k = $0.30)
- **Region:** us-east-1
- **Reserved:** None (on-demand pricing)

### Pros

| Advantage | Impact |
|-----------|--------|
| Single vendor | Simplified billing, support, security audits |
| Native KMS integration | Already implemented, tested |
| Mature ecosystem | Extensive documentation, community |
| Global infrastructure | 30+ regions, 100+ edge locations |
| Compliance | SOC 2, HIPAA, PCI DSS, GDPR ready |
| Long-term stability | Enterprise contracts available |

### Cons

| Disadvantage | Impact |
|--------------|--------|
| Next.js optimization | Not native, requires custom container setup |
| Cold starts | Fargate tasks take 30-60s to start |
| Complexity | VPC, security groups, IAM policies |
| Vendor lock-in | AWS-specific services (KMS, ElastiCache) |
| Learning curve | Need AWS expertise on team |
| Cost at scale | Gets expensive quickly |

### Migration Effort

| Task | Effort | Notes |
|------|--------|-------|
| Dockerfile creation | 2 hours | Web + API containers |
| ECS task definitions | 4 hours | Configure resources, env vars |
| VPC setup | 4 hours | Subnets, security groups |
| RDS migration | 4 hours | Schema, data migration |
| KMS configuration | 2 hours | IAM roles, key policies |
| CI/CD pipeline | 8 hours | GitHub Actions to ECR/ECS |
| Testing | 8 hours | Integration, load testing |
| **Total** | **32 hours** | ~4 developer days |

---

## Option 2: Vercel + AWS Hybrid (RECOMMENDED)

### Architecture Overview

```
     ┌─────────────────────────────────────────────────────────────────────────┐
     │                                                                          │
     │                         VERCEL (Edge Network)                           │
     │                                                                          │
Users ├──► Vercel Edge (CDN) ──────────────────────────────────────────────►   │
     │        │                                                                │
     │        ▼                                                                │
     │   ┌────────────────┐                                                    │
     │   │  Next.js App   │                                                    │
     │   │  (Edge/Server) │                                                    │
     │   │                │                                                    │
     │   │ - Static pages │                                                    │
     │   │ - SSR routes   │                                                    │
     │   │ - API routes   │                                                    │
     │   └───────┬────────┘                                                    │
     │           │                                                              │
     └───────────┼──────────────────────────────────────────────────────────────┘
                 │
                 │ HTTPS
                 │
     ┌───────────┼──────────────────────────────────────────────────────────────┐
     │           │           AWS Cloud (Backend + Crypto)                       │
     │           ▼                                                              │
     │   ┌────────────────┐      ┌────────────────┐                            │
     │   │  API Gateway   │──────│  ECS Fargate   │                            │
     │   │  (optional)    │      │  Fastify API   │                            │
     │   └────────────────┘      └───────┬────────┘                            │
     │                                   │                                      │
     │                    ┌──────────────┼──────────────┐                      │
     │                    │              │              │                      │
     │                    ▼              ▼              ▼                      │
     │              ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
     │              │ RDS      │  │   KMS    │  │   S3     │                   │
     │              │PostgreSQL│  │  (HSM)   │  │ (files)  │                   │
     │              └──────────┘  └──────────┘  └──────────┘                   │
     │                                                                          │
     │              ┌──────────┐                                                │
     │              │ElastiCache│ (optional)                                    │
     │              └──────────┘                                                │
     │                                                                          │
     └──────────────────────────────────────────────────────────────────────────┘
```

### Services Required

**Vercel:**

| Service | Purpose | Tier | Monthly Cost |
|---------|---------|------|--------------|
| Next.js Hosting | Web app | Pro ($20/user) | $20 |
| Edge Functions | SSR, API routes | Included | $0 |
| Analytics | Usage insights | Included | $0 |
| **Subtotal** | | | **$20/month** |

**AWS:**

| Service | Purpose | Tier | Monthly Cost |
|---------|---------|------|--------------|
| ECS Fargate | API containers | 1 vCPU, 2GB | $30-40 |
| RDS PostgreSQL | Database | db.t4g.micro | $15-25 |
| KMS | Key management | Standard | $1-5 |
| S3 | File storage | Standard | $5-10 |
| CloudWatch | Logging | Basic | $5 |
| Secrets Manager | Secrets | 3 secrets | $1.50 |
| **Subtotal** | | | **$57-85/month** |

**Total: $77-105/month**

### Cost Assumptions

- **Vercel:** 1 team member, Pro plan
- **Traffic:** 10,000 MAU, 100GB bandwidth (included in Pro)
- **API:** Smaller instance (API only, no web serving)
- **No API Gateway:** Direct ECS access via ALB

### Pros

| Advantage | Impact |
|-----------|--------|
| Optimal Next.js | Native Vercel integration, edge caching |
| Faster deployment | git push = deployed in minutes |
| Smaller AWS footprint | Only API + crypto, less to manage |
| Existing KMS code | Drop-in, already implemented |
| Preview deployments | Every PR gets preview URL |
| Automatic HTTPS | Wildcard SSL included |
| Edge caching | 100+ global edge locations |
| Developer experience | Best-in-class for Next.js |

### Cons

| Disadvantage | Impact |
|--------------|--------|
| Two vendors | Split billing, support contacts |
| API latency | Extra network hop (Vercel -> AWS) |
| Debugging | Logs in two places |
| Cost at scale | Vercel gets expensive at high traffic |
| AWS still needed | Can't eliminate entirely |
| Vendor lock-in | Vercel-specific features |

### Migration Effort

| Task | Effort | Notes |
|------|--------|-------|
| Vercel setup | 2 hours | Connect GitHub, configure project |
| Environment variables | 1 hour | API URLs, secrets |
| API containerization | 4 hours | Dockerfile, ECS config |
| Database setup | 3 hours | RDS, migration scripts |
| KMS integration | 1 hour | Already coded, just configure |
| CORS configuration | 1 hour | Allow Vercel domains |
| Testing | 4 hours | End-to-end, performance |
| **Total** | **16 hours** | ~2 developer days |

---

## Option 3: Azure-Only

### Architecture Overview

```
                                    ┌─────────────────────────────────────────┐
                                    │           Azure Cloud                    │
                                    │                                          │
    Users ──── Azure DNS ──────────►│    ┌─────────────────────────────────┐   │
                                    │    │  Azure Front Door (CDN + WAF)   │   │
                                    │    └──────────────┬──────────────────┘   │
                                    │                   │                      │
                                    │    ┌──────────────▼──────────────────┐   │
                                    │    │  Container Apps                 │   │
                                    │    │  ┌─────────────┐ ┌────────────┐ │   │
                                    │    │  │ Next.js Web │ │ Fastify API│ │   │
                                    │    │  └─────────────┘ └────────────┘ │   │
                                    │    └──────────────┬──────────────────┘   │
                                    │                   │                      │
                                    │    ┌──────────────┴──────────────────┐   │
                                    │    │                                 │   │
                                    │    ▼                                 ▼   │
                                    │  ┌──────────────┐          ┌───────────┐│
                                    │  │ Azure DB     │          │ Key Vault ││
                                    │  │ PostgreSQL   │          │   (HSM)   ││
                                    │  └──────────────┘          └───────────┘│
                                    │                                          │
                                    │  ┌──────────────┐          ┌───────────┐│
                                    │  │ Azure Cache  │          │ Blob      ││
                                    │  │ for Redis    │          │ Storage   ││
                                    │  └──────────────┘          └───────────┘│
                                    │                                          │
                                    └─────────────────────────────────────────┘
```

### Services Required

| Service | Purpose | Tier | Monthly Cost Est. |
|---------|---------|------|-------------------|
| Container Apps | Container hosting | Consumption | $30-50 |
| Azure DB PostgreSQL | Database | Basic | $25-40 |
| Azure Cache for Redis | Cache | Basic | $15-25 |
| Key Vault | Key management | Standard | $1-5 |
| Blob Storage | File storage | Hot tier | $5-10 |
| Front Door | CDN + WAF | Standard | $20-30 |
| Azure DNS | DNS | Zone + queries | $2-5 |
| Application Insights | Monitoring | Basic | $5-10 |
| **Total** | | | **$103-175/month** |

### Cost Assumptions

- **Traffic:** 10,000 monthly active users
- **Container Apps:** 2 vCPU, 4GB, ~1M requests
- **Database:** 10GB storage, 100 DTUs
- **Cache:** 1GB Redis
- **Region:** East US
- **Reserved:** None (pay-as-you-go)

### Pros

| Advantage | Impact |
|-----------|--------|
| Key Vault integration | Already implemented, tested |
| Enterprise features | Azure AD, managed identities |
| Hybrid cloud | Easy on-premises integration |
| Microsoft ecosystem | Office 365, Teams integration |
| Compliance | SOC 2, HIPAA, GDPR certifications |
| Enterprise support | Premier support available |

### Cons

| Disadvantage | Impact |
|--------------|--------|
| Not Next.js optimized | Manual container setup |
| Complex pricing | Many services, hard to predict costs |
| Slower deployment | Container Apps less streamlined |
| Documentation | Less community than AWS |
| Smaller community | Fewer tutorials, examples |
| Portal complexity | Many services, confusing UI |

### Migration Effort

| Task | Effort | Notes |
|------|--------|-------|
| Container Apps setup | 6 hours | New service, learning curve |
| Database migration | 4 hours | Azure DB specifics |
| Key Vault configuration | 2 hours | Already coded |
| Front Door setup | 4 hours | CDN + WAF rules |
| VNet configuration | 4 hours | Private endpoints |
| CI/CD pipeline | 8 hours | GitHub to ACR/Container Apps |
| Testing | 8 hours | Integration, load testing |
| **Total** | **36 hours** | ~5 developer days |

---

## Decision Criteria Matrix

### Weighted Scoring

| Criterion | Weight | AWS-Only | Vercel+AWS | Azure-Only |
|-----------|--------|----------|------------|------------|
| **Time to Market** | 25% | 3 (75) | 5 (125) | 2 (50) |
| **Cost (Monthly)** | 20% | 3 (60) | 4 (80) | 2 (40) |
| **Existing Code Leverage** | 15% | 5 (75) | 5 (75) | 4 (60) |
| **Next.js Optimization** | 15% | 2 (30) | 5 (75) | 2 (30) |
| **Scalability** | 10% | 5 (50) | 4 (40) | 4 (40) |
| **Compliance Ready** | 10% | 5 (50) | 4 (40) | 5 (50) |
| **Team Familiarity** | 5% | 3 (15) | 4 (20) | 2 (10) |
| **TOTAL** | 100% | **355** | **455** | **280** |

**Scoring Legend:**
- 5 = Excellent
- 4 = Good
- 3 = Adequate
- 2 = Fair
- 1 = Poor

---

## Risk Analysis

### AWS-Only Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Deployment complexity | High | Medium | Use copilot CLI, IaC |
| Cold start latency | Medium | Low | Use scheduled tasks |
| Cost overruns | Medium | Medium | Set up billing alerts |
| Next.js SSR issues | Medium | Medium | Thorough testing |

### Vercel + AWS Hybrid Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| API latency | Medium | Low | Use same region, connection pooling |
| Split debugging | Medium | Low | Centralized logging (Datadog) |
| Vendor coordination | Low | Low | Clear runbooks |
| Vercel pricing at scale | Low | Medium | Monitor usage, optimize |

### Azure-Only Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Timeline slip | High | High | Add buffer time |
| Learning curve | High | Medium | Azure training |
| Cost unpredictability | Medium | Medium | Use cost calculator |
| Community support | Medium | Low | Stack Overflow, docs |

---

## What You Give Up

### Choosing AWS-Only

- **Vercel developer experience** - Instant previews, edge functions
- **Fastest deployment** - git push to live in minutes
- **Optimized Next.js** - Manual container tuning required

### Choosing Vercel + AWS Hybrid

- **Single vendor** - Split support contacts
- **Simple billing** - Two invoices
- **Fully integrated logging** - Need aggregation tool

### Choosing Azure-Only

- **Vercel developer experience** - Manual container setup
- **Fastest time to market** - Additional learning curve
- **Next.js community** - AWS has more Node.js examples

---

## Compliance Considerations

### GDPR (Personality Data)

All three options support GDPR compliance:

| Requirement | AWS | Vercel+AWS | Azure |
|-------------|-----|------------|-------|
| Data residency | EU regions available | EU edge + EU AWS | EU regions |
| Right to erasure | RDS deletes | RDS deletes | DB deletes |
| Data portability | S3 exports | S3 exports | Blob exports |
| Encryption at rest | KMS + RDS | KMS + RDS | Key Vault + DB |
| Encryption in transit | TLS 1.2+ | TLS 1.3 | TLS 1.2+ |
| Audit logging | CloudTrail | CloudTrail | Monitor |

### Recommended Data Residency

For GDPR compliance with EU users:
- **Primary:** eu-west-1 (Ireland) or eu-central-1 (Frankfurt)
- **Vercel:** Automatic edge routing to EU PoPs

---

## Recommendation

### Primary: Vercel + AWS Hybrid

**Rationale:**
1. **Fastest time to market** - 2 developer days vs 4-5 for alternatives
2. **Best Next.js experience** - Native Vercel integration
3. **Leverages existing code** - AWS KMS already implemented
4. **Reasonable cost** - $77-105/month starting
5. **Scalable** - Easy to grow with traffic

### Implementation Timeline (30 Days)

```
Week 1: Infrastructure Setup
├── Day 1-2: Vercel project setup, GitHub integration
├── Day 3: AWS account, VPC, security groups
├── Day 4-5: ECS cluster, RDS instance, KMS key

Week 2: Application Deployment
├── Day 6-7: API containerization, Dockerfile
├── Day 8-9: Database migrations, seed data
├── Day 10: Environment variables, secrets

Week 3: Integration & Testing
├── Day 11-12: CORS, authentication flow
├── Day 13-14: End-to-end testing, load testing
├── Day 15: Security review, penetration testing

Week 4: Launch Preparation
├── Day 16-18: Monitoring, alerting setup
├── Day 19-20: Documentation, runbooks
├── Day 21-22: Soft launch, monitoring
├── Day 23-30: Full launch, iteration
```

### Budget Estimate

| Category | One-time | Monthly |
|----------|----------|---------|
| Infrastructure setup | 40 hours dev time | - |
| Vercel Pro | - | $20 |
| AWS (small production) | - | $60-80 |
| Domain (if needed) | $12 | - |
| SSL certificate | $0 (Let's Encrypt/Vercel) | - |
| **Total** | **~$5,000 labor** | **$80-100** |

---

## Next Steps

### Immediate (This Week)

1. [ ] Create Vercel account and connect GitHub repository
2. [ ] Set up AWS account (if not existing)
3. [ ] Provision RDS PostgreSQL instance
4. [ ] Create KMS key for identity signing

### Week 2

1. [ ] Create Dockerfile for Fastify API
2. [ ] Set up ECS cluster with Fargate
3. [ ] Configure environment variables in both platforms
4. [ ] Run database migrations

### Week 3

1. [ ] Configure CORS between Vercel and AWS
2. [ ] Set up monitoring (CloudWatch + Vercel Analytics)
3. [ ] Load test the API
4. [ ] Security audit

### Week 4

1. [ ] Create runbooks for common operations
2. [ ] Set up alerting
3. [ ] Soft launch to beta users
4. [ ] Monitor and iterate

---

## Appendix: Service Comparison

### Managed PostgreSQL Pricing

| Provider | Tier | vCPU | RAM | Storage | Monthly Cost |
|----------|------|------|-----|---------|--------------|
| AWS RDS | db.t4g.micro | 2 | 1GB | 20GB | $15-25 |
| Azure DB | Basic | 1 | 2GB | 10GB | $25-40 |
| Neon | Free tier | Shared | Shared | 10GB | $0-19 |
| Supabase | Pro | Dedicated | 8GB | 8GB | $25 |

### Container Pricing

| Provider | Service | 1 vCPU, 2GB | 2 vCPU, 4GB |
|----------|---------|-------------|-------------|
| AWS | Fargate | $30-40 | $60-80 |
| Azure | Container Apps | $30-50 | $60-100 |
| Vercel | Edge Functions | Included | Included |

### HSM/KMS Pricing

| Provider | Service | Monthly Cost | Per 10k Ops |
|----------|---------|--------------|-------------|
| AWS | KMS | $1/key | $0.03 |
| Azure | Key Vault Standard | $1-3/key | $0.03 |
| Azure | Key Vault Managed HSM | $500/month | $1/10k |
| GCP | Cloud KMS | $0.06/key | $0.03 |

---

## Appendix: Alternative Considered - GCP

Google Cloud Platform was considered but rejected because:

1. **No existing implementation** - Would require new KMS provider code
2. **Team familiarity** - Less experience with GCP
3. **Timeline risk** - Additional development time needed

Could be revisited for multi-cloud strategy in the future.

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-19 | Claude | Initial analysis and recommendation |

---

*This document should be reviewed by engineering leadership before proceeding with implementation.*
