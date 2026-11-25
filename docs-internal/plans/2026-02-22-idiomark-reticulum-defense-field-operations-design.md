# PCP + Reticulum: Defense Field Operations - Design Document

**Date:** 2026-02-22
**Status:** Approved
**Design Partner:** Claude (brainstorming skill)

---

## Purpose

Enable identity verification and claim sharing in denied, disconnected, or hostile environments using PCP (Portable Claims Protocol) layered over Reticulum's decentralized mesh networking.

**Why this matters:**
- Field operators cannot always reach centralized verification systems
- Emergency scenarios require immediate credential verification
- Defense operations need secure, air-gapped identity management
- Disaster response zones lack reliable internet infrastructure

---

## Approach

**Tiered Mesh with Smart Sync** - Combining the best elements of layered mesh, lightweight tactical, and hybrid architectures:

1. **Local-first operation** - All critical functions work without internet
2. **Smart synchronization** - Sync when connectivity available, prioritize by claim sensitivity
3. **Tiered consistency** - Different revocation timeouts based on clearance level
4. **Hardware-agnostic** - Works on any device with Reticulum-capable radio (LoRa, WiFi Direct, Bluetooth LE)

---

## Components

### 1. PCP over Reticulum Transport Layer
- **PCP messages** encapsulated in Reticum packets
- **Compression** for bandwidth-constrained transports (LoRa)
- **Fragmentation/reassembly** for large PCP files over small MTU

### 2. Local Claim Cache
- **Per-device cache** of recently verified claims
- **TTL-based expiry** by sensitivity tier
- **Bloom filter** for quick revocation checks

### 3. Federated Issuer Registry
- **Local issuer authority** - Commanders can issue limited-scope tactical claims
- **Issuer federation** - Sync with central authorities when available
- **Revocation propagation** - Cascade revocations through mesh

### 4. Tiered Consistency Model

| Claim Sensitivity | Cache TTL | Revocation Propagation | Sync Priority |
|-------------------|-----------|------------------------|---------------|
| Top Secret / SCI | 4-24 hours | Immediate flood | Critical |
| Secret | 7 days | Mesh broadcast | High |
| Public Trust | 30 days | Lazy propagation | Normal |
| Basic ID | 90 days | Eventual consistency | Low |

### 5. Hardware Abstraction Layer
- **Radio manager** - Auto-select best available transport
- **Power management** - Duty cycling for battery operations
- **Antenna diversity** - Switch between LoRa/WiFi/BLE as needed

---

## Data Flow

### Normal Operation (Connected)
```
Field Device → Reticulum Mesh → Local Gateway → Internet → Central Issuer
     ↓                                                           ↓
  Local Cache ← PCP Verification ← Verified Claims ← Revocation Check
```

### Disconnected Operation (Air-gapped)
```
Field Device → Reticulum Mesh → Local Peer Devices
     ↓                  ↓
  Local Cache    Federated Issuer (local authority)
     ↓
  Verify Claims (cached)
```

### Reconnection Sync
```
Field Device → Connectivity Detected
     ↓
  Push pending transactions
     ↓
  Pull latest revocations
     ↓
  Reconcile local cache
```

---

## Edge Cases

### 1. Partitioned Network
**Scenario:** Mesh splits into isolated segments
**Handling:**
- Each segment operates independently with cached claims
- Federated issuers in each segment maintain continuity
- Re-sync with conflict resolution on merge

### 2. Revocation Storm
**Scenario:** Mass revocation event (security breach)
**Handling:**
- Immediate flood propagation for sensitive claims
- Compression/batching for high-volume revocations
- Priority queue: Top Secret revocations first

### 3. Compromised Device
**Scenario:** Device captured/cloned
**Handling:**
- Per-device key rotation
- Device attestation claims
- Remote kill switch via revocation

### 4. Bandwidth Exhaustion
**Scenario:** LoRa congestion
**Handling:**
- Priority queue by claim sensitivity
- Compression before transmission
- Store-and-forward with exponential backoff

### 5. Clock Drift
**Scenario:** Device clocks diverge in air-gapped mode
**Handling:**
- Relative timestamps (TTL from verification)
- NTP over Reticulum when available
- Consensus time across mesh

---

## Testing Strategy

### Phase 1: Unit Testing
- PCP over Reticulum serialization/deserialization
- Compression/decompression with bandwidth constraints
- TTL-based cache expiry
- Bloom filter false positive rate

### Phase 2: Mesh Simulation
- Simulated partition/rejoin
- Revocation propagation speed
- Bandwidth constraint testing
- Multi-hop routing

