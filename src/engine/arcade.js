/**
 * The Arcade. Every game is one match: topics, how he answers, how long, and how hard. See docs/ARCADE.md.
 * Pure module.
 *
 * A match is { id, name, topics, ans, len, level }:
 *   id      a ready-made match, or null for one of his own
 *   topics  'all' (everything he has reached) or a list of skill numbers
 *   len     ['q', questions] | ['m', minutes] | ['w', wickets]
 */
import { recordNemesisAttempt } from './nemesis.js';
import { levelsOf, makeQuestion, skillOf, worldOfSkill } from './worlds/levels.js';
import { getRecord } from './worlds/progress.js';
import { paceOf } from './worlds/rounds.js';
import { WORLDS } from './worlds/themes.js';
import { shuffle } from './worlds/world1.js';

export const MATCH_LEVELS = [
  { id: 'easy', name: 'Easy', text: 'Gentle numbers' },
  { id: 'medium', name: 'Medium', text: 'A good mix' },
  { id: 'hard', name: 'Hard', text: 'Bigger numbers' },
  { id: 'grows', name: 'Grows with me', text: 'Harder as you win' },
];
export const MATCH_ANSWERS = [
  { id: 'mix', name: 'Mix' },
  { id: 'pad', name: 'Type it' },
  { id: 'choice', name: 'Pick one' },
  { id: 'truefalse', name: 'Right or wrong' },
];
export const MATCH_LENGTHS = { q: [5, 10, 20, 50], m: [1, 2, 5, 10] };
export const MATCH_NAMES = ['Table Power', 'Sunday Match', 'Six Machine', 'Lightning Nets', 'Final Over', 'Super Over', 'Street Cup', 'Power Play'];
export const MAX_SAVED = 6;
export const WICKETS = 3;
const SPRINT_PACE_MS = 10000;
const KIND_FIXED = 3; // right first tries that fix a kind of question
const MAX_BESTS = 40;
const MAX_FACTS = 40;

export const READY_MATCHES = [
  { id: 'ten', name: 'Ten Balls', text: '10 questions. No hurry.', topics: 'all', ans: 'mix', len: ['q', 10] },
  { id: 'sprint', name: '1-Minute Sprint', text: 'How many in 60 seconds?', topics: 'all', ans: 'mix', len: ['m', 1], quick: true },
  { id: 'wickets', name: 'Three Wickets', text: 'Bat until you miss 3.', topics: 'all', ans: 'mix', len: ['w', WICKETS] },
  { id: 'tf', name: 'Right or Wrong', text: '60 seconds. Is it right?', topics: 'all', ans: 'truefalse', len: ['m', 1], quick: true },
  { id: 'nets', name: 'Net Practice', text: 'Fix the ones you missed.', topics: 'all', ans: 'mix', len: ['q', 10] },
];

/** What he needs to know before the first ball. */
export function matchRules(match) {
  const [unit, n] = match.len;
  if (match.id === 'nets') return ['10 questions like the ones you missed. The numbers are new.', 'No clock. If you miss, Gully gives you a hint.', `Get a kind right ${KIND_FIXED} times and it is fixed!`];
  const secondTry = match.ans === 'truefalse' ? 'If you miss, Gully shows the answer.' : 'If you miss, take a hint and try again for 1 run.';
  const first = unit === 'q' ? [`${n} questions. No clock, so take your time.`, secondTry]
    : unit === 'm' ? [`Answer as many as you can in ${n === 1 ? '60 seconds' : `${n} minutes`}.`, 'If you miss, the clock stops while you see the answer.']
      : ['Keep batting. There is no clock.', `Each miss is a wicket. The match ends at ${n}.`];
  return [...first, 'A right answer is 4 runs. Every 3 in a row is a SIX!'];
}

const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const describeLength = ([unit, n]) => (unit === 'q' ? many(n, 'question') : unit === 'm' ? many(n, 'minute') : 'Three Wickets');

