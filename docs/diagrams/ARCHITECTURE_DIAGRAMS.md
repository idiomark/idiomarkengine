# Idiomark - Complete Architecture Diagrams

Complete visual representation of the Idiomark repository architecture and component connections.

---

## 1. Repository Overview (Monorepo Structure)

```mermaid
graph TB
    subgraph Root["idiomark/"]
        subgraph Web["web/ (Next.js Frontend)"]
            WApp["app/"]
            WComp["components/"]
            WLib["lib/"]
        end

        subgraph Packages["packages/"]
            Core["@idiomark/core"]
            API["@idiomark/api"]
            SDK["@idiomark/sdk"]
            Crystals["@idiomark/crystals"]

            subgraph Adapters["adapters/ (60+)"]
                A1["twitter"]
                A2["github"]
                A3["reddit"]
                A4["...60+ adapters"]
            end

            subgraph PlatformSDK["Platform SDKs"]
                Android["mobile-sdk-android"]
                IOS["mobile-sdk-ios"]
                Browser["browser-extension"]
                VSCode["vscode-extension"]
            end

            subgraph Services["Services"]
                Infra["inference"]
                Sync["sync"]
                Storage["storage"]
                Identity["identity"]
            end

            subgraph Integrations["Integrations"]
                MCP["mcp"]
                Teams["teams"]
                Cabinet["cabinet-sdk"]
            end
        end

        subgraph Infra["Infrastructure"]
            Docs["docs-site/"]
            Terraform["terraform/"]
            Scripts["scripts/"]
            Spec["spec/"]
        end
    end

    Web -->|imports| Core
    Web -->|imports| SDK
    Web -->|imports| API
    Web -->|imports| Crystals

    SDK -->|uses| Core
    API -->|uses| Core
    API -->|uses| Crystals

    style Root fill:#e1f5fe
    style Web fill:#bbdefb
    style Packages fill:#90caf9
    style Core fill:#64b5f6
    style API fill:#42a5f5
    style SDK fill:#2196f3
    style Crystals fill:#1976d2
```

---

## 2. Web App Routes & PEPs

```mermaid
graph TB
    subgraph WebApp["web/app/"]
        subgraph V1Features["V1 Core Features"]
            Home["/ (Landing)"]
            Train["/train"]
            Extract["/extract"]
            Validate["/validate"]
        end

        subgraph PEPs["Protocol Extension Projects"]
            Fun["/fun (Idiomark-Fun)"]
            IdiomarkD["/idiomarkd (IdiomarkD)"]
            IdiomarkH["/idiomarkh (Future)"]
        end

        subgraph Community["Community"]
            Marketplace["/marketplace"]
            Bounties["/bounties"]
            HallOfFame["/hall-of-fame"]
            Contribute["/contribute"]
        end

        subgraph Dev["Developer"]
            Docs["/docs"]
            Elements["/elements"]
            Careers["/careers"]
            News["/news"]
        end

        subgraph Auth["Authentication"]
            Login["/login"]
            Signup["/signup"]
            Account["/account"]
        end

        subgraph Extension["Extension/Tools"]
            MCP["/mcp"]
            Extension["/extension"]
            Download["/download"]
        end
    end

    subgraph Lib["web/lib/"]
        Personalities["personalities/ (200+)"]
        API["api.ts"]
        Auth["auth-session.ts"]
        Market["marketplace-data.ts"]
    end

    subgraph Components["web/components/"]
        Nav["navigation.tsx"]
        Footer["footer.tsx"]
        FunComp["fun/"]
        IdiomarkDComp["idiomarkd/"]
    end

    Home --> Nav
    Train --> Nav
    Fun --> Nav
    PEPs --> Personalities

    style V1Features fill:#c8e6c9
    style PEPs fill:#ffccbc
    style Community fill:#b2dfdb
    style Dev fill:#b3e5fc
```

---

## 3. Core Package Structure

