# PCPD (PCP for Developers) Implementation Plan

**Status:** Ready to Implement
**Date:** 2026-02-13
**Version:** 1.0.0
**Design Document:** [2026-02-13-pcpd-design.md](./2026-02-13-pcpd-design.md)
**Estimated Timeline:** 8 weeks

---

## Goal

Implement PCPD (PCP for Developers) to capture developer behavioral patterns through a machine-readable format that AI tools can consume directly, enabling code generation that matches individual and team coding styles.

---

## Architecture

PCPD extends the existing PCP protocol through a layered approach: (1) **Core schema layer** in `@idiomark/core` defining PCPD-specific types and Zod validation, (2) **Extraction layer** analyzing GitHub code for behavioral patterns rather than linguistic personality, and (3) **Integration layer** providing platform-agnostic interfaces for AI tools (VS Code, Cursor, Copilot) to consume PCPD files. The architecture follows PCP's proven pattern of separating concerns—schema, extraction, validation, and consumption—while maintaining backward compatibility through a shared `PCPFile` interface.

---

## Tech Stack

**Core Technologies:**
- **TypeScript 5.7+** - Type safety across all packages
- **Zod 3.24+** - Runtime schema validation (already in @idiomark/core)
- **Vitest 3.0+** - Unit and integration testing
- **tsup 8.4+** - Build tooling (already configured)

**AI/Analysis:**
- **LLM integration** - Extends existing `@idiomark/inference` for behavioral analysis
- **AST parsing** - Tree-sitter or TypeScript compiler API for code pattern analysis

**Platform Integrations:**
- **GitHub Adapter** - Extends existing `@idiomark/adapter-github`
- **VS Code Extension API** - For editor integration
- **Language Server Protocol** - Platform-agnostic editor integration

**Build & Tooling:**
- **pnpm workspaces** - Monorepo management (already configured)
- **Turbo** - Build pipeline orchestration (already configured)

---

## Phase 1: Schema & Validation (Weeks 1-2)

### 1.1 Core Type Definitions

**Location:** `packages/core/src/types-pcpd.ts` (new file)

**Tasks (20 min):**
- [ ] Create `PCPDFile` interface extending `PCPFile` with `profile_type: "developer"`
- [ ] Define `BehavioralLayer` interface with cognitive_style, code_structure, naming, error_handling, testing, code_review
- [ ] Define `AIPersonalityLayer` interface with voice, code_generation, interaction
- [ ] Define `EnvironmentalLayer` interface (marked optional)
- [ ] Define `PCPDMetadata` interface extending `PCPMetadata`
- [ ] Export all types from `packages/core/src/index.ts`

**Success Criteria:** TypeScript types compile without errors, autocomplete works in editors

---

### 1.2 Zod Schema Validation

**Location:** `packages/core/src/schema-pcpd.ts` (new file)

**Tasks (25 min):**
- [ ] Create `CognitiveStyleSchema` with enum validation for problem_solving, learning_style, documentation_preference
- [ ] Create `CodeStructureSchema` with numeric ranges (functional_preference 0-1, max_function_length)
- [ ] Create `NamingSchema` with enum for philosophy, conventions object, arrays for abbreviations/anti_patterns
- [ ] Create `ErrorHandlingSchema` with enum for philosophy, boolean for fail_fast, logging_level enum
- [ ] Create `TestingSchema` with temperament enum, coverage_threshold number (0-1), booleans
- [ ] Create `CodeReviewSchema` with style enum, focus_areas array, nit_picks array
- [ ] Create `AIPersonalitySchema` with nested voice, code_generation, interaction schemas
- [ ] Create `EnvironmentalSchema` with `optional: true` marker
- [ ] Create main `PCPDSchema` combining all layers
- [ ] Export schema from `packages/core/src/index.ts`

**Success Criteria:** Invalid PCPD files rejected with clear error messages

---

### 1.3 JSON Schema Export

**Location:** `packages/core/src/json-schema-pcpd.ts` (new file)

