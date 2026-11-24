# DNS-Idiomark Record Format Specification

**Version:** 1.0
**Status:** Draft
**Date:** 2026-02-21

---

## Overview

This specification defines the DNS record format for resolving `idiomark://` addresses via DNS infrastructure.

## Record Type

- **Type:** TXT (Text Record)
- **Naming:** `_idiomark._tcp.<entity-id>.<domain>`
- **TTL:** 300 seconds (5 minutes) recommended

## Record Structure

```
v=idiomark1; \
id=<did-identifier>; \
s3=<s3-endpoint>; \
ipfs=<ipfs-cid>; \
consent=<consent-policy-url>; \
ver=<version>; \
sig=<ed25519-signature>
```

## Fields

| Field | Required | Description | Example |
|-------|----------|-------------|---------|
| `v` | Yes | Protocol version | `idiomark1` |
| `id` | Yes | DID identifier | `did:idiomark:usr_abc123` |
| `s3` | No | Primary S3 endpoint | `s3://idiomark-cloud/usr_abc123_v7.idiomark` |
| `ipfs` | No | Backup IPFS CID | `bafybeihdwdcefgh...` |
| `consent` | Yes | Consent policy URL | `https://consent.idiomark.cloud/usr_abc123` |
| `ver` | Yes | Idiomark file version | `v7` |
| `sig` | Yes | Ed25519 signature | `a7f3c...2e9b` |

## Signature

The signature covers the concatenation of all fields except `sig` itself:

```
SIGNATURE_INPUT = v + id + s3 + ipfs + consent + ver
SIGNATURE = Ed25519_Sign(PRIVATE_KEY, SIGNATURE_INPUT)
```

## Example DNS Record

```dns
; BIND format
_idiomark._tcp.usr_abc123.idiomark.cloud. 300 IN TXT \
  "v=idiomark1;id=did:idiomark:usr_abc123;s3=s3://idiomark-cloud/usr_abc123_v7.idiomark;ipfs=bafybeihdwdcefgh4q6d5vkxsjcxqy2d7pnx2jr4nndpdzsvu4n2zhwi6dhy;consent=https://consent.idiomark.cloud/usr_abc123;ver=v7;sig=a7f3c8b2d4e1f9a6c3e5b7d8a2f1c4e9b6d3a7f2c8b4e1d9f6a3c7e5b8d2f4a9c"

; Zone file example
$ORIGIN idiomark.cloud.
_idiomark._tcp.usr_abc123 300 TXT "v=idiomark1;id=did:idiomark:usr_abc123;s3=..."
```

## Resolution Flow

```
1. Query: _idiomark._tcp.usr_abc123.idiomark.cloud IN TXT
2. Response: TXT record with endpoints and metadata
3. Validate: Verify signature against known public key
4. Fetch: Retrieve .idiomark file from primary endpoint (S3)
5. Fallback: Try IPFS if S3 fails
6. Consent: Apply consent policy from consent URL
```

## DNSSEC Integration

For secure resolution, DNSSEC should be used:

```
_idiomark._tcp.usr_abc123.idiomark.cloud. 300 IN TXT "..." RRSIG DNSKEY 5 3 300 20260221000000 20260201000000 12345 idiomark.cloud. AAABBBCCC...
```

## Caching Strategy

| Cache Layer | TTL | Invalidated By |
|-------------|-----|----------------|
| Browser/DNS | 300s | TTL expiration |
| Recursive Resolver | 300s | TTL expiration |
| Edge CDN | 60s | Claim version change |
| Consent Policy | 300s | Policy update |

## Security Considerations

1. **Signature Verification:** Clients MUST verify the Ed25519 signature
2. **HTTPS for Claims:** Storage endpoints MUST use HTTPS
3. **Consent Policy:** MUST be fetched over TLS
4. **DNSSEC:** RECOMMENDED for production deployments

## Future Extensions

- Additional storage types (Arweave, Filecoin)
- Multiple consent policies (per-region)
- Federation endpoints (corporate nodes)
- Version history endpoints

---

## Appendix: Test Records

```
; Test record 1 - S3 only
_idiomark._tcp.test1.idiomark.cloud. 300 IN TXT \
  "v=idiomark1;id=did:idiomark:test1;s3=s3://test.idiomark.cloud/test1.idiomark;consent=https://consent.idiomark.cloud/test1;ver=v1;sig=test123"

; Test record 2 - S3 + IPFS
_idiomark._tcp.test2.idiomark.cloud. 300 IN TXT \
  "v=idiomark1;id=did:idiomark:test2;s3=s3://test.idiomark.cloud/test2.idiomark;ipfs=bafybeig7c7d;consent=https://consent.idiomark.cloud/test2;ver=v1;sig=test456"

; Test record 3 - Invalid signature (for testing)
_idiomark._tcp.test3.idiomark.cloud. 300 IN TXT \
  "v=idiomark1;id=did:idiomark:test3;s3=s3://test.idiomark.cloud/test3.idiomark;consent=https://consent.idiomark.cloud/test3;ver=v1;sig=badsig"
```
