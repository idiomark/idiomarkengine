# Idiomark Fun - Brand Colors

## Element: Fu (Internet Chaos)
## Atomic Number: 12

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Neon Magenta** | `#FF00FF` | `255, 0, 255` | Primary accents, logos, CTAs |
| **Chaos Void** | `#12121C` | `18, 18, 28` | Main background |
| **Void Surface** | `#161620` | `22, 22, 32` | Cards, elevated surfaces |

### Neon Accent Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Neon Cyan** | `#00FFFF` | `0, 255, 255` | Secondary highlights |
| **Neon Lime** | `#00FF88` | `0, 255, 136` | Success, positive |
| **Neon Orange** | `#FF6B00` | `255, 107, 0` | Warning, energy |
| **Neon Pink** | `#FF0080` | `255, 0, 128` | Accent variations |

### Text Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Text Bright** | `#FFFFFF` | Headlines |
| **Text Normal** | `#E0E0E8` | Body text |
| **Text Muted** | `#8888AA` | Secondary text |
| **Text Ghost** | `#555566` | Tertiary, hints |

### Gradients

```css
--gradient-chaos: linear-gradient(135deg, #FF00FF, #00FFFF, #00FF88);
--gradient-fire: linear-gradient(135deg, #FF6B00, #FF0080, #FF00FF);
--gradient-mint: linear-gradient(135deg, #00FFFF, #00FF88);
```

### Glows

```css
--glow-magenta: 0 0 20px #FF00FF, 0 0 40px rgba(255, 0, 255, 0.4);
--glow-cyan: 0 0 20px #00FFFF, 0 0 40px rgba(0, 255, 255, 0.4);
--glow-lime: 0 0 20px #00FF88, 0 0 40px rgba(0, 255, 136, 0.4);
```

### CSS Variables

```css
:root {
  /* Void */
  --void: #08080C;
  --void-light: #0F0F15;
  --void-surface: #161620;

  /* Neon Chaos */
  --neon-magenta: #FF00FF;
  --neon-cyan: #00FFFF;
  --neon-lime: #00FF88;
  --neon-orange: #FF6B00;
  --neon-pink: #FF0080;

  /* Text */
  --text-bright: #FFFFFF;
  --text-normal: #E0E0E8;
  --text-muted: #8888AA;
  --text-ghost: #555566;

  /* Fonts */
  --font-display: 'Permanent Marker', cursive;
  --font-heading: 'Syne', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

### Tailwind Config

```js
colors: {
  void: {
    DEFAULT: '#08080C',
    light: '#0F0F15',
    surface: '#161620',
  },
  neon: {
    magenta: '#FF00FF',
    cyan: '#00FFFF',
    lime: '#00FF88',
    orange: '#FF6B00',
    pink: '#FF0080',
  }
}
```

### Typography

| Font | Role | Example |
|:-----|:-----|:--------|
| **Permanent Marker** | Display, chaotic headlines | Personality Blocks |
| **Syne** | Headings, UI text | IDIOMARK FUN |
| **JetBrains Mono** | Code, metadata | @username |

---

## Brand Personality

**Keywords**: Playful, Chaotic, Internet Culture, Vibes, Hook

**Aesthetic**: Less refined, more personality. The gateway to the protocol.
