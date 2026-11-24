# Idiomark - Service Architecture & Deployment

Infrastructure and deployment architecture diagrams.

---

## 1. Complete Service Architecture

```mermaid
graph TB
    subgraph Clients["Clients"]
        WebClient["Web Browser<br/>idiomark.fun"]
        MobileClient["Mobile Apps<br/>iOS/Android"]
        Extension["Browser Extension<br/>Chrome/Firefox"]
        VSCodeClient["VS Code Extension"]
        MCPClient["MCP Client"]
    end

    subgraph Frontend["Frontend Layer"]
        WebApp["web/<br/>Next.js 16"]
    end

    subgraph Backend["Backend Layer"]
        API["@idiomark/api<br/>Fastify Server"]
        Inference["inference/<br/>AI Inference"]
        Extraction["extraction-service/<br/>Data Extraction"]
    end

    subgraph Data["Data Layer"]
        PostgreSQL["PostgreSQL<br/>Primary DB"]
        Redis["Redis<br/>Cache/Sessions"]
        S3["S3/Blob Storage<br/>File Storage"]
    end

    subgraph Auth["Authentication"]
        NextAuth["next-auth<br/>OAuth Provider"]
        SharedAuth["shared-auth/<br/>Session Management"]
    end

    subgraph Services["Core Services"]
        Storage["@idiomark/storage"]
        Sync["@idiomark/sync"]
        Identity["@idiomark/identity"]
        Crystals["@idiomark/crystals<br/>Economic Layer"]
    end

    Clients -->|HTTPS| Frontend
    Clients -->|API Calls| Backend
    Frontend -->|API| Backend

    Backend --> Auth
    Backend --> Services
    Backend --> Data

    Auth --> Data
    Services --> Data

    Inference -.->|AI Processing| Backend
    Extraction -.->|Data Parsing| Backend

    style Clients fill:#e1f5fe
    style Frontend fill:#b3e5fc
    style Backend fill:#81d4fa
    style Data fill:#4fc3f7
    style Auth fill:#29b6f6
    style Services fill:#03a9f4
```

---

## 2. Web App Component Tree

```mermaid
graph TB
    subgraph Web["web/"]
        subgraph AppRoutes["app/"]
            Layout["layout.tsx"]
            Page["page.tsx"]

            subgraph PEPs["PEP Pages"]
                FunRoute["fun/page.tsx"]
                IdiomarkDRoute["idiomarkd/page.tsx"]
            end

            subgraph V1["V1 Routes"]
                TrainRoute["train/page.tsx"]
                ExtractRoute["extract/page.tsx"]
                ValidateRoute["validate/page.tsx"]
            end
        end

        subgraph Components["components/"]
            Navigation["navigation.tsx"]
            Footer["footer.tsx"]

            subgraph FunComp["fun/"]
                FunNav["fun-navigation.tsx"]
                FunLogo["fun-logo.tsx"]
            end

            subgraph PCDComp["idiomarkd/"]
                IdiomarkDNav["idiomarkd-navigation.tsx"]
            end

            subgraph UI["ui/"]
                Button["button.tsx"]
                Card["card.tsx"]
            end
        end

        subgraph Lib["lib/"]
            API["api.ts"]
            Auth["auth-session.ts"]
            Bounty["bounty-api.ts"]
            MCL["mcl-api.ts"]
            Market["marketplace-data.ts"]
        end
    end

    Layout --> Navigation
    Layout --> Footer
    Layout --> Page

    FunRoute --> FunComp
    IdiomarkDRoute --> PCDComp
    Page --> UI

    Page --> API
    Page --> Auth

    style PEPs fill:#ffccbc
    style V1 fill:#c8e6c9
    style Components fill:#b2dfdb
    style Lib fill:#b3e5fc
```

---

## 3. Database Schema

```mermaid
erDiagram
    USER ||--o{ PROFILE : owns
    USER ||--o{ SESSION : has
    USER ||--o{ CRYSTAL_WALLET : owns

    PROFILE ||--o{ ACTIVITY : contains
    PROFILE ||--|| PERSONALITY : has

    ACTIVITY }o--|| ADAPTER : from
    ACTIVITY ||--o{ CONTRIBUTION : earns

    CONTRIBUTION ||--|| CRYSTAL : rewards
    CONTRIBUTION }o--|| EARNING_RULE : follows

    CRYSTAL_WALLET ||--o{ CRYSTAL : holds
    CRYSTAL_WALLET ||--o{ STREAK : tracks

    USER {
        uuid id PK
        string email
        string name
        timestamp created_at
    }

    PROFILE {
        uuid id PK
        uuid user_id FK
        json data
        boolean encrypted
        timestamp updated_at
    }

    PERSONALITY {
        uuid id PK
        string name
        json voice_profile
        json traits
    }

    ACTIVITY {
        uuid id PK
        uuid profile_id FK
        string adapter_id
        json raw_data
        timestamp timestamp
    }

    CONTRIBUTION {
        uuid id PK
        uuid user_id FK
        string type
        int crystal_amount
        timestamp earned_at
    }

    CRYSTAL {
        uuid id PK
        uuid wallet_id FK
        int amount
        string proof_hash
    }

    STREAK {
        uuid id PK
        uuid wallet_id FK
        int current_streak
        int longest_streak
        timestamp last_activity
    }
```

