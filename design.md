# Design System Specification (design.md)

**Project**: Kid-Friendly Matiks-Inspired Brain & Math Platform  
**Aesthetic**: Neo-Brutalist Arcade / High-Contrast Bento / Tactile Play  
**Target Audience**: Kids & Young Learners (Ages 7–14)

## 1. Core Design Philosophy

- **High-Contrast Arcade Energy**: Deep, distraction-free dark canvases (`#000000`) make vibrant neon accents pop, helping kids focus directly on interactive elements and numbers without visual clutter.
- **Chunky & Tactile (Neo-Brutalist Lite)**: Every interactive element feels like a physical toy or arcade button—featuring crisp borders, solid bottom-edge shadows, and satisfying press-down physics.
- **Bento-Box Modularity**: Content is organized into clean, generously rounded geometric cards (`16px–24px` radius) with tight, uniform gutters so layouts feel structured, scannable, and playful.
- **Friendly Mascot Presence**: Geometric, expressive characters (like the purple block-knight in the reference) soften the dark theme, celebrate wins, and reduce "math anxiety."

## 2. Color Palette & CSS Tokens

```css
:root {
  /* Base Canvas & Surfaces */
  --bg-canvas: #000000;          /* Pure black primary background */
  --surface-tile: #2E2E2E;       /* Dark charcoal for flip-counter tiles & dark cards */
  --surface-tile-hover: #3A3A3A; /* Slightly lighter charcoal on hover */
  --surface-white: #FFFFFF;      /* Crisp white for secondary bento tiles (socials, stats) */
  --surface-dark-btn: #18181B;   /* Deep ink for primary dark buttons */

  /* Brand & Accent Colors */
  --accent-lime: #A8F550;        /* Electric Lime — primary CTA cards, counter digits, highlights */
  --accent-lime-hover: #B8FA6B;  /* Brighter lime for hover states */
  --accent-lavender: #B79CFF;    /* Pastel Lavender — footer, mascot accents, secondary badges */
  --accent-lavender-dark: #9B78FF; /* Deeper lavender for shadows/active states */

  /* Kid-Friendly Semantic Feedback Colors */
  --feedback-success: #4ADE80;   /* Correct answer / streak active */
  --feedback-warning: #FACC15;   /* Hint / timer running low / combo multiplier */
  --feedback-error: #FF5C5C;     /* Gentle coral-red for wrong answers (never harsh) */
  --feedback-info: #38BDF8;      /* Sky blue for tips and tutorial callouts */

  /* Typography Colors */
  --text-on-dark: #FFFFFF;
  --text-on-lime: #000000;
  --text-on-lavender: #000000;
  --text-muted: #A1A1AA;

  /* Borders & Shadows */
  --border-dark: #000000;
  --shadow-tactile-sm: 0px 4px 0px #000000;
  --shadow-tactile-md: 0px 6px 0px #000000;
  --shadow-tactile-pressed: 0px 1px 0px #000000;
}
```

### Color Usage Rules

- **60% Pure Black (`#000000`)**: Main page background and negative space.
- **25% Vibrant Accents (`#A8F550` Lime & `#B79CFF` Lavender)**: Hero bento cards, active game boards, and footer anchor.
- **15% High-Contrast Neutrals (`#FFFFFF` & `#2E2E2E`)**: Utility tiles, flip counters, and dark buttons.
- **Contrast Check**: Always use `#000000` text on `#A8F550` (Lime) and `#B79CFF` (Lavender) to guarantee WCAG AAA readability for young readers.

## 3. Typography System

### Font Families

- **Display / Headlines & Numbers**: `'Anton'`, `'Impact'`, or `'Bebas Neue'` (Condensed, Ultra-Bold, All-Caps). Used for hero headlines (`"LET'S SEE WHAT YOUR BRAIN CAN DO"`), flip-counter digits, and game scores.
- **UI / Buttons / Navigation**: `'Space Grotesk'` or `'Plus Jakarta Sans'` (Bold/ExtraBold, geometric, wide tracking). Used for buttons, footer links, and kid-friendly instructions.
- **Monospace (Optional for Equations)**: `'JetBrains Mono'` or `'Fredoka'` (for friendly rounded math symbols).

