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

## Personalization (an earlier name, since replaced by Gully Maths)
- Renamed app branding from `MathSpark` to an earlier name across `index.html`, `public/manifest.webmanifest`, `AppFooter.jsx`, and personalized Sparky's cheers, round-complete headlines, and `CoachView` for the player.
- Added `src/utils/ranks.js` (Brain Ranks: Spark Starter → Number Ninja → Speed Knight → Mental Wizard → Math Legend, plus `getSolvedToday` daily goal counter).
- Enhanced Home Hub with Brain Rank progress bar, daily `Today X/10` star pill, colored icon badges on Bento mode tiles, friendly mood sub-labels (`No timer` / `Balanced` / `Bonus pts`), subtle retro lime dot-grid canvas, and fixed desktop Bento grid overlap (`App.css`).
- Simplified Home Hub to a single centered lime panel (removed the left 2×2 white tile grid), placed compact `Quick 10` / `60s Blitz` / `True / False` launcher chips inside the panel (with Coach View in the footer), and replaced all emojis with crisp `lucide-react` icons (`ranks.js`, `App.jsx`, `App.css`).
- Made `Start Warm-Up` / primary Play CTA full width, aligned the 3 mood pills in an even 3-column grid matching the Brain Rank bar and mode chips, matched footer width to `720px`, and removed irrelevant footer links (`Back to Top`, `Parents & Safety`), keeping only a crisp tactile `Coach View` pill (`AppFooter.jsx`, `base.css`).

## Design Refresh: Twilight Arcade Stickers (`design.md` v2)
- Migrated fonts (`Fredoka` + `Nunito`), PWA colors (`#161926` / `#B8F26A`), and all CSS tokens/surfaces (`#161926 → #202538 → #2A3047`, lime/sky/lavender/peach stickers with dark ink pairs, `#FDA4AF` soft coral-rose, `999px` pill buttons, soft shadows) across `index.html`, `public/`, `tokens.css`, `base.css`, `App.css`, `Gameplay.css`, `Modes.css`, and `Mascot.jsx`.
- Upgraded `CoachView` (`1120px` laptop-first responsive bento) with 4 colored sticker KPI cards, `#FDE047` sun rank badges, mint `0/3 fast` pills, 3-col operations grid, and `330px + 1fr` bottom split; kept Home Hub at the cozy `720px` centered panel.
- Added `docs/EFFECTS.md` and `docs/EFFECTS_CATALOG.html` (synced to Twilight palette & `#FDA4AF` soft coral-rose); verified `npm test` (18/18 passed) and `npm run build` (5.49s).

## Onboarding v1 & Spark Island Level Map Dashboard
- Added `OnboardingFlow.jsx` (Welcome Start Page + 6-step "Meet Sparky" flow: name/nickname, class/school, daily time goal, mission chips, tough spot, mood + Sparky visor + sound test, Warm-Up handoff).
- Added pure `src/engine/levels.js` (World 1: Spark Island, 12 winding levels with Mini-Boss L6 & Boss L12, 1–3 star scoring, sequential unlocking) and `LevelMapDashboard.jsx` (SVG S-curve path, Sparky on active node, inline Play Level card, quick arcade strip).
- Fixed placement Brain Score overwrite (`Math.max`) and `getSolvedToday()` local-date check; added `Edit Profile / Onboarding` in `CoachView`.
- Saved next-session onboarding polish notes (Class dial, Time dial, Superpower border lighting + icons + multi-select label).

## Onboarding Dials & Mission Glow Polish
- Built reusable touch-draggable rotary `GamifiedDial.jsx` (`+/-` nudges, keyboard arrows, stop pills, lit tick marks) for both **Step 2 (Class 3–7)** and **Step 3 (Daily Goal: 2/5/8/10/15m → 10–40Q)**.
- Upgraded **Step 4 (Superpower Missions)** with rotating conic-gradient border lighting on selected cards, relevant icons (`Gauge`, `Grid3x3`, `Target`, `Gamepad2`), check badges, and explicit **"Pick as many as you want!"** multi-select copy.

## Planning: 10-World Level Roadmap (not built yet)
- Agreed on 10 untimed worlds of 10 levels, starting at digit + digit, with goal-based promotion and English-only copy; full plan in `docs/LEVELS.md`.
- Sparky will be replaced by Gully, a tennis-ball character with 10 growth stages (one per world); artwork is in progress. Lime was chosen over a red cricket ball. See `docs/CHARACTER.md`.
- Next: build World 1 completely and playtest it before expanding.