---

## 4. Deployment Architecture

```mermaid
graph TB
    subgraph Edge["Edge Layer"]
        CDN["CDN<br/>Static Assets"]
        Cloudflare["Cloudflare<br/>DDNS/WAF"]
    end

    subgress Frontend["Frontend Deployment"]
        Vercel["Vercel<br/>Next.js App"]
    end

    subgraph Backend["Backend Deployment"]
        Container["Docker Container<br/>API Server"]
    end

    subgress Database["Database Services"]
        RDS["AWS RDS<br/>PostgreSQL"]
        ElastiCache["ElastiCache<br/>Redis"]
    end

    subgress Storage["Storage Services"]
        S3["AWS S3<br/>Object Storage"]
    end

    subgress Monitoring["Monitoring"]
        Sentry["Sentry<br/>Error Tracking"]
        Analytics["Analytics<br/>Usage Metrics"]
    end

    Cloudflare --> CDN
    Cloudflare --> Vercel
    Cloudflare --> Container

    Vercel --> S3

    Container --> RDS
    Container --> ElastiCache
    Container --> S3

    Vercel --> Container
    Container --> Sentry
    Vercel --> Analytics

    style Edge fill:#e8f5e9
    style Frontend fill:#c8e6c9
    style Backend fill:#a5d6a7
    style Database fill:#81c784
    style Storage fill:#66bb6a
```

---

## 5. API Route Structure

```mermaid
graph TB
    subgraph APIRoutes["@idiomark/api/src/routes/"]
        subgraph AuthRoutes["Authentication"]
            Auth["auth.routes.ts"]
            MFA["mfa.routes.ts"]
        end

        subgraph ProfileRoutes["Profile Management"]
            Profile["profile.routes.ts"]
            ProfileEnc["profile-encrypted.routes.ts"]
        end

        subgraph ContentRoutes["Content"]
            Posts["posts.routes.ts"]
            Threads["threads.routes.ts"]
        end

        subgraph CrystalRoutes["Crystals Economy"]
            CrystalRoutes["crystals/"]
            Wallet["wallet.routes.ts"]
            Ledger["ledger.routes.ts"]
            Rules["rules.routes.ts"]
        end

        subgraph MiscRoutes["Miscellaneous"]
            Health["health.routes.ts"]
            IdiomarkA["idiomarka.routes.ts"]
        end
    end

    subgraph APISubroutes["Sub-routes"]
        Robot["robot/"]
        MCL["mcl/"]
        APIInternal["api/"]
    end

    AuthRoutes --> MFA
    ProfileRoutes --> ProfileEnc
    ContentRoutes --> Threads
    CrystalRoutes --> Wallet
    CrystalRoutes --> Ledger
    CrystalRoutes --> Rules

    MiscRoutes --> APISubroutes

    style AuthRoutes fill:#ffebee
    style ProfileRoutes fill:#e3f2fd
    style ContentRoutes fill:#f3e5f5
    style CrystalRoutes fill:#fff8e1
```

---

## 6. Development Workflow

```mermaid
graph LR
    subgraph Local["Local Development"]
        Dev["Developer"]
        Code["Code Editor"]
        Git["Git Local"]
    end

    subgress CI["Continuous Integration"]
        GitHub["GitHub Actions"]
        Turbo["Turborepo"]
        Test["Vitest Tests"]
        Lint["ESLint"]
        Build["Build Step"]
    end

    subgress Deploy["Deployment"]
        VercelDeploy["Vercel<br/>Web App"]
        ContainerDeploy["Container<br/>API Server"]
        DocsDeploy["Docusaurus<br/>Docs Site"]
    end

    subgress Env["Environments"]
        DevEnv["Development"]
        StagingEnv["Staging"]
        ProdEnv["Production"]
    end

    Dev --> Code
    Code --> Git
    Git --> GitHub

    GitHub --> Turbo
    Turbo --> Test
    Turbo --> Lint
    Turbo --> Build

    Test --> Build
    Lint --> Build

    Build --> VercelDeploy
    Build --> ContainerDeploy
    Build --> DocsDeploy

    VercelDeploy --> DevEnv
    VercelDeploy --> StagingEnv
    VercelDeploy --> ProdEnv

    style Local fill:#e1f5fe
    style CI fill:#fff3e0
    style Deploy fill:#e8f5e9
    style Env fill:#f3e5f5
```

---

## 7. Package Build Dependencies

