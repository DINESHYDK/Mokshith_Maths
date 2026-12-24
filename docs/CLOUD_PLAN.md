# Cloud Plan (`docs/CLOUD_PLAN.md`)

**Status**: agreed and built on 2026-12-24, tested with a database on the computer. The real database (`gullymaths`, Asia) and its tables exist. What is left is in section 6.

## 1. The choice: Cloudflare D1 (SQLite)

What the game needs: works offline, one small save per player, unique names, a gift flag only the server can change, almost no traffic, free, and little to look after.

| Option | Why not, or why |
| --- | --- |
| MongoDB Atlas | Our save is JSON, so it fits, but it needs a separate server and 0.5 GB is the free limit. We have no need for its flexible queries |
| MySQL | Fine, but needs a server or a paid host for the same small job |
| Postgres (Supabase, Neon) | The strongest database. Supabase has sign-in ready made, but pauses free projects after 7 quiet days and was blocked by Indian networks from 24 February to 3 March 2026 |
| Firebase Firestore | Good offline sync, but ties the code to Google, and its rules are easy to get wrong |
| Cloudflare KV | Slow to agree between places and has no unique rule, so two players could take one name |
| **Cloudflare D1** | **Chosen.** SQL with unique names, the same place as the game's hosting, no separate server. Free: 5 GB, 5 million rows read and 100,000 written a day |

The price of this choice: we write sign-in ourselves. Moving to Postgres later is possible, since both are SQL.

## 2. Tables

- `players`: `id`, `sign_in_name` (unique, small letters), `birth_year`, `password_hash`, `code_hash` (recovery code), `salt`, `gift` (default null), `profile` (the whole save as JSON), `version`, `updated_at`.
- `logins`: `token_hash`, `player_id`, `expires_at`.
- `coaches`, `coach_logins`: grown-ups who may read the dashboard, apart from players. Made only with `npm run coach`.
- `attempts`: counts wrong passwords and sign-ups, to slow down guessing. The internet address is kept only as a hash, and old rows are cleared after a day.

The save stays one JSON value because the game always reads and writes all of it. Split parts out only when something needs to search them, such as friends' scores.

## 3. How saving works

1. Every round saves on the phone first, as now. The game never waits for the internet.
2. Afterwards, and when the phone is online again, it sends the save with the `version` it started from.
3. If the cloud has a newer version from another phone, merge: keep the most stars, best scores and lights. Never let an old save replace a newer one.
4. **Tests never reach the real database.** `npm run dev` and playtest mode have no sync at all. The staging site has its own database.

## 4. Simple Kid-Safe Access

Decided by the user: **an account needs only a name, a password and a year of birth.** No email or phone number. Children often have none, and might give a parent's important one.

| Field | Rules |
| --- | --- |
| Name | Used to sign in. Capital letters do not matter. Each name can be used once; if it is taken, offer free ones like `rahul_7`. Suggest a nickname, not a full name |
| Password | At least 8 characters, with a "show" button. Only its hash is stored, on the server. Nobody can read it, including us |
| Year of birth | The year only, never the full date. Needed for every account. Private: never shown to other players |

- Slow down repeated wrong passwords, because names are easy to guess.
- Playing without an account must keep working. When he makes one, his progress on the phone moves into it.

**Forgotten password: a recovery code, built.** With no email there is no reset link, and a year of birth is not enough proof, since every classmate knows it. The code has 12 letters, is on the login card, and works once: using it makes a new code and a new card. Name, year of birth and code together allow a new password.

**Login card (asked for by the user):** right after sign-up, show a card with the player's name, password and recovery code, Gully's picture, and a "Save picture" button.

- The phone draws it, at sign-up only, while the password is still on the screen. The picture is never sent to the server, and the password is never kept in the app, so it cannot be shown again later.
- The card says "Keep this private. Show it only to your family." The sign-up page says not to use a password from another place, because anyone who sees the picture can read it.
- He goes on by tapping "I saved it". Also let the phone's own password saver work (`autocomplete="username"` and `"new-password"`).
- After a password change, offer a new card and say the old picture no longer works.

**When we ask:** meet Gully, then "Keep your stars safe" (an account, or Later), then the login card, then "Put Gully on your phone". Nothing is forced. The account comes first so progress is safe before anything else, and because an installed iPhone app starts empty and needs a login.

**Up to 1,000 accounts can be made** (`MAX_PLAYERS` in `wrangler.jsonc`), about what the free 500 MB can hold. Do the checks below before inviting people outside the family and friends.

**Before a public release:** India's data protection law (DPDP Act) has special rules for players under 18, including a parent's permission. Check what it needs for this game, and add a parent step and a privacy page.

---

### The real gift: one account only (must do before a public release)

Decided by the user. Players will sign in with a name and a password. The Dairy Milk Silk scene after the World 10 cup (FX-29, `Gift.jsx`) is a promise of a real chocolate, so **only the brother's account may see it**. Ask the user for its name; it stays out of this public repository.

- The sign-in name ignores capital letters, so every way of writing it is the same account. Names are unique, so nobody else can take it.
- Create this account before sign-ups open. The user has chosen its password and types it in then. Never write the password in code, docs or Git, and store only its hash, on the server.
- Do not check the name or password in the app's code, since anyone can read that code. Use the `gift` column of `players` (`text`, default `null`) that only the server can change, and set it to `dairy-milk-silk` for this one account.
- Without that value, World 10 ends with the cup and a "Back to the map" button, and the Gully tab has no gift button. The picture itself is still among the game's public files, so a determined person could find it. It gives nothing away about who gets it.
- Keep the value on his phone after he signs in, so the gift also works offline.
- Test it with two accounts: his sees the gift, and any other does not, even with the same display name.

## 5. Coach page (`/coach`)

- It answers three questions in plain words: who practised, how is it going, and how can I help. The first page lists the players, with the ones who need a look on top. Picking one opens their page, and "All players" goes back. A player's page has this week, topics to help with (a tip for each topic is in `src/coach/tips.js`), a calendar and the 10 worlds.
- A topic is listed for help when under 75% are right on the first try, or the same question was missed twice or more. A player needs a look after 2 failed tries at a level, a week under 60%, or 3 days without practice.

- A grown-up signs in with a Coach name and password. There is no sign-up. `npm run coach` asks for the password on the computer and stores only its hash. The login lasts 14 days, in its own cookie.
- It only reads, and shows only players with an account: rounds, answers and thinking time for each day, first tries by topic, stars, tries at a level, streak, tricky questions and last sync. Never the birth year, real name, school, gift or anything about passwords.
- The sign-up page tells players that the grown-up who runs the game can see this. Add it to the privacy page before a public release.

## 6. Build steps

All steps are done. Left: put it online, then the brother's account and its gift value. A new table or column needs a new file in `migrations/`, then `npx wrangler@4.40.0 d1 migrations apply gullymaths --remote` before the push.

1. Host on Cloudflare Workers with the final address. Cloudflare now recommends Workers over Pages for new projects. The settings are in `wrangler.jsonc` and `public/_headers`. The headers keep the game out of search engines until the public release.
2. Create the D1 database and tables. The user signs in to Cloudflare themselves.
3. Write sign-up, sign-in, load and save as one small Worker script beside the game files.
4. Password safety: the free plan allows about 10 ms of work per request, too little for a strong hash. So the phone does the slow part (PBKDF2), and the server hashes that result again with its own salt. There is no extra secret: losing it would lock everyone out, and the slow part already protects a stolen table.
5. Add the sync code beside `profileStore.js`, with tests for merging and for "no sync in test mode".
6. Add the sign-in screen, then the gift rule above.