**Tasks (10 min):**
- [ ] Create function to convert Zod schema to JSON Schema
- [ ] Export JSON Schema at `/packages/core/schemas/pcpd.schema.json`
- [ ] Add schema export to `@idiomark/core` package.json exports
- [ ] Document JSON Schema usage in README

**Success Criteria:** Third-party tools can validate PCPD against JSON Schema

---

### 1.4 Validator Extension

**Location:** `packages/core/src/validator-pcpd.ts` (new file)

**Tasks (15 min):**
- [ ] Create `PCPDValidator` class extending `PCPValidator`
- [ ] Add PCPD-specific validation: confidence score ranges, enum constraints, optional field handling
- [ ] Add validation for `profile_type === "developer"` requirement
- [ ] Export from `packages/core/src/index.ts`

**Success Criteria:** All PCPD design document examples validate successfully

---

### 1.5 Migration Path Tests

**Location:** `packages/core/src/__tests__/pcpd-migration.test.ts` (new file)

**Tasks (15 min):**
- [ ] Test PCP files pass through PCPD validator (backward compatibility)
- [ ] Test PCPD files validate as PCP files (subset compatibility)
- [ ] Test PCPD-specific fields are preserved in round-trip
- [ ] Test `profile_type` field is required for PCPD

**Success Criteria:** No breaking changes to existing PCP ecosystem

---

## Phase 2: Extraction & Analysis (Weeks 3-4)

### 2.1 Developer Behavior Analyzer

**Location:** `packages/core/src/analyzer-pcpd.ts` (new file)

**Tasks (30 min):**
- [ ] Create `DeveloperBehaviorAnalyzer` class
- [ ] Add method `analyzeCognitiveStyle(codeSamples[])` - detects iterative_refinement vs divide_conquer vs mvp_first
- [ ] Add method `analyzeCodeStructure(codeSamples[])` - calculates functional_preference, max_function_length, complexity_tolerance
- [ ] Add method `analyzeNaming(codeSamples[])` - extracts conventions, abbreviations, anti_patterns
- [ ] Add method `analyzeErrorHandling(codeSamples[])` - detects philosophy, fail_fast patterns, logging levels
- [ ] Add method `analyzeTesting(codeSamples[])` - detects test temperament, coverage, mock strategies
- [ ] Add method `analyzeCodeReview(codeSamples[])` - detects review style, focus areas
- [ ] Add confidence scoring (0-1) to all behavioral assessments
- [ ] Export from `packages/core/src/index.ts`

**Success Criteria:** Analyzer produces PCPD BehavioralLayer from code samples

---

### 2.2 GitHub Adapter Extension

**Location:** `packages/adapters/github/src/developer-extractor.ts` (new file)

**Tasks (25 min):**
- [ ] Add method `fetchCodeSamples()` - retrieves TypeScript/JavaScript files from repos
- [ ] Add method `fetchCommitsWithDiff()` - gets commit messages with code changes
- [ ] Add method `fetchPullRequestReviews()` - gets PR review comments
- [ ] Add method `fetchIssuesAndDiscussions()` - gets issue/comment text
- [ ] Create `extractDeveloperBehavior()` - orchestrates all fetch methods
- [ ] Return `NormalizedContent` array with code-specific metadata
- [ ] Export from `packages/adapters/github/src/index.ts`

**Success Criteria:** Can fetch 100+ code samples from public GitHub repos

---

### 2.3 AST Pattern Detection

**Location:** `packages/core/src/ast-analyzer.ts` (new file)

**Tasks (20 min):**
- [ ] Create `ASTAnalyzer` class using TypeScript compiler API
- [ ] Add `detectFunctionLength()` - analyzes AST for function size distribution
- [ ] Add `detectFunctionalStyle()` - measures map/filter/reduce vs for loops
- [ ] Add `detectNamingPatterns()` - extracts variable/function naming conventions
- [ ] Add `detectErrorPatterns()` - finds try/catch vs throw vs error return patterns
- [ ] Add `detectTestPatterns()` - finds test structure and mock usage
- [ ] Return statistical summary with code examples

**Success Criteria:** AST analysis matches manual code inspection

---