## World 1: Gully Lane (10 levels)
- Replaced Spark Island with 10 goal-based levels (315 questions): picture lessons, rounds, stepped hints, Ask for Help with Share, tune-ups, and a 45-question weighted boss with an optional-to-beat clock.
- Pure logic in `src/engine/worlds/`, screens in `src/components/levels/`, new map with 10 world themes. Arcade modes are unchanged apart from the new placeholder mascot.
- Brain Score, streak and history carry over. Map rounds never change arcade difficulty and never lower Brain Score.
- Checked with unit tests plus full browser playthroughs at 320x568, 360x640 and 390x844. Still needs a playtest on a real phone, and Gully's final artwork.

## Gully artwork (World 1)
- The placeholder mascot is replaced everywhere by the final newborn Gully: idle, thinking (hint sheet), win and oops. Poses swap instantly, with a bob, squash-and-jump, wobble and ground shadow in CSS.
- The first boss win now plays `FX-27`: she grows into Baby Gully, who then greets him on the map.
- `scripts/cut_gully.py` turns originals in `art/gully/` into small transparent WebP files. The onboarding headband choice was removed.

## Agent team
- Added a helper workflow: Claude leads and reviews, and Gemini Helium does the tasks in `docs/agents/HELIUM_TASKS.md` (images, playtests, research, wording).
- Rules are in `AGENTS.md` section 6 (copied in `CLAUDE.md`), with a short `GEMINI.md`. The helper writes only to `art/gully/drafts/` and `docs/agents/reports/`.

## World 1 fixes from the first Helium playtest
- Fixed the wrong "same ten" hint in Level 5, hints being listed as misses in Coach View, 100-blocks drawn smaller than 10-blocks, and level buttons going dark under a mouse.
- Level 4 Learn now mixes question types, and unclear lesson and help wording is simpler. Written addition help now shows the carrying.
- Still to playtest with animations on: Levels 6 to 9, the boss, arcade modes and small phones (H-02 redo).

## Three tabs: Map, Arcade, Gully
- Replaced the one long page with three tabs and an All worlds screen (`src/components/home/`). The map now climbs upwards, with a Play card that stays in view. The old dashboard and footer were removed.
- The phone's Back button now works everywhere. During a level round it asks before leaving.
- Baby Gully has all four poses. From the ChatGPT playtest: more space between the swap blocks in Level 6, and "1 coin" wording.

## Welcome screens: waking up Gully
- `WelcomeFlow.jsx` replaces `OnboardingFlow.jsx`. The player wakes Gully with six taps, tells her their name, hears her dream, picks class and daily minutes, then tries three unscored sums while night turns to morning. Pictures were chosen over video. There is no voice yet.
- School, nickname, missions, tough spot and mood are no longer asked. Saved values are kept.
- Coach View's Edit Profile opens only name, class and minutes. Back moves one page at a time.
- Checked in a browser from 320x568 to 1280x800. Not checked on a real phone, including the name box with the phone's keyboard open.

## Gully lights up the lane, and Captain Carry arrives
- The sixth tap now plays FX-28: Gully jumps, warm light spreads over the lane, the panel slides away, then she asks his name. Every other welcome page glides to the next one too.
- Captain Carry is the red cricket ball (C-05, idea 1). He is on the map, the boss card, the boss intro, all three innings and the boss results. He has one pose until C-12 is done.
- The app icon, SEO and meta data wait until the end of the project. The user does not want the tennis ball icon.

## Gully sits with the question
- In level rounds Gully is now centred just above the question, with Hint in the corner (option 1 in `docs/sketches/gully-placement.html`, chosen by the user). The boss match keeps her and Captain Carry in the corners.
- When a question is too tall, `LevelRound` moves her to the corner, then drops the tip, which Hint still shows. This also fixes the hundreds blocks bumping into the tip on small phones.
- In the help panel she thinks beside the hint, which is now her speech bubble. The panel is tighter on small phones.

## World 2: Table Nets
- Ten levels of times tables, from ×2 to 2-digit × 2-digit, and the Times Titan boss (3 innings of 10, 24 of 30). It opens when Captain Carry is beaten, and the app then starts on World 2.
- New lesson activities: bring out equal groups, turn the tray, double it, and slide digits for ×10 and ×100. Wrong choices are the facts next door.
- Table Wall (12 x 12) lights up as he gets facts right. Missed facts return in net practice after 1, 3 and 7 days.
- The engine now handles many worlds through `levels.js`. World 1 plays as before, and Gully shows her grown-up stage inside rounds.
- Waiting for art: the Times Titan (a × badge stands in), Toddler Gully (Baby pictures stand in) and the nets scene. Not checked on a real phone.