const LEVEL_OF = Object.fromEntries(WORLDS.flatMap((w) => levelsOf(w.num)).filter((l) => !l.kind).map((l) => [skillOf(l), l]));
export const topicName = (skill) => LEVEL_OF[skill].skillText;

/** "Times tables and Fractions", or how many topics when there are more than two. */
export function describeTopics(topics, open) {
  if (topics === 'all' || topics.length === open.length) return 'everything you know';
  const parts = [];
  for (const w of WORLDS) {
    const mine = open.filter((s) => worldOfSkill(s) === w.num);
    const on = mine.filter((s) => topics.includes(s));
    if (on.length && on.length === mine.length && on.length > 1) parts.push(w.topic);
    else parts.push(...on.map(topicName));
  }
  return parts.length > 2 ? many(topics.length, 'topic') : parts.join(' and ');
}

/** Topics the Arcade may ask: only levels he has opened on the map. A new player has the first one. */
export function openSkills(worldProgress) {
  const all = WORLDS.flatMap((w) => levelsOf(w.num)).filter((l) => !l.kind);
  const open = worldProgress?.unlockAll ? all : all.filter((l) => { const r = getRecord(worldProgress, l.id); return r.stars > 0 || r.plays > 0; });
  return (open.length ? open : all.slice(0, 1)).map(skillOf);
}

const hasSecondTry = (q) => q.input === 'pad' || (q.input === 'choice' && q.options.length > 2);

/** Formats that lead to each way of answering. World 1 and 2 have a few more kinds of sum. */
function formatFor(skill, ans, rng) {
  if (ans === 'choice' || ans === 'truefalse') return ans;
  const roll = rng();
  const world = worldOfSkill(skill);
  if (ans === 'mix' && roll < 0.2) return 'choice';
  if (ans === 'mix' && roll < 0.32 && (world > 1 || skill >= 3)) return 'truefalse';
  if (world <= 2 && roll > 0.85) return 'story';
  if (world <= 2 && roll > 0.7 && skill < 17) return 'missing';
  return 'straight';
}

/** A long match on a small topic can use every fact up. Then only the newest ones stay out, so it never runs dry. */
function ask(options) {
  const recent = [...options.exclude];
  for (const keep of [30, 4, 1]) {
    try {
      return makeQuestion({ ...options, exclude: new Set(recent.slice(-keep)) });
    } catch { /* try again with more allowed */ }
  }
  return makeQuestion({ ...options, format: 'straight', exclude: new Set() });
}

function tryQuestion({ skill, ans, difficulty, exclude, rng, id, tries = 12 }) {
  const newest = new Set([...exclude].slice(-4));
  for (let i = 0; i < tries; i += 1) {
    // Some topics have only a few questions of one answer type. Repeats come back first, then other levels.
    const late = i / tries;
    const q = ask({ skill, format: formatFor(skill, ans, rng), difficulty: late < 0.7 ? difficulty : 1 + (i % 3), exclude: late < 0.4 ? exclude : newest, rng, id });
    if (ans === 'mix' || q.input === ans) return q;
  }
  return null;
}

const answerable = {};
/** Can this topic be asked this way? Some never can, such as "Which is bigger?" as a typed answer. */
export function canAsk(skill, ans) {
  if (ans === 'mix') return true;
  const key = `${skill}:${ans}`;
  if (answerable[key] === undefined) {
    let seed = 11;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    answerable[key] = Boolean(tryQuestion({ skill, ans, difficulty: 2, exclude: new Set(), rng, id: 'try', tries: 30 }));
  }
  return answerable[key];
}

/** The topics a match can use for this player. */
export function matchTopics(match, open) {
  const mine = match.topics === 'all' ? open : match.topics.filter((s) => open.includes(s));
  const can = mine.filter((s) => canAsk(s, match.ans));
  const quick = match.quick ? can.filter((s) => paceOf(s) <= SPRINT_PACE_MS) : can;
  return quick.length ? quick : can;
}

