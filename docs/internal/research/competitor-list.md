# Competitor Landscape for Human‑IP / Identity Orchestration

> **Scope** – Projects that aim to provide a **globally addressable, user‑owned identity** (DID/VC, data‑portability, consent‑driven claim release) and/or an **orchestration layer** that aggregates, resolves, and enforces policies across multiple claim sources. Pure IP‑address‑management tools, generic IAM platforms, or closed‑source SaaS that do not expose a developer‑friendly API are **out of scope**.

---

## 1️⃣ Direct SSI / DID Platforms (Address Layer)

| Project                                            | Primary Offering                                                              | URL                                               | Notable Strengths                                                                   | Gaps (relative to PCP)                                                                                      |
| -------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Hyperledger Indy**                               | Decentralized identifier ledger + verifiable credential issuance.             | https://github.com/hyperledger/indy-node          | Mature blockchain‑backed DID registry; strong community; enterprise‑grade security. | No built‑in consent engine, claim aggregation, or DNS‑style resolver.                                       |
| **Sovrin**                                         | Public permissioned ledger built on Indy, focused on self‑sovereign identity. | https://sovrin.org/                               | Global DID network with governance model; ready‑to‑use wallet SDKs.                 | Same limitations as Indy – no orchestration of multi‑issuer claims.                                         |
| **Veramo**                                         | Open‑source framework for DID resolution, VC creation, selective disclosure.  | https://github.com/veramo/veramo                  | Pluggable architecture; supports multiple DID methods (did:web, did:ethr, did:key). | Acts as a library, not a hosted resolver/orchestrator service.                                              |
| **Keycloak** (with **Identity‑Broker** extensions) | Open‑source IAM that can act as an OIDC/DID broker.                           | https://www.keycloak.org/                         | Enterprise‑ready, RBAC, SSO, federation of external IdPs.                           | Focuses on authentication, not on portable claim containers or per‑claim consent.                           |
| **Trinsic / Trinsic SDK**                          | SSI platform with policy‑based credential sharing.                            | https://github.com/trinsic-id/sdk                 | Built‑in consent policies, revocation, cloud‑hosted DID service.                    | Closed‑source cloud service; does not expose a generic human‑IP resolver.                                   |
| **DID‑DNS (W3C draft)**                            | Method that stores DIDs in DNS TXT records.                                   | https://github.com/decentralized-identity/did-dns | Leverages existing DNS infrastructure; easy to resolve via standard resolvers.      | Still a spec; no reference implementation that aggregates claims or enforces consent.                       |
| **Solid Pods**                                     | User‑owned data stores identified by a WebID URL.                             | https://github.com/solid/node-solid-server        | Fine‑grained access control, data portability, open‑source.                         | WebID is a URL, not a network‑address; no versioned claim bundle, no orchestration across multiple issuers. |

---

## 2️⃣ Identity Orchestration / Policy Engines (Orchestration Layer)

| Project                                      | Core Functionality                                                                  | URL                                                  | Strengths                                                        | Gaps (relative to PCP)                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Open Policy Agent (OPA)**                  | General‑purpose policy evaluation (Rego). Can be used to enforce per‑claim consent. | https://github.com/open-policy-agent/opa             | Extremely flexible, cloud‑native, large ecosystem.               | Not identity‑specific; you must build the DID/VC plumbing and resolver yourself.             |
| **Auth0 Rules / Actions** (now part of Okta) | Runtime hooks to transform and filter identity claims.                              | https://auth0.com/                                   | Easy to integrate with many apps; supports custom claim mapping. | Proprietary SaaS; does not provide a universal human‑IP address or cross‑issuer aggregation. |
| **Microsoft Entra Verified ID**              | Verifiable credential issuance + policy‑driven selective disclosure.                | https://learn.microsoft.com/en-us/entra/verified-id/ | Enterprise integration, Azure ecosystem, strong compliance.      | Closed‑source service; no open‑source orchestration layer that can be self‑hosted.           |
| **Civic**                                    | Identity verification with revocation and consent APIs.                             | https://github.com/civicteam/civic                   | Strong KYC/AML focus; easy SDKs.                                 | SaaS‑only, limited to verification, not a full claim aggregation/orchestration platform.     |
| **uPort (archived)**                         | Early SSI wallet with DID resolution service.                                       | https://github.com/uport-project/uport-identity      | Pioneered mobile SSI.                                            | Project discontinued; no active development.                                                 |
| **Identity.com (formerly Civic/Veres One)**  | Decentralized identity registry + DID method.                                       | https://github.com/identity-com/identity             | Combines DID registry with API for claim resolution.             | Still early; lacks mature consent‑policy engine and multi‑issuer federation.                 |

