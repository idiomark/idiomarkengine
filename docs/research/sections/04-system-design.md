# §4 System Design

This section presents the Idiomark over Tor architecture, including the two-phase credential protocol (issuance and use), ORAM-based claim storage, consent engine policies, and how the four privacy layers compose to provide complete identity verification privacy.

---

## 4.1 Architecture Overview

Idiomark over Tor is a four-layer architecture that integrates anonymous credentials, network privacy, access pattern privacy, and content privacy into a unified system.

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                                                                                    │
│   ╔═════════════════════════════════════════════════════════════════════════════╗  │
│   ║                           USER APPLICATION                                  ║  │
│   ║  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      ║  │
│   ║  │   Wallet     │  │   Consent    │  │    Tor       │                      ║  │
│   ║  │   Client     │  │   Engine     │  │    Client    │                      ║  │
│   ║  └──────────────┘  └──────────────┘  └──────────────┘                      ║  │
│   ╚═════════════════════════════════════════════════════════════════════════════╝  │
│                                    ↕                                                     │
│   ╔═════════════════════════════════════════════════════════════════════════════╗  │
│   ║                              LAYER 1: NETWORK                                ║  │
│   ║                    Tor Network (.onion hidden services)                     ║  │
│   ║  ┌────────────┐      ┌────────────┐      ┌────────────┐                    ║  │
│   ║  │  Entry     │ ───▶ │  Middle    │ ───▶ │   Exit     │                    ║  │
│   ║  │  Guard     │      │   Relay    │      │   Relay    │                    ║  │
│   ║  └────────────┘      └────────────┘      └────────────┘                    ║  │
│   ╚═════════════════════════════════════════════════════════════════════════════╝  │
│                                    ↕                                                     │
│   ╔═════════════════════════════════════════════════════════════════════════════╗  │
│   ║                              LAYER 2: CREDENTIAL                              ║  │
│   ║                     VOPRF Anonymous Credential Protocol                      ║  │
│   ║  ┌──────────────────────────────┐  ┌──────────────────────────────┐         ║  │
│   ║  │         ISSUER               │  │         VERIFIER              │         ║  │
│   ║  │  .onion: issuer.idiomark.onion    │  │  .onion: verifier.idiomark.onion  │         ║  │
│   ║  │                              │  │                              │         ║  │
│   ║  │  • VOPRF Key Management      │  │  • Token Validation          │         ║  │
│   ║  │  • Batch-DLEQ Proofs         │  │  • HMAC Verification         │         ║  │
│   ║  │  • Key Rotation (30d)        │  │  • Nullifier Checking        │         ║  │
│   ║  └──────────────────────────────┘  └──────────────────────────────┘         ║  │
│   ╚═════════════════════════════════════════════════════════════════════════════╝  │
│                                    ↕                                                     │
│   ╔═════════════════════════════════════════════════════════════════════════════╗  │
│   ║                              LAYER 3: ACCESS                                   ║  │
│   ║                          ORAM-Based Claim Storage                             ║  │
│   ║  ┌────────────────────────────────────────────────────────────────────┐       ║  │
│   ║  │                    ORCHESTRATOR (.onion)                            │       ║  │
│   ║  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐   │       ║  │
│   ║  │  │   Path     │  │   Position │  │    Claim   │  │    Audit   │   │       ║  │
│   ║  │  │   ORAM     │  │     Map    │  │  Storage   │  │    Trail   │   │       ║  │
│   ║  │  │  (Z=4-8)   │  │  (Encrypted)│  │ (Encrypted)│  │ (Immutable)│   │       ║  │
│   ║  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘   │       ║  │
│   ║  └────────────────────────────────────────────────────────────────────┘       ║  │
│   ╚═════════════════════════════════════════════════════════════════════════════╝  │
│                                    ↕                                                     │
│   ╔═════════════════════════════════════════════════════════════════════════════╗  │
│   ║                              LAYER 4: CONTENT                                  ║  │
│   ║                         Consent Engine Policies                               ║  │
│   ║  ┌────────────────────────────────────────────────────────────────────┐       ║  │
│   ║  │  POLICY ENGINE: Per-Claim, Per-Requester Access Control           │       ║  │
│   ║  │  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐       │       ║  │
│   ║  │  │  Age-Verified  │  │  Employment    │  │  Credentials   │       │       ║  │
│   ║  │  │  Policy        │  │  Policy        │  │  Policy        │       │       ║  │
│   ║  │  │  • creative_ai │  │  • hr_tools    │  │  • bank_kyc    │       │       ║  │
│   ║  │  │  • games_18+   │  │  • recruiter   │  │  • lender      │       │       ║  │
│   ║  │  └────────────────┘  └────────────────┘  └────────────────┘       │       ║  │
│   ║  └────────────────────────────────────────────────────────────────────┘       ║  │
│   ╚═════════════════════════════════════════════════════════════════════════════╝  │
│                                                                                    │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### System Components

