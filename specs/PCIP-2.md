---
pcip: 2
title: "File Format Specification"
status: Draft
type: Core
created: "2026-02-18"
---

# Abstract

This PCIP defines the `.idiomark` file format - the portable, user-owned container for personality data. The format is JSON-based, versioned, and designed for interoperability across platforms and AI systems.

# Motivation

A standardized file format enables:
1. **Portability:** Users can take their personality data between platforms
2. **Interoperability:** Any system can read/write personality data
3. **User Ownership:** Files live on user devices, not platform servers
4. **Extensibility:** Extensions can add features without breaking core format

# Specification

## File Extension

`.idiomark` - Idiomark Personality File

## MIME Type

`application/vnd.idiomark+json`

## Encoding

UTF-8 JSON

## Versioning

Semantic versioning in the `idiomark` field: `"idiomark": "1.0.0"`

## File Structure

### Minimal Valid File

```json
{
  "idiomark": "1.0.0",
  "personality": {}
}
```

### Complete Structure

```json
{
  "idiomark": "1.0.0",
  "identity": {
    "id": "string (optional)",
    "public_key": "string (npub1... or did:...)",
    "created": "ISO 8601 timestamp",
    "updated": "ISO 8601 timestamp",
    "version": "integer"
  },
  "personality": {
    "voice": {
      "tone": {
        "primary": "string",
        "secondary": "string (optional)",
        "tertiary": "string (optional)",
        "confidence": "number (0.0-1.0)"
      },
      "formality": "number (0.0-1.0)",
      "humor": "number (0.0-1.0)",
      "sarcasm": "number (0.0-1.0)",
      "enthusiasm": "number (0.0-1.0)",
      "directness": "number (0.0-1.0)"
    },
    "patterns": {
      "sentence_length": {
        "mean": "number",
        "stddev": "number (optional)",
        "distribution": "string (optional)"
      },
      "paragraph_length": {
        "mean": "number",
        "stddev": "number (optional)"
      },
      "emoji_usage": {
        "frequency": "string (none|low|medium|high)",
        "top_emojis": ["string"],
        "position": "string (optional)"
      },
      "punctuation": {
        "exclamation_frequency": "number (0.0-1.0)",
        "question_frequency": "number (0.0-1.0)",
        "ellipsis_usage": "string (none|low|medium|high)"
      },
      "capitalization": {
        "all_caps_frequency": "number (0.0-1.0)",
        "random_caps": "boolean"
      }
    },
    "domains": [
      {
        "name": "string",
        "confidence": "number (0.0-1.0)",
        "evidence": ["string"]
      }
    ],
    "values": [
      {
        "name": "string",
        "sentiment": "string (positive|negative|neutral)",
        "confidence": "number (0.0-1.0)"
      }
    ],
    "knowledge": {
      "frequent_terms": ["string"],
      "mentions": {
        "people": ["string"],
        "projects": ["string"],
        "organizations": ["string"]
      },
      "topics": {
        "primary": ["string"],
        "secondary": ["string"]
      }
    }
  },
  "metadata": {
    "extraction_date": "ISO 8601 timestamp",
    "sources": ["string"],
    "sample_size": "integer (word count)",
    "time_range": {
      "start": "ISO 8601 timestamp (optional)",
      "end": "ISO 8601 timestamp (optional)"
    },
    "extractor": {
      "name": "string",
      "version": "string"
    }
  },
  "extensions": {
    "extension_id": {
      // Extension-specific data
    }
  },
  "signature": {
    "algorithm": "string (sha256|sha512|ed25519)",
    "hash": "string (hex)",
    "public_key": "string (optional)",
    "timestamp": "ISO 8601 timestamp (optional)"
  }
}
```

## Field Specifications

### Root Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `idiomark` | string | ✅ | Version string (semver) |
| `identity` | object | ❌ | Identity information |
| `personality` | object | ✅ | Core personality data |
| `metadata` | object | ❌ | Extraction metadata |
| `extensions` | object | ❌ | Extension data |
| `signature` | object | ❌ | Cryptographic signature |

### Identity Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ❌ | Unique identifier (UUID, DID, etc.) |
| `public_key` | string | ❌ | Public key for verification |
| `created` | string | ❌ | Creation timestamp (ISO 8601) |
| `updated` | string | ❌ | Last update timestamp (ISO 8601) |
| `version` | integer | ❌ | Version number |

