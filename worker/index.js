/**
 * The game's small server: accounts and saves (docs/CLOUD_PLAN.md). Cloudflare serves the game files itself.
 *
 * The phone never sends the password. It sends a `key` made from it with 600,000 rounds of PBKDF2
 * (src/cloud/secrets.js), and only a salted hash of that key is stored. The rounds run on the phone
 * because the free plan gives each request about 10 ms.
 */
const DAY = 86_400_000;
const LOGIN_DAYS = 365;
const COACH_DAYS = 14;
const COACH_PAGE = 100; // players in one answer, so a free Worker has time for it
const MAX_BODY = 400_000;
const NAME = /^[a-z0-9_]{3,16}$/;
const HEX = /^[0-9a-f]{64}$/;

class Refuse extends Error {
  constructor(status, error, more) {
    super(error);
    Object.assign(this, { status, body: { error, ...more } });
  }
}

/** A string is JSON already. */
const reply = (body, status = 200, headers = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', ...headers },
  });

const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
const randomHex = (size) => hex(crypto.getRandomValues(new Uint8Array(size)));
const hash = async (text) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

/** Takes the same time wherever the first difference is. */
function same(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return diff === 0;
}

const cookie = (token, days) => `gm_login=${token}; Path=/api; Max-Age=${days * 86_400}; HttpOnly; Secure; SameSite=Strict`;
const tokenOf = (request) => /(?:^|;\s*)gm_login=([0-9a-f]{64})/.exec(request.headers.get('Cookie') ?? '')?.[1];

const coachCookie = (token, days) => `gm_coach=${token}; Path=/api/coach; Max-Age=${days * 86_400}; HttpOnly; Secure; SameSite=Strict`;
const coachTokenOf = (request) => /(?:^|;\s*)gm_coach=([0-9a-f]{64})/.exec(request.headers.get('Cookie') ?? '')?.[1];

async function readBody(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) throw new Refuse(415, 'bad-request');
  if (Number(request.headers.get('Content-Length')) > MAX_BODY) throw new Refuse(413, 'too-big');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Refuse(413, 'too-big');
  try {
    const body = JSON.parse(text);
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {
    // refused below
  }
  throw new Refuse(400, 'bad-request');
}

function readName(value) {
  const name = String(value ?? '').trim().toLowerCase();
  if (!NAME.test(name)) throw new Refuse(400, 'bad-name');
  return name;
}

function readKey(value) {
  if (!HEX.test(value ?? '')) throw new Refuse(400, 'bad-request');
  return value;
}

function readProfile(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !value.player || !value.worldProgress) throw new Refuse(400, 'bad-request');
  return JSON.stringify(value);
}

/** Slows down guessing: at most `max` tries for each key in the last `ms`. */
async function limit(db, now, rules) {
  for (const [key, max, ms] of rules) {
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?').bind(key, now - ms).first();
    if (n >= max) throw new Refuse(429, 'too-many');
  }
}
const countTry = (db, now, keys) =>
  db.batch([...keys.map((key) => db.prepare('INSERT INTO attempts (key, at) VALUES (?, ?)').bind(key, now)), db.prepare('DELETE FROM attempts WHERE at < ?').bind(now - DAY)]);

async function startLogin(db, now, playerId) {
  const token = randomHex(32);
  await db.batch([
    db.prepare('DELETE FROM logins WHERE expires_at < ?').bind(now),
    db.prepare('INSERT INTO logins (token_hash, player_id, expires_at) VALUES (?, ?, ?)').bind(await hash(token), playerId, now + LOGIN_DAYS * DAY),
  ]);
  return { 'Set-Cookie': cookie(token, LOGIN_DAYS) };
}

