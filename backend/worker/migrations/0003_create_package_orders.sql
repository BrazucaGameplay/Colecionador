CREATE TABLE IF NOT EXISTS package_orders (
  id TEXT PRIMARY KEY NOT NULL,
  uid TEXT NOT NULL UNIQUE,
  mp_order_id TEXT UNIQUE,
  checkout_url TEXT,
  seller_user_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('creating', 'created', 'failed', 'granted')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  granted_at INTEGER,
  FOREIGN KEY (uid) REFERENCES player_saves(uid) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_package_orders_status ON package_orders(status, updated_at);