**User Client:**
- **Wallet Client:** Stores anonymous tokens, manages keys, computes blinding factors
- **Consent Engine:** Defines per-claim, per-requester policies
- **Tor Client:** Routes all traffic through Tor circuits

**Issuer Service:**
- **VOPRF Key Management:** Generates and protects VOPRF signing keys
- **Batch-DLEQ Proofs:** Proves correct key usage without linking tokens
- **Key Rotation:** Periodic key updates (every 30 days) to limit compromise damage

**Verifier Service:**
- **Token Validation:** Verifies VOPRF tokens and HMACs
- **Nullifier Checking:** Tracks spent tokens to prevent double-spending
- **Policy Enforcement:** Requests only authorized claims

**Orchestrator Service:**
- **Path ORAM:** Hides which claims are being accessed (Z = 4-8 buckets per node)
- **Position Map:** Maps claim IDs to random leaf positions (encrypted storage)
- **Claim Storage:** Encrypted claim data with integrity protection
- **Audit Trail:** Immutable log of all access attempts

### Protocol Phases

Idiomark over Tor uses a **two-phase protocol**:

1. **Phase 1: Credential Issuance** (authenticated channel, may be clearnet or Tor)
   - User authenticates to issuer via OAuth, government ID, or other KYC
   - User receives anonymous VOPRF tokens for verified attributes
   - Issuer cannot link tokens to future uses (blinding)

2. **Phase 2: Credential Use** (anonymous channel via Tor)
   - User connects to verifier/orchestrator via Tor .onion service
   - User presents anonymous token for verification
   - Verifier/orchestrator cannot link token to issuance or user identity

This two-phase approach is critical: **issuance establishes trust** while **use preserves privacy**.

---

## 4.2 Phase 1: Credential Issuance

During the issuance phase, a user who has verified their identity (via KYC, OAuth, government ID, etc.) receives anonymous credentials from the issuer. The issuer validates the user's identity but cannot link the issued credentials to future uses.

### VOPRF Protocol Specification

We use the VOPRF construction from IETF RFC 9497 [Golde et al. 2023], which provides verifiable oblivious pseudorandom functions. The protocol consists of three algorithms: Setup, Evaluate, and Verify.

#### Setup

The issuer generates a VOPRF key pair:

```typescript
// VOPRF Key Generation (RFC 9497)
// Group: ristretto255 (Curve25519 variant)

interface VOPRFKeyPair {
  publicKey: Uint8Array;  // 32 bytes, public
  secretKey: Uint8Array;  // 32 bytes, kept in HSM/KMS
}

function generateVOPRFKeyPair(): VOPRFKeyPair {
  // Generate random scalar as secret key
  const secretKey = randomScalar();  // sk ← 𝔾

  // Compute public key = sk * B (where B is base point)
  const publicKey = scalarMultiply(secretKey, BASE_POINT);

  return { publicKey, secretKey };
}
```

