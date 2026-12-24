# Feature Plan (PLAN.md)

**Game**: Gully Maths, a cricket maths game for a phone.
**Player**: a 9 to 10-year-old in Class 5 who loves cricket.
**Goal**: something they would choose over YouTube, that also makes them better and faster at maths.

This file says what the game is. Details live in `docs/LEVELS.md` (levels and topics), `docs/ARCADE.md` (Arcade), `docs/CHARACTER.md` (Gully), `docs/EFFECTS.md` (animation, sound, vibration) and `design.md` (looks).

## 1. How it should feel

- **Safe to fail.** A miss brings a gentle shake, a hint and another try. No red FAIL, no lost points, no reminders of missed days.
- **Easy, hard, easy.** Every round starts with two easy questions and ends on one they can win.
- **Short.** A round takes a minute or two, so it ends while it is still fun.
- **Ideas before speed.** Levels have no clock. Only bosses and some Arcade matches do.

## 2. What the game has

1. **Welcome**: wake Gully up, give a name, class and daily time, then bat a few easy balls.
2. **Map**: 10 worlds with 10 levels each. A new skill starts with a short lesson. Stars open the next level, and each world ends with a boss.
3. **World finished**: the last ball, the stars, Gully grows, and she walks to the next world.
4. **Arcade**: five ready-made matches and My Match, asking only topics already reached. It gives runs and best scores, never stars.
5. **Net Practice and missed questions**: kinds of questions that were missed come back until they are easy.
6. **Table Wall**: a light for each times-table fact.
7. **Gully tab**: her stages, today's goal, streak, and the sound and vibration switches.
8. **Coach dashboard** at `/coach`: for a grown-up with their own sign-in. Rounds, accuracy, skills and tricky questions of every player with an account. It only reads.

## 3. Scores and habit

- **Brain Score** starts near 300 and grows by one for each first-try answer. It never goes down in play.
- **Daily streak** with a Freeze Shield, so one missed day does not lose it.
- **Runs**: 4 for a first try, 6 for every third in a row, 1 for a second try.

## 4. What comes next

1. The user's full test on an Android phone.
2. Hosting on Cloudflare Workers.
3. Accounts and cloud saving (`docs/CLOUD_PLAN.md`): built, with its database ready.
4. Later: better crowd sounds, lock-screen hellos, Today's Match, Boss Rematch, and friends' scores.
