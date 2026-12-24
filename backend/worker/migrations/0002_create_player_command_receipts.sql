CREATE TABLE IF NOT EXISTS player_command_receipts (
  uid TEXT NOT NULL,
  command_id TEXT NOT NULL CHECK (length(command_id) BETWEEN 1 AND 128),
  command_type TEXT NOT NULL CHECK (length(command_type) BETWEEN 1 AND 80),
  request_hash TEXT NOT NULL CHECK (length(request_hash) = 64),
  response_json TEXT NOT NULL CHECK (json_valid(response_json)),
  resulting_revision INTEGER NOT NULL CHECK (resulting_revision >= 0),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (uid, command_id),
  FOREIGN KEY (uid) REFERENCES player_saves(uid) ON DELETE CASCADE
) WITHOUT ROWID;