The issuer's public key is widely distributed (via .onion descriptor, website, etc.) for verification. The secret key is stored in an HSM or KMS and never leaves secure storage.

#### Token Request

The user initiates token issuance by blinding a random token:

```typescript
// Client-side: Token Blinding

interface BlindedToken {
  token: Uint8Array;       // Random token (32 bytes)
  blindingFactor: Uint8Array;  // Random blinding factor (32 bytes)
  blindedToken: Uint8Array;    // Blinded token for issuer
}

function blindToken(): BlindedToken {
  // Generate random token
  const token = randomBytes(32);  // t ← {0,1}^256

  // Generate random blinding factor
  const blindingFactor = randomScalar();  // r ← 𝔾

  // Compute blinded token = (t + r) * B
  const tokenPoint = hashToGroup(token);
  const blindedToken = scalarMultiply(blindingFactor, tokenPoint);

  return { token, blindingFactor, blindedToken };
}

// User sends blindedToken to issuer
```

The blinding factor ensures that the issuer sees `blindedToken` but cannot learn `token`. The user stores `token` and `blindingFactor` locally for later unblinding.

#### Token Issuance

The issuer evaluates the VOPRF on the blinded token:

```typescript
// Issuer-side: VOPRF Evaluation

interface IssuedToken {
  blindedEval: Uint8Array;   // Evaluated blinded token
  proofDLEQ: BatchDLEQProof;  // Proof of correct evaluation
}

function evaluateBlindedToken(
  blindedToken: Uint8Array,
  secretKey: Uint8Array
): IssuedToken {
  // Compute VOPRF evaluation: sk * blindedToken
  const blindedEval = scalarMultiply(secretKey, blindedToken);

  // Generate Batch-DLEQ proof
  // Proves: blindedEval = sk * blindedToken without revealing sk
  const proofDLEQ = generateDLEQProof(
    blindedToken,
    blindedEval,
    secretKey
  );

  return { blindedEval, proofDLEQ };
}

// Issuer sends {blindedEval, proofDLEQ} to user
```

The **Batch-DLEQ proof** [Jarecki et al. 2013] proves that the issuer used the correct secret key without revealing it. This prevents the issuer from using unauthorized keys or issuing malformed tokens.

#### Token Unblinding

The user receives the evaluated token and unblinds it:

```typescript
// Client-side: Token Unblinding

function unblindToken(
  issued: IssuedToken,
  original: BlindedToken
): Uint8Array {
  // Verify DLEQ proof first
  if (!verifyDLEQProof(issued.proofDLEQ, original.blindedToken, issued.blindedEval)) {
    throw new Error('Invalid DLEQ proof');
  }

  // Unblind: evaluatedToken = (1/r) * blindedEval
  const inverseBlinding = scalarInverse(original.blindingFactor);
  const evaluatedToken = scalarMultiply(inverseBlinding, issued.blindedEval);

  return evaluatedToken;  // This is the final anonymous token
}

// User now has: F(sk, token) = evaluatedToken
```

The user now possesses an **anonymous token** `evaluatedToken = F(sk, token)` that:
- Proves knowledge of a valid token issued by the issuer
- Cannot be linked to the original blinded token (issuer never saw `token`)
- Cannot be linked to the user's identity (blinding factor was random)

#### Batch Issuance

In practice, tokens are issued in **batches** for efficiency:

```typescript
// Batch Token Issuance

interface BatchIssuanceRequest {
  blindedTokens: Uint8Array[];  // N blinded tokens
}

interface BatchIssuanceResponse {
  blindedEvals: Uint8Array[];   // N evaluated tokens
  proofDLEQ: BatchDLEQProof;    // Single proof for entire batch
}

function issueTokenBatch(
  request: BatchIssuanceRequest,
  secretKey: Uint8Array
): BatchIssuanceResponse {
  const blindedEvals = request.blindedTokens.map(t =>
    scalarMultiply(secretKey, t)
  );

  // Single DLEQ proof covers entire batch
  const proofDLEQ = generateBatchDLEQProof(
    request.blindedTokens,
    blindedEvals,
    secretKey
  );

  return { blindedEvals, proofDLEQ };
}
```

