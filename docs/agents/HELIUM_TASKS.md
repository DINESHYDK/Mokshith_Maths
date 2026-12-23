# Tasks for Gemini Helium

**You are a helper on this project. Claude is the lead.** Your job now is to draw Gully's missing faces. Read this whole file and `AGENTS.md` section 6 first. You do not write app code.

## The project in short

**Gully Maths** is a maths game for phones. The player is 10 and loves cricket. **Gully** is a small lime tennis ball who dreams of playing in a stadium. Each time the player beats a world, she grows one stage. The mood is warm and funny. Nobody is ever scolded.

**Done so far**
- All 10 worlds and 100 levels are built.
- Gully has idle, thinking, win and oops pictures for all 10 stages.
- All 10 bosses, the backgrounds and the welcome screens have pictures.

**Finished:** all 24 faces for stages 3 to 10 and the Champions Cup are approved and in the game. **Nothing is `READY` now.** Wait until Claude adds a task. The rest of this file stays as the guide for any redo.

| File | When he sees it |
| --- | --- |
| `win.png` | After a right answer, and when he clears a level |
| `oops.png` | After a wrong answer. It must feel like "let's try again", never sad |
| `thinking.png` | Beside a hint |

## Batches

Four pictures in each batch. Most useful first, so it is fine if your limits run out.

| Batch | Pictures | Status |
| --- | --- | --- |
| 1 | Stage 3 win, stage 3 oops, stage 4 win, stage 4 oops | DONE, approved. Work just like this |
| 2 | Stage 5 win, stage 5 oops, stage 6 win, stage 6 oops | DONE, approved |
| 3 | Stage 7 oops, stage 8 win, stage 8 oops | DONE, approved |
| 4 | Stage 7 win, stage 9 win, stage 9 oops, stage 10 win | DONE, approved |
| 5 | Stage 10 oops, stage 3 thinking, stage 4 thinking | DONE, approved |
| 6 | Stages 5, 6 and 7 thinking | DONE, approved |
| 7 | Stages 8, 9 and 10 thinking | DONE, approved |
| 8 | The Champions Cup (H-07) | DONE, approved: `cup_1.png`, with the tennis ball |

**The user may make these in the Gemini app instead**, with the full prompts in `docs/agents/GEMINI_PROMPTS.md`. Then only check their files and report. The Gemini app's small corner star is fine: do not fail or redo a picture for it.

**Do one batch, then stop and report.** Start with the first `READY` batch that has no report yet. Only Claude changes a status. `REDO` means do it again and read the note Claude left under this table.

## How to make each picture

1. Attach **one** picture: that stage's own idle picture, `art/gully/stage-XX/idle.png`. Use only that one. Never use a lineup, a check sheet, another stage or your own last picture.
2. Send one prompt made of **START + the stage's KEEP line + the POSE + END**, all from this file.
3. Save as `art/gully/drafts/stage-XX/win.png`, `oops.png` or `thinking.png`. Square, at least 1024 x 1024.
4. Put it next to the reference and do the checks. If one fails, try again from the reference, up to 3 times, and keep the best.

Use your image tool. Never draw her with code or SVG. If you cannot attach a reference picture, stop and report "blocked". **If your limits run out, stop, save what you have, and write which picture is next.**

If you can only chat and cannot open the project folder, ask the user to attach the picture, then tell them the exact file name to save.

### START
```text
Edit the attached picture. She is Gully, a tennis ball character. Keep her exactly the same person: same face shape, eye size and colour, peach cheeks, two cream seams, lime colour, short felt, 3D animated-film style, light from the upper left and camera angle. Her round body keeps exactly the same size and the same place in the picture. Her feet stay where they are. Change only her expression and her gloves, and what the gloves hold.
```

### END
```text
She has two floating gloves and no arms or legs. Nothing covers her eyes or mouth. The bat, if she has one, is a real cricket bat: a long, wide, flat rectangular blade with straight sides, square shoulders and a thin round handle. It is never round or tapered like a baseball bat, and there is only one. Everything is fully inside the picture, with empty space on all sides.

Square 1:1 image, one character only. Plain flat #161926 navy background. No floor, shadow, glow, confetti, stars, motion lines, sweat, tears, text, logo or watermark.
```

