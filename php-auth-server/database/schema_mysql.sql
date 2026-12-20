-- ============================================================================
-- OMNIWORK ARENA — PRODUCTION MYSQL / MARIADB DATABASE SCHEMA (PHP 8+ PDO)
-- Complete Multi-Provider Auth, Account Hold, Auto-Mail & Auto-Resend Queue
-- ============================================================================

CREATE DATABASE IF NOT EXISTS omniwork_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE omniwork_auth;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  username VARCHAR(40) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  mail_provider VARCHAR(60) NOT NULL DEFAULT 'custom',
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('PUBLIC','PERSONAL','BUYER','SELLER','AGENCY_OWNER','SUPER_ADMIN') NOT NULL DEFAULT 'PERSONAL',
  active_mode ENUM('PUBLIC','PERSONAL','BUYER','SELLER','AGENCY_OWNER','SUPER_ADMIN') NOT NULL DEFAULT 'PERSONAL',
  account_status ENUM('PENDING_VERIFICATION','ACTIVE','ON_HOLD','SUSPENDED') NOT NULL DEFAULT 'PENDING_VERIFICATION',
  hold_reason VARCHAR(255) DEFAULT NULL,
  email_verified_at DATETIME DEFAULT NULL,
  kyc_status ENUM('UNVERIFIED','BASIC','VERIFIED') NOT NULL DEFAULT 'UNVERIFIED',
  connects INT NOT NULL DEFAULT 25,
  github_handle VARCHAR(80) DEFAULT NULL,
  bio VARCHAR(500) DEFAULT NULL,
  skills VARCHAR(255) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  failed_attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until DATETIME DEFAULT NULL,
  last_login_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (account_status),
  INDEX idx_users_provider (mail_provider)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS oauth_identities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  provider ENUM('google','apple','microsoft','github','yahoo','icloud','zoho','custom_email') NOT NULL,
  provider_user_id VARCHAR(190) NOT NULL,
  provider_email VARCHAR(190) NOT NULL,
  display_name VARCHAR(120) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  connected_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_provider_uid (provider, provider_user_id),
  UNIQUE KEY uq_user_provider_email (user_id, provider, provider_email),
  CONSTRAINT fk_oauth_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS email_verifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  email VARCHAR(190) NOT NULL,
  otp_code VARCHAR(10) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  purpose ENUM('VERIFY_EMAIL','PASSWORD_RESET','LOGIN_2FA') NOT NULL DEFAULT 'VERIFY_EMAIL',
  resend_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  last_sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  used_at DATETIME DEFAULT NULL,
  INDEX idx_ev_user_purpose (user_id, purpose),
  INDEX idx_ev_token (token_hash),
  CONSTRAINT fk_ev_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mail_queue (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED DEFAULT NULL,
  to_email VARCHAR(190) NOT NULL,
  subject VARCHAR(220) NOT NULL,
  body_html MEDIUMTEXT NOT NULL,
  body_text TEXT NOT NULL,
  mail_type VARCHAR(50) NOT NULL DEFAULT 'TRANSACTIONAL',
  status ENUM('PENDING','SENT','RETRYING','FAILED') NOT NULL DEFAULT 'PENDING',
  attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
  max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 5,
  next_retry_at DATETIME DEFAULT NULL,
  sent_at DATETIME DEFAULT NULL,
  last_error VARCHAR(500) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_mq_status_retry (status, next_retry_at),
  CONSTRAINT fk_mq_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  ip_address VARCHAR(64) DEFAULT NULL,
  user_agent VARCHAR(255) DEFAULT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sess_user (user_id),
  CONSTRAINT fk_sess_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED DEFAULT NULL,
  action VARCHAR(80) NOT NULL,
  ip_address VARCHAR(64) DEFAULT NULL,
  details TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_user (user_id),
  INDEX idx_audit_action (action)
) ENGINE=InnoDB;
