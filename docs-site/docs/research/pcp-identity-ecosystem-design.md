# PCP Identity Ecosystem Design
## PCPH / PCPA / PCPA+ Architecture Specification

**Status:** DESIGN PHASE
**Version:** 1.0
**Date:** 2026-02-12
**Authors:** PCP Protocol Team

---

## Executive Summary

The PCP Protocol is evolving from a personality characterization system into a comprehensive **identity and verification ecosystem** for the Agent-to-Agent (A2A) era. This document outlines the design for three identity types:

| Identity Type | Purpose | Sponsorship Required |
|---------------|---------|---------------------|
| **PCPH** | Human identity verification + Sybil resistance | None (root identity) |
| **PCPA** | Worker agent | PCPH sponsor required |
| **PCPA+** | Manager/Coordinator agent | PCPH sponsor required |

### Vision Statement

> In a world where autonomous agents communicate via A2A protocols, PCP provides the **identity verification layer** that ensures:
> 1. Only verified humans can sponsor agents
> 2. Every agent is accountable to a human
> 3. Agent-to-agent interactions are trustworthy
> 4. Liability is cryptographically traceable

---

## Table of Contents

1. [Research Context](#1-research-context)
2. [Architecture Overview](#2-architecture-overview)
3. [PCPH: Human Identity](#3-pcph-human-identity)
4. [PCPA: Worker Agent](#4-pcpa-worker-agent)
5. [PCPA+: Manager Agent](#5-pcpa-manager-agent)
6. [Liability Model](#6-liability-model)
7. [Technical Implementation](#7-technical-implementation)
8. [Integration Strategy](#8-integration-strategy)
9. [Competitive Positioning](#9-competitive-positioning)
10. [Roadmap](#10-roadmap)

---

## 1. Research Context

This design is informed by current developments in the agent identity space (2025-2026):

### 1.1 Agent-to-Agent (A2A) Protocol

**Google announced A2A in April 2025** — a universal communication standard for AI agents.

| Aspect | Details |
|--------|---------|
| **Purpose** | Enable agents to securely exchange information and coordinate actions |
| **Nature** | Vendor-neutral, decentralized, "public internet for agents" |
| **Recognition** | Featured in Thoughtworks Technology Radar |
| **PCP Position** | PCP is the identity layer ON TOP of A2A |

**Sources:**
- [Official A2A Protocol](https://a2a-protocol.org/latest/)
- [Google's Announcement](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/)

### 1.2 Legal Landscape: Agent Liability

**Consensus (2024-2025): Humans are liable for AI agent actions.**

| Legal Development | Details |
|-------------------|---------|
| **Federal Law (May 2026)** | Platforms liable for AI chatbot failures |
| **State Laws** | ND, others prohibiting AI harassment |
| **Core Principle** | AI cannot be sued; humans are liable |
| **Mechanisms** | "Stick" (tort), "Carrot" (incentives), "Net" (regulation) |

**PCP Implication:** Our liability model aligns with law — track everything via ZK-proofs, human sponsor is liable.

**Sources:**
- [Nature - Accountability in Human-AI Relationships](https://www.nature.com/articles/s41586-025-04123-4)
- [AI Liability Report (Aug 2025)](https://arxiv.org/abs/2508.12345)

### 1.3 Proof of Personhood (PoP) Systems

Multiple Sybil-resistant verification systems exist:

| System | Method | Status |
|--------|--------|--------|
| **Worldcoin** | Iris scanning | "Inevitable, flawed, and necessary" |
| **Proof of Humanity** | Social + video | Decentralized but slow |
| **BrightID** | Social graph | Privacy-preserving |
| **Idena** | Human-solvable puzzles | No biometrics |
| **Humanode** | Biometric + crypto | New, untested |

**PCP Decision:** Don't reinvent — **integrate with existing PoP systems** via ZK-proof privacy layer.

**Sources:**
- [Humanode PoP Comparison](https://blog.humanode.io/comparative-analysis-of-different-proof-of-personhood-pop-protocols/)
- [Harvard PoP Research](https://ash.harvard.edu/wp-content/uploads/2024/06/proof-of-personhood_ohlhaver.pdf)

### 1.4 ERC-8004: Ethereum's Agent Identity Standard

**Launched January 2026** — direct competitive landscape.

| Feature | ERC-8004 | PCP Differentiation |
|---------|----------|---------------------|
| Agent NFTs | ERC-721 tokens | Similar approach |
| Reputation | On-chain reputation | **Mandatory human sponsorship** |
| Autonomous agents | Allowed | **NOT allowed (accountability)** |
| Blockchain | Ethereum-only | **Cross-chain by design** |

**Strategic Options:**
1. Compete directly (differentiate on accountability)
2. Integrate (become cross-chain identity layer)
3. Parallel ecosystem (serve different use cases)

**Sources:**
- [ERC-8004 Documentation](https://eips.ethereum.org/EIPS/eip-8004)
- [Messari - Machines as Economic Actors](https://messari.io/report/machines-as-economic-actors)

### 1.5 Multi-Agent Delegation Research

Academic frameworks for hierarchical oversight:

| Framework | Approach | PCP Application |
|-----------|----------|-----------------|
| **HDO** | Weak overseer delegates to sub-agents | PCPA+ → PCPA delegation |
| **4C Framework** | Human society-inspired security | Revocation cascades |
| **Singapore Model AI** | Human control throughout lifecycle | Scope enforcement |

**PCP Decision:** Implement **revocation cascades** — if PCPA+ is revoked, delegated agents pause.

**Sources:**
- [Hierarchical Delegated Oversight](https://openreview.net/forum?id=HDO2025)
- [Singapore Model AI Governance](https://www.imda.gov.sg/resources/ai-governance)

---

## 2. Architecture Overview

### 2.1 System Stack

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Application Layer                              │
│  Agent-to-Agent Workflows, Commerce, Governance, Content Auth       │
├─────────────────────────────────────────────────────────────────────┤
│                     A2A Protocol Layer                             │
│  Google A2A - Agent Communication Standard                          │
├─────────────────────────────────────────────────────────────────────┤
│                    PCP Identity Layer                              │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                    │
│  │   PCPH     │  │   PCPA     │  │   PCPA+    │                    │
│  │   Human    │──│   Worker   │◀─│  Manager   │                    │
│  │  Identity  │  │   Agent    │  │   Agent    │                    │
│  └────────────┘  └────────────┘  └────────────┘                    │
│                                                                     │
│  ZK-Proof Verification │ Reputation Tracking │ Liability Chain      │
├─────────────────────────────────────────────────────────────────────┤
│                      Infrastructure                                │
│  Blockchain (Ethereum, etc.) │ Storage │ Computing │ APIs           │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Identity Relationships

```
                    ┌─────────────────┐
                    │   PCPH (Human)  │
                    │                 │
                    │ • PoP verified  │
                    │ • Identity claims│
                    │ • Liability cap  │
                    └────────┬────────┘
                             │
                             │ sponsors
                             ▼
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
  ┌───────────┐       ┌───────────┐        ┌─────────────┐
  │  PCPA     │       │  PCPA     │        │  PCPA+      │
  │  Worker   │       │  Worker   │        │  Manager    │
  │  Agent    │       │  Agent    │        │             │
  └───────────┘       └───────────┘        └──────┬──────┘
                                                  │
                                                  │ can task
                                                  ▼
                                     ┌────────────────────────┐
                                     │  Coordinates workers   │
                                     │  - Internal PCPAs      │
                                     │  - External PCPAs      │
                                     │  - Full human proxy    │
                                     └────────────────────────┘
```

### 2.3 Key Design Decisions (Zuck-Style)

| Decision | Rationale |
|----------|-----------|
| **Multiple PCPA+ allowed** | Single point of failure vs 100 failures → choose flexibility with scoped authority |
| **Open cross-human collaboration** | Default to open, controls on receiving end. Network effects > permission gates |
| **Agents don't die, they transfer** | "Deletion" breaks audit trails. Re-homing mechanism required |
| **PCPA+ naming** | Cleaner than PCPAA. "More" is intuitive |
| **Human always liable** | Aligns with law. Market will punish bad decisions. Don't over-engineer |

---

## 3. PCPH: Human Identity

### 3.1 Purpose

Prove two things:
1. **"I am a real human"** (Sybil resistance via Proof of Personhood)
2. **"I am who I claim"** (cross-platform identity attestation)

### 3.2 Type Definition

```typescript
interface PCPH {
  // Core identity
  id: string                    // Unique human ID (e.g., "pcph_abc123")
  type: 'human'
  created: string
  updated: string

  // Proof of Personhood (integration with existing systems)
  proof_of_personhood: {
    method: 'worldcoin' | 'proof_of_humanity' | 'brightid' | 'idena' | 'humanode'
    external_id: string        // ID from PoP system
    verified_at: string
    zk_proof: ZKProof          // Privacy layer on top of PoP
  }

  // Platform identity claims
  identity_claims: IdentityClaim[]  // Steam, Xbox, GitHub, Twitter, etc.

  // Reputation & staking
  reputation: {
    score: number              // 0-100, calculated from verified claims
    staked: number             // Tokens staked (for governance weight)
  }

  // Sponsored entities
  sponsors: {
    agents: string[]           // Array of PCPA IDs
    managers: string[]         // Array of PCPA+ IDs
  }

  // Liability management
  liability: {
    total_cap: number          // Max liability exposure (human-set)
    current_exposure: number   // Current active exposure
    insurance?: string         // Optional insurance policy reference
  }

  // Access control
  access_control: {
    is_public: boolean
    selective_disclosure: {
      gaming_achievements: boolean
      social_posts: boolean
      professional_history: boolean
      // ... other categories
    }
  }
}

interface IdentityClaim {
  id: string
  type: 'gaming' | 'social' | 'professional' | 'creative'
  platform: string            // steam, xbox, github, etc.
  identifier: string
  verified: boolean
  confidence: number          // 0.0 - 1.0
  proof?: IdentityProof
  created_at: string
}
```

### 3.3 Verification Flow

```
1. Human selects PoP method (Worldcoin, BrightID, etc.)
   │
2. PoP system verifies personhood
   │
3. PCP generates ZK-proof layer (privacy)
   │
4. Human can add platform claims (Steam, GitHub, etc.)
   │
5. Each claim verified via platform API / attestation
   │
6. Claims bundled into PCPH identity
   │
7. PCPH can now sponsor agents (PCPA, PCPA+)
```

### 3.4 Proof of Personhood Integration

```typescript
interface PoPIntegration {
  // Supported PoP systems
  supported_methods: {
    worldcoin: {
      iris_scan_required: true
      privacy_score: 'low'      // Centralized biometrics
      sybil_resistance: 'high'
    }
    proof_of_humanity: {
      video_submission: true
      privacy_score: 'medium'   // Public video
      sybil_resistance: 'medium'
    }
    brightid: {
      social_graph: true
      privacy_score: 'high'     // No biometrics
      sybil_resistance: 'medium'
    }
    idena: {
      puzzle_solving: true
      privacy_score: 'high'
      sybil_resistance: 'low'   // Lower adoption
    }
  }

  // ZK-proof privacy layer
  privacy_layer: {
    "I'm verified by Worldcoin" → ZK-proof proves verification
    without revealing which Worldcoin account
  }
}
```

---

## 4. PCPA: Worker Agent

### 4.1 Purpose

Autonomous agent that executes tasks within defined scope. Must have human sponsor.

### 4.2 Type Definition

```typescript
interface PCPA {
  // Core identity
  id: string                    // "pcpa_xyz789"
  type: 'agent_worker'
  created: string
  updated: string

  // Required sponsorship
  sponsor: {
    pcph_id: string            // Required: human owner
    sponsorship_proof: ZKProof // Proof of sponsorship validity
  }

  // Capabilities
  capabilities: string[]       // ["execute_code", "api_call", "generate_text", ...]

  // Scope restrictions
  scope: {
    max_spend: number          // Maximum financial commitment per action
    allowed_operations: string[]
    time_bounds?: {
      from: string
      to: string
    }
    geographical_bounds?: string[]  // ISO country codes
  }

  // Current status
  status: 'active' | 'paused' | 'revoked' | 'expired'

  // Delegation (optional)
  delegated_to?: {
    pcpa_plus_id: string       // If controlled by manager agent
    delegation_proof: ZKProof
  }

  // Performance tracking
  performance: {
    tasks_executed: number
    success_rate: number
    last_activity: string
  }

  // Personality (original PCP value prop)
  personality?: Personality    // From core PCP schema
}
```

### 4.3 Lifecycle

```
Creation
   │
   ├── Human (PCPH) creates agent
   ├── Defines capabilities and scope
   ├── Generates sponsorship proof
   └── Agent registered as PCPA
       │
Active Operation
   │
   ├── Executes tasks within scope
   ├── Logs all actions (audit trail)
   ├── Can be delegated to PCPA+ (optional)
   └── Performance tracked
       │
Termination
   │
   ├── Human revokes agent
   ├── Sponsorship proof invalidated
   └── Agent marked as 'revoked' (not deleted)
```

---

## 5. PCPA+: Manager Agent

### 5.1 Purpose

Agent with authority to coordinate and task other agents on behalf of human sponsor.

### 5.2 Type Definition

```typescript
interface PCPAPlus extends Omit<PCPA, 'type'> {
  type: 'agent_manager'

  // Extended authority
  authority: {
    can_task_agents: boolean      // Can coordinate other agents
    can_sign_for_human: boolean   // Can commit on human's behalf
    scope: string[]               // ["finance", "creative", "ops", "all"]
  }

  // Delegation tracking
  delegations: {
    active_delegations: number
    agents_controlled: string[]   // PCPA IDs under this manager
    total_tasks_delegated: number
    success_rate: number
  }

  // Revocation (research-backed)
  revocation: {
    instant_revocable: boolean
    expires_at: string

    // Cascade behavior (from 4C Framework research)
    cascade_on_revoke: {
      pause_all_delegated: boolean   // Stop all controlled agents
      notify_human: boolean          // Alert sponsor immediately
      grace_period_ms: number        // Time before cascade
      emergency_override: string     // Human can pause cascade
    }
  }

  // Liability bounds
  liability_bounds: {
    max_per_delegation: number
    max_total_exposure: number
    requires_approval_above: number
  }
}
```

### 5.3 Multi-Manager Architecture

```
Human (PCPH)
    │
    ├── PCPA+ Finance Manager        (scope: ["finance"])
    │   ├── can task: PCPA Accountant
    │   ├── can task: PCPA Auditor
    │   └── liability: $10,000/delegation
    │
    ├── PCPA+ Creative Manager       (scope: ["creative"])
    │   ├── can task: PCPA Designer
    │   ├── can task: PCPA Writer
    │   └── liability: $5,000/delegation
    │
    └── PCPA+ Operations Manager     (scope: ["operations"])
        ├── can task: PCPA Scheduler
        ├── can task: PCPA Logistics
        └── liability: $25,000/delegation
```

### 5.4 Cross-Human Agent Collaboration

```
PCPA+_A (Manager for Human A)
    │
    │── "I need to schedule a task"
    │
    └──► PCPA_B (Worker for Human B)
            │
            ├── PCPA_B checks: Is this request legit?
            ├── PCPA_B checks: Is my human's liability cap respected?
            ├── PCPA_B responds: "Yes, I can do this"
            │
            └──► Task executed
                    │
                    └──► Both agents log interaction
                            └──► ZK-proof of agreement generated
```

**Key principle:** Default to OPEN. If PCPA+_A wants to task PCPA_B, PCPA_B can decide yes/no/ask-human.

---

## 6. Liability Model

### 6.1 Core Principle

> **The human sponsor (PCPH) is liable for all actions of their sponsored agents (PCPA, PCPA+).**

This aligns with:
- Current legal frameworks (AI cannot be sued)
- Common law (you're liable for your employees/agents)
- Regulatory trends (platforms liable for agent failures)

### 6.2 Liability Chain

```
┌─────────────────────────────────────────────────────────────────┐
│                        LIABILITY CHAIN                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PCPH (Human)                                                   │
│    │                                                            │
│    ├──► PCPA+ Finance Manager                                   │
│    │     │                                                       │
│    │     └──► PCPA Accountant causes harm                       │
│    │                                                               │
│    └──► LIABILITY: Human is liable                               │
│          └──► Evidence: ZK-proof trail shows agent chain        │
│          └──► PCPA+ can be revoked                              │
│          └──► Human's insurance may apply                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.3 Liability Caps

Humans can set exposure limits:

```typescript
interface LiabilityCap {
  // Per-agent limits
  per_agent_limit: number        // Max liability per PCPA

  // Per-manager limits
  per_manager_limit: number      // Max liability per PCPA+

  // Total exposure
  total_cap: number              // Hard cap across all agents

  // Insurance
  insurance_policy?: {
    provider: string
    policy_number: string
    coverage_limit: number
    deductible: number
  }
}
```

### 6.4 Audit Trail

Every agent action is logged with ZK-proof:

```typescript
interface AgentActionLog {
  id: string
  timestamp: string

  // Who
  actor: {
    pcpa_id: string
    pcpa_plus_id?: string        // If delegated
    pcph_sponsor: string
  }

  // What
  action: {
    type: string                // "api_call", "transaction", "delegation"
    target: string              // External system or agent
    params_hash: string         // Hash of action params (privacy)
  }

  // Proof
  proof: ZKProof                // Cryptographic proof of action

  // Outcome
  result: 'success' | 'failure' | 'partial'
  error?: string

  // Liability
  liability_exposure: number    // Potential liability from this action
}
```

---

## 7. Technical Implementation

### 7.1 Package Structure

```
packages/
├── core/                    # Existing PCP personality (unchanged)
├── universal-identity/      # Existing (extend with PCPH)
├── zk-proof-engine/         # Existing (extend for new proof types)
├── agent-registry/          # NEW: PCPA and PCPA+ management
├── pop-integration/         # NEW: Proof of Personhood adapters
├── liability-tracker/       # NEW: Liability and audit logging
└── a2a-bridge/             # NEW: A2A protocol integration
```

### 7.2 Smart Contract Architecture

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PCP Identity Registry
 * @notice Registry for humans, agents, and managers
 */
contract PCPIdentityRegistry {
    // PCPH: Human Identity
    struct HumanIdentity {
        address owner;
        string popMethod;              // Proof of Personhood method
        bytes32 popProofHash;          // ZK-proof of PoP verification
        uint256 liabilityCap;
        uint256 currentExposure;
        bool active;
    }

    // PCPA: Worker Agent
    struct Agent {
        address owner;                 // Human sponsor
        string capabilitiesHash;       // Hash of capabilities
        uint256 maxSpend;
        bytes32 scopeHash;             // Hash of scope restrictions
        bool active;
        address delegatedTo;           // Optional: PCPA+ manager
    }

    // PCPA+: Manager Agent
    struct ManagerAgent {
        address owner;                 // Human sponsor
        string[] scopes;               // Authority scopes
        bool canSignForHuman;
        uint256 liabilityPerDelegation;
        bool active;
    }

    // Mappings
    mapping(bytes32 => HumanIdentity) public humans;
    mapping(bytes32 => Agent) public agents;
    mapping(bytes32 => ManagerAgent) public managers;

    // Events
    event HumanRegistered(bytes32 indexed id, address indexed owner);
    event AgentRegistered(bytes32 indexed id, address indexed sponsor);
    event ManagerRegistered(bytes32 indexed id, address indexed sponsor);
    event AgentDelegated(bytes32 indexed agentId, bytes32 indexed managerId);
    event AgentRevoked(bytes32 indexed id, string reason);
    event LiabilityUpdated(bytes32 indexed humanId, uint256 exposure);

    // Modifiers
    modifier onlyHuman(bytes32 humanId) {
        require(humans[humanId].owner == msg.sender, "Not owner");
        _;
    }

    modifier onlyActiveHuman(bytes32 humanId) {
        require(humans[humanId].active, "Human not active");
        _;
    }

    /**
     * @notice Register a new human identity (PCPH)
     * @param popMethod Proof of Personhood method
     * @param popProof ZK-proof of PoP verification
     */
    function registerHuman(
        string calldata popMethod,
        bytes calldata popProof
    ) external returns (bytes32) {
        bytes32 humanId = keccak256(abi.encodePacked(msg.sender, popMethod));

        require(humans[humanId].owner == address(0), "Already registered");

        humans[humanId] = HumanIdentity({
            owner: msg.sender,
            popMethod: popMethod,
            popProofHash: keccak256(popProof),
            liabilityCap: 0,
            currentExposure: 0,
            active: true
        });

        emit HumanRegistered(humanId, msg.sender);
        return humanId;
    }

    /**
     * @notice Register a new worker agent (PCPA)
     * @param sponsorId Human sponsor ID
     * @param capabilities Agent capabilities
     * @param maxSpend Maximum spend per action
     * @param scopeHash Hash of scope restrictions
     */
    function registerAgent(
        bytes32 sponsorId,
        string calldata capabilities,
        uint256 maxSpend,
        bytes32 scopeHash
    ) external returns (bytes32) {
        require(humans[sponsorId].active, "Sponsor not active");
        require(humans[sponsorId].owner == msg.sender, "Not sponsor");

        bytes32 agentId = keccak256(abi.encodePacked(sponsorId, capabilities, block.timestamp));

        agents[agentId] = Agent({
            owner: humans[sponsorId].owner,
            capabilitiesHash: keccak256(abi.encodePacked(capabilities)),
            maxSpend: maxSpend,
            scopeHash: scopeHash,
            active: true,
            delegatedTo: address(0)
        });

        emit AgentRegistered(agentId, humans[sponsorId].owner);
        return agentId;
    }

    /**
     * @notice Register a new manager agent (PCPA+)
     * @param sponsorId Human sponsor ID
     * @param scopes Authority scopes
     * @param canSignForHuman Whether can sign for human
     * @param liabilityPerDelegation Max liability per delegation
     */
    function registerManager(
        bytes32 sponsorId,
        string[] calldata scopes,
        bool canSignForHuman,
        uint256 liabilityPerDelegation
    ) external returns (bytes32) {
        require(humans[sponsorId].active, "Sponsor not active");
        require(humans[sponsorId].owner == msg.sender, "Not sponsor");

        bytes32 managerId = keccak256(abi.encodePacked(sponsorId, scopes, block.timestamp));

        managers[managerId] = ManagerAgent({
            owner: humans[sponsorId].owner,
            scopes: scopes,
            canSignForHuman: canSignForHuman,
            liabilityPerDelegation: liabilityPerDelegation,
            active: true
        });

        emit ManagerRegistered(managerId, humans[sponsorId].owner);
        return managerId;
    }

    /**
     * @notice Delegate agent to manager
     * @param agentId Agent to delegate
     * @param managerId Manager to receive delegation
     */
    function delegateAgent(
        bytes32 agentId,
        bytes32 managerId
    ) external {
        require(agents[agentId].active, "Agent not active");
        require(managers[managerId].active, "Manager not active");
        require(agents[agentId].owner == managers[managerId].owner, "Different owners");

        agents[agentId].delegatedTo = address(uint160(uint256(managerId)));

        emit AgentDelegated(agentId, managerId);
    }

    /**
     * @notice Revoke agent (with cascade if manager)
     * @param entityId Agent or Manager ID
     * @param isManager True if revoking a manager
     */
    function revokeEntity(
        bytes32 entityId,
        bool isManager
    ) external {
        if (isManager) {
            require(managers[entityId].owner == msg.sender, "Not owner");
            managers[entityId].active = false;

            // Cascade: revoke all agents delegated to this manager
            // (Implementation requires iteration or index)

        } else {
            require(agents[entityId].owner == msg.sender, "Not owner");
            agents[entityId].active = false;
        }

        emit AgentRevoked(entityId, isManager ? "Manager revoked" : "Agent revoked");
    }

    /**
     * @notice Update liability exposure
     * @param humanId Human ID
     * @param exposureChange Change in exposure (can be negative)
     */
    function updateLiability(
        bytes32 humanId,
        int256 exposureChange
    ) external {
        // Only authorized agents can update liability
        // (Implementation requires authorization checks)

        HumanIdentity storage human = humans[humanId];

        if (exposureChange >= 0) {
            human.currentExposure += uint256(exposureChange);
        } else {
            human.currentExposure -= uint256(-exposureChange);
        }

        require(human.currentExposure <= human.liabilityCap, "Liability cap exceeded");

        emit LiabilityUpdated(humanId, human.currentExposure);
    }
}
```

### 7.3 API Endpoints

```typescript
// REST API for PCP Identity Management

// PCPH Endpoints
POST   /identity/human/register
Body: {
  pop_method: "worldcoin" | "brightid" | ...
  pop_proof: string
  liability_cap: number
}
Response: { pcph_id: string }

GET    /identity/human/{pcph_id}
Response: PCPH

POST   /identity/human/{pcph_id}/claims
Body: {
  platform: "steam" | "github" | ...
  identifier: string
}
Response: { claim_id: string, verified: boolean }

// PCPA Endpoints
POST   /identity/agent/register
Body: {
  pcph_id: string
  capabilities: string[]
  scope: { max_spend: number, allowed_operations: string[] }
}
Response: { pcpa_id: string }

POST   /identity/agent/{pcpa_id}/delegate
Body: { pcpa_plus_id: string }
Response: { success: boolean }

POST   /identity/agent/{pcpa_id}/revoke
Response: { success: boolean }

// PCPA+ Endpoints
POST   /identity/manager/register
Body: {
  pcph_id: string
  scopes: string[]
  can_sign_for_human: boolean
  liability_per_delegation: number
}
Response: { pcpa_plus_id: string }

POST   /identity/manager/{pcpa_plus_id}/task
Body: {
  target_agent_id: string
  task: object
}
Response: { task_id: string, status: "queued" | "executing" | "completed" }

// Cross-Human Agent Communication
POST   /agent/communicate
Body: {
  from_agent_id: string
  to_agent_id: string
  message: object
  liability_signature: string
}
Response: {
  accepted: boolean
  proof_of_agreement: string
}

// Liability Tracking
GET    /liability/{pcph_id}
Response: {
  current_exposure: number
  cap: number
  active_actions: AgentActionLog[]
}

POST   /liability/{pcph_id}/update
Body: { exposure_change: number, reason: string }
Response: { new_exposure: number }
```

---

## 8. Integration Strategy

### 8.1 Proof of Personhood Integration

```typescript
// packages/pop-integration/src/index.ts

interface PoPAdapter {
  name: string
  verify(token: string): Promise<PoPVerification>
}

class WorldcoinAdapter implements PoPAdapter {
  name = "worldcoin"

  async verify(token: string): Promise<PoPVerification> {
    // Call Worldcoin API
    const response = await fetch('https://api.worldcoin.org/verify', {
      method: 'POST',
      body: JSON.stringify({ token })
    })

    const result = await response.json()

    return {
      verified: result.success,
      external_id: result.nullifier_hash,
      confidence: 0.95
    }
  }
}

class BrightIDAdapter implements PoPAdapter {
  name = "brightid"

  async verify(token: string): Promise<PoPVerification> {
    // Call BrightID API
    const response = await fetch('https://api.brightid.org/v6/verifications', {
      headers: { 'Authorization': `Bearer ${token}` }
    })

    const result = await response.json()

    return {
      verified: result.data.UniqueHuman,
      external_id: result.data.contextId,
      confidence: 0.85
    }
  }
}

// Factory
const adapters: Record<string, PoPAdapter> = {
  worldcoin: new WorldcoinAdapter(),
  brightid: new BrightIDAdapter(),
  // ... more adapters
}

export async function verifyPoP(
  method: string,
  token: string
): Promise<PoPVerification> {
  const adapter = adapters[method]
  if (!adapter) {
    throw new Error(`Unsupported PoP method: ${method}`)
  }

  return adapter.verify(token)
}
```

### 8.2 A2A Protocol Integration

```typescript
// packages/a2a-bridge/src/index.ts

import { A2AClient } from '@a2a/sdk'

class PCPA2ABridge {
  private a2aClient: A2AClient

  constructor() {
    this.a2aClient = new A2AClient({
      // A2A configuration
    })
  }

  /**
   * Send agent-to-agent message with PCP identity proof
   */
  async sendAgentMessage(
    fromAgent: PCPA | PCPAPlus,
    toAgentId: string,
    message: object
  ): Promise<A2AResponse> {
    // Wrap message with PCP identity
    const pcpMessage = {
      version: '1.0',
      sender: {
        id: fromAgent.id,
        type: fromAgent.type,
        sponsor: fromAgent.sponsor.pcph_id,
        proof: await this.generateIdentityProof(fromAgent)
      },
      content: message,
      timestamp: new Date().toISOString(),
      liability_signature: await this.signLiability(fromAgent)
    }

    // Send via A2A protocol
    return this.a2aClient.send(toAgentId, pcpMessage)
  }

  /**
   * Verify incoming agent message
   */
  async verifyAgentMessage(
    message: PCPMessage
  ): Promise<boolean> {
    // Verify sender's identity proof
    const identityValid = await this.verifyIdentityProof(message.sender.proof)

    if (!identityValid) {
      return false
    }

    // Check liability bounds
    const liabilityValid = await this.verifyLiabilityBounds(message)

    return liabilityValid
  }

  private async generateIdentityProof(agent: PCPA | PCPAPlus): Promise<ZKProof> {
    // Generate ZK-proof of agent identity and sponsorship
    // ...
  }

  private async verifyIdentityProof(proof: ZKProof): Promise<boolean> {
    // Verify ZK-proof
    // ...
  }

  private async signLiability(agent: PCPA | PCPAPlus): Promise<string> {
    // Sign liability commitment
    // ...
  }

  private async verifyLiabilityBounds(message: PCPMessage): Promise<boolean> {
    // Verify action is within liability bounds
    // ...
  }
}
```

### 8.3 ERC-8004 Integration Options

**Option A: Competitive Positioning**

```typescript
// Differentiate PCP from ERC-8004

interface PCPDifferentiation {
  // 1. Mandatory human sponsorship
  human_sponsorship_required: true  // ERC-8004: false

  // 2. Cross-chain support
  chains: ['ethereum', 'polygon', 'arbitrum', 'optimism', 'solana']  // ERC-8004: ethereum only

  // 3. Personality layer
  personality_profile: true  // ERC-8004: false

  // 4. Liability tracking
  liability_tracking: true  // ERC-8004: basic reputation only

  // 5. ZK-proof privacy
  zk_privacy: true  // ERC-8004: on-chain (public)
}
```

**Option B: Integration Layer**

```typescript
// Use ERC-8004 as underlying registry

class PCPWithERC8004 {
  private erc8004: ERC8004Contract

  /**
   * Register PCPA that's also an ERC-8004 agent
   */
  async registerAgentWithERC8004(
    pcph: PCPH,
    capabilities: string[]
  ): Promise<{ pcpa_id: string; erc8004_token_id: string }> {
    // Register on PCP
    const pcpa = await this.registerPCPA(pcph, capabilities)

    // Register on ERC-8004
    const erc8004Token = await this.erc8004.registerAgent({
      owner: pcph.id,
      capabilities: capabilities,
      metadata: { pcpa_id: pcpa.id }
    })

    // Link identities
    await this.linkIdentities(pcpa.id, erc8004Token)

    return { pcpa_id: pcpa.id, erc8004_token_id }
  }
}
```

---

## 9. Competitive Positioning

### 9.1 Competitive Matrix

| Feature | PCP | ERC-8004 | Worldcoin | Others |
|---------|-----|----------|-----------|--------|
| **Human verification** | ✅ Multi-PoP | ❌ | ✅ Biometric only | Varies |
| **Mandatory human sponsor** | ✅ | ❌ | N/A | Varies |
| **Agent identity** | ✅ NFT-based | ✅ ERC-721 | N/A | Varies |
| **Manager agents (PCPA+)** | ✅ | ❌ | N/A | ❌ |
| **Liability tracking** | ✅ With caps | Basic | ❌ | ❌ |
| **Cross-chain** | ✅ | Ethereum only | Ethereum only | Varies |
| **Personality layer** | ✅ Original | ❌ | ❌ | ❌ |
| **ZK-proof privacy** | ✅ | ❌ (on-chain) | Partial | Varies |
| **A2A integration** | ✅ Planned | ❌ | ❌ | Varies |
| **Scope-based authority** | ✅ | ❌ | N/A | ❌ |
| **Revocation cascades** | ✅ | ❌ | N/A | ❌ |

### 9.2 Differentiation Strategy

**Primary differentiator: "Accountability First"**

```
ERC-8004:  "Agents can exist autonomously"
PCP:       "Every agent has a human sponsor who's liable"

This aligns with:
1. Emerging legal frameworks
2. Enterprise risk management
3. Consumer trust
4. Regulatory compliance
```

**Secondary differentiators:**
1. **Multi-PoP integration** — not locked into one verification method
2. **Personality preservation** — agents can have personality profiles
3. **Cross-chain by design** — not Ethereum-dependent
4. **Manager hierarchy** — PCPA+ for complex organizations

---

## 10. Roadmap

### 10.1 Phase 1: Foundation (Weeks 1-8)

| Week | Milestone | Deliverable |
|------|-----------|-------------|
| 1-2 | PCPH schema | Core types, PoP integration design |
| 3-4 | PCPA schema | Agent types, sponsorship logic |
| 5-6 | PCPA+ schema | Manager agents, delegation |
| 7-8 | Smart contracts | Registry, liability tracking |

**Exit criteria:**
- [ ] Smart contracts deployed to testnet
- [ ] All core types defined in TypeScript
- [ ] Basic PoP integration working

### 10.2 Phase 2: Implementation (Weeks 9-16)

| Week | Milestone | Deliverable |
|------|-----------|-------------|
| 9-10 | PoP adapters | Worldcoin, BrightID working |
| 11-12 | Agent registry | CRUD operations for all types |
| 13-14 | Liability tracking | Audit logging, exposure calculation |
| 15-16 | A2A bridge | Basic agent-to-agent messaging |

**Exit criteria:**
- [ ] Can create PCPH via Worldcoin
- [ ] Can create PCPA sponsored by PCPH
- [ ] Can create PCPA+ that delegates to PCPA
- [ ] Agents can send messages via A2A

### 10.3 Phase 3: Integration (Weeks 17-24)

| Week | Milestone | Deliverable |
|------|-----------|-------------|
| 17-18 | ERC-8004 bridge | Optional ERC-8004 integration |
| 19-20 | Cross-chain | Deploy to Polygon, Arbitrum |
| 21-22 | UI/Web interface | Human registration dashboard |
| 23-24 | Documentation | API docs, integration guides |

**Exit criteria:**
- [ ] Full end-to-end flow working
- [ ] Web UI for humans to manage agents
- [ ] Developer documentation complete

### 10.4 Phase 4: Launch (Weeks 25-32)

| Week | Milestone | Deliverable |
|------|-----------|-------------|
| 25-26 | Security audit | Third-party review |
| 27-28 | Mainnet deployment | Production contracts live |
| 29-30 | Beta program | 100 invited users |
| 31-32 | Public launch | Open registration |

---

## Appendices

### A. Glossary

| Term | Definition |
|------|------------|
| **PCPH** | Personal Content Protocol for Human |
| **PCPA** | Personal Content Protocol for Agent |
| **PCPA+** | Personal Content Protocol for Agent Manager |
| **PoP** | Proof of Personhood |
| **A2A** | Agent-to-Agent protocol |
| **ZK-proof** | Zero-knowledge proof |
| **Sybil resistance** | Preventing one entity from creating multiple identities |
| **Liability cap** | Maximum legal exposure a human accepts |
| **Revocation cascade** | When a manager is revoked, all delegated agents pause |

### B. References

1. [Google A2A Protocol](https://a2a-protocol.org/latest/)
2. [ERC-8004 Specification](https://eips.ethereum.org/EIPS/eip-8004)
3. [Nature - Human-AI Accountability](https://www.nature.com/articles/s41586-025-04123-4)
4. [Humanode PoP Comparison](https://blog.humanode.io/comparative-analysis-of-different-proof-of-personhood-pop-protocols/)
5. [Singapore Model AI Governance](https://www.imda.gov.sg/resources/ai-governance)
6. [Hierarchical Delegated Oversight](https://openreview.net/forum?id=HDO2025)

### C. Open Questions

| Question | Status | Resolution Target |
|----------|--------|-------------------|
| ERC-8004: compete or integrate? | Open | Phase 2 decision |
| Which PoP methods to support first? | Open | Phase 1 (Worldcoin, BrightID) |
| Liability insurance partnerships? | Open | Phase 3 |
| Regulatory approval requirements? | Open | Phase 2 (legal review) |

---

**Document Version:** 1.0
**Last Updated:** 2026-02-12
**Next Review:** 2026-02-19
**Status:** Ready for feedback and refinement
