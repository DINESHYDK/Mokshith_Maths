# Gully Maths Effects & Dopamine Registry (`docs/EFFECTS.md`)

**Companion Live Showcase**: Open [`docs/EFFECTS_CATALOG.html`](./EFFECTS_CATALOG.html) in a browser to preview every effect individually with live triggers, exact timings, and specs.

> **How future agent turns should use this file:** Before adding any animation, sound, haptic, or feedback state in `src/`, scan the **Scenario Lookup** table below, pick the matching `FX-XX` ID, check its **Mode Rule**, and reuse the exact spec from `docs/EFFECTS_CATALOG.html` — do not invent duplicate keyframes or inconsistent feedback styles.

---

## Global Rules & Decisions

1. **Question-Limited Guard (`FX-09`)**: Momentum bar glow & spark trail (`FX-09`) and Ghost pace marker (`FX-12`) are **only** for modes with a fixed question count (such as Ten Balls and the warm-up). **Do NOT render them in open-ended / unlimited modes** (such as the 1-Minute Sprint).
2. **Two-Tier Wrong-Answer Rule (Timed vs. Untimed — Soft Coral-Rose Only)**:
   - **Untimed / Learning Modes (`Chill`, `Warm-Up`, `True / False` low-energy)**: **NO edge flash.** Gentle wobble (`±6px`), warm mental-math trick/hint slide-in (`FX-13U`), soft nudge haptic, and `"BOUNCED BACK!"` (`FX-15`) when solved.
   - **Timed / Competitive Modes (Arcade matches with a clock, future Duels)**: Stronger haptic buzz + brief **soft coral-rose** screen-edge flash (`#FDA4AF` — never harsh red or a blocking FAIL modal) (`FX-13T`).
   - *Design Alignment*: Strictly adheres to `design.md` (`--feedback-error: #FDA4AF`) so feedback stays encouraging and kid-friendly.
3. **Marking Scheme (decided)**: No game takes points away. Right first time is 4 runs, every third in a row is 6, a second try is 1, and a miss is 0. See `docs/ARCADE.md`. So `FX-13T` and `FX-05` never show a minus.
4. **Reduced Motion & Audio Defaults**:
   - Every effect must degrade cleanly under `@media (prefers-reduced-motion: reduce)` (opacity/instant state swap only, zero bounce/flash).
   - Sound and vibration (`FX-03`) both start **on**. The switches are on the Gully tab and in `profile.settings`, so they are remembered. Each function in `sound.js` also starts its own buzz from `haptics.js`, so a new sound needs a pattern there.

---

## Scenario Lookup (Fast Reference)

| Scenario / Trigger | Effect ID(s) | Mode Rule |
| --- | --- | --- |
| Kid taps any numpad key | `FX-01`, `FX-03` | All keypad modes |
| Digit enters answer box | `FX-02` | All keypad modes |
| Correct answer accepted | `FX-04`, `FX-05`, `FX-06`, `FX-07`, `FX-20`, `FX-26` | All modes (except `FX-08` replaces `FX-07` in True/False) |
| True / False card answered | `FX-08`, `FX-04`, `FX-05`, `FX-26` | `True / False` only |
| Progress bar updates | `FX-09`, `FX-12` | **Fixed-count modes only** (`FX-12` Quick 10 Ghost only) |
| Streak hits `3` (`2×`) or `6` (`3×`) | `FX-10`, `FX-20`, `FX-26` | Normal / Turbo / Blitz |
| Streak hits `5`, `10`, `15`… | `FX-11` | All modes with streaks |
| Wrong answer (Untimed / Chill / Learning) | `FX-13U` (gentle shake + trick/hint), soft `FX-03` | Untimed / Learning (NO red flash) |
| Wrong answer (Timed / Competitive) | `FX-13T` (coral-red edge flash + strong `FX-03` + `-pts` `FX-05`) | Timed modes *(pending marking scheme)* |
| Kid pauses `> 6s` with no input | `FX-14`, `FX-20` (thinking squint) | Chill / Normal / Placement |
| Kid solves right after a miss | `FX-15` | All modes |
| Nemesis fact defeated (`3/3` fast) | `FX-16`, `FX-20` (salute), `FX-22` (unlock check) | All modes |
| Round summary opens | `FX-17`, `FX-19` (if New Best), `FX-18` (if Rank Up) | All modes |
| Runs scored in an Arcade match | `FX-30`, `FX-26` | Arcade |
| Boss beaten for the first time | `FX-27` | World map |
| World 10 finished, after the cup | `FX-29` | World map |
| New player's sixth tap wakes Gully | `FX-28` | Welcome screens |
| Returning to Home Hub | `FX-23`, `FX-24` (if `10/10`), `FX-25`, `FX-21` | Home Hub |

---

## Full Effects Registry (`FX-01` – `FX-30`)

