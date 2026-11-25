# Idiomark Store Brand Kit

## Element: S
## Purpose: Marketplace, Store, Commerce

---

## Quick Reference

| Item | Value |
|:-----|:------|
| **Symbol** | S |
| **Primary Color** | `#FF6B6B` (Coral) |
| **Background** | `#140A0A` (Warm Black) |
| **Function** | Marketplace, digital goods, commerce |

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
| **Coral** | `#FF6B6B` | `255, 107, 107` | Primary accents, logos, CTAs |
| **Warm Black** | `#140A0A` | `20, 10, 10` | Main background |
| **Coral Light** | `#FF8A8A` | `255, 138, 138` | Hover states |
| **Coral Dark** | `#E85555` | `232, 85, 85` | Active states |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Rose** | `#FFB4B4` | `255, 180, 180` | Highlights |
| **Deep Red** | `#8B3A3A` | `139, 58, 58` | Borders |
| **Cream** | `#FFF5F5` | `255, 245, 245` | Light backgrounds |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#7FBF9A` | Purchase complete |
| **Warning** | `#FFB347` | Limited stock |
| **Error** | `#FF4444` | Transaction failed |
| **Info** | `#FF8A8A` | Product info |

### CSS Variables

```css
:root {
  /* Primary */
  --store-primary: #FF6B6B;
  --store-primary-hover: #FF8A8A;
  --store-primary-active: #E85555;
  --store-bg: #140A0A;
  --store-bg-subtle: #1A0F0F;

  /* Secondary */
  --store-border: #8B3A3A;
  --store-light-bg: #FFF5F5;
  --store-highlight: #FFB4B4;

  /* Text */
  --store-text: #FFE8E8;
  --store-text-muted: #D4A0A0;

  /* Semantic */
  --store-success: #7FBF9A;
  --store-warning: #FFB347;
  --store-error: #FF4444;
}
```

### Tailwind Config

```js
colors: {
  store: {
    primary: '#FF6B6B',
    hover: '#FF8A8A',
    active: '#E85555',
    bg: '#140A0A',
    border: '#8B3A3A',
    light: '#FFF5F5',
  }
}
```

---

## Usage Guidelines

### Do:
- Use for marketplace, store, commerce features
- Emphasize warm, inviting aesthetic
- Use coral for CTAs and important actions

### Don't:
- Use for experimental features
- Confuse with voting (orange) or gaming (cyan)

---

## Related Brands
- **Parent**: Idiomark Protocol (`#C9A86C` gold)
- **Fun**: Idiomark Fun (`#FF00FF` magenta)
