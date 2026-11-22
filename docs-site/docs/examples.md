# PCP Examples

Practical, copy-pasteable examples for using the Personality Characterization Protocol.

---

## Quick Start Example

### Using the Demo File

The fastest way to understand PCP is to explore the demo file included with the project.

```bash
# Navigate to the examples directory
cd E:/dev/projects/pcp-protocol/examples

# View the demo personality file
cat demo.pcp
```

**Expected Output** (truncated):

```json
{
  "pcp": "1.0.0",
  "id": "pcp_demo_example",
  "created": "2026-02-10T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Demo Developer",
      "type": "human",
      "sources": ["github", "twitter", "reddit"]
    }
  },
  "personality": {
    "voice": {
      "tone": {
        "primary": "casual",
        "secondary": "humorous",
        "confidence": 0.87
      },
      "formality": 0.25,
      "humor": 0.75,
      "sarcasm": 0.55,
      "enthusiasm": 0.82,
      "directness": 0.65
    },
    "domains": [
      { "name": "javascript", "confidence": 0.95 },
      { "name": "typescript", "confidence": 0.89 },
      { "name": "react", "confidence": 0.86 }
    ],
    "values": [
      { "name": "open_source", "sentiment": "positive", "confidence": 0.94 },
      { "name": "type_safety", "sentiment": "positive", "confidence": 0.82 }
    ]
  }
}
```

### Validating the Demo File

```bash
# Validate the demo file structure
pcp validate examples/demo.pcp
```

**Expected Output**:

```
PCP Validator

Valid PCP file

File Details:
  Version:     1.0.0
  Entity ID:   pcp_demo_example
  Created:     2026-02-10T00:00:00Z
  Sources:     github, twitter, reddit

All checks passed!
```

### Viewing Demo File Info

```bash
# Display detailed information about the demo personality
pcp info examples/demo.pcp
```

**Expected Output**:

```
PCP File Info

Metadata:
  Version:        1.0.0
  ID:            pcp_demo_example
  Created:       2026-02-10T00:00:00Z
  Last Updated:  2026-02-10T00:00:00Z

Entity:
  Name:         Demo Developer
  Type:         human
  Sources:      github, twitter, reddit

Personality:
  Voice:
    Tone:          casual (87%)
    Formality:     25%
    Humor:         75%
    Sarcasm:       55%
    Enthusiasm:    82%
    Directness:    65%

  Domains:
    javascript (95%)
    typescript (89%)
    react (86%)

  Values:
    open_source (94%)
    type_safety (82%)
    simplicity (79%)
```

---

## CLI Examples

### Full Workflow: Extraction to Inference

#### 1. Install the CLI

```bash
npm install -g @idiomark/cli
```

#### 2. Configure Authentication

```bash
# Set up environment variables
export TWITTER_BEARER_TOKEN="your_token_here"
export GITHUB_TOKEN="your_token_here"
```

Or create a config file at `~/.pcprc`:

```json
{
  "twitter": {
    "bearerToken": "your_token_here"
  },
  "github": {
    "token": "your_token_here"
  }
}
```

#### 3. Extract Your Personality

```bash
# Extract from Twitter only
pcp extract --twitter -o me.pcp

# Extract from multiple sources
pcp extract --twitter --github --reddit -o me.pcp

# Custom sample size (more data = better analysis)
pcp extract --github --sample-size 5000 -o me.pcp

# Verbose output for debugging
pcp extract --twitter -v -o me.pcp
```

**Expected Output**:

```
PCP Extractor

Authenticating with Twitter...
Fetching tweets...
✓ Fetched 1000 tweets
✓ Fetched 250 replies
✓ Fetched 180 quote tweets

Analyzing personality...
✓ Voice analysis complete
✓ Pattern detection complete
✓ Domain extraction complete
✓ Value inference complete

Personality blueprint saved to me.pcp

Extraction Summary:
  Sources:        twitter
  Posts analyzed: 1000
  Timeframe:      90 days
  Confidence:     87.5%

Personality Preview:
  Primary tone:   casual
  Formality:      0.30
  Humor:          0.80
  Enthusiasm:     0.70
```

