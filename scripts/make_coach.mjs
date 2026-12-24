/**
 * Makes a Coach login, or changes its password: `npm run coach`. Add `-- --staging` or `-- --local` for the test sites.
 * The password is typed here, hidden, and never leaves this computer. Only its salted hash is sent.
 */
import { makeCoachKey } from '../src/cloud/secrets.js';
import { askName, askPassword, placeFrom, runSql, saltAndHash } from './private.mjs';

const place = placeFrom(process.argv, '--production');
console.log(`This changes ${place.label}.`);
const name = await askName('Coach');
const { salt, hash } = saltAndHash(await makeCoachKey(name, await askPassword()));
// The name was checked and the rest is plain hex, so nothing can break out of the quotes.
runSql(place, `INSERT INTO coaches (name, salt, password_hash) VALUES ('${name}', '${salt}', '${hash}')
  ON CONFLICT (name) DO UPDATE SET salt = excluded.salt, password_hash = excluded.password_hash;
DELETE FROM coach_logins WHERE coach = '${name}';`);
console.log(`Done. Sign in as ${name} at /coach.`);
