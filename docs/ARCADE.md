# Arcade

**Status**: built. The rules are in `src/engine/arcade.js`, the screens in `src/components/arcade/`.

## What was wrong before

- The three games use an older question maker with only `+`, `-` and `×`. The map has 80 topics.
- He cannot choose anything except Chill, Normal or Turbo.
- What he learns or misses on the map never reaches the Arcade, and the other way round.
- Only one best is kept per game. The True / False best is saved but never shown.
- Three separate game screens, so every fix must be made three times.

## The idea

**The map is where he learns. The Arcade is where he plays with what he has learned.** Every game is one "match" made of four choices: topics, answer type, length and level. Ready-made matches fill in the choices for him. In My Match he picks them himself. One screen plays them all.

## Choosing a match

1. The Arcade tab shows My Match, saved matches and the ready-made ones. There is no level choice here.
2. Tapping one opens two pages. First how it works, in three short lines, then Next. Then how hard, on a speedometer with Easy, Medium and Hard (`PaceMeter.jsx`), then Play. Grows with me is a switch under it, because it is not harder than Hard. The last level is remembered.
3. My Match asks for topics, answers and length first, then opens the same two pages.

## Ready-made matches

| Match | Rules | Best score |
| --- | --- | --- |
| **Ten Balls** | 10 questions, no countdown | Most runs, then the fastest time |
| **1-Minute Sprint** | As many as he can in 60 seconds. Only topics with quick answers | Most runs |
| **Three Wickets** | Keeps going until 3 misses | Most runs |
| **Right or Wrong** | 60 seconds of "is this right?" | Most runs |
| **Net Practice** | 10 questions of the **kinds** he missed, on the map or here. No clock, hints on | None. It shows how many kinds he fixed |

**Net Practice repeats the kind of question, not the same numbers.** If he misses `3/5 + 1/5`, he gets other fraction sums like `2/7 + 4/7`, so he learns the method instead of remembering an answer. Times tables are the one exception: if he misses `7 × 8`, that exact pair also comes back (sometimes as `8 × 7` or `56 ÷ 8`), because those are meant to be known by heart. A kind is fixed after he gets it right the first time in 3 different questions.

They use every topic he has reached on the map. A new player gets World 1's first topic, so the Arcade is never empty.

## My Match

One page, big buttons, with a line at the bottom that says the match in words: "10 questions on Times tables and Fractions. Medium."

1. **Topics**: the worlds as cards. Tap one for all its topics, or open it to pick single topics. Topics he has not reached are dark, with "Reach World 5 to open". Also "Everything" and "Surprise me".
2. **How to answer**: Type it, Pick one, Right or wrong, or Mix. A choice that the picked topics cannot make is switched off.
3. **How long**: 5, 10, 20 or 50 questions; 1, 2, 5 or 10 minutes; or Three Wickets.

He can save up to 6 matches, and change or delete them. He picks a name from a list, so the phone keyboard never opens. The last setup is remembered.

## Scoring in runs

| What happens | Runs |
| --- | --- |
| Right the first time | 4 |
| Every third one in a row | 6 (the map already says "SIX! 3 in a row!") |
| Right on the second try (matches counted in questions). Not for right-or-wrong questions, where the other button would always be correct | 1 |
| Miss | 0. A run is never taken away |

- Being fast already gives more questions in a timed match, so there are no extra speed points and no reason to guess.
- In a timed match, a miss shows the right answer for about a second with the clock stopped, then moves on. When the questions are counted, the first miss gives the usual hint and a second try. In Three Wickets a miss is a wicket, and he sees the answer with its working.
- When the time is up he still finishes the ball he is on, so a match never stops in the middle of a sum.
- This settles the open question in `docs/EFFECTS.md`: timed games have **no minus points**.
- A new best is celebrated. A lower score is never called a loss.

## Best scores

- Each ready-made match and level has its own best. Each saved match has its own, and it starts again if its topics, answers, length or level change, so scores are always fair.
- Saved for each: best runs, time for that best, longest run of right answers, date, times played and the last 10 scores.
- Saved for each topic: questions played, how many were right the first time, and usual speed.
- A **Scoreboard** page shows all of it: his bests, a small line of recent scores, strongest topics, and "try this next" topics with a Play button.
- The match shows "12 runs to beat your best" while he plays.
- Old bests stay in the saved data but are not shown, because they came from a different kind of question.

## How it joins the rest of the game

- Reaching a new topic on the map opens it here.
- One shared list of the kinds of questions he misses, with the exact pair kept for times tables. A miss here comes back in map practice, and the other way round. It replaces the separate `nemesisFacts` and `levelFacts`.
- Right times-table answers light up the Table Wall.
- Matches count for the day streak, daily goal and Brain Score (1 for each right first try, as on the map).
- **The Arcade never gives stars or opens worlds**, so nobody can skip the learning.
- Gully plays at the stage she has reached, with that world's ground behind her.
- Arcade answers count in the daily totals of the Coach dashboard (`/coach`), by world.

## Later, if he likes it

- Today's Match: the same five questions for everyone each day, with a streak.
- Boss Rematch: play a beaten boss again for runs.
- Friends' scores, once there are logins.
