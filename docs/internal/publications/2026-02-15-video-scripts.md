# Video Scripts: YouTube & Short-Form Content

**Multiple video formats for different platforms**

---

## Video 1: Explainer (3-5 minutes, YouTube)

### Title
**Your AI Doesn't Know You (Here's How to Fix It)**

### Thumbnail Concept
Split screen: Generic AI response on left, personalized AI response on right. Arrow pointing from .pcp file to the personalized side.

---

### Script

**[0:00 - Hook]**

Every AI you use has the same problem.

It doesn't know you.

ChatGPT? Generic responses.
Claude? Starts from scratch.
Copilot? Doesn't know your style.

But here's the thing—GitHub knows how you code. Twitter knows how you write. LinkedIn knows how you communicate professionally.

Your platforms know you. Your AI doesn't.

Today I want to show you how to fix that.

**[0:30 - The Problem]**

Let me show you what I mean.

[Screen recording: Opening ChatGPT]
"Write me an email about a project delay."

[Generic AI response appears]

This is fine. But it's not ME. I write short sentences. I'm direct. I don't hedge.

Every time I use AI, I have to: rewrite the output, adjust the tone, fix the style.

The AI is doing work, but I'm doing work too.

**[1:00 - The Solution]**

What if AI knew your style before you even asked?

That's what I've been building. It's called PCP—Personality Characterization Protocol.

[Show website/GitHub]

Here's how it works:

1. Connect your platforms
2. AI analyzes your content
3. Download your personality file
4. Inject into any AI

Let me show you.

**[1:45 - Demo]**

[Screen recording: CLI or web app]

I'm going to extract my personality from GitHub and Twitter.

`pcp extract --github --twitter -o my-personality.pcp.json`

[Show extraction process]

The AI is reading my commits, my tweets, my pull request comments. It's figuring out:
- How formal am I?
- How technical?
- Do I use humor?
- What's my sentence structure?

[Show the .pcp file]

Here's my file. Look at this:

```json
{
  "voice": { "formality": 0.4, "technical_depth": 0.8 },
  "patterns": { "hedging": "low", "absolutist_language": "high" }
}
```

Low formality. High technical depth. I don't hedge. I use absolutist language.

That's... actually accurate.

**[2:45 - Using It]**

Now, let's use it.

[Show injection process]

I'm going to inject this into Claude.

[Show before/after comparison]

BEFORE: Generic response.

AFTER: Response in my style.

Same question. Different output. The second one sounds like me.

**[3:30 - Why This Matters]**

This isn't just about convenience.

Your personality is your fingerprint. It's how people recognize you. It's your brand.

In an AI world, your personality becomes even more important. Because if everyone's using the same AI, the only differentiator is... you.

PCP makes sure AI amplifies your voice, not replaces it.

**[4:00 - Technical Details]**

Quick technical overview for the developers:

- Open source (MIT license)
- 43+ platform adapters
- JSON format with versioning
- CLI tool and MCP server
- Local-first (no cloud required)

You own your file. You control where it goes. No lock-in.

**[4:30 - Call to Action]**

If this sounds interesting:
- Star the repo: github.com/pcp-protocol
- Try the CLI: npm install -g @idiomark/cli
- Join the Discord: [link]

Your AI should know you. Now it can.

---

## Video 2: Technical Deep Dive (10-15 minutes, YouTube)

### Title
**How I Built a Portable Personality Protocol (Technical Walkthrough)**

### Thumbnail Concept
Code on screen, architecture diagram overlay, "Architecture Deep Dive" badge

---

### Outline

**[0:00 - Intro]**
- Who I am, what PCP is
- Why I built it

**[1:00 - Architecture Overview]**
- Show the 4-layer architecture diagram
- Explain each layer's responsibility

**[3:00 - Extraction Engine]**
- How the LLM extraction works
- Show example prompts
- Discuss tuning methodology

**[6:00 - Schema Design]**
- Walk through the TypeScript interfaces
- Explain V1 vs V2 dimensions
- Discuss versioning strategy

**[9:00 - Injection Methods]**
- Static: System prompt generation
- Dynamic: MCP server
- Show code examples

**[12:00 - ZK Identity Layer]**
- Explain Semaphore integration
- Discuss privacy-preserving verification
- Show nullifier system

**[14:00 - What's Next]**
- Gaming identity
- Browser extension
- Enterprise features

---

## Video 3: Quick Demo (60 seconds, TikTok/Reels/Shorts)

### Script

**[0-5s]**
POV: Every AI gives you the same generic responses.

**[5-15s]**
But your GitHub, your Twitter, your LinkedIn—they know exactly how you communicate.

**[15-30s]**
What if you could extract that personality and use it anywhere?

**[30-45s]**
That's what I built. PCP. One file. Your personality. Every AI.

**[45-60s]**
Link in bio. Your AI should know you.

---

## Video 4: Comparison (3 minutes, YouTube)

### Title
**World ID vs PCP: Open vs Closed Identity**

### Script Outline

**[0:00]**
Two visions for digital identity. One closed, one open. Let's compare.

**[0:30]**
World ID: Scan your iris, prove you're human. 10M users. Impressive.

**[1:00]**
PCP: Connect your platforms, extract your personality. Portable, user-owned.

**[1:30]**
Key difference: World ID proves you're human. PCP proves WHO you are.

**[2:00]**
And here's the thing—you could use both. World ID for biometric proof. PCP for personality.

**[2:30]**
Open always wins eventually. Closed ecosystems can't integrate everywhere.

---

## Video 5: Gaming Identity (5 minutes, YouTube)

### Title
**Your Gaming Identity is Trapped (Let's Fix It)**

### Script Outline

**[0:00]**
You've got 500 Steam games. 50,000 Xbox gamerscore. 200 PlayStation trophies.

**[0:30]**
And none of them talk to each other.

**[1:00]**
Your gaming identity is fragmented across a dozen platforms.

**[1:30]**
Here's what I'm building: One gaming identity file that works everywhere.

**[2:00]**
[Demo or mockup of gaming PCP]

**[3:00]**
Cross-platform achievements. Unified gamer score. Friends lists that work everywhere.

**[4:00]**
And here's the killer feature: NPCs that know your playstyle.

**[4:30]**
This is what gaming identity should be. Not trapped. Portable. Yours.

---

## Production Notes

### Equipment Needed
- Screen recording software (OBS, Loom)
- Good microphone (even a phone is fine)
- Quiet recording space

### B-Roll Ideas
- Scrolling through platforms (GitHub, Twitter, Steam)
- Generic AI responses
- Code typing
- Architecture diagrams
- Split-screen comparisons

### Thumbnail Best Practices
- High contrast
- Face visible (if comfortable)
- Text readable at small size
- Before/after comparison

### SEO for YouTube
- Tags: AI, personality, ChatGPT, Claude, open source, developer tools
- Description: Include GitHub link, timestamps, transcript
- End screen: Subscribe + related video

---

## Short-Form Content Calendar

| Day | Platform | Content | Duration |
|-----|----------|---------|----------|
| Monday | TikTok | Problem statement | 30s |
| Tuesday | Reels | Quick demo | 60s |
| Wednesday | YouTube | Explainer video | 5 min |
| Thursday | TikTok | Before/after AI | 30s |
| Friday | Reels | Community question | 45s |
| Saturday | YouTube | Technical deep dive | 10 min |
| Sunday | TikTok | Week recap | 45s |

---

*Scripts prepared: 2026-02-15*
