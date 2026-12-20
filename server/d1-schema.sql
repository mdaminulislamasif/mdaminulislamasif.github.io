-- Cloudflare D1 / SQLite Schema for OmniWork Global Account & Hold Server
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'PERSONAL',
  active_mode TEXT NOT NULL DEFAULT 'PERSONAL',
  github_handle TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  skills TEXT DEFAULT '',
  kyc_status TEXT NOT NULL DEFAULT 'VERIFIED',
  seller_level TEXT NOT NULL DEFAULT 'NEW',
  is_pro_vip INTEGER NOT NULL DEFAULT 0,
  connects INTEGER NOT NULL DEFAULT 25,
  account_status TEXT NOT NULL DEFAULT 'ACTIVE',
  hold_reason TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL,
  account_code TEXT NOT NULL,
  direction TEXT NOT NULL CHECK(direction IN ('DEBIT','CREDIT')),
  amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
  created_at TEXT NOT NULL
);
