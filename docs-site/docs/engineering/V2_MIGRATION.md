# PCP V2 API/SDK Migration Guide

**Version**: 1.0.0 | **Last Updated**: 2026-02-11 | **Audience**: Developers

---

## Executive Summary

PCP V2 introduces new personality dimensions while maintaining **100% backward compatibility** with V1. This guide helps developers migrate their code to optionally use V2 features.

**Key Point**: You don't have to migrate. V1 continues to work unchanged. V2 is opt-in.

---

## Quick Start

### For Existing Code (No Changes Required)

```typescript
// This continues to work exactly as before
import { loadReader, buildResponsePrompt } from "@idiomark/core";

const reader = await loadReader("./profile.pcp.json");
const prompt = buildResponsePrompt(reader.getPersonality(), userMessage);
```

### For New V2 Features (Opt-In)

```typescript
// New: Enable V2 when extracting
import { PersonalityAnalyzer } from "@idiomark/core";

const analyzer = new PersonalityAnalyzer({
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
  enableV2: true, // NEW: Enable experimental V2 dimensions
});

// New: Access V2 data from readers
const reader = await loadReader("./profile.pcp.json");
const summary = reader.getPersonalitySummary();

if (summary.big_five) {
  console.log("Openness score:", summary.big_five.openness);
}
```

---

## API Changes Summary

| Category            | V1 API                  | V2 API                                            | Breaking? |
| ------------------- | ----------------------- | ------------------------------------------------- | --------- |
| **Extraction**      | `analyze(textSamples)`  | `analyze(textSamples, { enableV2 })`              | No        |
| **Types**           | `Personality`           | `Personality` + `PersonalityV2`                   | No        |
| **Readers**         | `loadReader(path)`      | `loadReader(path)` (auto-detects V2)              | No        |
| **Prompt Building** | `buildResponsePrompt()` | `buildResponsePromptFromIdiomarkFile()` (auto-detects) | No        |
| **CLI**             | `pcp extract`           | `pcp extract --experimental`                      | No        |

---

## Detailed Migration Guide

### 1. Type System Changes

#### V1 Types (Unchanged)

```typescript
// @idiomark/core - These remain exactly the same
export interface Personality {
  voice: Voice;
  patterns: Patterns;
  domains: Domain[];
  values: Value[];
  knowledge: Knowledge;
}

export interface IdiomarkFile {
  pcp: string;
  id: string;
  created: string;
  personality: Personality;
}
```

#### V2 Types (New)

```typescript
// @idiomark/core - New types added
export interface PersonalityV2 {
  // All fields are optional
  big_five?: BigFivePersonality;
  linguistic_markers?: LinguisticMarkers;
  communication_style?: CommunicationStyle;
  cognitive_patterns?: CognitivePatterns;
  emotional_patterns?: EmotionalPatterns;
  social_dynamics?: SocialDynamics;
}

// Extended PCP file (backward compatible)
export interface IdiomarkFileV2 extends IdiomarkFile {
  personality_v2?: PersonalityV2; // Optional V2 data
}
```

#### Usage Example

```typescript
import type { IdiomarkFile, IdiomarkFileV2, PersonalityV2 } from "@idiomark/core";

// Type guard to check for V2 data
function hasV2Data(file: IdiomarkFile): file is IdiomarkFileV2 {
  return "personality_v2" in file && file.personality_v2 !== undefined;
}

// Usage
const pcpFile = await loadIdiomarkFile("./profile.json");

if (hasV2Data(pcpFile)) {
  // TypeScript knows personality_v2 exists
  console.log(pcpFile.personality_v2.big_five?.openness);
} else {
  // V1-only file
  console.log(pcpFile.personality.voice);
}
```

---

### 2. Extraction API Changes

#### Before (V1 Only)

```typescript
import { PersonalityAnalyzer } from "@idiomark/core";

const analyzer = new PersonalityAnalyzer({
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const result = await analyzer.analyze(textSamples);

// result.personality contains V1 data
console.log(result.personality.voice.tone);
```

#### After (V1 + V2)

```typescript
import { PersonalityAnalyzer } from "@idiomark/core";

const analyzer = new PersonalityAnalyzer({
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
  enableV2: true, // NEW: Enable V2 extraction
});

const result = await analyzer.analyze(textSamples);

// V1 data (always present)
console.log(result.personality.voice.tone);

// V2 data (if enableV2 was true)
if (result.personality_v2) {
  console.log(result.personality_v2.big_five?.openness);
}
```

