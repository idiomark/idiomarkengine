# HSM Integration Guide

Hardware Security Module (HSM) integration for Idiomark cryptographic operations.

## Overview

Idiomark supports multiple HSM backends through a unified abstraction layer:

| Provider | Type | Cost | Best For |
|----------|------|------|----------|
| `software` | In-memory | Free | Development, testing |
| `softhsm` | PKCS#11 | Free | Development with HSM simulation |
| `yubikey` | PKCS#11 | ~$50-70 | Personal/developer security |
| `vault-transit` | Self-hosted | Server costs | Production, self-hosted |
| `aws-kms` | Cloud HSM | ~$1/key/month + ops | Cloud production |
| `azure-kv` | Cloud HSM | ~$1-5/key/month | Cloud production |

---

## Quick Start

```bash
# Default (software, no HSM)
IDIOMARK_KEY_PROVIDER=software

# Development with SoftHSM2
IDIOMARK_KEY_PROVIDER=softhsm

# YubiKey
IDIOMARK_KEY_PROVIDER=softhsm
SOFTHSM2_MODULE=/usr/lib/libykcs11.so
```

```typescript
import { createKeyProvider } from '@idiomark/core/crypto/key-provider'

const provider = await createKeyProvider()
const key = await provider.generateKey('ed25519', ['sign', 'verify'])
const signature = await provider.sign(key, data)
```

---

## Provider Configuration

### Software Provider (Default)

No configuration needed. Keys stored in memory.

```bash
IDIOMARK_KEY_PROVIDER=software
```

**Limitations:**
- Keys lost on restart
- Not FIPS compliant
- No hardware protection

---

### SoftHSM2 (Development HSM)

Free software HSM for development and testing.

```bash
IDIOMARK_KEY_PROVIDER=softhsm
SOFTHSM2_MODULE=/usr/lib/softhsm/libsofthsm2.so
SOFTHSM2_TOKEN=idiomark-token
SOFTHSM2_PIN=1234
```

**Setup (Ubuntu/Debian):**
```bash
# Install
apt install softhsm2

# Initialize token
softhsm2-util --init-token --slot 0 --label "idiomark-token" --pin 1234 --so-pin 1234

# Verify
softhsm2-util --show-slots
```

**Setup (macOS):**
```bash
# Install
brew install softhsm

# Initialize
softhsm2-util --init-token --slot 0 --label "idiomark-token" --pin 1234 --so-pin 1234
```

---

### YubiKey (Personal HSM)

YubiKey 5 series supports PKCS#11 for cryptographic operations.

```bash
IDIOMARK_KEY_PROVIDER=softhsm
SOFTHSM2_MODULE=/usr/lib/libykcs11.so      # Linux
SOFTHSM2_MODULE=/usr/local/lib/libykcs11.so # macOS
SOFTHSM2_MODULE=ykcs11.dll                  # Windows
SOFTHSM2_PIN=123456
```

**Setup:**
```bash
# Install YubiKey Manager
brew install ykman              # macOS
apt install yubikey-manager     # Linux
scoop install ykman             # Windows

# Check PIV status
ykman piv info

# Generate key on YubiKey
ykman piv generate-key --algorithm ECCP256 9a pubkey.pem

# Set PIN
ykman piv change-pin -P 123456 -N 654321
```

**Supported Operations:**
- ✅ Ed25519 signing (via PIV)
- ✅ ECDSA secp256r1 signing
- ✅ Key storage (non-extractable)
- ✅ Touch-to-sign (user presence)

**Limitations:**
- Limited key slots (24 max)
- No key export (by design)
- Requires physical access

---

### HashiCorp Vault Transit

Self-hosted HSM-as-a-Service.

```bash
IDIOMARK_KEY_PROVIDER=vault-transit
VAULT_ADDR=http://localhost:8200
VAULT_TOKEN=your-token
VAULT_NAMESPACE=optional-namespace  # Vault Enterprise
```

**Setup:**
```bash
# Enable Transit secrets engine
vault secrets enable transit

# Create a key
vault write -f transit/keys/idiomark-identity type=ed25519

# Verify
vault read transit/keys/idiomark-identity
```

**Operations:**
```bash
# Sign
vault write transit/sign/idiomark-identity input=$(echo "hello" | base64)

# Verify
vault write transit/verify/idiomark-identity \
  input=$(echo "hello" | base64) \
  signature=vault:v1:...
```

---

### AWS KMS

Cloud HSM with managed keys.

```bash
IDIOMARK_KEY_PROVIDER=aws-kms
AWS_KMS_REGION=us-east-1
AWS_KMS_KEY_ALIAS=alias/idiomark-identity

# Credentials (or use IAM roles)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

**Setup:**
```bash
# Create key
aws kms create-key \
  --description "Idiomark Identity Key" \
  --key-usage SIGN_VERIFY \
  --key-spec ECC_NIST_P256

# Create alias
aws kms create-alias \
  --alias-name alias/idiomark-identity \
  --target-key-id <key-id>

# Tag for cost tracking
aws kms tag-resource \
  --key-id <key-id> \
  --tags TagKey=Idiomark,TagValue=true
```

**Costs:**
- ~$1/month per key
- ~$0.03 per 10,000 signatures
- ~$0.03 per 10,000 verifications

---

### Azure Key Vault

Microsoft's cloud HSM.

```bash
IDIOMARK_KEY_PROVIDER=azure-kv
AZURE_KEY_VAULT_URL=https://your-vault.vault.azure.net/
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
```

**Setup:**
```bash
# Create Key Vault
az keyvault create \
  --name idiomark-vault \
  --resource-group idiomark-rg \
  --location eastus