### Type Scale

| Element | Font Family | Size (Desktop / Mobile) | Weight | Line Height | Letter Spacing | Transform |
| --- | --- | --- | --- | --- | --- | --- |
| Counter Digits | Display | `64px / 40px` | 900 | 1.0 | `0.02em` | Uppercase |
| Hero Headline | Display | `48px / 32px` | 900 | 0.95 | `0.01em` | Uppercase |
| Card Title | Display | `28px / 22px` | 800 | 1.1 | `0.02em` | Uppercase |
| Button Label | UI | `14px / 13px` | 800 | 1.0 | `0.08em` | Uppercase |
| Footer Links | UI | `14px / 13px` | 800 | 1.4 | `0.06em` | Uppercase |
| Body / Hints | UI | `16px / 15px` | 600 | 1.5 | `0em` | Sentence |

## 4. Layout & Bento Grid Architecture

### Page Structure

- **Top Counter Stage**: Centered horizontally with generous vertical breathing room (`64px–96px` top/bottom padding) on the `#000000` canvas.
- **Central Bento Hub**: Max-width `960px` (or `1040px`), centered.
  - **Desktop Grid**: 12-column CSS Grid with `12px–16px` gap.
  - **Reference Split**: Left 4 cols (2×2 grid of square white utility/mode tiles) + Right 8 cols (Large Lime Hero CTA Card).
- **Floating Rounded Footer**: Full-width container with `12px–16px` outer margin from viewport edges, `24px` border radius, `#B79CFF` background, `40px 48px` internal padding.

### Border Radius Tokens

- **Flip-Counter Tiles**: `12px`
- **Buttons**: `10px`
- **Bento Cards (White & Lime)**: `20px`
- **Footer Container**: `24px`

## 5. Component Specifications

### A. Live Rolling Flip-Counter (Top Section)

- **Visual**: Row of 7 individual dark charcoal tiles (`#2E2E2E`), each `~68px × 92px` on desktop (`44px × 64px` on mobile), gap: `8px`.
- **Digits**: Electric Lime (`#A8F550`), centered, Display font.
- **Kid-Friendly Purpose**: Displays live total problems solved globally, player's total XP, or a countdown timer.
- **Subtle Depth**: Optional `1px solid rgba(255,255,255,0.08)` top inner highlight to give tiles a physical plastic keycap look.

### B. Tactile 3D Arcade Buttons

All primary buttons use a "push-down" neo-brutalist style:

- **Primary Dark Button (`DOWNLOAD APP` / `START GAME`)**:
  - Background: `#18181B`
  - Text: `#A8F550`
  - Border: `2px solid #000000`
  - Shadow: `0px 4px 0px #000000`
- **Secondary Outlined Button (`PLAY ON BROWSER` / `PRACTICE`)**:
  - Background: `transparent` (or `#A8F550`)
  - Text: `#000000`
  - Border: `1.5px solid #000000`
  - Shadow: `0px 4px 0px #000000`
- **Minimum Tap Target (Kids)**: Height `>= 48px`, generous horizontal padding (`24px–32px`).

### C. White Square Bento Tiles (2×2 Grid)

- **Visual**: Pure white (`#FFFFFF`), `aspect-ratio: 1 / 1`, `border-radius: 20px`.
- **Content**: Centered bold black icon (`32px–40px`).
- **Kid-Friendly Adaptation**: Can be used for Game Modes (e.g., Speed Math, Math Maze, Memory, Daily Puzzle) or Social/Community links.

### D. Mascot Character Container

- **Style**: Flat geometric vector illustration with bold shapes, expressive eyes, and playful accessories (e.g., purple square knight with a crest/spear).
- **Placement**: Anchored to the right side of the Lime Hero Card, slightly overlapping or standing near the headline to create personality without blocking text.

### E. Lavender Footer

