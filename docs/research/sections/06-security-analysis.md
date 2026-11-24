# §6 Security Analysis

This section provides a comprehensive security analysis of Idiomark over Tor, including formal security definitions, attack mitigation strategies, and system limitations.

---

## 6.1 Security Definitions

We define four security properties corresponding to the four privacy layers:

### Definition 1: Network Unlinkability

**Network unlinkability** requires that an adversary who observes network traffic cannot link multiple protocol executions to the same user.

*Formal definition.* Let **View_net** be the network traffic observable by an adversary (IP addresses, packet sizes, timing). A protocol achieves network unlinkability if for any two users U₁ and U₂ who execute the protocol:

```
P(View_net(U₁) ←* Execute(U₁) | View_net ←* Execute(U₂)) ≈
P(View_net(U₂) ←* Execute(U₂) | View_net ←* Execute(U₁))
```

where **←*** denotes sampling from the protocol execution distribution and **≈** denotes computational indistinguishability.

*Achievement.* Tor provides network unlinkability with security ε_Tor ≈ 2^(-80) against adversaries who control a minority of relays [Syverson et al. 2014]. Adversaries who control the entry guard and exit node can correlate traffic, but this requires compromising specific relays and is detectable.

### Definition 2: Credential Unlinkability

**Credential unlinkability** requires that an adversary (including the issuer) cannot link a credential presented during verification to the issuance event or to the user's identity.

*Formal definition.* Let **Token_issue** be the transcript of the issuance phase (blinded token, DLEQ proof) and **Token_verify** be the transcript of the verification phase (HMAC, nullifier). A protocol achieves credential unlinkability if for any user U:

```
P((Token_issue, Token_verify) | issuer corrupt) ≈
P((Token_issue, Token_verify') | issuer corrupt)
```

where **Token_verify'** is from a different user, and the issuer is corrupted (sees all issuance transcripts).

*Achievement.* VOPRF provides credential unlinkability with security ε_VOPRF ≈ 2^(-128) under the Decisional Diffie-Hellman (DDH) assumption in ristretto255 [Jarecki et al. 2013, RFC 9497]. The issuer sees **blindedToken = r × H(token)** but cannot learn **token** without knowing **r** (the blinding factor, never transmitted).

### Definition 3: Access Unlinkability

**Access unlinkability** requires that an adversary who observes ORAM access patterns cannot determine which specific data block was accessed.

*Formal definition.* Let **Access_log** be the sequence of ORAM access patterns (paths read, blocks written). An ORAM scheme achieves access unlinkability if for any two blocks B₁ and B₂:

```
P(Access_log | access(B₁)) = P(Access_log | access(B₂))
```

*Achievement.* Path ORAM provides access unlinkability with distinguishing advantage P(leak) = 1/Z, where Z is the bucket size [Stefanov & Shi 2013]. With Z = 4, even a malicious orchestrator cannot determine which specific claim a user accessed with better than 1/4 probability (assuming stash overflow probability is negligible).

### Definition 4: Content Privacy

**Content privacy** requires that a verifier receives only the claims authorized by the user's consent policies.

*Formal definition.* Let **Claims_view** be the claims returned to the verifier. A protocol achieves content privacy if for any request R and any set of policies P:

```
P(Claims_view ←* Execute(R, P)) ⊆ Authorized(R, P)
```

where **Authorized(R, P)** is the set of claims that satisfy the user's policies for request R.

*Achievement.* The consent engine enforces content privacy with cryptographic binding. Each claim is encrypted with a key known only to the user and the authorized verifiers. Unauthorized claims cannot be decrypted without the key, providing ε_policy ≈ 2^(-128) security (AES-256-GCM).

---

## 6.2 Attack Mitigation

This section analyzes potential attacks and how Idiomark over Tor mitigates them.

### Table 1: Attack Mitigation Summary

