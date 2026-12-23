# Gully: Character Guide

**Status**: World 1 artwork is in the app (4 newborn poses and the baby reveal). Later stages are drawn when their world is built.

## 1. Who she is

Gully is a tennis ball from a street cricket game. She was hit over a wall, forgotten, and woke up on Gully Lane. She dreams of playing in a real stadium, but she can't count runs yet. She and the player learn together: **every world he clears, she grows.**

She is his teammate, not his teacher. She learns beside him and never talks down to him.

| Trait | How it shows |
| --- | --- |
| Curious | Leans in and looks up when a hint opens |
| Brave | Always wants another ball, even after a miss |
| Playful | Bounces, giggles, uses cricket words |
| Kind | Never sad, angry or disappointed because of his answer |

**Voice**: short, warm, simple words. "Dot ball. Have another look!", "What a shot!", "We did it!" Never "Wrong", "You failed" or "Too slow". She praises trying and thinking, not being clever.

## 2. Look that never changes

- Round lime tennis ball, main colour near `#B5D92E`, with two curved cream seams, one on each side of her face.
- Large white eyes with dark grey pupils, small dark brows, soft peach cheeks, and a simple wide mouth.
- Floating white gloves and floating footwear. No arms, legs, neck, nose, ears or hair, apart from her fuzz.
- Sky blue (`#5BA8DC`) for clothes and shoes. It separates her from the app's lime buttons.
- Soft 3D animated-film look, light from the upper left, and a thin pale rim light so she stands out on navy.
- Her face is never covered. Helmets have no grille.

Changes made after comparing her with the red version: short fluff around the face (long fluff looked like a beard), a sitting baby pose, and gold for the final stage.

## 3. Her 10 stages

She plays each world at that world's stage. Beating the boss reveals the next one. Three things show her age: **fluff** becomes smooth felt, **eyes** get slightly smaller, and **posture** goes from sitting to standing tall.

| Stage | World | Name | Look | Her story |
| --- | --- | --- | --- | --- |
| 1 | Gully Lane | Newborn | Pale lime, fluffy, one curl on top, sleepy eyes, mitten gloves, no shoes, no bat | Wakes up and learns to count |
| 2 | Table Nets | Baby | Pale lime, less fluff, one curl, blue booties, sits hugging a tiny bat | Finds her first bat |
| 3 | Fair Share Ground | Toddler | Bright lime, one tooth, first blue sneakers, drags her bat | Takes first steps and learns to share |
| 4 | Number Detectives | Little Kid | Smooth felt, blue headband, holds the bat properly | Asks "why?" about everything |
| 5 | Fraction Park | Street Rookie | Blue backwards cap and wristbands | Joins her first street team |
| 6 | Decimal Dash | Street Star | Bat on shoulder, cheeky smile, thumbs up | The street knows her name |
| 7 | Measure Market | Net Star | Batting gloves and blue pads | Trains seriously |
| 8 | Shape Stadium | Power Hitter | Blue helmet with an open face, big swing | Plays in her first stadium |
| 9 | Captain's Maths | Captain | Navy blazer with a gold armband | Leads and helps others |
| 10 | Champions Cup | Stadium Legend | Gold crown band, gold-trimmed pads, glowing gold bat | Lives her dream |

## 4. Poses and when they appear

| Pose | File | Used for | Motion |
| --- | --- | --- | --- |
| Idle | `idle` | Map, lessons, waiting for an answer | Gentle bob on the map. **Still while he solves.** |
| Thinking | `thinking` | A hint or help sheet is open | Small lean, once |
| Win | `win` | Right answer, level cleared | Squash, jump, land |
| Oops | `oops` | Answer needs another try | Soft wobble, once |

Oops means "hmm, let's look again". No tears, no frown, no shame.

Check `docs/EFFECTS.md` before building any motion, and turn movement off when the phone asks for reduced motion.

## 5. Artwork files

- Originals go in `art/gully/stage-01/` and so on, named `idle.png`, `thinking.png`, `win.png`, `oops.png`. These are not loaded by the app.
- Square, at least 1024 x 1024, one pose per image. All poses of a stage keep the same body size and position.
- The app gets cut-out, compressed WebP copies. Only the current stage is loaded.
- She appears as small as about 50 px, so expressions must read at that size.

**World 1 needs five images**: four for stage 1, plus `stage-02/idle.png` for the reveal after the boss. Make later stages when their world is built.

**Adding artwork**: put the originals in `art/gully/`, run `python scripts/cut_gully.py` (needs Pillow and numpy), and the app finds the four poses by file name. All 10 stages have all four. The small star that the Gemini app adds in the corner is left out by the script.

**Welcome screens** use five more newborn poses: `sleep`, `drowsy`, `giggle`, `wave` and `dream`.

**Headband**: the onboarding choice was removed, because the first headband appears at stage 4. The old `sparkyVisor` profile field is kept but unused.

## 6. World 1 prompts for Gemini

Make image 1 first and repeat it until it is right. Every other image copies it.

### Image 1: Newborn, idle (`stage-01/idle.png`)

Attach the lime 10-stage sheet.

