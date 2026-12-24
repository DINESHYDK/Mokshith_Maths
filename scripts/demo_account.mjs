/**
 * Accounts for testers, with every level open. Works on the staging site unless you add `--local` or `--production`.
 *   npm run demo -- create    makes one, or gives an existing demo account a new password
 *   npm run demo -- revoke    deletes one and its progress, and signs its phones out
 *   npm run demo -- list
 * The password is typed here, hidden, and never leaves this computer. Only its salted hash is sent.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { makeKey } from '../src/cloud/secrets.js';
import { createDefaultPlayerProfile } from '../src/engine/index.js';
import { askName, askPassword, endQuestions, placeFrom, readSql, runSql, saltAndHash, stop } from './private.mjs';

const what = process.argv.find((a) => ['create', 'revoke', 'list'].includes(a));
if (!what) stop('Say what to do: npm run demo -- create, revoke or list');
const place = placeFrom(process.argv, '--staging');
console.log(`Working on ${place.label}.`);

if (what === 'list') {
  const rows = readSql(place, 'SELECT sign_in_name AS name, updated_at AS last_saved FROM players WHERE demo = 1 ORDER BY sign_in_name');
  if (rows.length) console.table(rows);
  else console.log('No demo accounts.');
} else {
  const name = await askName('Demo player');
  const [found] = readSql(place, `SELECT demo FROM players WHERE sign_in_name = '${name}'`);
  if (found && !found.demo) stop('That name belongs to a regular player. Nothing was changed.');
  if (what === 'revoke') {
    endQuestions();
    if (!found) stop('There is no demo account with that name.');
    runSql(place, `DELETE FROM logins WHERE player_id IN (SELECT id FROM players WHERE sign_in_name = '${name}' AND demo = 1);
DELETE FROM players WHERE sign_in_name = '${name}' AND demo = 1;`);
    console.log(`Done. ${name} cannot sign in any more.`);
  } else {
    const { salt, hash } = saltAndHash(await makeKey(name, await askPassword()));
    const at = new Date().toISOString();
    const profile = createDefaultPlayerProfile(at);
    Object.assign(profile, { onboardingCompleted: true, player: { ...profile.player, name: 'Tester' } });
    // The name was checked, the rest is hex, dates and our own fresh save, so nothing can break out of the quotes.
    // Nobody knows the recovery code: a new password is made here instead.
    runSql(place, `INSERT INTO players (id, sign_in_name, birth_year, salt, password_hash, code_hash, profile, created_at, updated_at, demo)
  VALUES ('${randomUUID()}', '${name}', 2000, '${salt}', '${hash}', '${randomBytes(32).toString('hex')}', '${JSON.stringify(profile).replaceAll("'", "''")}', '${at}', '${at}', 1)
  ON CONFLICT (sign_in_name) DO UPDATE SET salt = excluded.salt, password_hash = excluded.password_hash WHERE demo = 1;
DELETE FROM logins WHERE player_id IN (SELECT id FROM players WHERE sign_in_name = '${name}' AND demo = 1);`);
    console.log(`Done. ${name} can sign in${found ? ' with the new password' : ''}.`);
  }
}
