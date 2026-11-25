# PEPs - Brand Colors

## Element: Ep (Developer Proposals)

### Primary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Silver** | `#B8BFC6` | `184, 191, 198` | Primary accents, logos, CTAs |
| **Slate Black** | `#12151A` | `18, 21, 26` | Main background |
| **Platinum** | `#E5E7EB` | `229, 231, 235` | Light text, highlights |

### Secondary Palette

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Steel Dark** | `#6B7280` | `107, 114, 128` | Secondary text, borders |
| **Graphite** | `#374151` | `55, 65, 81` | Dark borders, cards |
| **Code Gold** | `#C9A86C` | `201, 168, 108` | Links to main Idiomark brand |

### Developer Colors (Git-inspired)

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#238636` | Merged, approved |
| **Warning** | `#D29922` | Draft, needs review |
| **Error** | `#DA3633` | Rejected, conflicts |
| **Info** | `#58A6FF` | Open for discussion |

### CSS Variables

```css
:root {
  /* Primary */
  --peps-primary: #B8BFC6;
  --peps-primary-hover: #E5E7EB;
  --peps-bg: #12151A;
  --peps-bg-subtle: #1A1D24;

  /* Secondary */
  --peps-border: #374151;
  --peps-text-muted: #6B7280;
  --peps-accent: #C9A86C;

  /* Text */
  --peps-text: #F3F4F6;
  --peps-text-muted: #9CA3AF;

  /* Developer */
  --peps-success: #238636;
  --peps-warning: #D29922;
  --peps-error: #DA3633;
  --peps-info: #58A6FF;
}
```

### Tailwind Config

```js
colors: {
  peps: {
    primary: '#B8BFC6',
    hover: '#E5E7EB',
    bg: '#12151A',
    border: '#374151',
    muted: '#6B7280',
    success: '#238636',
    warning: '#D29922',
    error: '#DA3633',
  }
}
```

### Typography

| Font | Role |
|:-----|:-----|
| **JetBrains Mono** | Everything - monospace for dev aesthetic |

---

## Brand Personality

**Keywords**: Proposals, PRs, Documentation, Code Review, Git

**Aesthetic**: Clean documentation meets GitHub PR UI
