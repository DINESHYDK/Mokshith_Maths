# Level Plan (`docs/LEVELS.md`)

**Goal**: take a 5th-6th class learner from digit + digit to the maths expected in Sainik School (AISSEE) and Navodaya (JNVST) Class 6 papers. There is no exam deadline; the syllabus is the benchmark.
**Detailed plan**: `docs/levels/index.html` holds every level's examples, tricks, number rules and screens. Keep both files in step.
**Status**: All 10 worlds are built (`src/engine/worlds/`, `src/components/levels/`): 100 levels, about 3,000 questions if he passes everything first time. Bosses of Worlds 2-10 still use badge stand-ins.

## Rules

1. **Untimed, except the boss.** No clock, countdown, speed score or slow-answer penalty in any level. Speed belongs to optional modes such as 60s Blitz.
2. **Goal-based promotion.** The next level opens only when the current goal is met. The next world opens when the boss is cleared.
3. **Goals.** Levels 1-9: 8 of 10 correct on the first try. World 1 boss: 36 of 45. World 2 boss: 24 of 30. Bosses of Worlds 3-9: 20 of 24. World 10, Levels 9 and 10: 20 of 25.
4. **Stars.** 1 star for meeting the goal, 2 for 90%, 3 for 100%.
5. **Missing a goal is safe.** Unlimited retries, nothing lost, and the trick is taught another way. Earlier levels always stay open.
6. **Start very easy.** Assume no prior school coverage. Each level adds one small idea and opens with 2 easy questions and ends on a winnable one.
7. **No skipping.** He plays every level fully. A Prove It shortcut was considered and rejected by the user.
8. **English only**, in short, simple sentences.

## Inside a level

Learn (trick card + 5 guided questions, unscored) -> Net practice (10, no pass mark) -> Goal match (10, scored) -> result and stars. World 1 sizes: Levels 1-5 have 25 questions, 6-8 have 35 (two practice rounds), 9 has 40, the boss has 45.

**Question types**: True/False from Level 3, practice only. Multiple choice from Level 4, at most 2 in a goal match.

**World 1 boss**: 3 innings of 15. Each skill appears at least 3 times and skills with fewer stars appear more. The clock is his own pace plus 25%. Running out of time never affects the win; beating it earns the Speed Trophy.

**World 2** (320 questions): Levels 1, 2 and 6 have 25 questions, Levels 3, 4, 5, 7 and 8 have 35, Level 9 has 40, the boss has 30 (3 innings of 10). Tables are taught in linked pairs, because one is the double of the other or shares its trick. In Level 8 the second number is 25 or less. All question types are used from Level 1.

**Worlds 3 to 9** (284 to 304 questions each): a level has 25 questions, or 35 when its skill needs more practice (`long: true`). Level 9 has 40. The boss has 24 (3 innings of 8), and each skill appears at least twice.

**World 10** (320 questions): Levels 4 to 8 mix skills from earlier worlds. Level 9 is an untimed 25-question match. Level 10, the final, is one innings of 25. It has the usual boss clock, which only decides the Speed Trophy.

**Old facts come back** (from World 2): two questions in each net practice look back. A missed fact returns after 1 day, then 3, then 7 days as he gets it right. If none is ready, the two questions come from earlier levels.

**Table Wall**: a 12 x 12 wall of table answers. Right once lights a fact, right twice turns it gold, and a miss never switches one off.

**When he is stuck**: nudge -> picture -> full working -> **Ask for Help**. Ask for Help opens a card made for a parent or older brother: the question, what he tried, and a plain explanation of the method. Asking costs nothing.

## Worlds

Level 9 is always mixed review (including earlier worlds and Nemesis facts) and level 10 is the boss, except in World 10. Each world has one Gully growth stage, and beating its boss reveals the next (see `docs/CHARACTER.md`).

