# Idiomark Forms Brand Kit

## Element: Ff
## Purpose: Forms, Sign-up, Documents

---

## Quick Reference

| Item | Value |
|:-----|:------|
| **Symbol** | Ff |
| **Primary Color** | `#FFFFFF` (Pure White) |
| **Secondary Color** | `#000000` (Pure Black) |
| **Background** | `#080808` (Near Black) |
| **Function** | Forms, sign-up flows, document processing |

---

## Logo Files

### Primary Logos
- `logos/logo-primary.svg` - Main logo on dark background
- `logos/logo-monochrome-light.svg` - For light backgrounds

### Wordmarks
- `logos/wordmark-horizontal.svg` - Horizontal layout with text

---

## Color Specifications

### Primary Palette (Strict B&W)

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Pure White** | `#FFFFFF` | `255, 255, 255` | Primary accents, text, logos |
| **Pure Black** | `#000000` | `0, 0, 0` | Primary background alternative |
| **Near Black** | `#080808` | `8, 8, 8` | Main background |
| **Off White** | `#F5F5F5` | `245, 245, 245` | Subtle highlights |

### Secondary Palette (Grayscale)

| Name | Hex | Usage |
|:-----|:----|:------|
| **Gray 100** | `#E5E5E5` | Light borders |
| **Gray 300** | `#D4D4D4` | Secondary text |
| **Gray 500** | `#737373` | Muted elements |
| **Gray 700** | `#404040` | Dark accents |
| **Gray 900** | `#171717` | Card backgrounds |

### CSS Variables

```css
:root {
  /* Primary - B&W */
  --forms-primary: #FFFFFF;
  --forms-primary-inverted: #000000;
  --forms-bg: #080808;
  --forms-bg-subtle: #0C0C0C;

  /* Grayscale */
  --forms-gray-100: #E5E5E5;
  --forms-gray-300: #D4D4D4;
  --forms-gray-500: #737373;
  --forms-gray-700: #404040;
  --forms-gray-900: #171717;

  /* Text */
  --forms-text: #FFFFFF;
  --forms-text-muted: #A3A3A3;
}
```

### Tailwind Config

```js
colors: {
  forms: {
    primary: '#FFFFFF',
    inverted: '#000000',
    bg: '#080808',
    100: '#E5E5E5',
    300: '#D4D4D4',
    500: '#737373',
    700: '#404040',
    900: '#171717',
  }
}
```

---

## Usage Guidelines

### Do:
- Use for forms, sign-up flows, document processing
- Keep strictly black and white for maximum contrast
- Use clean, minimal design language
- Emphasize clarity and readability

### Don't:
- Add color accents (stays pure B&W)
- Use for experimental features
- Overcomplicate the design

---

## Related Brands
- **Parent**: Idiomark Protocol (`#C9A86C` gold)
- **Developer**: Idiomarkd (`#5B8DBE` blue)
