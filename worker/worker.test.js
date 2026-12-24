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
  db.exec(readFileSync(new URL('../migrations/0001_players.sql', import.meta.url), 'utf8'));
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
    expect(made.body).toEqual({ name: 'star_bat', gift: null, version: 1 });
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