### Personality Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `voice` | object | ❌ | Voice characteristics |
| `patterns` | object | ❌ | Statistical patterns |
| `domains` | array | ❌ | Areas of expertise |
| `values` | array | ❌ | Inferred values |
| `knowledge` | object | ❌ | Knowledge graph |

### Voice Object

| Field | Type | Range | Description |
|-------|------|-------|-------------|
| `formality` | number | 0.0-1.0 | 0=casual, 1=formal |
| `humor` | number | 0.0-1.0 | 0=serious, 1=humorous |
| `sarcasm` | number | 0.0-1.0 | 0=sincere, 1=sarcastic |
| `enthusiasm` | number | 0.0-1.0 | 0=subdued, 1=high-energy |
| `directness` | number | 0.0-1.0 | 0=indirect, 1=blunt |

### Tone Values

**Primary Tone Options:**
- `casual` - Informal, conversational
- `professional` - Business-appropriate
- `formal` - Official, ceremonial
- `enthusiastic` - High energy, excited
- `serious` - Somber, weighty
- `friendly` - Warm, approachable
- `technical` - Precise, jargon-heavy
- `poetic` - Artistic, lyrical
- `sarcastic` - Ironic, satirical
- `dry` - Matter-of-fact, understated

### Metadata Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `extraction_date` | string | ❌ | When data was extracted |
| `sources` | array | ❌ | Platform sources (twitter, github, etc.) |
| `sample_size` | integer | ❌ | Total words analyzed |
| `time_range` | object | ❌ | Date range of source data |
| `extractor` | object | ❌ | Tool that extracted data |

### Signature Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `algorithm` | string | ✅ | Hash/signing algorithm |
| `hash` | string | ✅ | Hash or signature value |
| `public_key` | string | ❌ | Public key for verification |
| `timestamp` | string | ❌ | When signed |

## Validation Rules

### Required Fields
1. `idiomark` version string must be valid semver
2. `personality` object must exist (can be empty)

### Value Constraints
1. All numeric values must be in range 0.0-1.0
2. Timestamps must be valid ISO 8601
3. Arrays must not contain duplicates