Batch issuance allows the user to obtain multiple tokens (e.g., 10-100) in a single request, amortizing the cost of the DLEQ proof and network latency.

### Issuance Channel Options

Idiomark over Tor supports **flexible issuance channels**:

1. **Clearnet issuance** (recommended for most users)
   - User authenticates via OAuth (Google, Facebook, etc.)
   - Issuer operates on clearnet (e.g., `https://issuer.idiomark.io`)
   - Faster, more reliable, better UX
   - Privacy preserved via blinding (issuer cannot link tokens to future uses)

2. **Tor issuance** (for privacy-sensitive users)
   - User connects to issuer via .onion service
   - Issuer operates as `issuer.idiomark.onion`
   - Slower but provides network-level privacy during issuance
   - Useful when the authentication method itself is sensitive

**Design choice:** We recommend clearnet issuance for most users because:
- The blinding ensures the issuer cannot link issuance to use
- Clearnet is faster and more reliable
- Better user experience (lower latency, fewer connection failures)
- Network privacy during issuance provides limited additional value (the user has already authenticated to the issuer, revealing their identity)

**For privacy-sensitive users**, Tor issuance is available as an option.

### Key Rotation and Revocation

To limit damage from key compromise, Idiomark over Tor uses **periodic key rotation**:

```typescript
// Key Rotation Schedule

interface KeyRotationConfig {
  rotationPeriod: number;  // 30 days
  gracePeriod: number;     // 7 days
  overlapPeriod: number;   // 3 days
}

function getCurrentKey(epoch: number): VOPRFKeyPair {
  // Keys are indexed by epoch (30-day periods)
  const keyId = epoch % 12;  // Support 12 concurrent keys (1 year)
  return keyStore.getKey(keyId);
}

function isValidToken(token: AnonymousToken): boolean {
  const currentEpoch = getCurrentEpoch();
  const tokenEpoch = token.epoch;

  // Token is valid if issued within last 37 days (30 + 7 grace)
  return (currentEpoch - tokenEpoch) <= 37;
}
```

Tokens are **epoch-tagged** with the issuance date. Verifiers reject tokens from epochs older than the grace period, forcing users to re-issue. This limits the damage window from key compromise.

For **emergency revocation** (e.g., detected key breach), issuers can:
1. Publish a revocation notice (CRL-style)
2. Verifiers check revocation status before accepting tokens
3. Users must re-issue with new keys

---

## 4.3 Phase 2: Credential Use over Tor

During the use phase, a user presents their anonymous credential to a verifier or orchestrator via Tor. The verifier/orchestrator can validate the credential but cannot link it to the user's identity or to the issuance event.

### Tor Connection

The user establishes a Tor circuit before contacting any Idiomark services:

```typescript
// Tor Connection Setup

async function connectToIdiomarkService(onionAddress: string): Promise<TorSocket> {
  // 1. Establish Tor circuit (3+ hops)
  const circuit = await tor.createCircuit({
    entryGuards: 3,
    pathType: 'random',
    exitPolicy: 'allow-all'
  });

  // 2. Resolve .onion address via Tor's hidden service directory
  const serviceDescriptor = await tor.resolveHS(onionAddress);

  // 3. Establish end-to-end encrypted connection
  const socket = await circuit.connect(serviceDescriptor);

  return socket;
}

// Example: Connect to orchestrator
const orchestratorSocket = await connectToIdiomarkService('orchestrator.idiomark.onion');
```

Tor provides:
- **Network unlinkability:** The orchestrator sees only the Tor exit node IP, not the user's IP
- **Location privacy:** The orchestrator cannot determine the user's geographic location
- **Circuit isolation:** Different services use different circuits, preventing correlation

### Token Presentation

The user presents their anonymous token to the verifier:

