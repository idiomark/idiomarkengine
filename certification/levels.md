# Certification Levels

Detailed requirements for each certification level.

## Bronze (Basic)

**Requirements:**
- Pass 100% of V1 `valid` test vectors
- Pass 100% of V1 `invalid` test vectors

**What it validates:**
- Correct schema validation
- Required field handling
- Basic type checking
- Enum value validation

**Test vectors included:**
- `v1/minimal.json`
- `v1/complete.json`
- `v1/invalid/missing-id.json`
- `v1/invalid/bad-version.json`
- `v1/invalid/out-of-range.json`
- `v1/invalid/bad-enum.json`

## Silver (Standard)

**Prerequisites:**
- Bronze certification

**Additional requirements:**
- Pass 100% of V1 `edge-case` test vectors

**What it validates:**
- Boundary value handling (0, 1, -1)
- Unicode character support
- Empty arrays and optional fields
- Large numeric values

**Test vectors included:**
- All Bronze vectors
- `v1/edge-cases/all-zeros.json`
- `v1/edge-cases/all-ones.json`
- `v1/edge-cases/unicode.json`
- `v1/edge-cases/empty-arrays.json`

## Gold (Advanced)

**Prerequisites:**
- Silver certification

**Additional requirements:**
- Pass 100% of V2 `valid` test vectors
- Pass 100% of V2 `invalid` test vectors
- Pass 100% of V2 `edge-case` test vectors

**What it validates:**
- V2 experimental features
- Big Five traits
- Linguistic markers
- Communication styles
- Cognitive patterns
- Emotional patterns
- Social dynamics

**Test vectors included:**
- All Silver vectors
- All V2 vectors

## Official

**Requirements:**
- Gold certification
- Maintained by PCP Protocol core team

**Additional criteria:**
- Reference implementation status
- Breaking change compatibility guarantees
- Security review passed

---

## Pass Rate Requirements

| Level | V1 Valid | V1 Invalid | V1 Edge | V2 All |
|-------|----------|------------|---------|--------|
| Bronze | 100% | 100% | - | - |
| Silver | 100% | 100% | 100% | - |
| Gold | 100% | 100% | 100% | 100% |

## Recertification

When the protocol version updates:
- **Minor updates**: Certification remains valid
- **Major updates**: Recertification required within 90 days
- **Security fixes**: Immediate recertification may be required

## Losing Certification

Certification may be revoked if:
- Implementation is found to have critical bugs
- Security vulnerabilities are discovered
- Protocol compliance regresses
