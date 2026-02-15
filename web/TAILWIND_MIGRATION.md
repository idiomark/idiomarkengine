# Tailwind CSS v3 vs v4 - Build Reference

## The Issue (Feb 14, 2026)

The website appeared completely unstyled (raw HTML, no CSS) after a dependency change introduced Tailwind v4 configuration while the CSS was written for Tailwind v3 syntax.

## Root Cause

When `shadcn` CLI v3.8.4 was added to the project, it automatically configured:

```json
// web/package.json (BROKEN STATE)
{
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4"
  }
}
```

But `globals.css` was using Tailwind v3 syntax:

```css
/* Tailwind v3 syntax - DOES NOT WORK with v4 */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## The Fix

Downgraded to Tailwind v3 since the CSS was already written for it:

### 1. Update `web/package.json`

```json
{
  "devDependencies": {
    "autoprefixer": "^10",
    "postcss": "^8",
    "tailwindcss": "^3.4"
  }
}
```

Removed: `"@tailwindcss/postcss": "^4"`

### 2. Update `web/postcss.config.mjs`

```javascript
/** @type {import('postcss-load-config').Config} */
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 3. Create `web/tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        primary: 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        secondary: 'var(--secondary)',
        'secondary-foreground': 'var(--secondary-foreground)',
        muted: 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        accent: 'var(--accent)',
        'accent-foreground': 'var(--accent-foreground)',
        destructive: 'var(--destructive)',
        'destructive-foreground': 'var(--destructive-foreground)',
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}
```

### 4. Reinstall dependencies

```bash
cd web
pnpm install
```

## Tailwind v4 Syntax (Alternative)

If you want to upgrade to Tailwind v4 in the future, the CSS syntax would be:

```css
/* Tailwind v4 syntax */
@import "tailwindcss";

@theme {
  --color-background: #1A1D23;
  --color-foreground: #E8E4DC;
  --color-primary: #C9A86C;
  /* etc... */
}
```

## Warning Signs

- Website shows raw HTML with no styling
- CSS classes present in elements but no styles applied
- Dev tools show Tailwind classes but computed styles are empty
- Build succeeds but page looks unstyled

## Quick Diagnosis

```bash
# Check Tailwind version
cd web && cat package.json | grep tailwindcss

# If it shows "^4" but your CSS uses @tailwind directives, you have a mismatch
```

## Files That Must Stay In Sync

1. `web/package.json` - Tailwind version
2. `web/postcss.config.mjs` - PostCSS plugins
3. `web/tailwind.config.js` - Tailwind configuration (v3 only)
4. `web/app/globals.css` - CSS syntax must match Tailwind version

## Component Library Notes

The shadcn CLI may suggest or install Tailwind v4 configuration. Always verify after running shadcn commands:

```bash
# After adding shadcn components, verify Tailwind is still v3
cat web/package.json | grep tailwindcss
# Should show: "tailwindcss": "^3.4"
```