```mermaid
graph TB
    subgraph CorePackage["@idiomark/core/src/"]
        subgraph Analysis["Analysis Engine"]
            Analyzer["analyzer.ts"]
            AST["ast-analyzer.ts"]
            NLP["analyzer-nlp.ts"]
            Dev["analyzer-dev.ts"]
        end

        subgraph Generation["Generation"]
            Generator["generator.ts"]
            Prompts["prompts.ts"]
            Personality["personality-prompt.ts"]
        end

        subgraph Processing["Processing"]
            Extractor["extractor.ts"]
            Processor["activity-processor.ts"]
            Factory["activity-factory.ts"]
        end

        subgraph IO["I/O"]
            Reader["reader.ts"]
            Loader["loader.ts"]
            Validator["validator.ts"]
        end

        subgraph Types["Type System"]
            Base["types.ts"]
            Activity["types-activity.ts"]
            Behavioral["types-behavioral.ts"]
            V2["types-v2.ts"]
            MCL["types-mcl.ts"]
        end

        subgraph Crypto["Cryptography"]
            CryptoKeys["crypto/"]
            Biometrics["biometrics/"]
        end

        subgraph Advanced["Advanced"]
            Anticipatory["anticipatory/"]
            Matching["matching/"]
            Proximity["proximity/"]
            Coordination["coordination/"]
        end
    end

    Analyzer --> Types
    Generator --> Prompts
    Processor --> Activity
    Reader --> Loader

    style Analysis fill:#fff3e0
    style Generation fill:#fce4ec
    style Processing fill:#e8f5e9
    style IO fill:#e3f2fd
```

---

## 4. API Architecture

```mermaid
graph TB
    subgraph API["@idiomark/api/src/"]
        Index["index.ts (Fastify Server)"]

        subgraph Routes["Routes/"]
            Auth["auth.routes.ts"]
            Profile["profile.routes.ts"]
            Encrypted["profile-encrypted.routes.ts"]
            Posts["posts.routes.ts"]
            Threads["threads.routes.ts"]
            MFA["mfa.routes.ts"]
            Crystals["crystals/"]
        end

        subgraph Services["Services/"]
            AuthService["auth/"]
            ProfileSvc["profile/"]
            Encryption["encryption/"]
            CrystalSvc["crystals/"]
        end

        subgraph Middleware["Middleware/"]
            AuthMW["auth/"]
            RateLimit["rate-limit/"]
            Validator["validator/"]
        end

        subgraph DB["Database Layer"]
            PG["PostgreSQL"]
            Redis["Redis Cache"]
            Lib["lib/"]
        end
    end

    Index --> Routes
    Routes --> Middleware
    Routes --> Services
    Services --> DB

    subgraph External["External Dependencies"]
        Fastify["@fastify/*"]
        JWT["jose"]
        Crypto["@noble/*"]
        Crystals["@idiomark/crystals"]
    end

    Services --> Crystals
    Routes --> External

    style API fill:#e8eaf6
    style Routes fill:#c5cae9
    style Services fill:#9fa8da
```

---

## 5. Crystals Economic Layer

```mermaid
graph TB
    subgraph Crystals["@idiomark/crystals/src/"]
        subgraph Wallet["Wallet"]
            WalletIndex["wallet/"]
            Keys["keys.ts"]
            Balance["balance.ts"]
        end

        subgraph Ledger["Ledger"]
            LedgerIndex["ledger/"]
            Transactions["transactions.ts"]
            Proofs["proofs.ts"]
        end

        subgraph Streaks["Streaks"]
            StreaksIndex["streaks/"]
            Tracking["tracking.ts"]
            Rewards["rewards.ts"]
        end

        subgraph Rules["Rules Engine"]
            RulesIndex["rules/"]
            Events["events/"]
            Earning["earning-rules.ts"]
        end

        subgraph Crypto["Crypto"]
            CryptoIndex["crypto/"]
            Signatures["signatures.ts"]
            Hashing["hashing.ts"]
        end
    end

    Wallet --> Ledger
    Wallet --> Crypto
    Streaks --> Rules
    Rules --> Events
    Ledger --> Crypto

    style Crystals fill:#f3e5f5
    style Wallet fill:#e1bee7
    style Ledger fill:#ce93d8
    style Streaks fill:#ba68c8
    style Rules fill:#ab47bc
```