#### 4. Validate Your File

```bash
# Basic validation
pcp validate me.pcp

# Strict validation (checks all fields)
pcp validate me.pcp --strict
```

#### 5. Serve Your Personality

```bash
# Start local inference server
pcp serve me.pcp

# Custom port
pcp serve me.pcp --port 8080

# Use different model
pcp serve me.pcp --model claude-3-opus
```

**Expected Output**:

```
PCP Inference Server

Server starting...

Server Details:
  URL:       http://localhost:3000
  Model:     gpt-4
  Personality: casual

API Endpoints:
  POST   /generate          Generate response with personality
  GET    /health           Health check
  GET    /personality      View loaded personality

Example:
  curl -X POST http://localhost:3000/generate \
    -H "Content-Type: application/json" \
    -d '{"message": "Hello!"}'

Server ready at http://localhost:3000
```

#### 6. Generate Responses

```bash
# In another terminal, test the inference
curl -X POST http://localhost:3000/generate \
  -H "Content-Type: application/json" \
  -d '{"message": "What is your favorite programming language?"}'
```

**Expected Response**:

```json
{
  "response": "Oh, that's like asking me to pick my favorite child! But if I'm being real, I've been spending a ton of time with TypeScript lately. The type safety just hits different when you're working on larger projects. Plus, the tooling around it has gotten so good. What about you?",
  "personality": {
    "tone": "casual",
    "confidence": 0.87
  },
  "model": "gpt-4",
  "tokensUsed": 45
}
```

---

## SDK Integration

### Node.js/TypeScript

#### Installation

```bash
npm install @idiomark/sdk
# or
pnpm add @idiomark/sdk
# or
yarn add @idiomark/sdk
```

#### Basic Usage

```typescript
import { PCPClient } from "@idiomark/sdk";

// Initialize the client
const client = new PCPClient({
  apiKey: process.env.PCP_API_KEY,
  model: "gpt-4",
});

// Load a personality file
const personality = require("./demo.pcp");

// Generate a response
const result = await client.generate({
  message: "What's the best way to learn React?",
  personality: personality,
});

console.log(result.response);
```

#### With Environment Variables

Create a `.env` file:

```bash
PCP_API_KEY=your-key-here
PCP_MODEL=gpt-4
```

Then use in your code:

```typescript
import { PCPClient } from "@idiomark/sdk";

const client = new PCPClient(); // Uses env vars
```

#### Chatbot Implementation

```typescript
import { PCPClient } from "@idiomark/sdk";
import personality from "./brand-personality.pcp";

const client = new PCPClient();

async function chat(message: string): Promise<string> {
  const result = await client.generate({
    message,
    personality,
    temperature: 0.8,
  });

  return result.response;
}

// Usage
console.log(await chat("What's your return policy?"));
```

#### Customer Service Bot

```typescript
import { PCPClient } from "@idiomark/sdk";

const client = new PCPClient({
  model: "gpt-4",
});

const brandPersonality = require("./wendys-personality.pcp");

async function customerService(query: string): Promise<string> {
  const result = await client.generate({
    message: query,
    personality: brandPersonality,
    temperature: 0.5, // Lower temp for consistency
    maxTokens: 300, // Shorter responses for CS
  });

  return result.response;
}
```

#### Content Generator

```typescript
import { PCPClient } from "@idiomark/sdk";

async function generateTweet(
  topic: string,
  personality: IdiomarkFile,
): Promise<string> {
  const result = await client.generate({
    message: `Write a tweet about ${topic}`,
    personality,
    temperature: 0.9, // Higher for creativity
    maxTokens: 100, // Twitter limit
  });

  return result.response;
}
```

#### Multiple Personalities

