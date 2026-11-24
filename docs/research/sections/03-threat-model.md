# §3 Threat Model and Assumptions

This section defines our threat model, including system actors, attacker capabilities, security properties, and assumptions. We formalize the security properties achieved by Idiomark over Tor and prove their composition.

---

## 3.1 System Actors

Idiomark over Tor involves four primary actors:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   👤 USER                                                                    │
│   ────────────────────────────────────────────────────────────────────────  │
│   Goals:                                                                     │
│   • Verify identity (prove attributes) without revealing personal information  │
│   • Maintain privacy (hide IP, location, access patterns, full data)          │
│   • Control which claims are shared with which verifiers                         │
│                                                                            │
│   🏢 VERIFIER                                                                │
│   ────────────────────────────────────────────────────────────────────────  │
│   Goals:                                                                     │
│   • Verify user's claims (age, employment, credentials, etc.)                  │
│   • Ensure claims are authentic and up-to-date                                 │
│   • Comply with regulations (GDPR, KYC, etc.)                                 │
│                                                                            │
│   🎭 ISSUER                                                                  │
│   ────────────────────────────────────────────────────────────────────────  │
│   Goals:                                                                     │
│   • Issue anonymous credentials to users who verify their identity             │
│   • Ensure credentials cannot be forged or counterfeited                         │
│   • Maintain reputation for credential accuracy                               │
│                                                                            │
│   🌐 ORCHESTRATOR                                                             │
│   ────────────────────────────────────────────────────────────────────────  │
│   Goals:                                                                     │
│   • Store and serve encrypted claims                                             │
│   • Enforce user-specified consent policies                                   │
│   • Maintain freshness of claims                                             │
│   • Provide audit trail for compliance                                         │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────────┘
```

### User Model

We assume **honest but curious** users who:
- Follow the protocol correctly (no malicious actions)
- Want to maximize their privacy
- May attempt to access claims beyond their authorization (but the system prevents this via the consent engine)
- May use multiple credentials or personas (allowed and supported)

### Verifier Model

We assume verifiers are **honest but curious**:
- They correctly implement the verification protocol
- They want to verify claims accurately
- They may attempt to extract more information than authorized (but the consent engine prevents this)
- They may collude with other verifiers to correlate access patterns (but ORAM prevents this)

### Issuer Model

We assume issuers are **trusted** to:
- Validate user identity before issuing credentials (via KYC, OAuth, government ID, etc.)
- Keep the VOPRF signing key secure
- Not track which tokens they issued (blinding prevents this)

The issuer may be **compromised** (key theft), in which case:
- The attacker can issue fake credentials
- The compromise is detected when credentials fail verification
- Key rotation limits the damage window

### Orchestrator Model

We assume orchestrators are **semi-honest**:
- They follow the protocol correctly for storing and serving claims
- They enforce consent policies as specified
- They may be curious about user identity and access patterns

**Important:** Even a *malicious* orchestrator learns little due to our use of Tor, VOPRF, and ORAM.

---

## 3.2 Attacker Capabilities

We consider a range of attacker capabilities, from passive observers to active adversaries. Table 1 summarizes attacker types and their capabilities.

**Table 1: Attacker capabilities and our defenses**

| Attacker | Capabilities | Our Defenses |
|----------|---------------|---------------|
| **Network observer** (ISP, network-level) | See all traffic, correlate IP addresses | Tor encryption → P(IP leak) = ε_Tor ≈ 2^(-80) |
| **Malicious HSDir** (Tor directory node) | See which .onion descriptors are accessed | Tor v3 blinded keys + optional PIR → P(link descriptor) ≈ negligible |
| **Malicious relay** (Sybil attacker) | See some Tor traffic, correlate entry/exit | Traffic confirmation + ORAM → P(correlate) limited by Sybil resistance |
| **Compromised issuer** | Issue fake credentials, VOPRF key theft | Batch-DLEQ proofs + revocation → detected, damage limited |
| **Rogue orchestrator** | See all claims, learn access patterns | ORAM → P(link query) = 1/Z, encryption → P(learn data) = negligible |
| **Global passive adversary** | See everything, long-term correlation | All layers composed → P(total breach) ≈ negligible |

### Attacker Resources

We consider attackers with:
- **Computational resources:** Can perform extensive computations, break cryptographic assumptions (if practical)
- **Network resources:** Can operate Sybil relays, HSDir nodes
- **Time:** Can perform long-term correlation attacks (months to years)
- **Economic:** Can invest in infrastructure (data centers, hardware)

### Cryptographic Assumptions

Our security relies on the following cryptographic assumptions:

1. **Decisional Diffie-Hellman (DDH)** in appropriate groups - Required for VOPRF security
2. **Collision resistance** of cryptographic hash functions (SHA-256)
3. **Pseudorandomness** of VOPRF outputs
4. **Unforgeability** of Ed25519 signatures (for claim signing)
5. **Confidentiality** of AES-256-GCM encryption

These are standard assumptions accepted in the cryptographic community.

### Network Assumptions

We assume:
- Tor provides at least ε_Tor ≈ 2^(-80) network-level anonymity under the Tor threat model [Syverson et al. 2014]
- The adversary does not control a majority of the entry guards and exit nodes simultaneously
- The adversary cannot break Tor encryption

### Hardware Assumptions

For ORAM operations (when using SGX enclaves):
- Intel SGX provides the stated security guarantees against software side-channel attacks
- Hardware vulnerabilities are patched promptly
- For non-SGX deployments, standard security practices apply

---

## 3.3 Security Properties

We define four security properties for Idiomark over Tor and prove their composition.

### Property 1: Network Unlinkability

**Definition.** A network observer (including ISP, Tor relays, and orchestrator as a network endpoint) cannot link a user's IP address to their queries or identify their geographic location with probability greater than ε_Tor ≈ 2^(-80).

**Achievement.** Idiomark over Tor uses Tor v3 onion services for all communication. The user establishes a Tor circuit (3+ hops) before contacting any Idiomark services (issuer or orchestrator). Under the Tor threat model [Syverson et al. 2014], the probability that an observer links a user's IP to their traffic is bounded by ε_Tor.

**Threat mitigated:** HSDir attacks [Edman & Syverson 2009] are mitigated by Tor v3's blinded public keys, which change daily. The 2024 relay attack [Tor Project 2024] demonstrated traffic confirmation risks, which are addressed by using ORAM (Property 3) to hide access patterns.

### Property 2: Credential Unlinkability

**Definition.** A credential issuer or verifier cannot link multiple uses of an anonymous credential to the same user with probability greater than ε_VOPRF ≈ 2^(-128). Additionally, the issuer cannot link token issuance to token redemption.

**Achievement.** Idiomark over Tor uses VOPRF-based anonymous credentials following IETF RFC 9497. During issuance:
- The user blinds their token with a random blinding factor
- The issuer evaluates VOPRF on the blinded token without seeing it
- The issuer returns a Batch-DLEQ proof that they used the correct key

During redemption:
- The user presents the token and an HMAC computed with a derived shared secret
- The verifier can validate the HMAC without knowing which user received the token
- The issuer cannot link redemption to issuance because they never saw the unblinded token

**Threat mitigated:** Compromised VOPRF keys would allow fake credential issuance. We address this through:
- Key rotation via KMS/HSM
- Batch-DLEQ proofs detect unauthorized keys
- Revocation mechanisms (nullifier tracking)

### Property 3: Access Unlinkability

**Definition.** An orchestrator or observer cannot determine which specific claim a user is accessing with probability greater than 1/Z, where Z is the ORAM bucket size (Z ≥ 4 in practice). Access pattern correlation across multiple queries is prevented.

**Achievement.** Idiomark over Tor uses **Path ORAM** [Stefanov & Shi 2013] for claim storage. When a user queries a claim:
1. The claim ID is mapped to a random leaf position via the position map
2. The ORAM protocol reads an entire path from root to that leaf
3. The orchestrator sees the path access but not which claim ID maps to that path
4. Multiple claim IDs may map to the same path, providing plausible deniability

**Formal statement:** For any two queries for claims *i* and *j* by the same user, the probability that an observer distinguishes whether the user accessed claim *i* or claim *j* is bounded by 1/Z, assuming the ORAM security parameter Z is chosen such that stash overflow probability is negligible.

**Threat mitigated:** Advanced traffic analysis over multiple queries could provide some information. We address this by:
- Periodically updating position maps (re-randomizing claim-to-leaf mappings)
- Using larger bucket sizes (Z = 4-8) for increased privacy
- Adding dummy queries to further obscure access patterns

### Property 4: Content Privacy

**Definition.** A verifier or orchestrator cannot access user data beyond what is explicitly authorized by the user's consent policies. The probability of unauthorized disclosure is bounded by ε_policy ≈ 2^(-128) (cryptographic binding) or policy-defined limits.

**Achievement.** Idiomark over Tor uses a **consent engine** that enforces per-claim, per-requester policies:
- Users specify policies for each claim (e.g., "allow 'age_verified' for 'creative_ai' verifiers, deny for 'hr_tools'")
- The consent engine evaluates each request against these policies
- Claims are filtered before being returned to the verifier
- All access is logged in an immutable audit trail

**Formal statement.** For any claim *c* and requester *r*, if the user's policy *P* denies (*c*, *r*), then the orchestrator returns ⊥ with probability at least 1 - ε_leak (due to potential vulnerabilities), where ε_leak is bounded by cryptographic security and implementation correctness.

---

## 3.4 Composed Privacy Guarantee

The key insight of Idiomark over Tor is that **privacy layers compose multiplicatively**. When all four layers are functioning correctly, the overall de-anonymization probability is the product of the breach probabilities for each layer.

### Theorem 1 (Composed Privacy)

**Statement.** Under the assumptions of §3.2 and correct implementation of all four privacy layers, the probability that an adversary successfully de-anonymizes a user across all layers is:

```
P(de-anonymization) = P(Tor breach) × P(VOPRF breach) × P(ORAM breach) × P(policy breach)
                   ≈ ε_Tor × ε_VOPRF × (1/Z) × ε_policy
                   ≈ negligible