| Level | 1. Gully Lane | 2. Table Nets | 3. Fair Share Ground |
| --- | --- | --- | --- |
| 1 | Digit + digit, up to 10 | Equal groups: x2, x5, x10 | Sharing: ÷2, ÷5, ÷10 |
| 2 | Digit + digit past 10 (make 10) | x4, x8 (double, double) | ÷3, ÷4, ÷6 |
| 3 | Take away within 20 | x3, x6 (double x3) | ÷7, ÷8, ÷9 |
| 4 | Hundreds, tens and ones | x9, x7 | × and ÷ fact families |
| 5 | 2-digit ± 1-digit | x11, x12 | Remainders |
| 6 | 2-digit + 2-digit | × by 10 and 100 | 2-digit ÷ 1-digit |
| 7 | 2-digit − 2-digit | 2-digit × 1-digit | 3-digit ÷ 1-digit |
| 8 | 3-digit ± 3-digit | 2-digit × 2-digit (up to 25) | Order of operations |

| Level | 4. Number Detectives | 5. Fraction Park | 6. Decimal Dash |
| --- | --- | --- | --- |
| 1 | Big numbers up to lakhs | Halves and quarters in pictures | Tenths in pictures |
| 2 | Compare and order | Name any picture fraction | Hundredths and place value |
| 3 | Rounding | Equivalent fractions | Compare decimals |
| 4 | Roman numerals | Simplest form | Add and subtract |
| 5 | Even, odd, divisibility | Compare and arrange | Multiply and divide |
| 6 | Factors and multiples | Mixed numbers | Fractions <-> decimals |
| 7 | Prime and composite | Add and subtract | Percent on a 100-grid |
| 8 | LCM and HCF | Multiply and divide | Percent of a number |

| Level | 7. Measure Market | 8. Shape Stadium | 9. Captain's Maths |
| --- | --- | --- | --- |
| 1 | Clock: hours, halves, quarters | Plane figures | Average |
| 2 | Clock: to the minute | Lines and types of angles | Unitary method |
| 3 | Time passed, 24-hour clock | Complementary, supplementary | Ratio |
| 4 | Calendar | Triangles and quadrilaterals | Proportion |
| 5 | Money | Circles | Speed, distance, time |
| 6 | Length | Perimeter | Profit and loss |
| 7 | Mass and capacity | Area | Profit and loss percent |
| 8 | Temperature | Volume of cubes and cuboids | Simple interest |

| Level | 10. Champions Cup |
| --- | --- |
| 1 | Which operation does the story need? |
| 2 | Two-step word problems |
| 3 | Estimation |
| 4 | Numbers mix |
| 5 | Fractions, decimals and percent mix |
| 6 | Measurement and shapes mix |
| 7 | Captain's maths mix |
| 8 | Everything mix |
| 9 | 25-question practice mock (untimed) |
| 10 | Champions Final, 25 questions (the clock never affects the win) |

**Puzzle Pavilion** (bonus, never blocks progress): odd one out, analogy, series, figure matching, pattern and figure completion, mirror images, embedded figures, paper folding.

## After World 10

Daily Match (10 mixed questions weighted to what he is forgetting), weekly mock with a topic report and an optional clock, seasonal kits and trophies. Streaks run from day one, and each day has a clear "done for today" finish.

## Build notes

- **Saved progress**: World 1 ids are `gully-1` to `gully-10` in `profile.worldProgress`. Old Spark Island stars stay untouched in `profile.levelProgress`.
- **Difficulty comes from the level**, not from adaptive tiers, so "3-digit + 3-digit" is the same skill for everyone.
- **Answer types**: the number pad gains one extra key when a question needs it: `/` for fractions, `.` for decimals, `:` for times. Units are shown beside the box, never typed.
- **Equal answers**: 2/4 is accepted for 1/2, unless the question asks for simplest form (`isRight` in `topics/kit.js`).
- **Syllabus check pending**: topics came from third-party listings of the AISSEE and JNVST syllabi. Verify against the official bulletins.

## Build order

1. Done: all 10 worlds.
2. Next: he plays them, and we adjust from what we see. Puzzle Pavilion and the Daily Match come after that.
