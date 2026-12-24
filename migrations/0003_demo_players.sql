-- 1 for a tester's account: every level is open. Set only with `npm run demo`, never by the game or by signing up.
ALTER TABLE players ADD COLUMN demo INTEGER NOT NULL DEFAULT 0;
