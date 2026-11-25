# MCL - Brand Colors

## Element: M (Machine Learning)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Silicon Silver** | `#B8BFC6` | `184, 191, 198` | Primary accents, logos, CTAs |
| **Chip Black** | `#1A1D21` | `26, 29, 33` | Main background |
| **Aluminum** | `#8B9298` | `139, 146, 152` | Secondary accents, pins |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Steel Gray** | `#5F6368` | `95, 99, 104` | Borders, traces |
| **Chrome Light** | `#E8EAED` | `232, 234, 237` | Light backgrounds |
| **Circuit Gold** | `#C9A86C` | `201, 168, 108` | Links to main Idiomark brand |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Active** | `#8AB4F8` | Processing, running |
| **Idle** | `#81C995` | Ready, standby |
| **Error** | `#F28B82` | Failed, overheating |
| **Warning** | `#FDD663` | High load, thermal |

### CSS Variables

```css
:root {
  /* Primary */
  --mcl-primary: #B8BFC6;
  --mcl-primary-hover: #D3D7DC;
  --mcl-bg: #1A1D21;
  --mcl-bg-subtle: #2D3035;

  /* Secondary */
  --mcl-secondary: #8B9298;
  --mcl-border: #5F6368;
  --mcl-light-bg: #E8EAED;
  --mcl-accent: #C9A86C;

  /* Text */
  --mcl-text: #E8EAED;
  --mcl-text-muted: #9AA0A6;

  /* Semantic */
  --mcl-active: #8AB4F8;
  --mcl-idle: #81C995;
  --mcl-error: #F28B82;
  --mcl-warning: #FDD663;
}
```

### Tailwind Config

```js
colors: {
  mcl: {
    primary: '#B8BFC6',
    secondary: '#8B9298',
    bg: '#1A1D21',
    border: '#5F6368',
    light: '#E8EAED',
    active: '#8AB4F8',
    idle: '#81C995',
    error: '#F28B82',
    warning: '#FDD663',
  }
}
```

---

## Brand Personality

**Keywords**: Silicon, Chips, Circuits, Machine Learning, Neural, Hardware

**Aesthetic**: Integrated circuit meets neural network