```mermaid
graph TB
    subgraph BuildOrder["Turborepo Build Order"]
        subgraph Layer1["Layer 1: Foundation"]
            Core["@idiomark/core"]
            Crystals["@idiomark/crystals"]
        end

        subgraph Layer2["Layer 2: Platform"]
            Storage["@idiomark/storage"]
            Sync["@idiomark/sync"]
            Identity["@idiomark/identity"]
            Teams["@idiomark/teams"]
        end

        subgraph Layer3["Layer 3: Services"]
            API["@idiomark/api"]
            SDK["@idiomark/sdk"]
        end

        subgraph Layer4["Layer 4: Frontend"]
            Web["web/"]
            DocsSite["docs-site/"]
        end

        subgraph Layer5["Layer 5: Extensions"]
            Adapters["adapters/*"]
            Extensions["Extensions/*"]
        end
    end

    Core --> Layer2
    Crystals --> API

    Layer2 --> SDK
    Layer2 --> API

    SDK --> Web
    SDK --> Adapters
    API --> Web

    Core --> Adapters

    style Layer1 fill:#c8e6c9
    style Layer2 fill:#a5d6a7
    style Layer3 fill:#81c784
    style Layer4 fill:#66bb6a
    style Layer5 fill:#4caf50
```

---

## 8. State Management Flow

```mermaid
sequenceDiagram
    participant Client as Client
    participant React as React Component
    participant Hook as Custom Hook
    participant Lib as lib/* API
    participant API as Backend API
    participant Cache as Cache/Store

    Client->>React: Mount component
    React->>Hook: useCustomHook()
    Hook->>Cache: Check cache

    alt Cache Hit
        Cache-->>Hook: Return cached data
        Hook-->>React: data
    else Cache Miss
        Hook->>Lib: API call
        Lib->>API: fetch/endpoint
        API-->>Lib: JSON response
        Lib-->>Hook: parsed data
        Hook->>Cache: Store in cache
        Hook-->>React: data
    end

    React-->>Client: Render UI

    Client->>React: User action
    React->>Hook: mutate(data)
    Hook->>Lib: POST/PUT
    Lib->>API: Update
    API-->>Lib: Success
    Lib-->>Hook: Response
    Hook->>Cache: Invalidate cache
    Hook-->>React: updated data
    React-->>Client: Re-render
```

---

## 9. OAuth Integration Flow

```mermaid
flowchart TD
    Start([User clicks Login]) --> Provider{Select Provider}

    Provider -->|GitHub| GitHub[GitHub OAuth]
    Provider -->|Google| Google[Google OAuth]
    Provider -->|Discord| Discord[Discord OAuth]
    Provider -->|Others| Others[40+ Providers]

    GitHub --> OAuth[Redirect to Provider]
    Google --> OAuth
    Discord --> OAuth
    Others --> OAuth

    OAuth --> UserAuth{User Authorizes?}

    UserAuth -->|Yes| Callback[Provider Callback]
    UserAuth -->|No| Cancel([Return to Login])

    Callback --> NextAuth[next-auth handler]
    NextAuth --> Profile[Fetch User Profile]
    Profile --> Session[Create Session]
    Session --> JWT[Generate JWT]
    JWT --> API[@idiomark/api verify]
    API --> Success([Login Successful])

    style Provider fill:#e3f2fd
    style UserAuth fill:#fff3e0
    style Success fill:#c8e6c9
```

---

## 10. Error Handling Architecture

```mermaid
graph TB
    subgraph Sources["Error Sources"]
        Client["Client Errors"]
        Network["Network Errors"]
        Server["Server Errors"]
        Validation["Validation Errors"]
    end

    subgraph Handlers["Error Handlers"]
        TryCatch["try-catch blocks"]
        ErrorBoundary["React Error Boundaries"]
        Middleware["API Middleware"]
        SentryHook["Sentry Hooks"]
    end

    subgraph Reporting["Error Reporting"]
        Sentry["Sentry"]
        Console["Console Logging"]
        User["User Notifications"]
    end

    subgraph Recovery["Recovery"]
        Retry["Retry Logic"]
        Fallback["Fallback UI"]
        Redirect["Error Pages"]
    end

    Sources --> Handlers
    Handlers --> Reporting
    Handlers --> Recovery
    Reporting --> Recovery

    style Sources fill:#ffebee
    style Handlers fill:#fff3e0
    style Reporting fill:#e8f5e9
    style Recovery fill:#e3f2fd
```

---

## Environment Variables Matrix

| Variable | Web | API | SDK | Description |
|----------|-----|-----|-----|-------------|
| `NEXTAUTH_URL` | ✅ | ❌ | ❌ | NextAuth URL |
| `NEXTAUTH_SECRET` | ✅ | ❌ | ❌ | NextAuth secret |
| `DATABASE_URL` | ❌ | ✅ | ❌ | PostgreSQL connection |
| `REDIS_URL` | ❌ | ✅ | ❌ | Redis connection |
| `API_URL` | ✅ | ❌ | ✅ | Backend API URL |
| `JWT_SECRET` | ❌ | ✅ | ❌ | JWT signing secret |
| `SENTRY_DSN` | ✅ | ✅ | ❌ | Error tracking |
| `AWS_S3_BUCKET` | ✅ | ✅ | ❌ | S3 bucket name |

---

*Generated for Idiomark service architecture and deployment visualization*
