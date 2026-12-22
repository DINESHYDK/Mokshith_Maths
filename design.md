# Design System Specification (design.md)

**Project**: Kid-Friendly Matiks-Inspired Brain & Math Platform  
**Aesthetic**: Twilight Arcade Stickers / High-Contrast Bento / Tactile Play  
**Target Audience**: Kids & Young Learners (Ages 7–14) & Cheering Coaches/Parents

## 1. Core Design Philosophy

- **Cozy Twilight Arcade Energy**: Instead of harsh `#000000` backgrounds and eye-strain halation, use a deep twilight-slate canvas (`#161926`) with soft ambient glows so neon/pastel stickers pop comfortably during longer sessions.
- **Friendly & Tactile (Soft Neo-Brutalist)**: Keep the fun, chunky "toy button" feel—rounded corners, crisp translucent borders, and grounded offset shadows (`0px 4px–5px` depth)—without aggressive all-caps test vibes.
- **Bento-Box Modularity**: Group stats, nemesis facts, and game modes into scannable cards with consistent `max-width: 1120px` centering and clean `14px–20px` gutters.
- **Anxiety-Free Progress**: Frame tricky facts ("Nemesis Facts"), streaks, and moods as game mechanics rather than school grades.

## 2. Color Palette & CSS Tokens

```css
:root {
  /* Base Canvas & Surfaces (Cozy Twilight Slate) */
  --bg-canvas: #161926;          /* Primary twilight background */
  --surface-card: #202538;       /* Elevated section/bento container */
  --surface-tile: #2A3047;       /* Inner row/card surface */
  --surface-tile-hover: #343C59; /* Hover surface */
  --border-subtle: rgba(255, 255, 255, 0.14);
  --border-sticker: rgba(255, 255, 255, 0.25);

  /* Sticker / KPI Accents */
  --accent-lime: #B8F26A;        /* Brain Score / primary CTA */
  --accent-lime-ink: #182606;
  --accent-sky: #7DD3FC;         /* Sessions / info highlights */
  --accent-sky-ink: #082336;
  --accent-lavender: #D8B4FE;    /* Streak / Coach View / tiers */
  --accent-lavender-ink: #271042;
  --accent-peach: #FDBA74;       /* Freeze Shield / bonus cards */
  --accent-peach-ink: #381904;

  /* Kid-Friendly Semantic Feedback */
  --feedback-success: #6EE7B7;   /* Fast pills, positive deltas, streaks */
  --feedback-warning: #FDE047;   /* Rank badges (#1, #2, #3), combos */
  --feedback-error: #FDA4AF;     /* Soft coral-rose for misses (never harsh red) */
  --feedback-info: #7DD3FC;      /* Tips & hints */

  /* Typography Colors */
  --text-primary: #F8F9FF;
  --text-secondary: #CFD6EB;
  --text-muted: #9AA4C4;

  /* Shadows */
  --shadow-sticker: 0 5px 0 rgba(0, 0, 0, 0.35);
  --shadow-btn: 0 3px 0 rgba(0, 0, 0, 0.35);
  --shadow-pressed: 0 1px 0 rgba(0, 0, 0, 0.35);
}
```

### Color & Contrast Rules

- **Ground vs. Cards**: Layer `#161926` (canvas) → `#202538` (sections) → `#2A3047` (rows/cards) so hierarchy is obvious without heavy black outer boxes.
- **Sticker KPIs**: Use dark ink tokens (`--accent-lime-ink`, `--accent-sky-ink`, `--accent-lavender-ink`, `--accent-peach-ink`) on bright sticker cards for high legibility.
- **Muted Labels**: Keep secondary/meta copy at `#CFD6EB` or `#9AA4C4`—avoid low-luminance dark grays or dark purple text on dark surfaces.
- **Tabular Numbers**: Always apply `font-variant-numeric: tabular-nums` to scores, streaks, timers, ranks, and equation stats.

## 3. Typography System

### Font Families

- **Display / Headings / Badges / KPIs**: `'Fredoka'` (rounded, warm, bouncy) with system rounded fallbacks (`ui-rounded, system-ui, sans-serif`).
- **Body / Meta / Descriptions**: `'Nunito'` (soft, high-legibility kid/parent sans) with `tabular-nums` for mixed stats.

### Type Scale (Fluid)

