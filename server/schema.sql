CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login_id TEXT NOT NULL,
  login_id_key TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  nickname_key TEXT NOT NULL UNIQUE,
  totp_secret TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  banned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  fail_count INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  last_step INTEGER NOT NULL DEFAULT 0,
  last_write_at INTEGER NOT NULL DEFAULT 0,
  news_read_at TEXT,
  banned_until INTEGER NOT NULL DEFAULT 0,
  warnings INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  note TEXT NOT NULL,
  banned_until TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS notices_user ON notices (user_id);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  verified_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);
CREATE TABLE IF NOT EXISTS signup_ips (
  ip_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS withdrawn (
  kind TEXT NOT NULL,
  value_key TEXT NOT NULL,
  PRIMARY KEY (kind, value_key)
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board TEXT NOT NULL,
  author_id INTEGER,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  build_code TEXT NOT NULL DEFAULT '',
  status TEXT,
  tag_id INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  blind INTEGER NOT NULL DEFAULT 0,
  no INTEGER,
  views INTEGER NOT NULL DEFAULT 0,
  pinned INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS board_numbers (
  board TEXT PRIMARY KEY,
  last_no INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS likes (
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE TABLE IF NOT EXISTS post_views (
  post_id INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, ip_hash)
);
CREATE INDEX IF NOT EXISTS posts_list ON posts (board, pinned DESC, id DESC);
CREATE INDEX IF NOT EXISTS posts_tag ON posts (tag_id);
CREATE INDEX IF NOT EXISTS posts_author ON posts (author_id);
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  author_id INTEGER,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  blind INTEGER NOT NULL DEFAULT 0,
  parent_id INTEGER
);
CREATE INDEX IF NOT EXISTS comments_post ON comments (post_id, id);
CREATE INDEX IF NOT EXISTS comments_author ON comments (author_id);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_id INTEGER,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  admin_read INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS messages_author ON messages (author_id, id DESC);
CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message_id INTEGER NOT NULL,
  author_id INTEGER,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS replies_message ON replies (message_id, id);
CREATE TABLE IF NOT EXISTS deleted_content (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  original_id INTEGER NOT NULL,
  post_id INTEGER NOT NULL,
  board TEXT,
  title TEXT,
  body TEXT NOT NULL,
  build_code TEXT NOT NULL DEFAULT '',
  author_id INTEGER,
  login_id TEXT,
  nickname TEXT,
  created_at TEXT NOT NULL,
  deleted_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  target_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  reason TEXT NOT NULL,
  dismissed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  UNIQUE (kind, target_id, user_id)
);
CREATE TABLE IF NOT EXISTS stats_min (
  minute INTEGER NOT NULL,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  count INTEGER NOT NULL,
  timed INTEGER NOT NULL,
  total_ms INTEGER NOT NULL,
  fails INTEGER NOT NULL,
  PRIMARY KEY (minute, kind, name)
) WITHOUT ROWID;
