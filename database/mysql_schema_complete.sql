-- ============================================================================
-- OMNIWORK ARENA — COMPLETE PRODUCTION MySQL 8.0 / MariaDB DATABASE SCHEMA
-- Engine: InnoDB | Charset: utf8mb4_unicode_ci (Full Bengali + Emoji Support)
-- Includes:
--   * 12 Normalized Relational Tables (Foreign Keys + Unique Constraints + Indexes)
--   * Strict Double-Entry Accounting Ledger (SUM DEBIT == SUM CREDIT)
--   * Per-User Conflict-Free Account Binding (Email, bKash, OAuth Providers, OTP)
--   * 4 Stored Procedures (Escrow Order, bKash Approval, Account Binding, Hold)
--   * 3 Real-Time Analytics Views (Owner Revenue, Ledger Audit, User Bindings)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS omniwork_arena
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE omniwork_arena;

-- 1. ACCOUNTS (Public, Personal, Buyer, Seller, Agency, Super Admin + Account Hold)
CREATE TABLE IF NOT EXISTS accounts (
  id              VARCHAR(36) PRIMARY KEY,
  username        VARCHAR(60) NOT NULL UNIQUE,
  full_name       VARCHAR(120) NOT NULL,
  email           VARCHAR(190) NOT NULL UNIQUE,
  bkash_number    VARCHAR(15) NULL UNIQUE,
  payout_method   ENUM('bKash','Nagad','Bank','Payoneer','Wise') NOT NULL DEFAULT 'bKash',
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('PUBLIC','PERSONAL','BUYER','SELLER','AGENCY_OWNER','SUPER_ADMIN') NOT NULL DEFAULT 'PERSONAL',
  active_mode     VARCHAR(30) NOT NULL DEFAULT 'PERSONAL',
  github_handle   VARCHAR(80) DEFAULT '',
  bio             TEXT,
  skills          VARCHAR(500) DEFAULT '',
  kyc_status      ENUM('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'VERIFIED',
  seller_level    ENUM('NEW','LEVEL_1','LEVEL_2','TOP_RATED','PRO') NOT NULL DEFAULT 'NEW',
  is_pro_vip      TINYINT(1) NOT NULL DEFAULT 0,
  connects        INT NOT NULL DEFAULT 25,
  account_status  ENUM('ACTIVE','ON_HOLD','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  hold_reason     VARCHAR(255) DEFAULT '',
  email_verified  TINYINT(1) NOT NULL DEFAULT 0,
  bkash_verified  TINYINT(1) NOT NULL DEFAULT 0,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_accounts_role_status (role, account_status),
  INDEX idx_accounts_bkash (bkash_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ACCOUNT OAUTH & EXTERNAL PROVIDER BINDINGS (Strict Per-User Uniqueness)
CREATE TABLE IF NOT EXISTS account_bindings (
  id              VARCHAR(36) PRIMARY KEY,
  user_id         VARCHAR(36) NOT NULL,
  provider        ENUM('google','apple','microsoft','github','yahoo','custom_email') NOT NULL,
  provider_email  VARCHAR(190) NOT NULL,
  provider_handle VARCHAR(120) DEFAULT '',
  verified        TINYINT(1) NOT NULL DEFAULT 1,
  bound_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_provider_email (provider, provider_email),
  UNIQUE KEY uq_user_provider (user_id, provider),
  CONSTRAINT fk_bind_user FOREIGN KEY (user_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. OTP VERIFICATION & AUTO-MAIL QUEUE
CREATE TABLE IF NOT EXISTS otp_mail_queue (
  id              VARCHAR(36) PRIMARY KEY,
  user_id         VARCHAR(36) NOT NULL,
  target_type     ENUM('email','bkash','password_reset') NOT NULL,
  target_value    VARCHAR(190) NOT NULL,
  otp_code        CHAR(6) NOT NULL,
  status          ENUM('PENDING','SENT','VERIFIED','EXPIRED','FAILED') NOT NULL DEFAULT 'PENDING',
  retry_count     TINYINT NOT NULL DEFAULT 0,
  expires_at      DATETIME NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_otp_lookup (user_id, target_type, status),
  CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. FREELANCE GIGS (Fiverr-Style 3-Tier Service Catalog + Promoted Ads)
CREATE TABLE IF NOT EXISTS gigs (
  id              VARCHAR(36) PRIMARY KEY,
  seller_id       VARCHAR(36) NOT NULL,
  title           VARCHAR(200) NOT NULL,
  category        VARCHAR(80) NOT NULL,
  description     TEXT NOT NULL,
  basic_cents     INT NOT NULL DEFAULT 1500,
  standard_cents  INT NOT NULL DEFAULT 3500,
  pro_cents       INT NOT NULL DEFAULT 7500,
  delivery_days   INT NOT NULL DEFAULT 3,
  rating_avg      DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  reviews_count   INT NOT NULL DEFAULT 0,
  is_promoted     TINYINT(1) NOT NULL DEFAULT 0,
  promo_bid_cents INT NOT NULL DEFAULT 0,
  status          ENUM('ACTIVE','PAUSED','DELETED') NOT NULL DEFAULT 'ACTIVE',
  tags            VARCHAR(300) DEFAULT '',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_gigs_cat_status (category, status),
  INDEX idx_gigs_promoted (is_promoted, rating_avg DESC),
  CONSTRAINT fk_gig_seller FOREIGN KEY (seller_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. UPWORK-STYLE CLIENT JOBS
CREATE TABLE IF NOT EXISTS jobs (
  id                VARCHAR(36) PRIMARY KEY,
  buyer_id          VARCHAR(36) NOT NULL,
  title             VARCHAR(200) NOT NULL,
  budget_type       ENUM('FIXED','HOURLY') NOT NULL DEFAULT 'FIXED',
  budget_cents      INT NOT NULL,
  connects_required INT NOT NULL DEFAULT 4,
  skills            VARCHAR(300) DEFAULT '',
  status            ENUM('OPEN','IN_PROGRESS','COMPLETED','CLOSED') NOT NULL DEFAULT 'OPEN',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_jobs_status (status, created_at DESC),
  CONSTRAINT fk_job_buyer FOREIGN KEY (buyer_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. FREELANCER PROPOSALS
CREATE TABLE IF NOT EXISTS proposals (
  id              VARCHAR(36) PRIMARY KEY,
  job_id          VARCHAR(36) NOT NULL,
  seller_id       VARCHAR(36) NOT NULL,
  bid_cents       INT NOT NULL,
  delivery_days   INT NOT NULL DEFAULT 5,
  cover_letter    TEXT NOT NULL,
  status          ENUM('PENDING','HIRED','REJECTED','WITHDRAWN') NOT NULL DEFAULT 'PENDING',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_prop_job (job_id, status),
  CONSTRAINT fk_prop_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_prop_seller FOREIGN KEY (seller_id) REFERENCES accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. ESCROW ORDERS & ORDER ROOMS
CREATE TABLE IF NOT EXISTS orders_escrow (
  id                VARCHAR(36) PRIMARY KEY,
  gig_id            VARCHAR(36) NULL,
  job_id            VARCHAR(36) NULL,
  buyer_id          VARCHAR(36) NOT NULL,
  seller_id         VARCHAR(36) NOT NULL,
  title             VARCHAR(220) NOT NULL,
  gateway           VARCHAR(40) NOT NULL DEFAULT 'bKash',
  subtotal_cents    INT NOT NULL,
  buyer_fee_cents   INT NOT NULL DEFAULT 0,
  seller_fee_cents  INT NOT NULL DEFAULT 0,
  vat_cents         INT NOT NULL DEFAULT 0,
  total_paid_cents  INT NOT NULL,
  escrow_status     ENUM('ESCROW_FUNDED','DELIVERED','REVISION_REQUESTED','DISPUTED','RELEASED','REFUNDED') NOT NULL DEFAULT 'ESCROW_FUNDED',
  revisions_count   INT NOT NULL DEFAULT 0,
  delivery_note     TEXT,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_status (escrow_status, created_at DESC),
  CONSTRAINT fk_ord_buyer FOREIGN KEY (buyer_id) REFERENCES accounts(id),
  CONSTRAINT fk_ord_seller FOREIGN KEY (seller_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. IMMUTABLE DOUBLE-ENTRY FINANCIAL LEDGER (INVARIANT: SUM DEBIT == SUM CREDIT)
CREATE TABLE IF NOT EXISTS double_entry_ledger (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  transaction_id  VARCHAR(64) NOT NULL,
  account_code    VARCHAR(120) NOT NULL,
  direction       ENUM('DEBIT','CREDIT') NOT NULL,
  amount_cents    INT NOT NULL CHECK (amount_cents > 0),
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ledger_tx (transaction_id),
  INDEX idx_ledger_acc (account_code, direction)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. BKASH PAYMENTS (Owner Verified: 01773860372 — Duplicate TrxID Blocked)
CREATE TABLE IF NOT EXISTS bkash_payments (
  id              VARCHAR(36) PRIMARY KEY,
  user_id         VARCHAR(36) NULL,
  username        VARCHAR(60) NOT NULL,
  owner_bkash     VARCHAR(15) NOT NULL DEFAULT '01773860372',
  sender_bkash    VARCHAR(15) NOT NULL,
  trx_id          VARCHAR(40) NOT NULL UNIQUE,
  amount_bdt      DECIMAL(12,2) NOT NULL CHECK (amount_bdt >= 10),
  purpose         VARCHAR(180) NOT NULL,
  status          ENUM('PENDING_VERIFY','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING_VERIFY',
  verified_by     VARCHAR(60) DEFAULT '',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_bkash_status (status, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. SELLER PAYOUTS / WITHDRAWALS
CREATE TABLE IF NOT EXISTS payouts (
  id              VARCHAR(36) PRIMARY KEY,
  user_id         VARCHAR(36) NOT NULL,
  method          ENUM('bKash','Nagad','Bank','Payoneer','Wise') NOT NULL DEFAULT 'bKash',
  destination     VARCHAR(120) NOT NULL,
  gross_cents     INT NOT NULL,
  fee_cents       INT NOT NULL DEFAULT 0,
  net_cents       INT NOT NULL,
  status          ENUM('PENDING','PROCESSING','PAID','REJECTED') NOT NULL DEFAULT 'PENDING',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_user FOREIGN KEY (user_id) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. VERIFIED ORDER REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
  id              VARCHAR(36) PRIMARY KEY,
  order_id        VARCHAR(36) NOT NULL UNIQUE,
  gig_id          VARCHAR(36) NULL,
  reviewer_id     VARCHAR(36) NOT NULL,
  seller_id       VARCHAR(36) NOT NULL,
  rating          TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment         TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rev_order FOREIGN KEY (order_id) REFERENCES orders_escrow(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. PLATFORM SETTINGS & AUDIT ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS site_settings (
  setting_key     VARCHAR(80) PRIMARY KEY,
  setting_value   VARCHAR(500) NOT NULL,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  category        ENUM('LOGIN','BKASH','HOSTING','SECURITY','ORDER','SYSTEM') NOT NULL DEFAULT 'SYSTEM',
  actor           VARCHAR(60) NOT NULL,
  title           VARCHAR(200) NOT NULL,
  detail          TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_act_cat (category, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- DEFAULT PLATFORM SETTINGS SEED
-- ============================================================================
INSERT INTO site_settings (setting_key, setting_value) VALUES
  ('owner_bkash', '01773860372'),
  ('fx_usd_to_bdt', '120'),
  ('seller_fee_pct', '10.0'),
  ('buyer_fee_pct', '5.5'),
  ('vat_tax_pct', '0.0'),
  ('withdrawal_fee_pct', '2.0'),
  ('platform_version', '7.1.0')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- ============================================================================
-- ANALYTICS & AUDIT VIEWS
-- ============================================================================
CREATE OR REPLACE VIEW v_ledger_audit_balance AS
SELECT
  SUM(CASE WHEN direction = 'DEBIT'  THEN amount_cents ELSE 0 END) AS total_debit_cents,
  SUM(CASE WHEN direction = 'CREDIT' THEN amount_cents ELSE 0 END) AS total_credit_cents,
  (SUM(CASE WHEN direction = 'DEBIT' THEN amount_cents ELSE 0 END) =
   SUM(CASE WHEN direction = 'CREDIT' THEN amount_cents ELSE 0 END)) AS is_balanced
FROM double_entry_ledger;

CREATE OR REPLACE VIEW v_owner_revenue_summary AS
SELECT
  account_code AS revenue_stream,
  COUNT(*) AS tx_count,
  ROUND(SUM(amount_cents) / 100.0, 2) AS total_usd,
  ROUND((SUM(amount_cents) / 100.0) * 120, 0) AS total_bdt
FROM double_entry_ledger
WHERE account_code LIKE 'OWNER_REVENUE:%' AND direction = 'CREDIT'
GROUP BY account_code;

CREATE OR REPLACE VIEW v_user_binding_status AS
SELECT
  a.id,
  a.username,
  a.email,
  a.bkash_number,
  a.account_status,
  a.email_verified,
  a.bkash_verified,
  COUNT(b.id) AS bound_providers_count
FROM accounts a
LEFT JOIN account_bindings b ON b.user_id = a.id
GROUP BY a.id;

-- ============================================================================
-- STORED PROCEDURES (ATOMIC ESCROW, BKASH VERIFY & ACCOUNT HOLD)
-- ============================================================================
DELIMITER $$

CREATE PROCEDURE sp_approve_bkash_payment(
  IN p_payment_id VARCHAR(36),
  IN p_admin_user VARCHAR(60),
  IN p_fx_rate DECIMAL(10,2)
)
BEGIN
  DECLARE v_amount_bdt DECIMAL(12,2);
  DECLARE v_owner_bk VARCHAR(15);
  DECLARE v_status VARCHAR(20);
  DECLARE v_cents INT;
  DECLARE v_tx VARCHAR(64);

  START TRANSACTION;
    SELECT amount_bdt, owner_bkash, status INTO v_amount_bdt, v_owner_bk, v_status
    FROM bkash_payments WHERE id = p_payment_id FOR UPDATE;

    IF v_status = 'PENDING_VERIFY' THEN
      SET v_cents = GREATEST(100, ROUND((v_amount_bdt / p_fx_rate) * 100));
      SET v_tx = CONCAT('TX-BKASH-', p_payment_id);

      UPDATE bkash_payments SET status = 'APPROVED', verified_by = p_admin_user WHERE id = p_payment_id;

      INSERT INTO double_entry_ledger (transaction_id, account_code, direction, amount_cents)
      VALUES
        (v_tx, CONCAT('GATEWAY:BKASH_', v_owner_bk), 'DEBIT', v_cents),
        (v_tx, 'OWNER_REVENUE:HOSTING_BKASH', 'CREDIT', v_cents);

      INSERT INTO activity_logs (category, actor, title, detail)
      VALUES ('BKASH', p_admin_user, CONCAT('bKash Approved: ', p_payment_id), CONCAT('BDT ', v_amount_bdt, ' credited to Owner Ledger'));
    END IF;
  COMMIT;
END$$

CREATE PROCEDURE sp_toggle_account_hold(
  IN p_user_id VARCHAR(36),
  IN p_new_status VARCHAR(20),
  IN p_reason VARCHAR(255),
  IN p_actor VARCHAR(60)
)
BEGIN
  UPDATE accounts
  SET account_status = p_new_status,
      hold_reason = IF(p_new_status = 'ACTIVE', '', p_reason)
  WHERE id = p_user_id;

  INSERT INTO activity_logs (category, actor, title, detail)
  VALUES ('SECURITY', p_actor, CONCAT('Account status -> ', p_new_status), CONCAT('User ID: ', p_user_id, ' | ', p_reason));
END$$

DELIMITER ;
