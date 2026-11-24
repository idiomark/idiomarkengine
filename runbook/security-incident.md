# Idiomark Security Incident Runbook

> **Last Updated:** 2026-02-19
> **Owner:** [SECURITY-LEAD-PLACEHOLDER]
> **Classification:** CONFIDENTIAL - Internal Use Only
> **Review Frequency:** Quarterly + After Each Incident

---

## Immediate Actions Checklist

**If you suspect a security incident, follow these steps IMMEDIATELY:**

- [ ] **DO NOT PANIC** - Follow the process
- [ ] **DO NOT delete logs or shut down systems** (destroys evidence)
- [ ] Page Security Lead: [PAGERDUTY-LINK]
- [ ] Create secure incident channel: `#sec-incident-YYYY-MM-DD`
- [ ] Begin incident log with timestamps
- [ ] Classify incident type (see below)
- [ ] Initiate containment (see Containment section)

---

## Security Contacts

| Role | Name | Phone | Signal | Email |
|------|------|-------|--------|-------|
| Security Lead | [NAME] | [PHONE] | [SIGNAL] | [EMAIL] |
| CISO | [NAME] | [PHONE] | [SIGNAL] | [EMAIL] |
| Legal Counsel | [NAME] | [PHONE] | [SIGNAL] | [EMAIL] |
| CEO | [NAME] | [PHONE] | [SIGNAL] | [EMAIL] |
| External IR Firm | [FIRM-NAME] | [PHONE] | N/A | [EMAIL] |
| AWS Security | N/A | 1-800-XXX-XXXX | N/A | security@amazon.com |
| FBI Cyber | N/A | 1-800-CALL-FBI | N/A | ic3.gov |

---

## Incident Types & Severity

### Type 1: Data Breach / Leak

**Definition:** Unauthorized access to or exposure of user data.

**Examples:**
- Personality profiles exposed
- OAuth tokens stolen
- User PII leaked
- Database backup exposed
- S3 bucket misconfiguration

**Severity:**
- **CRITICAL:** >1000 users affected OR tokens/keys exposed
- **HIGH:** 100-1000 users affected
- **MEDIUM:** <100 users affected

### Type 2: Credential Compromise

**Definition:** Unauthorized access to system credentials.

**Examples:**
- AWS access keys leaked
- Database passwords exposed
- API keys committed to public repo
- Admin account takeover
- Service account compromise

**Severity:**
- **CRITICAL:** Production admin/root credentials
- **HIGH:** Production service credentials
- **MEDIUM:** Non-production credentials

### Type 3: Crypto Key Exposure

**Definition:** Compromise of cryptographic keys used for data protection.

**Examples:**
- AWS KMS key permissions changed
- Azure Key Vault access compromised
- Private keys exposed
- Encryption keys in logs

**Severity:** **ALWAYS CRITICAL** - Immediate escalation required

### Type 4: Infrastructure Compromise

**Definition:** Unauthorized access to or modification of infrastructure.

**Examples:**
- Server/container breached
- Malware/ransomware detected
- Unauthorized code deployment
- DNS hijacking
- Supply chain attack

**Severity:**
- **CRITICAL:** Production systems compromised
- **HIGH:** Staging/development compromised
- **MEDIUM:** Isolated component compromised

### Type 5: Application Vulnerability

**Definition:** Security vulnerability discovered in application code.

**Examples:**
- SQL injection
- Authentication bypass
- Authorization flaw
- XSS/CSRF vulnerabilities

**Severity:**
- **CRITICAL:** Actively exploited OR authentication bypass
- **HIGH:** Remote code execution potential
- **MEDIUM:** Data exposure potential

---

## Containment Procedures

### Immediate Containment (First 15 Minutes)

#### All Incident Types

