/**
 * Small totals for each day, for the Coach page:
 * { '2026-12-24': { rounds: 4, ms: 312000, worlds: { 2: [30, 27] }, skills: { 14: [12, 9] } } }.
 * Each pair is [questions, right on the first try]. `recentSessions` cannot answer this, as it keeps only 30 rounds.
 * Days from before topics and time were counted have only `rounds` and `worlds`.
 */
import { worldOfSkill } from './worlds/levels.js';

const KEEP_DAYS = 35;
const LONGEST_MS = 60_000; // a phone left on a question is not practice

const plus = ([n, right] = [0, 0], isRight) => [n + 1, right + Number(isRight)];

/** `answers` is a list of { skill, right }, and `times` how long each question took. Lessons count as a round, but give no answers here. */
export function countDay(days = {}, today, answers, times = []) {
  const day = days[today] ?? { rounds: 0, worlds: {} };
  const worlds = { ...day.worlds };
  const skills = { ...day.skills };
  for (const { skill, right } of answers) {
    const world = worldOfSkill(skill);
    worlds[world] = plus(worlds[world], right);
    skills[skill] = plus(skills[skill], right);
  }
  const ms = times.reduce((sum, t) => sum + Math.min(LONGEST_MS, t || 0), day.ms ?? 0);
  return keepNewest({ ...days, [today]: { rounds: day.rounds + 1, ms, worlds, skills } });
}

const keepNewest = (days) => Object.fromEntries(Object.entries(days).sort().slice(-KEEP_DAYS));

function joinPairs(a = {}, b = {}) {
  const all = { ...a };
  for (const [key, pair] of Object.entries(b)) if (!all[key] || pair[0] > all[key][0]) all[key] = pair;
  return all;
}

/** Two phones. The bigger count wins, as adding them would count synced rounds twice. */
export function joinDays(a = {}, b = {}) {
  const all = { ...a };
  for (const [key, day] of Object.entries(b)) {
    const old = all[key];
    all[key] = old
      ? { rounds: Math.max(old.rounds, day.rounds), ms: Math.max(old.ms ?? 0, day.ms ?? 0), worlds: joinPairs(old.worlds, day.worlds), skills: joinPairs(old.skills, day.skills) }
      : day;
  }
  return keepNewest(all);
}
