# Project Status (`docs/STATUS.md`)

## Milestone 0: Project Initialization
- Initialized repository documentation: `AGENTS.md`, `PLAN.md`, `design.md`, and `docs/STATUS.md`.
- Locked v0.1 scope: mobile-first Matiks-inspired mental math platform (`+`, `-`, `×`) with custom thumb-zone numpad, adaptive engine, and Neo-Brutalist Arcade design tokens.

## Milestone 1: Project Scaffold & Design System
- Scaffolded Vite + React 19 (JavaScript) with Vitest ready, `lucide-react`, PWA manifest (`public/manifest.webmanifest`), icon (`public/icons/icon.svg`), and mobile safe-area meta tags (`index.html`).
- Implemented `design.md` tokens, fonts (`Anton`, `Space Grotesk`, `Fredoka`), animations, reduced-motion rules, and the `100dvh` zero-scroll `.play-shell` in `src/styles/tokens.css`, `src/styles/base.css`, and `src/App.css`.
- Built reusable UI primitives: `TactileButton`, `FlipCounter`, `Mascot` (purple block-knight SVG with idle/jump/shake/confetti), `BentoCard`, and `AppFooter`.
- Verified production bundle builds cleanly (`npm run build` passed in 2.12s).

## Milestone 2: Pure Math Engine (`src/engine/`) + Vitest
- Built pure, UI-free modules: `schemas.js` (cloud-ready JSON profile/session factories & constants), `hints.js` (mental-math shortcuts), `questionGenerator.js` (non-negative subtraction, 6-tier generator, Sandwich Pacing, True/False Flash).
- Implemented `nemesis.js` (miss / `>5s` tracking, non-adjacent sneaking, 3-in-a-row fast defeat), `adaptive.js` (80–85% sweet spot rating updates, Brain Score deltas, 15–20Q Disguised Placement), and `instantMatch.js` (Instant-Match evaluator, 1-day Freeze Shield streaks, micro-wins).
- Added barrel export `src/engine/index.js` and 16 passing Vitest unit tests in `src/engine/engine.test.js` (`npm test` & `npm run build` passed).

## Milestone 3: Core Gameplay UI & Custom Thumb-Zone Numpad
- Built `src/utils/sound.js` (muted-by-default Web Audio API pops, chimes, gentle oops, and Nemesis fanfare).
- Created `ThumbNumpad.jsx` (`3×4` keypad `0–9`, `⌫`, `✓` pinned to bottom ~40%, `>= 48px` targets, rapid double-tap safe), `MomentumBar.jsx` (progress + `2×`/`3×` combo indicator), and `GameplayScreen.jsx` (`100dvh` zero-scroll shell with Instant-Match, gentle shake + mental-math hints, mascot reactions, and keyboard support).
- Wired `App.jsx` with 1-tap mood pills (`Chill` / `Normal` / `Turbo`) to launch live adaptive Quick 10 rounds; verified `npm test` (16/16) and `npm run build` (2.07s) pass.

## Milestone 4: Persistence & Plug-and-Play Game Modes
- Added `src/storage/profileStore.js` (cloud-ready `localStorage` persistence with pure `applyRoundToProfile` & `applyPlacementToProfile` updaters, daily streak Freeze Shield, mood history, and personal bests).
- Created isolated plug-and-play modes under `src/modes/` with registry `index.js`: `Quick10Mode.jsx` (Ghost pace + `New Best!` badge), `PlacementMode.jsx` (15-Q Disguised Warm-Up), `Blitz60Mode.jsx` (60s sprint + `2×`/`3×` Combo Flame), and `TrueFalseMode.jsx` (low-energy big TRUE/FALSE buttons with keyboard `T/←` & `F/→`).
- Updated `App.jsx` Home Hub with Brain Score, Streak, and Shield Ready badges, first-time warm-up routing, and personal best sub-labels on Bento tiles; verified `npm test` (16/16) and `npm run build` (2.11s) pass.

## Milestone 5: Hidden Coach View & v0.1 Complete
- Built `CoachView.jsx` & `CoachView.css` displaying Brain Score, session count, streak/Freeze Shield status, Top 3 Nemesis facts, `+ / - / ×` speed & accuracy trends, mood check-in counts, recent sessions, JSON export copy, Re-run Warm-Up, and 2-tap safe Reset.
- Added Freeze Shield saved toast banner on `App.jsx` and wired Coach View from both the Bento tile and lavender footer.
- Added `src/storage/profileStore.test.js`; verified all tests (`npm test`: 18/18 passed) and production build (`npm run build`: passed in 4.50s).

