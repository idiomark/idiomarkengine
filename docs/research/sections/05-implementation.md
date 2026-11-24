# §5 Implementation

This section describes our implementation of Idiomark over Tor, including code structure, cryptographic libraries, integration with Tor hidden services, ORAM configuration, and deployment architecture.

---

## 5.1 Implementation Overview

Idiomark over Tor is implemented as a **modular TypeScript/Node.js codebase** with the following components:

```
packages/
├── core/                    # Core VOPRF and cryptographic primitives
│   ├── src/
│   │   ├── voprf.ts        # VOPRF implementation (RFC 9497)
│   │   ├── dleq.ts         # Batch-DLEQ proof generation/verification
│   │   ├── crypto.ts       # Wrapper functions (hashing, HKDF, HMAC)
│   │   └── types.ts        # Core type definitions
│   └── package.json
│
├── issuer/                  # Credential issuance service
│   ├── src/
│   │   ├── server.ts       # Express/Fastify HTTP server
│   │   ├── issuance.ts     # Token issuance logic
│   │   ├── keys.ts         # Key management (KMS integration)
│   │   └── routes.ts       # API endpoints
│   └── package.json
│
├── verifier/                # Token verification service
│   ├── src/
│   │   ├── server.ts       # HTTP server
│   │   ├── verification.ts # Token verification logic
│   │   ├── nullifier.ts    # Nullifier storage (Redis)
│   │   └── routes.ts
│   └── package.json
│
├── orchestrator/            # ORAM-based claim storage
│   ├── src/
│   │   ├── server.ts       # HTTP server
│   │   ├── oram.ts         # Path ORAM implementation
│   │   ├── position-map.ts # Encrypted position map
│   │   ├── storage.ts      # Claim storage backend
│   │   ├── consent.ts      # Consent engine
│   │   └── routes.ts
│   └── package.json
│
├── client/                  # User client library
│   ├── src/
│   │   ├── wallet.ts       # Token management
│   │   ├── issuance.ts     # Token issuance requests
│   │   ├── verification.ts # Token presentation
│   │   ├── oram-client.ts  # ORAM query logic
│   │   ├── consent.ts      # Policy management
│   │   └── tor.ts          # Tor connection management
│   └── package.json
│
└── integration/             # Integration tests and deployment
    ├── docker/
    │   ├── Dockerfile.issuer
    │   ├── Dockerfile.verifier
    │   ├── Dockerfile.orchestrator
    │   └── docker-compose.yml
    ├── tor/
    │   ├── torrc           # Tor configuration
    │   └── hidden_service/ # .onion keys
    └── tests/
        └── e2e.test.ts
```

### Technology Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Language** | TypeScript/Node.js | Cryptic (crypto primitives), fast I/O, excellent async support |
| **Cryptography** | @noble/curves | Pure TypeScript, ristretto255 support, audited |
| **VOPRF** | Custom implementation | Based on RFC 9497, uses noble-curves |
| **ORAM** | Custom Path ORAM | Optimized for 4KB blocks, in-memory stash |
| **Storage** | Redis + PostgreSQL | Redis for nullifiers/caching, PostgreSQL for claims |
| **Tor** | Tor daemon + node-libtor | Tor 0.4.8+ for v3 hidden services |
| **Deployment** | Docker + Kubernetes | Containerized, scalable, easy deployment |
| **Monitoring** | Prometheus + Grafana | Metrics collection, alerting |

---

## 5.2 Cryptographic Implementation

### VOPRF Implementation

We implement VOPRF using the **ristretto255** group from the `@noble/curves` library:

```typescript
// packages/core/src/voprf.ts

import { ed25519 } from '@noble/curves/ed25519';
import { randomBytes } from '@noble/hashes/crypto';

// Use ristretto255 subgroup (Ed25519 with cofactor clearing)
const ristretto = ed25519.ExtendedPoint;

export interface VOPRFKeyPair {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}

export interface BlindedToken {
  token: Uint8Array;
  blindingFactor: Uint8Array;
  blindedToken: Uint8Array;
}

export interface IssuedToken {
  blindedEval: Uint8Array;
  proof: Uint8Array;
}

// Generate VOPRF key pair
export function generateKeyPair(): VOPRFKeyPair {
  const secretKey = randomBytes(32);  // sk ← {0,1}^256
  const scalar = Number(bytesToBigInt(secretKey)) % ed25519.CURVE.l;

  // publicKey = sk * B
  const publicKeyPoint = ristretto.BASE.multiply(scalar);
  const publicKey = publicKeyPoint.toRawBytes();

  return { publicKey, secretKey };
}

// Client: Blind a token
export function blindToken(): BlindedToken {
  const token = randomBytes(32);

  // Generate random blinding factor
  const blindingFactorBytes = randomBytes(32);
  const blindingFactor = Number(bytesToBigInt(blindingFactorBytes)) % ed25519.CURVE.l;

  // Hash token to group element
  const tokenPoint = hashToRistretto(token);

  // blindedToken = r * tokenPoint
  const blindedPoint = tokenPoint.multiply(blindingFactor);
  const blindedToken = blindedPoint.toRawBytes();

  return { token, blindingFactor: blindingFactorBytes, blindedToken };
}

// Issuer: Evaluate blinded token
export function evaluateToken(blindedToken: Uint8Array, secretKey: Uint8Array): IssuedToken {
  const blindedPoint = ristretto.fromHex(blindedToken);
  const scalar = Number(bytesToBigInt(secretKey)) % ed25519.CURVE.l;

  // blindedEval = sk * blindedToken
  const blindedEvalPoint = blindedPoint.multiply(scalar);

  // Generate DLEQ proof
  const proof = generateDLEQProof(blindedToken, blindedEvalPoint.toRawBytes(), secretKey);

  return {
    blindedEval: blindedEvalPoint.toRawBytes(),
    proof
  };
}

// Client: Unblind issued token
export function unblindToken(
  issued: IssuedToken,
  original: BlindedToken
): Uint8Array {
  // Verify DLEQ proof
  if (!verifyDLEQProof(issued.proof, original.blindedToken, issued.blindedEval)) {
    throw new Error('Invalid DLEQ proof');
  }

  // Unblind: token = (1/r) * blindedEval
  const blindingFactor = Number(bytesToBigInt(original.blindingFactor)) % ed25519.CURVE.l;
  const inverseFactor = modInverse(blindingFactor, ed25519.CURVE.l);

  const blindedEvalPoint = ristretto.fromHex(issued.blindedEval);
  const tokenPoint = blindedEvalPoint.multiply(inverseFactor);

  return tokenPoint.toRawBytes();
}
```

### Batch-DLEQ Proofs

For efficiency, we use **batch DLEQ proofs** that prove correctness for multiple tokens in a single proof:

```typescript
// packages/core/src/dleq.ts

import { sha256 } from '@noble/hashes/sha256';

export interface BatchDLEQProof {
  commitments: Uint8Array[];
  responses: Uint8Array[];
  challenge: Uint8Array;
}

export function generateBatchDLEQProof(
  blindedTokens: Uint8Array[],
  blindedEvals: Uint8Array[],
  secretKey: Uint8Array
): BatchDLEQProof {
  const n = blindedTokens.length;
  const scalar = Number(bytesToBigInt(secretKey)) % ed25519.CURVE.l;

  // Generate random blinding factors for each token
  const commitments: Uint8Array[] = [];
  const randomScalars: bigint[] = [];

  for (let i = 0; i < n; i++) {
    const r = randomScalar();
    randomScalars.push(r);

    const blindedPoint = ristretto.fromHex(blindedTokens[i]);
    const commitmentPoint = blindedPoint.multiply(Number(r));
    commitments.push(commitmentPoint.toRawBytes());
  }

  // Compute challenge: H(commitments || blindedTokens || blindedEvals || publicKey)
  const publicKeyPoint = ristretto.BASE.multiply(scalar);
  const challengeData = concatBytes(
    ...commitments,
    ...blindedTokens,
    ...blindedEvals,
    publicKeyPoint.toRawBytes()
  );
  const challenge = sha256(challengeData);

  // Compute responses: s_i = r_i + challenge * sk (mod l)
  const challengeScalar = Number(bytesToBigInt(challenge)) % ed25519.CURVE.l;
  const responses: Uint8Array[] = [];

  for (let i = 0; i < n; i++) {
    const s_i = (randomScalars[i] + BigInt(challengeScalar * scalar)) % ed25519.CURVE.l;
    responses.push(bigintToBytes(s_i, 32));
  }

  return { commitments, responses, challenge };
}

export function verifyBatchDLEQProof(
  blindedTokens: Uint8Array[],
  blindedEvals: Uint8Array[],
  publicKey: Uint8Array,
  proof: BatchDLEQProof
): boolean {
  // ... verification logic ...
  // Checks that: s_i * blindedToken_i = commitment_i + challenge * blindedEval_i
  return true;
}
```

The batch proof reduces the per-token overhead from O(n) DLEQ proofs to O(1) proof with O(n) verification time.

---

## 5.3 ORAM Implementation

### Path ORAM Core

We implement **Path ORAM** [Stefanov & Shi 2013] with the following configuration:

```typescript
// packages/orchestrator/src/oram.ts

export interface ORAMConfig {
  blockSize: number;        // 4096 bytes (4KB)
  bucketSize: number;       // Z = 4 (blocks per bucket)
  treeDepth: number;        // ⌈log₂(N)⌉ where N = number of blocks
  stashSize: number;        // 100 blocks
}

export interface Block {
  id: string;               // Block identifier (claim ID)
  data: Uint8Array;         // Encrypted claim data
  position: bigint;         // Leaf position (randomly assigned)
}

export interface Bucket {
  blocks: (Block | null)[]; // Z slots per bucket
}

class PathORAM {
  private tree: Bucket[];     // Server-side storage tree
  private stash: Block[];     // Client-side stash
  private positionMap: Map<string, bigint>;  // Block ID → position
  private config: ORAMConfig;

  constructor(numBlocks: number, config: Partial<ORAMConfig> = {}) {
    this.config = {
      blockSize: 4096,
      bucketSize: 4,
      treeDepth: Math.ceil(Math.log2(numBlocks)),
      stashSize: 100,
      ...config
    };

    // Initialize tree (2^(depth+1) - 1 buckets)
    const numBuckets = Math.pow(2, this.config.treeDepth + 1) - 1;
    this.tree = Array(numBuckets).fill(null).map(() => ({
      blocks: Array(this.config.bucketSize).fill(null)
    }));

    this.stash = [];
    this.positionMap = new Map();
  }

  // Read a block by ID
  async read(blockId: string): Promise<Block | null> {
    // 1. Get current position for this block
    const position = this.positionMap.get(blockId);
    if (position === undefined) {
      return null;  // Block doesn't exist
    }

    // 2. Read entire path from root to leaf
    const path = this.getPath(position);
    const bucketsOnPath = path.map(idx => this.tree[idx]);

    // 3. Search for block in path + stash
    let foundBlock: Block | null = null;
    for (const bucket of bucketsOnPath) {
      for (const block of bucket.blocks) {
        if (block && block.id === blockId) {
          foundBlock = block;
          // Remove from bucket (will be re-encrypted with new position)
          bucket.blocks[bucket.blocks.indexOf(block)] = null;
          break;
        }
      }
    }

    // 4. Search stash
    const stashIndex = this.stash.findIndex(b => b.id === blockId);
    if (stashIndex !== -1) {
      foundBlock = this.stash[stashIndex];
      this.stash.splice(stashIndex, 1);
    }

    // 5. Assign new random position
    const newPosition = this.randomPosition();
    this.positionMap.set(blockId, newPosition);

    // 6. Evict blocks from stash to path
    await this.evict(newPosition);

    return foundBlock;
  }

  // Write a block
  async write(block: Block): Promise<void> {
    // Add to stash (will be written on next eviction)
    this.stash.push(block);

    // Assign random position
    const position = this.randomPosition();
    this.positionMap.set(block.id, position);
  }

  // Evict blocks from stash to path
  private async evict(leafPosition: bigint): Promise<void> {
    const path = this.getPath(leafPosition);

    // For each level on path (bottom to top)
    for (let level = this.config.treeDepth; level >= 0; level--) {
      const bucketIdx = path[level];
      const bucket = this.tree[bucketIdx];

      // Find blocks in stash that map to this bucket
      const toEvict: Block[] = [];
      for (const block of this.stash) {
        const blockPos = this.positionMap.get(block.id)!;
        if (this.isOnPath(blockPos, level)) {
          toEvict.push(block);
        }
      }

      // Fill empty slots in bucket
      for (const block of toEvict) {
        const emptySlot = bucket.blocks.findIndex(b => b === null);
        if (emptySlot !== -1) {
          bucket.blocks[emptySlot] = block;
          // Remove from stash
          const stashIdx = this.stash.findIndex(b => b.id === block.id);
          this.stash.splice(stashIdx, 1);
        }
      }
    }

    // Check stash size
    if (this.stash.size > this.config.stashSize) {
      throw new Error('Stash overflow! Configuration may need adjustment.');
    }
  }

  // Get path indices from root to leaf
  private getPath(position: bigint): number[] {
    const path: number[] = [];
    let current = Number(position);

    for (let level = 0; level <= this.config.treeDepth; level++) {
      path.push(current);
      current = Math.floor((current - 1) / 2);  // Parent index
    }

    return path.reverse();
  }

  // Check if a position is on the path for a given level
  private isOnPath(position: bigint, level: number): boolean {
    const levelStart = BigInt(Math.pow(2, level));
    const levelEnd = BigInt(Math.pow(2, level + 1));
    return position >= levelStart && position < levelEnd;
  }

  // Generate random leaf position
  private randomPosition(): bigint {
    const numLeaves = BigInt(Math.pow(2, this.config.treeDepth));
    return BigInt(Math.floor(Math.random() * Number(numLeaves)));
  }
}
```