### Phase 3: Field Testing
- **Scenario A:** FOB environment (semi-connected)
- **Scenario B:** Special Ops (fully disconnected)
- **Scenario C:** Disaster response (ad-hoc volunteers)

### Phase 4: Red Team
- Compromised device simulation
- Spoofed issuer attacks
- Sybil attacks on mesh
- Replay attack testing

---

## Technical Specifications

### Cryptographic Stack
- **ZK-SNARKs:** groth16 for claim verification (offline-capable)
- **Signatures:** Ed25519 for standard, P-384 for classified
- **Hashing:** BLAKE3 for merkle trees, SHA-256 for compatibility

### Performance Targets
| Metric | Target | Notes |
|--------|--------|-------|
| Verification time (cached) | < 100ms | ZK proof verification |
| Verification time (full) | < 5s | Including proof generation |
| Mesh sync time | < 10s | For 100 claims over LoRa |
| Cache hit rate | > 95% | In typical field ops |
| Battery impact | < 5%/day | Duty-cycled radio |

### Transport Characteristics
| Transport | Range | Bandwidth | Power | Use Case |
|-----------|-------|-----------|-------|----------|
| LoRa | 10-15 km | < 1 kbps | Very low | Long-haul tactical |
| WiFi Direct | 100-200 m | 10-50 Mbps | Medium | Camp/FOB |
| Bluetooth LE | 10-100 m | 1 Mbps | Low | Proximity pairing |

---

## Deployment Scenarios

### Scenario A: Forward Operating Base (FOB)
- **Connectivity:** Periodic satellite link
- **Devices:** 50-100 personnel, ruggedized tablets
- **Claims:** Security clearance, weapons qualification, medical certs
- **Consistency:** Tiered (Secret = 7-day cache, Public = 30-day)

### Scenario B: Special Operations Team
- **Connectivity:** Fully air-gapped
- **Devices:** 4-6 operators, wrist-worn + handheld
- **Claims:** Mission-specific authorizations, cached credentials
- **Consistency:** Local-only, federated issuer (team lead)

### Scenario C: Disaster Response Zone
- **Connectivity:** Spotty cellular, ad-hoc WiFi
- **Devices:** 200+ mixed (volunteers, staff, victims)
- **Claims:** Volunteer certifications, agency authorization, medical credentials
- **Consistency:** Relaxed (30-day cache, lazy sync)

---

## Security Considerations

### Threat Model
| Threat | Mitigation |
|--------|------------|
| Eavesdropping | All PCP claims encrypted at rest and in transit |
| Replay attacks | Nonce + timestamp in every Reticulum packet |
| Sybil attacks | Proof-of-work for new mesh participants |
| Compromised issuer | Certificate pinning + revocation cascade |
| Traffic analysis | Constant-rate padding, mix routing |

### Compliance
- **NIST 800-207:** Zero Trust Architecture compliant
- **DoDIN:** Department of Defense Information Network alignment
- **ITAR:** Export-controlled claim types flagged

---

## Success Metrics

| Metric | Baseline | Target | Measurement |
|--------|----------|--------|-------------|
| Verification time (disconnected) | N/A | < 5s | Field testing |
| False positive rate (bloom filter) | N/A | < 1% | Simulation |
| Battery impact | N/A | < 5%/day | Lab testing |
| Offline capability | 0% | 100% | Feature parity |
| Time to revoke (Top Secret) | 2-5 days | < 24 hours | Production metrics |

---

## Open Questions

1. **Federated issuer scope:** What claims can local commanders issue? → **Answered:** Limited-scope tactical claims only
2. **Hardware requirements:** Specific device certification requirements? → **Answered:** Hardware-agnostic design
3. **Regulatory compliance:** Specific DoD certification path? → **To be determined:** Pilot with 50 personnel

---

## Appendix: Related Documents

- [Defense Partnership Workup](./2026-02-22-defense-partnership-workup.md) - 892-line comprehensive strategy
- [Banking Partnership Workup](./2026-02-22-banking-partnership-workup.md) - KYC/identity verification for banks
- PCP Specification - Protocol technical details
- Reticulum Documentation - Networking layer specifications

---

**Next Phase:** Implementation Planning

**Design Session Summary:**
- 8 questions asked to clarify requirements
- 3 architectural approaches presented
- Custom hybrid design approved (mix of A + B + C)
- Total design time: ~45 minutes

---

#pcp #reticulum #defense #design #approved