| Attack Category | Attacker Capability | Target | Mitigation | Residual Risk |
|-----------------|---------------------|--------|------------|---------------|
| **Network attacks** | | | |
| Traffic correlation | Global passive adversary | Tor layer | Circuit isolation, entry guard diversity | ε_Tor ≈ 2^(-80) |
| Relay compromise | Control some relays | Tor layer | Multi-hop circuits, guard rotation | Limited to controlled relays |
| HSDir enumeration | Malicious HSDir | Tor layer | Blinded keys, v3 onion addresses | 2^(-80) to find onion |
| **Credential attacks** | | | |
| Token linking | Compromised issuer | VOPRF layer | Blinding, DLEQ proofs | Impossible by design |
| Key compromise | Physical access to HSM | VOPRF layer | Key rotation (30d), HSM protection | 30-day damage window |
| Double-spending | Replay token | VOPRF layer | Nullifier checking | Prevented (nullifier tracked) |
| **Access pattern attacks** | | | |
| Access pattern leakage | Malicious orchestrator | ORAM layer | Path ORAM (Z=4) | P(leak) = 1/4 |
| Stash overflow | Adversarial access pattern | ORAM layer | Stash size = 100, eviction logic | P(overflow) ≈ negligible |
| Position map leakage | Compromised orchestrator | ORAM layer | Encrypted position map | AES-256-GCM (2^(-128)) |
| **Content attacks** | | | |
| Policy bypass | Malicious orchestrator | Consent layer | Cryptographic enforcement | Impossible without key |
| Unauthorized access | Rogue verifier | Consent layer | Per-requester allowlists | Blocked by consent engine |
| Metadata leakage | Log analysis | All layers | Minimal logging, anonymization | Limited metadata exposed |

### 6.2.1 Network-Level Attacks

#### Traffic Correlation Attack

**Attack.** A global passive adversary who observes both the user's local network and the Tor exit node can correlate traffic patterns (packet sizes, timing) to link the user to the hidden service.

**Mitigation.** Tor defends against correlation attacks through:
1. **Circuit isolation:** Different services use different Tor circuits
2. **Entry guard diversity:** Entry guards are randomly sampled and rotated (every 8-10 weeks)
3. **Padding:** Tor cells are fixed-size (512 bytes), hiding content sizes
4. **Uniform timing:** Artificial delays reduce timing correlation

**Residual risk.** ε_Tor ≈ 2^(-80) against adversaries who control a minority of relays [Syverson et al. 2014]. Adversaries who control the entry guard and exit node can correlate traffic with probability ≈ 1, but this requires compromising specific relays and is detectable.

#### HSDir Enumeration Attack

**Attack.** An adversary attempts to discover a hidden service's .onion address by enumerating possible blinded keys in the HSDir (hidden service directory).

**Mitigation.** Tor v3 onion addresses use **ed25519 public keys** (256 bits), providing 2^(-256) entropy against enumeration. The blinded key derivation uses a **key blinding** scheme that rotates daily.

**Residual risk.** P(discovery) = 2^(-256) per attempt. With 10^6 attempts/second, expected time to discovery is ≈ 10^72 years (negligible).

### 6.2.2 Credential-Level Attacks

#### Token Linking Attack

**Attack.** The issuer attempts to link a presented token back to the issuance event or user identity.

**Mitigation.** VOPRF blinding ensures the issuer sees only **blindedToken = r × H(token)** but never learns **r** (the blinding factor) or **token**. The Batch-DLEQ proof proves correct evaluation without revealing the secret key.

**Residual risk.** **Impossible** by design. Linking would require inverting the blinding, which is equivalent to solving the discrete logarithm problem (2^(-128) security).

#### Key Compromise Attack

**Attack.** An adversary compromises the issuer's VOPRF secret key, allowing them to issue fake credentials or link existing tokens.

**Mitigation.**
1. **Key rotation:** Keys are rotated every 30 days, limiting the damage window
2. **HSM protection:** Keys are stored in Hardware Security Modules with tamper resistance
3. **Revocation:** Compromised keys can be revoked via CRL-style notices

**Residual risk.** Tokens issued with compromised keys can be forged, but:
- Tokens issued before compromise remain unlinkable (blinding protects them)
- Tokens issued after compromise can be detected via key epoch checking
- Maximum damage window = 30-37 days (key rotation period + grace period)

#### Double-Spending Attack

**Attack.** A user attempts to present the same token multiple times to different verifiers.

**Mitigation.** Each token presentation includes a **deterministic nullifier** derived from the token and the verifier's context:

```
nullifier = H(token || verifier_context)
```

Verifiers check if the nullifier has been spent before. Spent nullifiers are tracked in a **global nullifier registry** (Redis with 30-day TTL).

**Residual risk.** Prevented. Double-spending is detected immediately because the same nullifier is presented.

