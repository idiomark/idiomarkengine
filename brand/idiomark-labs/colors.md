# Idiomark Labs - Brand Colors

## Element: Lx (Experimental)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Catalyst Purple** | `#8B6BB5` | `139, 107, 181` | Primary accents, logos, CTAs |
| **Void Black** | `#110C14` | `17, 12, 20` | Main background |
| **Iris Tint** | `#A68BC8` | `166, 139, 200` | Hover states, highlights |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Amethyst Deep** | `#5A4A6E` | `90, 74, 110` | Borders, secondary elements |
| **Lavender Light** | `#F0EAF5` | `240, 234, 245` | Light backgrounds |
| **Innovation Gold** | `#C9A86C` | `201, 168, 108` | Links to main Idiomark brand |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#7FBF9A` | Experiment passed |
| **Warning** | `#D4A574` | Beta features |
| **Error** | `#B87A7A` | Experiment failed |
| **Info** | `#7AA5D4` | Research notes |

### CSS Variables

```css
:root {
  /* Primary */
  --labs-primary: #8B6BB5;
  --labs-primary-hover: #A68BC8;
  --labs-bg: #110C14;
  --labs-bg-subtle: #1A1520;

  /* Secondary */
  --labs-border: #5A4A6E;
  --labs-light-bg: #F0EAF5;
  --labs-accent: #C9A86C;

  /* Text */
  --labs-text: #E8E4DC;
  --labs-text-muted: #A098A8;

  /* Semantic */
  --labs-success: #7FBF9A;
  --labs-warning: #D4A574;
  --labs-error: #B87A7A;
  --labs-info: #7AA5D4;
}
```

### Tailwind Config

```js
colors: {
  labs: {
    primary: '#8B6BB5',
    hover: '#A68BC8',
    bg: '#110C14',
    border: '#5A4A6E',
    light: '#F0EAF5',
  }
}
```
