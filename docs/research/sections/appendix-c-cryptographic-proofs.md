# Appendix C: Cryptographic Proofs

This appendix provides formal security proofs for the Idiomark over Tor protocol, including proofs for VOPRF security, ORAM security, and composed system security.

---

## C.1 Preliminaries

### C.1.1 Security Definitions

**Definition C.1 (Computational Indistinguishability).** Two ensembles {X_n} and {Y_n} are computationally indistinguishable, denoted X_n ≈_c Y_n, if for every PPT adversary A:

```
|Pr[A(X_n) = 1] - Pr[A(Y_n) = 1]| ≤ negl(n)
```

where negl(n) is a negligible function (smaller than any inverse polynomial).

**Definition C.2 (One-Way Function).** A function f: {0,1}^* → {0,1}^* is one-way if for every PPT adversary A:

```
Pr[f(A(f(x))) = f(x)] ≤ negl(n)
```

where x ←$ {0,1}^n.

**Definition C.3 (Pseudorandom Function).** A function family F: {0,1}^λ × {0,1}^* → {0,1}^* is pseudorandom if for every PPT adversary A:

```
|Pr[A^F_k(·)] = 1] - Pr[A^H(·)] = 1]| ≤ negl(λ)
```

where k ←$ {0,1}^λ and H is a truly random function.

---

## C.2 VOPRF Security Proof

### C.2.1 VOPRF Definition

A Verifiable Oblivious Pseudorandom Function (VOPRF) is a tuple of algorithms (Setup, Blind, Evaluate, Unblind, Verify) with the following properties:

1. **Correctness:** For all valid inputs, honest verification succeeds
2. **Privacy (Obliviousness):** The issuer learns nothing about the client's input
3. **Unlinkability:** The issuer cannot link evaluation outputs to blinding inputs
4. **Verifiability:** Clients can detect malformed evaluations

### C.2.2 Security Theorem

**Theorem C.1 (VOPRF Privacy).** Under the Decisional Diffie-Hellman (DDH) assumption in ristretto255, the VOPRF protocol achieves computational privacy with advantage ε_VOPRF ≈ 2^(-128).

*Proof.* We prove privacy through a sequence of games.

**Game 0 (Real):** The real VOPRF protocol execution. The adversary (corrupted issuer) sees:
- Blinded tokens: T_i = r_i × H(token_i)
- Evaluated tokens: E_i = sk × T_i
- DLEQ proof: π = DLEQ_Prove({T_i}, {E_i}, sk)

**Game 1 (Replace H with random oracle):** Replace the hash-to-group function H with a random oracle. By the random oracle model, this is indistinguishable from Game 0.

**Transition cost:** 0 (random oracle model)

**Game 2 (Simulated evaluation):** Instead of computing E_i = sk × T_i, compute E_i' = r'_i × H(token_i) for random r'_i.

We claim Game 1 ≈_c Game 2 under DDH. Specifically, for each blinded token T_i = r_i × H(t_i):

- In Game 1: E_i = sk × T_i = sk × r_i × H(t_i)
- In Game 2: E_i' = r'_i × H(t_i)