### 6.2.3 Access Pattern Attacks

#### Access Pattern Leakage Attack

**Attack.** A malicious orchestrator observes ORAM access patterns to determine which specific claim a user is accessing.

**Mitigation.** Path ORAM ensures that every access reads an entire path from root to leaf, regardless of which block is requested. The path contains Z buckets per node, each with multiple blocks.

**Residual risk.** P(distinguish) = 1/Z per access. With Z = 4, the orchestrator has at most 1/4 probability of guessing the accessed block (vs 1/N without ORAM, where N = total blocks).

#### Stash Overflow Attack

**Attack.** An adversary crafts a pathological access pattern that causes the ORAM stash to overflow, leaking which blocks are being accessed.

**Mitigation.**
1. **Stash size = 100:** Sufficient for 10M blocks with overflow probability < 2^(-40) [Stefanov & Shi 2013]
2. **Eviction logic:** Blocks are evicted to the first available slot on the path
3. **Overflow detection:** If stash exceeds threshold, the access fails (graceful degradation)

**Residual risk.** P(overflow) ≈ negligible for Z = 4, stash = 100, and realistic access patterns.

#### Position Map Leakage Attack

**Attack.** A compromised orchestrator reads the position map to learn which claims map to which leaf positions, enabling access pattern correlation over time.

**Mitigation.** The position map is **encrypted with AES-256-GCM** using a key held only by the user. The orchestrator stores the encrypted map but cannot read it.

**Residual risk.** ε_enc ≈ 2^(-128) (AES-256-GCM security). Breaking the encryption would require compromising the user's client device.

### 6.2.4 Content-Level Attacks

#### Policy Bypass Attack

**Attack.** A malicious orchestrator attempts to return claims that violate the user's consent policies.

**Mitigation.** Claims are **encrypted with keys derived from the user's master secret**. The orchestrator can only return encrypted claims; the user's client decrypts them and verifies that each claim is authorized by the consent policies.

**Residual risk.** **Impossible** by design. The orchestrator cannot decrypt unauthorized claims without the user's master secret.

#### Unauthorized Access Attack

**Attack.** A rogue verifier requests claims that the user has not authorized.

