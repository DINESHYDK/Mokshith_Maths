# Demo accounts

For testers. A demo player signs in like any other player, sees "Demo mode" at the top, and can open every level at once. The Test button on the map plays each world's ending and replays the welcome screens, and the Gully tab shows every stage and boss. Nothing is marked as played, and no stars are given for it.

## The staging site

A private copy of the game with its own database (`gullymaths-staging`), hosted by Cloudflare, so your computer can be off. It is never mixed with the live game. Nobody can sign up there (`MAX_PLAYERS` is 0), and search engines are asked to stay away. Anyone with the link can still open the game as a guest, so share it only with testers.

`npm run staging` builds the game, updates the staging tables and puts it online. It needs a Cloudflare login (`npx wrangler@4.40.0 login`). A push to `main` updates only the live game.

## Make or remove an account

Use a normal terminal in the project folder. The password is asked for there, stays hidden, and only its hash is sent. Never write a real name or password in this repository.

```bash
npm run demo -- create     # asks for a name like tester_name, and a password of 12 or more
npm run demo -- list
npm run demo -- revoke     # deletes the account and its progress, and signs its phones out
```

- `create` with an existing demo name gives it a new password and signs its phones out. It refuses the name of a regular player.
- These work on staging. Add `--production` for the live game, or `--local` for `npm run cloud`.
- Give the password to your tester privately, not in the same message as the link.

## How it is kept safe

- `players.demo` in the database is the only thing that grants access. The server sends it after sign-in, and the phone keeps it in memory only. Address words, saved flags and a changed save open nothing. After a refresh without internet, levels stay closed until the server answers.
- Each account has its own save. Another player's or guest's progress on the same phone is set aside and comes back later (`src/storage/keptSaves.js`).
- Demo accounts cannot open the Coach dashboard, do not appear in it, and cannot be deleted from the game.
- `/?playtest=1` still works with `npm run dev`, and only there.
