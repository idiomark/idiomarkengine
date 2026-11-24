# Idiomark - Data Models & Type System

Complete visualization of data structures, types, and their relationships throughout the system.

---

## 1. Core Type Hierarchy

```mermaid
graph TB
    subgraph CoreTypes["@idiomark/core/src/"]
        Base["types.ts<br/>(Base Types)"]
        Activity["types-activity.ts<br/>(Activity Types)"]
        Behavioral["types-behavioral.ts<br/>(Behavioral Types)"]
        V2["types-v2.ts<br/>(V2 Types)"]
        MCL["types-mcl.ts<br/>(MCL Types)"]
        IdiomarkF["types-idiomarkf.ts<br/>(Idiomark Framework)"]
        IdiomarkG["types-idiomarkg.ts<br/>(Idiomark Global)"]
        Robot["types-robot.ts<br/>(Robot Types)"]
        Dev["types-dev.ts<br/>(Developer Types)"]
        IdiomarkFJobs["types-idiomarkf-jobs.ts<br/>(Job Types)"]
    end

    subgraph Shared["Shared Types"]
        SDKTypes["@idiomark/sdk/src/types.ts"]
        API["@idiomark/api/src/types/"]
    end

    Base --> Activity
    Base --> Behavioral
    Base --> V2
    Activity --> IdiomarkF
    Activity --> IdiomarkG
    Behavioral --> Robot
    Dev --> MCL
    IdiomarkF --> IdiomarkFJobs

    CoreTypes -.->|exported to| Shared

    style Base fill:#e1f5fe
    style Activity fill:#b3e5fc
    style Behavioral fill:#81d4fa
    style V2 fill:#4fc3f7
```

---

## 2. Idiomark File Structure

```mermaid
graph TB
    subgraph IdiomarkFile["Idiomark File (.idiomark)"]
        Header["Header"]
        HeaderID["id: UUID"]
        HeaderVersion["version: string"]
        HeaderCreated["created: timestamp"]

        Profile["Profile Data"]
        Identity["identity block"]
        Activities["activities[]"]

        subgraph ActivityItem["Activity Item"]
            ActID["id: UUID"]
            ActAdapter["adapter: string"]
            ActTimestamp["timestamp: ISO8601"]
            ActData["data: Record<string, unknown>"]
        end

        Metadata["Metadata"]
        MetaTags["tags: string[]"]
        MetaSource["source: string"]
        MetaEncrypted["encrypted: boolean"]
    end

    Header --> Profile
    Profile --> Activities
    Activities --> ActivityItem
    Profile --> Metadata

    style Header fill:#c8e6c9
    style Profile fill:#a5d6a7
    style ActivityItem fill:#81c784
    style Metadata fill:#66bb6a
```

---

## 3. Profile Data Models

```mermaid
classDiagram
    class Profile {
        +UUID id
        +string version
        +timestamp created
        +timestamp updated
        +Identity identity
        +Activity[] activities
        +Metadata metadata
        +validate()
        +toJSON()
        +encrypt()
    }

    class Identity {
        +string name
        +string email
        +string handle
        +string avatar
        +PlatformAccount[] accounts
    }

    class Activity {
        +UUID id
        +string adapter
        +timestamp timestamp
        +ActivityType type
        +Record~string, unknown~ data
        +string sourceUrl
    }

    class Metadata {
        +string[] tags
        +string source
        +boolean encrypted
        +string checksum
    }

    class PlatformAccount {
        +string platform
        +string username
        +string profileUrl
        +boolean verified
    }

    Profile "1" --> "1" Identity
    Profile "1" --> "*" Activity
    Profile "1" --> "1" Metadata
    Identity "1" --> "*" PlatformAccount
```

---

## 4. Personality Block Structure

```mermaid
graph TB
    subgraph Personality["Personality Block"]
        Basics["Basics"]
        Name["name: string"]
        Element["element: string"]
        Description["description: string"]

        Voice["Voice Profile"]
        Tone["tone: string"]
        Style["style: string"]
        Vocabulary["vocabulary: string[]"]
        Quirks["quirks: string[]"]

        Traits["Traits"]
        Openness["openness: number"]
        Conscientiousness["conscientiousness: number"]
        Extraversion["extraversion: number"]
        Agreeableness["agreeableness: number"]
        Neuroticism["neuroticism: number"]

        Expertise["Expertise"]
        Domains["domains: string[]"]
        Knowledge["knowledge: Record~string, number~"]

        Behavior["Behavioral Patterns"]
        Responses["response_patterns: string[]"]
        Habits["habits: string[]"]

        Metadata["Personality Metadata"]
        Quotes["quotes: string[]"]
        Roasts["roasts: string[]"]
        Spiciness["spiciness: 1-10"]
    end

    Basics --> Voice
    Basics --> Traits
    Basics --> Expertise
    Voice --> Behavior
    Traits --> Behavior
    Behavior --> Metadata

    style Basics fill:#e1f5fe
    style Voice fill:#b3e5fc
    style Traits fill:#81d4fa
    style Expertise fill:#4fc3f7
    style Behavior fill:#29b6f6
```