---

## 6. SDK Architecture

```mermaid
graph TB
    subgraph SDK["@idiomark/sdk/src/"]
        Index["index.ts"]
        Client["client.ts"]
        Config["config.ts"]

        subgraph Methods["Methods"]
            Extract["extract.ts"]
            Validate["validate.ts"]
        end

        subgraph Services["Services"]
            Storage["storage.ts"]
            Sync["sync.ts"]
            Inference["inference.ts"]
        end

        subgraph Types["Types"]
            SDKTypes["types.ts"]
            Prompt["prompt.ts"]
        end
    end

    Index --> Client
    Client --> Methods
    Client --> Services
    Methods --> Config
    Services --> Types

    subgraph Dependencies["Dependencies"]
        Core["@idiomark/core"]
        API["@idiomark/api"]
    end

    Client --> Dependencies

    style SDK fill:#fff8e1
    style Methods fill:#ffecb3
    style Services fill:#ffe082
```

---

## 7. Adapters System

```mermaid
graph LR
    subgraph AdaptersHub["packages/adapters/"]
        Registry["registry.json"]
        AdapterBase["ADAPTER_BASE.md"]

        subgraph Social["Social Media"]
            Twitter["twitter/"]
            Reddit["reddit/"]
            Bluesky["bluesky/"]
            Mastodon["mastodon/"]
            Threads["threads/"]
        end

        subgraph Dev["Developer"]
            GitHub["github/"]
            GitLab["gitlab/"]
            StackOverflow["stackexchange/"]
            HackerNews["hackernews/"]
            LeetCode["leetcode/"]
        end

        subgraph Professional["Professional"]
            LinkedIn["linkedin/"]
            Behance["behance/"]
            Discourse["discourse/"]
        end

        subgraph Gaming["Gaming"]
            Steam["steam/"]
            Xbox["xbox/"]
            Roblox["roblox/"]
            Fortnite["fortnite/"]
            Minecraft["minecraft/"]
        end

        subgraph Communication["Communication"]
            Discord["discord/"]
            Slack["slack/"]
            Telegram["telegram/"]
            Signal["signal/"]
        end

        subgraph Other["Other (40+)"]
            Spotify["spotify/"]
            YouTube["youtube/"]
            Notion["notion/"]
            Fitbit["fitbit/"]
            Whoop["whoop/"]
            VRChat["vrchat/"]
        end
    end

    Registry --> Social
    Registry --> Dev
    Registry --> Professional
    Registry --> Gaming
    Registry --> Communication
    Registry --> Other

    style AdaptersHub fill:#efebe9
    style Social fill:#ffccbc
    style Dev fill:#b2dfdb
    style Gaming fill:#d1c4e9
```

---

## 8. Data Flow Diagram

```mermaid
sequenceDiagram
    participant User as User
    participant Web as Web App
    participant SDK as @idiomark/sdk
    participant Core as @idiomark/core
    participant API as @idiomark/api
    participant DB as Database
    participant Crystal as @idiomark/crystals

    User->>Web: Upload data / connect adapter
    Web->>SDK: extract()
    SDK->>Core: Extractor.extract()
    Core-->>SDK: Raw data

    SDK->>Core: Analyzer.analyze()
    Core-->>SDK: Idiomark Profile

    Web->>API: POST /profile
    API->>DB: Store encrypted profile
    DB-->>API: Profile ID

    User->>Web: Generate personality
    Web->>Core: Generator.generate()
    Core-->>Web: Personality block

    User->>Web: Contribute
    Web->>Crystal: Record contribution
    Crystal->>Crystal: Calculate crystals
    Crystal-->>Web: Balance updated

    Web->>API: Sync crystals
    API->>DB: Update ledger
```

---

## 9. Component Dependency Graph