```bash
# 1. Preserve evidence - DO NOT DELETE ANYTHING
# Create timestamp
export INCIDENT_START=$(date -u +%Y%m%d_%H%M%S)

# 2. Snapshot relevant logs
aws logs create-export-task \
  --task-name "incident-$INCIDENT_START" \
  --log-group-name "/aws/lambda/idiomark-api" \
  --from $(date -d '1 hour ago' +%s)000 \
  --to $(date +%s)000 \
  --destination "idiomark-incident-logs" \
  --destination-prefix "incident-$INCIDENT_START"

# 3. Document everything
# Start a secure document with timeline
echo "# Security Incident Log - $INCIDENT_START" > incident-$INCIDENT_START.md
```

#### Data Breach Containment

```bash
# Identify affected resources
aws s3 ls | grep idiomark
aws rds describe-db-instances --query 'DBInstances[*].DBInstanceIdentifier'

# If S3 bucket exposed - IMMEDIATELY restrict
aws s3api put-bucket-acl --bucket [BUCKET-NAME] --acl private

# If database exposed - restrict security groups
aws ec2 describe-security-groups --group-names idiomark-db-access > sg-backup-$INCIDENT_START.json
# Then modify to restrict access via console or:
# aws ec2 revoke-security-group-ingress --group-id sg-xxxxx --protocol tcp --port 5432 --source-group sg-yyyyy

# Revoke potentially compromised OAuth tokens
psql $DATABASE_URL -c "UPDATE oauth_tokens SET revoked_at = NOW() WHERE user_id IN ([AFFECTED_IDS]);"

# Disable affected user sessions
psql $DATABASE_URL -c "UPDATE user_sessions SET expires_at = NOW() WHERE user_id IN ([AFFECTED_IDS]);"
```

#### Credential Compromise Containment

```bash
# IMMEDIATELY rotate compromised credentials

# AWS IAM Access Key
aws iam create-access-key --user-name [USERNAME]
aws iam delete-access-key --user-name [USERNAME] --access-key-id [COMPROMISED_KEY]

# Database password
psql $DATABASE_URL -c "ALTER USER [USERNAME] WITH PASSWORD '[NEW_PASSWORD]';"
# Update in Secrets Manager / Parameter Store
aws secretsmanager put-secret-value --secret-id idiomark/db-password --secret-string '{"password":"[NEW_PASSWORD]"}'

# API keys - regenerate
# This requires application-specific commands

# If code was committed to public repo:
# 1. Rotate the credential immediately
# 2. Use BFG or git filter-branch to remove from history (if needed)
# 3. Force push only if absolutely necessary and team is aware
```

#### Crypto Key Exposure Containment

```bash
# AWS KMS - If key policy was modified
aws kms get-key-policy --key-id [KEY_ID] --policy-name default > kms-policy-backup-$INCIDENT_START.json

# Re-enable proper key policy
aws kms put-key-policy --key-id [KEY_ID] --policy-name default --policy file://correct-policy.json

# If key itself is compromised:
# 1. Schedule key deletion (30 day waiting period)
aws kms schedule-key-deletion --key-id [COMPROMISED_KEY_ID] --pending-window-in-days 7

# 2. Create new key
aws kms create-key --description "Idiomark OAuth Tokens - Post Incident $INCIDENT_START" --tags '[{"TagKey":"Incident","TagValue":"KEY_ROTATION"}]'

# 3. Re-encrypt all data with new key
# This is application-specific and requires significant planning
# See Recovery section below
```

#### Infrastructure Compromise Containment

```bash
# Isolate affected instances
aws ec2 modify-instance-attribute --instance-id [INSTANCE_ID] --groups [ISOLATED_SG_ID]

# Or terminate if clearly compromised and disposable
# ONLY if you have confirmed backups and it won't destroy evidence

# For Lambda - disable affected functions
aws lambda update-function-configuration --function-name [FUNCTION_NAME] --environment Variables={DISABLED=true}

# Revoke compromised IAM roles
aws iam put-role-policy --role-name [ROLE_NAME] --policy-name DenyAll --policy-document file://deny-all-policy.json

# deny-all-policy.json:
# {
#   "Version": "2012-10-17",
#   "Statement": [{"Effect": "Deny", "Action": "*", "Resource": "*"}]
# }
```

