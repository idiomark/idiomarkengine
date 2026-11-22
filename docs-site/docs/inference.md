---
title: Inference Engine
sidebar_label: Inference
description: Apply personality to AI responses — the core PCP product
---

# Inference Engine

`@idiomark/inference` is the core PCP product — it applies personality characterization to AI responses. Load a PCP file, point the engine at a provider, and every response comes back in-character.

## Installation

```bash
pnpm add @idiomark/inference
```

## Quick Start

```typescript
import { InferenceEngine, createPrompt } from "@idiomark/inference";

// Load a PCP personality file
const myPCP = JSON.parse(fs.readFileSync("my-personality.pcp.json"));

// Create the engine
const engine = new InferenceEngine({
  pcp: myPCP,
  provider: "anthropic",
  mode: "balanced",
});

// Get personality-enhanced responses
const response = await engine.respond("How do I center a div?");
console.log(response.content);
// "Sure thing! 🚀 Just use flexbox or grid..."
```

## Response Modes

Control how strongly the personality influences output:

| Mode       | Description                                                       |
| ---------- | ----------------------------------------------------------------- |
| `strict`   | Follow personality exactly — every response is fully in-character |
| `balanced` | Personality + helpfulness (default) — natural blend               |
| `subtle`   | Light personality touch — minimal stylistic influence             |
| `custom`   | User-defined mix — fine-grained control                           |

## Prompt Utilities

Build personality-aware prompts directly:

```typescript
import { createPrompt, applyPersonality } from "@idiomark/inference";

// Create a system prompt from PCP data
const systemPrompt = createPrompt(pcpFile);

// Apply personality to any message
const enhanced = applyPersonality(message, pcpFile);
```

## API Reference

| Method                | Description                       |
| --------------------- | --------------------------------- |
| `respond(message)`    | Get personality-enhanced response |
| `setPersonality(pcp)` | Update the active personality     |
| `setMode(mode)`       | Change response mode              |
| `setContext(context)` | Set conversation history          |
| `clearContext()`      | Clear conversation history        |

## Exports

```typescript
// Engine
export { InferenceEngine } from "./inference";

// Types
export type {
  InferenceOptions,
  InferenceResponse,
  ResponseMode,
} from "./types";

// Utilities
export { createPrompt, applyPersonality } from "./prompts";
```

## Related

- [SDK](./sdk.md) — Core SDK for PCP file operations
- [CLI](./cli.md) — Manage PCP files from the command line
- [Examples](./examples.md) — End-to-end usage examples
