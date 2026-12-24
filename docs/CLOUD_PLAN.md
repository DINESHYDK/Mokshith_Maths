# Cloud Database & Sync Plan (`docs/CLOUD_PLAN.md`)

**Status**: Planned for later (v0.2+)  
**Current State**: 100% local-first via `localStorage` (`mathspark.profile.v1` in `src/storage/profileStore.js`).

> The existing JSON schemas in `src/engine/schemas.js` were already designed to match relational Postgres tables 1:1, so adding cloud sync later will **not** require changing `src/engine/` or any game mode UI.

---

## 1. Recommended Backend

- **Supabase (Postgres — Free Tier)**:
  - Native JSONB + relational tables matching `src/engine/schemas.js`.
  - Simple `@supabase/supabase-js` client with zero custom backend server required.
  - Lets **older brother's phone/laptop** view Mokshith's live **Coach View** remotely while Mokshith plays on his phone.
  - Easy migration path later if adding 1v1 Friendly Duels or multiple kids.

---

## 2. Proposed Database Schema (Postgres / SQL)

### `profiles`
Stores Mokshith's latest snapshot (1 row per kid).
- `id` (`uuid`, PK)
- `display_name` (`text`, default `'Mokshith'`)
- `brain_score` (`integer`, default `300`)
- `total_solved` (`integer`, default `0`)
- `placement_completed` (`boolean`, default `false`)
- `skill_ratings` (`jsonb`) — `{ add, sub, mul }` ratings, tiers, recent window
- `personal_bests` (`jsonb`) — `{ quick10Ms, blitzScore, trueFalseScore, bestCombo }`
- `streak` (`jsonb`) — `{ current, longest, lastPlayedDate, freezeShieldAvailable, freezeUsedDate }`
- `updated_at` (`timestamptz`)

### `sessions`
Append-only round logs (powers trends in **Coach View**).
- `id` (`text`, PK — matches client-generated session ID for idempotent retries)
- `profile_id` (`uuid`, FK → `profiles.id`)
- `mode` (`text` — `'quick-10' | 'blitz' | 'true-false' | 'placement'`)
- `mood` (`text` — `'chill' | 'normal' | 'turbo'`)
- `started_at` (`timestamptz`)
- `ended_at` (`timestamptz`)
- `total_questions` (`integer`)
- `correct_first_try` (`integer`)
- `accuracy` (`numeric(4,3)`)
- `total_duration_ms` (`integer`)
- `avg_ms` (`integer`)
- `brain_score_delta` (`integer`)
- `max_combo` (`integer`)
- `op_stats` (`jsonb`)
- `nemesis_defeated_keys` (`text[]`)

### `nemesis_facts`
Active tricky facts synced across devices.
- `profile_id` (`uuid`, FK → `profiles.id`)
- `fact_key` (`text`, e.g., `'mul:8×7'`)
- `op` (`text`)
- `a` (`integer`), `b` (`integer`)
- `display` (`text`)
- `misses` (`integer`)
- `slow_hits` (`integer`)
- `fast_correct_streak` (`integer`)
- `last_seen_at` (`timestamptz`)
- **Primary Key**: `(profile_id, fact_key)`

### `mood_checkins`
Lightweight mood log for the big-brother Coach View.
- `id` (`uuid`, PK)
- `profile_id` (`uuid`, FK → `profiles.id`)
- `date` (`date`)
- `mood` (`text`)
- `mode` (`text`)
- `created_at` (`timestamptz`)

---

## 3. Offline-First Sync Strategy

Because Mokshith plays on mobile, **gameplay must stay instant and never wait on network calls**:

1. **Write Local First**: Every finished round immediately updates `localStorage` via `applyRoundToProfile(...)` — zero lag.
2. **Background Outbox Queue**: Append the session payload to `localStorage` key `mokshithspark.outbox.v1` and push silently to Supabase whenever online.
3. **Idempotent Upserts**: Session IDs are client-generated, so retrying a queued upload never double-counts rounds.
4. **One-Time Local Import**: Paste the JSON from **Coach View → Copy Data JSON** to seed his existing local progress into Supabase on day one.
5. **Subtle Status Dot Only**: Show `"Synced"` / `"Offline (saved locally)"` strictly inside **Coach View** — never pop up sync warnings during play.

---

## 4. Simple Kid-Safe Access

Decided by the user: **an account needs only a name, a password and a year of birth.** No email or phone number. Children often have none, and might give a parent's important one.

| Field | Rules |
| --- | --- |
| Name | Used to sign in. Capital letters do not matter. Each name can be used once; if it is taken, offer free ones like `rahul_7`. Suggest a nickname, not a full name |
| Password | At least 8 characters, with a "show" button. Only its hash is stored, on the server. Nobody can read it, including us |
| Year of birth | The year only, never the full date. Needed for every account. Private: never shown to other players |

- `profiles` gets `sign_in_name` (`text`, unique, saved in small letters) and `birth_year` (`integer`, required). Passwords belong to the sign-in system, not to `profiles`.
- Supabase sign-in expects an email. Behind the scenes, give each account a made-up internal address that never gets mail, so the player sees only a name.
- Slow down repeated wrong passwords, because names are easy to guess.
- Playing without an account must keep working. When he makes one, his progress on the phone moves into it.

**Forgotten password: the user agreed to a recovery code, to be built later.** Only the user's brother plays for now, so this is not needed yet, but it must be ready before anyone else signs up. With no email there is no reset link, and a year of birth is not enough proof, since every classmate knows it. Show a short recovery code once at sign-up and ask a grown-up to take a photo of it. Name, year of birth and code together allow a new password.

**Before a public release:** India's data protection law (DPDP Act) has special rules for players under 18, including a parent's permission. Check what it needs for this game, and add a parent step and a privacy page.

---

### The real gift: one account only (must do before a public release)

Decided by the user. Players will sign in with a name and a password. The Dairy Milk Silk scene after the World 10 cup (FX-29, `Gift.jsx`) is a promise of a real chocolate, so **only the account named Mokshith may see it**.

- The sign-in name ignores capital letters: `Mokshith`, `mokshith` and `MOKSHITH` are the same account. Names are unique, so nobody else can take it.
- Create this account before sign-ups open. The user has chosen its password and types it in then. Never write the password in code, docs or Git, and store only its hash, on the server.
- Do not check the name or password in the app's code, since anyone can read that code. Add a `gift` column to `profiles` (`text`, default `null`) that only the server can change, and set it to `dairy-milk-silk` for this one account.
- Without that value, World 10 ends with the cup and a "Back to the map" button, the Gully tab has no gift button, and the gift picture is not sent to the player.
- Keep the value on his phone after he signs in, so the gift also works offline.
- Test it with two accounts: his sees the gift, and any other does not, even when its display name is Mokshith.

## 5. Step-by-Step Build Plan (When Ready)

1. Create Supabase project and run SQL migration for the 4 tables above + RLS policies.
2. Add `.env.local` (gitignored): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
3. Install `@supabase/supabase-js` and create `src/storage/syncAdapter.js` (leaving `src/engine/` untouched).
4. Add `outbox` flush on app start, online event, and round completion.
5. Add **Sync Status** pill + **Import Existing JSON** helper inside `CoachView.jsx`.
6. Optionally switch `STORAGE_KEY` from `mathspark.profile.v1` to `mokshithspark.profile.v1` with automatic one-time migration.