## Playtest mode for developers
- `npm run dev`, then `/?playtest=1`: the map opens with every built level and boss open but unplayed. Worlds 3 to 10 stay closed.
- It uses the real screens and rules with its own saved profile. The Test button on the map resets it or replays onboarding.
- Gully starts each boss at that world's stage, so her growth shows correctly even when bosses are played out of order.
- Production builds contain none of it.

## Worlds 3 to 10: all 100 levels are built
- Division, number secrets, fractions, decimals and percent, clocks and money, shapes, everyday maths and the Champions Cup. The questions, hints, lessons and pace for each topic are in `src/engine/worlds/topics/`.
- Bosses of Worlds 3 to 9 play 3 innings of 8 (20 of 24 to win). World 10 ends with an untimed 25-question match and a 25-question final (20 of 25).
- The number pad gains a `/`, `.` or `:` key when a question needs it, and equal fractions are accepted. New lesson activities include cutting slices, setting a clock, opening an angle and walking around a shape.
- Checked in a browser at 320x568 and 360x640: every lesson, question type and boss win, plus a sample of full levels. Not checked on a real phone, and nobody has played Worlds 3 to 10 yet.
- Waiting for art: bosses of Worlds 2 to 10 (badges stand in) and Gully from stage 3 (her newest pictures stand in).

## Clearer pictures in lessons and hints
- From the user's first review: pictures now show the sum. Fraction sums are pies with + and =, bars carry their fraction or percent, and balls and blocks have a + between them. `eq` and `note` add a line under any picture.
- Lesson text and picture stay together in the middle of the card, and both grow on taller phones.
- `pictures.test.js` fails if a picture with several parts has no labels or signs, or if a hint gives away the answer.
- Comparing three fractions never needs a shared bottom above 30.

## Installable app (PWA) and new dials
- The game can be installed from the Gully tab and works fully offline, fonts included. It needs an https address first, and none is chosen yet.
- `vite.config.js` writes `dist/sw.js` from `src/pwa/sw.template.js`. An update waits until the app is closed, so it never cuts off a round.
- The class dial goes from 3 to 8, then 8+ (saved as 9). Daily time is 5, 10, 15 or 20 minutes. An older saved time moves up to the next choice.
- The app icon is a stand-in: two crossed bats that make a times sign. Checked in Chromium only, not on a real phone.

## The game is now called Gully Maths
- New name in the title, the installed app and the docs. The save key `mathspark.profile.v1` stays, so no progress is lost.
- No player name is built in any more. Screens use `getPlayerName` (`src/utils/ranks.js`): the typed name, or "Champ" when there is none.
- Waiting for the user's full review after the Codex images: hosting on Cloudflare Pages, then sound and vibration (the player uses Android).

## All the Codex pictures are in
- Gully has her own look at all 10 stages, every boss has a picture, and Captain Carry reacts (surprised, claps, proud). The badge stand-ins are gone.
- Her room in the Gully tab shows Gully Lane, then the practice nets, then the stadium at stage 10. She has a new line for each stage.
- Stage 4 had a tapered bat, so the flat blade from stage 5 was placed on it. The draft is unchanged.
- The user chose idea 2 for the Times Titan. Stages 3 to 10 have only an idle picture, so she jumps or shakes but keeps the same face.
- Checked in Chromium at 320x568 for all 10 worlds, plus boss wins and losses. Not checked on a real phone.

## Gully's hello cards
- From the notification demo in `docs/temp.html`: Gully says hello in the morning, afternoon and evening, once each, and cheers a streak at 3, 7, 14 days and on. Rules and words are in `src/engine/greetings.js`.
- The card lies over the top of a tab, leaves after 9 seconds and never blocks Play. It never mentions missed days, and never shows right after a round unless it is a streak cheer.
- Lock-screen notifications are not built. They need the game online plus a small sender (planned with Cloudflare), a grown-up's yes, and agreed times.

## Test mode characters and the world-finished demo
- Playtest mode opens every Gully stage on the Gully tab (tap one to see it) and adds a row with all bosses. Normal play and production builds are unchanged.
- `docs/temp.html#world-finished` is the first demo of the celebration below.

