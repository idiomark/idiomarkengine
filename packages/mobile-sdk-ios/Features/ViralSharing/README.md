# Viral Sharing Features

Elon-approved personality sharing that makes Idiomark spread organically.

## Features Overview

| Feature | Description | Viral Factor |
|---------|-------------|---------------|
| **Personality Cards** | Beautiful shareable images | ⭐⭐⭐ |
| **QR Codes** | Instant personality load | ⭐⭐ |
| **Personality Battle** | A/B comparison game | ⭐⭐⭐⭐⭐ |
| **Social Cards** | Twitter/OG metadata | ⭐⭐⭐ |
| **Badges** | Embeddable widgets | ⭐⭐ |

---

## Personality Card Generator

Generate beautiful, shareable personality cards.

```swift
let generator = PersonalityCardGenerator.shared

// Generate a card
let image = try await generator.generateCard(
    personality: personality,
    style: .gradient
)

// Generate QR code
let qrCode = generator.generateQRCode(
    personalityId: personality.id,
    personalityName: personality.name
)

// Generate comparison
let comparison = try await generator.generateComparisonCard(
    personalityA: personalityA,
    personalityB: personalityB
)

// Generate badge
let badge = try await generator.generateBadge(
    personality: personality,
    size: .medium
)
```

### Card Styles

- `.gradient` - Blue to purple gradient
- `.dark` - Minimalist black
- `.neon` - Cyberpunk aesthetic with glow effects

---

## Personality Battle 🔥

The most viral feature - compare two personalities head-to-head.

### How It Works

```
┌─────────────────────────────────────────────────┐
│           PERSONALITY BATTLE #47             │
│    Which AI writing style do you prefer?      │
├──────────────────┬──────────────────────────────┤
│                  │                              │
│  👤 CASUAL DEV  │  TECH LEAD 👤            │
│                  │                              │
│  Friendly        │  Professional              │
│  3 Skills        │  5 Skills                  │
│                  │                              │
│      [TAP]      │      [TAP]                │
│                  │              VS              │
└──────────────────┴──────────────────────────────┘

            ↓ USER TAPS LEFT

┌─────────────────────────────────────────────────┐
│              🏆 WINNER 🏆                   │
│          CASUAL DEVELOPER                     │
│            734 votes                         │
├─────────────────────────────────────────────────┤
│         ████████████░░ 73%                  │
│         Casual Dev | Tech Lead               │
│           734     |    270                  │
├─────────────────────────────────────────────────┤
│         [Next Battle]  [Share Result]        │
└─────────────────────────────────────────────────┘
```

### Battle Modes

| Mode | Description |
|------|-------------|
| `random` | Two random personalities |
| `similar` | Compare personalities with similar tone |
| `faceOff` | Most different personalities battle |

### Viral Mechanics

1. **Low Friction** - Single tap to vote
2. **Instant Feedback** - Animation shows your vote counted
3. **Clear Winner** - Victory declaration with stats
4. **Replay Value** - "Just one more" hook
5. **Shareable Results** - Show off your vote

---

## Share Sheet Integration

Custom share sheet with X/Twitter optimization.

```swift
let shareSheet = ShareSheet(items: [generatedImage])
shareSheet.attach(
    text: "Check out my AI personality on Idiomark! 🧠",
                    url: "https://idiomark.protocol/p/\(id)",
                    hashtags: ["#AI", "#Idiomark", "#Personality"]
)
```

### X/Twitter Auto-Fill

- Pre-filled tweet text
- Personality card image attached
- Hashtags included
- Short URL for sharing

---

## QR Code Sharing

Generate scannable QR codes that instantly load personalities.

### QR Code Features

- Personality logo in center
- High contrast for scanning
- 512x512 recommended size
- Works with all camera apps

### Sharing QR Codes

```swift
let qrCode = generator.generateQRCode(
    personalityId: personality.id,
    personalityName: personality.name,
    size: 512
)

// Display in app
Image(uiImage: qrCode)

// Share for IRL use
let activity = UIActivityViewController(
    activityItems: [qrCode],
    applicationActivities: nil
)
```

### Use Cases

- **Conferences** - Print on badges
- **Meetups** - Quick personality exchange
- **Social Media** - Post in stories
- **Business Cards** - Add to existing cards

---

## Personality Badges

Small embeddable widgets for websites and apps.

### Badge Sizes

| Size | Dimensions | Use Case |
|-------|-------------|-----------|
| `.small` | 80x80 | Profile pics |
| `.medium` | 160x160 | Cards |
| `.large` | 320x320 | Hero sections |

