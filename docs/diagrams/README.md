# Idiomark Architecture Diagrams

Complete visual documentation of the Idiomark repository architecture.

## 📊 Diagram Index

### 1. [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md)
**Complete System Architecture**

High-level overview of the entire codebase structure and component relationships.

- **Repository Overview** - Monorepo structure and package organization
- **Web App Routes & PEPs** - All frontend routes and Protocol Extension Projects
- **Core Package Structure** - The `@idiomark/core` internal organization
- **API Architecture** - Backend API structure and routes
- **Crystals Economic Layer** - Crystal protocol components
- **SDK Architecture** - SDK package structure
- **Adapters System** - 60+ data adapters organization
- **Data Flow Diagram** - End-to-end data movement
- **Component Dependency Graph** - Package dependency relationships
- **Authentication & Session Flow** - Auth flow sequence
- **Personality Cabinet System** - Mind map of personality system
- **File System Map** - Repository directory structure

**Best for**: Understanding the big picture, new developer onboarding

---

### 2. [SERVICE_ARCHITECTURE.md](./SERVICE_ARCHITECTURE.md)
**Deployment & Infrastructure**

Service architecture, deployment topology, and infrastructure.

- **Complete Service Architecture** - All services and their connections
- **Web App Component Tree** - Frontend component hierarchy
- **Database Schema** - Entity relationships and database structure
- **Deployment Architecture** - AWS/Vercel deployment topology
- **API Route Structure** - All API endpoints organized by domain
- **Development Workflow** - Git, CI/CD, and deployment flow
- **Package Build Dependencies** - Turborepo build order
- **State Management Flow** - Client state management
- **OAuth Integration Flow** - Authentication provider flow
- **Error Handling Architecture** - Error reporting and recovery

**Best for**: DevOps, deployment planning, understanding infrastructure

---

### 3. [DATA_MODELS.md](./DATA_MODELS.md)
**Data Structures & Types**

Complete type system, data models, and their relationships.

- **Core Type Hierarchy** - Type system organization
- **Idiomark File Structure** - Idiomark file format specification
- **Profile Data Models** - Class diagrams for core entities
- **Personality Block Structure** - Personality block format
- **Activity Type Taxonomy** - All activity types organized
- **Adapter Data Format** - Adapter output specification
- **Crystal Transaction Model** - Economic layer data models
- **API Request/Response Models** - API contract types
- **Session & Authentication Models** - Auth data structures
- **Marketplace Models** - Marketplace entity relationships
- **Data Validation Pipeline** - Data validation flow
- **Encryption Data Flow** - Security and encryption flow

**Best for**: Understanding data structures, API integration, type safety

---

## 🎯 Quick Reference

### By Use Case

| I want to... | Look at... |
|--------------|------------|
| Understand the repo structure | ARCHITECTURE_DIAGRAMS.md → Repository Overview |
| Add a new PEP | ARCHITECTURE_DIAGRAMS.md → Web App Routes & PEPs |
| Create an adapter | ARCHITECTURE_DIAGRAMS.md → Adapters System |
| Deploy the app | SERVICE_ARCHITECTURE.md → Deployment Architecture |
| Understand Idiomark files | DATA_MODELS.md → Idiomark File Structure |
| Build a feature | ARCHITECTURE_DIAGRAMS.md → Component Dependency Graph |
| Debug auth issues | SERVICE_ARCHITECTURE.md → OAuth Integration Flow |
| API integration | SERVICE_ARCHITECTURE.md → API Route Structure |
| Data modeling | DATA_MODELS.md → Profile Data Models |
| Economic system | DATA_MODELS.md → Crystal Transaction Model |

### By Component

| Component | Documentation |
|-----------|----------------|
| **Web Frontend** | ARCHITECTURE → Web App Routes, SERVICE → Web Component Tree |
| **@idiomark/core** | ARCHITECTURE → Core Package Structure |
| **@idiomark/api** | ARCHITECTURE → API Architecture, SERVICE → API Routes |
| **@idiomark/crystals** | ARCHITECTURE → Crystals Economic Layer |
| **@idiomark/sdk** | ARCHITECTURE → SDK Architecture |
| **Adapters** | ARCHITECTURE → Adapters System |
| **Database** | SERVICE → Database Schema |
| **Types** | DATA_MODELS → Core Type Hierarchy |

---

## 🗺️ Navigation Guide

### Start Here (New Developers)
1. **Repository Overview** (ARCHITECTURE_DIAGRAMS.md)
2. **Component Dependency Graph** (ARCHITECTURE_DIAGRAMS.md)
3. **Data Flow Diagram** (ARCHITECTURE_DIAGRAMS.md)

### Frontend Development
1. **Web App Routes & PEPs** (ARCHITECTURE_DIAGRAMS.md)
2. **Web Component Tree** (SERVICE_ARCHITECTURE.md)
3. **State Management Flow** (SERVICE_ARCHITECTURE.md)

### Backend Development
1. **API Architecture** (ARCHITECTURE_DIAGRAMS.md)
2. **API Route Structure** (SERVICE_ARCHITECTURE.md)
3. **Database Schema** (SERVICE_ARCHITECTURE.md)

### Adapter Development
1. **Adapters System** (ARCHITECTURE_DIAGRAMS.md)
2. **Adapter Data Format** (DATA_MODELS.md)
3. **Activity Type Taxonomy** (DATA_MODELS.md)

### Infrastructure/DevOps
1. **Deployment Architecture** (SERVICE_ARCHITECTURE.md)
2. **Development Workflow** (SERVICE_ARCHITECTURE.md)
3. **Package Build Dependencies** (SERVICE_ARCHITECTURE.md)

---

## 🎨 Color Legend

| Color | Meaning |
|-------|---------|
| 🟦 Blue | Core/Platform packages |
| 🟩 Green | V1 Features / Data Layer |
| 🟧 Orange | PEPs (Protocol Extensions) |
| 🟪 Purple | Infrastructure/Services |
| 🟫 Brown | Adapters / External |
| 🟨 Yellow | SDK/Tools / Economic |
| 🟥 Red | Errors / Authentication |
| 🟫 Gray | Infrastructure / Database |

---

## 📝 Contributing

When adding new features or components, please update the relevant diagrams:

1. **New PEP?** Update: Web App Routes & PEPs
2. **New Package?** Update: Repository Overview, Component Dependencies
3. **New API Route?** Update: API Route Structure
4. **New Data Model?** Update: Data Models
5. **New Adapter?** Update: Adapters System

---

## 🔗 Related Documentation

- [ARCHITECTURE.md](../../ARCHITECTURE.md) - Text-based architecture documentation
- [README.md](../../README.md) - Project overview
- [CONTRIBUTING.md](../../CONTRIBUTING.md) - Contribution guidelines
- [docs-site/](../../docs-site/) - Public documentation

---

*Last updated: 2026-02-21*
