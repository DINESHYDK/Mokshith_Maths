/** Shared by make_coach.mjs and demo_account.mjs: hidden questions, salted hashes, and one database command. */
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Writable } from 'node:stream';

export const stop = (why) => { console.error(why); process.exit(1); };

let hide = false;
const screen = new Writable({ write(chunk, _, done) { if (!hide) process.stdout.write(chunk); done(); } });
let input = null;
let lines = null;
async function ask(text, secret = false) {
  input ??= createInterface({ input: process.stdin, output: screen, terminal: Boolean(process.stdin.isTTY) });
  lines ??= input[Symbol.asyncIterator]();
  process.stdout.write(text);
  hide = secret;
  const { value = '' } = await lines.next();
  hide = false;
  if (secret) process.stdout.write('\n');
  return value.trim();
}

export async function askName(what) {
  const name = (await ask(`${what} name (3 to 16 letters or numbers): `)).toLowerCase();
  if (!/^[a-z0-9_]{3,16}$/.test(name)) stop('Use 3 to 16 letters or numbers for the name.');
  return name;
}

export async function askPassword() {
  const password = await ask('Password (12 or more, it stays hidden): ', true);
  const again = await ask('Password again: ', true);
  input.close();
  if (password.length < 12) stop('The password needs 12 or more letters or numbers.');
  if (password !== again) stop('The two passwords are not the same. Nothing was changed.');
  return password;
}
export const endQuestions = () => input?.close();

export function saltAndHash(key) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: createHash('sha256').update(salt + key).digest('hex') };
}

const PLACES = {
  '--local': ['gullymaths --local', 'the test database on this computer'],
  '--staging': ['gullymaths-staging --env staging --remote', 'the staging site'],
  '--production': ['gullymaths --remote', 'the live game'],
};

/** Which database, from the words after the command. */
export function placeFrom(args, usual) {
  const flag = Object.keys(PLACES).find((p) => args.includes(p)) ?? usual;
  const [target, label] = PLACES[flag];
  return { target, label };
}

/** The command goes through a file, as it can be long. The file is removed at once. */
export function runSql(place, sql) {
  const dir = mkdtempSync(join(tmpdir(), 'gully-'));
  const file = join(dir, 'run.sql');
  try {
    writeFileSync(file, sql);
    const run = spawnSync(`npx --yes wrangler@4.40.0 d1 execute ${place.target} --yes --file "${file}"`, { shell: true, encoding: 'utf8', env: { ...process.env, CI: '1' } });
    if (run.status !== 0) stop(`It did not work, and nothing was changed.\n${run.stdout}${run.stderr}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Answers from the database. */
export function readSql(place, sql) {
  const run = spawnSync(`npx --yes wrangler@4.40.0 d1 execute ${place.target} --json --command "${sql}"`, { shell: true, encoding: 'utf8', env: { ...process.env, CI: '1' } });
  if (run.status !== 0) stop(`Could not read the database.\n${run.stdout}${run.stderr}`);
  return JSON.parse(run.stdout.slice(run.stdout.indexOf('[')))[0].results;
}