async function whoIs(db, now, request) {
  const token = tokenOf(request);
  const player = token
    ? await db.prepare('SELECT p.*, l.token_hash, l.expires_at FROM logins l JOIN players p ON p.id = l.player_id WHERE l.token_hash = ? AND l.expires_at > ?').bind(await hash(token), now).first()
    : null;
  if (!player) throw new Refuse(401, 'signed-out');
  return { ...player, token };
}

/** Checked on every dashboard request. A player's login is a different cookie in a different table, so it never works here. */
async function mustBeCoach(db, now, request) {
  const token = coachTokenOf(request);
  const login = token
    ? await db.prepare('SELECT c.name FROM coach_logins l JOIN coaches c ON c.name = l.coach WHERE l.token_hash = ? AND l.expires_at > ?').bind(await hash(token), now).first()
    : null;
  if (!login) throw new Refuse(401, 'signed-out');
  return login.name;
}

const saveOf = (player) => ({ name: player.sign_in_name, gift: player.gift, demo: Boolean(player.demo), version: player.version, profile: JSON.parse(player.profile) });

const ROUTES = {
  'POST /api/signup': async ({ db, env, now, ip, body }) => {
    const name = readName(body.name);
    const key = readKey(body.key);
    const code = readKey(body.code);
    const profile = readProfile(body.profile);
    const year = body.birthYear;
    const thisYear = new Date(now).getUTCFullYear();
    if (!Number.isInteger(year) || year < thisYear - 100 || year > thisYear - 3) throw new Refuse(400, 'bad-year');
    await limit(db, now, [[`signup:${ip}`, 20, DAY]]);
    await countTry(db, now, [`signup:${ip}`]);
    const { n } = await db.prepare('SELECT COUNT(*) AS n FROM players WHERE demo = 0').first();
    if (n >= Number(env.MAX_PLAYERS)) throw new Refuse(403, 'closed');

    const salt = randomHex(16);
    const id = crypto.randomUUID();
    const at = new Date(now).toISOString();
    const { meta } = await db
      .prepare('INSERT INTO players (id, sign_in_name, birth_year, salt, password_hash, code_hash, profile, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (sign_in_name) DO NOTHING')
      .bind(id, name, year, salt, await hash(salt + key), await hash(salt + code), profile, at, at)
      .run();
    if (!meta.changes) {
      const wanted = Array.from({ length: 6 }, () => `${name.slice(0, 13)}_${1 + Math.floor(Math.random() * 98)}`);
      const { results } = await db.prepare(`SELECT sign_in_name FROM players WHERE sign_in_name IN (${wanted.map(() => '?').join(', ')})`).bind(...wanted).all();
      const used = results.map((r) => r.sign_in_name);
      throw new Refuse(409, 'name-taken', { free: [...new Set(wanted)].filter((w) => !used.includes(w)).slice(0, 3) });
    }
    return reply({ name, gift: null, demo: false, version: 1 }, 201, await startLogin(db, now, id));
  },

  'POST /api/login': async ({ db, now, ip, body }) => {
    const name = readName(body.name);
    const key = readKey(body.key);
    // By name and place together, so a stranger's wrong guesses do not lock the player out at once.
    const tries = [`login:${name}:${ip}`, `login:${ip}`, `login:${name}`];
    await limit(db, now, [[tries[0], 8, DAY / 96], [tries[1], 40, DAY / 96], [tries[2], 100, DAY]]);
    const player = await db.prepare('SELECT * FROM players WHERE sign_in_name = ?').bind(name).first();
    const right = same(await hash((player?.salt ?? '') + key), player?.password_hash ?? '0'.repeat(64));
    if (!player || !right) {
      await countTry(db, now, tries);
      throw new Refuse(401, 'wrong');
    }
    return reply(saveOf(player), 200, await startLogin(db, now, player.id));
  },

  'POST /api/recover': async ({ db, now, ip, body }) => {
    const name = readName(body.name);
    const [oldCode, key, code] = [body.oldCode, body.key, body.code].map(readKey);
    const tries = [`recover:${name}`, `recover:${ip}`];
    await limit(db, now, [[tries[0], 10, DAY], [tries[1], 20, DAY]]);
    const player = await db.prepare('SELECT * FROM players WHERE sign_in_name = ?').bind(name).first();
    const right = same(await hash((player?.salt ?? '') + oldCode), player?.code_hash ?? '0'.repeat(64));
    if (!player || !right || player.birth_year !== body.birthYear) {
      await countTry(db, now, tries);
      throw new Refuse(401, 'wrong');
    }
    const salt = randomHex(16);
    await db.batch([
      db.prepare('UPDATE players SET salt = ?, password_hash = ?, code_hash = ? WHERE id = ?').bind(salt, await hash(salt + key), await hash(salt + code), player.id),
      db.prepare('DELETE FROM logins WHERE player_id = ?').bind(player.id), // every other phone signs in again
    ]);
    return reply(saveOf(player), 200, await startLogin(db, now, player.id));
  },

  'POST /api/logout': async ({ db, request }) => {
    const token = tokenOf(request);
    if (token) await db.prepare('DELETE FROM logins WHERE token_hash = ?').bind(await hash(token)).run();
    return reply({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
  },

  /** `have` is the version the phone already has. The save is sent only when there is a newer one. */
  'GET /api/save': async ({ db, now, request, url }) => {
    const player = await whoIs(db, now, request);
    const headers = {};
    if (player.expires_at < now + (LOGIN_DAYS - 30) * DAY) {
      await db.prepare('UPDATE logins SET expires_at = ? WHERE token_hash = ?').bind(now + LOGIN_DAYS * DAY, player.token_hash).run();
      headers['Set-Cookie'] = cookie(player.token, LOGIN_DAYS);
    }
    const save = saveOf(player);
    if (Number(url.searchParams.get('have')) === save.version) delete save.profile;
    return reply(save, 200, headers);
  },

  /** Saves only on top of the version the phone started from. If another phone was first, it gets that save back to merge. */
  'PUT /api/save': async ({ db, now, request, body }) => {
    const player = await whoIs(db, now, request);
    // Two open tabs can hold two accounts, but the browser sends only the newest login. Never mix their saves.
    if (body.name !== undefined && body.name !== player.sign_in_name) throw new Refuse(401, 'signed-out');
    const profile = readProfile(body.profile);
    const { meta } = await db
      .prepare('UPDATE players SET profile = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ?')
      .bind(profile, new Date(now).toISOString(), player.id, Number(body.version))
      .run();
    if (meta.changes) return reply({ version: Number(body.version) + 1, gift: player.gift, demo: Boolean(player.demo) });
    const newest = await db.prepare('SELECT * FROM players WHERE id = ?').bind(player.id).first();
    return reply(saveOf(newest), 409);
  },

  'POST /api/coach/login': async ({ db, now, ip, body }) => {
    const name = readName(body.name);
    const key = readKey(body.key);
    const tries = [`coach:${name}:${ip}`, `coach:${ip}`, `coach:${name}`];
    await limit(db, now, [[tries[0], 8, DAY / 96], [tries[1], 20, DAY / 96], [tries[2], 100, DAY]]);
    const coach = await db.prepare('SELECT * FROM coaches WHERE name = ?').bind(name).first();
    const right = same(await hash((coach?.salt ?? '') + key), coach?.password_hash ?? '0'.repeat(64));
    if (!coach || !right) {
      await countTry(db, now, tries);
      throw new Refuse(401, 'wrong');
    }
    const token = randomHex(32);
    await db.batch([
      db.prepare('DELETE FROM coach_logins WHERE expires_at < ?').bind(now),
      db.prepare('INSERT INTO coach_logins (token_hash, coach, expires_at) VALUES (?, ?, ?)').bind(await hash(token), name, now + COACH_DAYS * DAY),
    ]);
    return reply({ name }, 200, { 'Set-Cookie': coachCookie(token, COACH_DAYS) });
  },

  'POST /api/coach/logout': async ({ db, request }) => {
    const token = coachTokenOf(request);
    if (token) await db.prepare('DELETE FROM coach_logins WHERE token_hash = ?').bind(await hash(token)).run();
    return reply({ ok: true }, 200, { 'Set-Cookie': coachCookie('', 0) });
  },

  /**
   * Only what the Coach page shows. Birth year, real name, school, gift and anything about passwords stay out.
   * The database picks the parts and writes the JSON, as reading whole saves here would take too long for a free Worker.
   */
  'GET /api/coach/players': async ({ db, now, request, url }) => {
    const coach = await mustBeCoach(db, now, request);
    const { results } = await db
      .prepare(`SELECT id, json_object(
          'name', sign_in_name, 'synced', updated_at,
          'days', json(CASE json_type(profile, '$.days') WHEN 'object' THEN json_extract(profile, '$.days') ELSE '{}' END),
          'streak', json_object('current', json_extract(profile, '$.streak.current'), 'lastPlayedDate', json_extract(profile, '$.streak.lastPlayedDate')),
          'levels', json((SELECT json_group_object(key, json_array(json_extract(value, '$.stars'), json_extract(value, '$.goalMisses'))) FROM json_each(profile, '$.worldProgress') WHERE type = 'object')),
          'facts', json((SELECT json_group_array(json(fact)) FROM (
            SELECT json_object('display', json_extract(value, '$.display'), 'skill', json_extract(value, '$.skill'), 'misses', json_extract(value, '$.misses')) AS fact
            FROM json_each(profile, '$.levelFacts') WHERE CASE type WHEN 'object' THEN json_extract(value, '$.misses') > 0 ELSE 0 END ORDER BY json_extract(value, '$.misses') DESC LIMIT 12)))
        ) AS player FROM players WHERE demo = 0 AND id > ? ORDER BY id LIMIT ?`)
      .bind(url.searchParams.get('after') ?? '', COACH_PAGE)
      .all();
    const next = results.length === COACH_PAGE ? JSON.stringify(results.at(-1).id) : 'null';
    return reply(`{"coach":${JSON.stringify(coach)},"next":${next},"players":[${results.map((r) => r.player).join(',')}]}`);
  },

  'POST /api/delete': async ({ db, now, ip, request, body }) => {
    const player = await whoIs(db, now, request);
    if (player.demo) throw new Refuse(403, 'demo'); // testers share it, so it is removed with `npm run demo`
    const tries = [`delete:${player.id}`];
    await limit(db, now, [[tries[0], 8, DAY / 96]]);
    if (!same(await hash(player.salt + readKey(body.key)), player.password_hash)) {
      await countTry(db, now, tries);
      throw new Refuse(401, 'wrong');
    }
    await db.batch([db.prepare('DELETE FROM logins WHERE player_id = ?').bind(player.id), db.prepare('DELETE FROM players WHERE id = ?').bind(player.id)]);
    return reply({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
  },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const route = ROUTES[`${request.method} ${url.pathname}`];
    if (!route) return reply({ error: 'not-found' }, 404);
    try {
      const changes = request.method !== 'GET';
      // Only the game's own pages may change anything.
      if (changes && request.headers.get('Origin') !== url.origin) throw new Refuse(403, 'bad-request');
      const now = env.NOW ?? Date.now();
      // The address is kept for a day at most, and only as a hash.
      const ip = (await hash(`${new Date(now).toISOString().slice(0, 10)}|${request.headers.get('CF-Connecting-IP') ?? ''}`)).slice(0, 24);
      return await route({ db: env.DB, env, now, ip, request, url, body: changes ? await readBody(request) : null });
    } catch (error) {
      if (error instanceof Refuse) return reply(error.body, error.status);
      console.error(error.message);
      return reply({ error: 'server' }, 500);
    }
  },
};