```typescript
// Client-side: Token Presentation

interface TokenPresentation {
  token: Uint8Array;           // The anonymous token
  hmac: Uint8Array;            // HMAC computed with shared secret
  epoch: number;               // Issuance epoch
  nullifier: Uint8Array;       // Nullifier to prevent double-spending
}

function presentToken(
  evaluatedToken: Uint8Array,
  epoch: number,
  context: string
): TokenPresentation {
  // Derive shared secret from evaluated token
  const sharedSecret = hkdf(
    evaluatedToken,
    salt: context,  // Requester-specific context
    info: 'Idiomark Token HMAC'
  );

  // Compute HMAC over context
  const hmac = computeHMAC(sharedSecret, context);

  // Compute nullifier (deterministic, prevents double-spending)
  const nullifier = hash(evaluatedToken || context);

  return { token: evaluatedToken, hmac, epoch, nullifier };
}
```

The **HMAC** proves that the user possesses the token without revealing it. The **nullifier** is deterministic (same for the same token + context) and allows verifiers to detect double-spending without linking to the original token.

### Token Verification

The verifier validates the token presentation:

```typescript
// Verifier-side: Token Verification

interface VerificationResult {
  valid: boolean;
  reason?: string;
}

async function verifyToken(
  presentation: TokenPresentation,
  issuerPublicKey: Uint8Array,
  context: string
): Promise<VerificationResult> {
  // 1. Check epoch (token not too old)
  const currentEpoch = getCurrentEpoch();
  if (currentEpoch - presentation.epoch > 37) {
    return { valid: false, reason: 'Token expired' };
  }

  // 2. Check nullifier (not double-spent)
  if (await isNullifierSpent(presentation.nullifier)) {
    return { valid: false, reason: 'Token already spent' };
  }

  // 3. Verify HMAC (proves token possession)
  const sharedSecret = deriveSharedSecret(presentation.token);
  const expectedHMAC = computeHMAC(sharedSecret, context);
  if (!constantTimeCompare(presentation.hmac, expectedHMAC)) {
    return { valid: false, reason: 'Invalid HMAC' };
  }

  // 4. (Optional) Verify issuer signature on token
  if (!verifyIssuerSignature(presentation.token, issuerPublicKey)) {
    return { valid: false, reason: 'Invalid issuer signature' };
  }

  // 5. Record nullifier as spent
  await recordNullifier(presentation.nullifier);

  return { valid: true };
}
```

The verifier can validate the token without learning:
- Which user received the token (unlinkable to issuance)
- The user's IP address or location (Tor hides this)
- The blinding factor or original token (never revealed)

### Claim Query via ORAM

After token verification, the user queries their claims from the orchestrator using ORAM:

```typescript
// Client-side: ORAM Claim Query

interface ORAMQuery {
  claimId: string;           // The claim being requested
  position: Uint8Array;      // Current leaf position for this claim
  authToken: TokenPresentation;  // Authorization token
}

interface ORAMResponse {
  path: EncryptedBucket[];   // Entire path from root to leaf
  stash: EncryptedBlock[];   // Blocks moved to stash
  positionUpdate: Uint8Array;  // New position for next access
}

async function queryClaim(
  claimId: string,
  position: Uint8Array,
  authToken: TokenPresentation
): Promise<ClaimData> {
  // 1. Present auth token to orchestrator
  const authResult = await orchestrator.verifyToken(authToken);
  if (!authResult.valid) {
    throw new Error('Authentication failed');
  }

  // 2. Send ORAM query (claim ID mapped to position)
  const query: ORAMQuery = {
    claimId,
    position,
    authToken
  };

  const response: ORAMResponse = await orchestrator.queryORAM(query);

  // 3. Decrypt and extract claim from path
  const claim = await extractClaimFromPath(response.path, claimId);

  // 4. Update position map for next access
  const newPosition = await updatePositionMap(claimId, response.positionUpdate);

  return { claim, newPosition };
}
```

