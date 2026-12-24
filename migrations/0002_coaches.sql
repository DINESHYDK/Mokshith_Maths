-- Grown-ups who may read the Coach dashboard. Made only with `npm run coach`, never by signing up.
CREATE TABLE coaches (
  name TEXT PRIMARY KEY, -- small letters
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE coach_logins (
  token_hash TEXT PRIMARY KEY,
  coach TEXT NOT NULL REFERENCES coaches(name) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