---

## 3️⃣ Emerging “Human‑IP” / Personal Data Container Projects

| Project                                               | What it does                                                                               | URL                                                          | Strengths                                               | Gaps                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Personal Data Pods (PDP)** – _DataCoup_ (prototype) | Portable, encrypted JSON container (`.pdp`) that can be signed and versioned.              | https://github.com/datacoup/pdp (archived)                   | Early demonstration of a portable personal data file.   | No ecosystem, no resolver, no open‑source community.                          |
| **KERI (Key Event Receipt Infrastructure)**           | Self‑certifying identifiers with event‑based key rotation; can be used as a human‑address. | https://github.com/decentralized-identity/keri               | Cryptographically strong, supports multiple signatures. | Still a low‑level protocol; no higher‑level orchestration or claim store.     |
| **DIF Universal Resolver**                            | Service that can resolve any DID method to a DID Document.                                 | https://github.com/decentralized-identity/universal-resolver | Supports > 30 DID methods; can be self‑hosted.          | Only resolves the DID Document; does not aggregate claims or enforce consent. |
| **Project “Human DNS” (research prototype)**          | Academic prototype that maps `human://<name>` to a DID via DNS.                            | https://github.com/humandns/humandns (experimental)          | Demonstrates the DNS‑style concept.                     | No production‑ready code, no claim orchestration.                             |

---

## 4️⃣ Commercial SaaS Platforms (Closed‑source but market relevance)

| Company                            | Service                                                               | URL                                                              | Market Position                                                         |
| ---------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Auth0 (Okta)**                   | Managed identity platform with custom rules for claim transformation. | https://auth0.com/                                               | Dominant in enterprise SSO; strong developer ecosystem.                 |
| **Ping Identity**                  | Adaptive authentication, API security, and identity orchestration.    | https://www.pingidentity.com/                                    | Large enterprise customers; focuses on federation, not user‑owned data. |
| **OneWelcome (formerly iWelcome)** | Consent‑driven identity platform with data‑portability features.      | https://www.onewelcome.com/                                      | European market, GDPR‑centric.                                          |
| **IBM Verify**                     | Identity governance with policy‑based access to user attributes.      | https://www.ibm.com/security/identity-access-management          | Legacy enterprise IAM, not open‑source.                                 |
| **Microsoft Azure AD B2C**         | Consumer‑facing identity service with custom policies.                | https://azure.microsoft.com/en-us/services/active-directory/b2c/ | Massive cloud footprint; closed‑source.                                 |

---

## 5️⃣ Summary & Positioning for PCP

| Dimension                                                                                         | PCP Advantage                                                                              | Competitor Gap                                                                      |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| **Universal Human‑IP URI (`pcp://entity/<id>`)**                                                  | First‑class, network‑level address for a person, independent of any DID method.            | Others rely on DID URLs (`did:...`) or WebIDs; no DNS‑style human address.          |
| **Full‑stack orchestration service** (resolver + consent engine + claim aggregation + versioning) | End‑to‑end service that can be self‑hosted or offered as a managed cloud.                  | Existing projects provide **only pieces** (DID ledger, policy engine, or resolver). |
| **Portable, signed `.pcp` container**                                                             | Versioned, cryptographically signed bundle that can hold any number of claim types (PEPs). | No open‑source equivalent; most SSI solutions treat each credential separately.     |
| **Open‑source, community‑driven**                                                                 | All core components under permissive licenses; encourages ecosystem contributions.         | Many competitors are proprietary SaaS (Auth0, Azure AD, Trinsic).                   |
| **Built‑in GDPR/Data‑Act compliance**                                                             | Consent‑driven per‑claim policy aligns with data‑portability regulations.                  | Others require custom integration to meet regulatory requirements.                  |

**Bottom line:** The market has a rich set of _building blocks_ but **no single open‑source project** that combines a human‑centric address, a portable claim container, and a policy‑driven orchestration layer. That is the exact space PCP can own and dominate.

---

_Prepared by Antigravity – senior partner engineer, PCP strategic reframe._