### Short-Term Containment (15-60 Minutes)

1. **Block malicious IPs**
   ```bash
   # Add to WAF or security group
   aws wafv2 update-ip-set --name blocked-ips --scope REGIONAL --id [IP_SET_ID] --addresses "[MALICIOUS_IP]/32"
   ```

2. **Revoke all active sessions if authentication bypass**
   ```bash
   psql $DATABASE_URL -c "UPDATE user_sessions SET expires_at = NOW();"
   psql $DATABASE_URL -c "TRUNCATE TABLE refresh_tokens;"
   ```

3. **Enable enhanced logging**
   ```bash
   # Enable CloudTrail if not already
   aws cloudtrail start-logging --name idiomark-cloudtrail

   # Enable VPC Flow Logs
   aws ec2 create-flow-logs --resource-type VPC --resource-ids [VPC_ID] --traffic-type ALL --log-group-name /aws/vpc/flow-logs
   ```

4. **Notify upstream providers** (OAuth providers)
   ```
   Twitter/X Developer Support: developer@twitter.com
   Reddit API Support: https://reddit.zendesk.com
   ```

---

## Forensics Preservation

### Evidence to Collect

```bash
# Create evidence directory structure
export EVIDENCE_DIR="evidence-$INCIDENT_START"
mkdir -p $EVIDENCE_DIR/{logs,snapshots,configs,network}

# 1. CloudTrail logs (last 7 days minimum)
aws cloudtrail lookup-events \
  --start-time $(date -d '7 days ago' -u +%Y-%m-%dT%H:%M:%SZ) \
  --end-time $(date -u +%Y-%m-%dT%H:%M:%SZ) \
  > $EVIDENCE_DIR/logs/cloudtrail-$INCIDENT_START.json

# 2. Application logs
aws logs tail /aws/lambda/idiomark-api --since 24h > $EVIDENCE_DIR/logs/api-$INCIDENT_START.log
aws logs tail /aws/lambda/idiomark-extract --since 24h > $EVIDENCE_DIR/logs/extract-$INCIDENT_START.log

# 3. Database audit logs
psql $DATABASE_URL -c "SELECT * FROM pg_catalog.pg_audit_log WHERE timestamp > NOW() - INTERVAL '24 hours';" > $EVIDENCE_DIR/logs/pg-audit-$INCIDENT_START.log

# 4. RDS snapshots
aws rds create-db-snapshot --db-instance-identifier idiomark-prod --db-snapshot-identifier idiomark-prod-incident-$INCIDENT_START

# 5. EBS snapshots (if EC2 involved)
aws ec2 create-snapshot --volume-id [VOLUME_ID] --description "Incident $INCIDENT_START"

# 6. Current configurations
aws iam get-account-authorization-details > $EVIDENCE_DIR/configs/iam-$INCIDENT_START.json
aws ec2 describe-security-groups > $EVIDENCE_DIR/configs/security-groups-$INCIDENT_START.json
aws kms list-keys > $EVIDENCE_DIR/configs/kms-keys-$INCIDENT_START.json
aws rds describe-db-instances > $EVIDENCE_DIR/configs/rds-$INCIDENT_START.json

# 7. Network captures (if active attack)
# Note: This requires VPC Traffic Mirroring setup in advance or packet capture on specific hosts

# 8. Memory dump (if host compromised)
# This is platform specific and may require specialized tools

# Calculate hashes for chain of custody
find $EVIDENCE_DIR -type f -exec sha256sum {} \; > $EVIDENCE_DIR/hashes-$INCIDENT_START.txt
```

### Chain of Custody

