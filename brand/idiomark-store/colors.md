# Idiomark Store - Brand Colors

## Element: S (Store/Commerce)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Coral** | `#FF6B6B` | `255, 107, 107` | Primary accents, logos, CTAs |
| **Warm Black** | `#140A0A` | `20, 10, 10` | Main background |
| **Coral Light** | `#FF8A8A` | `255, 138, 138` | Hover states, highlights |
| **Coral Dark** | `#E85555` | `232, 85, 85` | Active states |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Rose** | `#FFB4B4` | `255, 180, 180` | Soft highlights |
| **Deep Red** | `#8B3A3A` | `139, 58, 58` | Borders, dividers |
| **Warm Gray** | `#3D2A2A` | `61, 42, 42` | Secondary backgrounds |
| **Cream** | `#FFF5F5` | `255, 245, 245` | Light mode backgrounds |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#7FBF9A` | Purchase successful |
| **Warning** | `#FFB347` | Limited availability |
| **Error** | `#FF4444` | Transaction failed |
| **Info** | `#FF8A8A` | Product information |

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
  --store-warm-gray: #3D2A2A;
  --store-light-bg: #FFF5F5;
  --store-highlight: #FFB4B4;

  /* Text */
  --store-text: #FFE8E8;
  --store-text-muted: #D4A0A0;

  /* Semantic */
  --store-success: #7FBF9A;
  --store-warning: #FFB347;
  --store-error: #FF4444;
  --store-info: #FF8A8A;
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
    gray: '#3D2A2A',
  }
}
```