# Create service principal
az ad sp create-for-rbac \
  --name idiomark-key-vault \
  --role "Key Vault Crypto User" \
  --scopes /subscriptions/<sub>/resourceGroups/idiomark-rg/providers/Microsoft.KeyVault/vaults/idiomark-vault

# Create key
az keyvault key create \
  --vault-name idiomark-vault \
  --name idiomark-identity \
  --kty EC-HSM \
  --curve P-256
```

---

## Programmatic Usage

### Basic Usage

```typescript
import { createKeyProvider } from '@idiomark/core/crypto/key-provider'

// Create provider (uses IDIOMARK_KEY_PROVIDER env var)
const provider = await createKeyProvider()

// Or specify explicitly
const provider = await createKeyProvider({ type: 'software' })
```

### Key Generation

```typescript
// Ed25519 for signing
const signingKey = await provider.generateKey('ed25519', ['sign', 'verify'])

// secp256k1 for Ethereum compatibility
const ethKey = await provider.generateKey('secp256k1', ['sign', 'verify'])

// AES for encryption
const encryptionKey = await provider.generateKey('aes-256-gcm', ['encrypt', 'decrypt'])
```

### Signing & Verification

```typescript
const data = new TextEncoder().encode('Hello, world!')

// Sign
const result = await provider.sign(signingKey, data)
console.log('Signature:', result.signature)

// Verify
const valid = await provider.verify(signingKey, result.signature, data)
console.log('Valid:', valid)
```

### Encryption & Decryption

```typescript
const plaintext = new TextEncoder().encode('Secret message')

// Encrypt
const encrypted = await provider.encrypt(encryptionKey, plaintext)
console.log('Ciphertext:', encrypted.ciphertext)
console.log('IV:', encrypted.iv)

// Decrypt
const decrypted = await provider.decrypt(encryptionKey, encrypted.ciphertext, encrypted.iv)
console.log('Decrypted:', new TextDecoder().decode(decrypted))
```

---

## Key Migration

Migrate keys from software to HSM:

```typescript
import { migrateToHSM, createMigrationPlan } from '@idiomark/core/crypto/key-provider'

// Plan migration first
const plan = await createMigrationPlan(softwareProvider, hsmProvider)
console.log(plan.description)
console.log('Requires re-signing:', plan.requiresResign)

// Execute migration
const result = await migrateToHSM(legacyKeyPair, hsmProvider)
if (result.success) {
  console.log('New key ID:', result.newKeyRef.id)
  // Re-sign any existing data that used the old key
}
```

---

## Provider Capabilities

| Feature | Software | SoftHSM | YubiKey | Vault | AWS KMS | Azure KV |
|---------|----------|---------|---------|-------|---------|----------|
| Ed25519 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| secp256k1 | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| secp256r1 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| AES-GCM | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Key export | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| FIPS 140-2 | ❌ | ❌ | ✅ | Varies | ✅ | ✅ |
| Touch required | ❌ | ❌ | Optional | ❌ | ❌ | ❌ |

---

## Security Best Practices

### Production Deployment

1. **Never use software provider in production**
   ```bash
   # Ensure HSM is configured
   IDIOMARK_KEY_PROVIDER=aws-kms  # or vault-transit, azure-kv
   ```

2. **Use IAM roles (AWS) or Managed Identity (Azure)**
   - Don't embed credentials in code
   - Rotate access keys regularly

3. **Enable audit logging**
   - AWS KMS: CloudTrail
   - Azure KV: Azure Monitor
   - Vault: Audit logs

4. **Implement key rotation**
   - Rotate keys annually
   - Keep old keys for verification

### YubiKey Security

1. **Enable touch requirement**
   ```bash
   ykman piv touch-policy --cache 9a always
   ```

2. **Use strong PIN**
   ```bash
   ykman piv change-pin -P 123456 -N <complex-pin>
   ```

3. **Enable PUK blocking**
   - YubiKey locks after 3 failed PIN attempts
   - PUK can unlock (keep secure!)

---

## Troubleshooting

### SoftHSM2 not found

```bash
# Check module path
find /usr -name "libsofthsm2.so" 2>/dev/null

# Add to config
SOFTHSM2_MODULE=/usr/lib/x86_64-linux-gnu/softhsm/libsofthsm2.so
```

### YubiKey not detected

```bash
# Check connection
ykman list

# Check PKCS#11 module
find /usr -name "libykcs11.so" 2>/dev/null
```

### AWS KMS access denied

```bash
# Verify credentials
aws sts get-caller-identity

# Check key policy
aws kms get-key-policy --key-id <key-id> --policy-name default
```

---

## Environment Variables Reference

```bash
# Provider selection
IDIOMARK_KEY_PROVIDER=software|softhsm|vault-transit|aws-kms|azure-kv

# SoftHSM2 / YubiKey (PKCS#11)
SOFTHSM2_MODULE=/path/to/pkcs11.so
SOFTHSM2_TOKEN=token-label
SOFTHSM2_PIN=pin
SOFTHSM2_SLOT=0                    # Optional

# HashiCorp Vault
VAULT_ADDR=http://localhost:8200
VAULT_TOKEN=your-token
VAULT_NAMESPACE=namespace          # Optional, Enterprise only

# AWS KMS
AWS_KMS_REGION=us-east-1
AWS_KMS_KEY_ALIAS=alias/idiomark-identity
AWS_ACCESS_KEY_ID=xxx              # Or use IAM roles
AWS_SECRET_ACCESS_KEY=xxx

# Azure Key Vault
AZURE_KEY_VAULT_URL=https://vault.vault.azure.net/
AZURE_TENANT_ID=xxx
AZURE_CLIENT_ID=xxx
AZURE_CLIENT_SECRET=xxx            # Or use Managed Identity
```

---

*Last updated: 2026-02-19*