## Personalization: MokshithSpark
- Renamed app branding from `MathSpark` to `MokshithSpark` across `index.html`, `public/manifest.webmanifest`, `AppFooter.jsx`, and personalized Sparky's cheers, round-complete headlines, and `CoachView` for **Mokshith**.
- Added `src/utils/ranks.js` (Brain Ranks: Spark Starter → Number Ninja → Speed Knight → Mental Wizard → Math Legend, plus `getSolvedToday` daily goal counter).
- Enhanced Home Hub with Brain Rank progress bar, daily `Today X/10` star pill, colored icon badges on Bento mode tiles, friendly mood sub-labels (`No timer` / `Balanced` / `Bonus pts`), subtle retro lime dot-grid canvas, and fixed desktop Bento grid overlap (`App.css`).
- Simplified Home Hub to a single centered lime panel (removed the left 2×2 white tile grid), placed compact `Quick 10` / `60s Blitz` / `True / False` launcher chips inside the panel (with Coach View in the footer), and replaced all emojis with crisp `lucide-react` icons (`ranks.js`, `App.jsx`, `App.css`).
- Made `Start Warm-Up` / primary Play CTA full width, aligned the 3 mood pills in an even 3-column grid matching the Brain Rank bar and mode chips, matched footer width to `720px`, and removed irrelevant footer links (`Back to Top`, `Parents & Safety`), keeping only a crisp tactile `Coach View` pill (`AppFooter.jsx`, `base.css`).

## Design Refresh: Twilight Arcade Stickers (`design.md` v2)
- Migrated fonts (`Fredoka` + `Nunito`), PWA colors (`#161926` / `#B8F26A`), and all CSS tokens/surfaces (`#161926 → #202538 → #2A3047`, lime/sky/lavender/peach stickers with dark ink pairs, `#FDA4AF` soft coral-rose, `999px` pill buttons, soft shadows) across `index.html`, `public/`, `tokens.css`, `base.css`, `App.css`, `Gameplay.css`, `Modes.css`, and `Mascot.jsx`.
- Upgraded `CoachView` (`1120px` laptop-first responsive bento) with 4 colored sticker KPI cards, `#FDE047` sun rank badges, mint `0/3 fast` pills, 3-col operations grid, and `330px + 1fr` bottom split; kept Home Hub at the cozy `720px` centered panel.
- Added `docs/ARCHITECTURE.html`, `docs/EFFECTS.md`, and `docs/EFFECTS_CATALOG.html` (synced to Twilight palette & `#FDA4AF` soft coral-rose); verified `npm test` (18/18 passed) and `npm run build` (5.49s).

## Onboarding v1 & Spark Island Level Map Dashboard
- Added `OnboardingFlow.jsx` (Welcome Start Page + 6-step "Meet Sparky" flow: name/nickname, class/school, daily time goal, mission chips, tough spot, mood + Sparky visor + sound test, Warm-Up handoff).
- Added pure `src/engine/levels.js` (World 1: Spark Island, 12 winding levels with Mini-Boss L6 & Boss L12, 1–3 star scoring, sequential unlocking) and `LevelMapDashboard.jsx` (SVG S-curve path, Sparky on active node, inline Play Level card, quick arcade strip).
- Fixed placement Brain Score overwrite (`Math.max`) and `getSolvedToday()` local-date check; added `Edit Profile / Onboarding` in `CoachView`.
- Saved next-session onboarding polish notes (Class dial, Time dial, Superpower border lighting + icons + multi-select label) in `docs/NEXT_SESSION.md`.

## Onboarding Dials & Mission Glow Polish
- Built reusable touch-draggable rotary `GamifiedDial.jsx` (`+/-` nudges, keyboard arrows, stop pills, lit tick marks) for both **Step 2 (Class 3–7)** and **Step 3 (Daily Goal: 2/5/8/10/15m → 10–40Q)**.
- Upgraded **Step 4 (Superpower Missions)** with rotating conic-gradient border lighting on selected cards, relevant icons (`Gauge`, `Grid3x3`, `Target`, `Gamepad2`), check badges, and explicit **"Pick as many as you want!"** multi-select copy.
