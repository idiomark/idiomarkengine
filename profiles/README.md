# PCP Community Profile Archive

> **500 personalities. One protocol. Endless fun.**

This is a community-maintained archive of personality profiles in PCP v1.0 format. All profiles are based on public domain figures, public domain characters, or fictional characters with no copyright restrictions.

---

## What's Inside

| Category | Count | Description |
|----------|-------|-------------|
| **Legends** | 50+ | Historical figures (pre-1950s) |
| **Toons** | 20+ | Public domain cartoon characters (1928-1930) |
| **Fictional** | 50+ | Literary characters (pre-1928) |
| **Mythology** | 30+ | Gods, heroes, tricksters |
| **Philosophers** | 20+ | Ancient and modern thinkers |
| **Artists** | 30+ | Painters, writers, composers |
| **Coming Soon** | 300+ | Background research ongoing |

---

## Directory Structure

```
profiles/
├── README.md                    # This file
├── LICENSE                      # MIT
│
├── legends/                     # Historical figures
│   ├── scientists/
│   │   ├── einstein.pcp.json
│   │   ├── tesla.pcp.json
│   │   └── ...
│   ├── writers/
│   │   ├── shakespeare.pcp.json
│   │   ├── twain.pcp.json
│   │   └── ...
│   └── ...
│
├── toons/                       # Public domain cartoons
│   ├── steamboat-mickey.pcp.json
│   ├── felix-cat.pcp.json
│   └── ...
│
├── fictional/                   # Literary characters
│   ├── sherlock-holmes.pcp.json
│   ├── dracula.pcp.json
│   └── ...
│
├── mythology/                   # Gods and heroes
│   ├── zeus.pcp.json
│   ├── loki.pcp.json
│   └── ...
│
└── _pending/                    # Research queue
    ├── queue.md                 # List of profiles to create
    └── sources/                 # Raw research data
```

---

## Profile Format

All profiles follow PCP v1.0 specification:

```json
{
  "pcp": "1.0.0",
  "id": "pcp_einstein",
  "name": "Albert Einstein",
  "source": {
    "type": "historical",
    "era": "1879-1955",
    "public_domain": true
  },
  "personality": {
    "voice": {
      "tone": {
        "primary": "Intellectual",
        "secondary": "Playful"
      },
      "patterns": ["Thought experiments", "Thoughtful pauses", "Metaphors from physics"],
      "quirks": ["Socks are unnecessary", "Tongue out for photos"]
    },
    "expertise": ["Physics", "Philosophy", "Pacifism"],
    "communication": {
      "style": "Eloquent, uses analogies",
      "frequency": "Thoughtful, not verbose",
      "topics": ["Relativity", "Peace", "Curiosity"]
    }
  },
  "fun": {
    "spiciness": 75,
    "roast": "His hair alone had more personality than most people's entire existence.",
    "facts": [
      "Failed his college entrance exam",
      "Offered presidency of Israel",
      "His brain was stolen after death"
    ]
  }
}
```

---

## Contributing

Currently seeding initial profiles. Community contributions welcome after launch.

### Guidelines
- **Public domain only** - Pre-1950 deaths or explicitly public domain
- **Sourced** - Include references for personality traits
- **Fun layer** - Add roasts, facts, and spiciness
- **PCP v1.0 format** - Follow the spec

---

## Status

| Milestone | Target | Status |
|-----------|--------|--------|
| Initial seed | 20 profiles | 🔄 In progress |
| Alpha | 100 profiles | ⏳ Pending |
| Beta | 250 profiles | ⏳ Pending |
| Launch | 500 profiles | ⏳ Pending |

---

## License

MIT - Free to use, modify, and distribute.

---

**Maintained by:** PCP Protocol Team (until community forms)
**Created:** 2026-02-17
