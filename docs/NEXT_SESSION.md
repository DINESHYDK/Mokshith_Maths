# Next Session Queue (`docs/NEXT_SESSION.md`)

Saved verbatim from the session wrap-up on **2026-12-21** so we pick right back up cleanly.

## Onboarding Tweaks to Implement Next

1. **Class Selector (Step 2) → Gamified Dial**
   - Replace the static `3–7` class row with a tactile **dial / rotary picker** (or chunky drum/wheel dial) so picking his class feels playful and game-like on mobile thumbs.
2. **Daily Time Goal (Step 3) → Gamified Dial**
   - Same tactile **dial** for daily play time (`2 min` / `5 min` / `10 min`, potentially extensible to `1–15 min`), updating the live question target (`10Q` / `20Q` / `30Q`) smoothly as he turns it.
3. **Superpower Missions (Step 4) → Border Lighting + Icons + Multi-Select Copy**
   - Add a **border lighting effect** on selected superpower cards (ideas to evaluate before coding: smooth rotating conic-gradient edge glow in `#B8F26A` / `#D8B4FE` / `#7DD3FC`, or soft pulsing neon aura matching `FX-10` in `docs/EFFECTS.md`).
   - Replace irrelevant icons (`X` on `Beat Tables`, `Zap` / `Shield` / `Sparkles` check) with **genuinely fitting icons or custom SVGs** — or remove icons entirely for cleaner cards.
   - Explicitly add helper copy telling Mokshith: **"Pick as many as you want!"** (multi-select).

## Also Still Uncommitted in Working Tree
- Twilight Arcade Stickers redesign (`design.md` v2 across `src/`, `index.html`, `public/`)
- `docs/ARCHITECTURE.html`, `docs/EFFECTS.md`, `docs/EFFECTS_CATALOG.html` (aligned to soft coral-rose `#FDA4AF`)
- Welcome Start Page + 6-Step Onboarding (`OnboardingFlow.jsx`)
- World 1: Spark Island Level Map (`src/engine/levels.js`, `LevelMapDashboard.jsx`)
- Placement `Math.max` Brain Score fix & `getSolvedToday()` local-date fix
- `21/21` Vitest tests passing & `npm run build` green