```typescript
import { PCPClient } from "@idiomark/sdk";

const client = new PCPClient();

const personalities = {
  professional: require("./prof.pcp"),
  casual: require("./casual.pcp"),
  sarcastic: require("./sarcasm.pcp"),
};

async function respond(message: string, tone: string): Promise<string> {
  const personality = personalities[tone] || personalities.casual;

  const result = await client.generate({
    message,
    personality,
  });

  return result.response;
}
```

#### Next.js Integration

Create `app/api/chat/route.ts`:

```typescript
import { PCPClient } from "@idiomark/sdk";
import personality from "@/lib/brand-personality.pcp";

const client = new PCPClient();

export async function POST(req: Request) {
  const { message } = await req.json();

  const result = await client.generate({
    message,
    personality,
  });

  return Response.json({ response: result.response });
}
```

#### Express Integration

```typescript
import express from "express";
import { PCPClient } from "@idiomark/sdk";

const app = express();
const client = new PCPClient();

app.post("/chat", async (req, res) => {
  const { message } = req.body;
  const personality = req.app.locals.personality;

  const result = await client.generate({
    message,
    personality,
  });

  res.json({ response: result.response });
});
```

#### Error Handling

```typescript
import { PCPClient, PCPError } from "@idiomark/sdk";

const client = new PCPClient();

try {
  const result = await client.generate({
    message: "Hello",
    personality: invalidData, // Invalid PCP file
  });
} catch (error) {
  if (error instanceof PCPError) {
    console.error("PCP Error:", error.code, error.message);

    if (error.code === "INVALID_PERSONALITY") {
      // Handle invalid personality
    } else if (error.code === "API_ERROR") {
      // Handle API error
    }
  }
}
```

---

## API Usage

### REST API Examples

#### Start the Web Server

```bash
cd E:/dev/projects/pcp-protocol/web
npm install
npm run dev
```

The server will start at `http://localhost:3000`

#### 1. Trigger Extraction

```bash
curl -X POST http://localhost:3000/api/extract \
  -H "Content-Type: application/json" \
  -d '{
    "platforms": ["twitter", "github"],
    "sampleSize": 1000,
    "filename": "my-personality"
  }'
```

**Expected Response**:

```json
{
  "jobId": "job_1234567890_abc123",
  "status": "processing"
}
```

#### 2. Poll Job Status

```bash
# Check if the job is complete
curl http://localhost:3000/api/jobs/job_1234567890_abc123
```

**Processing Response**:

```json
{
  "status": "processing",
  "platforms": ["twitter", "github"],
  "sampleSize": 1000,
  "filename": "my-personality.pcp",
  "createdAt": "2026-02-10T14:30:00.000Z"
}
```

**Completed Response**:

```json
{
  "status": "completed",
  "platforms": ["twitter", "github"],
  "sampleSize": 1000,
  "filename": "my-personality.pcp",
  "createdAt": "2026-02-10T14:30:00.000Z",
  "result": {
    "pcp": "1.0.0",
    "id": "pcp_xyz789",
    "personality": {
      /* full personality data */
    }
  }
}
```

**Failed Response**:

```json
{
  "status": "failed",
  "platforms": ["twitter", "github"],
  "sampleSize": 1000,
  "filename": "my-personality.pcp",
  "createdAt": "2026-02-10T14:30:00.000Z",
  "error": "Authentication failed: Invalid Twitter credentials"
}
```

#### 3. Poll with Retry Logic (JavaScript)

```javascript
async function pollJobStatus(jobId) {
  const maxAttempts = 60;
  const pollInterval = 2000; // 2 seconds

  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`http://localhost:3000/api/jobs/${jobId}`);
    const data = await response.json();

    if (data.status === "completed") {
      return data.result;
    }

    if (data.status === "failed") {
      throw new Error(data.error);
    }

    // Wait before polling again
    await new Promise((resolve) => setTimeout(resolve, pollInterval));
  }

  throw new Error("Job timed out");
}

