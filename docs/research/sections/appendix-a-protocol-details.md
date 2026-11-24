# Appendix A: Protocol Details

This appendix provides detailed protocol specifications for Idiomark over Tor, including message formats, cryptographic constructions, and state machines.

---

## A.1 Notation and Preliminaries

### A.1.1 Cryptographic Primitives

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

### A.1.2 Security Parameters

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

## A.2 VOPRF Protocol Specification

### A.2.1 Setup Algorithm

```
Input: None
Output: (sk, pk)

1. sk ← 𝔾  // Generate random scalar as secret key
2. pk = sk × G  // Compute public key
3. Return (sk, pk)
```

### A.2.2 Token Blinding Algorithm (Client)

```
Input: None
Output: (token, r, blinded_token)

1. token ← {0,1}^256  // Generate random token
2. r ← 𝔾  // Generate random blinding factor
3. T = HashToGroup(token)  // Hash token to group element
4. blinded_token = r × T  // Blind the token
5. Return (token, r, blinded_token)
```

### A.2.3 VOPRF Evaluation Algorithm (Issuer)

```
Input: blinded_token, sk
Output: (evaluated_token, proof)

1. evaluated_token = sk × blinded_token
2. proof = DLEQ_Prove(G, pk, blinded_token, evaluated_token, sk)
3. Return (evaluated_token, proof)
```

### A.2.4 DLEQ Proof Algorithm

The Batch-DLEQ proof proves that `evaluated_token = sk × blinded_token` without revealing `sk`.

```
DLEQ_Prove(G, pk, blinded_token, evaluated_token, sk):
Input: G (base point), pk = sk × G, blinded_token, evaluated_token, sk
Output: proof = (commitments, challenge, responses)

1. n = len(blinded_token)  // Batch size
2. commitments = []
3. random_scalars = []

4. for i in 0..n-1:
5.     r_i ← 𝔾
6.     random_scalars.append(r_i)
7.     C_i = r_i × blinded_token[i]
8.     commitments.append(C_i)

9. // Compute challenge
10. challenge_data = G || pk || commitments || blinded_tokens || evaluated_tokens
11. challenge = H(challenge_data)

12. // Compute responses
13. responses = []
14. for i in 0..n-1:
15.     s_i = r_i + challenge × sk (mod l)
16.     responses.append(s_i)

17. Return (commitments, challenge, responses)
```

### A.2.5 DLEQ Verification Algorithm

```
DLEQ_Verify(G, pk, blinded_tokens, evaluated_tokens, proof):
Input: G, pk, blinded_tokens, evaluated_tokens, proof
Output: true if valid, false otherwise

1. (commitments, challenge, responses) = proof
2. n = len(blinded_tokens)

3. // Reconstruct commitments
4. for i in 0..n-1:
5.     // Verify: s_i × blinded_token[i] = C_i + challenge × evaluated_token[i]
6.     lhs = responses[i] × blinded_tokens[i]
7.     rhs = commitments[i] + challenge × evaluated_tokens[i]
8.     if lhs ≠ rhs:
9.         return false

10. // Verify challenge
11. challenge_data = G || pk || commitments || blinded_tokens || evaluated_tokens
12. expected_challenge = H(challenge_data)
13. if challenge ≠ expected_challenge:
14.     return false

15. return true
```

### A.2.6 Token Unblinding Algorithm (Client)

```
Input: token, r, evaluated_token, proof, pk
Output: anonymous_token

1. // Verify DLEQ proof
2. if !DLEQ_Verify(G, pk, blinded_token, evaluated_token, proof):
3.     throw "Invalid proof"

4. // Unblind token
5. r_inv = ModularInverse(r, l)  // Compute modular inverse
6. anonymous_token = r_inv × evaluated_token

7. Return anonymous_token
```

### A.2.7 Token Presentation Algorithm (Client)

