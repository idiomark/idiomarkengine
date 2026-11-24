# Idiomark Web Dashboard - Visual Summary

## Page Descriptions

### 1. Landing Page (`/`)
**Visual Layout:**
- **Hero Section**: Centered content with gradient text "Your Digital Voice, Captured in Code"
- **Platform Cards**: Three large clickable cards (Twitter, GitHub, Reddit) with icons and descriptions
- **Demo Button**: "Try Demo Profile" with sparkle icon
- **Generator Card**: Single panel showing selected platforms, sample size dropdown, filename input
- **Features Grid**: Three cards highlighting "Fast Extraction", "Privacy First", "Open Standard"
- **Code Preview**: Dark code block showing sample Idiomark JSON structure

**Color Scheme:**
- Background: Slate gradient (slate-950 to slate-900)
- Accents: Cyan (#22d3ee) to Blue gradient
- Cards: Semi-transparent slate with backdrop blur

### 2. Extract Page (`/extract`)
**Visual Layout - Multi-Step Wizard:**

**Step Indicator:**
- Three circular steps connected by lines
- Active step: Cyan with checkmark
- Inactive steps: Slate gray

**Step 1 - Platform Selection:**
- Three large platform cards
- Selected state: Cyan border and background tint
- Icons: Twitter (sky), GitHub (slate), Reddit (orange)
- "Continue" button (disabled until selection made)

**Step 2 - Handle Input:**
- Card with input fields for each selected platform
- Platform icon next to each label
- Placeholder usernames shown
- "Continue" button (disabled until all fields filled)
- "Back" button to return

**Step 3 - Configuration:**
- Two-column grid:
  - Sample Size: 4 options (100, 500, 1000, 2500 posts)
  - Time Period: 4 options (30 days, 90 days, 6 months, 1 year)
- Filename input field
- Summary card showing all selections
- "Extract Personality" button with sparkle icon

**Processing State:**
- Large spinning loader (cyan)
- Progress bar with stages: Fetching → Analyzing → Generating
- Stage cards light up as progress advances

### 3. Results Page (`/results/[id]`)
**Visual Layout:**

**Success Header:**
- Green checkmark circle icon
- "Profile Generated Successfully" heading
- Action buttons: Download (primary), Copy to Clipboard, Share Link

**Voice Profile Card:**
- Large primary tone badge with confidence percentage
- Five progress bars: Formality, Humor, Sarcasm, Enthusiasm, Directness
- MessageCircle icon in header

**Emoji Usage Card:**
- Frequency badge (color-coded: high=green, medium=yellow, low=gray)
- Grid of top emojis (large emoji characters in rounded squares)
- Punctuation patterns: Exclamation and Question percentages

**Writing Patterns Card:**
- Three stat cards: Sentence Length, Paragraph Length, Ellipsis Usage
- Optional: All Caps Usage, Random Caps detected

**Expertise Domains Card:**
- Vertical stack of horizontal bars
- Domain names with confidence percentages
- Color-coded bars (green ≥80%, yellow ≥60%, red <60%)

**Values & Beliefs Card:**
- Compact row items with sentiment badges
- Positive: green background, negative: red background
- Confidence percentage shown

**Metadata Footer:**
- Small text showing ID, Sample Size, Sources, Idiomark Version

### 4. Validate Page (`/validate`)
**Visual Layout:**

**Upload State:**
- Large dashed border drop zone
- FileUp icon centered
- "Drop your .idiomark file here" text
- Badge showing supported formats
- Hover state: Cyan border with subtle background

**Validating State:**
- Large spinning loader
- "Validating your file..." text
- Subtext about checking against Idiomark v1.0.0

**Success State:**
- Green banner with checkmark
- File information card (name, size, type, version)
- Profile preview card (entity name, sources, sample size)
- Optional warnings card (amber)
- "Validate Another File" and "Create New Profile" buttons

**Error State:**
- Red banner with X icon
- Errors card with red borders
- Warnings card (if any)
- "Try Another File" and "Download Example" buttons

## Component Visual Descriptions

### Navigation Component
- Horizontal nav bar with three links: Home, Extract, Validate
- Icons + labels
- Active state: Cyan background with cyan text
- Hover state: Slate background with white text

### Idiomark Card (Compact Summary)
- Title with entity name and version badge
- Description with sample size and sources
- Four sections with icon headers:
  - Voice: Primary tone badge, mini progress bars
  - Emoji: Frequency badge, 5 emoji preview
  - Domains: 4 confidence badges
  - Values: 4 sentiment-colored badges
  - Patterns: 3 stat cards

### Voice Radar Chart
- Circular pentagon grid (5 levels)
- Colored data polygon (cyan with transparency)
- Data points as filled circles
- Labels positioned around the perimeter
- Legend for metrics

### Domain Bar Chart
- Vertical stack of horizontal bars
- Gray background track
- Color-coded fill (green/yellow/red)
- Percentage labels on right
- Domain names on left

### Values Word Cloud
- Tags of varying sizes (based on confidence)
- Color-coded by sentiment
- Hover effects with background transition
- Compact tag shape with rounded corners

### Knowledge Graph
- Canvas-based network visualization
- Nodes colored by type:
  - Terms: Cyan
  - People: Yellow
  - Projects: Purple
  - Organizations: Red
  - Topics: Green
- Lines connecting related nodes
- Hover tooltip showing node details
- Legend below graph

### Idiomark Preview (JSON Tree)
- Monospace font, dark background
- Collapsible tree structure
- Color-coded values (green=string, cyan=number, etc.)
- Chevron icons for expand/collapse
- Max height with scroll

## Responsive Behavior

### Desktop (≥1024px)
- Multi-column layouts (2-3 columns)
- Side-by-side cards
- Full navigation visible

### Tablet (768px-1023px)
- 2-column grids
- Scaled charts
- Maintained navigation

### Mobile (<768px)
- Single column stacks
- Full-width cards
- Navigation hidden (becomes hamburger)
- Touch-optimized buttons (min 44px)

## Accessibility Features

- ARIA labels on interactive elements
- Keyboard navigation support
- Focus visible states
- Color contrast ratios (WCAG AA)
- Screen reader friendly text alternatives
- Semantic HTML structure
