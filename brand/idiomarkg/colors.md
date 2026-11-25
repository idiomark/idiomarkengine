# Idiomarkg - Brand Colors

## Element: Gg (Gaming)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Gaming Purple** | `#8B5CF6` | `139, 92, 246` | Primary accents, logos, CTAs |
| **Neon Cyan** | `#00E5FF` | `0, 229, 255` | Secondary accents |
| **Gaming Dark** | `#0F0A14` | `15, 10, 20` | Main background |
| **Void Surface** | `#16101F` | `22, 16, 31` | Cards, panels |

### Neon Accent Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Gaming Purple** | `#8B5CF6` | `139, 92, 246` | Primary neon |
| **Neon Cyan** | `#00E5FF` | `0, 229, 255` | Secondary neon |
| **Neon Magenta** | `#FF00FF` | `255, 0, 255` | Tertiary neon |
| **Neon Red** | `#FF4444` | `255, 68, 68` | Warning/fighter |
| **Gold** | `#FFD700` | `255, 215, 0` | Achievement/social |

### Play Style Archetype Colors

| Archetype | Hex | RGB | Usage |
|:----------|:----|:----|:------|
| **Builder** | `#8B5CF6` | `139, 92, 246` | Construction games |
| **Fighter** | `#FF4444` | `255, 68, 68` | Competitive games |
| **Explorer** | `#00E5FF` | `0, 229, 255` | Open world games |
| **Social** | `#FFD700` | `255, 215, 0` | Multiplayer games |
| **Creator** | `#FF00FF` | `255, 0, 255` | Modding/content |

### Text Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Text Primary** | `#F0E6FF` | Main text |
| **Text Muted** | `#A78BFA` | Secondary text |
| **Text Ghost** | `#6D5AAD` | Tertiary text |

### CSS Variables

```css
:root {
  /* Primary */
  --pcpg-primary: #8B5CF6;
  --pcpg-secondary: #00E5FF;
  --pcpg-bg: #0F0A14;
  --pcpg-surface: #16101F;

  /* Neons */
  --pcpg-purple: #8B5CF6;
  --pcpg-cyan: #00E5FF;
  --pcpg-magenta: #FF00FF;
  --pcpg-red: #FF4444;
  --pcpg-gold: #FFD700;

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
    red: '#FF4444',
    gold: '#FFD700',
  }
}
```