---

## 5. Activity Type Taxonomy

```mermaid
mindmap
  root((Activity Types))
    Content Creation
      Post
      Comment
      Article
      Video
      Image
    Social Interaction
      Like
      Share
      Follow
      Mention
      Reply
    Achievement
      Badge
      Level Up
      Completion
      Streak
    Transaction
      Purchase
      Sale
      Trade
      Transfer
    Status
      Online/Offline
      Playing
      Watching
      Listening
    Code
      Commit
      PR
      Issue
      Review
    Health
      Steps
      Sleep
      Workout
      Heart Rate
```

---

## 6. Adapter Data Format

```mermaid
graph TB
    subgraph AdapterOutput["Adapter Output"]
        subgraph Raw["Raw Data"]
            Provider["provider: string"]
            Username["username: string"]
            Timestamps["timestamps: TimeRange"]
            Items["items: RawItem[]"]
        end

        subgraph Normalized["Normalized Data"]
            NormID["id: UUID"]
            NormAdapter["adapter: string"]
            NormType["type: ActivityType"]
            NormTimestamp["timestamp: ISO8601"]
            NormData["data: NormalizedData"]
        end

        subgraph Validated["Validated"]
            ValSchema["schema: ZodSchema"]
            ValErrors["errors: ValidationError[]"]
            ValValid["valid: boolean"]
        end
    end

    Raw --> Normalized
    Normalized --> Validated

    style Raw fill:#ffebee
    style Normalized fill:#c8e6c9
    style Validated fill:#c8e6c9
```

---

## 7. Crystal Transaction Model

```mermaid
classDiagram
    class CrystalWallet {
        +UUID id
        +UUID userId
        +bigint balance
        +bigint pending
        +timestamp created
        +getBalance()
        +addCrystals()
        +subtractCrystals()
    }

    class CrystalTransaction {
        +UUID id
        +UUID walletId
        +TransactionType type
        +bigint amount
        +string proofHash
        +timestamp timestamp
        +TransactionMetadata metadata
    }

    class TransactionType {
        <<enumeration>>
        EARNED
        SPENT
        TRANSFERRED
        BURNED
    }

    class TransactionMetadata {
        +string reason
        +string source
        +Contribution contribution
    }

    class Contribution {
        +UUID id
        +ContributionType type
        +UUID userId
        +timestamp timestamp
        +boolean verified
    }

    class Streak {
        +UUID walletId
        +int current
        +int longest
        +timestamp lastActivity
        +update()
        +check()
    }

    CrystalWallet "1" --> "*" CrystalTransaction
    CrystalWallet "1" --> "1" Streak
    CrystalTransaction --> TransactionType
    TransactionMetadata --> Contribution
```

---

## 8. API Request/Response Models

```mermaid
graph TB
    subgraph Requests["API Requests"]
        AuthReq["AuthRequest<br/>{provider, token}"]
        ProfileReq["ProfileRequest<br/>{profile data}"]
        UploadReq["UploadRequest<br/>{file, metadata}"]
        QueryReq["QueryRequest<br/>{filters, pagination}"]
    end

    subgraph Responses["API Responses"]
        AuthRes["AuthResponse<br/>{token, user}"]
        ProfileRes["ProfileResponse<br/>{id, data, checksum}"]
        UploadRes["UploadResponse<br/>{url, id}"]
        QueryRes["QueryResponse<br/>{results, total, page}"]
    end

    subgraph Errors["Error Responses"]
        ValidationError["400<br/>Validation Error"]
        AuthError["401<br/>Unauthorized"]
        NotFoundError["404<br/>Not Found"]
        ServerError["500<br/>Server Error"]
    end

    Requests -->|Success| Responses
    Requests -->|Failure| Errors

    style Requests fill:#e1f5fe
    style Responses fill:#c8e6c9
    style Errors fill:#ffebee
```

---

## 9. Session & Authentication Models

