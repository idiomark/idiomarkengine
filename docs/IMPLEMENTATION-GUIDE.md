# PCP Protocol Implementation Guide

> A comprehensive guide for implementing PCP Protocol clients in any programming language.

## Table of Contents

1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Core Concepts](#core-concepts)
4. [Step-by-Step Implementation](#step-by-step-implementation)
5. [Language-Specific Guides](#language-specific-guides)
6. [Testing Your Implementation](#testing-your-implementation)
7. [Certification](#certification)
8. [Best Practices](#best-practices)
9. [Troubleshooting](#troubleshooting)

---

## Overview

This guide walks you through implementing a PCP Protocol client in your preferred programming language. A compliant implementation must:

1. **Parse** PCP JSON files
2. **Validate** against the JSON Schema
3. **Serialize** valid PCP files
4. **Handle** all required and optional fields

### What You'll Need

- JSON Schema Draft-07 validator for your language
- JSON parser/serializer
- The PCP JSON Schema files from `spec/v1/pcp.schema.json`

---

## Quick Start

### 1. Get the Schema

```bash
# Clone the repository
git clone https://github.com/pcp-protocol/pcp-protocol.git

# The schema is at:
# spec/v1/pcp.schema.json (stable)
# spec/v2/pcp-v2.schema.json (experimental)
```

### 2. Install a JSON Schema Validator

| Language | Recommended Library |
|----------|-------------------|
| JavaScript/TypeScript | `ajv` |
| Python | `jsonschema` |
| Go | `gojsonschema` |
| Rust | `jsonschema` crate |
| Java | `networknt/json-schema-validator` |
| C# | `Newtonsoft.Json.Schema` |
| Ruby | `json-schema` |

### 3. Validate a PCP File

```javascript
// JavaScript example
import Ajv from 'ajv';
import schema from './spec/v1/pcp.schema.json';

const ajv = new Ajv();
const validate = ajv.compile(schema);

const pcpFile = JSON.parse(pcpContent);
if (validate(pcpFile)) {
  console.log('Valid!');
} else {
  console.log('Errors:', validate.errors);
}
```

### 4. Run Conformance Tests

```bash
cd conformance/runners/typescript
pnpm install
pnpm test
```

---

## Core Concepts

### PCP File Structure

A PCP file is a JSON document with this structure:

```
{
  "pcp": "1.0.0",           // Protocol version
  "id": "pcp_xxx",          // Unique identifier
  "created": "...",         // ISO 8601 timestamp
  "updated": "...",         // ISO 8601 timestamp
  "metadata": {             // Extraction metadata
    "entity": {...},
    "extraction": {...}
  },
  "personality": {          // Core personality data
    "voice": {...},
    "patterns": {...},
    "domains": [...],
    "values": [...],
    "knowledge": {...}
  },
  "signature": "..."        // Optional signature
}
```

### Required vs Optional

**Required fields** must always be present:
- `pcp`, `id`, `created`, `updated`
- `metadata.entity.type`, `metadata.entity.sources`
- `metadata.extraction.*`
- `personality.voice.*`, `personality.patterns.*`
- `personality.domains`, `personality.values`, `personality.knowledge`

**Optional fields** can be omitted:
- `metadata.entity.name`, `metadata.validator`
- `signature`
- All V2 experimental fields

### Numeric Ranges

All personality scores are normalized to `0.0 - 1.0`:
- `0.0` = minimum/absent
- `0.5` = moderate/neutral
- `1.0` = maximum/present

---

## Step-by-Step Implementation

### Step 1: Define Types

Create type definitions matching the schema:

```typescript
// TypeScript example
interface PCPFile {
  pcp: string;
  id: string;
  created: string;
  updated: string;
  metadata: PCPMetadata;
  personality: Personality;
  signature?: string;
}

interface Personality {
  voice: Voice;
  patterns: Patterns;
  domains: Domain[];
  values: Value[];
  knowledge: Knowledge;
}
```

### Step 2: Load Schema

Load the JSON Schema at runtime or embed it:

```python
# Python example
import json
from pathlib import Path

def load_schema():
    schema_path = Path("spec/v1/pcp.schema.json")
    with open(schema_path) as f:
        return json.load(f)
```

### Step 3: Implement Validation

```python
from jsonschema import validate, ValidationError

def validate_pcp(pcp_data, schema):
    try:
        validate(pcp_data, schema)
        return True, []
    except ValidationError as e:
        return False, [str(e)]
```

### Step 4: Implement Parsing

```python
import json

def parse_pcp(content: str):
    data = json.loads(content)
    schema = load_schema()
    valid, errors = validate_pcp(data, schema)

    if not valid:
        raise ValueError(f"Invalid PCP: {errors}")

    return PCPFile(**data)
```

### Step 5: Implement Serialization

```python
def serialize_pcp(pcp: PCPFile) -> str:
    return json.dumps({
        "pcp": pcp.pcp,
        "id": pcp.id,
        "created": pcp.created,
        "updated": pcp.updated,
        "metadata": pcp.metadata,
        "personality": pcp.personality,
        **({"signature": pcp.signature} if pcp.signature else {})
    }, indent=2)
```

### Step 6: Add Helper Functions

```python
def create_minimal_pcp(entity_type: str, sources: list) -> PCPFile:
    now = datetime.utcnow().isoformat() + "Z"
    return PCPFile(
        pcp="1.0.0",
        id=f"pcp_{uuid.uuid4().hex[:12]}",
        created=now,
        updated=now,
        metadata={
            "entity": {"type": entity_type, "sources": sources},
            "extraction": {
                "date": now,
                "sample_size": 0,
                "timeframe": {"from": now, "to": now}
            }
        },
        personality={
            "voice": {
                "tone": {"primary": "neutral", "confidence": 0.5},
                "formality": 0.5, "humor": 0.5, "sarcasm": 0.5,
                "enthusiasm": 0.5, "directness": 0.5
            },
            "patterns": {
                "sentence_length": {"mean": 0, "stddev": 0},
                "emoji_usage": {"frequency": "none", "top_emojis": []},
                "punctuation": {
                    "exclamation_frequency": 0,
                    "question_frequency": 0,
                    "ellipsis_usage": "none"
                }
            },
            "domains": [],
            "values": [],
            "knowledge": {"frequent_terms": [], "topics": {"primary": []}}
        }
    )
```

---

## Language-Specific Guides

### Python Implementation

```python
# pcp_client/__init__.py
from dataclasses import dataclass, field, asdict
from typing import List, Optional, Literal
from datetime import datetime
import uuid
import json
from jsonschema import validate, ValidationError

@dataclass
class Voice:
    tone: dict
    formality: float
    humor: float
    sarcasm: float
    enthusiasm: float
    directness: float

@dataclass
class Patterns:
    sentence_length: dict
    emoji_usage: dict
    punctuation: dict

@dataclass
class Domain:
    name: str
    confidence: float
    evidence: Optional[List[str]] = None

@dataclass
class Value:
    name: str
    sentiment: Literal['positive', 'negative', 'neutral']
    confidence: float

@dataclass
class Knowledge:
    frequent_terms: List[str]
    topics: dict
    mentions: Optional[dict] = None

@dataclass
class Personality:
    voice: Voice
    patterns: Patterns
    domains: List[Domain]
    values: List[Value]
    knowledge: Knowledge

@dataclass
class PCPMetadata:
    entity: dict
    extraction: dict
    validator: Optional[str] = None

@dataclass
class PCPFile:
    pcp: str
    id: str
    created: str
    updated: str
    metadata: PCPMetadata
    personality: Personality
    signature: Optional[str] = None

    def to_dict(self):
        return asdict(self)

    def to_json(self):
        return json.dumps(self.to_dict(), indent=2)
```

### Go Implementation

```go
// pcp/pcp.go
package pcp

import (
    "encoding/json"
    "time"
)

type PCPFile struct {
    PCP        string     `json:"pcp"`
    ID         string     `json:"id"`
    Created    string     `json:"created"`
    Updated    string     `json:"updated"`
    Metadata   Metadata   `json:"metadata"`
    Personality Personality `json:"personality"`
    Signature  string     `json:"signature,omitempty"`
}

type Metadata struct {
    Entity     Entity     `json:"entity"`
    Extraction Extraction `json:"extraction"`
    Validator  string     `json:"validator,omitempty"`
}

type Entity struct {
    Name    string   `json:"name,omitempty"`
    Type    string   `json:"type"`
    Sources []string `json:"sources"`
}

type Extraction struct {
    Date       string    `json:"date"`
    SampleSize int       `json:"sample_size"`
    Timeframe  Timeframe `json:"timeframe"`
}

type Timeframe struct {
    From string `json:"from"`
    To   string `json:"to"`
}

type Personality struct {
    Voice     Voice      `json:"voice"`
    Patterns  Patterns   `json:"patterns"`
    Domains   []Domain   `json:"domains"`
    Values    []Value    `json:"values"`
    Knowledge Knowledge  `json:"knowledge"`
}

// ... additional type definitions ...

func NewMinimalPCP(entityType string, sources []string) *PCPFile {
    now := time.Now().UTC().Format(time.RFC3339)
    return &PCPFile{
        PCP:     "1.0.0",
        ID:      "pcp_" + generateID(),
        Created: now,
        Updated: now,
        // ... initialize other fields ...
    }
}

func (p *PCPFile) ToJSON() ([]byte, error) {
    return json.MarshalIndent(p, "", "  ")
}

func ParsePCP(data []byte) (*PCPFile, error) {
    var pcp PCPFile
    if err := json.Unmarshal(data, &pcp); err != nil {
        return nil, err
    }
    return &pcp, nil
}
```

### Rust Implementation

```rust
// src/lib.rs
use serde::{Deserialize, Serialize};
use schemars::JsonSchema;

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
pub struct PCPFile {
    pub pcp: String,
    pub id: String,
    pub created: String,
    pub updated: String,
    pub metadata: Metadata,
    pub personality: Personality,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub signature: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
pub struct Metadata {
    pub entity: Entity,
    pub extraction: Extraction,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub validator: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
pub struct Entity {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    #[serde(rename = "type")]
    pub entity_type: EntityType,
    pub sources: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "lowercase")]
pub enum EntityType {
    Human,
    Brand,
    Bot,
    Fictional,
}

// ... additional type definitions ...

impl PCPFile {
    pub fn to_json(&self) -> Result<String, serde_json::Error> {
        serde_json::to_string_pretty(self)
    }

    pub fn from_json(json: &str) -> Result<Self, serde_json::Error> {
        serde_json::from_str(json)
    }
}
```

---

## Testing Your Implementation

### Run the Conformance Suite

1. Install the TypeScript runner:
   ```bash
   cd conformance/runners/typescript
   pnpm install
   ```

2. Run tests:
   ```bash
   pnpm test
   ```

3. Validate specific files:
   ```bash
   node dist/cli.js validate path/to/your/file.pcp
   ```

### Manual Testing

Test with provided test vectors:

```bash
# Valid files
node dist/cli.js validate ../test-vectors/v1/minimal.json
node dist/cli.js validate ../test-vectors/v1/complete.json

# Invalid files (should fail)
node dist/cli.js validate ../test-vectors/v1/invalid/missing-id.json
```

### Edge Case Testing

Test boundary conditions:
- All numeric fields at 0.0
- All numeric fields at 1.0
- Unicode in string fields
- Empty arrays
- Missing optional fields

---

## Certification

### Levels

| Level | Requirements |
|-------|-------------|
| Bronze | Pass all V1 valid/invalid vectors |
| Silver | Bronze + edge cases |
| Gold | Silver + V2 vectors |
| Official | Maintained by PCP Protocol team |

### Process

1. Implement the runner interface
2. Run conformance suite locally
3. Submit PR with implementation + results
4. Automated CI validation
5. Manual review by maintainers
6. Added to registry

See [certification/README.md](../certification/README.md) for full details.

---

## Best Practices

### Error Handling

```python
class PCPValidationError(Exception):
    def __init__(self, errors: list):
        self.errors = errors
        super().__init__(f"PCP validation failed: {errors}")

def safe_validate(data: dict) -> PCPFile:
    valid, errors = validate_pcp(data)
    if not valid:
        raise PCPValidationError(errors)
    return PCPFile(**data)
```

### Immutability

```python
from dataclasses import dataclass, field
from typing import List
from copy import deepcopy

@dataclass
class PCPFile:
    # ... fields ...

    def with_updates(self, **kwargs) -> 'PCPFile':
        """Return a new PCPFile with updated fields."""
        data = self.to_dict()
        data.update(kwargs)
        data['updated'] = datetime.utcnow().isoformat() + 'Z'
        return PCPFile(**data)
```

### Type Safety

```python
from typing import TypedDict, Literal

class VoiceDict(TypedDict):
    tone: dict
    formality: float
    humor: float
    sarcasm: float
    enthusiasm: float
    directness: float

SentimentType = Literal['positive', 'negative', 'neutral']
```

### Version Detection

```python
def detect_version(data: dict) -> str:
    pcp = data.get('pcp', '')
    if pcp.startswith('2.'):
        return 'v2'
    elif pcp.startswith('1.'):
        return 'v1'
    else:
        raise ValueError(f"Unknown version: {pcp}")
```

---

## Troubleshooting

### Common Validation Errors

| Error | Cause | Fix |
|-------|-------|-----|
| `must match pattern` | ID or version format wrong | Use `pcp_` prefix for IDs |
| `must be <= 1` | Score > 1.0 | Normalize scores to 0-1 |
| `required property` | Missing required field | Add the missing field |
| `enum value` | Invalid enum value | Use correct enum values |

### Schema Loading Issues

```python
# If $id causes caching issues, remove it
schema_without_id = {k: v for k, v in schema.items() if k != '$id'}
```

### Date Format Issues

```python
# Always use UTC and ISO 8601
from datetime import datetime, timezone

timestamp = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
```

### Unicode Issues

```python
# Ensure UTF-8 encoding
with open('file.pcp', 'r', encoding='utf-8') as f:
    data = json.load(f)
```

---

## Getting Help

- **Documentation**: [docs-site/docs/](../../docs-site/docs/)
- **Issues**: [GitHub Issues](https://github.com/pcp-protocol/pcp-protocol/issues)
- **Discussions**: [GitHub Discussions](https://github.com/pcp-protocol/pcp-protocol/discussions)

---

## Next Steps

1. ✅ Implement core types
2. ✅ Add validation
3. ✅ Test with conformance suite
4. ⬜ Submit for certification
5. ⬜ Add to registry