### 2.4 Behavioral Analysis Prompts

**Location:** `packages/core/src/prompts-pcpd.ts` (new file)

**Tasks (15 min):**
- [ ] Create `DEVELOPER_BEHAVIOR_ANALYSIS_SYSTEM` prompt
- [ ] Define `buildBehavioralAnalysisPrompt()` function
- [ ] Add instructions for evidence-based analysis with code examples
- [ ] Add instructions for confidence scoring (0-1)
- [ ] Add constraints: enum values, numeric ranges, explicit constraints
- [ ] Export from `packages/core/src/index.ts`

**Success Criteria:** LLM returns valid PCPD BehavioralLayer JSON

---

### 2.5 CLI Command: pcp extract:developer

**Location:** `packages/cli/src/commands/extract-developer.ts` (new file)

**Tasks (20 min):**
- [ ] Create `extractDeveloper()` function with CLI args: `--github`, `--output`, `--sample-size`, `--verbose`
- [ ] Initialize `DeveloperBehaviorAnalyzer` with GitHub adapter
- [ ] Fetch code samples using GitHub adapter extension
- [ ] Run behavioral analysis
- [ ] Generate PCPD file with behavioral + ai_personality layers
- [ ] Save to output path
- [ ] Display extraction summary with confidence scores
- [ ] Register command in `packages/cli/src/index.ts`

**Success Criteria:** `pcp extract:developer --github --output me.pcpd.json` works

---

### 2.6 Integration Tests

**Location:** `packages/core/src/__tests__/pcpd-extraction.test.ts` (new file)

**Tasks (15 min):**
- [ ] Test extraction from sample repos
- [ ] Test confidence scores reflect real uncertainty
- [ ] Test behavioral patterns match actual code
- [ ] Test edge cases: empty repos, single file, mixed languages
- [ ] Test error handling for private repos

**Success Criteria:** Tests pass with realistic GitHub data

---

## Phase 3: Integration Layer (Weeks 5-6)

### 3.1 Platform-Agnostic Integration Interface

**Location:** `packages/core/src/integration-pcpd.ts` (new file)

**Tasks (15 min):**
- [ ] Create `EditorIntegration` interface with: `name`, `loadBehavior(pcpd)`, `applyBehavior(code, behavior)`
- [ ] Create `DevBehavior` interface representing loaded behavioral profile
- [ ] Create `applyCodeStyle()` utility for code transformation
- [ ] Create `generateComment()` utility for code comment generation
- [ ] Export from `packages/core/src/index.ts`

**Success Criteria:** Clear API for third-party integrations

---

### 3.2 VS Code Extension

**Location:** `packages/vscode-extension/` (new package)

**Tasks (25 min):**
- [ ] Create package.json with VS Code extension manifest
- [ ] Create `activate()` function to register commands
- [ ] Add `loadPCPD` command - opens file picker, loads PCPD
- [ ] Add `applyPCPD` command - applies behavioral profile to workspace
- [ ] Add `status bar` indicator showing active PCPD profile
- [ ] Add `settings` UI for viewing/editing PCPD preferences
- [ ] Add TypeScript Language Server integration for code generation
- [ ] Create build configuration (tsup)
- [ ] Test in local VS Code instance

**Success Criteria:** VS Code loads PCPD and AI respects preferences

---

### 3.3 Cursor Integration (Experimental)

**Location:** `packages/cursor-integration/` (new package)

**Tasks (15 min):**
- [ ] Create Cursor-specific API client (if available)
- [ ] Add PCPD injection to Cursor's AI prompts
- [ ] Test code generation matches behavioral profile
- [ ] Document limitations

**Success Criteria:** Cursor generates code matching PCPD preferences

---

### 3.4 Copilot Hook (If API Allows)

**Location:** `packages/copilot-integration/` (new package)

**Tasks (10 min):**
- [ ] Research Copilot extension API availability
- [ ] Create integration if API accessible
- [ ] Add PCPD context to Copilot requests
- [ ] Document limitations

**Success Criteria:** Copilot respects PCPD preferences

---

### 3.5 Integration Tests

