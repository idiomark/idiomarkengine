---
source: docs/research/sections/appendix-a-protocol-details.md
era: "unknown"
words: 484
split: extraction
normalized_by: eval-corpus/corpus-prep.mjs
---
Appendix A: Protocol Details

This appendix provides detailed protocol specifications for Idiomark over Tor, including message formats, cryptographic constructions, and state machines.

---

A.1 Notation and Preliminaries

A.1.1 Cryptographic Primitives

| Primitive | Notation | Description |
|-----------|----------|-------------|
| **Hash function** | H(·) | SHA-256 (256-bit output) |
| **Key derivation** | HKDF(salt, info) | HMAC-based KDF (RFC 5869) |
| **Group generator** | G | Ristretto255 base point |
| **Scalar multiplication** | s × G | Scalar multiplication in ristretto255 |
| **Random scalar** | $←$ 𝔾 | Random element of scalar field |
| **Random bytes** | $←$ {0,1}^n | n random bytes |
| **XOR** | ⊕ | Bitwise XOR |
| **Concatenation** | \|\| | Byte concatenation |

A.1.2 Security Parameters

| Parameter | Symbol | Value |
|-----------|--------|-------|
| **Hash output** | λ_hash | 256 bits |
| **Group order** | l | 2^252 + 27742317777372353535851937790883648493 |
| **Block size** | B | 4096 bytes (4KB) |
| **ORAM bucket size** | Z | 4 blocks |
| **Key rotation period** | T_key | 30 days |
| **Nullifier TTL** | T_nullifier | 30 days |
| **Epoch duration** | T_epoch | 1 day |

---

A.2 VOPRF Protocol Specification

A.2.1 Setup Algorithm

A.2.2 Token Blinding Algorithm (Client)

A.2.3 VOPRF Evaluation Algorithm (Issuer)

A.2.4 DLEQ Proof Algorithm

The Batch-DLEQ proof proves that evaluated_token = sk × blinded_token without revealing sk.

A.2.5 DLEQ Verification Algorithm

A.2.6 Token Unblinding Algorithm (Client)

A.2.7 Token Presentation Algorithm (Client)

---

A.3 Path ORAM Protocol Specification

A.3.1 Data Structures

A.3.2 ORAM Initialization

A.3.3 ORAM Read Algorithm

A.3.4 ORAM Write Algorithm

A.3.5 ORAM Eviction Algorithm

A.3.6 Path Calculation Algorithm

---

A.4 Consent Engine Protocol

A.4.1 Policy Format

A.4.2 Policy Evaluation Algorithm

A.4.3 Condition Evaluation Algorithm

---

A.5 Message Formats

A.5.1 Token Issuance Request

A.5.2 Token Issuance Response

A.5.3 Token Verification Request

A.5.4 Token Verification Response

A.5.5 ORAM Query Request

A.5.6 ORAM Query Response

---

A.6 State Machines

A.6.1 Client State Machine

A.6.2 Verifier State Machine

---

A.7 Error Codes

| Code | Name | Description |
|------|------|-------------|
| 1001 | INVALID_TOKEN | Token HMAC verification failed |
| 1002 | TOKEN_EXPIRED | Token epoch is too old |
| 1003 | TOKEN_SPENT | Nullifier already spent |
| 1004 | INVALID_PROOF | DLEQ proof verification failed |
| 2001 | CLAIM_NOT_FOUND | Requested claim does not exist |
| 2002 | ORAM_STASH_OVERFLOW | ORAM stash exceeded maximum size |
| 2003 | POSITION_MAP_CORRUPT | Position map decryption failed |
| 3001 | POLICY_DENIED | Requester not in allowlist |
| 3002 | CONDITION_FAILED | Policy condition not satisfied |
| 4001 | TOR_CONNECTION_FAILED | Could not establish Tor circuit |
| 4002 | HIDDEN_SERVICE_UNAVAILABLE | .onion service not reachable |
| 5001 | INTERNAL_ERROR | Server-side error |

---

End of Appendix A

For performance metrics, see Appendix B. For cryptographic proofs, see Appendix C.
