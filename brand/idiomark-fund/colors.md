# Idiomark Fund - Brand Colors

## Element: Fn (Financial)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Vault Green** | `#4A9B7F` | `74, 155, 127` | Primary accents, logos, CTAs |
| **Ledger Black** | `#0D1210` | `13, 18, 16` | Main background |
| **Mint Tint** | `#6BB89E` | `107, 184, 158` | Hover states, highlights |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Emerald Deep** | `#2D5A47` | `45, 90, 71` | Borders, secondary elements |
| **Jade Light** | `#E8F5E4` | `232, 245, 228` | Light backgrounds |
| **Growth Gold** | `#C9A86C` | `201, 168, 108` | Links to main Idiomark brand |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#4A9B7F` | Positive transactions, gains |
| **Warning** | `#D4915C` | Pending states |
| **Error** | `#B85C5C` | Failed transactions, losses |
| **Info** | `#5B8DBE` | Account information |

### CSS Variables

```css
:root {
  /* Primary */
  --fund-primary: #4A9B7F;
  --fund-primary-hover: #6BB89E;
  --fund-bg: #0D1210;
  --fund-bg-subtle: #141A17;

  /* Secondary */
  --fund-border: #2D5A47;
  --fund-light-bg: #E8F5E4;
  --fund-accent: #C9A86C;

  /* Text */
  --fund-text: #E8E4DC;
  --fund-text-muted: #8A9A92;

  /* Semantic */
  --fund-success: #4A9B7F;
  --fund-warning: #D4915C;
  --fund-error: #B85C5C;
  --fund-info: #5B8DBE;
}
```

### Tailwind Config

```js
colors: {
  fund: {
    primary: '#4A9B7F',
    hover: '#6BB89E',
    bg: '#0D1210',
    border: '#2D5A47',
    light: '#E8F5E4',
  }
}
```