**Location:** `packages/core/src/__tests__/pcpd-integration.test.ts` (new file)

**Tasks (15 min):**
- [ ] Test VS Code extension loads PCPD
- [ ] Test multiple AI tools use same PCPD
- [ ] Test consistent behavior across tools
- [ ] Test platform-agnostic interface

**Success Criteria:** Integrations work across different editors

---

## Phase 4: Testing & Validation (Weeks 7-8)

### 4.1 Behavioral Scenario Tests

**Location:** `packages/core/src/__tests__/pcpd-scenarios.test.ts` (new file)

**Tasks (20 min):**
- [ ] Test "iterative_refinement" developers get iterative code
- [ ] Test "divide_conquer" developers get modular code
- [ ] Test "mvp_first" developers get minimal viable solutions
- [ ] Test high `functional_preference` generates functional code
- [ ] Test naming conventions are respected
- [ ] Test error_handling philosophy is applied
- [ ] Test testing temperament is reflected
- [ ] Test code_review style influences generation

**Success Criteria:** Generated code matches behavioral preferences

---

### 4.2 Real Developer Validation

**Location:** `docs/validation/pcpd-user-study.md` (new file)

**Tasks (40 min):**
- [ ] Recruit 5-10 developers (various experience levels)
- [ ] Generate initial PCPD for each (from their public code)
- [ ] Set up 2-week testing period in actual workflows
- [ ] Provide daily feedback mechanism
- [ ] Conduct post-test interviews
- [ ] Document findings: what worked, what didn't, what's missing
- [ ] Create "Known Limitations" document
- [ ] Create "Success Stories" document

**Success Criteria:** Real devs validate patterns match their preferences

---

### 4.3 Documentation

**Location:** `docs/pcpd/` (new directory)

**Tasks (25 min):**
- [ ] Create `GETTING_STARTED.md` - quickstart for using PCPD
- [ ] Create `API_REFERENCE.md` - full API documentation
- [ ] Create `INTEGRATION_GUIDE.md` - how to integrate PCPD into tools
- [ ] Create `MIGRATION_GUIDE.md` - migrating from PCP to PCPD
- [ ] Create `FIELD_DEFINITIONS.md` - detailed field definitions
- [ ] Create `FAQ.md` - frequently asked questions
- [ ] Create `CONTRIBUTING.md` - how to contribute to PCPD
- [ ] Update main README with PCPD section

**Success Criteria:** Documentation is comprehensive and clear

---

### 4.4 Performance Optimization

**Location:** `packages/core/src/optimizer-pcpd.ts` (new file)

**Tasks (15 min):**
- [ ] Profile extraction from large repos (1000+ files)
- [ ] Optimize AST analysis for batch processing
- [ ] Add caching for repeated analyses
- [ ] Add incremental update support (only analyze new commits)
- [ ] Benchmark and document performance characteristics

**Success Criteria:** Extraction completes in <5 min for 1000 files

---

### 4.5 Security & Privacy

**Location:** `packages/core/src/security-pcpd.ts` (new file)

**Tasks (10 min):**
- [ ] Add sensitive data filtering (API keys, passwords)
- [ ] Add opt-out for private repos
- [ ] Add local-only analysis option (no LLM calls)
- [ ] Document privacy implications
- [ ] Add security audit to checklist

**Success Criteria:** No sensitive data leaked in PCPD files

---

## Bite-Sized Task Summary

### Week 1: Foundation (1.5 hours)
- **Core Types (20 min):** Create PCPD type definitions extending PCP
- **Zod Schema (25 min):** Create comprehensive validation schema
- **JSON Schema (10 min):** Export JSON Schema for third-party tools
- **Validator (15 min):** Create PCPD validator extending PCP validator
- **Migration Tests (15 min):** Test backward compatibility with PCP

### Week 2: Validation Complete (1.5 hours)
- **AST Analyzer (20 min):** Create AST-based pattern detection
- **Behavior Analyzer (30 min):** Create behavioral analysis engine
- **GitHub Extension (25 min):** Extend GitHub adapter for code samples
- **Prompts (15 min):** Create behavioral analysis prompts
- **CLI Command (20 min):** Create `pcp extract:developer` command
- **Extraction Tests (15 min):** Test extraction from real repos