```mermaid
graph TB
    subgraph Foundation["Foundation Layer"]
        Core["@idiomark/core"]
        Crystals["@idiomark/crystals"]
    end

    subgraph Platform["Platform Layer"]
        SDK["@idiomark/sdk"]
        API["@idiomark/api"]
        Storage["@idiomark/storage"]
        Sync["@idiomark/sync"]
        Identity["@idiomark/identity"]
    end

    subgraph Frontend["Frontend Layer"]
        Web["web/"]
    end

    subgraph Extensions["Extension Layer"]
        Adapters["adapters/"]
        Mobile["mobile-sdk-*"]
        Browser["browser-extension"]
        VSCode["vscode-extension"]
        MCP["mcp"]
    end

    Core --> SDK
    Core --> API
    Crystals --> API

    SDK --> Web
    API --> Web
    Storage --> Web
    Sync --> Web

    Core --> Adapters
    SDK --> Mobile
    SDK --> Browser
    SDK --> VSCode
    SDK --> MCP

    style Foundation fill:#e8f5e9
    style Platform fill:#e3f2fd
    style Frontend fill:#fff3e0
    style Extensions fill:#f3e5f5
```

---

## 10. Authentication & Session Flow

```mermaid
sequenceDiagram
    participant Browser as Browser
    participant Web as web/app
    participant AuthLib as web/lib/auth-session.ts
    participant NextAuth as next-auth
    participant API as @idiomark/api

    Browser->>Web: Visit /login
    Web->>AuthLib: getAuthSession()
    AuthLib-->>Web: No session

    Browser->>Web: Click OAuth provider
    Web->>NextAuth: signIn(provider)
    NextAuth-->>Browser: Redirect to provider

    Browser-->>NextAuth: OAuth callback
    NextAuth->>Web: Create session

    Web->>API: POST /auth/verify
    API-->>Web: JWT token

    Web->>AuthLib: setSession(token)
    AuthLib-->>Browser: Store cookies

    Browser->>Web: Navigate to protected route
    Web->>AuthLib: getAuthSession()
    AuthLib-->>Web: User session
```

---

## 11. Personality Cabinet System

```mermaid
mindmap
  root((Personality Cabinet))
    Infrastructure
      Location: web/lib/personalities/
      32 Categories
      200+ Profiles
    Structure
      Voice Profiles
      Expertise Domains
      Spiciness Ratings
      Quotes
      Roasts
    Value to Idiomark Fun
      Hook: Delightful Selection
      Sinker: Behavioral Data
      Shareability: Viral Content
    Asset Value
      Cross-Cultural Taxonomy
      Voice Pattern Data
      Queryable Metadata
    Future Potential
      Game Dev NPCs
      Educational Layer
      Personality API
      Cultural Archive
```

---

## 12. File System Map

```mermaid
graph TB
    Root["idiomark/"]

    subgraph Config["Configuration"]
        PNPM["pnpm-workspace.yaml"]
        PackageJSON["package.json"]
        Turbo[".turbo/"]
    end

    subgraph Docs["Documentation"]
        DocsSite["docs-site/"]
        DocsInternal["docs-internal/"]
        Arch["ARCHITECTURE.md"]
        Read["README.md"]
    end

    subgraph Infra["Infrastructure"]
        Terraform["terraform/"]
        Scripts["scripts/"]
        GitHub[".github/"]
    end

    subgraph Specs["Specifications"]
        Spec["spec/"]
        Specs["specs/"]
        Cert["certification/"]
        Conf["conformance/"]
    end

    subgraph Examples["Examples"]
        Ex["examples/"]
        TestData["test-data/"]
        Profiles["profiles/"]
    end

    Root --> Config
    Root --> Docs
    Root --> Infra
    Root --> Specs
    Root --> Examples
    Root --> Packages["packages/"]
    Root --> Web["web/"]

    style Root fill:#1565c0,color:#fff
    style Config fill:#42a5f5
    style Docs fill:#1e88e5
    style Infra fill:#1976d2
```

---

## Legend

| Color | Meaning |
|-------|---------|
| 🟦 Blue | Core/Platform packages |
| 🟩 Green | V1 Features |
| 🟧 Orange | PEPs (Protocol Extensions) |
| 🟪 Purple | Infrastructure/Services |
| 🟫 Brown | Adapters |
| 🟨 Yellow | SDK/Tools |

---

*Generated for Idiomark repository architecture visualization*
