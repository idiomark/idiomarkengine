# PEP Favicons

Periodic Elements of Protocol favicon collection. Each favicon is a 32x32 SVG representing a single element from the PEP system.

## Element Index

| # | Symbol | Name | File | Color | Ready |
|---|--------|------|------|-------|-------|
| 1 | P | Protocol | `favicon-01-P.svg` | #C9A86C (Gold) | ✅ |
| 2 | H | Human | `favicon-02-H.svg` | #3B82F6 (Blue) | ❌ |
| 3 | Fn | Fund | `favicon-03-Fn.svg` | #4A9B7F (Green) | ❌ |
| 5 | D | Idiomarkd | `favicon-05-D.svg` | #5B8DBE (Steel Blue) | ❌ |
| 7 | M | MCL | `favicon-07-M.svg` | #B8BFC6 (Silver) | ❌ |
| 8 | Gm | Gaming | `favicon-08-Gm.svg` | #00D4FF (Cyan) | ❌ |
| 9 | V | Idiomarkv | `favicon-09-V.svg` | #FF8C00 (Orange) | ❌ |
| 10 | Ff | Idiomarkf | `favicon-10-Ff.svg` | #7B8794 (Gray) | ❌ |
| 11 | L | Life | `favicon-11-L.svg` | #4A4A4A (Dark Gray) | ❌ |
| 12 | Fu | Fun | `favicon-12-Fu.svg` | #FF00FF (Magenta) | ✅ |

## Master Favicon

- `favicon-master.svg` - The main Idiomark Protocol favicon (P element)

## Usage

### Web (HTML)
```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
```

### Convert to ICO/PNG
For broader browser support, convert SVGs using:
- [SVGOMG](https://jakearchibald.github.io/svgomg/) - Optimize SVGs
- [CloudConvert](https://cloudconvert.com/svg-to-ico) - SVG to ICO
- [RealFaviconGenerator](https://realfavicongenerator.net/) - Full favicon kit

### Recommended Sizes
- `favicon.ico` (16x16, 32x32)
- `favicon-16x16.png`
- `favicon-32x32.png`
- `apple-touch-icon.png` (180x180)
- `android-chrome-192x192.png`
- `android-chrome-512x512.png`

## Design System

Each favicon follows the PEP design language:
- **Element square**: 32x32 with 1px padding
- **Border**: 2px stroke in element color
- **Corner marks**: Unique per element type
- **Atomic number**: Top-left, monospace, 70% opacity
- **Symbol**: Centered, element-specific font

### Corner Mark Styles
- **P (Protocol)**: Top-left + top-right corners
- **Fu (Fun)**: Top-left + bottom-right (diagonal)
- **M (MCL)**: Chip pins on left/right edges
- **Gm (Gaming)**: Diamond shapes top/bottom
- **V (Idiomarkv)**: All four corners
- **Ff (Idiomarkf)**: Document tab top-right
- **L (Life)**: All four corners (dimmed)
