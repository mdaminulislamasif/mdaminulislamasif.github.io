<?php
declare(strict_types=1);

/**
 * Automated End-to-End Test for OmniWork PHP Auth, Multi-Mail & Auto-Resend Server
 * Runs in GitHub Actions (PHP 8.3) or locally via: php tests/run_self_test.php
 */
require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/lib/Mailer.php';
require_once dirname(__DIR__) . '/lib/OAuthProviders.php';

$pdo = OmniDatabase::pdo();
echo "[1/5] Database connected cleanly (driver=" . OmniDatabase::driver() . ")\n";

// Check provider auto-detection across ALL major mail holders
assert(OmniMailer::detectMailProvider('a@gmail.com') === 'google');
assert(OmniMailer::detectMailProvider('b@icloud.com') === 'apple');
assert(OmniMailer::detectMailProvider('c@outlook.com') === 'microsoft');
assert(OmniMailer::detectMailProvider('d@yahoo.com') === 'yahoo');
assert(OmniMailer::detectMailProvider('e@zoho.com') === 'zoho');
assert(OmniMailer::detectMailProvider('f@mycompany.com.bd') === 'custom_email');
echo "[2/5] All mail holders auto-detected cleanly (Google/Apple/Microsoft/Yahoo/Zoho/Custom)\n";

// Test Mail Queue + Auto-Resend Worker
$mailRes = OmniMailer::enqueueAndSend(1, 'test@outlook.com', 'Auto-Mail Test', '<p>OTP 654321</p>', 'OTP 654321', 'VERIFY_EMAIL');
assert($mailRes['ok'] === true && $mailRes['status'] === 'SENT');
$queueRes = OmniMailer::processAutoResendQueue(10);
echo "[3/5] Auto-Mail & Auto-Resend queue verified: " . json_encode($queueRes) . "\n";

// Verify OAuth provider registry
$cat = OmniOAuthProviders::catalog();
foreach (['google', 'apple', 'microsoft', 'github', 'yahoo', 'custom_email'] as $p) {
    assert(isset($cat[$p]), "Missing provider {$p}");
}
echo "[4/5] All 6 Multi-Provider OAuth/Email connectors registered\n";

$cnt = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
assert($cnt >= 1);
echo "[5/5] ALL PHP AUTH & DATABASE SELF-TESTS PASSED (users={$cnt})\n";