- **Left**: Brand logo mark (bold geometric icon + MATIKS-style condensed wordmark in `#000000`).
- **Right**: Right-aligned vertical stack of links with diagonal arrow icons (`↗`), e.g.:
  - `BACK TO TOP ↗`
  - `PARENTS & SAFETY ↗`
  - `PRIVACY POLICY ↗`

## 6. Animations & Micro-Interactions

All animations should feel snappy, bouncy, and arcade-like—never sluggish.

### Standard Easing Curves

```css
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1); /* Playful spring overshoot */
--ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);    /* Crisp mechanical feel */
```

1. **Tactile Button Press**:
   - Hover: `transform: translateY(-2px); box-shadow: 0px 6px 0px #000000;` (`150ms var(--ease-snappy)`)
   - Active (Click/Tap): `transform: translateY(3px); box-shadow: 0px 1px 0px #000000;` (`60ms linear`)
2. **Flip-Counter Digit Roll**:
   - When a number increments, the old digit slides up and fades out while the new digit slides in from the bottom with a slight bounce (`300ms var(--ease-bounce)`).
   - On page load, stagger each of the 7 tiles by `50ms` for a cascading "slot-machine" entrance.
3. **Bento Tile Hover & Pop**:
   - White Square Tiles: On hover, scale up slightly (`scale(1.03)`), tilt subtly (`rotate(-1.5deg)`), and swap background to `#B79CFF` (Lavender) or `#A8F550` (Lime) with a `200ms var(--ease-bounce)` transition.
   - Icon inside tile: Pops slightly larger (`scale(1.15)`).
4. **Mascot Idle & Reaction Animations**:
   - Idle Float: Gentle vertical bobbing (`translateY(0)` to `translateY(-8px)` over `2.4s ease-in-out infinite`).
   - Hover/Click Easter Egg: Clicking the mascot triggers a quick squash-and-stretch jump (`scale(1.1, 0.9) → scale(0.95, 1.1) → scale(1, 1)`) and a cheerful speech bubble (e.g., `"READY?!"` or `"LET'S GO!"`).
   - Correct Answer: Mascot jumps with confetti burst in `#A8F550`, `#B79CFF`, and `#FFFFFF`.
   - Wrong Answer: Gentle horizontal shake (`translateX(-6px) ↔ translateX(6px)`, `300ms`)—never punishing.
5. **Footer Link Arrow Hover**:
   - On hover, the `↗` arrow translates diagonally (`transform: translate(3px, -3px);`) with `150ms var(--ease-snappy)`.
6. **Reduced Motion Accessibility**:
   Always respect user preferences:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       transition-duration: 0.01ms !important;
     }
   }
   ```

## 7. Kid-Friendly UX & Accessibility Rules

- **Zero Clutter**: Limit each screen to 1 primary action (e.g., Play) and 2–4 secondary options (Bento tiles).
- **Large Interactive Zones**: All clickable cards, number pad keys, and buttons must be at least `48px × 48px` with `8px–12px` spacing to prevent accidental taps on tablets/phones.
- **Positive Reinforcement**: Use streaks, combo counters, and encouraging micro-copy (`"AWESOME!"`, `"BRAIN BOOST!"`, `"TRY AGAIN!"`) rather than harsh red `"FAIL"` screens.
- **Optional Sound Effects (Toggleable)**: Pair visual animations with light, muted-by-default arcade pops (soft click on button press, ascending chime on correct answers).
- **Keyboard Navigation**: Support full keyboard play (number keys `0–9`, `Enter` to submit, `Backspace` to clear) for kids playing on laptops or Chromebooks.

## 8. Responsive Breakpoints

| Breakpoint | Width | Layout Adjustments |
| --- | --- | --- |
| Desktop | `>= 1024px` | Full 12-col bento grid (2×2 white tiles left, Lime Hero card right); 7-tile counter at `64px` font. |
| Tablet | `768px – 1023px` | Stack Lime Hero card on top, 4 white tiles in a single horizontal 4-column row underneath. |
| Mobile | `< 768px` | Full-width stacked layout; 7-tile counter scales down (`40px` font, `4px` gap); Hero buttons stack vertically (`100%` width); Footer centers logo and links. |
