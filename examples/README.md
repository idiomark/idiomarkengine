# PCP Examples

This directory contains example PCP files and usage demonstrations.

## Demo File

### [demo.pcp](./demo.pcp)
A complete example PCP personality profile demonstrating all features:

- **Voice Profile**: Casual tone, 87% confidence
- **Personality Dimensions**: Formality 25%, Humor 75%, Sarcasm 55%, Enthusiasm 82%, Directness 65%
- **Patterns**: High emoji usage, common punctuation patterns
- **Domains**: JavaScript (95%), TypeScript (89%), React (86%), Web Development (92%), AI (71%), Open Source (84%)
- **Values**: Strong preference for open source and developer experience, negative on over-engineering

### Using the Demo File

```bash
# Validate the demo file
pcp validate examples/demo.pcp

# Display detailed information
pcp info examples/demo.pcp

# Use with inference server
pcp serve examples/demo.pcp --port 3000
```

## Example Workflows

See [docs/EXAMPLES.md](../docs/EXAMPLES.md) for:
- CLI usage examples
- SDK integration code
- API usage patterns
- Platform-specific extraction
- Advanced use cases

## Creating Your Own PCP File

```bash
# Extract from Twitter (requires OAuth)
pcp extract --twitter -o my-profile.pcp

# Extract from multiple platforms
pcp extract --twitter --github --reddit -o my-profile.pcp

# Validate before using
pcp validate my-profile.pcp
```

## File Format Reference

See [docs/FORMAT.md](../docs/FORMAT.md) for complete .pcp file specification.
