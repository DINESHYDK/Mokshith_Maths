CREATE TABLE players (
  id TEXT PRIMARY KEY,
  sign_in_name TEXT NOT NULL UNIQUE, -- small letters
  birth_year INTEGER NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  code_hash TEXT NOT NULL,           -- recovery code
  gift TEXT,                         -- set by hand, for one account only
  profile TEXT NOT NULL,             -- the whole save, as JSON
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE logins (
  token_hash TEXT PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX logins_player ON logins(player_id);

CREATE TABLE attempts (key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX attempts_key ON attempts(key, at);