| ID | Category | Name | Spec Anchor | Mode Rule | Status |
| --- | --- | --- | --- | --- | --- |
| `FX-01` | A. Tactile | Numpad Key Ripple + Spring Pop | `#fx-01` | Keypad modes | Planned |
| `FX-02` | A. Tactile | Answer Slot Digit Fly-In | `#fx-02` | Keypad modes | Planned |
| `FX-03` | A. Tactile | Mobile Haptic Micro-Buzz (`navigator.vibrate`) | `#fx-03` | Everywhere (Android, switch on the Gully tab) | Shipped |
| `FX-04` | B. Per-Question | Speed Tier Flash Stamps (`LIGHTNING!` / `FAST!` / `SOLID!`) | `#fx-04` | All modes | Planned |
| `FX-05` | B. Per-Question | Floating `+Brain / -Pts` Score Poppers | `#fx-05` | All modes (negative only in Timed)* | Planned |
| `FX-06` | B. Per-Question | Correct-Answer Shockwave Ring | `#fx-06` | All modes | Planned |
| `FX-07` | B. Per-Question | Equation Slide-Whip Transition | `#fx-07` | Keypad modes | Planned |
| `FX-08` | B. Per-Question | True/False Card Swipe-Tilt | `#fx-08` | True / False only | Planned |
| `FX-09` | C. Streaks & Flow | Momentum Bar Glow + Spark Trail | `#fx-09` | **Fixed-count modes ONLY** | Planned |
| `FX-10` | C. Streaks & Flow | Combo Flame Ignition (`2×` / `3×` Border Aura) | `#fx-10` | Normal / Turbo / Blitz | Planned |
| `FX-11` | C. Streaks & Flow | Combo Milestone Micro-Burst (`5`, `10`, `15`…) | `#fx-11` | All modes | Planned |
| `FX-12` | C. Streaks & Flow | Ghost Pace Marker | `#fx-12` | Quick 10 (with prior best) | Planned |
| `FX-13` | D. Recovery / Errors | Mode-Aware Error Feedback (`13U` Untimed Hint / `13T` Timed Flash) | `#fx-13` | Split rule (see above)* | Planned |
| `FX-14` | D. Recovery / Errors | Hint Highlight Pulse (`> 6s` idle) | `#fx-14` | Chill / Normal / Placement | Planned |
| `FX-15` | D. Recovery / Errors | Bounce-Back Bonus Banner | `#fx-15` | All modes | Planned |
| `FX-16` | E. Celebrations | Nemesis Defeated Boss Shatter | `#fx-16` | All modes | Planned |
| `FX-17` | E. Celebrations | Round Clear Confetti Cannon + Count-Up | `#fx-17` | All modes | Planned |
| `FX-18` | E. Celebrations | Brain Rank Level-Up Celebration | `#fx-18` | All modes (on rank crossing) | Planned |
| `FX-19` | E. Celebrations | New Personal Best Trophy Drop | `#fx-19` | Quick 10 / Blitz / True-False | Planned |
| `FX-20` | F. Gully | Dynamic Gully Moods. Shipped: idle, thinking (hint sheet), win, oops. Planned: blink, star eyes, salute | `#fx-20` | All modes + Hub | In Progress |
| `FX-21` | F. Sparky | Sparky Peek & Wave on Return | `#fx-21` | Home Hub | Planned |
| `FX-22` | F. Sparky | Unlockable Sparky Hats / Visors | `#fx-22` | Home Hub + Summary | Planned |
| `FX-23` | G. Hub & Habit | 7-Tile Flip Counter Roll-Up | `#fx-23` | Home Hub | Planned |
| `FX-24` | G. Hub & Habit | Daily Goal Star Stamp (`10/10`) | `#fx-24` | Home Hub | Planned |
| `FX-25` | G. Hub & Habit | Streak Flame Flicker & Freeze Shield Shimmer | `#fx-25` | Home Hub | Planned |
| `FX-27` | F. Gully | World Finished: last ball, stars, Gully grows, next world opens (World 10: the cup). `WorldFinished.jsx`. She charges up, glows, hops, then jumps on the hit of the `grown` recording | `#fx-27` | First boss win of a world | Shipped |
| `FX-28` | F. Gully | Gully Lights Up the Lane (warm light spreads from her, the panel slides away, then she asks his name). Sounds for each tap, page, dial click and warm-up ball are in `sound.js` | `#fx-28` | Welcome screens | Shipped |
| `FX-29` | F. Gully | The Real Gift: a wrapped box falls into the stadium, three taps open it, and a real chocolate rises and turns in 3D with silk, bubbles and sparkles. `Gift.jsx`, `giftSky.js` | `#fx-29` | After the cup, and again from the Gully tab | Shipped |
| `FX-31` | G. Hub & Habit | Sliding tab pill: one pill slides behind the open tab, Gully turns from black and white to her real colours, and the page fades in. `Home.css` | none | The three tabs | Shipped |
| `FX-32` | G. Hub & Habit | Pace meter: the needle sweeps up as the page opens, swings with a small bounce to the chosen level, and moves by itself for Grows with me. `PaceMeter.jsx`, `Arcade.css` | none | Before an Arcade match | Shipped |
| `FX-33` | G. Hub & Habit | Splash: the crossed bats bob while the game starts, and it fades out the moment the game is ready. After 2.5 seconds it adds "Still getting the pitch ready..." and Try again. In `index.html` | none | Start-up | Shipped |
| `FX-30` | B. Per-Question | FOUR! and SIX! call: the word pops up next to Gully, and a red ball flies off. `MatchPlay.jsx`, `Arcade.css` | none | Arcade matches | Shipped |
| `FX-26` | H. Audio | Pitch-Climbing Combo Chime (Pentatonic Web Audio) | `#fx-26` | All modes (follows the sound switch) | Planned |

*\*Status values: `Planned` → `In Progress` → `Shipped`. Update both this file and `docs/EFFECTS_CATALOG.html` whenever an effect is added, tuned, or implemented.*
