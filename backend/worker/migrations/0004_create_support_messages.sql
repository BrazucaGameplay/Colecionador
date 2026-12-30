CREATE TABLE IF NOT EXISTS support_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('player', 'developer')),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 1000),
  created_at INTEGER NOT NULL,
  read_at INTEGER,
  FOREIGN KEY (uid) REFERENCES player_saves(uid) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_support_messages_conversation ON support_messages(uid, id);
CREATE INDEX IF NOT EXISTS idx_support_messages_unread ON support_messages(sender, read_at, created_at);
