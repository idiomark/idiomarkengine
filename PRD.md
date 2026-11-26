# Product Requirement Document (PRD): Personality Characterization Protocol (Idiomark)

## 1. Executive Summary
Idiomark is a standardized JSON-based format for capturing, storing, and consuming human personality traits for AI generations. It solves the "generic AI response" problem by providing a durable, portable personality profile that can be injected into any LLM-powered application.

## 2. Problem Statement
AI models generate generic, "beige" responses by default. While users try to prompt for specific personas, there is no standardized, portable way to store a complex personality (voice, tone, values, cognitive style) that works consistently across different models (Claude, GPT, Gemini) or platforms (Web, CLI, Apps).

## 3. Target Audience
- AI App Developers (SaaS, Games, Support Bots)
- Content Creators & Individual Brand Owners
- Research Institutions studying Personality & AI
- Platform Developers (social media, communication tools)

## 4. Goals & Vision
- **Standardization**: Establish `.idiomark` as the industry standard for personality data.
- **Portability**: Personalities should move seamlessly between AI systems.
- **Consistency**: Ensure an AI sounds the same regardless of the backend model.
- **Backward Compatibility**: "Meta-style" versioning allowing experimental V2 features alongside stable V1.

## 5. Core Features
### 5.1 The Idiomark Schema (V1 & V2)
- **V1 Core**: Voice, Patterns, Domain Knowledge, Values, and Static Knowledge.
- **V2 Beta (Experimental)**: Big Five traits, Linguistic markers, Cognitive patterns.

### 5.2 Extraction & Validation
- **Extraction Engine**: Pull traits from multi-platform sources (GitHub, X/Twitter, Reddit, Plain Text).
- **Validation**: Strict schema enforcement to ensure interoperability.

### 5.3 SDK & CLI
- **Idiomark SDK**: Programmatic consumption of Idiomark files for response generation.
- **CLI Tool**: For extraction, validation, chatting with profiles, and serving a local inference API.

### 5.4 Extension System (PEPs)
- Modular extensions (PEPs) for vertical-specific needs (e.g., IdiomarkD for Dev Style, IdiomarkH for Healthcare).

## 6. Technical Architecture
- **Format**: JSON-based schema.
- **Packages**: Published npm packages (`@idiomark/core`, `@idiomark/cli`) plus a pnpm workspace of engine packages (storage, sync, mcl, identity, adapters) and a Next.js web app.
- **Tools**: PNPM for workspace management, TypeScript for type safety.

## 7. Versioning Strategy
- **Stable Core (1.x.x)**: Production-ready dimensions.
- **Experimental (2.x.x-beta)**: Rapid iteration on new linguistic and psychological markers.
- **Graduation Path**: Proven V2 features are promoted to Core (v1.1+).

## 8. Success Metrics
- **Adoption**: Number of open-source and commercial projects using the `.idiomark` format.
- **Linguistic Matching**: % similarity between original human voice and AI-generated output.
- **Growth**: Number of community-contributed PEPs and Adapters.