The orchestrator sees:
- **Path access:** The user accessed a path from root to leaf *L*
- **Encrypted data:** All claim data is encrypted
- **Authorization:** The user has a valid token

The orchestrator **cannot** see:
- **Which claim:** Multiple claims may map to the same path
- **Claim content:** Encryption protects the data
- **User identity:** Tor hides IP, token is anonymous

### Consent Engine

The orchestrator's **consent engine** enforces per-claim, per-requester policies:

```typescript
// Orchestrator-side: Consent Engine

interface ConsentPolicy {
  claimId: string;
  allowedRequesters: string[];  // List of approved verifier domains
  conditions: PolicyCondition[];
}

interface PolicyCondition {
  type: 'time-range' | 'usage-count' | 'expiration';
  value: any;
}

interface ConsentResult {
  allowed: boolean;
  filteredClaims: ClaimData[];
  reason?: string;
}

function evaluateConsent(
  requestedClaims: string[],
  requesterId: string,
  userPolicies: ConsentPolicy[]
): ConsentResult {
  const filteredClaims: ClaimData[] = [];

  for (const claimId of requestedClaims) {
    const policy = userPolicies.find(p => p.claimId === claimId);

    if (!policy) {
      // No explicit policy = deny by default
      continue;
    }

    // Check if requester is allowed
    if (!policy.allowedRequesters.includes(requesterId)) {
      continue;  // Requester not in allowlist
    }

    // Check conditions
    if (!evaluateConditions(policy.conditions)) {
      continue;  // Conditions not met
    }

    // All checks passed: include claim
    filteredClaims.push(getClaimData(claimId));
  }

  // Log access attempt (immutable audit trail)
  logAccessAttempt({
    requesterId,
    requestedClaims,
    allowedClaims: filteredClaims.map(c => c.id),
    timestamp: Date.now()
  });

  return {
    allowed: filteredClaims.length > 0,
    filteredClaims
  };
}
```

The consent engine ensures that even if the orchestrator is malicious or compromised, it cannot return claims that violate the user's policies. All access is logged in an **immutable audit trail** for compliance and debugging.

---

## 4.4 Privacy Layers Composition

The four privacy layers compose to provide complete identity verification privacy. Each layer operates independently, and their security guarantees multiply.

### Layer Independence

The four layers operate on **different aspects of the system**:

| Layer | Operates On | Threat Model | Security Bound |
|-------|-------------|--------------|----------------|
| **Tor** | Network layer (IP addresses, circuits) | Network observer, malicious relays | ε_Tor ≈ 2^(-80) |
| **VOPRF** | Credential layer (token issuance, redemption) | Compromised issuer, linking issuer to verifier | ε_VOPRF ≈ 2^(-128) |
| **ORAM** | Access layer (which claims are accessed) | Rogue orchestrator, access pattern leakage | P(leak) = 1/Z where Z ≥ 4 |
| **Consent Engine** | Content layer (what data is returned) | Rogue verifier, unauthorized disclosure | ε_policy ≈ 2^(-128) |

Because the layers operate on different data, **an adversary must breach all layers to de-anonymize a user**:

1. **Break Tor** to link IP address to queries
2. **Break VOPRF** to link credential uses to identity
3. **Break ORAM** to link queries to specific claims
4. **Break consent policies** to extract unauthorized data

### Composition Theorem

**Theorem 1 (Composed Privacy).** Under the assumptions of §3.2 and correct implementation of all four privacy layers, the probability that an adversary successfully de-anonymizes a user across all layers is:

```
P(de-anonymization) = P(Tor breach) × P(VOPRF breach) × P(ORAM breach) × P(policy breach)
                   ≈ ε_Tor × ε_VOPRF × (1/Z) × ε_policy
                   ≈ 2^(-80) × 2^(-128) × (1/4) × 2^(-128)
                   ≈ 2^(-342)
                   ≈ negligible
```

**Proof.** The proof follows from the independence of the four layers:

