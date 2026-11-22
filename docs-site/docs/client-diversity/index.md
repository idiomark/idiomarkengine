---
sidebar_position: 1
title: Client Diversity
description: Build PCP Protocol clients in any programming language
---

# Client Diversity

PCP Protocol is designed for multi-language, multi-implementation adoption. This section covers everything you need to build compliant clients in any programming language.

## Why Client Diversity?

Client diversity is critical for a healthy protocol ecosystem:

- **Decentralization**: Multiple independent implementations prevent single points of failure
- **Resilience**: Bugs in one client don't affect all users
- **Innovation**: Different teams can experiment with different approaches
- **Trust**: Users can choose clients that match their values and requirements

## Quick Start

### 1. Get the Schema

The authoritative JSON Schema definitions are in the `spec/` directory:

```
spec/
├── v1/
│   └── pcp.schema.json      # Stable V1 schema
├── v2/
│   └── pcp-v2.schema.json   # Experimental V2 schema
└── README.md
```

### 2. Validate a File

```javascript
import Ajv from 'ajv';
import schema from './spec/v1/pcp.schema.json';

const ajv = new Ajv();
const validate = ajv.compile(schema);

if (validate(pcpFile)) {
  console.log('Valid PCP file');
} else {
  console.log('Errors:', validate.errors);
}
```

### 3. Run Conformance Tests

```bash
cd conformance/runners/typescript
pnpm install
pnpm test
```

## Documentation Sections

### [Protocol Specification](/docs/client-diversity/spec)

Detailed field-by-field documentation of the PCP file format, including:
- Type definitions
- Required vs optional fields
- Validation rules
- Examples in multiple languages

### [Conformance Testing](/docs/client-diversity/conformance)

How to validate your implementation against the official test suite:
- Test vector format
- Running the conformance suite
- Creating your own test runner

### [Certification Program](/docs/client-diversity/certification)

Get your implementation officially certified:
- Certification levels (Bronze, Silver, Gold)
- Submission process
- Registry of certified clients

### [Implementation Guide](/docs/client-diversity/implementation)

Step-by-step guide for building a PCP client:
- Language-specific examples
- Best practices
- Common pitfalls

## Current Certified Clients

| Implementation | Language | Level | Repository |
|---------------|----------|-------|------------|
| @idiomark/core | TypeScript | Official | [GitHub](https://github.com/pcp-protocol/pcp-protocol) |

See the [full registry](/docs/client-diversity/certification#registry) for all certified implementations.

## Get Started

1. Read the [Specification](/docs/client-diversity/spec)
2. Follow the [Implementation Guide](/docs/client-diversity/implementation)
3. Run the [Conformance Suite](/docs/client-diversity/conformance)
4. [Get Certified](/docs/client-diversity/certification)