#### Advanced: Selective V2 Dimensions

```typescript
// Future: Enable only specific dimensions (planned feature)
const analyzer = new PersonalityAnalyzer({
  provider: "anthropic",
  apiKey: process.env.ANTHROPIC_API_KEY,
  enableV2: {
    dimensions: ["big_five", "linguistic_markers"], // Only extract these
  },
});
```

---

### 3. Reader API Changes

#### IdiomarkReader (Enhanced)

```typescript
import { loadReader } from "@idiomark/core";

// Load automatically detects V1 or V2
const reader = await loadReader("./profile.pcp.json");

// NEW: Get comprehensive summary (includes V2 if present)
const summary = reader.getPersonalitySummary();

console.log("V1 - Primary tone:", summary.voice?.primary);
console.log("V2 - Openness:", summary.big_five?.openness);

// NEW: Check V2 availability
const hasV2 = reader.hasV2Data();
console.log("Has V2 data:", hasV2);

// NEW: Get specific V2 dimension
const bigFive = reader.getV2Dimension("big_five");
if (bigFive) {
  console.log("Big Five scores:", bigFive);
}
```

#### Reader Interface Updates

```typescript
export interface IdiomarkReader {
  // V1 methods (unchanged)
  getPersonality(): Personality;
  getIdiomarkFile(): IdiomarkFile;

  // NEW: V2-aware methods
  getPersonalitySummary(): PersonalitySummary; // Includes V1 + V2
  hasV2Data(): boolean; // Check if V2 present
  getV2Dimension<T>(dimension: string): T | undefined; // Get specific V2 field
  getPersonalityV2(): PersonalityV2 | undefined;
}
```

---

### 4. Prompt Builder Changes

#### Before (V1)

```typescript
import { buildResponsePrompt } from "@idiomark/core";

const prompt = buildResponsePrompt(reader.getPersonality(), userMessage, {
  userName: "User",
  task: "Answer question",
});
```

#### After (V1 + V2, Auto-Detect)

```typescript
import { buildResponsePromptFromIdiomarkFile } from "@idiomark/core";

// NEW: Automatically uses V2 if available, falls back to V1
const prompt = buildResponsePromptFromIdiomarkFile(
  reader.getIdiomarkFile(),
  userMessage,
  { userName: "User", task: "Answer question" },
);

// If PCP file has personality_v2 → uses V2 prompt
// If PCP file has only personality → uses V1 prompt
```

#### Manual Prompt Building

```typescript
import {
  buildResponsePrompt, // V1 prompt builder
  buildResponsePromptV2, // NEW: V2 prompt builder
} from "@idiomark/core";

// Build V1 prompt manually
const v1Prompt = buildResponsePrompt(pcpFile.personality, userMessage, options);

// Build V2 prompt manually (requires V2 data)
if (pcpFile.personality_v2) {
  const v2Prompt = buildResponsePromptV2(
    pcpFile.personality_v2,
    userMessage,
    options,
  );
}
```

---

### 5. CLI Changes

#### New Flags

```bash
# Enable V2 extraction
pcp extract --twitter --output profile.pcp.json --experimental

# Show V2 info
pcp info profile.pcp.json
# Output:
# Personality V2:
#   Big Five:
#     Openness: 0.82 (high)
#     Conscientiousness: 0.71 (moderate)
#   Linguistic Markers:
#     Hedging: medium
#     Common hedges: maybe, perhaps, might
```

#### CLI Output Format

```bash
$ pcp info profile-v2.pcp.json

PCP Profile: profile-v2
Version: 2.0.0-beta
Created: 2026-02-11T10:30:00Z

Personality (V1):
  Voice: casual, confident
  Formality: 0.3

Personality V2 (Experimental):
  Big Five:
    Openness: 0.82 (very high)
    Conscientiousness: 0.71 (moderate)
    Extraversion: 0.58 (slightly high)
    Agreeableness: 0.64 (moderate)
    Neuroticism: 0.35 (low/stable)

  Linguistic Markers:
    Pronouns:
      I: 12% (self-focused)
      We: 3% (low group identity)
      You: 8% (audience-focused)
    Hedging: medium
      Common: maybe, perhaps, kind of
    Absolutist: 15% (some)
      Common: always, never

  Communication Style:
    Question Frequency: 72% (high)
    Self-Disclosure: 45% (moderate)
    Conflict Approach: diplomatic
    Explanation Style: detailed

Domains:
  - software_development (90%)

Values:
  - open_source (positive, 95%)
```