```
Input: anonymous_token, context, epoch
Output: presentation

1. // Derive shared secret
2. shared_secret = HKDF(
3.     salt = H(context),
4.     key = anonymous_token,
5.     info = "Idiomark Token HMAC v1"
6. )

7. // Compute HMAC
8. hmac = HMAC-SHA256(shared_secret, context)

9. // Compute nullifier
10. nullifier = H(anonymous_token || context)

11. presentation = {
12.     token: anonymous_token,
13.     hmac: hmac,
14.     epoch: epoch,
15.     nullifier: nullifier
16. }

17. Return presentation
```

---

## A.3 Path ORAM Protocol Specification

### A.3.1 Data Structures

```
Block:
    id: string              // 32-byte block identifier
    data: Uint8Array        // B bytes (encrypted claim data)
    position: bigint        // Leaf position (0 to 2^depth - 1)

Bucket:
    blocks: Block[Z]        // Z blocks per bucket

Stash:
    blocks: Block[]         // Up to S blocks (S = 100)

PositionMap:
    map: Map<string, bigint>  // block_id → position
    encrypted: bool           // true if encrypted
```

### A.3.2 ORAM Initialization

```
InitializeORAM(N_blocks):
Input: N_blocks (number of blocks to store)
Output: (tree, position_map, stash)

1. depth = ceil(log2(N_blocks))
2. num_buckets = 2^(depth + 1) - 1
3. tree = Bucket[num_buckets]
4. for i in 0..num_buckets-1:
5.     tree[i] = Bucket()  // Initialize empty bucket
6.
7. position_map = PositionMap()
8. position_map.map = HashMap()
9. position_map.encrypted = false
10.
11. stash = Stash()
12. stash.blocks = []
13.
14. Return (tree, position_map, stash)
```

### A.3.3 ORAM Read Algorithm

```
ORAM_Read(block_id, position_map, tree, stash):
Input: block_id, position_map, tree, stash
Output: (block, position_map', tree', stash')

1. // Get position for this block
2. if block_id not in position_map.map:
3.     return null  // Block doesn't exist
4.
5. position = position_map.map[block_id]

6. // Read path from root to leaf
7. path = GetPath(position, depth)  // Returns array of bucket indices

8. // Search for block in path
9. found_block = null
10. for bucket_idx in path:
11.     for i in 0..Z-1:
12.         if tree[bucket_idx].blocks[i].id == block_id:
13.             found_block = tree[bucket_idx].blocks[i]
14.             tree[bucket_idx].blocks[i] = null  // Remove from tree
15.             break

16. // Search in stash
17. if found_block == null:
18.     for i in 0..len(stash.blocks)-1:
19.         if stash.blocks[i].id == block_id:
20.             found_block = stash.blocks[i]
21.             stash.blocks.remove(i)
22.             break

23. if found_block == null:
24.     return null  // Block not found

25. // Assign new random position
26. new_position = RandomBigInt() mod 2^depth
27. position_map.map[block_id] = new_position

28. // Evict blocks from stash to path
29. (tree', stash') = Evict(path, tree, stash, position_map)

30. Return (found_block, position_map, tree', stash')
```

### A.3.4 ORAM Write Algorithm

```
ORAM_Write(block, position_map, tree, stash):
Input: block (with id and data), position_map, tree, stash
Output: (position_map', tree', stash')

1. // Assign random position
2. position = RandomBigInt() mod 2^depth
3. position_map.map[block.id] = position

4. // Add block to stash
5. stash.blocks.append(block)

6. // Evict blocks from stash to path
7. path = GetPath(position, depth)
8. (tree', stash') = Evict(path, tree, stash, position_map)

9. Return (position_map, tree', stash')
```

### A.3.5 ORAM Eviction Algorithm

