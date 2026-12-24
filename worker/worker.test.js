import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import worker from './index.js';

const SITE = 'https://game.test';
const K1 = 'a'.repeat(64);
const K2 = 'b'.repeat(64);
const CODE = 'c'.repeat(64);
const profile = (score = 300) => ({ brainScore: score, player: { name: 'T' }, worldProgress: {} });

/** The parts of Cloudflare D1 the server uses, on a real SQLite database. */
function fakeD1() {
  const db = new DatabaseSync(':memory:');
  for (const file of ['0001_players', '0002_coaches', '0003_demo_players']) db.exec(readFileSync(new URL(`../migrations/${file}.sql`, import.meta.url), 'utf8'));
  const prepare = (sql, args = []) => ({
    bind: (...next) => prepare(sql, next),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { raw: db, prepare, batch: (list) => Promise.all(list.map((s) => s.run())) };
}

describe('Accounts and saves on the server', () => {
  let env;
  beforeEach(() => {
    env = { DB: fakeD1(), MAX_PLAYERS: 5, NOW: Date.UTC(2026, 11, 25) };
  });
  const call = async (method, path, body, { login, ip = '1.1.1.1', origin = SITE } = {}) => {
    const headers = { 'CF-Connecting-IP': ip, 'Content-Type': 'application/json' };
    if (origin) headers.Origin = origin;
    if (login) headers.Cookie = login;
    const res = await worker.fetch(new Request(SITE + path, { method, headers, body: body ? JSON.stringify(body) : undefined }), env);
    return { status: res.status, body: await res.json(), login: res.headers.get('Set-Cookie')?.split(';')[0], cookie: res.headers.get('Set-Cookie') };
  };
  const signUp = (name = 'Star_Bat', more) => call('POST', '/api/signup', { name, key: K1, code: CODE, birthYear: 2016, profile: profile(), ...more });

  it('signs up, stays signed in, and hides the login from page scripts', async () => {
    const made = await signUp();
    expect(made.status).toBe(201);
    expect(made.body).toEqual({ name: 'star_bat', gift: null, demo: false, version: 1 });
    expect(made.cookie).toMatch(/HttpOnly; Secure; SameSite=Strict/);
    const save = await call('GET', '/api/save?have=0', null, { login: made.login });
    expect(save.body.profile.brainScore).toBe(300);
    expect((await call('GET', '/api/save?have=1', null, { login: made.login })).body.profile).toBeUndefined();
  });

  it('stores no password, key, code or login token as it is', async () => {
    const made = await signUp();
    const all = JSON.stringify([env.DB.raw.prepare('SELECT * FROM players').all(), env.DB.raw.prepare('SELECT * FROM logins').all()]);
    for (const secret of [K1, CODE, made.login.split('=')[1]]) expect(all).not.toContain(secret);
  });

  it('keeps names unique whatever the capitals, and offers free ones', async () => {
    await signUp('Star_Bat');
    const again = await signUp('STAR_BAT');
    expect(again.status).toBe(409);
    expect(again.body.free.length).toBeGreaterThan(0);
    for (const name of again.body.free) expect(name).toMatch(/^star_bat_\d+$/);
    expect((await signUp('no spaces')).body.error).toBe('bad-name');
    expect((await signUp('ok_name', { birthYear: 2026 })).body.error).toBe('bad-year');
  });

  it('closes sign-up once the family is in', async () => {
    env.MAX_PLAYERS = 1;
    await signUp('first');
    expect((await signUp('second')).body.error).toBe('closed');
  });

  it('gives the same answer for a wrong password and an unknown name, then slows down', async () => {
    await signUp();
    const wrong = await call('POST', '/api/login', { name: 'star_bat', key: K2 });
    const nobody = await call('POST', '/api/login', { name: 'nobody', key: K2 });
    expect([wrong.status, wrong.body]).toEqual([nobody.status, nobody.body]);
    for (let i = 0; i < 7; i += 1) await call('POST', '/api/login', { name: 'star_bat', key: K2 });
    expect((await call('POST', '/api/login', { name: 'star_bat', key: K1 })).status).toBe(429);
    // The player at home still gets in, and the wait ends.
    expect((await call('POST', '/api/login', { name: 'star_bat', key: K1 }, { ip: '2.2.2.2' })).status).toBe(200);
    env.NOW += 16 * 60_000;
    expect((await call('POST', '/api/login', { name: 'star_bat', key: K1 })).status).toBe(200);
  });

  it('never lets an old save replace a newer one', async () => {
    const { login } = await signUp();
    expect((await call('PUT', '/api/save', { version: 1, profile: profile(310) }, { login })).body.version).toBe(2);
    const late = await call('PUT', '/api/save', { version: 1, profile: profile(305) }, { login });
    expect(late.status).toBe(409);
    expect(late.body).toMatchObject({ version: 2, profile: { brainScore: 310 } });
  });

  it('shows the gift only to the account it was set for, and nobody can set it themselves', async () => {
    const a = await signUp('one', { gift: 'dairy-milk-silk', profile: { ...profile(), gift: 'dairy-milk-silk' } });
    const b = await signUp('two');
    expect((await call('GET', '/api/save', null, { login: a.login })).body.gift).toBeNull();
    env.DB.raw.prepare("UPDATE players SET gift = 'dairy-milk-silk' WHERE sign_in_name = 'two'").run();
    expect((await call('GET', '/api/save?have=1', null, { login: b.login })).body.gift).toBe('dairy-milk-silk');
    expect((await call('GET', '/api/save?have=1', null, { login: a.login })).body.gift).toBeNull();
  });

  it('changes the password with the recovery code, and signs the old phones out', async () => {
    const old = await signUp();
    const ask = (more) => call('POST', '/api/recover', { name: 'star_bat', birthYear: 2016, oldCode: CODE, key: K2, code: 'd'.repeat(64), ...more });
    expect((await ask({ birthYear: 2015 })).status).toBe(401);
    expect((await ask({ oldCode: K1 })).status).toBe(401);
    expect((await ask()).status).toBe(200);
    expect((await call('GET', '/api/save', null, { login: old.login })).status).toBe(401);
    expect((await call('POST', '/api/login', { name: 'star_bat', key: K1 })).status).toBe(401);
    expect((await call('POST', '/api/login', { name: 'star_bat', key: K2 })).status).toBe(200);
    expect((await ask()).status).toBe(401); // the old code works once
  });

  it('signs out, and deletes the account only with the password', async () => {
    const { login } = await signUp();
    const phone = await call('POST', '/api/login', { name: 'star_bat', key: K1 });
    await call('POST', '/api/logout', {}, { login });
    expect((await call('GET', '/api/save', null, { login })).status).toBe(401);
    expect((await call('POST', '/api/delete', { key: K2 }, { login: phone.login })).status).toBe(401);
    expect((await call('POST', '/api/delete', { key: K1 }, { login: phone.login })).status).toBe(200);
    expect(env.DB.raw.prepare('SELECT (SELECT COUNT(*) FROM players) + (SELECT COUNT(*) FROM logins) AS n').get().n).toBe(0);
  });

  it('shows the dashboard to a coach only, and never private things', async () => {
    const salted = async (text) => Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).toString('hex');
    env.DB.raw.prepare('INSERT INTO coaches VALUES (?, ?, ?)').run('boss', 's', await salted(`s${K2}`));
    const saved = {
      ...profile(), player: { name: 'Secret Name', school: 'Secret School' }, streak: { current: 3, lastPlayedDate: '2026-12-24' },
      days: { '2026-12-24': { rounds: 2, worlds: { 1: [10, 9] } } }, worldProgress: { 'gully-1': { stars: 3, paceMs: 9 }, unlockAll: true },
      levelFacts: [{ display: '7 × 8', skill: 14, misses: 2, a: 7 }, { display: '1 + 1', skill: 1, misses: 0 }],
    };
    const player = await signUp('star_bat', { profile: saved });
    const see = (login) => call('GET', '/api/coach/players', null, { login });

    for (const login of [undefined, player.login, player.login.replace('gm_login', 'gm_coach')]) expect(await see(login)).toMatchObject({ status: 401, body: { error: 'signed-out' } });
    expect((await call('POST', '/api/coach/login', { name: 'star_bat', key: K1 })).status).toBe(401);
    expect((await call('POST', '/api/coach/login', { name: 'boss', key: K1 })).status).toBe(401);

    const coach = await call('POST', '/api/coach/login', { name: 'Boss', key: K2 });
    expect(coach.cookie).toMatch(/Path=\/api\/coach; .*HttpOnly; Secure; SameSite=Strict/);
    const seen = await see(coach.login);
    expect(seen.body.players).toEqual([{
      name: 'star_bat', synced: '2026-12-25T00:00:00.000Z', days: saved.days, streak: saved.streak, levels: { 'gully-1': [3, null] },
      facts: [{ display: '7 × 8', skill: 14, misses: 2 }],
    }]);
    expect(seen.body.next).toBeNull();
    expect(JSON.stringify(seen.body)).not.toMatch(/Secret|2016|gift|salt|hash/);
    // A coach is not a player.
    expect((await call('GET', '/api/save', null, { login: coach.login })).status).toBe(401);

    env.NOW += 15 * 86_400_000;
    expect((await see(coach.login)).status).toBe(401);
    env.NOW -= 15 * 86_400_000;
    await call('POST', '/api/coach/logout', {}, { login: coach.login });
    expect((await see(coach.login)).status).toBe(401);
  });

  it('sends many players in pages, each once, and copes with strange saves', async () => {
    const hash = async (text) => Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).toString('hex');
    env.DB.raw.prepare('INSERT INTO coaches VALUES (?, ?, ?)').run('boss', 's', await hash(`s${K2}`));
    const add = env.DB.raw.prepare("INSERT INTO players (id, sign_in_name, birth_year, salt, password_hash, code_hash, profile, created_at, updated_at) VALUES (?, ?, 2016, 's', 'h', 'c', ?, 'x', 'x')");
    const odd = ['{}', '{"days":3,"streak":"a","worldProgress":[1],"levelFacts":{"a":1}}', '{"days":null,"levelFacts":["zzz",null,{"misses":"b"}],"worldProgress":{"gully-1":7}}'];
    for (let i = 0; i < 230; i += 1) add.run(`id${i}`, `p${i}`, odd[i % 3]);
    const { login } = await call('POST', '/api/coach/login', { name: 'boss', key: K2 });
    const names = [];
    const sizes = [];
    let after = '';
    do {
      const { status, body } = await call('GET', `/api/coach/players?after=${after}`, null, { login });
      expect(status).toBe(200);
      sizes.push(body.players.length);
      names.push(...body.players.map((p) => p.name));
      after = body.next;
    } while (after);
    expect(sizes).toEqual([100, 100, 30]);
    expect(new Set(names).size).toBe(230);
  });

  it('gives demo access only to accounts marked on the server', async () => {
    env.MAX_PLAYERS = 3;
    const cheat = await signUp('cheat', { demo: true, profile: { ...profile(), demo: true, worldProgress: { unlockAll: true } } });
    expect(cheat.body.demo).toBe(false);
    const [one, two] = [await signUp('demo_one'), await signUp('demo_two')];
    env.DB.raw.prepare("UPDATE players SET demo = 1 WHERE sign_in_name LIKE 'demo_%'").run();
    const see = async (login) => (await call('GET', '/api/save?have=0', null, { login })).body;

    // The cheat stays a regular player, whatever it sends.
    expect((await call('PUT', '/api/save?demo=1', { version: 1, demo: true, profile: { ...profile(), demo: true } }, { login: cheat.login })).body.demo).toBe(false);
    expect((await see(cheat.login)).demo).toBe(false);
    expect((await call('POST', '/api/login', { name: 'demo_one', key: K1 })).body.demo).toBe(true);

    // Each demo account has its own save, and a tab with the wrong login cannot write into another one.
    expect((await call('PUT', '/api/save', { name: 'demo_one', version: 1, profile: profile(555) }, { login: one.login })).body).toMatchObject({ demo: true, version: 2 });
    expect((await call('PUT', '/api/save', { name: 'demo_one', version: 1, profile: profile(999) }, { login: two.login })).status).toBe(401);
    expect([(await see(one.login)).profile.brainScore, (await see(two.login)).profile.brainScore]).toEqual([555, 300]);

    // No dashboard, no deleting a shared account, and no place taken from the family.
    expect((await call('GET', '/api/coach/players', null, { login: one.login })).status).toBe(401);
    expect((await call('GET', '/api/coach/players', null, { login: one.login.replace('gm_login', 'gm_coach') })).status).toBe(401);
    expect((await call('POST', '/api/coach/login', { name: 'demo_one', key: K1 })).status).toBe(401);
    expect((await call('POST', '/api/delete', { key: K1 }, { login: one.login })).status).toBe(403);
    expect((await signUp('family')).status).toBe(201);
  });

  it('refuses other sites, strangers, huge saves and nonsense', async () => {
    const { login } = await signUp();
    expect((await call('PUT', '/api/save', { version: 1, profile: profile() }, { login, origin: 'https://evil.test' })).status).toBe(403);
    expect((await call('PUT', '/api/save', { version: 1, profile: profile() }, { login, origin: null })).status).toBe(403);
    expect((await call('PUT', '/api/save', { version: 1, profile: profile() })).status).toBe(401);
    expect((await call('PUT', '/api/save', { version: 1, profile: { ...profile(), x: 'x'.repeat(400_001) } }, { login })).status).toBe(413);
    expect((await call('PUT', '/api/save', { version: 1, profile: [] }, { login })).status).toBe(400);
    expect((await call('GET', '/api/players', null, { login })).status).toBe(404);
  });
});
