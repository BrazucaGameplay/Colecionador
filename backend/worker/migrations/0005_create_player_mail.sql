CREATE TABLE IF NOT EXISTS player_mail (
 id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL,
 subject TEXT NOT NULL CHECK(length(subject) BETWEEN 1 AND 100),
 body TEXT NOT NULL DEFAULT '' CHECK(length(body)<=1000),
 reward_type TEXT NOT NULL CHECK(reward_type IN ('skin')), reward_id TEXT NOT NULL,
 created_at INTEGER NOT NULL, read_at INTEGER, claimed_at INTEGER,
 FOREIGN KEY(uid) REFERENCES player_saves(uid) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_player_mail_inbox ON player_mail(uid,id DESC);