```
Evict(path, tree, stash, position_map):
Input: path (array of bucket indices), tree, stash, position_map
Output: (tree', stash')

1. // Process from bottom of tree to top
2. for level in reversed(range(depth + 1)):
3.     bucket_idx = path[level]
4.     bucket = tree[bucket_idx]

5.     // Find blocks in stash that belong in this bucket
6.     to_evict = []
7.     for block in stash.blocks:
8.         block_pos = position_map.map[block.id]
9.         if IsOnPath(block_pos, level, depth):
10.            to_evict.append(block)

11.    // Fill empty slots in bucket
12.    for block in to_evict:
13.        for i in 0..Z-1:
14.            if bucket.blocks[i] == null:
15.                bucket.blocks[i] = block
16.                // Remove from stash
17.                stash.blocks.remove(block)
18.                break

19.    // Check stash size
20.    if len(stash.blocks) > S:
21.        throw "Stash overflow!"

22. Return (tree, stash)
```

### A.3.6 Path Calculation Algorithm

```
GetPath(position, depth):
Input: position (leaf position), depth (tree depth)
Output: path (array of bucket indices from root to leaf)

1. path = []
2. current = position

3. for level in 0..depth:
4.     path.append(current)
5.     current = floor(current / 2)  // Parent index

5. return reverse(path)  // Root to leaf

IsOnPath(block_pos, level, depth):
Input: block_pos (block's leaf position), level (current level), depth
Output: true if block_pos is on the path for this level

1. level_size = 2^level
2. level_start = 0
3. level_end = 2^(level + 1) - 1

4. return (block_pos >= level_start and block_pos < level_end)
```

---

## A.4 Consent Engine Protocol

### A.4.1 Policy Format

```
Policy:
    claim_id: string               // Claim identifier
    allowed_requesters: string[]   // List of allowed verifier domains
    conditions: Condition[]        // Policy conditions

Condition:
    type: "time-range" | "usage-count" | "expiration"
    value: any
```

### A.4.2 Policy Evaluation Algorithm

```
EvaluateConsent(requested_claims, requester_id, policies):
Input: requested_claims (string[]), requester_id (string), policies (Policy[])
Output: filtered_claims (ClaimData[])

1. filtered_claims = []

2. for claim_id in requested_claims:
3.     policy = FindPolicy(claim_id, policies)
4.
5.     if policy == null:
6.         continue  // No explicit policy = deny
7.
8.     // Check if requester is allowed
9.     if requester_id not in policy.allowed_requesters:
10.        continue  // Requester not in allowlist
11.
12.    // Check conditions
13.    if !EvaluateConditions(policy.conditions):
14.        continue  // Conditions not met
15.
16.    // All checks passed: include claim
17.    claim_data = GetClaimData(claim_id)
18.    filtered_claims.append(claim_data)

19. // Log access attempt (immutable audit trail)
20. LogAccess({
21.    requester_id: requester_id,
22.    requested_claims: requested_claims,
23.    allowed_claims: filtered_claims.map(c => c.id),
24.    timestamp: Now()
25. })

26. Return filtered_claims
```

### A.4.3 Condition Evaluation Algorithm

```
EvaluateConditions(conditions):
Input: conditions (Condition[])
Output: true if all conditions are satisfied

1. for condition in conditions:
2.     if condition.type == "time-range":
3.         current_time = Now()
4.         if current_time < condition.value.start or
5.            current_time > condition.value.end:
6.             return false
7.
8.     else if condition.type == "usage-count":
9.         usage_count = GetUsageCount(condition.value.claim_id)
10.        if usage_count >= condition.value.max_count:
11.            return false
12.
13.    else if condition.type == "expiration":
14.        if Now() > condition.value.expiry_date:
15.            return false

16. return true
```

---

## A.5 Message Formats

### A.5.1 Token Issuance Request

```
// Client → Issuer
{
  "version": 1,
  "message_type": "issue_request",
  "blinded_tokens": [
    "<32 bytes blinded token>",
    "<32 bytes blinded token>",
    ...
  ],
  "epoch": 12345
}
```

