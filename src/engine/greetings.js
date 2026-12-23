/**
 * Gully's hello cards: when she greets the player, and what she says.
 * Rules: at most one hello for each part of the day, never right after a round, and never about missed days.
 */
export const STREAK_CHEERS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 300, 365];

const REST_MS = 30 * 60 * 1000;

const HELLOS = {
  morning: { title: 'Good morning!', text: "I'm ready when you are.", pose: 'idle' },
  day: { title: 'There you are!', text: 'Want to play a quick round?', pose: 'wave' },
  night: { title: "It's getting late!", text: 'One short round, then sleep well.', pose: 'sleep' },
};

const pad = (n) => String(n).padStart(2, '0');
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function getDayPart(date) {
  const hour = date.getHours();
  if (hour < 4 || hour >= 20) return 'night';
  return hour < 12 ? 'morning' : 'day';
}

/** One night runs past midnight, so it is still the same night at 1 am. */
function helloKey(now) {
  const evening = new Date(now);
  if (now.getHours() < 4) evening.setDate(evening.getDate() - 1);
  return `${dateKey(evening)}:${getDayPart(now)}`;
}

/** The card to show now, or null. `seen` is what to save on the profile once it is on screen. */
export function pickGreeting(profile, now = new Date()) {
  if (!profile.totalSolved) return null; // a new player has just met her
  const { current = 0, lastPlayedDate } = profile.streak ?? {};
  const hello = helloKey(now);

  const cheer = `${lastPlayedDate}:${current}`;
  if (lastPlayedDate === dateKey(now) && STREAK_CHEERS.includes(current) && profile.streakCheerSeen !== cheer) {
    return {
      kind: 'streak',
      title: `${current}-day streak!`,
      text: 'Every day makes us stronger.',
      pose: 'happy',
      seen: { streakCheerSeen: cheer, helloSeen: hello },
    };
  }

  const lastRound = Date.parse(profile.recentSessions?.[0]?.startedAt ?? '');
  const justPlayed = now.getTime() - lastRound < REST_MS;
  if (justPlayed || profile.helloSeen === hello) return null;
  const kind = getDayPart(now);
  return { kind, ...HELLOS[kind], seen: { helloSeen: hello } };
}