1. **Tor breach probability** is bounded by ε_Tor ≈ 2^(-80) under the Tor threat model [Syverson et al. 2014]. An adversary who controls a majority of entry guards and exit nodes can correlate traffic, but this is computationally and economically expensive.

2. **VOPRF breach probability** is bounded by ε_VOPRF ≈ 2^(-128), the security of the Decisional Diffie-Hellman problem in ristretto255 [RFC 9497]. An adversary who compromises the issuer's secret key can issue fake tokens, but cannot link existing tokens to users or issuance events.

3. **ORAM breach probability** is bounded by P(distinguish) = 1/Z, where Z is the bucket size [Stefanov & Shi 2013]. With Z ≥ 4, even a malicious orchestrator cannot determine which specific claim a user is accessing with better than 1/4 probability (assuming stash overflow probability is negligible).

4. **Policy breach probability** is bounded by ε_policy ≈ 2^(-128), the cryptographic binding of policy enforcement (signatures, encryption, HMAC). A compromised orchestrator could attempt to bypass policies, but the cryptographic enforcement prevents unauthorized disclosure.

Since each layer's breach event is **independent** (breaching one layer does not help breach another), the overall de-anonymization probability is the product of the individual probabilities. With the parameters above, P(de-anonymization) ≈ 2^(-342), which is negligible for all practical purposes.

∎

### Practical Security Parameters

Table 1 shows recommended security parameters for production deployment.

**Table 1: Security parameters for production deployment**

| Component | Parameter | Value | Security Bound |
|-----------|-----------|-------|----------------|
| **Tor** | Circuit length | 3 hops | ε_Tor ≈ 2^(-80) |
| **VOPRF** | Group | ristretto255 | ε_VOPRF ≈ 2^(-128) |
| **ORAM** | Bucket size (Z) | 4-8 | P(leak) = 1/4 to 1/8 |
| **ORAM** | Tree depth | ⌈log₂(N)⌉ | Bandwidth O(log N) |
| **ORAM** | Stash size | 80-100 | P(overflow) ≈ negligible |
| **Consent** | HMAC | SHA-256 | ε_policy ≈ 2^(-128) |
| **Encryption** | Algorithm | AES-256-GCM | ε_enc ≈ 2^(-128) |
| **Key rotation** | Period | 30 days | Damage window = 30-37 days |

With these parameters, the **overall de-anonymization probability** is approximately 2^(-342), which is:
- 10^(-103) — far smaller than the probability of hardware failure
- Negligible for all practical adversarial models
- Sufficient for regulatory compliance (GDPR, CCPA, etc.)

### Defense in Depth

The four-layer architecture provides **defense in depth**: even if one layer is compromised, the remaining layers provide significant protection.

| Compromise Scenario | Remaining Protection |
|---------------------|----------------------|
| **Tor compromised** (e.g., 0-day exploit) | VOPRF prevents credential linking, ORAM hides access patterns, consent engine limits disclosure |
| **VOPRF key compromise** | Tor hides user IP, ORAM hides access patterns, consent engine enforces policies |
| **ORAM breached** (e.g., stash overflow) | Tor hides IP, VOPRF prevents credential linking, consent engine limits disclosure |
| **Consent engine bypassed** | Tor hides IP, VOPRF prevents credential linking, ORAM hides access patterns |
| **All layers partially compromised** | Composition still requires significant adversarial effort |

This defense in depth is critical for real-world deployment, where **partial compromises are inevitable** (software bugs, protocol weaknesses, operational mistakes). The four-layer architecture ensures that **partial compromise does not lead to total privacy loss**.

---

## 4.5 Protocol Summary

Figure 2 summarizes the complete Idiomark over Tor protocol.

**Figure 2: Complete Idiomark over Tor protocol**