```text
Use the first character in the attached sheet (top left, the sleepy fluffy ball) as the starting point and redraw her as a polished final design.

Character: Gully, a newborn baby tennis ball. A round, pale lime ball with soft baby fluff and one small curl on top. The fluff is very short and neat across her whole face, with longer wisps only around the outer edge. She must not look like she has a beard, moustache or old face. Two curved cream seams, one on each side of her face. Very large, round, shiny eyes set low on her face, with slightly sleepy eyelids but both pupils clearly visible. Tiny soft brows, peach cheeks, small sweet smile. Two small floating white mitten gloves. No arms, legs, shoes, nose, ears, clothes or bat.

Pose: sitting calmly, facing the viewer with a slight three-quarter turn, gloves resting low at her sides, looking at the viewer.

Style: premium 3D animated-film character, soft light from the upper left, thin pale rim light around her edge, clean readable shape. Her body fills about 60% of the image height, centred, with empty space on all sides.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

### Image 2: Newborn, thinking (`stage-01/thinking.png`)

Attach the approved image 1.

```text
Use the attached character exactly. Keep the same face, eye size, pale lime colour, fluff, curl, cream seams, white mitten gloves, lighting, camera angle, body size and body position. Change only the pose and expression.

Pose: thinking. One mitten touches just below her mouth without hiding it. The other rests low at her side. Her eyes are wide open, looking up to one side, with one brow slightly raised and a small, curious closed smile. She looks interested, not worried or confused.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

### Image 3: Newborn, win (`stage-01/win.png`)

Attach the approved image 1.

```text
Use the attached character exactly. Keep the same face, eye size, pale lime colour, fluff, curl, cream seams, white mitten gloves, lighting, camera angle, body size and body position. Change only the pose and expression.

Pose: celebrating. Both mittens are raised high beside her head. Her eyes are wide open and sparkling, with a huge, joyful open smile and no teeth. Her body is tilted a little to one side, bursting with happiness. Do not add confetti, stars or motion lines.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

### Image 4: Newborn, oops (`stage-01/oops.png`)

Attach the approved image 1.

```text
Use the attached character exactly. Keep the same face, eye size, pale lime colour, fluff, curl, cream seams, white mitten gloves, lighting, camera angle, body size and body position. Change only the pose and expression.

Pose: a playful "oops, let's try again". One mitten touches the top side of her head. The other rests low at her side. Her eyes are open and looking at the viewer, her brows are slightly raised, and she has a small, sheepish, friendly smile. She looks warm and hopeful. No tears, frown, fear, sweat or sadness.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

### Image 5: Baby, idle (`stage-02/idle.png`)

Attach the approved image 1.

```text
The attached character is Gully as a newborn. Draw the same character one stage older, as a baby. She must clearly be the same person.

Keep: the same face, large round shiny eyes, peach cheeks, cream seams, one curl on top, floating white mitten gloves, lighting, camera angle and body size.

Change: her lime colour is slightly brighter. Her fluff is shorter and neater, especially on her face. Her eyes are fully awake. She now wears two small floating sky blue (#5BA8DC) knitted booties. She holds a tiny wooden cricket bat with a flat blade.

Pose: sitting, with the booties in front of her, hugging the bat to one side with both mittens. The bat does not cover her eyes or mouth. Big, delighted open smile with no teeth, looking at the viewer. No arms, legs, nose, ears, nappy or other clothes.

Square 1:1 image, one character only, nothing cut off. Plain flat #161926 navy background. No floor, shadow, glow, text, logo, watermark or extra objects.
```

### Check each image

- No beard: the fluff around her mouth is short and both eyes are clear.
- Two seams, two gloves, no arms or legs, nothing cut off at the edges.
- Same face, colour and size as image 1.
- Her feeling is still clear when the image is shrunk to the size of a thumbnail.

## Captain Carry, the World 1 boss

An old red leather cricket ball with a white seam, grey eyebrows, a curled moustache and a tilted navy cap. He is Gully's friendly rival: proud, funny and a little too sure of himself. He is never scary or mean, and he claps when he loses. His name comes from "carry the 1".

Originals are in `art/captain-carry/`. `scripts/cut_gully.py` cuts them too, and `Rival.jsx` shows him. He looks surprised at each right answer, claps when he loses and touches his cap when he wins.

## The Times Titan, the World 2 boss

A giant of 12 soft blocks, 3 across and 4 down, so he is a times table himself. He is big, strong and gentle, and he loves showing off his tables. Like Captain Carry he is never scary or mean. He is idea 2 of task C-13, chosen by the user. He has the same three reactions as Captain Carry.

## The bosses of Worlds 3 to 10

Names, first words and losing lines live in `themes.js`. Originals are in `art/bosses/`, and `Rival.jsx` shows them. All of them are funny and a little too sure of themselves, never scary or mean. Worlds 3 to 10 have one idle picture each.

| World | Boss | Looks like | Who they are | Picture task |
| --- | --- | --- | --- | --- |
| 3 | The Splitter | an orange kit bag | Never wants to share, and always miscounts what is left over. | C-15 |
| 4 | The Prime Phantom | a purple detective ghost | Hides numbers and loves riddles. Spooky for fun, never frightening. | C-16 |
| 5 | The Slice Spinner | a pink sliced wheel | Spins the ball and always claims the biggest slice. | C-17 |
| 6 | Dotty Decimal | a yellow dot with lightning hair | Tiny, quick and giggly. Moves the decimal point when nobody looks. | C-18 |
| 7 | The Tick-Tock Tweaker | a teal alarm clock | Changes every clock in the market, and is always late. | C-19 |
| 8 | Angle Ace | an indigo triangle with a bow tie | Vain about their perfect corners. Turns to show each side. | C-20 |
| 9 | The Moneybag Marauder | a money sack | Hugs a bag of coins and cannot work out the change. | C-21 |
| 10 | The Grand Googly | a cream whirlwind with a magician hat | The last boss: grand, dramatic and a big fan of Gully. | C-22 |

Gully's stages 3 to 10 also wait for pictures (C-09 to C-11). The app shows the newest stage it has.
