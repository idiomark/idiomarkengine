# Idiomarkd - Brand Colors

## Element: D (Developer API / Terminal)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Terminal Green** | `#00FF41` | `0, 255, 65` | Primary accents, logos, CTAs |
| **Terminal Black** | `#0D1117` | `13, 17, 23` | Main background |
| **Matrix Light** | `#33FF66` | `51, 255, 102` | Hover states, highlights |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Hack Dark** | `#0A0F12` | `10, 15, 18` | Card backgrounds |
| **Code Gray** | `#8B949E` | `139, 148, 158` | Secondary text |
| **Data Gold** | `#C9A86C` | `201, 168, 108` | Links to main Idiomark brand |

### Terminal ANSI Colors (for code blocks)

| Name | Hex | Usage |
|:-----|:----|:------|
| **Red** | `#FF7B72` | Errors, warnings |
| **Yellow** | `#D29922` | Warnings, highlights |
| **Blue** | `#58A6FF` | Links, keywords |
| **Magenta** | `#BC8CFF` | Strings, constants |
| **Cyan** | `#39C5CF` | Functions, classes |
| **White** | `#F0F6FC` | Default text |

### Semantic Colors

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#3FB950` | API success, valid |
| **Warning** | `#D29922` | Rate limit, deprecated |
| **Error** | `#F85149` | API error, failure |
| **Info** | `#58A6FF` | Processing, loading |

### CSS Variables

```css
:root {
  /* Primary */
  --pcpd-primary: #00FF41;
  --pcpd-primary-hover: #33FF66;
  --pcpd-bg: #0D1117;
  --pcpd-bg-subtle: #161B22;

  /* Secondary */
  --pcpd-border: #30363D;
  --pcpd-surface: #0D1117;
  --pcpd-accent: #C9A86C;

  /* Text */
  --pcpd-text: #F0F6FC;
  --pcpd-text-muted: #8B949E;

  /* Terminal */
  --pcpd-glow: 0 0 10px #00FF41, 0 0 20px rgba(0, 255, 65, 0.3);

  /* Semantic */
  --pcpd-success: #3FB950;
  --pcpd-warning: #D29922;
  --pcpd-error: #F85149;
  --pcpd-info: #58A6FF;
}
```

### Tailwind Config

```js
colors: {
  pcpd: {
    primary: '#00FF41',
    hover: '#33FF66',
    bg: '#0D1117',
    border: '#30363D',
    surface: '#161B22',
    text: '#F0F6FC',
    muted: '#8B949E',
  }
}
```