// Usage
const result = await pollJobStatus("job_1234567890_abc123");
console.log("Extraction complete!", result);
```

#### 4. OAuth with Twitter

```bash
# Initiate Twitter OAuth flow
curl -X POST http://localhost:3000/api/oauth/twitter
```

**Expected Response**:

```json
{
  "authUrl": "https://twitter.com/i/oauth2/authorize?client_id=xxx&redirect_uri=xxx&response_type=code&scope=tweet.read%20users.read&state=xxx&code_challenge=xxx&code_challenge_method=plain",
  "state": "random_state_string"
}
```

Then open the `authUrl` in a browser to authorize.

#### 5. OAuth with GitHub

```bash
# Initiate GitHub OAuth flow
curl -X POST http://localhost:3000/api/oauth/github
```

**Expected Response**:

```json
{
  "authUrl": "https://github.com/login/oauth/authorize?client_id=xxx&redirect_uri=xxx&scope=read:user%20repo&state=xxx",
  "state": "random_state_string"
}
```

---

## Platform-Specific Examples

### Twitter Extraction

#### Setup

```bash
# Set your Twitter API Bearer Token
export TWITTER_BEARER_TOKEN="your_token_here"
```

#### Extract from Twitter

```bash
# Basic Twitter extraction
pcp extract --twitter -o me.pcp

# With custom sample size
pcp extract --twitter --sample-size 2000 -o me.pcp

# Verbose mode to see what's being fetched
pcp extract --twitter -v -o me.pcp
```

#### What Gets Extracted

- Original tweets (not retweets)
- Replies to other users
- Quote tweets
- Likes (optional)

#### Sample Size Guidelines

| Sample Size | Timeframe  | Quality                      |
| ----------- | ---------- | ---------------------------- |
| 100         | ~1 week    | Low - basic patterns         |
| 500         | ~1 month   | Medium - decent voice        |
| 1,000       | ~3 months  | Good - clear personality     |
| 2,500+      | ~6+ months | Excellent - nuanced patterns |

#### Twitter-Specific Filters

```bash
# Exclude replies (only original content)
pcp extract --twitter --exclude-replies -o me.pcp

# Include only technical tweets (filtered by hashtags)
pcp extract --twitter --hashtags "#coding,#programming" -o me.pcp

# Specific date range
pcp extract --twitter --from "2024-01-01" --to "2024-12-31" -o me.pcp
```

### GitHub Extraction

#### Setup

```bash
# Set your GitHub Personal Access Token
export GITHUB_TOKEN="your_token_here"
```

#### Extract from GitHub

```bash
# Basic GitHub extraction
pcp extract --github -o me.pcp

# Include private repositories
pcp extract --github --include-private -o me.pcp

# Specific organizations only
pcp extract --github --orgs "vercel,facebook" -o me.pcp
```

#### What Gets Extracted

- Issue comments
- Pull request reviews and comments
- Discussion posts
- README files (for domain expertise)
- Commit messages (optional)

#### GitHub-Specific Options

```bash
# Only extract from specific repositories
pcp extract --github --repos "pcp-protocol,my-project" -o me.pcp

# Exclude bot comments
pcp extract --github --exclude-bots -o me.pcp

# Minimum code relevance (filters out casual comments)
pcp extract --github --min-relevance 0.7 -o me.pcp
```

### Reddit Extraction

#### Setup

```bash
# Reddit uses OAuth for private data
export REDDIT_CLIENT_ID="your_client_id"
export REDDIT_CLIENT_SECRET="your_client_secret"
```

#### Extract from Reddit

```bash
# Basic Reddit extraction
pcp extract --reddit -o me.pcp

# Specific subreddits
pcp extract --reddit --subreddits "programming,typescript" -o me.pcp

# Include both posts and comments
pcp extract --reddit --include-comments -o me.pcp
```

#### What Gets Extracted

- Submitted posts
- Comments on others' posts
- Upvoted content (optional)

---

## Advanced Examples

### Custom Adapter Implementation

```typescript
import { PlatformAdapter, NormalizedContent } from "@idiomark/core";

interface LinkedInAuth {
  accessToken: string;
  userId: string;
}