### Schema Validation

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "https://docs.idiomark.org/schemas/idiomark-1.0.0.json",
  "type": "object",
  "required": ["idiomark", "personality"],
  "properties": {
    "idiomark": {
      "type": "string",
      "pattern": "^\\d+\\.\\d+\\.\\d+$"
    },
    "personality": {
      "type": "object",
      "properties": {
        "voice": { "$ref": "#/definitions/voice" },
        "patterns": { "$ref": "#/definitions/patterns" },
        "domains": { "type": "array" },
        "values": { "type": "array" },
        "knowledge": { "type": "object" }
      }
    }
  },
  "definitions": {
    "voice": {
      "type": "object",
      "properties": {
        "formality": { "type": "number", "minimum": 0, "maximum": 1 },
        "humor": { "type": "number", "minimum": 0, "maximum": 1 },
        "sarcasm": { "type": "number", "minimum": 0, "maximum": 1 },
        "enthusiasm": { "type": "number", "minimum": 0, "maximum": 1 },
        "directness": { "type": "number", "minimum": 0, "maximum": 1 }
      }
    },
    "patterns": {
      "type": "object"
    }
  }
}
```

## Example Files

### Minimal Example

```json
{
  "idiomark": "1.0.0",
  "personality": {
    "voice": {
      "formality": 0.5
    }
  }
}
```

### Complete Example

```json
{
  "idiomark": "1.0.0",
  "identity": {
    "id": "did:idiomark:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK",
    "public_key": "npub1abc123...",
    "created": "2026-02-18T00:00:00Z",
    "updated": "2026-02-18T12:00:00Z",
    "version": 1
  },
  "personality": {
    "voice": {
      "tone": {
        "primary": "casual",
        "secondary": "enthusiastic",
        "confidence": 0.87
      },
      "formality": 0.3,
      "humor": 0.65,
      "sarcasm": 0.2,
      "enthusiasm": 0.78,
      "directness": 0.82
    },
    "patterns": {
      "sentence_length": {
        "mean": 14.2,
        "stddev": 6.1
      },
      "emoji_usage": {
        "frequency": "high",
        "top_emojis": ["🚀", "💻", "🔥", "👀", "✨"],
        "position": "end"
      },
      "punctuation": {
        "exclamation_frequency": 0.15,
        "question_frequency": 0.08
      }
    },
    "domains": [
      {
        "name": "typescript",
        "confidence": 0.94,
        "evidence": ["code_blocks", "technical_terms"]
      },
      {
        "name": "web_development",
        "confidence": 0.89
      },
      {
        "name": "cryptography",
        "confidence": 0.72
      }
    ],
    "values": [
      {
        "name": "open_source",
        "sentiment": "positive",
        "confidence": 0.91
      },
      {
        "name": "privacy",
        "sentiment": "positive",
        "confidence": 0.88
      },
      {
        "name": "decentralization",
        "sentiment": "positive",
        "confidence": 0.85
      }
    ],
    "knowledge": {
      "frequent_terms": ["react", "nextjs", "typescript", "api", "node"],
      "mentions": {
        "projects": ["nextjs", "tailwindcss", "prisma"],
        "organizations": ["vercel", "anthropic", "openai"]
      },
      "topics": {
        "primary": ["frontend", "web_development", "ai"],
        "secondary": ["crypto", "devtools", "ux"]
      }
    }
  },
  "metadata": {
    "extraction_date": "2026-02-18T00:00:00Z",
    "sources": ["twitter", "github"],
    "sample_size": 5200,
    "time_range": {
      "start": "2025-02-18T00:00:00Z",
      "end": "2026-02-18T00:00:00Z"
    },
    "extractor": {
      "name": "idiomark-cli",
      "version": "1.0.0"
    }
  },
  "extensions": {
    "pcip-100": {
      "custom_field": "value"
    }
  },
  "signature": {
    "algorithm": "sha256",
    "hash": "a1b2c3d4e5f6..."
  }
}
```

## File Size Guidelines

| Content Level | Typical Size | Max Size |
|---------------|--------------|----------|
| Minimal | <1 KB | - |
| Standard | 5-20 KB | 100 KB |
| Extended | 20-100 KB | 1 MB |

## Compression

`.idiomark` files MAY be gzip compressed (`.idiomark.gz`) for storage or transfer.

## Backwards Compatibility

### Reading
- Implementations MUST ignore unknown fields
- Implementations MUST accept missing optional fields
- Implementations SHOULD warn on version mismatch

### Writing
- Implementations SHOULD write minimal required fields
- Implementations SHOULD NOT write null values
- Implementations MUST include `idiomark` version

## Extension Mechanism

Extensions add data under the `extensions` object:

```json
{
  "extensions": {
    "pcip-100": { ... },
    "pcip-205": { ... }
  }
}
```

Extension IDs follow PCIP numbering:
- `pcip-100` to `pcip-199`: Extensions
- `pcip-600` to `pcip-699`: Domain extensions

# Personality Impact

This PCIP defines how personality is stored and transmitted. It directly impacts:
- How personality data is serialized
- What personality data is preserved
- How personality data is validated

# Rationale

**Why JSON?**
- Universal parser support
- Human-readable
- Easy to validate

**Why not Protocol Buffers / MessagePack?**
- JSON is more accessible for developers
- Human-readability aids debugging
- Size difference is minimal for typical files

**Why versioned?**
- Enables format evolution
- Allows backwards-compatible changes
- Supports migration tools

# Backwards Compatibility

This is the initial specification. Future versions MUST:
- Not change field semantics
- Only add optional fields
- Provide migration tools

# Reference Implementation

- Validator: `@idiomark/validator` (planned)
- CLI: `idiomark-cli validate` (planned)

# Security Considerations

1. **File Integrity:** Use signatures to detect tampering
2. **Privacy:** Files may contain sensitive personality data
3. **Validation:** Always validate before processing
4. **Size Limits:** Implement size limits to prevent DoS

# Test Cases

## Valid Files

1. Minimal file with only `idiomark` and `personality`
2. Complete file with all fields
3. File with extensions
4. File with signature

## Invalid Files

1. Missing `idiomark` field
2. Missing `personality` field
3. Invalid version format
4. Voice values outside 0.0-1.0 range
5. Invalid JSON

# Changelog

- **2026-02-18**: Initial draft

# Copyright

This PCIP is licensed under MIT License.

---

**Authors:** Idiomark Team
