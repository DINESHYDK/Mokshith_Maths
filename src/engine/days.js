/**
 * Small totals for each day, for the Coach dashboard: { '2026-12-24': { rounds: 4, worlds: { 2: [30, 27] } } }.
 * Each world has [questions, right on the first try]. `recentSessions` cannot answer this, as it keeps only 30 rounds.
 */
import { worldOfSkill } from './worlds/levels.js';

const KEEP_DAYS = 35;

/** `answers` is a list of { skill, right }. Lessons count as a round, but give no answers here. */
export function countDay(days = {}, today, answers) {
  const day = days[today] ?? { rounds: 0, worlds: {} };
  const worlds = { ...day.worlds };
  for (const { skill, right } of answers) {
    const world = worldOfSkill(skill);
    const [n, r] = worlds[world] ?? [0, 0];
    worlds[world] = [n + 1, r + Number(right)];
  }
  return keepNewest({ ...days, [today]: { rounds: day.rounds + 1, worlds } });
}

const keepNewest = (days) => Object.fromEntries(Object.entries(days).sort().slice(-KEEP_DAYS));

/** Two phones. The bigger count wins, as adding them would count synced rounds twice. */
export function joinDays(a = {}, b = {}) {
  const all = { ...a };
  for (const [key, day] of Object.entries(b)) {
    const old = all[key];
    if (!old) { all[key] = day; continue; }
    const worlds = { ...old.worlds };
    for (const [w, pair] of Object.entries(day.worlds)) if (!worlds[w] || pair[0] > worlds[w][0]) worlds[w] = pair;
    all[key] = { rounds: Math.max(old.rounds, day.rounds), worlds };
  }
  return keepNewest(all);
}
