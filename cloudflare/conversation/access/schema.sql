CREATE TABLE files (
  item TEXT NOT NULL,
  position INTEGER NOT NULL,
  path TEXT NOT NULL,
  section TEXT NOT NULL,
  note TEXT NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (item, path)
);

CREATE TABLE grants (
  id TEXT PRIMARY KEY,
  item TEXT NOT NULL,
  state TEXT NOT NULL,
  name TEXT,
  company TEXT,
  email TEXT,
  granted_at INTEGER,
  expires_at INTEGER,
  ended_at INTEGER
);

CREATE TABLE openings (
  grant_id TEXT NOT NULL REFERENCES grants (id),
  path TEXT NOT NULL,
  opened_at INTEGER NOT NULL
);

CREATE INDEX openings_by_grant ON openings (grant_id, opened_at);

CREATE TABLE packages (
  item TEXT PRIMARY KEY,
  hash TEXT NOT NULL,
  version TEXT NOT NULL,
  pieces INTEGER NOT NULL
);

CREATE TABLE package_parts (
  hash TEXT NOT NULL,
  position INTEGER NOT NULL,
  bytes TEXT NOT NULL,
  PRIMARY KEY (hash, position)
);

CREATE TABLE copies (
  number INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  item TEXT NOT NULL,
  hash TEXT NOT NULL,
  version TEXT NOT NULL,
  pieces INTEGER NOT NULL,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  issued_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
