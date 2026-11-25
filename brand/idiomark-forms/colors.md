# Idiomark Forms - Brand Colors

## Element: Ff (Forms/Documents)

### Primary Palette - Strict B&W

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Pure White** | `#FFFFFF` | `255, 255, 255` | Primary accents, logos, CTAs |
| **Pure Black** | `#000000` | `0, 0, 0` | Maximum contrast |
| **Near Black** | `#080808` | `8, 8, 8` | Main background |
| **Off White** | `#F5F5F5` | `245, 245, 245` | Subtle backgrounds |

### Grayscale Ladder

| Name | Hex | RGB | Usage |
|:-----|:----|:----|:------|
| **Gray 50** | `#FAFAFA` | `250, 250, 250` | Lightest |
| **Gray 100** | `#E5E5E5` | `229, 229, 229` | Light borders |
| **Gray 200** | `#D4D4D4` | `212, 212, 212` | Secondary text |
| **Gray 300** | `#A3A3A3` | `163, 163, 163` | Muted text |
| **Gray 400** | `#737373` | `115, 115, 115` | Disabled states |
| **Gray 500** | `#525252` | `82, 82, 82` | Borders |
| **Gray 600** | `#404040` | `64, 64, 64` | Dark accents |
| **Gray 700** | `#262626` | `38, 38, 38` | Card backgrounds |
| **Gray 800** | `#171717` | `23, 23, 23` | Deep backgrounds |
| **Gray 900** | `#0A0A0A` | `10, 10, 10` | Darkest |

### Semantic Colors (Grayscale)

| Name | Hex | Usage |
|:-----|:----|:------|
| **Success** | `#FFFFFF` | Form submitted |
| **Warning** | `#A3A3A3` | Validation warning |
| **Error** | `#737373` | Form error (understated) |
| **Info** | `#D4D4D4` | Helper text |

### CSS Variables

```css
:root {
  /* Primary */
  --forms-primary: #FFFFFF;
  --forms-bg: #080808;
  --forms-bg-subtle: #0C0C0C;

  /* Grayscale */
  --forms-gray-100: #E5E5E5;
  --forms-gray-200: #D4D4D4;
  --forms-gray-300: #A3A3A3;
  --forms-gray-400: #737373;
  --forms-gray-500: #525252;
  --forms-gray-600: #404040;
  --forms-gray-700: #262626;
  --forms-gray-800: #171717;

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
    bg: '#080808',
    100: '#E5E5E5',
    200: '#D4D4D4',
    300: '#A3A3A3',
    400: '#737373',
    500: '#525252',
    600: '#404040',
    700: '#262626',
    800: '#171717',
  }
}
```