### A.5.2 Token Issuance Response

```
// Issuer → Client
{
  "version": 1,
  "message_type": "issue_response",
  "evaluated_tokens": [
    "<32 bytes evaluated token>",
    "<32 bytes evaluated token>",
    ...
  ],
  "proof": {
    "commitments": ["<32 bytes commitment>", ...],
    "challenge": "<32 bytes challenge>",
    "responses": ["<32 bytes response>", ...]
  },
  "public_key": "<32 bytes issuer public key>",
  "epoch": 12345
}
```

### A.5.3 Token Verification Request

```
// Client → Verifier
{
  "version": 1,
  "message_type": "verify_request",
  "token": "<32 bytes anonymous token>",
  "hmac": "<32 bytes HMAC>",
  "nullifier": "<32 bytes nullifier>",
  "epoch": 12345,
  "context": "verifier.idiomark.onion"
}
```

### A.5.4 Token Verification Response

```
// Verifier → Client
{
  "version": 1,
  "message_type": "verify_response",
  "valid": true,
  "message": "Token verified successfully"
}
```

### A.5.5 ORAM Query Request

```
// Client → Orchestrator
{
  "version": 1,
  "message_type": "oram_query",
  "claim_id": "<32 bytes claim ID>",
  "position": "<8 bytes position>",
  "auth_token": {
    "token": "<32 bytes anonymous token>",
    "hmac": "<32 bytes HMAC>",
    "nullifier": "<32 bytes nullifier>"
  }
}
```

### A.5.6 ORAM Query Response

```
// Orchestrator → Client
{
  "version": 1,
  "message_type": "oram_response",
  "path": [
    {
      "bucket_index": 0,
      "blocks": [
        {
          "id": "<32 bytes block ID>",
          "data": "<4096 bytes encrypted block data>",
          "position": "<8 bytes position>"
        },
        ...
      ]
    },
    ...
  ],
  "new_position": "<8 bytes new position>"
}
```

---

## A.6 State Machines

### A.6.1 Client State Machine

```
┌─────────────┐
│   INIT      │
└──────┬──────┘
       │
       v
┌─────────────────┐
│ NEED_CREDENTIAL │  ←──┐
└────────┬────────┘     │
         │              │
         v              │
┌─────────────────┐     │
│ REQUEST_ISSUE   │     │
└────────┬────────┘     │
         │              │
         v              │
┌─────────────────┐     │
│ RECEIVE_TOKEN   │     │
└────────┬────────┘     │
         │              │
         v              │
┌─────────────────┐     │
│  HAVE_CREDENTIAL │ ───┘
└────────┬────────┘
         │
         v
┌─────────────────┐
│ CONNECT_TO_TOR  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ PRESENT_TOKEN   │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ QUERY_ORAM      │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ RECEIVE_CLAIM   │
└────────┬────────┘
         │
         v
┌─────────────────┐
│   COMPLETE      │
└─────────────────┘
```

### A.6.2 Verifier State Machine

```
┌─────────────┐
│   INIT      │
└──────┬──────┘
       │
       v
┌─────────────────┐
│ WAIT_FOR_TOKEN  │
└────────┬────────┘
         │
         v
┌─────────────────┐
│ VERIFY_TOKEN    │
└────────┬────────┘
         │
         ├─────── Invalid ────> REJECT
         │
         v (Valid)
┌─────────────────┐
│ CHECK_NULLIFIER │
└────────┬────────┘
         │
         ├─────── Spent ──────> REJECT
         │
         v (Not spent)
┌─────────────────┐
│ APPROVE_REQUEST │
└────────┬────────┘
         │
         v
┌─────────────────┐
│   COMPLETE      │
└─────────────────┘
```

---

## A.7 Error Codes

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

## End of Appendix A

For performance metrics, see Appendix B. For cryptographic proofs, see Appendix C.