## The world-finished celebration is in the game
- The first win over a boss plays four parts: last ball, stars and score, Gully grows, next world opens. World 10 ends with the cup and every character. A tap moves on, and progress is saved before it starts.
- `src/components/levels/WorldFinished.jsx`. The Test button in playtest mode plays it for any world.
- Sounds are made in code and follow the sound button. Four are real recordings chosen by the user: `bat`, `grow`, `grown` and `walk` in `src/assets/sounds/`, with the full files in `art/sounds/` (sources in `docs/agents/reports/sounds-drafts.md`). Better `cheer`, `roar` and `clap` sounds will come later; links to the ones tried are in that report.
- Not checked on a real phone.

## Gully has every face, and the cup is real
- Stages 3 to 10 now have win, oops and thinking pictures (H-06), 24 in all. The game shows them after answers, in hints and in the celebration.
- The Champions Cup picture (H-07) replaces the line drawing at the end of World 10. The original is `art/cup.png`.
- `scripts/cut_gully.py` gives all poses of a stage one crop, so she never jumps when her face changes.

## The real gift after the cup
- After the World 10 cup, a gift box with the player's name falls into the stadium. Three taps open it, and a real Dairy Milk Silk rises out, turning in 3D (FX-29, `Gift.jsx`, `Gift.css`, `giftSky.js`). A finger can turn the chocolate.
- "Your champion's gift" on the Gully tab plays it again once World 10 is won. Playtest mode has "Watch the real gift".
- The user chose the plain gold cup (`cup_2`), so it replaced the tennis ball cup.
- Must do before a public release: only the brother's account may see the gift. Everyone else's World 10 ends with the cup. The rule is in `docs/CLOUD_PLAN.md`, "The real gift".
- Not checked on a real phone.

## The new Arcade is in the game
- One match screen plays all five ready-made matches and My Match, with every topic he has reached on the map. The three old games are gone. Rules: `src/engine/arcade.js`. Screens: `src/components/arcade/`. How it works: `docs/ARCADE.md`.
- Picking a match opens its rules, then the level, then Play. Best scores, the Scoreboard and up to 6 saved matches are kept in `profile.arcade`.
- Net Practice brings back the kinds of questions he missed, here or on the map. Old Arcade misses moved into the same list.
- Checked in Chromium: all 80 topics fit at 320x568 and 360x740. Not checked on a real phone.

## Growing sounds, the jump, and welcome sounds
- Gully charges up, glows, hops and jumps when she grows, in time with the `grow` and `grown` recordings.
- The welcome screens have sounds for each tap, yawn, giggle, sunrise, page, dial click and warm-up ball. 
- Test mode: the map now opens the world after the last one finished. Before, it always went back to World 1. Normal play never had this problem.
- Next world: Gully hops along the whole road, then leaps on top of the new world, and that landing opens the lock. The hop times are in `HOPS` in `WorldFinished.jsx`, and the step sounds are timed from the same animation.

## Sound and vibration switches
- The Gully tab has Sound and Vibration switches. Both start on, are saved in `profile.settings`, and survive a progress reset. The speaker buttons in games change the same sound switch.
- Vibration (FX-03) is in `src/utils/haptics.js`: a tick for buttons and keys, and patterns for right answers, sixes, misses, the celebration and the gift. Sound functions start it, so both always match.
- Phones without vibration (iPhones) do not see that switch. Not felt on a real phone yet.

## Repository clean-up and README
- Removed all drafts (sounds and pictures) and three outdated documents: the old architecture page, the old session queue and the finished Gemini prompts. The tracked ones are still in Git history.
- Wrote `README.md` with pictures in `docs/images/`, and rewrote `PLAN.md` to match the game as it is.
- The GitHub repository is public, so the player's name was taken out of the docs. Older commits still have it.

## Faster taps, stronger vibration, and hosting settings
- `src/utils/press.js` gives every button a pop and a tick when the finger touches it, not when it lifts. On pages that scroll it waits for the tap. Sound starts 5 to 40 ms after the touch in a slowed-down browser.
- Vibration is two to three times longer after the user's first phone test. A page cannot make it stronger, only longer.
- Hosting is ready for Cloudflare Workers (`wrangler.jsonc`, `public/_headers`), and works in a local copy, also offline. Not online yet.
- The Test panel shows how late the phone itself plays sound.

## Accounts and cloud saving
- Players can make an account (name, password, year of birth), save a login card, log in on another phone, use a recovery code, log out and delete the account. Playing without one still works.
- The phone saves first and the cloud gets a copy. Two phones are joined, so no star or best score is lost. Test mode and `npm run dev` never send anything.
- After the welcome screens: account, login card, then installing. World 10's last scene now depends on the account.
- Checked in Chromium at 390x844 and 320x568 with a database on this computer (`npm run cloud`). The real database is ready and empty. No real phone was used yet.