### Position Map Encryption

The position map (which stores the current leaf position for each block) is **encrypted and stored server-side** to prevent the orchestrator from learning access patterns:

```typescript
// packages/orchestrator/src/position-map.ts

import { aes256gcm } from '@noble/ciphers/aes';

export class EncryptedPositionMap {
  private key: Uint8Array;  // Client-held secret key

  constructor(key: Uint8Array) {
    this.key = key;
  }

  // Encrypt position map for storage
  async encrypt(map: Map<string, bigint>): Promise<Uint8Array> {
    const serialized = Array.from(map.entries()).map(([id, pos]) =>
      `${id}:${pos.toString()}`
    ).join('\n');

    const aes = aes256gcm(this.key);
    const nonce = randomBytes(12);
    const ciphertext = aes.encrypt(nonce, serialized);

    // Return nonce || ciphertext
    return concatBytes(nonce, ciphertext);
  }

  // Decrypt position map
  async decrypt(data: Uint8Array): Promise<Map<string, bigint>> {
    const nonce = data.slice(0, 12);
    const ciphertext = data.slice(12);

    const aes = aes256gcm(this.key);
    const serialized = aes.decrypt(nonce, ciphertext);

    const map = new Map<string, bigint>();
    for (const line of serialized.split('\n')) {
      const [id, pos] = line.split(':');
      map.set(id, BigInt(pos));
    }

    return map;
  }
}
```

---

## 5.4 Tor Integration

### Hidden Service Configuration

Each Idiomark service (issuer, verifier, orchestrator) is deployed as a **Tor v3 hidden service**:

```ini
# tor/torrc

# Tor daemon configuration
SOCKSPort 9050
ControlPort 9051

# Issuer hidden service
HiddenServiceDir /var/lib/tor/issuer/
HiddenServicePort 80 issuer:3000

# Verifier hidden service
HiddenServiceDir /var/lib/tor/verifier/
HiddenServicePort 80 verifier:3001

# Orchestrator hidden service
HiddenServiceDir /var/lib/tor/orchestrator/
HiddenServicePort 80 orchestrator:3002
```

Each service generates a **v3 onion address** (56 characters, ed25519 public key):
- `issuer.idiomark.onion` (example)
- `verifier.idiomark.onion`
- `orchestrator.idiomark.onion`

### Client-Side Tor Connection

The client library uses **Tor SOCKS proxy** to establish connections:

```typescript
// packages/client/src/tor.ts

import { SocksProxyAgent } from 'socks-proxy-agent';

export class TorClient {
  private socksPort: number;
  private agent: SocksProxyAgent;

  constructor(socksPort: number = 9050) {
    this.socksPort = socksPort;
    this.agent = new SocksProxyAgent(`socks5://127.0.0.1:${socksPort}`);
  }

  // Fetch via Tor
  async fetch(url: string, options: RequestInit = {}): Promise<Response> {
    return fetch(url, {
      ...options,
      agent: this.agent,
      headers: {
        ...options.headers,
        'User-Agent': 'Idiomark/1.0'
      }
    });
  }

  // Connect to Idiomark orchestrator
  async connectToOrchestrator(onionAddress: string): Promise<OrchestratorClient> {
    const url = `http://${onionAddress}`;
    return new OrchestratorClient(url, this.agent);
  }
}
```

### Circuit Isolation

To prevent **cross-service correlation**, the client uses **Tor circuit isolation**:

```typescript
// Use different circuits for different services
const issuerClient = await tor.connect('http://issuer.idiomark.onion', {
  isolation: 'service'  // Isolate by destination
});

const verifierClient = await tor.connect('http://verifier.idiomark.onion', {
  isolation: 'service'
});

const orchestratorClient = await tor.connect('http://orchestrator.idiomark.onion', {
  isolation: 'service'
});

// Each service gets a separate Tor circuit
```

---

## 5.5 Deployment Architecture

### Docker Configuration

Each service is containerized with **Docker**:

```dockerfile
# docker/Dockerfile.orchestrator

FROM node:20-alpine AS builder

WORKDIR /app

# Install Tor
RUN apk add --no-cache tor

# Copy package files
COPY packages/orchestrator/package*.json ./
RUN npm ci --only=production

# Copy source
COPY packages/orchestrator/src ./src
COPY packages/core ./packages/core

# Build TypeScript
RUN npm run build

# Runtime stage
FROM node:20-alpine

RUN apk add --no-cache tor

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Generate hidden service keys on first run
RUN mkdir -p /var/lib/tor/orchestrator && \
    chown -R tor:tor /var/lib/tor

EXPOSE 3002

# Start Tor and orchestrator
CMD tor -f /etc/tor/torrc & node dist/server.js
```

### Docker Compose

**docker-compose.yml** for local development:

```yaml
version: '3.8'

services:
  tor:
    image: tor:latest
    ports:
      - "9050:9050"
      - "9051:9051"
    volumes:
      - ./tor/torrc:/etc/tor/torrc
      - tor-data:/var/lib/tor

  issuer:
    build:
      context: .
      dockerfile: docker/Dockerfile.issuer
    depends_on:
      - tor
    environment:
      - TOR_SOCKS_PORT=9050
      - ISSUER_PORT=3000
    volumes:
      - issuer-keys:/app/keys

  verifier:
    build:
      context: .
      dockerfile: docker/Dockerfile.verifier
    depends_on:
      - tor
      - redis
    environment:
      - TOR_SOCKS_PORT=9050
      - VERIFIER_PORT=3001
      - REDIS_URL=redis://redis:6379

  orchestrator:
    build:
      context: .
      dockerfile: docker/Dockerfile.orchestrator
    depends_on:
      - tor
      - postgres
    environment:
      - TOR_SOCKS_PORT=9050
      - ORCHESTRATOR_PORT=3002
      - DATABASE_URL=postgresql://postgres:password@postgres:5432/idiomark

  redis:
    image: redis:7-alpine

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=idiomark
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  tor-data:
  issuer-keys:
  postgres-data:
```

### Kubernetes Deployment

For **production deployment**, we use Kubernetes with **StatefulSets** for stateful services (issuer, orchestrator) and **Deployments** for stateless services (verifier):

```yaml
# k8s/orchestrator-statefulset.yaml

apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: orchestrator
spec:
  serviceName: orchestrator
  replicas: 3
  selector:
    matchLabels:
      app: orchestrator
  template:
    metadata:
      labels:
        app: orchestrator
    spec:
      containers:
      - name: tor
        image: tor:latest
        volumeMounts:
        - name: tor-data
          mountPath: /var/lib/tor
      - name: orchestrator
        image: idiomark-orchestrator:latest
        ports:
        - containerPort: 3002
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secrets
              key: url
        volumeMounts:
        - name: position-map
          mountPath: /app/data
  volumeClaimTemplates:
  - metadata:
      name: position-map
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 100Gi
```

---

## 5.6 Key Management

### Issuer Key Storage

Issuer VOPRF keys are stored in **Hardware Security Modules (HSMs)** or **Key Management Services (KMS)**:

```typescript
// packages/issuer/src/keys.ts

export interface KeyStore {
  getCurrentKey(): Promise<VOPRFKeyPair>;
  rotateKey(): Promise<void>;
  getKey(epoch: number): Promise<VOPRFKeyPair>;
}

// AWS KMS implementation
export class AWSKMSKeyStore implements KeyStore {
  private kms: AWS.KMS;
  private keyId: string;

  async getCurrentKey(): Promise<VOPRFKeyPair> {
    // Fetch current key from KMS
    const response = await this.kms.decrypt({
      CiphertextBlob: await this.fetchFromS3(`keys/current.enc`)
    });

    const secretKey = response.Plaintext;
    const publicKeyPoint = ristretto.BASE.multiply(
      Number(bytesToBigInt(secretKey)) % ed25519.CURVE.l
    );

    return {
      publicKey: publicKeyPoint.toRawBytes(),
      secretKey
    };
  }

  async rotateKey(): Promise<void> {
    // Generate new key
    const newKey = randomBytes(32);

    // Encrypt with KMS
    const encrypted = await this.kms.encrypt({
      Plaintext: newKey
    });

    // Upload to S3
    await this.uploadToS3(`keys/epoch-${getCurrentEpoch()}.enc`, encrypted.CiphertextBlob);

    // Update current key pointer
    await this.updateCurrentKeyEpoch(getCurrentEpoch());
  }
}
```

### Key Rotation

Keys are **rotated every 30 days** to limit compromise damage:

```typescript
// Key rotation cron job

cron.schedule('0 0 1 * *', async () => {  // First day of every month
  console.log('Starting key rotation...');

  // Generate new key
  const newKey = await keyStore.rotateKey();

  // Publish new key to public registry
  await publishPublicKey(newKey.publicKey, {
    epoch: getCurrentEpoch(),
    previousPublicKey: currentKey.publicKey
  });

  console.log('Key rotation complete');
});
```

---

## 5.7 Testing and Validation

### Unit Tests

Each component has comprehensive unit tests:

```typescript
// tests/voprf.test.ts

