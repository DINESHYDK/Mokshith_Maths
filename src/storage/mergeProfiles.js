import { joinDays } from '../engine/days.js';

/** Joins the saves of two phones. He never loses a star, a best score or a light. */

const MAX_FACTS = 40;
const MAX_SESSIONS = 30;
const MAX_SAVED_MATCHES = 6;

const latest = (a, b) => ((a ?? '') >= (b ?? '') ? a : b) ?? null;

/** Joins two maps key by key. */
function joinMaps(a = {}, b = {}, join) {
  const all = { ...a };
  for (const [key, value] of Object.entries(b)) all[key] = key in all ? join(all[key], value) : value;
  return all;
}

function joinList(first = [], second = [], keyOf, max) {
  const seen = new Set();
  return [...first, ...second].filter((x) => !seen.has(keyOf(x)) && seen.add(keyOf(x))).slice(0, max);
}

/** The better record leads. Its queue of rounds stays whole, as a mix of two would make no sense. */
function joinRecord(a, b) {
  if (typeof a !== 'object' || typeof b !== 'object') return a || b;
  const stars = [a.stars ?? 0, b.stars ?? 0];
  const lead = stars[0] !== stars[1] ? (stars[0] > stars[1] ? a : b) : (a.lastPlayedAt ?? '') >= (b.lastPlayedAt ?? '') ? a : b;
  return {
    ...lead,
    plays: Math.max(a.plays ?? 0, b.plays ?? 0),
    ...(a.speedTrophy || b.speedTrophy ? { speedTrophy: true } : {}),
    ...(a.lastPlayedAt || b.lastPlayedAt ? { lastPlayedAt: latest(a.lastPlayedAt, b.lastPlayedAt) } : {}),
  };
}

function joinStreak(a, b) {
  const lead = a.lastPlayedDate === b.lastPlayedDate ? (a.current >= b.current ? a : b) : latest(a.lastPlayedDate, b.lastPlayedDate) === a.lastPlayedDate ? a : b;
  return { ...lead, longest: Math.max(a.longest ?? 0, b.longest ?? 0) };
}

const joinBest = (a, b) => {
  const lead = a.runs !== b.runs ? (a.runs > b.runs ? a : b) : (a.ms || Infinity) <= (b.ms || Infinity) ? a : b;
  return { ...lead, longest: Math.max(a.longest ?? 0, b.longest ?? 0), plays: Math.max(a.plays ?? 0, b.plays ?? 0), at: latest(a.at, b.at) };
};

/**
 * `here` is this phone and `cloud` is the save on the server. Things with no better side, like his class
 * or the questions to practise, come from whichever was played last. Sound and vibration belong to the phone.
 */
export function mergeProfiles(here, cloud) {
  const own = { settings: here.settings, helloSeen: here.helloSeen, streakCheerSeen: here.streakCheerSeen };
  // A grown-up started the game again: that beats everything from before it.
  if ((here.resetAt ?? '') !== (cloud.resetAt ?? '')) return latest(here.resetAt, cloud.resetAt) === here.resetAt ? here : { ...here, ...cloud, ...own };

  const [last, other] = (here.updatedAt ?? '') >= (cloud.updatedAt ?? '') ? [here, cloud] : [cloud, here];
  return {
    ...other,
    ...last,
    ...own,
    createdAt: [here.createdAt, cloud.createdAt].filter(Boolean).sort()[0],
    onboardingCompleted: here.onboardingCompleted || cloud.onboardingCompleted,
    placementCompleted: here.placementCompleted || cloud.placementCompleted,
    worldProgress: joinMaps(here.worldProgress, cloud.worldProgress, joinRecord),
    tableWall: joinMaps(here.tableWall, cloud.tableWall, Math.max),
    brainScore: Math.max(here.brainScore ?? 0, cloud.brainScore ?? 0),
    totalSolved: Math.max(here.totalSolved ?? 0, cloud.totalSolved ?? 0),
    levelFacts: joinList(last.levelFacts, other.levelFacts, (f) => f.factKey, MAX_FACTS),
    days: joinDays(here.days, cloud.days),
    streak: joinStreak(here.streak, cloud.streak),
    recentSessions: joinList(here.recentSessions, cloud.recentSessions, (s) => s.id, Infinity).sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? '')).slice(0, MAX_SESSIONS),
    arcade: {
      ...other.arcade,
      ...last.arcade,
      bests: joinMaps(here.arcade?.bests, cloud.arcade?.bests, joinBest),
      saved: joinList(last.arcade?.saved, other.arcade?.saved, (m) => m.name, MAX_SAVED_MATCHES),
      topics: joinMaps(here.arcade?.topics, cloud.arcade?.topics, (a, b) => (a.n >= b.n ? a : b)),
      kinds: joinMaps(here.arcade?.kinds, cloud.arcade?.kinds, Math.max),
    },
  };
}

export const hasPlayed = (p) => (p.totalSolved ?? 0) > 0 || Object.keys(p.worldProgress ?? {}).length > 0;

/** Signing in: what he played on this phone as a guest joins his account. An unused phone just takes the account. */
export function joinAccount(guest, cloud) {
  const { settings } = guest;
  if (!hasPlayed(guest)) return { ...guest, ...cloud, settings };
  return { ...mergeProfiles({ ...guest, resetAt: cloud.resetAt ?? '' }, cloud), player: cloud.player };
}