| Element | Font Family | Size (Clamp / Target) | Weight | Line Height | Transform |
| --- | --- | --- | --- | --- | --- |
| Page Title | Fredoka | `clamp(2.15rem, 4.8vw, 3.35rem)` | 700 | 1.05 | Title/Sentence |
| KPI Value | Fredoka | `clamp(2rem, 3.2vw, 2.55rem)` | 700 | 1.05 | Tabular |
| Section Title | Fredoka | `clamp(1.1rem, 1.7vw, 1.32rem)` | 700 | 1.2 | Title/Caps |
| Fact / Row Title | Fredoka | `1.1rem – 1.25rem` | 600 | 1.25 | Normal |
| Button / Pill | Fredoka | `0.85rem – 0.95rem` | 600 | 1.0 | Pill/Badge |
| Subtitle / Meta | Nunito | `0.9rem – 1.12rem` | 600–800 | 1.45–1.5 | Sentence |

## 4. Layout, Width & Grid Architecture

- **Container**: Centered `max-width: 1120px` with `clamp(16px, 3vw, 28px)` horizontal padding and `clamp(18px, 3vw, 34px)` top padding.
- **KPI Row**: 4-column CSS Grid (`repeat(4, minmax(0, 1fr))`), `16px` gap, equal minimum height (`~118px`).
- **Sections**: `24px` rounded containers (`--radius-xl`), `20px` vertical spacing.
- **Bottom Split**: Asymmetric 2-column grid (`330px minmax(0, 1fr)` on desktop) for `Mood Check-Ins` + `Recent Sessions`.

### Border Radius Tokens

- **Section Containers**: `24px`
- **KPI Cards & Operation Cards**: `18px`
- **Rows & Inner Tiles**: `12px–14px`
- **Pills & Buttons**: `999px`

## 5. Component Specifications

### A. Sticker KPI Cards

- Colored fill (`lime`, `sky`, `lavender`, `peach`), `2px` translucent border, bottom offset shadow, uppercase Fredoka label, bold tabular value.

### B. Nemesis Fact Rows

- Left `#1 / #2 / #3` rounded sun badge (`#FDE047`), equation in Fredoka, miss/slow summary in Nunito, right mint status pill (`0/3 fast`).

### C. Speed & Accuracy Cards (`+`, `−`, `×`)

- Top row with operation icon badge + translucent tier pill (`Tier 6`), operation title, and a 3-column bottom stat strip (`ACC`, `AVG`, `RANK`).

### D. Mood Check-Ins & Recent Sessions

- Compact horizontal rows with clear right-aligned counts/deltas (`+369`) in `--feedback-success`.

## 6. Animations & Micro-Interactions

```css
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);
```

- **Button / Sticker Press**: Lift `translateY(-2px)` on hover; press down `translateY(2px)` with reduced shadow on active.
- **Reduced Motion**: Honor `prefers-reduced-motion: reduce` by collapsing transitions/animations.

## 7. Kid-Friendly UX & Accessibility Rules

- **Tap Targets**: `>= 48px` height for buttons/interactive rows; generous spacing on touch screens.
- **Non-Punitive Copy**: Keep check-ins encouraging ("never shown as a school test") and avoid harsh red error states.
- **Keyboard Support**: Full keyboard navigation and focus-visible rings on links/buttons.

## 8. Responsive Breakpoints

| Breakpoint | Width | Layout Adjustments |
| --- | --- | --- |
| Desktop | `> 900px` | 4-col KPI grid, 3-col operations grid, `330px + 1fr` bottom split. |
| Tablet | `541px – 900px` | 2-col KPI grid, 1-col operations & bottom split. |
| Mobile | `<= 540px` | 1-col KPI stack; nemesis & session rows stack vertically. |

## 9. World Themes

Each world sets `--w` (accent) and `--w-ink` (text on the accent). Surfaces and feedback colors stay the same in every world. Values live in `src/engine/worlds/themes.js`.

| World | Scene | `--w` | `--w-ink` |
| --- | --- | --- | --- |
| 1 Gully Lane | Morning street | `#B8F26A` | `#182606` |
| 2 Table Nets | Practice nets | `#7DD3FC` | `#082336` |
| 3 Fair Share Ground | Sunset ground | `#FB923C` | `#3A1703` |
| 4 Number Detectives | Detective night | `#C4A1FF` | `#240F45` |
| 5 Fraction Park | Picnic park | `#F9A8D4` | `#4A0E2E` |
| 6 Decimal Dash | Electric scoreboard | `#FDE047` | `#2B2100` |
| 7 Measure Market | Busy market | `#2DD4BF` | `#042F2A` |
| 8 Shape Stadium | Giant stadium | `#818CF8` | `#10134A` |
| 9 Captain's Maths | Captain's clubhouse | `#D8A07A` | `#351A08` |
| 10 Champions Cup | Floodlit final | `#FFF3C4` | `#3B2A00` |
