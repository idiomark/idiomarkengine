# Idiomarkg Brand Kit

## Element: Gg
## Purpose: Gaming DNA, Cross-platform gaming profiles

---

## Quick Reference

| Item | Value |
|:-----|:------|
| **Symbol** | Gg |
| **Primary Color** | `#8B5CF6` (Gaming Purple) |
| **Secondary Color** | `#00E5FF` (Neon Cyan) |
| **Background** | `#0F0A14` (Gaming Dark) |
| **Function** | Gaming profiles, play styles, skill metrics |

---

## Logo Files

### Primary Logos
- `logos/logo-primary.svg` - Main logo on dark background
- `logos/logo-monochrome-light.svg` - For light backgrounds

### Wordmarks
- `logos/wordmark-horizontal.svg` - Horizontal layout with text

---

## Color Specifications

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Gaming Purple** | `#8B5CF6` | `139, 92, 246` | Primary accents, logos, CTAs |
| **Neon Cyan** | `#00E5FF` | `0, 229, 255` | Secondary accents, highlights |
| **Gaming Dark** | `#0F0A14` | `15, 10, 20` | Main background |
| **Void Surface** | `#16101F` | `22, 16, 31` | Card backgrounds |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Neon Magenta** | `#FF00FF` | `255, 0, 255` | Fun cross-promotion |
| **Neon Red** | `#FF4444` | `255, 68, 68` | Fighter archetype |
| **Gold** | `#FFD700` | `255, 215, 0` | Social archetype |

### Archetype Colors

| Archetype | Hex | Usage |
|:----------|:----|:------|
| **Builder** | `#8B5CF6` | Construction/simulation players |
| **Fighter** | `#FF4444` | Competitive/combat players |
| **Explorer** | `#00E5FF` | Discovery/open-world players |
| **Social** | `#FFD700` | Community/multiplayer players |
| **Creator** | `#FF00FF` | Content/modding players |

### CSS Variables

```css
:root {
  /* Primary */
  --pcpg-primary: #8B5CF6;
  --pcpg-secondary: #00E5FF;
  --pcpg-bg: #0F0A14;
  --pcpg-bg-surface: #16101F;

  /* Neon accents */
  --pcpg-purple: #8B5CF6;
  --pcpg-cyan: #00E5FF;
  --pcpg-magenta: #FF00FF;

  /* Archetypes */
  --pcpg-builder: #8B5CF6;
  --pcpg-fighter: #FF4444;
  --pcpg-explorer: #00E5FF;
  --pcpg-social: #FFD700;
  --pcpg-creator: #FF00FF;

  /* Text */
  --pcpg-text: #F0E6FF;
  --pcpg-text-muted: #A78BFA;
  --pcpg-text-ghost: #6D5AAD;
}
```

### Tailwind Config

```js
colors: {
  pcpg: {
    primary: '#8B5CF6',
    secondary: '#00E5FF',
    bg: '#0F0A14',
    surface: '#16101F',
    purple: '#8B5CF6',
    cyan: '#00E5FF',
    magenta: '#FF00FF',
  }
}
```

---

## Usage Guidelines

### Do:
- Use for gaming profiles, Idiomarkg extraction UI
- Emphasize the purple gaming aesthetic (Twitch/Discord vibes)
- Use archetype colors for player classifications
- Add glow effects on hover states

### Don't:
- Use for non-gaming features
- Remove the gaming grid background
- Use muted/desaturated colors

---

## Related Brands
- **Parent**: Idiomark Protocol (`#C9A86C` gold)
- **Fun**: Idiomark Fun (`#FF00FF` magenta) - shared neon aesthetic
- **Developer**: Idiomarkd (`#00FF41` terminal green)