---

## SDK-Specific Migration Guides

### TypeScript/JavaScript SDK

```typescript
// package.json - No version change needed
// @idiomark/core supports V1 and V2 in same package

import {
  // V1 exports (unchanged)
  PersonalityAnalyzer,
  loadReader,
  buildResponsePrompt,

  // NEW: V2 exports
  buildResponsePromptV2,
  type PersonalityV2,
  type BigFivePersonality,
  type LinguisticMarkers,
} from "@idiomark/core";
```

### Python SDK (Future)

```python
# No changes required for existing code

from pcp import load_reader, PersonalityAnalyzer

# Existing code works as-is
reader = load_reader('profile.json')
personality = reader.get_personality()

# NEW: Enable V2
analyzer = PersonalityAnalyzer(
    provider='anthropic',
    api_key=os.getenv('ANTHROPIC_API_KEY'),
    enable_v2=True  # Enable V2 extraction
)

result = analyzer.analyze(text_samples)

# Access V2 data
if result.personality_v2:
    print(f"Openness: {result.personality_v2.big_five.openness}")
```

### Go SDK (Future)

```go
// No changes required for existing code

import "github.com/pcp-protocol/sdk-go"

reader, _ := pcp.LoadReader("profile.json")
personality := reader.GetPersonality()

// NEW: Enable V2
analyzer := pcp.NewPersonalityAnalyzer(pcp.Options{
    Provider: "anthropic",
    APIKey: os.Getenv("ANTHROPIC_API_KEY"),
    EnableV2: true,  // Enable V2 extraction
})

result, _ := analyzer.Analyze(textSamples)

// Access V2 data
if result.PersonalityV2 != nil {
    fmt.Println("Openness:", result.PersonalityV2.BigFive.Openness)
}
```

---

## Migration Checklist

### For Library Authors

If you maintain a library that uses `@idiomark/core`:

- [ ] **No action required** for V1 compatibility
- [ ] Test with V2 PCP files to ensure compatibility
- [ ] Consider exposing V2 data in your API (optional)
- [ ] Update documentation if you add V2 features

### For Application Developers

If you use PCP in your application:

- [ ] **No action required** for existing functionality
- [ ] Test with V2 PCP files
- [ ] Consider enabling V2 extraction for new profiles
- [ ] Update UI to display V2 data (optional)
- [ ] Update prompts to use `buildResponsePromptFromIdiomarkFile()`

### For Adapter Developers

If you build platform adapters:

- [ ] **No changes required** to adapter interface
- [ ] Adapters continue to provide raw text data
- [ ] V2 extraction happens in core, not adapters
- [ ] Test adapter output with V2 analyzer

---

## Code Examples

### Example 1: Reading Any PCP File (V1 or V2)

```typescript
import { loadReader } from "@idiomark/core";

async function printPersonalitySummary(filePath: string) {
  const reader = await loadReader(filePath);

  // Get summary that includes both V1 and V2
  const summary = reader.getPersonalitySummary();

  console.log("Voice Tone:", summary.voice?.primary);

  // V2 data (if available)
  if (summary.big_five) {
    console.log("Openness:", summary.big_five.openness);
  }

  if (summary.linguistic_markers) {
    console.log("Hedging:", summary.linguistic_markers.hedging?.frequency);
  }
}
```

### Example 2: Conditional V2 Usage

```typescript
import { loadReader, buildResponsePromptFromIdiomarkFile } from "@idiomark/core";

async function generateResponse(pcpPath: string, userMessage: string) {
  const reader = await loadReader(pcpPath);

  // Automatically uses V2 if available
  const prompt = buildResponsePromptFromIdiomarkFile(
    reader.getIdiomarkFile(),
    userMessage,
    { userName: "User" },
  );

  // Send to LLM...
  const response = await callLLM(prompt);

  // Log what was used
  if (reader.hasV2Data()) {
    console.log("Generated response using V2 personality");
  } else {
    console.log("Generated response using V1 personality");
  }

  return response;
}
```

### Example 3: Extracting with V2