/** A kind of question: the topic, and the type of question inside it. */
export const kindOf = (fact) => (fact.type ? `${fact.skill}:${fact.type}` : String(fact.skill));

/** Kinds of question he has missed, each with its missed facts. `open` leaves out topics he cannot play now. */
export function missedKinds(levelFacts = [], open = null) {
  const kinds = new Map();
  for (const f of levelFacts) if (f.skill && (!open || open.includes(f.skill))) kinds.set(kindOf(f), [...(kinds.get(kindOf(f)) ?? []), f]);
  return [...kinds].map(([key, facts]) => ({ key, skill: facts[0].skill, facts }));
}

const isTable = (skill) => skill >= 11 && skill <= 15;

/** Same kind, new numbers. Times tables are known by heart, so there the exact pair comes back too. */
function kindQuestion(kind, { difficulty, exclude, rng, id }) {
  const fact = isTable(kind.skill) ? kind.facts.find((f) => f.op && !exclude.has(f.factKey)) : null;
  if (fact) return makeQuestion({ skill: kind.skill, fact, difficulty, exclude, rng, id });
  let q;
  for (let i = 0; i < 60; i += 1) {
    q = ask({ skill: kind.skill, format: i % 3 ? 'straight' : 'choice', difficulty, exclude, rng, id });
    if (kindOf(q.fact) === kind.key || !q.fact.type) return q;
  }
  return q;
}

/** How hard the next question is, 1 to 3. Every match starts easy, and one with a set number of questions ends easy. */
export function nextDifficulty(level, results, rng = Math.random, total = Infinity) {
  const n = results.length;
  if (n + 1 === total) return level === 'hard' ? 2 : 1;
  if (level === 'grows') {
    let step = 2; // two right answers in a row go up, a miss goes down
    results.forEach((r, i) => {
      if (!r.first) step -= 1;
      else if (results[i - 1]?.first) step += 0.5;
      step = Math.min(6, Math.max(2, step));
    });
    return Math.min(3, Math.floor(step / 2));
  }
  if (n < 2) return level === 'hard' ? 2 : 1;
  const mix = { easy: [1, 1, 1, 2], medium: [1, 2, 2, 3], hard: [2, 3, 3, 3] }[level] ?? [1, 2, 2, 3];
  return mix[Math.floor(rng() * mix.length)];
}

/** Hands out the questions of one match, one at a time, so a long match never repeats the same few. */
export function dealMatch({ match, open, levelFacts = [], rng = Math.random }) {
  const kinds = match.id === 'nets' ? missedKinds(levelFacts, open) : [];
  const pool = kinds.length ? kinds : matchTopics(match, open);
  const recent = [];
  let deck = [];
  let last = null;
  let count = 0;
  return (results = []) => {
    if (!deck.length) deck = shuffle(pool, rng);
    const at = Math.max(0, deck.findIndex((x) => x !== last));
    [last] = deck.splice(at, 1);
    count += 1;
    const options = { difficulty: nextDifficulty(match.level, results, rng, match.len[0] === 'q' ? match.len[1] : Infinity), exclude: new Set(recent), rng, id: `match-${count}` };
    const q = kinds.length ? kindQuestion(last, options) : tryQuestion({ skill: last, ans: match.ans, ...options, tries: 240 }) ?? ask({ skill: last, ...options });
    recent.push(q.factKey);
    if (recent.length > 30) recent.shift();
    return { ...q, secondTry: match.len[0] === 'q' && hasSecondTry(q) };
  };
}

/** Runs for one question. `row` is how many first-try answers in a row, with this one. */
export function runsFor({ right, first, row }) {
  if (!right) return 0;
  if (!first) return 1;
  return row % 3 === 0 ? 6 : 4;
}

/** Best scores are kept apart for every setup, so they are always fair. */
export function matchKey(match) {
  const topics = match.topics === 'all' ? 'all' : [...match.topics].sort((a, b) => a - b).join('.');
  return `${match.id ?? `my:${topics}:${match.ans}:${match.len.join('')}`}|${match.level}`;
}

