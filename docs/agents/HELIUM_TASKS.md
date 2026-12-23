# Tasks for Gemini Helium

**You are the helper.** Read `AGENTS.md` section 6 first. Do every task marked `READY` or `REDO`, top to bottom. If you can run subagents, H-02 and H-03 can run at the same time.

| Task | What | Status |
| --- | --- | --- |
| H-01 | Three Baby Gully images | MOVED to C-04 |
| H-02 | Play World 1 from Level 6 and report problems | MOVED to C-07 |
| H-03 | Research for World 2, times tables | MOVED to C-08 |
| H-04 | Check that every word is easy to read | DONE |
| H-05 | Sleeping Gully image | MOVED to C-01 |

**Nothing is waiting here right now.** The open tasks moved to `docs/agents/CHATGPT.md`, so two agents never do the same job.

Status: `READY` (do it), `MOVED` (do not do it), `REVIEW` (Claude is checking), `DONE`, `REDO` (see the note under the task). Only Claude changes it.

## Report format

Write one file per task: `docs/agents/reports/H-0X.md`.

```text
# H-0X: title
Date and model:
Result: finished / partly finished / blocked
What I did: (short list)
Findings: (use the format in the task)
Not checked or not sure: (never leave this empty without thinking)
```

---

## H-01: Three Baby Gully images

**Why:** World 2 needs Baby Gully thinking, winning and saying oops.

**Steps**
1. Read `docs/CHARACTER.md` sections 2, 3 and 4.
2. Attach `art/gully/stage-02/idle.png` as the reference for every image. Start fresh from it each time, never from your own last image.
3. Look at the matching newborn pose in `art/gully/stage-01/` to understand the acting.
4. Save to `art/gully/drafts/stage-02/` as `thinking.png`, `win.png` and `oops.png`, at least 1024 x 1024.
5. Compare each one with the reference. Redo it up to 3 times if a check fails, and keep the best.

If you have no tool that makes images from a reference picture, stop and report "blocked". Do not draw her with code or SVG.

**thinking.png**
```text
Use the attached character exactly. Keep the same face, eye size, lime colour, fluff, curl, cream seams, white mitten gloves, sky blue booties, lighting, camera angle, body size and body position. She keeps her tiny wooden bat in one mitten, and the other mitten does the action. The bat never covers her face. Change only the pose and expression.

Pose: thinking. Her free mitten touches just below her mouth without hiding it. She holds the bat low at her side. Her eyes are wide open, looking up to one side, with one brow slightly raised and a small, curious closed smile. She looks interested, not worried or confused.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

**win.png**
```text
Use the attached character exactly. Keep the same face, eye size, lime colour, fluff, curl, cream seams, white mitten gloves, sky blue booties, lighting, camera angle, body size and body position. She keeps her tiny wooden bat in one mitten, and the other mitten does the action. The bat never covers her face. Change only the pose and expression.

Pose: celebrating. Her free mitten and the bat are both raised high, one on each side of her head. Her eyes are wide open and sparkling, with a huge, joyful open smile and no teeth. Her body is tilted a little to one side, bursting with happiness. Do not add confetti, stars or motion lines.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

**oops.png**
```text
Use the attached character exactly. Keep the same face, eye size, lime colour, fluff, curl, cream seams, white mitten gloves, sky blue booties, lighting, camera angle, body size and body position. She keeps her tiny wooden bat in one mitten, and the other mitten does the action. The bat never covers her face. Change only the pose and expression.

Pose: a playful "oops, let's try again". Her free mitten touches the top side of her head. She holds the bat low at her side. Her eyes are open and looking at the viewer, her brows are slightly raised, and she has a small, sheepish, friendly smile. She looks warm and hopeful. No tears, frown, fear, sweat or sadness.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

**Checks to report for each image** (pass or fail)
- Same face, colour, size and position as the reference
- Two seams, two mittens, two booties, one bat, one curl
- No arms, legs, nose, ears or teeth
- Nothing cut off; background plain navy
- Feeling is clear when shrunk to 64 x 64

---

## H-02: Play World 1 and report problems

**REDO note:** Levels 1 to 5 are done and their problems are fixed, so do not repeat them. Still needed: one practice round each in Levels 6, 7, 8 and 9, the whole boss, the three arcade modes, and the main screens at 360 x 640. Write a new report, `H-02b.md`.
- If you cannot run the jump-ahead code, say so and stop at that point. Do not guess.
- Move the mouse off a button before judging its colour.
- Before you report a duplicate or missing object, count the objects before and after.

**Why:** Claude's automated tests ran with animations off. Nobody has watched the game move yet.

**Set up**
1. Run `npx vite --port 5188 --strictPort` and open `http://localhost:5188`. Use only this port, so the player's real progress is not touched.
2. Use a phone-size screen, 390 x 844, with touch. Repeat the main screens at 360 x 640.
3. Keep animations on (reduced motion off).
4. First visit: go through the welcome questions using the made-up name "Test".
5. To jump ahead, run this in the browser console and reload. It opens the boss:

```js
localStorage.setItem('mathspark.profile.v1', JSON.stringify({
  onboardingCompleted: true, placementCompleted: true,
  worldProgress: Object.fromEntries([1,2,3,4,5,6,7,8,9].map(n => ['gully-' + n, { stars: 1, queue: [], plays: 4, paceMs: 6000 }]))
}));
```

**Play these**
1. Level 1 from the first lesson to the goal, as a real player would.
2. Level 2: drag the balls in the lesson. Then give wrong answers and open Hint, Picture, Working and Ask for Help. Do not press Share.
3. One practice round each in Levels 4, 6 and 8.
4. The boss, all 3 innings, with at least 36 of 45 right on the first try. Watch Gully grow on the win screen, then go to the map.
5. One round each of Quick 10, 60s Blitz and True/False.

**Watch for**
- Gully's motion: bob, squash and jump on a right answer, wobble on a wrong answer, growing after the boss. Is anything jerky, cut off, too fast or distracting?
- Is she still while he is solving in the levels?
- Text or pictures that overlap, scroll during play or run off the screen
- Buttons that miss taps, or fast double taps that skip a question
- Any wrong sum or wrong answer. Work it out yourself.
- Anything that feels boring, unclear or unfair to a 10-year-old
- Red errors in the browser console

**Findings format:** one row per problem, worst first.

`# | Screen and size | Exact steps | What happened | What should happen | Broken / Annoying / Idea | Screenshot`

Save screenshots in `docs/agents/reports/screenshots/`. Try each problem twice and say if it happened both times. End with the 3 best moments and the 3 dullest moments. Stop the server.

---

## H-03: Research for World 2, times tables

**Why:** World 2 teaches the 2 to 12 times tables, then multiplying bigger numbers. See the World 2 column in `docs/LEVELS.md`. The player is 10, in Class 5 in India, loves cricket, and is starting from easy.

**Answer these**
1. In what order should the tables from 2 to 12 be taught, and why? Compare it with the order in `docs/LEVELS.md`.
2. Which multiplication facts do children get wrong most often, and what wrong answers do they give? We need these for the multiple-choice options.
3. What are the best picture explanations for each table (arrays, equal groups, skip counting, doubling, the 9s pattern)? Give one simple cricket example for each.
4. How should practice be spaced so he remembers the tables weeks later?
5. How do the free NCERT Class 3 to 5 maths books teach multiplication?

**Rules**
- Prefer research papers, NCERT and teaching organisations over blogs.
- Open every source you use. Give its link and a short exact quote next to each claim.
- Mark each claim `Strong` (several good sources), `Some` (one good source) or `Weak`.
- If sources disagree, show both sides.

**Findings format:** answers in the order above, then "5 things to do in World 2". At most 2 pages.

---

## H-04: Check that every word is easy to read

**Why:** He reads simple English. A hard word makes a maths question hard for the wrong reason.

**Read only:** `src/engine/worlds/world1.js`, `src/engine/worlds/concepts.js`, and the visible text in `src/components/levels/`.

**Look for**
- Words a Class 5 child in India may not know
- Sentences longer than about 15 words, or with two ideas
- Instructions that could mean two things
- Spelling, grammar, or American spelling (we use British: maths, colour, practise as a verb)
- Any line that sounds cold or blames him. Compare with "Voice" in `docs/CHARACTER.md`.
- Any maths explanation that is wrong

**Findings format:** `# | File and line | Text now | Problem | Better text`

List only real problems. Do not rewrite lines that are already fine.

---

## Finished tasks

None yet.

---

## H-05: Sleeping Gully image

**Why:** the new welcome screen starts with Gully asleep. He taps her until she wakes up.

**Steps:** attach `art/gully/stage-01/idle.png` as the reference. Save to `art/gully/drafts/stage-01/sleep.png`, at least 1024 x 1024. Compare it with the reference and redo it up to 3 times if a check fails. The rules in H-01 about having no image tool apply here too.

```text
Use the attached character exactly. Keep the same face, pale lime colour, fluff, curl, cream seams, peach cheeks, white mitten gloves, lighting, camera angle, body size and body position. Change only the expression and the gloves.

Pose: fast asleep. Both eyes are fully closed, each shown as one soft, downward-curving line with tiny lashes, in exactly the same place as her open eyes. No white of the eye or pupil is visible. Her brows are relaxed. She has a tiny, peaceful, closed-mouth smile. Both mittens rest low at her sides, relaxed. She looks cosy, warm and safe, not sad, sick or unconscious.

Do not add Z letters, a blanket, a pillow, a nightcap, a moon, stars or drool.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

**Checks to report:** both eyes fully closed; same colour, size and position as the reference; no extra objects; nothing cut off.