Document for each piece of evidence:
- **What:** Description of evidence
- **When:** Date/time collected (UTC)
- **Who:** Person who collected it
- **Where:** Location/system collected from
- **How:** Method of collection
- **Hash:** SHA-256 of the file

---

## Legal & Notification Requirements

### Regulatory Notification Matrix

| Regulation | Threshold | Deadline | Who Notifies |
|------------|-----------|----------|--------------|
| GDPR (EU) | Risk to rights/freedoms | 72 hours | DPO to Authority |
| CCPA (CA) | Any breach | "Most expedient time" | Company to AG + Users |
| UK DPA | Risk to rights/freedoms | 72 hours | DPO to ICO |
| State Laws (US) | Varies by state | Varies | Company to AG + Users |

### GDPR Breach Notification

**When Required:** Breach likely to result in risk to rights and freedoms of individuals.

**Timeline:** 72 hours from becoming aware.

**Authority:** Lead supervisory authority (where main establishment is).

**Information Required:**
1. Nature of breach (categories and approximate number of individuals)
2. DPO contact details
3. Likely consequences
4. Measures taken/proposed

**Template:**
```
NOTIFICATION OF PERSONAL DATA BREACH

To: [Supervisory Authority]
From: Idiomark
Date: [DATE]
Reference: [INCIDENT-ID]

1. SUMMARY
Nature of breach: [Description]
Date/Time breach occurred: [DATE/TIME UTC]
Date/Time breach discovered: [DATE/TIME UTC]

2. CATEGORIES OF DATA
- [Category 1, e.g., OAuth tokens]
- [Category 2, e.g., Personality profiles]

3. CATEGORIES OF DATA SUBJECTS
- [Description of affected individuals]

4. APPROXIMATE NUMBER OF DATA SUBJECTS
[Number]

5. APPROXIMATE NUMBER OF RECORDS
[Number]

6. LIKELY CONSEQUENCES
[Description of potential harm]

7. MEASURES TAKEN
- [Containment measure 1]
- [Containment measure 2]

8. DATA PROTECTION OFFICER
Name: [NAME]
Email: [EMAIL]
Phone: [PHONE]
```

### CCPA Breach Notification

**When Required:** Breach of unencrypted personal information.

**Timeline:** "Most expedient time possible" and no later than 45 days.

**Notify:**
1. California Attorney General (if >500 CA residents)
2. Affected California residents

**Information Required:**
- What happened
- Types of information involved
- Steps taken
- Contact information

### Customer Notification Template

```
Subject: Important Security Notice from Idiomark

Dear [Customer Name],

We are writing to inform you of a security incident that may have affected your account.

WHAT HAPPENED
On [DATE], we discovered [brief description]. Upon discovery, we immediately [containment actions].

WHAT INFORMATION WAS INVOLVED
Based on our investigation, the following information may have been accessed:
- [Data type 1]
- [Data type 2]

WHAT WE ARE DOING
We have taken the following steps:
- [Action 1]
- [Action 2]

We have also notified law enforcement and relevant regulatory authorities.

WHAT YOU CAN DO
We recommend you take the following precautions:
- [Recommendation 1, e.g., change password]
- [Recommendation 2, e.g., monitor accounts]

FOR MORE INFORMATION
If you have questions, please contact us at:
- Email: security@idiomarkprotocol.com
- Phone: [PHONE]
- Reference: [INCIDENT-ID]

We deeply regret any concern or inconvenience this may cause you.

Sincerely,
[NAME]
[TITLE]
Idiomark
```

### Public Statement Template (Press/Blog)

```
TITLE: Security Incident at Idiomark

DATE: [DATE]

On [DATE], Idiomark discovered a security incident involving [brief description without technical details that could help attackers].

Upon discovery, we took immediate action to:
- [High-level action 1]
- [High-level action 2]

We have notified affected customers and relevant authorities. We are working with [security firm/law enforcement] to investigate.

For affected users, we recommend [key recommendations].

We take the security of our users' data extremely seriously and are committed to [commitment statement].

Customers with questions can contact us at security@idiomarkprotocol.com.

We will provide updates as our investigation continues.

[CEO or Security Lead Name]
[Title]
```