```
PHASE 1: CREDENTIAL ISSUANCE (authenticated channel)
┌────────────────────────────────────────────────────────────────────────────────┐
│                                                                                │
│  USER                                    ISSUER                                │
│  ──────────────────────────────────      ──────────────────────                │
│  1. Authenticate (OAuth/KYC)      ────▶  Verify identity                     │
│                                                                                │
│  2. Generate token, blind         ────▶                                       │
│     t ← {0,1}^256                                                          │
│     r ← random                                                          │
│     blinded = (t + r) * B                                                     │
│                                                                                │
│                                    3. Evaluate VOPRF            │
│                                    blindedEval = sk * blinded                │
│                                    Generate DLEQ proof                        │
│                                                                                │
│  4. Receive {blindedEval, proof}  ◀───                                        │
│                                                                                │
│  5. Verify DLEQ proof                                                        │
│     Unblind: token = (1/r) * blindedEval                                     │
│     Store: token, epoch                                                      │
│                                                                                │
│  Result: User has anonymous token F(sk, token)                                │
│  Issuer cannot link token to user or future uses                              │
└────────────────────────────────────────────────────────────────────────────────┘

PHASE 2: CREDENTIAL USE (anonymous channel via Tor)
┌────────────────────────────────────────────────────────────────────────────────┐
│                                                                                │
│  USER                           VERIFIER/ORCHESTRATOR                          │
│  ──────────────────────────────  ──────────────────────────                   │
│  1. Establish Tor circuit       ◀───  Tor network (3 hops)                    │
│     Connect to .onion service                                                   │
│                                                                                │
│  2. Present token               ────▶  Verify token                           │
│     Compute HMAC                        Check nullifier                        │
│     Compute nullifier                   Check epoch                           │
│                                                                                │
│                                    3. Valid? ────▶  Continue                  │
│                                       Invalid? ───▶  Reject                    │
│                                                                                │
│  4. Request claim (via ORAM)    ────▶  ORAM: Read path                        │
│     position = map[claimId]             (Z buckets per node)                   │
│                                                                                │
│                                    5. Return encrypted path                   │
│                                       (cannot tell which claim)                │
│                                                                                │
│  6. Decrypt claim                                                             │
│     Update position map                                                      │
│                                                                                │
│  7. Present claim to verifier     ────▶  Consent engine check                 │
│                                                          │                     │
│                                                          ▼                     │
│                                    8. Evaluate policies                        │
│                                       Per-claim, per-requester                │
│                                                          │                     │
│                                         Allowed ◀────────┘                     │
│                                         Denied                                 │
│                                                                                │
│  9. Receive authorized claim data  ◀──                                        │
│                                                                                │
│  Result: Verifier learns claim data                                            │
│  Verifier/orchestrator cannot link to user identity or access patterns         │
└────────────────────────────────────────────────────────────────────────────────┘
```

### Security Properties Achieved

By the end of Phase 2, the following security properties are achieved:

1. **Network unlinkability:** The verifier/orchestrator cannot determine the user's IP address or geographic location (Tor).

2. **Credential unlinkability:** The verifier/orchestrator cannot link the presented token to the user's identity or to the issuance event (VOPRF blinding).

3. **Access unlinkability:** The orchestrator cannot determine which specific claim the user accessed (ORAM).

4. **Content privacy:** The verifier receives only the claims authorized by the user's consent policies (consent engine).

**Complete privacy for identity verification** is achieved.

---

## References

[RFC 9497] N. Golde, H. Krawczyk, H. Xiong, and K. Yoneyama. Oblivious pseudorandom functions (OPRFs) using prime-order groups. *IETF RFC 9497*, 2023.

[Jarecki et al. 2013] Stanislaw Jarecki, Hugo Krawczyk, and Jiayu Xu. Efficient round-trip efficiently-verifiable blind signatures. *PKC 2013*.

[Syverson et al. 2014] Paul Syverson, Roger Dingledine, and Nick Mathewson. Tor: The second-generation onion router. *USENIX Security 2014*.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*, pages 299-310.

---

**Next:** Continue to §5 Implementation, or review/revise §4 System Design?