### HTML Embed Code

```html
<a href="https://idiomark.protocol/p/casual-dev">
  <img src="https://idiomark.protocol/badge/casual-dev.png"
       alt="Casual Developer AI Personality"
       width="160" height="160">
</a>
```

---

## Social Metadata

Twitter Card / Open Graph support for rich previews.

### Required Meta Tags

```html
<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Casual Developer - AI Personality">
<meta name="twitter:description" content="Friendly, enthusiastic iOS developer with Swift expertise.">
<meta name="twitter:image" content="https://idiomark.protocol/cards/casual-dev.png">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:title" content="Casual Developer - AI Personality">
<meta property="og:description" content="Friendly, enthusiastic iOS developer with Swift expertise.">
<meta property="og:image" content="https://idiomark.protocol/cards/casual-dev.png">
<meta property="og:url" content="https://idiomark.protocol/p/casual-dev">
```

---

## Analytics & Tracking

Track viral metrics to optimize sharing.

### Events to Track

| Event | Properties | Purpose |
|-------|------------|---------|
| `card_generated` | style, personality | Most popular styles |
| `qr_scan` | personality_id | Offline engagement |
| `battle_vote` | winner, loser, mode | Balance data |
| `share` | platform, card_type | Channel effectiveness |
| `link_click` | referrer, personality | Traffic sources |

### Sample Analytics Call

```swift
Analytics.track("personality_shared", [
    "personality_id": personality.id,
    "share_type": "card",
    "platform": "twitter",
    "battle_round": battleCount
])
```

---

## Viral Loops

Built-in mechanisms that encourage re-sharing.

### Loop 1: Battle Chain

```
User votes in battle
    ↓
"Share your result" button
    ↓
Posted on X/Twitter
    ↓
Followers click link
    ↓
App Clip opens → They vote
    ↓
"Share your result" → Loop continues
```

### Loop 2: Personality Collection

```
User sees personality card
    ↓
QR code leads to personality page
    ↓
"Create your own" CTA
    ↓
User makes personality → Shares it
    ↓
Friends see → Create their own
```

### Loop 3: Comparison

```
User shares personality
    ↓
Friend: "Mine is better!"
    ↓
Compare battle generated
    ↓
Both share result
    ↓
More friends join in
```

---

## Implementation Guide

### Add to iOS App

```swift
// In ContentView
TabView {
    ViralSharingView(personality: selectedPersonality)
        .tabItem {
            Label("Share", systemImage: "square.and.arrow.up")
        }

    PersonalityBattleView()
        .tabItem {
            Label("Battle", systemImage: "figure.fencing")
        }
}
```

### Add URL Scheme Handling

```swift
.onOpenURL { url in
    switch url.host {
    case "p":
        // Personality share link
        let personalityId = url.pathComponents.last
        loadPersonality(id: personalityId!)

    case "battle":
        // Battle share link
        let battleId = url.queryParameters["id"]
        loadBattle(id: battleId!)

    case "compare":
        // Comparison link
        let ids = url.pathComponents.dropFirst()
        comparePersonalities(ids)

    default:
        break
    }
}
```

---

## Performance Targets

| Operation | Target |
|-----------|--------|
| Card generation | <500ms |
| QR generation | <100ms |
| Battle voting | <200ms |
| Share sheet | <300ms |

---

## A/B Testing

Test different variants to optimize viral coefficient.

### Test Variables

- Card styles (gradient vs dark vs neon)
- Share copy length
- Battle mode default
- QR code prominence
- CTA button text

### Success Metrics

- **Viral Coefficient (K-score)**: Each user brings K new users
- **Share Rate**: % of users who share
- **CTR on shares**: % who click shared links
- **Battle completion rate**: % who finish battles

---

## URLs & Deep Links

| URL Pattern | Action |
|-------------|---------|
| `idiomark://p/{id}` | Load personality |
| `idiomark://battle/{id}` | Start specific battle |
| `idiomark://compare/{a}/{b}` | Compare two personalities |
| `https://idiomark.protocol/p/{id}` | Web personality view |
| `https://idiomark.protocol/battle/{id}` | Web battle view |

---

## Future Enhancements

- [ ] Leaderboards for most voted personalities
- [ ] "Who matches your personality?" quiz
- [ ] Personality trading system
- [ ] Limited edition personality NFTs
- [ ] AR personality cards
- [ ] Voice sample playback
- [ ] Celebrity personality battles
- [ ] Global personality stats dashboard
