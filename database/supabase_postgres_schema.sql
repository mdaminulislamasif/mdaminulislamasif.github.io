-- ============================================================================
-- OMNIWORK ARENA — SUPABASE / POSTGRESQL 16 CLOUD SCHEMA (1-Paste Ready)
-- Paste into Supabase SQL Editor to enable real global multi-user sync!
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.accounts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        TEXT UNIQUE NOT NULL,
  full_name       TEXT NOT NULL,
  email           TEXT UNIQUE NOT NULL,
  bkash_number    TEXT UNIQUE,
  payout_method   TEXT NOT NULL DEFAULT 'bKash',
  role            TEXT NOT NULL DEFAULT 'PERSONAL',
  github_handle   TEXT DEFAULT '',
  account_status  TEXT NOT NULL DEFAULT 'ACTIVE',
  hold_reason     TEXT DEFAULT '',
  connects        INTEGER NOT NULL DEFAULT 25,
  is_pro_vip      BOOLEAN NOT NULL DEFAULT FALSE,
  email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  bkash_verified  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.account_bindings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  provider        TEXT NOT NULL,
  provider_email  TEXT NOT NULL,
  provider_handle TEXT DEFAULT '',
  verified        BOOLEAN NOT NULL DEFAULT TRUE,
  bound_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(provider, provider_email),
  UNIQUE(user_id, provider)
);

CREATE TABLE IF NOT EXISTS public.bkash_payments (
  id              TEXT PRIMARY KEY,
  username        TEXT NOT NULL,
  owner_bkash     TEXT NOT NULL DEFAULT '01773860372',
  sender_bkash    TEXT NOT NULL,
  trx_id          TEXT UNIQUE NOT NULL,
  amount_bdt      NUMERIC(12,2) NOT NULL CHECK (amount_bdt >= 10),
  purpose         TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'PENDING_VERIFY',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.double_entry_ledger (
  id              BIGSERIAL PRIMARY KEY,
  transaction_id  TEXT NOT NULL,
  account_code    TEXT NOT NULL,
  direction       TEXT NOT NULL CHECK (direction IN ('DEBIT','CREDIT')),
  amount_cents    INTEGER NOT NULL CHECK (amount_cents > 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security (RLS)
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_bindings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bkash_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.double_entry_ledger ENABLE ROW LEVEL SECURITY;
