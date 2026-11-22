# PCP Protocol - Developer Onboarding Guide

> **Last Updated**: 2026-02-11
> **Welcome to the PCP Protocol team!**

## Table of Contents

1. [Welcome](#welcome)
2. [Day 1: Setup](#day-1-setup)
3. [Week 1: Foundation](#week-1-foundation)
4. [Week 2: First Contribution](#week-2-first-contribution)
5. [Month 1: Proficiency](#month-1-proficiency)
6. [Resources](#resources)
7. [Getting Help](#getting-help)

---

## Welcome

We're excited to have you join the PCP Protocol team! This guide will help you get up to speed quickly and comfortably.

### What is PCP Protocol?

PCP (Personality Characterization Protocol) is an open standard for representing human personality and communication style for AI applications. Think of it as:

- **"OAuth for personality"** - A standard way to represent personality
- **"RSS for personality feeds"** - Portable personality profiles
- **"ActivityPub for personality"** - Federated personality data

### Our Mission

> "Democratize personality modeling for AI applications"

We believe that personality should be:

- **Portable** - Move your personality between AI services
- **Transparent** - Understand how AI perceives you
- **Controllable** - Decide what to share and with whom

### Our Culture

| Value                    | What It Means                               |
| ------------------------ | ------------------------------------------- |
| **Default to Open**      | Build for public use, not internal tools    |
| **Ship with Confidence** | Tests, docs, and polish before merging      |
| **Learn in Public**      | Share progress, failures, and learnings     |
| **Respect User Agency**  | Privacy and user control are non-negotiable |

---

## Day 1: Setup

### 1. Environment Setup (30 minutes)

#### Prerequisites

Ensure you have:

| Tool        | Minimum Version | Check with       |
| ----------- | --------------- | ---------------- |
| **Node.js** | 18.x LTS        | `node --version` |
| **pnpm**    | 9.x             | `pnpm --version` |
| **Git**     | 2.x             | `git --version`  |
| **VS Code** | Latest          | `code --version` |

#### Install pnpm (if not already)

```bash
npm install -g pnpm
```

### 2. Clone Repository (5 minutes)

```bash
# Clone the repository
git clone https://github.com/your-org/pcp-protocol.git
cd pcp-protocol

# Install dependencies
pnpm install

# Verify installation
pnpm -r build
pnpm test
```

### 3. Development Environment (15 minutes)

#### Install VS Code Extensions

Install these extensions for best development experience:

```bash
# From VS Code command palette (Cmd+Shift+P)
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension orta.vscode-jest
code --install-extension ms-vscode.vscode-typescript-next
```

#### Configure Git Hooks

```bash
# Install husky for pre-commit hooks
pnpm install

# Verify hooks
cat .husky/pre-commit
```

### 4. First Build (10 minutes)

```bash
# Build all packages
pnpm -r build

# Verify builds
ls packages/core/dist
ls packages/cli/dist
ls packages/adapters/github/dist
```

### 5. Run Tests (5 minutes)

```bash
# Run all tests
pnpm test

# Run specific package tests
pnpm --filter @idiomark/core test

# Run tests with coverage
pnpm test --coverage
```

### 6. Set Up API Keys (5 minutes)

```bash
# For local development (optional)
# Create .env file in packages/core
cat > packages/core/.env << EOF
ANTHROPIC_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
EOF
```

### ✅ Day 1 Checklist

- [ ] Development environment set up
- [ ] Repository cloned and dependencies installed
- [ ] All packages build successfully
- [ ] All tests pass
- [ ] VS Code extensions installed
- [ ] Slack joined
- [ ] GitHub access confirmed

---

## Week 1: Foundation

### Goal: Understand the codebase architecture

### Day 1: Architecture Overview

**Reading** (1 hour):

1. [README.md](https://github.com/pcp-protocol/pcp-protocol/blob/main/README.md) - Project overview
2. [PRD.md](../prd.md) - Product requirements
3. [adapter-framework.md](../adapter-framework.md) - How adapters work

**Activity** (1 hour):

```bash
# Explore the codebase structure
find packages -type f -name "*.ts" | head -20

# Read the main entry points
cat packages/core/src/index.ts
cat packages/cli/src/index.ts
cat packages/web/app/page.tsx
```

**Deliverable**: Create a diagram showing the relationship between packages.

### Day 2: Core Package Deep Dive

**Reading** (1 hour):

1. [Core Types](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/core/src/types.ts) - Data structures
2. [Extractor](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/core/src/extractor.ts) - Main extraction logic
3. [Analyzer](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/core/src/analyzer.ts) - LLM integration

**Activity** (2 hours):

```bash
# Run core tests with watch mode
pnpm --filter @idiomark/core test --watch

# Make a small change and see tests update
# Try: Add a console.log in extractor.ts
```

**Exercise**: Create a simple extraction from text:

```typescript
// Create test-file.ts
import { extractFromTextString } from "@idiomark/core";

const result = await extractFromTextString(
  "I love building open source software!",
);

console.log(result.personality);
```

Run it: `node --loader ts-node/esm test-file.ts`

### Day 3: Adapter Framework

**Reading** (1 hour):

1. [Base Adapter](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/core/src/adapters/base.ts) - Base class
2. [GitHub Adapter](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/adapters/github/src/index.ts) - Example implementation
3. [Adapter Registry](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/core/src/adapters/registry.ts) - Discovery

**Activity** (2 hours):

```bash
# List available adapters
cat packages/adapters/registry.json

# Test GitHub adapter (if you have a token)
GITHUB_TOKEN=your_token pnpm extract --github --sample-size 10

# Examine adapter output
ls -la pcp-output/
cat pcp-output/*.pcp.json | jq .
```

**Exercise**: Add debug logging to GitHub adapter:

```typescript
// In packages/adapters/github/src/index.ts
console.log("Fetching repos for user:", username);
console.log("Found repos:", repos.length);
```

### Day 4: CLI Usage

**Reading** (30 minutes):

1. [CLI README](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/cli/README.md) - CLI documentation
2. [CLI Source](https://github.com/pcp-protocol/pcp-protocol/blob/main/packages/cli/src/index.ts) - Command implementation

**Activity** (2.5 hours):

```bash
# Explore all CLI commands
pcp --help

# Test extraction
pcp extract --help

# Test validation
pcp validate --help

# Test info command on sample file
pcp info examples/sample.pcp.json
```

**Exercise**: Create a custom profile:

```bash
# Extract your own GitHub profile
pcp extract --github --sample-size 100 --output ./my-profile
```

### Day 5: Web Interface

**Reading** (30 minutes):

1. [Web README](https://github.com/pcp-protocol/pcp-protocol/blob/main/web/README.md) - Web app overview
2. [Web Components](https://github.com/pcp-protocol/pcp-protocol/tree/main/web/components) - UI components

**Activity** (1 hour):

```bash
# Start web dev server
cd packages/web
pnpm dev

# Open http://localhost:3000
# Explore the interface
```

**Exercise**: Make a UI change:

```typescript
// In web/app/page.tsx
// Change the hero text
<h1 className="text-4xl font-bold">
  Hello, [Your Name]! 👋
</h1>
```

### ✅ Week 1 Checklist

- [ ] Architecture understood (diagram created)
- [ ] Core package code reviewed
- [ ] Adapter framework understood
- [ ] CLI commands tested
- [ ] Web interface explored
- [ ] First code change made and tested

---

## Week 2: First Contribution

### Goal: Make your first meaningful contribution

### Day 1: Pick an Issue

**Good First Issues**:

```bash
# Find issues tagged as good first issue
# Visit: https://github.com/your-org/pcp-protocol/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22

# Or check bounties for paid work
cat bounties.yaml | grep -A 5 'status: open' | head -20
```

**Criteria for first issue**:

- Small scope (can complete in < 4 hours)
- Well-defined requirements
- Has acceptance criteria
- Not on the critical path

### Day 2-3: Implementation

**Workflow**:

1. **Create branch**

```bash
git checkout -b feature/your-issue-number
```

2. **Make changes**

```bash
# Edit files
code packages/core/src/file.ts

# Watch tests
pnpm test --watch
```

3. **Run tests**

```bash
# Run affected tests only
pnpm test --filter @idiomark/core

# Run with coverage
pnpm test --coverage
```

4. **Type check**

```bash
pnpm -r type-check
```

5. **Lint**

```bash
pnpm -r lint
```

### Day 4: Code Review

**Before submitting**:

- [ ] All tests pass
- [ ] Coverage not decreased
- [ ] No lint errors
- [ ] Documentation updated (if needed)
- [ ] Changelog updated

**Create PR**:

```bash
# Push to GitHub
git push origin feature/your-issue-number

# Create PR via GitHub web interface
# Or use gh CLI:
gh pr create --title "Fix #123: Add feature X" --body "Fixes #123"
```

### Day 5: Address Feedback

**Process**:

1. Review feedback in PR comments
2. Make requested changes
3. Push to same branch
4. Request re-review
5. Address any remaining feedback

**Merge!** 🎉

### ✅ Week 2 Checklist

- [ ] Issue selected and understood
- [ ] Implementation completed
- [ ] Tests added/updated
- [ ] PR created and approved
- [ ] Changes merged

---

## Month 1: Proficiency

### Goal: Become a productive contributor

### Weeks 3-4: Deepen Knowledge

#### Choose a Focus Area

**Core Team Focus**:

- LLM integration and prompt engineering
- Analysis accuracy improvements
- Performance optimization

**Adapter Team Focus**:

- New adapter implementations
- Adapter reliability
- Rate limit handling

**Web Team Focus**:

- UI/UX improvements
- Real-time updates
- Visualization

**Platform Team Focus**:

- Infrastructure scalability
- Deployment automation
- Monitoring and alerting

#### Sprint Planning

```bash
# Plan your sprint
# 1. Pick 2-3 issues for the sprint
# 2. Estimate effort (hours)
# 3. Create GitHub project board
# 4. Track progress
```

### Month 1 Goals

#### Technical Skills

- [ ] Comfortable navigating monorepo
- [ ] Understand adapter architecture
- [ ] Can implement new features
- [ ] Can debug issues independently

#### Process Skills

- [ ] Creates high-quality PRs
- [ ] Reviews others' PRs
- [ ] Participates in design discussions
- [ ] Documents decisions

#### Deliverables

- [ ] 3-5 issues completed
- [ ] 1-2 issues reviewed
- [ ] 1 ADR created (if applicable)
- [ ] 1 blog post or dev log (optional)

---

## Resources

### Documentation

| Document                  | Purpose                | Location                                                     |
| ------------------------- | ---------------------- | ------------------------------------------------------------ |
| **PRD**                   | Product requirements   | [docs/prd.md](../prd.md)                             |
| **Adapter Framework**     | Adapter development    | [docs/adapter-framework.md](../adapter-framework.md) |
| **API Docs**              | API reference          | [docs/engineering/API.md](./api.md)                          |
| **Engineering Standards** | Code quality           | [docs/engineering/STANDARDS.md](./standards.md)              |
| **ADRs**                  | Architecture decisions | [docs/engineering/ADRS.md](./adr.md)                         |

### Tools

| Tool                   | Purpose             | Link                                                 |
| ---------------------- | ------------------- | ---------------------------------------------------- |
| **GitHub**             | Code hosting        | https://github.com/your-org/pcp-protocol             |
| **GitHub Issues**      | Issue tracking      | https://github.com/your-org/pcp-protocol/issues      |
| **GitHub Discussions** | Q&A, discussions    | https://github.com/your-org/pcp-protocol/discussions |
| **Slack**              | Daily communication | [your-org].slack.com                                 |
| **Notion**             | Documentation       | https://notion.so/pcp-protocol                       |
| **Figma**              | Design mockups      | https://figma.com/file/pcp-protocol                  |

### Learning Resources

**External Resources**:

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [React Documentation](https://react.dev/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [OpenAI API](https://platform.openai.com/docs/)

---

## Getting Help

### When to Ask

| Question Type             | Where to Ask      | Expected Response    |
| ------------------------- | ----------------- | -------------------- |
| **Quick syntax question** | Slack #dev        | < 1 hour             |
| **Architecture question** | GitHub Discussion | < 24 hours           |
| **Bug report**            | GitHub Issue      | Triage in 48 hours   |
| **Feature request**       | GitHub Discussion | Community discussion |
| **Onboarding blocker**    | Slack #onboarding | < 2 hours            |
| **Production issue**      | On-call engineer  | < 15 minutes         |

### Asking Good Questions

**Template**:

```markdown
## Question: [Short title]

### Context

What I'm trying to accomplish...

### What I've tried

Steps I've taken...

### Expected vs Actual

I expected X but got Y...

### Environment

- OS: [e.g., macOS 14]
- Node version: [e.g., 20.x]
- Package version: [e.g., 1.2.3]

### Code/Logs

\`\`\`typescript
// Relevant code snippet
\`\`\`

Error message or logs here...
```

### Office Hours

| Session                          | Time                 | Topic              |
| -------------------------------- | -------------------- | ------------------ |
| **New Contributor Office Hours** | Wednesdays 2-3pm PT  | Onboarding help    |
| **Architecture Office Hours**    | Thursdays 10-11am PT | Design discussions |
| **Bug Triage**                   | Fridays 9-10am PT    | Issue triage       |

### Mentorship Program

**For new contributors**:

1. Request a mentor in `#onboarding`
2. Schedule 1:1 sessions
3. Get code review support
4. Progress checkpoints at 2 weeks, 1 month, 3 months

**For mentors**:

- Meet weekly with mentee
- Review first few PRs together
- Help navigate codebase
- Provide growth feedback

---

## Development Workflow

### Daily Workflow

1. **Morning**
   - Check Slack for notifications
   - Review assigned GitHub issues
   - Plan work for the day

2. **Development**
   - Create/checkout feature branch
   - Write code + tests
   - Run tests frequently

3. **Before EOD**
   - Push work to GitHub
   - Create/update PR if ready
   - Update issue status

### Git Workflow

```bash
# 1. Update main branch
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/issue-number

# 3. Make changes and commit
git add .
git commit -m "feat: add feature X"

# 4. Push and create PR
git push origin feature/issue-number
gh pr create --title "feat: Add feature X" --body "Closes #123"
```

### Commit Message Format

```
<type>: <subject>

<body>

<footer>
```

**Types**: feat, fix, docs, refactor, test, chore

**Examples**:

```
feat: add Reddit adapter support

Implements Reddit adapter using OAuth2 authentication.

Closes #45
```

```
fix: handle rate limit expiry correctly

Previously, we used the wrong timestamp format
for rate limit reset calculation.

Fixes #67
```

---

## Common Tasks

### Running the Project

```bash
# Development mode (all packages)
pnpm dev

# Development mode (specific package)
pnpm --filter @idiomark/web dev

# Production build
pnpm -r build

# Run tests
pnpm test
```

### Debugging

```bash
# Debug Node.js code
node --inspect-brk $(which pcp) extract --github
# Then open chrome://inspect in Chrome

# Debug tests
pnpm test --debug

# Debug web app
cd packages/web && pnpm dev
# Then use VS Code debugger
```

### Working with Adapters

```bash
# List adapters
pcp adapter list

# Create new adapter
pcp adapter create myplatform --template rest

# Test adapter
pcp adapter test ./my-adapter

# Validate adapter
pcp adapter validate ./my-adapter
```

---

## Next Steps

After onboarding, you should:

1. **Join a team** - Core, Adapter, Web, or Platform
2. **Pick a focus area** - Deepen expertise in one area
3. **Contribute regularly** - Aim for 1-2 PRs per week
4. **Participate in discussions** - Architecture, design, planning
5. **Mentor others** - Help new contributors (after 3 months)

---

## Career Growth

### Progression

| Level            | Criteria                                   | Timeline   |
| ---------------- | ------------------------------------------ | ---------- |
| **Contributor**  | 1+ merged PRs                              | -          |
| **Collaborator** | 5+ merged PRs, active reviewer             | 3 months   |
| **Maintainer**   | 20+ merged PRs, ADR author, reviewer       | 6 months   |
| **Lead**         | Domain expert, tech lead on major features | 12+ months |

### Skills Development

**Technical Skills**:

- TypeScript proficiency
- Node.js best practices
- LLM integration
- API design
- System design

**Soft Skills**:

- Technical writing
- Code review
- Mentoring
- Communication
- Leadership

---

**Welcome again! We're glad you're here.** 🚀

**Questions?** Reach out in `#onboarding` or email eng@pcp.dev
