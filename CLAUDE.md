# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

MokshithSpark: a mobile-first mental math game (React 19 + Vite, plain JavaScript, plain CSS, no router, no backend).

## Commands

```bash
npm run dev          # Vite dev server on :5173, exposed on the LAN for phone testing
npm run build        # production build to dist/
npm run preview      # serve the production build
npm test             # run all Vitest tests once
npm run test:watch

npx vitest run src/engine/engine.test.js     # one file
npx vitest run -t "part of the test name"    # tests matching a name
```

There is no linter or type checker configured. Tests run in the `node` environment and cover only the engine and profile store; UI changes need checking in a browser at a mobile viewport.

## Architecture

Data flows in one loop: `App.jsx` holds the profile → the engine generates questions → a gameplay screen runs the round → its result payload goes through a pure updater → the new profile is saved to `localStorage`.

- **`src/engine/`** is pure logic, imported through its `index.js` barrel. Generators take an injectable `rng` so tests can be deterministic. `schemas.js` owns the profile and session shapes plus the tuning constants (`MOODS`, `THRESHOLDS`). `computeAnswer` throws on negative subtraction.
- **`src/App.jsx`** is the view switch. `activeView` selects the screen (`null` is the dashboard), and onboarding shows until `profile.onboardingCompleted`. Bumping `sessionKey` remounts a mode, which is how replay gets fresh questions.
- **`GameplayScreen.jsx`** is the shared numpad round used by Quick 10, placement and map levels. Blitz and True/False implement their own loops, so a change to round behavior (scoring, feedback, Nemesis, payload fields) usually has to be made in all three. Refs such as `lockedRef` and `typedRef` guard against double-taps; state alone is too late.
- **`src/storage/profileStore.js`** has the pure `apply*ToProfile` updaters and the load/save functions. Modes never write storage; they call `onComplete(modeId, payload)`.
- **Two round paths**: arcade modes come from the `src/modes/index.js` registry. Map levels are data in `src/engine/levels.js`, rendered by `App.jsx` directly through `GameplayScreen` with mode id `level`. They go through `applyRoundToProfile` and then `applyLevelProgressToProfile`.

### Changes that span files

- **New arcade mode**: register it in `src/modes/index.js`, then add its launch button in `LevelMapDashboard.jsx` (hardcoded, not driven by the registry), its label in `CoachView.jsx`, and any personal best in `applyRoundToProfile`.
- **New profile field**: add the default in `createDefaultPlayerProfile`. If it is a nested object, also add a merge in `loadPlayerProfile`, or saved profiles will lack its new keys.
- **`mathspark.profile.v1`** is the live storage key despite the app's rename. Changing it without a migration erases the player's progress.

### Docs

- `docs/EFFECTS.md`: check before adding any animation, sound or haptic. Reuse the matching `FX-XX` spec, and update its status there and in `docs/EFFECTS_CATALOG.html`. Timed-mode score penalties are still undecided.
- `docs/CLOUD_PLAN.md`: planned Supabase sync, not built. It predates onboarding and the level map, so its schema lacks `player` and `levelProgress`.
- `docs/STATUS.md`: milestone log and the best record of current state. `PLAN.md` still describes the earlier Home Hub, since replaced by the level map dashboard.

---

# Agent Instructions (AGENTS.md)

You are building a mobile-first, kid-friendly mental math speed platform inspired by Matiks, tailored specifically for a 9–10-year-old (5th grade) learner.

Always read `design.md` and `PLAN.md` before planning or writing code.

## 1. Source of Truth

- **`design.md`**: Strictly governs all colors, typography, spacing, bento layouts, 3D tactile button styles, and animations. Never invent off-brand styles or harsh UI colors.
- **`PLAN.md`**: Strictly governs features, game modes, adaptive math logic, and user flows.

## 2. Non-Negotiable Mobile-First Rules

- The primary user plays exclusively on a mobile phone. Desktop is secondary.
- **Custom Thumb-Zone Numpad Only**: Never trigger the native iOS/Android virtual keyboard during gameplay. Always render a custom, chunky 3×4 tactile keypad (`0–9`, `⌫`, `✓`) pinned to the bottom ~40% of the screen.
- **Instant-Match Input**: During math rounds, automatically accept the answer the exact moment the typed digits match the correct answer. Do not force the kid to tap "Submit/Enter" on every question.
- **Generous Tap Targets**: Every button, numpad key, and interactive card must be at least `48px × 48px` with `8px–12px` spacing to prevent accidental thumb slips.
- **Single-Screen Fit (No Scrolling During Play)**: Active gameplay screens must fit cleanly within `100dvh` (dynamic viewport height) with zero vertical scrolling.
- **PWA-Ready**: Keep layouts safe-area aware (`env(safe-area-inset-bottom)`) so it feels like a native app when added to the phone's Home Screen.

## 3. Kid Psychology & UX Guardrails

- **Zero-Anxiety & Safe Failure**:
  - Never use harsh red "FAIL" screens, loud error buzzers, or punishing countdowns that end a round abruptly.
  - Wrong answers must trigger a gentle shake, show a brief mental-math hint/shortcut, and allow the kid to tap the correct answer to move forward.
- **No Negative Subtraction**: For this learner's current level, subtraction questions (`a - b`) must always guarantee `a >= b` (non-negative results).
- **Sandwich Pacing**: Every round must start with 2 easy confidence-building questions, ramp into the target challenge zone, and end on a fast, winnable question.
- **Positive Micro-Copy**: Use encouraging, energetic language (`"BRAIN BOOST!"`, `"FAST!"`, `"NEMESIS DEFEATED!"`, `"TRY AGAIN!"`).

## 4. Architecture & Code Hygiene

- **Decouple Math Logic from UI**: Keep all question generation, difficulty scaling, placement calibration, and "Nemesis" tracking inside a pure logic module (e.g., `src/engine/`) with zero UI dependencies.
- **Plug-and-Play Game Modes**: Structure each game mode (Quick 10, 60s Blitz, True/False Flash, etc.) as an isolated module so new modes can be added later without modifying existing ones.
- **Cloud-Ready Data Shapes**: Design session logs, Brain Score, streaks, and Nemesis facts as clean JSON/relational objects so they sync seamlessly to the cloud database.
- **Small, Testable Milestones**: Implement one feature slice at a time. Verify mobile viewport rendering and edge cases (e.g., rapid double-taps on the numpad) before moving on.

## 5. Workflow Protocol

- Before starting any multi-file feature, briefly outline the exact files you will create or modify.
- After completing a milestone, append a short 3–5 line summary of what was built to `docs/STATUS.md` so future planning stays in sync.
