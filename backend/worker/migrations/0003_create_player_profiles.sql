CREATE TABLE IF NOT EXISTS player_profiles (
  uid TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL CHECK (length(display_name) BETWEEN 3 AND 20),
  normalized_name TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (uid) REFERENCES player_saves(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_player_profiles_display_name
  ON player_profiles(display_name COLLATE NOCASE);