```mermaid
classDiagram
    class Session {
        +string token
        +UUID userId
        +timestamp expiresAt
        +SessionData data
        +isValid()
        +refresh()
        +revoke()
    }

    class User {
        +UUID id
        +string email
        +string name
        +string avatar
        +OAuthAccount[] accounts
        +CrystalWallet wallet
        +Profile[] profiles
    }

    class OAuthAccount {
        +string provider
        +string providerAccountId
        +refresh_token
        +access_token
        +expires_at
    }

    class CrystalWallet {
        +UUID id
        +bigint balance
        +Streak streak
    }

    class Streak {
        +int current
        +int longest
        +timestamp lastActivity
    }

    Session "1" --> "1" User
    User "1" --> "*" OAuthAccount
    User "1" --> "1" CrystalWallet
    CrystalWallet "1" --> "1" Streak
    User "1" --> "*" Profile
```

---

## 10. Marketplace Models

```mermaid
classDiagram
    class MarketplaceItem {
        +UUID id
        +string title
        +string description
        +ItemType type
        +bigint price
        +string creator
        +ItemStats stats
        +ItemMetadata metadata
    }

    class ItemType {
        <<enumeration>>
        PERSONALITY
        TEMPLATE
        ADAPTER
        TOOL
    }

    class ItemStats {
        +int downloads
        +int likes
        +float rating
        +int reviews
    }

    class ItemMetadata {
        +string[] tags
        +string version
        +timestamp created
        +timestamp updated
        +License license
    }

    class Review {
        +UUID id
        +UUID itemId
        +UUID userId
        +int rating
        +string comment
        +timestamp created
    }

    class Transaction {
        +UUID id
        +UUID itemId
        +UUID buyerId
        +UUID sellerId
        +bigint amount
        +timestamp timestamp
    }

    MarketplaceItem "1" --> "*" Review
    MarketplaceItem "1" --> "*" Transaction
    MarketplaceItem --> ItemType
    MarketplaceItem --> ItemStats
    MarketplaceItem --> ItemMetadata
```

---

## 11. Data Validation Pipeline

```mermaid
flowchart LR
    Input[Raw Input] --> Schema[Zod Schema Validation]
    Schema -->|Valid| Type[Type Guards]
    Schema -->|Invalid| Error1[Validation Error]

    Type -->|Pass| Sanitize[Sanitization]
    Type -->|Fail| Error2[Type Error]

    Sanitize --> Transform[Data Transformation]
    Transform --> Normalize[Normalization]

    Normalize -->|Success| Output[Validated Data]
    Normalize -->|Failure| Error3[Processing Error]

    Output --> Encrypt{Encryption?}
    Encrypt -->|Yes| Encrypted[Encrypted Data]
    Encrypt -->|No| Final[Final Output]

    Encrypted --> Final

    style Input fill:#e1f5fe
    style Output fill:#c8e6c9
    style Error1 fill:#ffebee
    style Error2 fill:#ffebee
    style Error3 fill:#ffebee
    style Final fill:#a5d6a7
```

---

## 12. Encryption Data Flow

```mermaid
sequenceDiagram
    participant Client as Client
    participant Crypto as Crypto Module
    participant KeyStore as Key Storage
    participant DB as Database

    Client->>Crypto: Generate key pair
    Crypto->>KeyStore: Store private key
    KeyStore-->>Client: Key ID

    Client->>Crypto: Encrypt data
    Crypto->>Crypto: AES-256-GCM encrypt
    Crypto-->>Client: Encrypted data + nonce

    Client->>DB: Store encrypted profile
    DB-->>Client: Profile ID

    Note over Client,DB: Retrieval Flow

    Client->>DB: Request profile
    DB-->>Client: Encrypted data

    Client->>KeyStore: Request private key
    KeyStore-->>Crypto: Private key

    Crypto->>Crypto: Decrypt with private key
    Crypto-->>Client: Decrypted data
```

---

## Type Reference Matrix

| Package | Main Types | Purpose |
|---------|------------|---------|
| `@idiomark/core` | `Profile`, `Activity`, `Personality` | Core data structures |
| `@idiomark/crystals` | `Wallet`, `Transaction`, `Streak` | Economic layer |
| `@idiomark/sdk` | `SDKConfig`, `SDKResponse` | SDK interfaces |
| `@idiomark/api` | `APIRequest`, `APIResponse` | API contracts |
| `web/lib` | `MarketplaceItem`, `Bounty` | Frontend types |

---

## Data Size Estimates

| Entity | Typical Size | Max Size | Notes |
|--------|--------------|----------|-------|
| Profile | 5-50 KB | 1 MB | Grows with activities |
| Activity | 1-5 KB | 100 KB | Varies by adapter |
| Personality | 2-10 KB | 50 KB | Voice profile + traits |
| Crystal Transaction | 500 B | 2 KB | Ledger entry |
| Session | 1-2 KB | 10 KB | JWT + metadata |

---

*Generated for Idiomark data models and type system visualization*