/** Same setup, whatever the level and name. */
export const sameMatch = (a, b) => matchKey({ ...a, level: '' }) === matchKey({ ...b, level: '' });

export function scoreMatch(results) {
  let row = 0;
  let longest = 0;
  for (const r of results) {
    row = r.first ? row + 1 : 0;
    longest = Math.max(longest, row);
  }
  return {
    runs: results.reduce((sum, r) => sum + r.runs, 0),
    ms: results.reduce((sum, r) => sum + r.responseMs, 0),
    firsts: results.filter((r) => r.first).length,
    longest,
  };
}

/** Counts a finished match. Returns the new `arcade` data, the new missed facts, and what to celebrate. */
export function finishMatch({ arcade, levelFacts = [], match, name, results, nowIso = new Date().toISOString() }) {
  const score = scoreMatch(results);
  const key = matchKey(match);
  const old = arcade.bests[key];
  const counts = match.id !== 'nets';
  const isBest = counts && score.runs > 0 && (!old || score.runs > old.runs || (match.len[0] === 'q' && score.runs === old.runs && score.ms < old.ms));

  let { bests } = arcade;
  if (counts) {
    bests = { ...bests, [key]: {
      name,
      runs: isBest ? score.runs : old?.runs ?? 0,
      ms: isBest ? score.ms : old?.ms ?? 0,
      longest: Math.max(old?.longest ?? 0, score.longest),
      plays: (old?.plays ?? 0) + 1,
      log: [...(old?.log ?? []), score.runs].slice(-10),
      at: nowIso,
    } };
    const spare = Object.entries(bests).filter(([k]) => k.startsWith('my:')).sort((a, b) => a[1].at.localeCompare(b[1].at));
    while (Object.keys(bests).length > MAX_BESTS && spare.length > 1) delete bests[spare.shift()[0]];
  }

  const topics = { ...arcade.topics };
  const kinds = { ...arcade.kinds };
  const known = new Set(missedKinds(levelFacts).map((k) => k.key));
  const fixed = [];
  let facts = levelFacts;
  for (const r of results) {
    const t = topics[r.skill] ?? { n: 0, right: 0, ms: 0 };
    topics[r.skill] = { n: t.n + 1, right: t.right + Number(r.first), ms: t.ms + r.responseMs };

    const kind = kindOf({ ...r.fact, skill: r.skill });
    if (r.first && known.has(kind)) {
      kinds[kind] = (kinds[kind] ?? 0) + 1;
      if (kinds[kind] >= KIND_FIXED) {
        delete kinds[kind];
        known.delete(kind);
        fixed.push(kind);
        facts = facts.filter((f) => kindOf(f) !== kind);
        continue;
      }
    }
    if (!r.fact.op && !r.fact.v) continue; // place value questions are not kept, as on the map
    facts = recordNemesisAttempt(facts, { ...r.fact, factKey: r.fact.v ? r.factKey : undefined, correctFirstTry: r.first, responseMs: 0 }, nowIso)
      .nemesisFacts.map((f) => (f.skill ? f : { ...r.fact, ...f, skill: r.skill }));
    if (!r.first) {
      known.add(kind);
      delete kinds[kind];
    }
  }

  return {
    arcade: { ...arcade, bests, topics, kinds },
    levelFacts: facts.slice(-MAX_FACTS),
    outcome: { ...score, isBest, before: old?.runs ?? null, beforeMs: old?.ms ?? null, fixed },
  };
}

/** Topics with enough answers to judge, strongest first. */
export function rankTopics(topics = {}) {
  return Object.entries(topics)
    .filter(([, t]) => t.n >= 5)
    .map(([skill, t]) => ({ skill: Number(skill), percent: Math.round((t.right / t.n) * 100), n: t.n }))
    .sort((a, b) => b.percent - a.percent || b.n - a.n);
}
