/** Worlds 3 to 10: turns each world's topic list into levels, lessons and pace. */
import { WORLDS } from '../themes.js';
import { WORLD_3 } from './world3.js';
import { WORLD_4 } from './world4.js';
import { WORLD_5 } from './world5.js';
import { WORLD_6 } from './world6.js';
import { WORLD_7 } from './world7.js';
import { WORLD_8 } from './world8.js';
import { WORLD_9 } from './world9.js';
import { WORLD_10 } from './world10.js';
import { steps } from './kit.js';

const TOPICS = { 3: WORLD_3, 4: WORLD_4, 5: WORLD_5, 6: WORLD_6, 7: WORLD_7, 8: WORLD_8, 9: WORLD_9, 10: WORLD_10 };
const X = [50, 26, 46, 73, 54, 27, 46, 74, 54, 50];
const capital = (s) => s[0].toUpperCase() + s.slice(1);

/** The topic behind a skill number, or undefined for Worlds 1 and 2. */
export const topicOf = (skill) => TOPICS[Math.floor((skill - 1) / 10) + 1]?.[(skill - 1) % 10];

function levelsFor(num) {
  const { id, boss } = WORLDS[num - 1];
  const last = num === 10;
  const list = [
    ...TOPICS[num].map((t) => ({
      title: t.title,
      skillText: t.skillText,
      rounds: t.long || t.mix ? ['learn', 'practice', 'practice', 'goal'] : ['learn', 'practice', 'goal'],
      ...(t.mix ? { mix: true } : {}),
    })),
    last
      ? { title: 'Practice Match', skillText: '25 questions, no clock', kind: 'mixed', rounds: ['practice', 'goal'], goalSize: 25 }
      : { title: 'Mixed Nets', skillText: 'This world, plus older tricks', kind: 'mixed', rounds: ['practice', 'practice', 'practice', 'goal'] },
    last
      ? { title: capital(boss.name), skillText: 'The final', kind: 'boss', inningsSize: 25, rounds: ['innings'] }
      : { title: capital(boss.name), skillText: 'The boss match', kind: 'boss', inningsSize: 8, rounds: ['innings', 'innings', 'innings'] },
  ];
  return list.map((l, i) => ({ world: num, id: `${id}-${i + 1}`, num: i + 1, ...l, xPct: X[i] }));
}

export const TOPIC_LEVELS = Object.fromEntries(Object.keys(TOPICS).map((n) => [n, levelsFor(Number(n))]));

function matchLessons(num) {
  const { boss, topic } = WORLDS[num - 1];
  const last = num === 10;
  const mixed = {
    first: [
      last
        ? { title: 'A full practice match', text: 'First 10 questions to warm up. Then 25 questions with no clock. Get 20 right to pass.', visual: { type: 'big', value: '25', label: 'questions, no clock' } }
        : { title: 'Pick your trick', text: `${topic}, all mixed up. A few older sums are back too.`, visual: steps('Read it slowly', 'What is it asking?', 'Pick the trick that fits') },
      { title: 'Check before you go', text: 'Look at your answer for one second. Does its size make sense?', visual: steps('Right unit?', 'Too big or too small?', 'Happy? Play on!') },
    ],
    again: [{ title: 'Slow down and sort', text: 'Use Hint whenever you want to in practice. A picture often shows the way.', visual: steps('Say the question in your own words', 'Draw it', 'Do one step at a time') }],
  };
  const bossRounds = {
    first: [
      {
        title: `Meet ${boss.name}!`,
        text: last ? 'This is the final. 25 questions from everything you have learned.' : 'This match has 3 innings with 8 questions each. You can rest between them.',
        visual: { type: 'rival', world: num, say: boss.say },
      },
      { title: 'How to win', text: `Get 20 of the ${last ? 25 : 24} right on the first try. You can use paper.`, visual: { type: 'big', value: '20', label: `out of ${last ? 25 : 24} to win` } },
      { title: 'The clock is a bonus', text: 'Beat it to earn the Speed Trophy. If it runs out, just keep playing. You can still win!', visual: { type: 'big', value: '🏆', label: 'Speed Trophy' } },
    ],
    again: [{ title: 'Team talk', text: 'Practise the tricky parts first. Then play again.', visual: steps('Practise 10 questions', 'Start a fresh match') }],
  };
  return { [(num - 1) * 10 + 9]: mixed, [(num - 1) * 10 + 10]: bossRounds };
}

/** Lesson pages, keyed by skill number. */
export const TOPIC_CONCEPTS = Object.assign(
  {},
  ...Object.entries(TOPICS).map(([n, list]) => ({
    ...Object.fromEntries(list.map((t, i) => [(n - 1) * 10 + i + 1, { first: t.first, again: t.again }])),
    ...matchLessons(Number(n)),
  }))
);

/** Starting pace in milliseconds, keyed by skill number. */
export const TOPIC_PACE = Object.fromEntries(
  Object.entries(TOPICS).flatMap(([n, list]) => list.map((t, i) => [(n - 1) * 10 + i + 1, t.pace * 1000]))
);