---

## Recovery Procedures

### Data Breach Recovery

1. **Verify all compromised data is secured**
   - Confirm S3 buckets are private
   - Confirm database access is restricted
   - Confirm API endpoints require authentication

2. **Reset all potentially compromised credentials**
   - User passwords (force password reset)
   - OAuth tokens (revoke and reissue)
   - Session tokens (invalidate all sessions)

3. **Verify data integrity**
   ```bash
   # Check for unauthorized data modifications
   psql $DATABASE_URL -c "SELECT COUNT(*) FROM personality_profiles WHERE updated_at > '[INCIDENT_START]';"
   psql $DATABASE_URL -c "SELECT COUNT(*) FROM oauth_tokens WHERE created_at > '[INCIDENT_START]';"
   ```

4. **Resume normal operations gradually**
   - Enable monitoring first
   - Restore services incrementally
   - Maintain elevated logging

### Credential Recovery

1. **Rotate ALL credentials in the affected class**
   ```bash
   # List all access keys
   aws iam list-access-keys --user-name [USERNAME]

   # Rotate database credentials
   # 1. Generate new password
   # 2. Update in database
   # 3. Update in Secrets Manager
   # 4. Deploy new credentials to application
   # 5. Verify application works
   # 6. Delete old credential version
   ```

2. **Update all dependent systems**
   - CI/CD pipelines
   - Development environments
   - Monitoring systems
   - Third-party integrations

3. **Implement additional monitoring**
   ```bash
   # Add CloudWatch alarm for unusual credential usage
   aws cloudwatch put-metric-alarm \
     --alarm-name "unusual-api-activity" \
     --alarm-description "Alert on unusual API activity" \
     --metric-name CallCount \
     --namespace AWS/Usage \
     --statistic Sum \
     --period 300 \
     --threshold 1000 \
     --comparison-operator GreaterThanThreshold
   ```

### Crypto Key Recovery

This is the most complex recovery scenario. Plan carefully.

**Phase 1: New Key Creation**
```bash
# Create new KMS key
NEW_KEY_ID=$(aws kms create-key \
  --description "Idiomark OAuth Tokens v2 - Post Incident $INCIDENT_START" \
  --query 'KeyMetadata.KeyId' \
  --output text)

# Create alias
aws kms create-alias --alias-name alias/idiomark-oauth-tokens-v2 --target-key-id $NEW_KEY_ID
```

**Phase 2: Re-encryption Strategy**

Options (in order of preference):
1. **Online re-encryption:** Decrypt with old key, encrypt with new key
2. **Dual-key period:** Accept both keys temporarily during transition
3. **Full rotation:** Require users to re-authenticate

**Online Re-encryption Script** (example):
```bash
# This is a simplified example - production requires batch processing
# and error handling

psql $DATABASE_URL -c "SELECT id, encrypted_token FROM oauth_tokens WHERE re_encrypted = false;" | while read id token; do
  # Decrypt with old key
  plaintext=$(aws kms decrypt --ciphertext-blob fileb://<(echo $token | base64 -d) --key-id $OLD_KEY_ID --query Plaintext --output text | base64 -d)

  # Encrypt with new key
  new_ciphertext=$(aws kms encrypt --plaintext "$plaintext" --key-id $NEW_KEY_ID --query CiphertextBlob --output text)

  # Update database
  psql $DATABASE_URL -c "UPDATE oauth_tokens SET encrypted_token = '$new_ciphertext', re_encrypted = true WHERE id = $id;"
done
```

**Phase 3: Application Update**

1. Update application to use new key alias
2. Deploy with feature flag for gradual rollout
3. Monitor for errors
4. Once complete, schedule old key deletion