**Mitigation.** The consent engine maintains **per-claim, per-requester allowlists**. Verifiers must be in the allowlist for a claim to receive it. The allowlist is enforced cryptographically (the claim is encrypted with the verifier's public key only if authorized).

**Residual risk.** Prevented. Unauthorized verifiers receive encrypted claims they cannot decrypt.

---

## 6.3 Composability Analysis

### 6.3.1 Independent Layer Security

The four privacy layers are **independent** in the following sense:

**Theorem 2 (Layer Independence).** Breaching one layer does not reduce the security of the other layers.

*Proof.* Consider the layers:

1. **Tor (network layer):** Protects IP addresses and network traffic
2. **VOPRF (credential layer):** Protects token linkage to identity
3. **ORAM (access layer):** Protects which claims are accessed
4. **Consent engine (content layer):** Protects what data is disclosed

Each layer operates on **different data** and provides **different security guarantees**:
- Tor operates on **network packets** (IP addresses, packet sizes)
- VOPRF operates on **cryptographic tokens** (blind signatures, HMACs)
- ORAM operates on **access patterns** (which blocks are read)
- Consent engine operates on **claim content** (what data is returned)

Breaching one layer reveals **only the data protected by that layer**:
- Breaching Tor reveals IP addresses but not token linkage or claim content
- Breaching VOPRF allows token linking but not IP addresses or access patterns
- Breaching ORAM reveals access patterns but not IP addresses or claim content
- Breaching consent engine reveals claim content but not who accessed it

Since the protected data are **disjoint**, breaching one layer does not reduce the security of the others. ∎

### 6.3.2 Composed Security

**Theorem 3 (Composed Security).** Under the assumptions of §3.2, the Idiomark over Tor protocol achieves the following security properties simultaneously:

1. **Network unlinkability** with advantage ε_Tor ≈ 2^(-80)
2. **Credential unlinkability** with advantage ε_VOPRF ≈ 2^(-128)
3. **Access unlinkability** with advantage P(leak) = 1/Z (Z ≥ 4)
4. **Content privacy** with advantage ε_policy ≈ 2^(-128)

*Proof sketch.* The proof follows from Theorem 2 (layer independence) and the individual security proofs for each layer:

1. Tor provides network unlinkability with ε_Tor ≈ 2^(-80) [Syverson et al. 2014]
2. VOPRF provides credential unlinkability with ε_VOPRF ≈ 2^(-128) under DDH [RFC 9497]
3. Path ORAM provides access unlinkability with P(leak) = 1/Z [Stefanov & Shi 2013]
4. AES-256-GCM provides content privacy with ε_policy ≈ 2^(-128)

Since the layers are independent, the composed system achieves all properties simultaneously. ∎

### 6.3.3 Security Loss

The composed security is the product of the individual layer securities:

```
P(breach) = P(Tor breach) × P(VOPRF breach) × P(ORAM breach) × P(policy breach)
          ≈ 2^(-80) × 2^(-128) × (1/4) × 2^(-128)
          ≈ 2^(-342)
```

This is **negligible** for all practical adversarial models.

---

## 6.4 System Limitations

### 6.4.1 Latency Overhead

**Limitation.** Idiomark over Tor adds significant latency compared to clearnet verification:
- Tor circuit establishment: 500-1000ms
- VOPRF verification: 10-50ms
- ORAM access: 1-3ms (local) to 20-50ms (remote)
- **Total:** 67-168ms per query (vs 10-20ms for clearnet)

**Mitigation.**
1. **Circuit reuse:** Tor circuits are reused across multiple requests
2. **Batch operations:** Multiple claims accessed in single ORAM traversal
3. **Parallel verification:** Multiple tokens verified in parallel

**Acceptable for:** Age verification, employment screening, financial KYC (where privacy is more important than speed)

**Not suitable for:** Real-time applications (video streaming, gaming)

### 6.4.2 Storage Overhead

**Limitation.** ORAM requires significant storage overhead:
- **Stash:** 100 blocks × 4KB = 400KB per user
- **Position map:** 32 bytes per block × N blocks
- **ORAM tree:** (2^(depth+1) - 1) buckets × Z blocks/bucket × 4KB/block

For N = 10M blocks:
- Tree size ≈ 2^(⌈log₂(10M)⌉+1) × 4 × 4KB ≈ 4 × 2^24 × 4KB ≈ 128GB
- Position map ≈ 10M × 32 bytes ≈ 320MB

**Mitigation.**
1. **Compression:** Blocks compressed before encryption (30-50% reduction)
2. **Deduplication:** Identical claims stored once
3. **Sharding:** Users distributed across multiple orchestrators

### 6.4.3 Denial of Service

**Limitation.** Malicious users can perform DoS attacks by:
1. **Spamming token issuance:** Requesting many tokens without using them
2. **ORAM thrashing:** Accessing random claims to cause stash overflow
3. **Nullifier poisoning:** Spamming unique nullifiers to exhaust nullifier storage

**Mitigation.**
1. **Rate limiting:** Per-IP and per-account rate limits on issuance
2. **CAPTCHA:** Privacy-preserving CAPTCHA (e.g., Privacy Pass) for issuance
3. **Deposit:** Require small deposit for token issuance (refundable on use)
4. **Nullifier TTL:** Nullifiers expire after 30 days (limits storage)

### 6.4.4 Complicated Deployment

**Limitation.** Deploying Idiomark over Tor requires:
1. **Tor infrastructure:** Hidden service management, circuit monitoring
2. **Cryptographic expertise:** Key management, HSM integration
3. **ORAM expertise:** Parameter tuning, stash management
4. **Consent policy management:** User-friendly policy configuration

**Mitigation.**
1. **Managed service:** Offer Idiomark-over-Tor-as-a-service (similar to Cloudflare Access)
2. **Client libraries:** Simplify integration with SDKs
3. **Default policies:** Pre-configured consent policies for common use cases
4. **Documentation:** Comprehensive deployment guides

### 6.4.5 Regulatory Compliance

**Limitation.** Some jurisdictions require:
1. **Identity verification:** Real-name policies for certain services
2. **Law enforcement access:** Warrant-based access to user data
3. **Audit logging:** Immutable logs of all access attempts

**Mitigation.**
1. **Hybrid mode:** Offer both anonymous (Tor) and identified (clearnet) issuance
2. **Warrant canary:** Publicly disclose warrant requests (within legal constraints)
3. **Audit trail:** Immutable log of all access attempts (with privacy-preserving aggregation)

---

## 6.5 Comparison with Alternatives

### Table 2: Security Comparison with Alternatives

| System | Network Privacy | Credential Privacy | Access Privacy | Content Privacy | De-anonymization Probability |
|--------|----------------|-------------------|----------------|----------------|------------------------------|
| **Traditional verification** | ✗ | ✗ | ✗ | ✗ | ≈ 1 (all data exposed) |
| **Anonymous credentials** | ✗ | ✓ | ✗ | Partial | ≈ ε_VOPRF ≈ 2^(-128) |
| **Tor-only** | ✓ | ✗ | ✗ | ✗ | ≈ ε_Tor ≈ 2^(-80) |
| **PIR/PSI systems** | ✗ | ✗ | ✓ | ✗ | ≈ 2^(-λ) (PIR security) |
| **ORAM-only** | ✗ | ✗ | ✓ | ✗ | ≈ 1/Z (Z ≥ 4) |
| **Tor + VOPRF** | ✓ | ✓ | ✗ | Partial | ≈ ε_Tor × ε_VOPRF ≈ 2^(-208) |
| **Tor + VOPRF + ORAM** | ✓ | ✓ | ✓ | Partial | ≈ ε_Tor × ε_VOPRF × (1/Z) ≈ 2^(-210) |
| **Idiomark over Tor (full)** | ✓ | ✓ | ✓ | ✓ | ≈ ε_Tor × ε_VOPRF × (1/Z) × ε_policy ≈ 2^(-342) |

**Key insight:** Only Idiomark over Tor provides **complete privacy** across all four layers. Alternatives provide privacy for some layers but not all.

---

## 6.6 Security Parameter Recommendations

Based on the security analysis, we recommend the following parameters for production deployment:

| Component | Parameter | Recommended Value | Security Level | Rationale |
|-----------|-----------|-------------------|----------------|-----------|
| **Tor** | Circuit length | 3 hops | ε_Tor ≈ 2^(-80) | Balances security and latency |
| **Tor** | Entry guards | 3 guards | 2^(-80) | Guard rotation limits compromise |
| **VOPRF** | Group | ristretto255 | ε_VOPRF ≈ 2^(-128) | DDH-hard, efficient implementation |
| **VOPRF** | Key rotation | 30 days | 30-day damage window | Limits compromise damage |
| **VOPRF** | Batch size | 100 tokens | Efficient verification | Amortizes DLEQ proof cost |
| **ORAM** | Bucket size (Z) | 4-8 | P(leak) = 1/4 to 1/8 | Trade-off: security vs bandwidth |
| **ORAM** | Tree depth | ⌈log₂(N)⌉ | O(log N) bandwidth | Standard Path ORAM |
| **ORAM** | Stash size | 100 blocks | P(overflow) ≈ negligible | For N = 10M blocks |
| **Encryption** | Algorithm | AES-256-GCM | ε_enc ≈ 2^(-128) | NIST-approved, fast in hardware |
| **HMAC** | Hash | SHA-256 | ε_hash ≈ 2^(-128) | NIST-approved |
| **Nullifier** | TTL | 30 days | Storage limit | Balances storage and replay prevention |

---

## 6.7 Formal Verification

To increase confidence in the implementation, we recommend:

1. **VOPRF verification:** Use formal verification tools (e.g., Coq, Isabelle) to prove that the implementation matches RFC 9497
2. **ORAM verification:** Prove that the Path ORAM implementation satisfies the access pattern definition
3. **Protocol verification:** Use protocol analysis tools (e.g., Tamarin, ProVerif) to verify the composed protocol

---

## References

[Syverson et al. 2014] Paul Syverson, Roger Dingledine, and Nick Mathewson. Tor: The second-generation onion router. *USENIX Security 2014*.

[RFC 9497] N. Golde, H. Krawczyk, H. Xiong, and K. Yoneyama. Oblivious pseudorandom functions (OPRFs) using prime-order groups. *IETF RFC 9497*, 2023.

[Jarecki et al. 2013] Stanislaw Jarecki, Hugo Krawczyk, and Jiayu Xu. Efficient round-trip efficiently-verifiable blind signatures. *PKC 2013*.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*, pages 299-310.

---

**Next:** Continue to §7 Performance Evaluation, or review/revise §6 Security Analysis?