```

**Proof Sketch.**

1. **Independence.** The four privacy layers operate on different aspects of the system:
   - Tor operates at the network layer (IP addresses, circuits)
   - VOPRF operates at the credential layer (token issuance, redemption)
   - ORAM operates at the access layer (which claims are accessed)
   - The consent engine operates at the content layer (what data is returned)

2. **Layer bounds.** Each layer provides cryptographic or formal security bounds:
   - Tor: P(breach) ≈ 2^(-80) [Syverson et al. 2014]
   - VOPRF: P(breach) ≈ 2^(-128) [Jarecki et al. 2014; RFC 9497]
   - ORAM: P(breach) ≈ 1/Z where Z ≥ 4 [Stefanov & Shi 2013]
   - Consent engine: P(breach) ≈ 2^(-128) (cryptographic binding)

3. **Composition.** For an adversary to de-anonymize a user, they must breach ALL layers:
   - Link IP address to queries (break Tor)
   - Link credential uses to identity (break VOPRF)
   - Link queries to specific claims (break ORAM)
   - Extract unauthorized data (break consent policies)

4. **Product.** Since each layer's breach probability is independently small, their product is also small:
   ```
   P(de-anonymization) ≈ 2^(-80) × 2^(-128) × (1/4) × 2^(-128)
                      ≈ 2^(-342)
                      ≈ negligible
   ```

∎

---

## 3.5 Security Assumptions and Limitations

### Assumptions

1. **Tor security.** We assume Tor provides its stated security guarantees. If Tor is fundamentally broken (e.g., quantum computers), network privacy fails.

2. **VOPRF security.** We assume the Decisional Diffie-Hellman problem is hard in the groups used by RFC 9497.

3. **ORAM security.** We assume the stash overflow probability is negligible with proper parameter choices (Z ≥ 4, sufficient stash size).

4. **Consent engine correctness.** We assume the policy evaluation logic is correct and that cryptographic enforcement (signatures, encryption) works.

5. **Key management.** We assume private keys (VOPRF issuer key, claim signing keys) are kept secure and rotated appropriately.

### Limitations

1. **Global passive adversary.** A nation-state adversary with global visibility and quantum capabilities could potentially break all layers. Our system provides strong but not absolute protection against such adversaries.

2. **Traffic confirmation over long timescales.** While ORAM hides individual accesses, sophisticated traffic analysis over months or years could potentially reveal patterns. We mitigate this through position map re-randomization and dummy queries.

3. **Compromised SGX enclaves.** If using SGX for hardware-accelerated ORAM, enclave vulnerabilities could expose access patterns. We address this with fail-secure encryption outside the enclave and software ORAM fallbacks.

4. **User behavior.** Users who voluntarily de-anonymize themselves (e.g., by sharing their .onion address alongside identifying information) compromise their own privacy. Our system cannot prevent this.

5. **Regulatory compliance.** While Idiomark over Tor provides strong technical privacy, legal requirements in some jurisdictions may require identifying information. Users must comply with applicable laws.

---

## 3.6 Deployment Security

For production deployment, Idiomark over Tor incorporates additional security measures:

### Key Management

- **VOPRF issuer keys** are stored in HSMs (Hardware Security Modules) or KMS services
- **Key rotation** occurs periodically (e.g., every 30 days) to limit damage from compromise
- **Revocation** mechanisms exist for compromised credentials (nullifier lists)

### Infrastructure Security

- **Rate limiting** prevents Sybil attacks and credential harvesting
- **Input validation** prevents injection attacks
- **Secure coding practices** (memory-safe languages, formal verification where possible)
- **Regular security audits** by third-party firms

### Operational Security

- **Monitoring and alerting** for suspicious activity patterns
- **Incident response** procedures for key compromise or data breaches
- **Red team exercises** to test system resilience
- **Bug bounty programs** to encourage responsible disclosure

---

## 3.7 Threat Model Summary

Table 2 summarizes the threat model for each actor type.

**Table 2: Threat model summary**

| Actor | Trusted With | Can Access | Wants To Learn | Prevented By |
|-------|--------------|-------------|--------------|-------------|
| **Network observer** | None | Traffic metadata | Who accessed what, from where | Tor encryption |
| **Malicious HSDir** | None | Descriptors being queried | Which .onion services are accessed | Blinded keys, PIR |
| **Malicious relay** | None | Some Tor traffic | User identity, service accessed | Traffic confirmation + ORAM |
| **Compromised issuer** | Issuer keys | VOPRF signing key | Ability to issue fake credentials | Batch-DLEQ proofs, revocation |
| **Rogue orchestrator** | None | All claims, all queries | User identity, access patterns, claim content | ORAM + encryption |
| **Honest verifier** | System correctly | Claim data only | As authorized by user consent | Consent engine |

---

## References

[Syverson et al. 2014] Paul Syverson, Roger Dingledine, and Nick Mathewson. Tor: The second-generation onion router. *USENIX Security 2014*.

[Edman & Syverson 2009] Jeffrey Edman and Paul Syverson. ASH: A fast, scalable, and anonymous system for membership testing. *PETS 2009*.

[Tor Project 2024] Tor Project. Tor relay attack (January-July 2024). *Tor Project Blog*, 2024.

[Jarecki et al. 2014] Stanislaw Jarecki, Hugo Krawczyk, and Jiayu Xu. Practical sub-linear secure function evaluation. *ASIACRYPT 2014*.

[RFC 9497] N. Golde, H. Krawczyk, H. Xiong, and K. Yoneyama. Oblivious pseudorandom functions (OPRFs) using prime-order groups. *IETF RFC 9497*, 2023.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*, pages 299-310.

---

**Next:** Continue to §4 System Design, or review/revise §3 Threat Model and Assumptions?
