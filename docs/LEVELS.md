# Level Plan (`docs/LEVELS.md`)

**Goal**: take a 5th-6th class learner from digit + digit to the maths expected in Sainik School (AISSEE) and Navodaya (JNVST) Class 6 papers. There is no exam deadline; the syllabus is the benchmark.
**Detailed plan**: `docs/levels/index.html` holds every level's examples, tricks, number rules and screens. It is awaiting the user's review; keep both files in step.
**Status**: World 1 is built (`src/engine/worlds/`, `src/components/levels/`). Worlds 2-10 are planned.

## Rules

1. **Untimed, except the boss.** No clock, countdown, speed score or slow-answer penalty in any level. Speed belongs to optional modes such as 60s Blitz.
2. **Goal-based promotion.** The next level opens only when the current goal is met. The next world opens when the boss is cleared.
3. **Goals.** Levels 1-9: 8 of 10 correct on the first try. World 1 boss: 36 of 45. Other bosses (draft): 12 of 15. World 10 mocks: 20 of 25.
4. **Stars.** 1 star for meeting the goal, 2 for 90%, 3 for 100%.
5. **Missing a goal is safe.** Unlimited retries, nothing lost, and the trick is taught another way. Earlier levels always stay open.
6. **Start very easy.** Assume no prior school coverage. Each level adds one small idea and opens with 2 easy questions and ends on a winnable one.
7. **No skipping.** He plays every level fully. A Prove It shortcut was considered and rejected by the user.
8. **English only**, in short, simple sentences.

## Inside a level

Learn (trick card + 5 guided questions, unscored) -> Net practice (10, no pass mark) -> Goal match (10, scored) -> result and stars. World 1 sizes: Levels 1-5 have 25 questions, 6-8 have 35 (two practice rounds), 9 has 40, the boss has 45.

**Question types**: True/False from Level 3, practice only. Multiple choice from Level 4, at most 2 in a goal match.

**World 1 boss**: 3 innings of 15. Each skill appears at least 3 times and skills with fewer stars appear more. The clock is his own pace plus 25%. Running out of time never affects the win; beating it earns the Speed Trophy.

**When he is stuck**: nudge -> picture -> full working -> **Ask for Help**. Ask for Help opens a card made for a parent or older brother: the question, what he tried, and a plain explanation of the method. Asking costs nothing.

## Worlds

Level 9 is always mixed review (including earlier worlds and Nemesis facts) and level 10 is the boss, except in World 10. Each world has one Gully growth stage, and beating its boss reveals the next (see `docs/CHARACTER.md`).

| Level | 1. Gully Lane | 2. Table Nets | 3. Fair Share Ground |
| --- | --- | --- | --- |
| 1 | Digit + digit, up to 10 | Equal groups: x2, x5, x10 | Sharing: ÷2, ÷5, ÷10 |
| 2 | Digit + digit past 10 (make 10) | x3, x4 | ÷3, ÷4, ÷6 |
| 3 | Take away within 20 | x6, x9 trick | ÷7, ÷8, ÷9 |
| 4 | Hundreds, tens and ones | x7, x8 | × and ÷ fact families |
| 5 | 2-digit ± 1-digit | x11, x12 | Remainders |
| 6 | 2-digit + 2-digit | × by 10 and 100 | 2-digit ÷ 1-digit |
| 7 | 2-digit − 2-digit | 2-digit × 1-digit | 3-digit ÷ 1-digit |
| 8 | 3-digit ± 3-digit | 2-digit × 2-digit | Order of operations |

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
| 10 | Champions Final, 25 questions (untimed) |

**Puzzle Pavilion** (bonus, never blocks progress): odd one out, analogy, series, figure matching, pattern and figure completion, mirror images, embedded figures, paper folding.

## After World 10

Daily Match (10 mixed questions weighted to what he is forgetting), weekly mock with a topic report and an optional clock, seasonal kits and trophies. Streaks run from day one, and each day has a clear "done for today" finish.

## Build notes

- **Saved progress**: World 1 ids are `gully-1` to `gully-10` in `profile.worldProgress`. Old Spark Island stars stay untouched in `profile.levelProgress`.
- **Difficulty comes from the level**, not from adaptive tiers, so "3-digit + 3-digit" is the same skill for everyone.
- **Answer types to add**: fraction input and pictures (5), decimal key (6), clock face (7), shape diagrams (8).
- **Answer checking**: questions with typed units, fractions or equivalents need more than Instant-Match.
- **Syllabus check pending**: topics came from third-party listings of the AISSEE and JNVST syllabi. Verify against the official bulletins.

## Build order

1. World 1 complete: goals, trick cards, stepped hints, Ask for Help. He plays it.
2. Adjust from what we see, then Worlds 2-3 on the same number pad.
3. Worlds 4-10, adding each answer type as its world needs it.