## Landing page, floating tabs and the Coach dashboard
- New or logged-out players see the crossed-bats page (Start playing, Sign in). Others open on the map.
- The tab bar floats, and one pill slides to the open tab (FX-31).
- `/coach` replaced the old Coach View: its own sign-in, 7 days or 4 weeks, skills by world, and a card for each player. Daily totals are saved from now on in `profile.days`.
- Changing details is on the Gully tab. Starting again needs the word RESET. The old warm-up and copying the save are in playtest mode only.
- Checked in Chromium at 320x568, 360x640, 390x844 and 1366x860 with the test database. `migrations/0002_coaches.sql` must run on the real database before this goes online.

## Demo accounts and a staging site
- Testers sign in to accounts marked on the server and can open every level. The unlock is never saved and cannot be switched on from the phone.
- Progress of a guest or another account on the same phone is set aside and never mixes. Before this, signing in after an expired login could mix two players.
- `npm run demo` makes and removes accounts, and `npm run staging` updates the private site with its own database. Guide: `docs/DEMO_ACCOUNTS.md`.
- Testers get the Test button. Rectangle pictures no longer cut long side labels such as "4 cm", and the thermometer always holds both marks.
- Migrations 0002 and 0003 ran on the real database when this went live.

## Pace meter, grey Gully tab and Brain Score on the map
- Every Arcade match opens with How it works, then Next, then a speedometer for how hard (FX-32), then Play.
- The Gully tab shows her in black and white, and in colour when it is open. The map shows the Brain Score next to the streak and stars.
- Stopping a match goes back to the Arcade tab.

## Public page, one Sign in button and a splash
- Browsers show a public page with How it works in three steps. The installed game skips it. Start playing is gone: new players tap Make an account on the sign-in card, then meet Gully.
- A splash with the crossed bats covers start-up, and offers Try again when it takes longer than 2.5 seconds.
- Fixed: a phone that knew the account but had lost its save could replace the online save with an empty one. It now gets the whole save back before it sends anything (`lostSave` in `cloud.js`).
- Players have no link to `/coach`; it opens by its address only.

## New players start with Make your account
- The green button on the public page, and the first page of the installed game, is now Make my account. "Already have an account? Sign in" is at the bottom.
- The sign-in card says "Welcome back!". Sign-in and sign-up lead to each other, and Back never piles up.

## New Coach page and 1,000 accounts
- `/coach` was made again in plain words: who practised, how it is going, how to help. "Skills" and the charts for all players together are gone.
- Each player has a page with this week, up to 3 topics to help with (the questions missed and one tip for each of the 75 topics), a tappable calendar and the 10 worlds.
- `profile.days` now also counts answers by topic and thinking time. Days saved before this show without them.
- `MAX_PLAYERS` is 1,000. Checked with 1,000 made-up players: the list was ready in 1.6 seconds on a laptop with the local server.

## Direct Log out button on the Gully tab
- Added a red tactile Log out button at the bottom of the Gully tab (`GullyTab.jsx`, `Home.css`) whenever a player is signed in.
- Wired `signOut()` and `onSignedOut` through `Home.jsx` and `App.jsx` so progress syncs first, double-taps are prevented, and offline sync errors are shown inline without losing stars.

## Coach dashboard UX overhaul
- Redesigned `/coach` (`CoachApp.jsx`, `Coach.css`, `main.jsx`) with a clean, neutral dark adult analytics look (system sans-serif, plain charcoal palette, restrained status tones), 4-card weekly KPI row, and balanced full-width Strongest topics grid.
- Fixed calendar UX: added month-range header and month-start labels (`Nov`/`Dec`), removed accidental hover selection hijack, defaulted to the latest active day, and added a 4-stat detail card per day.
- Enriched Focus areas with world labels, accuracy bars, repeat-miss counts, and method notes; upgraded Curriculum progress with overall + per-world progress bars and clear status badges.

## 4-Z startup wake loader
- Added `WakeLoader.jsx` and `WakeLoader.css` as the startup waking screen whenever the game launches for a returning player.
- Shows sleeping Baby Gully on Gully Lane with zero bottom bars and 4 floating Z's; each of the 4 taps pops one Z into sparkles, warms the lane into sunrise, plays Gully's sounds/haptics, and smoothly opens into the Map.