### Week 3: Extraction Complete (2 hours)
- **Integration Interface (15 min):** Create platform-agnostic interface
- **VS Code Extension (25 min):** Create VS Code extension
- **Cursor Integration (15 min):** Create Cursor integration
- **Copilot Hook (10 min):** Create Copilot integration (if API allows)
- **Integration Tests (15 min):** Test editor integrations

### Week 4: Integration Complete (1.5 hours)
- **Scenario Tests (20 min):** Test behavioral scenarios
- **User Study (40 min):** Recruit and validate with real developers
- **Documentation (25 min):** Create comprehensive documentation
- **Optimization (15 min):** Optimize performance for large repos
- **Security (10 min):** Add security and privacy safeguards

### Week 5-8: Validation & Polish (Variable)
- Conduct user study (40 min)
- Document findings
- Fix bugs from user feedback
- Performance optimization
- Security audit
- Final documentation

---

## Success Criteria

**Phase 1 (Schema & Validation):**
- All PCPD design document examples validate successfully
- TypeScript types autocomplete correctly
- No breaking changes to existing PCP ecosystem

**Phase 2 (Extraction & Analysis):**
- `pcp extract:developer --github --output me.pcpd.json` works
- Can extract behavioral patterns from public repos
- Confidence scores reflect real uncertainty

**Phase 3 (Integration Layer):**
- VS Code extension loads PCPD
- Cursor integration respects preferences
- Copilot hook (if API allows) works

**Phase 4 (Testing & Validation):**
- Generated code matches behavioral preferences
- Real developers validate patterns match their preferences
- Documentation is comprehensive and clear

---

## Next Steps

1. ✅ Design document completed and validated
2. ✅ Implementation plan created
3. ⏭️ Begin Phase 1: Schema & Validation
4. ⏭️ Recruit beta testers for Phase 4 validation

---

## Appendix A: File Structure

```
packages/
├── core/
│   ├── src/
│   │   ├── types-pcpd.ts (new)
│   │   ├── schema-pcpd.ts (new)
│   │   ├── json-schema-pcpd.ts (new)
│   │   ├── validator-pcpd.ts (new)
│   │   ├── analyzer-pcpd.ts (new)
│   │   ├── ast-analyzer.ts (new)
│   │   ├── prompts-pcpd.ts (new)
│   │   ├── integration-pcpd.ts (new)
│   │   ├── optimizer-pcpd.ts (new)
│   │   ├── security-pcpd.ts (new)
│   │   ├── index.ts (update exports)
│   │   └── __tests__/
│   │       ├── pcpd-migration.test.ts (new)
│   │       ├── pcpd-extraction.test.ts (new)
│   │       ├── pcpd-integration.test.ts (new)
│   │       └── pcpd-scenarios.test.ts (new)
│   └── schemas/
│       └── pcpd.schema.json (new)
├── adapters/
│   └── github/
│       └── src/
│           └── developer-extractor.ts (new)
├── cli/
│   └── src/
│       └── commands/
│           └── extract-developer.ts (new)
├── vscode-extension/ (new package)
├── cursor-integration/ (new package)
└── copilot-integration/ (new package)

docs/
├── pcpd/ (new directory)
│   ├── GETTING_STARTED.md
│   ├── API_REFERENCE.md
│   ├── INTEGRATION_GUIDE.md
│   ├── MIGRATION_GUIDE.md
│   ├── FIELD_DEFINITIONS.md
│   ├── FAQ.md
│   └── CONTRIBUTING.md
└── validation/
    └── pcpd-user-study.md (new)
```

---

## Appendix B: Dependencies

**New Package Dependencies:**
- `typescript` - AST parsing (already devDependency)
- `@vscode/vsce` - VS Code extension packaging
- `@types/vscode` - VS Code extension types

**No new runtime dependencies** - all use existing PCP infrastructure

---

**Implementation Plan Complete** ✅