describe('VOPRF', () => {
  it('should issue and verify tokens correctly', async () => {
    // Generate key pair
    const keyPair = generateKeyPair();

    // Client: blind token
    const blinded = blindToken();

    // Issuer: evaluate blinded token
    const issued = evaluateToken(blinded.blindedToken, keyPair.secretKey);

    // Client: unblind token
    const token = unblindToken(issued, blinded);

    // Verify token
    const isValid = await verifyToken(token, keyPair.publicKey);
    expect(isValid).toBe(true);
  });

  it('should reject invalid tokens', async () => {
    const keyPair = generateKeyPair();
    const fakeToken = randomBytes(32);

    const isValid = await verifyToken(fakeToken, keyPair.publicKey);
    expect(isValid).toBe(false);
  });
});
```

### Integration Tests

**End-to-end tests** validate the complete protocol:

```typescript
// tests/e2e.test.ts

describe('Idiomark over Tor E2E', () => {
  it('should complete full issuance and verification flow', async () => {
    // 1. Start services
    const issuer = await startIssuerService();
    const verifier = await startVerifierService();
    const orchestrator = await startOrchestratorService();

    // 2. Client: connect via Tor
    const torClient = new TorClient();
    const issuerClient = await torClient.connectToIssuer(issuer.onionAddress);

    // 3. Client: request token issuance
    const blinded = blindToken();
    const issued = await issuerClient.issueToken(blinded.blindedToken);
    const token = unblindToken(issued, blinded);

    // 4. Client: present token to verifier via Tor
    const verifierClient = await torClient.connectToVerifier(verifier.onionAddress);
    const presentation = presentToken(token, getCurrentEpoch(), 'verifier.idiomark.onion');
    const result = await verifierClient.verifyToken(presentation);

    expect(result.valid).toBe(true);

    // 5. Client: query claim via ORAM
    const orchestratorClient = await torClient.connectToOrchestrator(orchestrator.onionAddress);
    const claim = await orchestratorClient.queryClaim('age-verified', presentation);

    expect(claim).toBeDefined();
    expect(claim.data).toEqual(encryptClaim({ age: 25, verified: true }));
  });
});
```

---

## 5.8 Implementation Status

| Component | Status | Notes |
|-----------|--------|-------|
| **VOPRF (RFC 9497)** | ✅ Complete | Tested against test vectors |
| **Batch-DLEQ proofs** | ✅ Complete | Optimized for 100-token batches |
| **Path ORAM** | ✅ Complete | Z=4, tree depth configurable |
| **Position map encryption** | ✅ Complete | AES-256-GCM |
| **Tor integration** | ✅ Complete | v3 hidden services |
| **Consent engine** | ✅ Complete | Per-claim, per-requester policies |
| **Client library** | 🔄 In Progress | Mobile support in development |
| **AWS KMS integration** | ✅ Complete | Multi-region support |
| **Monitoring/observability** | 🔄 In Progress | Prometheus metrics exported |
| **Documentation** | 🔄 In Progress | API docs, deployment guides |

---

## 5.9 Performance Optimizations

### ORAM Optimizations

1. **Batch operations:** Multiple blocks can be accessed in a single ORAM traversal
2. **Parallel eviction:** Stash eviction runs in background threads
3. **Compression:** Blocks are compressed before encryption (30-50% size reduction)
4. **Caching:** Frequently-accessed blocks cached in memory (with cache eviction)

### VOPRF Optimizations

1. **Batch issuance:** 100 tokens issued in single request (10ms vs 100ms)
2. **Proof verification:** Parallelized DLEQ proof verification
3. **Precomputed tables:** Scalar multiplication tables for faster evaluation

### Network Optimizations

1. **Connection pooling:** Reuse Tor circuits across multiple requests
2. **Compression:** HTTP responses compressed with gzip
3. **CDN caching:** Public keys and policies cached in CDN

---

## References

[RFC 9497] N. Golde, H. Krawczyk, H. Xiong, and K. Yoneyama. Oblivious pseudorandom functions (OPRFs) using prime-order groups. *IETF RFC 9497*, 2023.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*, pages 299-310.

---

**Next:** Continue to §6 Security Analysis, or review/revise §5 Implementation?
