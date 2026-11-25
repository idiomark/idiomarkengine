---
source: docs-internal/plans/2026-02-22-idiomark-reticulum-implementation.md
era: "2026-02"
words: 624
split: extraction
normalized_by: eval-corpus/corpus-prep.mjs
---
PCP + Reticulum: Implementation Plan

**Date:** 2026-02-22
**Design:** Approved
**Estimate:** 12-16 weeks for MVP pilot

---

Phase 1: Core Transport (Weeks 1-4)

1.1 PCP over Reticulum Serialization
**File:** packages/reticulum/src/serialize.ts

**Acceptance:**
[x] Round-trip serialization/deserialization
[x] Compression for bandwidth-constrained transports
[x] Fragmentation for large claims over small MTU

1.2 Radio Manager
**File:** packages/reticulum/src/radio-manager.ts

**Acceptance:**
[x] Auto-switch between LoRa/WiFi/BLE
[x] Power management (duty cycling)
[x] Graceful degradation

1.3 Testing
Unit tests for serialization (edge cases: malformed data, overflow)
Integration tests with Reticulum Node.js bindings
Performance benchmarks (serialization time, compression ratio)

---

Phase 2: Local Claim Cache (Weeks 5-7)

2.1 Cache Implementation
**File:** packages/core/src/cache.ts

**Acceptance:**
[x] TTL-based expiry by sensitivity tier
[x] Bloom filter for revocation checks
[x] Thread-safe concurrent access

2.2 Tiered Consistency
**File:** packages/core/src/consistency.ts

2.3 Testing
Cache hit/miss ratio tests
TTL expiry accuracy tests
Bloom filter false positive rate measurement
Concurrent access stress tests

---

Phase 3: Federated Issuer (Weeks 8-10)

3.1 Local Issuer Authority
**File:** packages/core/src/issuer-federated.ts

**Scope Restrictions:**
Mission duration only (max 72 hours)
Geographic bounds
Cannot elevate clearance level
Audit trail required

3.2 Issuer Registry
**File:** packages/core/src/issuer-registry.ts

3.3 Testing
Scope enforcement tests
Audit trail verification
Sync reconciliation with conflicts

---

Phase 4: Verification & Sync (Weeks 11-13)

4.1 Offline Verification
**File:** packages/core/src/verify-offline.ts

4.2 Smart Sync
**File:** packages/reticulum/src/sync.ts

4.3 Testing
Offline verification accuracy
Sync priority ordering
Bandwidth usage measurement
Partial sync recovery

---

Phase 5: Hardware Integration (Weeks 14-16)

5.1 Device Support
**Target Hardware:**
RAKwireless RA4631 (LoRa + WiFi + BLE)
Raspberry Pi with Reticulum HAT
Android devices with WiFi Direct/BLE

5.2 Platform SDKs
**Files:**
packages/sdk/src/node.ts - Node.js CLI tools
packages/sdk/src/android.ts - Android Kotlin bindings

5.3 Testing
Real hardware testing
Multi-hop mesh verification
Battery life measurement
Range/coverage tests

---

Phase 6: Pilot Deployment (Weeks 17-20)

6.1 Pilot Scope
**Participants:** 50 personnel
**Duration:** 6 months
**Scenarios:** FOB environment
**Claims:** Security clearance, weapons qualification, medical certs

6.2 Success Criteria
< 5s verification time (disconnected)
< 24h revocation propagation (Top Secret)
> 95% cache hit rate
< 5% battery/day impact

6.3 Deliverables
Pilot report with metrics
Security assessment
User feedback
Production roadmap

---

File Structure

---

Dependencies

External
reticulum - Node.js bindings
libp2p - Alternative peer discovery
blake3 - Hashing
circom - ZK-SNARK circuits

Internal
@idiomark/core - Base PCP types
@pcp/crypto - ZK proof utilities
@idiomark/sdk - Existing SDK functions

---

Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Reticulum performance issues | High | Early benchmarking, fallback to libp2p |
| ZK proof too slow for offline | High | Pre-compute proofs, cache aggressively |
| Hardware availability | Medium | Hardware-agnostic design, multiple vendors |
| DoD certification delays | Critical | Start early, pilot as "proof of concept" |
| Mesh fragmentation | Medium | Robust sync reconciliation |

---

Timeline Summary

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| 1. Core Transport | 4 weeks | Serialization + Radio Manager |
| 2. Local Cache | 3 weeks | Claim cache + Consistency |
| 3. Federated Issuer | 3 weeks | Local issuer authority |
| 4. Verification & Sync | 3 weeks | Offline verification + Smart sync |
| 5. Hardware Integration | 3 weeks | Device SDKs |
| 6. Pilot Deployment | 4 weeks | 50-person pilot |
| **Total** | **20 weeks** | **Production-ready MVP** |

---

Next Actions

1. **Immediate (Week 1):**
   - [ ] Set up Reticulum development environment
   - [ ] Create packages/reticulum/ structure
   - [ ] Write serialization tests

2. **This Week:**
   - [ ] Implement pcpToReticulum() + reticulumToPCP()
   - [ ] Benchmark compression ratios
   - [ ] Test fragmentation for large claims

3. **Next Sprint:**
   - [ ] Radio manager implementation
   - [ ] Power management strategy
   - [ ] Multi-transport switching

---

#pcp #reticulum #implementation #defense #roadmap