## The stages

### Stage 3, Toddler: `art/gully/stage-03/idle.png`
**KEEP**
```text
Keep her small tuft, her one tiny tooth, her white mittens, her blue sneakers and her small wooden bat.
```
**win**
```text
Pose: she just got it right. Both mittens are thrown up beside her head, and one of them waves the small bat upright. Sparkling wide eyes and a huge open smile with her one tiny tooth. Pure toddler joy.
```
**oops**
```text
Pose: a playful "oops, let's try again". One mitten rests on the top side of her head. The other holds the bat low at her side, pointing down. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: thinking. One mitten touches just below her mouth. The other holds the bat low at her side, pointing down. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 4, Little Kid: `art/gully/stage-04/idle.png`
**KEEP**
```text
Keep her blue headband, her white mittens, her blue sneakers and her wooden bat.
```
**win**
```text
Pose: she just got it right. One mitten lifts the bat upright beside her head, the other is a happy raised fist. Sparkling wide eyes and a huge open smile.
```
**oops**
```text
Pose: a playful "oops, let's try again". One mitten touches her headband at the side of her head. The other holds the bat low at her side, pointing down. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: thinking. One mitten touches just below her mouth. The other holds the bat low at her side, pointing down. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 5, Street Rookie: `art/gully/stage-05/idle.png`
**KEEP**
```text
Keep her backwards blue cap, her white gloves, the blue wristbands just below them, her blue and white sneakers and her wooden bat.
```
**win**
```text
Pose: she just got it right. One glove lifts the bat upright beside her head, the other punches the air. Sparkling wide eyes and a huge open smile.
```
**oops**
```text
Pose: a playful "oops, let's try again". One glove holds the side of her cap. The other rests on the bat, which stands on the ground beside her as in the attached picture. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: thinking. One glove touches just below her mouth. The other rests on the bat, which stands on the ground beside her as in the attached picture. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 6, Street Star: `art/gully/stage-06/idle.png`
**KEEP**
```text
Keep her backwards blue cap, her white gloves, the blue wristbands just below them, her blue and white sneakers and her wooden bat resting on her shoulder in the same place.
```
**win**
```text
Pose: she just got it right. The bat stays on her shoulder. The other glove is a big raised fist beside her head. One eye winks, the other sparkles, with a huge open smile. Cool and delighted.
```
**oops**
```text
Pose: a playful "oops, let's try again". The bat stays on her shoulder. The other glove is open, palm up, in a friendly little shrug. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: thinking. The bat stays on her shoulder. The other glove touches just below her mouth. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 7, Net Star: `art/gully/stage-07/idle.png`
**KEEP**
```text
Keep her bare head, her white and blue batting gloves, her two blue batting pads, her blue sneakers and her wooden bat.
```
**win**
```text
Pose: she just got it right. One batting glove holds the bat upright in the same place as in the attached picture. The other is a happy raised fist on the other side. Bright wide eyes, soft happy brows and a huge open smile.
```
**oops**
```text
Pose: a playful "oops, let's try again". One batting glove rests on the top side of her head. The other holds the bat low at her side, pointing down. Brows a little raised and soft, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad or angry.
```
**thinking**
```text
Pose: thinking. One batting glove touches just below her mouth. The other holds the bat low at her side, pointing down. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 8, Power Hitter: `art/gully/stage-08/idle.png`
**KEEP**
```text
Keep her open blue helmet with no grille, her white and blue batting gloves, her two blue batting pads, her blue sneakers and her wooden bat.
```
**win**
```text
Pose: she just hit a six. One batting glove holds the bat up in the same place as in the attached picture. The other is a happy raised fist on the other side. Sparkling wide eyes, soft happy brows and a huge open smile.
```
**oops**
```text
Pose: a playful "oops, let's try again". One batting glove taps the side of her helmet. The other holds the bat low at her side, pointing down. Brows a little raised and soft, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad or angry.
```
**thinking**
```text
Pose: thinking. One batting glove touches just below her mouth. The other holds the bat low at her side, pointing down. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 9, Captain: `art/gully/stage-09/idle.png`
**KEEP**
```text
Keep her navy blazer with its sky blue edge around her lower half, the gold armband beside one glove, her white gloves and her blue sneakers. She has no bat and no hat. The blazer has no badge.
```
**win**
```text
Pose: a proud captain whose team just won. Both gloves are raised fists beside her head, with the gold armband below one of them. Sparkling wide eyes and a huge open smile.
```
**oops**
```text
Pose: a kind captain saying "good try, let's go again". One glove touches the top side of her head. The other is open, palm up, at her side. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: a captain making a plan. One glove touches just below her mouth. The other rests at her side. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

### Stage 10, Stadium Legend: `art/gully/stage-10/idle.png`
**KEEP**
```text
Keep her slim gold headband, her white gloves, her white pads with gold trim, her white and gold shoes and her shining golden bat.
```
**win**
```text
Pose: she just won the cup. One glove holds the golden bat up in the same place as in the attached picture. The other is a raised fist on the other side. Sparkling wide eyes and a huge open smile.
```
**oops**
```text
Pose: a playful "oops, let's try again". One glove touches her gold headband at the side of her head. The other holds the golden bat low at her side, pointing down. Brows a little raised, eyes on the viewer, small sheepish smile. Warm and hopeful, not sad.
```
**thinking**
```text
Pose: thinking. One glove touches just below her mouth. The other holds the golden bat low at her side, pointing down. Eyes look up to one side, one brow raised, small closed smile. Curious, not worried.
```

## Checks

Run this for each stage you worked on. It compares size and place, and makes a check sheet:

```bash
python scripts/check_gully.py art/gully/stage-03/idle.png art/gully/drafts/stage-03
```

It can be wrong when a glove or the bat covers her body, so look at the check sheet too. If you cannot run it, say so in the report. Then check by eye:

- Same person, same clothes, same size and same place as the reference
- Two gloves, one flat cricket bat (none at stage 9), and no arms or legs
- Nothing cut off and nothing over her eyes or mouth
- The feeling is clear at 64 x 64
- `oops` looks warm, not sad, scared or angry

## Report

One file for each batch: `docs/agents/reports/H-06-batch-1.md`, and so on. At most half a page.

```text
# H-06, batch 1
Date and model:
Result: finished / partly finished / blocked
Pictures: one line each, with pass or fail for the checks above and how many tries
Not sure about:
Next picture, if limits ran out:
```

---

## H-07: The Champions Cup

**Status: DONE, approved.**

**Why:** when he wins World 10, the cup drops into the stadium in front of every character. Today it is only a line drawing. It is the biggest prize in the game, so it must look special.

Attach `art/gully/stage-10/idle.png`, only for the style and the gold of her bat. Save as `art/gully/drafts/cup.png`, square, at least 1024 x 1024. Report: `docs/agents/reports/H-07.md`.

```text
Design a trophy in the same soft 3D animated-film style, lighting and warm gold as the attached picture. Do not draw the character, only the trophy.

The Champions Cup for a children's maths and cricket game: a big, chunky, shining gold cup with a wide round bowl, two large curved handles and a short stem on a sturdy round base. The shape is simple, rounded and slightly toy-like, so it is easy to recognise when tiny. A raised lime green tennis ball with two cream seams sits in the middle of the bowl like a jewel, plain, with no face. A thin raised cricket-ball seam runs around the base. The gold is warm and polished, with a few soft highlights and light from the upper left.

The trophy stands upright and faces the viewer, seen straight on, and fills about 75% of the picture height. It is an original design, not a copy of any real trophy.

Square 1:1 image, one trophy only, nothing cut off, empty space on all sides. Plain flat #161926 navy background, also visible through the two handles. No character, hands, floor, shadow, glow, rays, confetti, stars, ribbons, text, numbers, letters, logo or watermark.
```

**Checks:** reads as a trophy at 64 x 64; both handles are open and the navy shows through; the ball has no face; no letters or numbers; nothing cut off; it does not look like a real tournament's trophy.