```typescript
import { PersonalityAnalyzer } from "@idiomark/core";

async function extractPersonalityWithV2(textSamples: string[]) {
  const analyzer = new PersonalityAnalyzer({
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    enableV2: true,
  });

  const result = await analyzer.analyze(textSamples);

  // V1 data (always present)
  console.log("V1 Voice:", result.personality.voice);

  // V2 data (if extraction succeeded)
  if (result.personality_v2) {
    console.log("V2 Big Five:", result.personality_v2.big_five);
    console.log(
      "V2 Linguistic Markers:",
      result.personality_v2.linguistic_markers,
    );
  }

  return result;
}
```

### Example 4: Web Application with V2

```typescript
// web/lib/pcp.ts
import { loadReader, buildResponsePromptFromIdiomarkFile } from '@idiomark/core'

export async function chatWithPersonality(
  pcpFile: IdiomarkFile,
  userMessage: string
): Promise<string> {
  // Auto-detects V1 or V2
  const prompt = buildResponsePromptFromIdiomarkFile(
    pcpFile,
    userMessage,
    { userName: 'User', task: 'Chat' }
  )

  const response = await fetch('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ prompt })
  })

  return response.json()
}

// web/app/profile/[id]/page.tsx
export default function ProfilePage({ params }) {
  const [profile, setProfile] = useState<IdiomarkFile | null>(null)

  useEffect(() => {
    loadReader(`/profiles/${params.id}.pcp.json`)
      .then(reader => setProfile(reader.getIdiomarkFile()))
  }, [params.id])

  return (
    <div>
      <h1>Personality Profile</h1>

      {/* V1 data (always present) */}
      <section>
        <h2>Voice</h2>
        <p>Tone: {profile?.personality.voice.primary}</p>
      </section>

      {/* V2 data (optional) */}
      {profile?.personality_v2?.big_five && (
        <section>
          <h2>Big Five Traits</h2>
          <p>Openness: {(profile.personality_v2.big_five.openness * 100).toFixed(0)}%</p>
        </section>
      )}
    </div>
  )
}
```

---

## Common Migration Patterns

### Pattern 1: Graceful Degradation

```typescript
function displayPersonality(pcpFile: IdiomarkFile) {
  // Always show V1 data
  displayVoice(pcpFile.personality.voice);

  // Optionally show V2 data
  if (pcpFile.personality_v2) {
    displayBigFive(pcpFile.personality_v2.big_five);
  }
}
```

### Pattern 2: Progressive Enhancement

```typescript
function buildPersonalityPrompt(pcpFile: IdiomarkFile, message: string) {
  const basePrompt = buildResponsePrompt(pcpFile.personality, message);

  if (pcpFile.personality_v2?.big_five) {
    const bf = pcpFile.personality_v2.big_five;
    basePrompt += `\n\nAdditional personality insights:\n`;
    basePrompt += `- Very curious and creative (openness: ${bf.openness})\n`;
  }

  return basePrompt;
}
```

### Pattern 3: Feature Detection

```typescript
function supportsV2(pcpFile: IdiomarkFile): pcpFile is IdiomarkFileV2 {
  return "personality_v2" in pcpFile && !!pcpFile.personality_v2;
}

function processProfile(pcpFile: IdiomarkFile) {
  if (supportsV2(pcpFile)) {
    // TypeScript knows V2 is available
    processV2Data(pcpFile.personality_v2);
  }

  // Always process V1
  processV1Data(pcpFile.personality);
}
```

---

## Breaking Changes

**There are NO breaking changes** in V2.

All V1 APIs continue to work exactly as before. V2 features are:

- Opt-in via `enableV2: true`
- Accessible via new APIs
- Automatically handled by helper functions

---

## FAQ

**Q: Do I need to update my code?**
A: No. V1 code works unchanged with both V1 and V2 PCP files.

**Q: When should I enable V2?**
A: When you want enhanced personality dimensions. V1 is sufficient for basic use.

**Q: Will V2 extraction be slower?**
A: Yes, V2 adds ~100-200ms. You can disable it if needed.

**Q: Can I mix V1 and V2 data?**
A: Yes. PCP files always have V1 data; V2 data is optional additive.

**Q: How do I know if a PCP file has V2 data?**
A: Use `reader.hasV2Data()` or check `personality_v2` field.

---

**Document Owner**: PCP Developer Experience Team
**Last Updated**: 2026-02-11
**Feedback**: [GitHub Issues](https://github.com/pcp-protocol/issues)