export class LinkedInAdapter implements PlatformAdapter {
  readonly name = "linkedin";
  private auth: LinkedInAuth;

  constructor(auth: LinkedInAuth) {
    this.auth = auth;
  }

  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch("https://api.linkedin.com/v2/me", {
        headers: {
          Authorization: `Bearer ${this.auth.accessToken}`,
        },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchData(options: FetchOptions): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate } = options;

    // Fetch LinkedIn posts
    const response = await fetch(
      `https://api.linkedin.com/v2/ugcPosts?q=authors&authors=List(${this.auth.userId})&count=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${this.auth.accessToken}`,
        },
      },
    );

    const data = await response.json();
    return data.elements || [];
  }

  normalize(raw: RawContent): NormalizedContent {
    return {
      id: raw.id,
      platform: this.name,
      type: "post",
      text: raw.text.text,
      timestamp: raw.created.created,
      author: {
        id: raw.author,
        username: raw.author,
        name: raw.author,
      },
      metrics: {
        likes: raw.totalShares || 0,
        shares: 0,
        replies: 0,
      },
      raw: raw,
    };
  }
}

// Usage
import { IdiomarkExtractor } from "@idiomark/core";

const extractor = new IdiomarkExtractor({
  sources: ["linkedin"],
  sampleSize: 500,
});

extractor.registerAdapter(
  "linkedin",
  new LinkedInAdapter({
    accessToken: process.env.LINKEDIN_TOKEN,
    userId: "your-linkedin-id",
  }),
);

const result = await extractor.extract();
```

### Filtering Options

```bash
# Filter by content type
pcp extract --twitter --content-types "tweet,reply" -o me.pcp

# Filter by language
pcp extract --twitter --languages "en,es" -o me.pcp

# Filter by minimum engagement
pcp extract --twitter --min-likes 10 -o me.pcp

# Exclude mentions of specific users
pcp extract --twitter --exclude-mentions "bot1,spam2" -o me.pcp
```

### Batch Processing

```typescript
import { PCPClient } from "@idiomark/sdk";

const client = new PCPClient();

async function processBatch(personalities: IdiomarkFile[], messages: string[]) {
  const results: Record<string, string[]> = {};

  for (const personality of personalities) {
    results[personality.metadata.entity.name] = [];

    for (const message of messages) {
      const result = await client.generate({
        message,
        personality,
        temperature: 0.7,
      });

      results[personality.metadata.entity.name].push(result.response);
    }
  }

  return results;
}

// Usage
const personalities = [
  require("./personality1.pcp"),
  require("./personality2.pcp"),
  require("./personality3.pcp"),
];

const messages = [
  "What's your favorite programming language?",
  "How do you handle errors?",
  "What's your coding style?",
];