```bash
# Schedule old key deletion (7-30 day waiting period)
aws kms schedule-key-deletion \
  --key-id $OLD_KEY_ID \
  --pending-window-in-days 30
```

---

## Post-Incident Security Hardening

After any security incident, complete the following checklist:

### Immediate (Within 24 Hours)

- [ ] All compromised credentials rotated
- [ ] All affected users notified (if required)
- [ ] Regulatory notifications sent (if required)
- [ ] Security monitoring enhanced
- [ ] Evidence preserved

### Short-Term (Within 1 Week)

- [ ] Root cause identified
- [ ] Vulnerability patched
- [ ] Additional logging implemented
- [ ] Security scan completed
- [ ] Team debriefed

### Long-Term (Within 1 Month)

- [ ] Post-mortem completed
- [ ] Security controls improved
- [ ] Penetration test scheduled
- [ ] Incident response plan updated
- [ ] Training conducted

### Security Hardening Checklist

```bash
# Enable MFA for all IAM users
aws iam list-users --query 'Users[*].UserName' | jq -r '.[]' | while read user; do
  aws iam enable-mfa-device --user-name $user --serial-number arn:aws:iam::[ACCOUNT]:mfa/$user --authentication-code1 [CODE1] --authentication-code2 [CODE2]
done

# Review and restrict S3 bucket policies
aws s3api list-buckets --query 'Buckets[*].Name' | jq -r '.[]' | while read bucket; do
  aws s3api get-bucket-policy-status --bucket $bucket
done

# Ensure all RDS instances are encrypted
aws rds describe-db-instances --query 'DBInstances[?StorageEncrypted==`false`].DBInstanceIdentifier'

# Review security group rules for overly permissive rules
aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values='0.0.0.0/0' --query 'SecurityGroups[*].GroupId'

# Enable GuardDuty if not already
aws guardduty create-detector --enable

# Enable Config for compliance monitoring
aws configservice start-configuration-recorder --configuration-recorder-name default
```

---

## Communication During Security Incidents

### Internal Communication Rules

1. **Use secure channels only**
   - Signal for sensitive details
   - Slack only for coordination (assume compromised)
   - No details in email subject lines

2. **Information classification**
   - **RED:** Technical details, IP addresses, credentials
   - **AMBER:** General status, timeline, actions
   - **GREEN:** Public-ready information

3. **Need-to-know basis**
   - Limit detailed knowledge to core team
   - Broader team gets status updates only

### External Communication Rules

1. **All external communications must be approved by:**
   - Legal counsel
   - Security lead
   - CEO (for public statements)

2. **Do not:**
   - Speculate about root cause
   - Share technical attack details
   - Blame specific individuals or vendors
   - Share information that could help attackers

3. **Do:**
   - Stick to confirmed facts
   - Express appropriate concern
   - Provide actionable guidance
   - Commit to transparency

---

## Quick Reference Cards

### Card 1: First 5 Minutes

```
1. STOP - Don't make changes yet
2. PAGE - Alert security team
3. LOG - Start documenting
4. PRESERVE - Snapshot logs
5. CONTAIN - Isolate affected systems
```

### Card 2: Credential Rotation

```
AWS Keys:
  aws iam create-access-key --user-name [USER]
  aws iam delete-access-key --access-key-id [KEY]

Database:
  ALTER USER [USER] WITH PASSWORD '[NEW]';

Secrets Manager:
  aws secretsmanager put-secret-value --secret-id [ID] --secret-string '[NEW]'

OAuth Tokens:
  UPDATE oauth_tokens SET revoked_at = NOW();
```

### Card 3: Regulatory Contacts

```
GDPR Lead Authority: [AUTHORITY NAME] - [CONTACT]
CA Attorney General: ag.ca.gov/breach
ICO (UK): ico.org.uk/for-organisations/report-a-breach/
FBI IC3: ic3.gov
```

---

*This runbook contains sensitive procedures. Handle accordingly. Update after each security incident.*
