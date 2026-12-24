/** Turns the players' saves into the numbers on the Coach dashboard. Pure, with tests. */
import { WORLDS } from '../engine/worlds/themes.js';
import { levelsOf } from '../engine/worlds/levels.js';

const keyOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const dayBefore = (now, n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
const percent = ([n, right]) => (n ? Math.round((right / n) * 100) : null);
const add = (list) => list.reduce((sum, n) => sum + n, 0);

/** The last `range` days in bars: one a day for a week, or one a week for four weeks. The last bar ends today. */
export function barsOf(range, now = new Date()) {
  const size = range === 7 ? 1 : 7;
  return Array.from({ length: range / size }, (_, i) => {
    const days = Array.from({ length: size }, (_, d) => dayBefore(now, range - 1 - i * size - d));
    const first = days[0];
    return {
      keys: days.map(keyOf),
      label: size === 1 ? first.toLocaleDateString('en-GB', { weekday: 'short' }) : first.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    };
  });
}

function totals(players, keys) {
  const worlds = {};
  let rounds = 0;
  for (const player of players) {
    for (const key of keys) {
      const day = player.days[key];
      if (!day) continue;
      rounds += day.rounds;
      for (const [w, [n, right]] of Object.entries(day.worlds)) {
        const old = worlds[w] ?? [0, 0];
        worlds[w] = [old[0] + n, old[1] + right];
      }
    }
  }
  const all = Object.values(worlds);
  return {
    rounds,
    accuracy: percent([add(all.map((w) => w[0])), add(all.map((w) => w[1]))]),
    skills: WORLDS.filter((w) => worlds[w.num]?.[0]).map((w) => ({ topic: w.topic, percent: percent(worlds[w.num]), questions: worlds[w.num][0] })),
  };
}

function describe(player, keys, now) {
  const starsIn = (world) => add(levelsOf(world).map((l) => player.stars[l.id] ?? 0));
  const cleared = WORLDS.filter((w) => player.stars[levelsOf(w.num).at(-1).id] > 0).map((w) => w.num);
  const at = WORLDS[Math.min(WORLDS.length, 1 + (cleared.at(-1) ?? 0)) - 1];
  // One missed day can be saved by his shield, so a streak is over only after two.
  const alive = player.streak.lastPlayedDate >= keyOf(dayBefore(now, 2));
  return {
    name: player.name,
    synced: player.synced,
    facts: player.facts,
    world: at.title,
    cleared: cleared.length,
    stars: add(WORLDS.map((w) => starsIn(w.num))),
    streak: alive ? player.streak.current : 0,
    ...totals([player], keys),
  };
}

export function makeReport(players, range, now = new Date()) {
  const bars = barsOf(range, now);
  const keys = bars.flatMap((b) => b.keys);
  const list = players.map((p) => describe(p, keys, now));
  const firstDay = players.flatMap((p) => Object.keys(p.days)).sort()[0] ?? null;
  return {
    active: list.filter((p) => p.rounds > 0).length,
    cleared: add(list.map((p) => p.cleared)),
    ...totals(players, keys),
    bars: bars.map((b) => ({ label: b.label, rounds: totals(players, b.keys).rounds })),
    players: list,
    countedFrom: firstDay && firstDay > keys[0] ? firstDay : null,
  };
}

/** Round numbers for the side of the chart, so every line is a whole round. */
export const chartTop = (counts) => Math.max(3, Math.ceil(Math.max(...counts) / 3) * 3);

export function timeAgo(iso, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'} ago`;
}