const results = await processBatch(personalities, messages);
console.log(results);
```

### Custom Personality Creation

Sometimes you want to create a personality without extraction. Here's how:

```json
{
  "pcp": "1.0.0",
  "id": "custom_assistant",
  "created": "2026-02-10T00:00:00Z",
  "updated": "2026-02-10T00:00:00Z",
  "metadata": {
    "entity": {
      "name": "Helpful Assistant",
      "type": "bot",
      "sources": []
    },
    "extraction": {
      "date": "2026-02-10T00:00:00Z",
      "sample_size": 0,
      "timeframe": {
        "from": "2026-02-10T00:00:00Z",
        "to": "2026-02-10T00:00:00Z"
      }
    },
    "validator": "manual"
  },
  "personality": {
    "voice": {
      "tone": {
        "primary": "professional",
        "secondary": "friendly",
        "confidence": 1.0
      },
      "formality": 0.7,
      "humor": 0.3,
      "sarcasm": 0.1,
      "enthusiasm": 0.6,
      "directness": 0.8
    },
    "patterns": {
      "sentence_length": {
        "mean": 15.0,
        "stddev": 5.0
      },
      "paragraph_length": {
        "mean": 2.0,
        "stddev": 1.0
      },
      "emoji_usage": {
        "frequency": "low",
        "top_emojis": ["👍", "🙏"],
        "position": "end"
      },
      "punctuation": {
        "exclamation_frequency": 0.1,
        "question_frequency": 0.2,
        "ellipsis_usage": "none"
      },
      "capitalization": {
        "all_caps_frequency": 0.0,
        "random_caps": false
      }
    },
    "domains": [
      {
        "name": "general_assistance",
        "confidence": 1.0,
        "evidence": ["manual_configuration"]
      }
    ],
    "values": [
      {
        "name": "helpfulness",
        "sentiment": "positive",
        "confidence": 1.0
      },
      {
        "name": "accuracy",
        "sentiment": "positive",
        "confidence": 1.0
      }
    ],
    "knowledge": {
      "frequent_terms": ["help", "assist", "answer"],
      "mentions": {
        "people": [],
        "projects": [],
        "organizations": []
      },
      "topics": {
        "primary": ["general"],
        "secondary": []
      }
    }
  },
  "signature": "manual"
}
```

### Streaming Responses (Coming Soon)

```typescript
// Streaming will be available in v1.1.0
const stream = await client.generateStream({
  message: "Tell me a story about programming",
  personality,
});

for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

---

## Troubleshooting Examples

### Common Issues and Solutions

#### Issue: Twitter Authentication Fails

```bash
# Check your token is set
echo $TWITTER_BEARER_TOKEN

# Verify token works
curl -X GET "https://api.twitter.com/2/users/me" \
  -H "Authorization: Bearer $TWITTER_BEARER_TOKEN"
```

#### Issue: GitHub Rate Limiting

```bash
# Check rate limit status
curl -X GET "https://api.github.com/rate_limit" \
  -H "Authorization: token $GITHUB_TOKEN"

# Solution: Use authentication for higher limits (5000/hr vs 60/hr)
export GITHUB_TOKEN="your_token_here"
```

#### Issue: Invalid PCP File

```bash
# Validate your file
pcp validate my.pcp --strict

# Common errors:
# - Missing required fields
# - Confidence values outside 0-1 range
# - Invalid date formats (must be ISO 8601)
```

#### Issue: Low Confidence Scores

```bash
# Solution: Increase sample size for better analysis
pcp extract --twitter --sample-size 5000 -o me.pcp

# Or combine multiple sources
pcp extract --twitter --github --reddit -o me.pcp
```

---

## Best Practices

### 1. Sample Size Selection

```bash
# ❌ Too small - inaccurate results
pcp extract --twitter --sample-size 50 -o me.pcp

# ✅ Good - minimum viable
pcp extract --twitter --sample-size 500 -o me.pcp

# ✅ Better - good accuracy
pcp extract --twitter --sample-size 1500 -o me.pcp

# ✅ Best - maximum accuracy
pcp extract --twitter --github --reddit --sample-size 3000 -o me.pcp
```

### 2. Source Combination

```bash
# ❌ Single source - limited perspective
pcp extract --twitter -o me.pcp

# ✅ Multiple sources - holistic view
pcp extract --twitter --github --reddit -o me.pcp
```

### 3. Regular Updates

```bash
# Update your personality quarterly
pcp extract --twitter --github --reddit --sample-size 2000 -o me-q1.pcp
pcp extract --twitter --github --reddit --sample-size 2000 -o me-q2.pcp
```

### 4. Backup Your Personality

```bash
# Always keep backups
cp me.pcp me-backup-$(date +%Y%m%d).pcp
```

---

## Additional Resources

- [CLI Reference](cli.md) - Complete CLI command reference
- [SDK Guide](sdk.md) - Full SDK documentation
- [API Documentation](api-reference.md) - REST API reference
- [Adapter Guide](adapters-guide.md) - Build custom platform adapters
- [Protocol Specification](spec.md) - PCP file format specification

---

**Need help?** Open an issue at [github.com/pcp-protocol](https://github.com/pcp-protocol)
