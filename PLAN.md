# Feature Blueprint (PLAN.md)

**Project**: Kid-Friendly Matiks-Inspired Math Speed Platform  
**Primary User**: 9–10-year-old student (Class 5)  
**Core Operations (Built so far)**: Addition (`+`), Subtraction (`-`), Multiplication (`×`)  
**Level Roadmap**: 10 untimed, goal-based worlds covering Class 5–6 maths. `docs/LEVELS.md` governs levels, promotion and topics, and overrides this file where they differ  
**Primary Goal**: Build mental math speed, confidence, and a fun daily habit on mobile—without school-test anxiety.

## 1. Psychology & Mood Adaptation

A kid's energy changes daily. The app adapts to his mood rather than forcing one rigid pace.

- **1-Tap Energy Check-In**: Before starting a session, he picks his vibe:
  - **Chill**: No timer pressure, confidence-building pace.
  - **Normal**: Balanced speed-building and adaptive challenge.
  - **Turbo**: Faster pace, combo multipliers, and bonus points.
- **The Sandwich Pacing Curve**: Every 10-question round follows a psychological curve:
  - **Questions 1–2**: Guaranteed easy wins (instant momentum).
  - **Questions 3–8**: Adaptive challenge zone (plus 1–2 "Nemesis" facts).
  - **Questions 9–10**: Fast, winnable finishers so he ends feeling smart.
- **Safe Failure (Zero Shame)**: If he misses a question (e.g., `8 × 7`), the UI gently shakes, displays a quick mental shortcut (`7 × 7 = 49, plus 7 = 56`), and lets him enter the right answer to continue.
- **Micro-Sessions**: Rounds are capped at 60–90 seconds so he finishes while it's still fun and wants to hit "Play Again."

## 2. Placement Test, Scoring & Adaptive Algorithm

In Practice and arcade modes, the engine quietly calibrates to his ability and grows with him. Map levels have fixed skills and goals instead (see `docs/LEVELS.md`).

### A. Disguised First-Day Placement

- His very first session is a friendly 15–20 question warm-up starting very easy (`4 + 3`, `10 - 4`, `2 × 5`) and stepping up smoothly.
- Measures two signals per question:
  - **Accuracy**: Does he know the concept?
  - **Reflex Time**: Is it instant (`< 2.5s`) or finger-counting (`> 5s`)?

### B. Brain Score & Hidden Skill Ranks

- **Visible Score**: One exciting Matiks-style Brain Score (e.g., starting around 300) that climbs as he plays and improves.
- **Hidden Skill Ratings**: Separate internal ratings tracked for Addition, Subtraction, and Multiplication.
- **80–85% Sweet Spot**: The algorithm dynamically adjusts difficulty to keep him winning ~80–85% of questions—challenging enough to grow, winnable enough to stay hooked.

### C. "Nemesis" Fact Tracker

- Silently logs exact facts that he misses or takes `> 5 seconds` to solve (e.g., `14 - 6` or `7 × 8`).
- Sneaks 1–2 Nemesis facts into future rounds rather than drilling mistakes back-to-back.
- **Nemesis Defeated!**: Once he answers a Nemesis fact correctly and quickly 3 times in a row, it triggers a special celebration and clears it from the Nemesis list.

## 3. Prototype Game Modes (Locked for v0.1)

All modes use only `+`, `-`, and `×` (with non-negative subtraction) and run on the custom mobile thumb-zone numpad with Instant-Match.

1. **Quick 10 (Race Your Ghost)**:
   - 10 adaptive questions.
   - Competes against his own previous best time (never strangers).
   - Shows a green momentum bar and a `"New Best!"` badge when he beats his ghost.
2. **60-Second Blitz (Combo Flame)**:
   - Answer as many questions as possible in 60 seconds.
   - Consecutive fast answers ignite a `2× / 3×` Flame Streak multiplier.
3. **True or False Flash (Low-Energy Mode)**:
   - Displays an equation like `9 + 7 = 15` with two big tactile buttons: **TRUE** or **FALSE**.
   - Ideal for tired evenings when typing numbers feels like effort, while still training fast estimation.

## 4. Motivation & Big-Brother Loop

- **Micro-Win Celebrations**: End-of-round summaries always highlight a real personal win (e.g., `"1.5s faster than yesterday!"`, `"Longest streak: 8!"`, `"100% on Multiplication!"`).
- **Forgiving Daily Streak (Freeze Shield)**: Tracks daily play with an automatic 1-day Freeze Shield so missing a busy school day doesn't wipe his streak to zero.
- **Hidden Coach View (For Older Brother)**: A simple private dashboard showing:
  - Recent mood check-ins & session count.
  - Speed & accuracy trends across `+`, `-`, and `×`.
  - His current Top 3 "Nemesis" facts so you can cheer him on in real life.

## 5. Core User Flow (Prototype)

1. **Home Screen**: Matiks-style live flip-counter (Total Problems Solved), Brain Score badge, Daily Streak, 1-Tap Mood Selector, and Bento tiles for the 3 Game Modes.
2. **First-Time Only**: Clicking Play launches the Disguised Placement Warm-Up to set his starting Brain Score and skill ratings.
3. **Active Gameplay**: Full-screen (`100dvh`), zero scroll, large equation display, momentum/combo bar, mascot reaction, and bottom thumb-zone numpad.
4. **Round Summary**: Score gain, time vs. personal best, micro-win callout, and a big tactile **Play Again** button.

## 6. Future Feature Backlog (v0.2 & Beyond)

Parked for later iterations once the prototype is live and tested with your brother:

- **Make-10 / Bridge Sprints**: `27 + ? = 30` to build 2-digit mental addition shortcuts.
- **Missing Number Detective**: `6 × ? = 42` to build reverse-thinking before division.
- **Table Boss Battles**: Conquer one multiplication table at a time (e.g., `"Defeat the 7× Boss"`).
- **Unlockable Mascot Cosmetics**: Spend earned stars on silly hats, stickers, and victory animations.
- **Multi-Age Expansion**: Division, Fractions, BODMAS, and 1v1 Friendly Duels via invite link.