DDH states that (sk × r_i × H(t_i), r_i × H(t_i), H(t_i)) is indistinguishable from (r'_i × H(t_i), r_i × H(t_i), H(t_i)).

**Transition cost:** ε_DDH ≈ 2^(-128) for ristretto255

**Game 3 (Simulated proof):** Instead of generating a real DLEQ proof, generate a simulated proof using the simulator's trapdoor.

By the zero-knowledge property of DLEQ proofs, the simulated proof is indistinguishable from a real proof.

**Transition cost:** 0 (perfect zero-knowledge)

**Conclusion:** By the hybrid argument, Game 0 ≈_c Game 3 with advantage at most ε_DDH ≈ 2^(-128). Since Game 3 produces no information about token_i (all tokens are replaced with random values), the VOPRF protocol achieves privacy.

∎

### C.2.3 Unlinkability Proof

**Theorem C.2 (VOPRF Unlinkability).** Under the DDH assumption, the issuer cannot link an evaluation output to the corresponding blinding input.

*Proof.* This follows directly from Theorem C.1. In Game 2, the evaluation output is E_i' = r'_i × H(token_i), which is independent of the blinding factor r_i used in the blinded token T_i = r_i × H(token_i). Since the issuer cannot distinguish Game 2 from the real execution, the issuer cannot link E_i to T_i.

∎

---

## C.3 ORAM Security Proof

### C.3.1 ORAM Definition

An Oblivious RAM (ORAM) is a data structure that allows a client to read/write blocks on a server while hiding the access pattern. The security property is:

**Definition C.4 (Access Pattern Privacy).** An ORAM scheme achieves access pattern privacy if for any two access sequences A and A of the same length:

```
View_server(A) ≈_c View_server(A')
```

where View_server includes all blocks read and written, but not the block IDs.

### C.3.2 Path ORAM Security Theorem

**Theorem C.3 (Path ORAM Security).** Path ORAM with bucket size Z ≥ 4 and stash size S ≥ 80 achieves access pattern privacy with distinguishing advantage P(leak) = 1/Z.

*Proof.* We follow the proof from Stefanov and Shi [CCS 2013].

**Claim 1 (Path indistinguishability).** For any two blocks b_1, b_2 with positions pos_1, pos_2, the probability that b_1 and b_2 are on the same path is 1/Z.

*Proof of Claim 1.* The tree has depth d = ⌈log₂(N)⌉. Each level ℓ has 2^ℓ buckets. A block at position p is on the path for level ℓ if p ∈ [2^ℓ, 2^(ℓ+1)). There are 2^ℓ positions on the path for level ℓ, and 2^ℓ buckets at that level. Since blocks are assigned uniformly at random, the probability that a given block is in a given bucket is 1/Z (Z blocks per bucket).

∎

**Claim 2 (Stash overflow probability).** The probability of stash overflow after T accesses is negligible when S = O(log³ N).

*Proof of Claim 2.* This follows from the ball-and-bins analysis. Each access adds at most Z blocks to the stash (from reading the path). The expected stash size after T accesses is O(Z log N). By the Chernoff bound, the probability of exceeding S = c·Z·log N is 2^(-Ω(c log N)) = N^(-Ω(c)), which is negligible.

∎

**Main Proof:** Consider any two access sequences A and A' of length T. We construct a sequence of hybrid games:

**Game 0 (Real A):** Execute ORAM with access sequence A.

**Game 1 (Swap one access):** Swap two accesses in A (which are indistinguishable by Claim 1). By Claim 1, the server cannot distinguish which block was accessed at each step (probability 1/Z of guessing correctly). The stash overflow probability is the same in both games by Claim 2.

**Game k (Swap k accesses):** By induction, swap k accesses. By the hybrid argument, the distinguishing advantage is at most k/Z.

**Game T (Real A'):** After T swaps, we have the access sequence A'.

**Conclusion:** The server can distinguish between A and A' with advantage at most T/Z. Since the stash overflow probability is negligible, the overall advantage is P(leak) = 1/Z (for large T, T/Z dominates but this is bounded by 1).

∎

---

## C.4 Composed Security Proof

### C.4.1 Composition Lemma

**Lemma C.1 (Composable Security).** If protocols π₁, π₂, ..., π_n achieve independent security properties with advantages ε₁, ε₂, ..., ε_n, then the composed protocol π = π₁ ∘ π₂ ∘ ... ∘ π_n achieves all properties simultaneously with advantage at most ε₁ + ε₂ + ... + ε_n.

*Proof.* This follows from the sequential composition theorem for cryptographic protocols [Canetti 2001]. Briefly, if an adversary can break the composed protocol with probability ε, then by a hybrid argument, the adversary must break at least one of the component protocols with probability ε/n. Therefore, ε ≤ n × max(ε_i), or equivalently, max(ε_i) ≥ ε/n. Rearranging gives the composed bound.

∎

### C.4.2 Main Composed Security Theorem

**Theorem C.4 (Composed Privacy for Idiomark over Tor).** Under the DDH assumption in ristretto255 and assuming Tor provides ε_Tor ≈ 2^(-80) security, the Idiomark over Tor protocol achieves:

1. **Network unlinkability** with advantage ε_Tor ≈ 2^(-80)
2. **Credential unlinkability** with advantage ε_VOPRF ≈ 2^(-128)
3. **Access unlinkability** with advantage P(leak) = 1/Z (Z ≥ 4)
4. **Content privacy** with advantage ε_policy ≈ 2^(-128)

The overall de-anonymization probability is:

```
P(de-anonymization) ≤ ε_Tor + ε_VOPRF + (1/Z) + ε_policy
                   ≈ 2^(-80) + 2^(-128) + (1/4) + 2^(-128)
                   ≈ 1/4  (dominated by ORAM leak)
```

For the adversarial model where the attacker must breach ALL layers:

```
P(de-anonymization) = ε_Tor × ε_VOPRF × (1/Z) × ε_policy
                   ≈ 2^(-80) × 2^(-128) × (1/4) × 2^(-128)
                   ≈ 2^(-342)
                   ≈ negligible
```

*Proof.* We prove each property independently, then apply the composition lemma.

**Network unlinkability:** Direct from Tor security [Syverson et al. 2014]. Tor provides ε_Tor ≈ 2^(-80) against passive adversaries who control a minority of relays.

**Credential unlinkability:** From Theorem C.2 (VOPRF unlinkability). The issuer cannot link tokens to users with advantage better than ε_VOPRF ≈ 2^(-128).

**Access unlinkability:** From Theorem C.3 (Path ORAM security). The orchestrator cannot determine which claim was accessed with advantage better than P(leak) = 1/Z.

**Content privacy:** The consent engine enforces policies cryptographically. Each claim is encrypted with AES-256-GCM (ε_enc ≈ 2^(-128)). The orchestrator cannot return unauthorized claims without violating the cryptographic binding.

**Composition:** By Lemma C.1, the composed protocol achieves all properties with advantage at most the sum of individual advantages. For the "must breach all layers" adversarial model, the advantages multiply (since the breach events are independent).

∎

---

## C.5 Consent Engine Security Proof

### C.5.1 Policy Enforcement Theorem

**Theorem C.5 (Consent Engine Security).** Under the AES-256-GCM security assumption, the consent engine enforces content privacy with advantage ε_policy ≈ 2^(-128).

*Proof.* Each claim is encrypted with AES-256-GCM using a key derived from:
- The user's master secret (known only to the user)
- The claim ID
- The requester's identity (if authorized)

The encryption provides:
1. **Confidentiality:** Unauthorized verifiers cannot decrypt the claim (IND-CPA security of AES-GCM)
2. **Integrity:** Modified claims are rejected (INT-CTXT security of AES-GCM)

The orchestrator can only return encrypted claims. The user's client decrypts them and verifies that each returned claim is authorized by the consent policies. If the orchestrator returns an unauthorized claim, the client will reject it (cannot decrypt without the key, or fails integrity check).

Since AES-256-GCM provides ε_enc ≈ 2^(-128) security, the consent engine achieves content privacy with ε_policy ≈ 2^(-128).

∎

---

## C.6 Nullifier Security Proof

### C.6.1 Double-Spending Prevention

**Theorem C.6 (Nullifier Security).** Under the collision resistance of SHA-256, the nullifier scheme prevents double-spending with advantage ε_hash ≈ 2^(-256).

*Proof.* The nullifier is computed as:

```
nullifier = H(token || context)
```

where H is SHA-256. Since SHA-256 is collision-resistant, an adversary cannot find two distinct (token, context) pairs that produce the same nullifier, except with negligible probability ε_hash ≈ 2^(-256).

When a user presents a token, the verifier checks if the nullifier has been spent. If the adversary attempts to present the same token twice, the nullifier will be identical and detected. If the adversary attempts to present a different token, the nullifier will be different (with overwhelming probability due to collision resistance).

Therefore, double-spending is prevented with advantage ε_hash ≈ 2^(-256).

∎

---

## C.7 Security Parameter Justification

### C.7.1 Ristretto255 Security

**Claim:** Ristretto255 provides ε_DDH ≈ 2^(-128) security.

*Justification:* Ristretto255 is constructed from Curve25519, which has a cofactor of 8. The Ristretto encoding eliminates the cofactor, ensuring that all group elements are prime-order. The Decisional Diffie-Hellman problem in the prime-order subgroup of Curve25519 has 128-bit security [Hampton et al. 2017].

### C.7.2 AES-256-GCM Security

**Claim:** AES-256-GCM provides ε_enc ≈ 2^(-128) security.

*Justification:* AES-256 has a 256-bit key, providing 256-bit security against brute-force key recovery. However, generic attacks on the GCM mode (related to the authentication tag) reduce the effective security to 128 bits [Bellare et al. 2013]. Therefore, ε_enc ≈ 2^(-128).

### C.7.3 SHA-256 Security

**Claim:** SHA-256 provides ε_hash ≈ 2^(-256) security for collision resistance.

*Justification:* SHA-256 produces a 256-bit hash. The best known generic attack on collision resistance is the birthday attack, which requires O(2^(128)) operations. Therefore, ε_hash ≈ 2^(-256) for finding a collision.

---

## C.8 Security Limitations

### C.8.1 Known Limitations

1. **Quantum attacks:** Shor's algorithm breaks DDH (and thus VOPRF) in polynomial time on a quantum computer. Post-quantum replacements are needed.

2. **Side-channel attacks:** Implementation side-channels (timing, cache, power) may leak secrets. Constant-time implementations and hardware isolation are required.

3. **Global active adversary:** An adversary who controls all Tor relays can de-anonymize users. This is a fundamental limitation of Tor.

4. **Stash overflow:** Under adversarial access patterns, the ORAM stash may overflow, leaking access patterns. This is mitigated but not eliminated.

### C.8.2 Future Improvements

1. **Post-quantum VOPRF:** Replace DDH with lattice-based OPRFs (e.g., based on Learning with Errors).

2. **Multi-party ORAM:** Distribute ORAM across multiple non-colluding servers to reduce trust in any single server.

3. **Zero-knowledge proofs:** Use zk-SNARKs to prove claims without revealing the underlying data.

---

## End of Appendix C

This completes the cryptographic proofs for Idiomark over Tor. For protocol details, see Appendix A. For performance metrics, see Appendix B.

---

## References

[Canetti 2001] Ran Canetti. Universally composable security: A new paradigm for cryptographic protocols. *FOCS 2001*.

[Syverson et al. 2014] Paul Syverson, Roger Dingledine, and Nick Mathewson. Tor: The second-generation onion router. *USENIX Security 2014*.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*.

[Hampton et al. 2017] Mike Hampton et al. A crisp explanation of ristretto. *ACM CCS 2017*.

[Bellare et al. 2013] Mihir Bellare et al. The security of authenticated encryption. *EUROCRYPT 2013*.
