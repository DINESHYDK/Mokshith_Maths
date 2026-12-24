/** Turns the players' saves into what the Coach page says. Pure, with tests. */
import { WORLDS } from '../engine/worlds/themes.js';
import { levelsOf, skillOf } from '../engine/worlds/levels.js';

const ENOUGH = 8; // answers before a topic or a week is judged
const HARD = 75; // under this percent, a topic is worth helping with
const STRONG = 85;
const QUIET_DAYS = 3;

const keyOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const dayBefore = (now, n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
const percentOf = (n, right) => (n ? Math.round((right / n) * 100) : null);
/** Each topic by skill number, in the words the player sees. */
export const TOPICS = Object.fromEntries(WORLDS.flatMap((w) => levelsOf(w.num).filter((l) => !l.kind && !l.mix).map((l) => [skillOf(l), { name: l.skillText, world: w.num }])));

// A save comes from a player's phone, so nothing in it is trusted to have the right shape.
const count = (x) => (Number.isFinite(x) && x > 0 ? x : 0);
const pairs = (x) => Object.entries(x && typeof x === 'object' ? x : {}).filter(([, p]) => Array.isArray(p)).map(([k, [n, right]]) => [k, count(n), Math.min(count(n), count(right))]);

function readDay(day) {
  const worlds = pairs(day?.worlds);
  return {
    rounds: count(day?.rounds),
    minutes: count(day?.ms) / 60_000,
    questions: worlds.reduce((sum, [, n]) => sum + n, 0),
    right: worlds.reduce((sum, [, , r]) => sum + r, 0),
    skills: pairs(day?.skills),
  };
}

function sumDays(days) {
  const total = { days: 0, rounds: 0, minutes: 0, questions: 0, right: 0 };
  for (const d of days) {
    total.days += Number(d.rounds > 0);
    for (const k of ['rounds', 'minutes', 'questions', 'right']) total[k] += d[k];
  }
  return { ...total, minutes: Math.round(total.minutes), percent: percentOf(total.questions, total.right) };
}

/** Four weeks and the one he is in, Monday first. Days still to come are null. */
function calendarOf(dayAt, now) {
  const monday = (now.getDay() + 6) % 7;
  return Array.from({ length: 5 }, (_, row) => Array.from({ length: 7 }, (_, col) => {
    const ago = monday + (4 - row) * 7 - col;
    if (ago < 0) return null;
    const date = dayBefore(now, ago);
    return { key: keyOf(date), date, today: ago === 0, ...sumDays([dayAt(ago)]) };
  }));
}

/** Topics with many first-try misses, or with the same question missed again and again. */
function topicsOf(days, facts) {
  const seen = {};
  for (const day of days) for (const [skill, n, right] of day.skills) {
    const old = seen[skill] ?? [0, 0];
    seen[skill] = [old[0] + n, old[1] + right];
  }
  const missed = facts.filter((f) => TOPICS[f?.skill] && count(f.misses)).map((f) => ({ display: String(f.display ?? '').slice(0, 60), skill: f.skill, misses: count(f.misses) }));
  const all = Object.entries(TOPICS).map(([skill, topic]) => {
    const [n, right] = seen[skill] ?? [0, 0];
    return { skill: Number(skill), ...topic, questions: n, right, percent: n >= ENOUGH ? percentOf(n, right) : null, missed: missed.filter((f) => f.skill === Number(skill)).slice(0, 4) };
  });
  const again = (t) => t.missed.some((f) => f.misses > 1);
  // A question missed again and again is the easiest thing to help with, so it weighs a lot.
  const need = (t) => 100 - (t.percent ?? 100) + 12 * Math.max(0, ...t.missed.map((f) => f.misses));
  const weak = (t) => t.percent !== null && t.percent < HARD;
  return {
    help: all.filter((t) => weak(t) || again(t)).sort((a, b) => need(b) - need(a)).slice(0, 3),
    strong: all.filter((t) => t.percent >= STRONG && !again(t)).sort((a, b) => b.percent - a.percent || b.questions - a.questions).slice(0, 4),
  };
}

function journeyOf(levels) {
  const starsOf = (l) => count(levels?.[l.id]?.[0]);
  const worlds = WORLDS.map((w) => {
    const list = levelsOf(w.num);
    return { num: w.num, title: w.title, topic: w.topic, stars: list.reduce((sum, l) => sum + starsOf(l), 0), outOf: list.length * 3, done: starsOf(list.at(-1)) > 0 };
  });
  const at = worlds.find((w) => !w.done) ?? null;
  const level = at ? levelsOf(at.num).find((l) => !starsOf(l)) : null;
  return {
    worlds: worlds.map((w) => ({ ...w, state: w.done ? 'done' : w === at ? 'now' : 'later' })),
    now: level ? { world: at.num, title: at.title, level: level.num, skill: level.kind ? null : skillOf(level), name: level.kind === 'boss' ? 'The boss match' : level.skillText, tries: count(levels?.[level.id]?.[1]) } : null,
  };
}

/** The one thing worth knowing first, or null when all is well. */
function lookAt({ lastPlayed, ago, week, now }) {
  if (!lastPlayed) return { kind: 'new', text: 'Has not played yet' };
  if (now?.tries >= 2) return { kind: 'stuck', text: `Stuck on level ${now.level} of ${now.title}: ${now.tries} tries` };
  if (week.questions >= 20 && week.percent < 60) return { kind: 'hard', text: 'Finding this week hard' };
  if (ago >= QUIET_DAYS) return { kind: 'quiet', text: `No practice for ${ago} days` };
  return null;
}

export function readPlayer(player, now = new Date()) {
  const days = player.days && typeof player.days === 'object' ? player.days : {};
  const dayAt = (ago) => readDay(days[keyOf(dayBefore(now, ago))]);
  const list = Array.from({ length: 28 }, (_, ago) => dayAt(ago));
  const played = Object.keys(days).filter((k) => /^\d{4}-\d\d-\d\d$/.test(k) && readDay(days[k]).rounds).sort();
  const lastPlayed = [played.at(-1), player.streak?.lastPlayedDate].filter((x) => typeof x === 'string').sort().at(-1) ?? null;
  const ago = lastPlayed ? Math.max(0, Math.round((dayBefore(now, 0) - new Date(`${lastPlayed}T00:00`)) / 86_400_000)) : null;
  const week = sumDays(list.slice(0, 7));
  const journey = journeyOf(player.levels);
  return {
    name: player.name,
    synced: player.synced,
    lastPlayed,
    ago,
    // One missed day can be saved by his shield, so a streak is over only after two.
    streak: ago !== null && ago <= 2 ? count(player.streak?.current) : 0,
    week,
    before: sumDays(list.slice(7, 14)),
    dots: list.slice(0, 7).map((d) => d.rounds > 0).reverse(),
    calendar: calendarOf(dayAt, now),
    ...topicsOf(list, Array.isArray(player.facts) ? player.facts : []),
    ...journey,
    stars: journey.worlds.reduce((sum, w) => sum + w.stars, 0),
    look: lookAt({ lastPlayed, ago, week, now: journey.now }),
  };
}

const ORDER = { stuck: 0, hard: 1, quiet: 2, new: 4 };
/** Players who need a look come first, then whoever played last. */
export const readPlayers = (players, now) =>
  players.map((p) => readPlayer(p, now)).sort((a, b) => (ORDER[a.look?.kind] ?? 3) - (ORDER[b.look?.kind] ?? 3) || (b.lastPlayed ?? '').localeCompare(a.lastPlayed ?? '') || a.name.localeCompare(b.name));

export const FILTERS = [
  { id: 'all', name: 'Everyone', has: () => true },
  { id: 'look', name: 'Need a look', has: (p) => Boolean(p.look) && p.look.kind !== 'new' },
  { id: 'week', name: 'Played this week', has: (p) => p.week.days > 0 },
  { id: 'new', name: 'Not started', has: (p) => p.look?.kind === 'new' },
];

export const playedWhen = (ago) => (ago === null ? 'Not played yet' : ago === 0 ? 'Played today' : ago === 1 ? 'Played yesterday' : `Last played ${ago} days ago`);

/** In words, as a number alone does not say if it is good. The game is made for about 80%. */
export function howItGoes(week, before) {
  if (week.questions < ENOUGH) return { word: 'Not enough answers yet', note: 'It needs a few more questions this week.' };
  const word = week.percent >= STRONG ? 'Going very well' : week.percent >= 70 ? 'Going well' : 'Finding it hard';
  const change = before.questions >= ENOUGH ? week.percent - before.percent : 0;
  const note = change >= 5 ? `Up from ${before.percent}% the week before.` : change <= -5 ? `${before.percent}% the week before. New topics often do this.` : 'About 80% is just right for learning.';
  return { word, note };
}

export function timeAgo(iso, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'} ago`;
}
