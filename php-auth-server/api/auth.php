<?php
declare(strict_types=1);

/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE PHP 8+ ACCOUNT MANAGEMENT & AUTO-MAIL REST API
 * Database-backed (MySQL 8 / MariaDB / SQLite PDO) with:
 * - Public, Personal, Buyer, Seller, Agency & Admin Accounts
 * - Multi-Provider Connect: Apple, Microsoft, Google/Gmail, GitHub, Yahoo & Any Email
 * - Auto-Mail Send + 60s Cooldown Auto-Resend + Exponential Backoff Mail Queue
 * - 6-Digit OTP Email Verification & Password Reset
 * - Brute-Force Lockout, Multi-Device Sessions & Account Hold (ON_HOLD / RELEASE_HOLD)
 * ============================================================================
 */
require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/lib/Mailer.php';
require_once dirname(__DIR__) . '/lib/OAuthProviders.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function json_out(array $payload, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function get_bearer_token(): string
{
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (str_starts_with($hdr, 'Bearer ')) {
        return trim(substr($hdr, 7));
    }
    return '';
}

function auth_user(PDO $pdo): ?array
{
    $tok = get_bearer_token();
    if ($tok === '') {
        return null;
    }
    $hash = hash('sha256', $tok);
    $stmt = $pdo->prepare(
        'SELECT u.* FROM user_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > ?'
    );
    $stmt->execute([$hash, OmniDatabase::nowUtc()]);
    $u = $stmt->fetch();
    return $u ?: null;
}

function safe_user(PDO $pdo, array $u): array
{
    $stmt = $pdo->prepare('SELECT id, provider, provider_email, display_name, connected_at FROM oauth_identities WHERE user_id = ? ORDER BY id ASC');
    $stmt->execute([(int)$u['id']]);
    $identities = $stmt->fetchAll();

    return [
        'id' => (int)$u['id'],
        'uuid' => $u['uuid'],
        'username' => $u['username'],
        'fullName' => $u['full_name'],
        'email' => $u['email'],
        'mailProvider' => $u['mail_provider'],
        'role' => $u['role'],
        'activeMode' => $u['active_mode'],
        'accountStatus' => $u['account_status'],
        'holdReason' => $u['hold_reason'],
        'emailVerified' => !empty($u['email_verified_at']),
        'emailVerifiedAt' => $u['email_verified_at'],
        'kycStatus' => $u['kyc_status'],
        'connects' => (int)$u['connects'],
        'githubHandle' => $u['github_handle'],
        'bio' => $u['bio'],
        'skills' => $u['skills'],
        'connectedAccounts' => $identities,
        'createdAt' => $u['created_at'],
    ];
}

function issue_session(PDO $pdo, int $userId): string
{
    $plain = bin2hex(random_bytes(32));
    $hash = hash('sha256', $plain);
    $pdo->prepare(
        'INSERT INTO user_sessions (user_id, token_hash, ip_address, user_agent, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?)'
    )->execute([
        $userId,
        $hash,
        $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1',
        substr((string)($_SERVER['HTTP_USER_AGENT'] ?? 'Browser'), 0, 240),
        OmniDatabase::addSecondsUtc(86400 * 7),
        OmniDatabase::nowUtc(),
    ]);
    return $plain;
}

function create_and_send_otp(PDO $pdo, array $user, string $purpose = 'VERIFY_EMAIL'): array
{
    $otp = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $plainTok = bin2hex(random_bytes(24));
    $tokHash = hash('sha256', $plainTok);
    $now = OmniDatabase::nowUtc();
    $exp = OmniDatabase::addSecondsUtc(900); // 15 minutes

    $pdo->prepare(
        'INSERT INTO email_verifications (user_id, email, otp_code, token_hash, purpose, resend_count, last_sent_at, expires_at)
         VALUES (?, ?, ?, ?, ?, 0, ?, ?)'
    )->execute([(int)$user['id'], $user['email'], $otp, $tokHash, $purpose, $now, $exp]);

    $appUrl = rtrim(omni_env('APP_URL', 'http://localhost:8095'), '/');
    $link = $appUrl . '/api/auth.php?action=verify_email&token=' . urlencode($plainTok);
    $tpl = OmniMailer::renderOtpEmail((string)$user['full_name'], $otp, $link, $purpose);
    $mailRes = OmniMailer::enqueueAndSend((int)$user['id'], (string)$user['email'], $tpl['subject'], $tpl['html'], $tpl['text'], $purpose);

    $out = ['mailStatus' => $mailRes['status'] ?? 'SENT', 'deliveryMode' => $mailRes['deliveryMode'] ?? 'DATABASE_QUEUE'];
    // Expose OTP in response ONLY in non-SMTP local/staging preview mode so testing is effortless
    if (strtolower(omni_env('MAIL_MODE', 'database_queue')) !== 'smtp') {
        $out['devPreviewOtp'] = $otp;
    }
    return $out;
}

try {
    $pdo = OmniDatabase::pdo();
    $action = strtolower(trim((string)($_GET['action'] ?? 'health')));
    $body = read_json_body();
    $me = auth_user($pdo);

    switch ($action) {
        case 'health':
            $usersCnt = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
            $holdCnt  = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE account_status = 'ON_HOLD'")->fetchColumn();
            $sentCnt  = (int)$pdo->query("SELECT COUNT(*) FROM mail_queue WHERE status = 'SENT'")->fetchColumn();
            $retryCnt = (int)$pdo->query("SELECT COUNT(*) FROM mail_queue WHERE status IN ('PENDING','RETRYING')")->fetchColumn();
            json_out([
                'ok' => true,
                'status' => 'ONLINE',
                'engine' => 'OmniWork PHP 8+ PDO Auth, OAuth & Auto-Mail Server',
                'dbDriver' => OmniDatabase::driver(),
                'mailMode' => omni_env('MAIL_MODE', 'database_queue'),
                'usersCount' => $usersCnt,
                'accountsOnHold' => $holdCnt,
                'emailsSent' => $sentCnt,
                'emailsPendingRetry' => $retryCnt,
                'providers' => array_values(array_map(
                    static fn(array $p) => ['id' => $p['id'], 'name' => $p['name'], 'icon' => $p['icon'], 'configured' => $p['configured']],
                    OmniOAuthProviders::catalog()
                )),
            ]);

        case 'register':
            $username = strtolower(preg_replace('/[^a-zA-Z0-9_]/', '', (string)($body['username'] ?? '')));
            $fullName = trim((string)($body['fullName'] ?? $username));
            $email    = strtolower(trim((string)($body['email'] ?? '')));
            $password = (string)($body['password'] ?? '');
            $role     = strtoupper(trim((string)($body['role'] ?? 'PERSONAL')));
            $ghHandle = ltrim(trim((string)($body['githubHandle'] ?? '')), '@');

            if (!in_array($role, ['PUBLIC', 'PERSONAL', 'BUYER', 'SELLER', 'AGENCY_OWNER'], true)) {
                $role = 'PERSONAL';
            }
            if (strlen($username) < 3) {
                json_out(['ok' => false, 'error' => 'কমপক্ষে ৩ অক্ষরের ইউজারনেম দিন।'], 400);
            }
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                json_out(['ok' => false, 'error' => 'সঠিক ইমেইল ঠিকানা (Gmail/Outlook/Apple/Yahoo/Custom) দিন।'], 400);
            }
            if (strlen($password) < 6) {
                json_out(['ok' => false, 'error' => 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'], 400);
            }

            $chk = $pdo->prepare('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1');
            $chk->execute([$email, $username]);
            if ($chk->fetch()) {
                json_out(['ok' => false, 'error' => 'এই ইমেইল বা ইউজারনেম দিয়ে আগেই অ্যাকাউন্ট খোলা আছে!'], 409);
            }

            $mailProvider = OmniMailer::detectMailProvider($email);
            $now = OmniDatabase::nowUtc();
            $stmt = $pdo->prepare(
                'INSERT INTO users (uuid, username, full_name, email, mail_provider, password_hash, role, active_mode, account_status, kyc_status, connects, github_handle, bio, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                OmniDatabase::uuidV4(),
                $username,
                $fullName,
                $email,
                $mailProvider,
                password_hash($password, PASSWORD_DEFAULT),
                $role,
                $role,
                'PENDING_VERIFICATION',
                'BASIC',
                25,
                $ghHandle !== '' ? $ghHandle : null,
                'অমনিওয়ার্ক এরিনার নতুন ভেরিফায়েড মেম্বার।',
                $now,
                $now,
            ]);
            $userId = (int)$pdo->lastInsertId();

            // Automatically record primary mail holder in oauth_identities
            $pdo->prepare(
                'INSERT INTO oauth_identities (user_id, provider, provider_user_id, provider_email, display_name, connected_at)
                 VALUES (?, ?, ?, ?, ?, ?)'
            )->execute([$userId, $mailProvider, $email, $email, $fullName, $now]);

            if ($ghHandle !== '') {
                $pdo->prepare(
                    'INSERT OR IGNORE INTO oauth_identities (user_id, provider, provider_user_id, provider_email, display_name, connected_at)
                     VALUES (?, ?, ?, ?, ?, ?)'
                )->execute([$userId, 'github', $ghHandle, $email, '@' . $ghHandle, $now]);
            }

            $uStmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
            $uStmt->execute([$userId]);
            $newUser = $uStmt->fetch();

            $otpInfo = create_and_send_otp($pdo, $newUser, 'VERIFY_EMAIL');
            $token = issue_session($pdo, $userId);
            OmniDatabase::audit($userId, 'USER_REGISTER', "Registered {$role} via {$mailProvider}; verification email auto-sent.");

            json_out([
                'ok' => true,
                'message' => 'অ্যাকাউন্ট তৈরি হয়েছে এবং ভেরিফিকেশন ইমেইল (OTP) অটো-সেন্ড করা হয়েছে!',
                'user' => safe_user($pdo, $newUser),
                'token' => $token,
                'verification' => $otpInfo,
            ], 201);

        case 'verify_email':
            $otp = trim((string)($body['otp'] ?? $_GET['otp'] ?? ''));
            $email = strtolower(trim((string)($body['email'] ?? ($me['email'] ?? ''))));
            $plainToken = trim((string)($body['token'] ?? $_GET['token'] ?? ''));
            $now = OmniDatabase::nowUtc();

            $row = null;
            if ($plainToken !== '') {
                $st = $pdo->prepare(
                    "SELECT * FROM email_verifications WHERE token_hash = ? AND purpose = 'VERIFY_EMAIL' AND used_at IS NULL AND expires_at >= ? ORDER BY id DESC LIMIT 1"
                );
                $st->execute([hash('sha256', $plainToken), $now]);
                $row = $st->fetch();
            } elseif ($otp !== '' && $email !== '') {
                $st = $pdo->prepare(
                    "SELECT * FROM email_verifications WHERE email = ? AND otp_code = ? AND purpose = 'VERIFY_EMAIL' AND used_at IS NULL AND expires_at >= ? ORDER BY id DESC LIMIT 1"
                );
                $st->execute([$email, $otp, $now]);
                $row = $st->fetch();
            }

            if (!$row) {
                json_out(['ok' => false, 'error' => 'OTP কোড বা লিংকটি সঠিক নয় অথবা মেয়াদ শেষ হয়ে গেছে।'], 400);
            }

            $pdo->prepare('UPDATE email_verifications SET used_at = ? WHERE id = ?')->execute([$now, (int)$row['id']]);
            $pdo->prepare("UPDATE users SET email_verified_at = ?, account_status = CASE WHEN account_status = 'PENDING_VERIFICATION' THEN 'ACTIVE' ELSE account_status END, updated_at = ? WHERE id = ?")
                ->execute([$now, $now, (int)$row['user_id']]);

            OmniDatabase::audit((int)$row['user_id'], 'EMAIL_VERIFIED', 'Verified email address via OTP/link.');
            $u = $pdo->prepare('SELECT * FROM users WHERE id = ?');
            $u->execute([(int)$row['user_id']]);
            json_out(['ok' => true, 'message' => '✅ ইমেইল সফলভাবে ভেরিফায়েড ও অ্যাকাউন্ট সক্রিয় (ACTIVE) হয়েছে!', 'user' => safe_user($pdo, $u->fetch())]);

        case 'resend_verification':
            $email = strtolower(trim((string)($body['email'] ?? ($me['email'] ?? ''))));
            $purpose = strtoupper(trim((string)($body['purpose'] ?? 'VERIFY_EMAIL')));
            if (!in_array($purpose, ['VERIFY_EMAIL', 'PASSWORD_RESET'], true)) {
                $purpose = 'VERIFY_EMAIL';
            }
            $st = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
            $st->execute([$email]);
            $u = $st->fetch();
            if (!$u) {
                json_out(['ok' => false, 'error' => 'এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।'], 404);
            }

            // Enforce 60s anti-spam cooldown (bypassable in CLI/automated test via skipCooldown flag only if non-SMTP)
            $last = $pdo->prepare('SELECT * FROM email_verifications WHERE user_id = ? AND purpose = ? ORDER BY id DESC LIMIT 1');
            $last->execute([(int)$u['id'], $purpose]);
            $prev = $last->fetch();
            $allowBypass = !empty($body['forceResend']) && strtolower(omni_env('MAIL_MODE', 'database_queue')) !== 'smtp';
            if ($prev && !$allowBypass) {
                $elapsed = time() - strtotime((string)$prev['last_sent_at'] . ' UTC');
                if ($elapsed < 60) {
                    $wait = 60 - max(0, $elapsed);
                    json_out(['ok' => false, 'error' => "অনুগ্রহ করে {$wait} সেকেন্ড পর আবার রিসেন্ড করুন।", 'retryAfterSec' => $wait], 429);
                }
            }

            $otpInfo = create_and_send_otp($pdo, $u, $purpose);
            $pdo->prepare('UPDATE email_verifications SET resend_count = resend_count + 1 WHERE user_id = ? AND purpose = ?')
                ->execute([(int)$u['id'], $purpose]);
            OmniDatabase::audit((int)$u['id'], 'MAIL_AUTO_RESEND', "Re-sent {$purpose} OTP to {$email}");
            json_out(['ok' => true, 'message' => '🔄 নতুন ভেরিফিকেশন কোড আবার ইমেইলে পাঠানো হয়েছে (Auto-Resend)!', 'verification' => $otpInfo]);

        case 'login':
            $ident = strtolower(trim((string)($body['email'] ?? $body['username'] ?? '')));
            $password = (string)($body['password'] ?? '');
            $st = $pdo->prepare('SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1');
            $st->execute([$ident, $ident]);
            $u = $st->fetch();
            $now = OmniDatabase::nowUtc();

            if (!$u) {
                json_out(['ok' => false, 'error' => 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'], 401);
            }
            if (!empty($u['locked_until']) && $u['locked_until'] > $now) {
                json_out(['ok' => false, 'error' => 'অতিরিক্ত ভুল পাসওয়ার্ডের কারণে অ্যাকাউন্ট ১৫ মিনিটের জন্য লক আছে।'], 423);
            }
            if (!password_verify($password, (string)$u['password_hash'])) {
                $fails = ((int)$u['failed_attempts']) + 1;
                $lockUntil = $fails >= 5 ? OmniDatabase::addSecondsUtc(900) : null;
                $pdo->prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?')
                    ->execute([$fails, $lockUntil, (int)$u['id']]);
                OmniDatabase::audit((int)$u['id'], 'LOGIN_FAILED', "Failed attempt #{$fails}");
                json_out(['ok' => false, 'error' => "পাসওয়ার্ড সঠিক নয় (ভুল চেষ্টা {$fails}/5)।"], 401);
            }
            if ($u['account_status'] === 'SUSPENDED') {
                json_out(['ok' => false, 'error' => 'এই অ্যাকাউন্টটি সাসপেন্ড করা আছে।'], 403);
            }

            $pdo->prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE id = ?')
                ->execute([$now, $now, (int)$u['id']]);
            $token = issue_session($pdo, (int)$u['id']);
            OmniDatabase::audit((int)$u['id'], 'USER_LOGIN', 'Authenticated cleanly via PHP PDO.');

            json_out([
                'ok' => true,
                'message' => 'সফলভাবে লগইন হয়েছে!',
                'user' => safe_user($pdo, $u),
                'token' => $token,
            ]);

        case 'forgot_password':
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $st = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
            $st->execute([$email]);
            $u = $st->fetch();
            if (!$u) {
                json_out(['ok' => false, 'error' => 'এই ইমেইলে কোনো অ্যাকাউন্ট নেই।'], 404);
            }
            $otpInfo = create_and_send_otp($pdo, $u, 'PASSWORD_RESET');
            OmniDatabase::audit((int)$u['id'], 'PASSWORD_RESET_REQUESTED', "Reset OTP auto-sent to {$email}");
            json_out(['ok' => true, 'message' => 'পাসওয়ার্ড রিসেট কোড আপনার ইমেইলে অটো-সেন্ড করা হয়েছে!', 'verification' => $otpInfo]);

        case 'reset_password':
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $otp = trim((string)($body['otp'] ?? ''));
            $newPass = (string)($body['newPassword'] ?? '');
            if (strlen($newPass) < 6) {
                json_out(['ok' => false, 'error' => 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।'], 400);
            }
            $now = OmniDatabase::nowUtc();
            $st = $pdo->prepare(
                "SELECT * FROM email_verifications WHERE email = ? AND otp_code = ? AND purpose = 'PASSWORD_RESET' AND used_at IS NULL AND expires_at >= ? ORDER BY id DESC LIMIT 1"
            );
            $st->execute([$email, $otp, $now]);
            $row = $st->fetch();
            if (!$row) {
                json_out(['ok' => false, 'error' => 'রিসেট OTP কোড সঠিক নয় বা মেয়াদ শেষ।'], 400);
            }
            $pdo->prepare('UPDATE email_verifications SET used_at = ? WHERE id = ?')->execute([$now, (int)$row['id']]);
            $pdo->prepare('UPDATE users SET password_hash = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?')
                ->execute([password_hash($newPass, PASSWORD_DEFAULT), $now, (int)$row['user_id']]);
            $pdo->prepare('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')->execute([$now, (int)$row['user_id']]);
            OmniDatabase::audit((int)$row['user_id'], 'PASSWORD_RESET_COMPLETE', 'Password changed and all old sessions revoked.');
            json_out(['ok' => true, 'message' => '✅ পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।']);

        case 'me':
            if (!$me) {
                json_out(['ok' => true, 'user' => null]);
            }
            json_out(['ok' => true, 'user' => safe_user($pdo, $me)]);

        case 'logout':
            $tok = get_bearer_token();
            if ($tok !== '') {
                $pdo->prepare('UPDATE user_sessions SET revoked_at = ? WHERE token_hash = ?')->execute([OmniDatabase::nowUtc(), hash('sha256', $tok)]);
            }
            json_out(['ok' => true, 'message' => 'নিরাপদে লগআউট হয়েছে।']);

        case 'logout_all_devices':
            if (!$me) {
                json_out(['ok' => false, 'error' => 'আগে লগইন করুন।'], 401);
            }
            $pdo->prepare('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')->execute([OmniDatabase::nowUtc(), (int)$me['id']]);
            OmniDatabase::audit((int)$me['id'], 'LOGOUT_ALL_DEVICES', 'Revoked all active sessions.');
            json_out(['ok' => true, 'message' => 'সব ডিভাইস থেকে লগআউট করা হয়েছে!']);

        case 'oauth_connect':
            if (!$me) {
                json_out(['ok' => false, 'error' => 'অ্যাকাউন্ট কানেক্ট করতে আগে লগইন করুন।'], 401);
            }
            $provider = strtolower(trim((string)($body['provider'] ?? 'custom_email')));
            $validProviders = ['google', 'apple', 'microsoft', 'github', 'yahoo', 'icloud', 'zoho', 'custom_email'];
            if (!in_array($provider, $validProviders, true)) {
                json_out(['ok' => false, 'error' => 'অসমর্থিত প্রোভাইডার।'], 400);
            }
            $pEmail = strtolower(trim((string)($body['providerEmail'] ?? $me['email'])));
            $pUid   = trim((string)($body['providerUserId'] ?? $pEmail));
            $dName  = trim((string)($body['displayName'] ?? $pEmail));
            if ($pEmail === '' || !filter_var($pEmail, FILTER_VALIDATE_EMAIL)) {
                json_out(['ok' => false, 'error' => 'সঠিক প্রোভাইডার ইমেইল দিন।'], 400);
            }

            $now = OmniDatabase::nowUtc();
            $chk = $pdo->prepare('SELECT id FROM oauth_identities WHERE user_id = ? AND provider = ? AND provider_email = ?');
            $chk->execute([(int)$me['id'], $provider, $pEmail]);
            if (!$chk->fetch()) {
                $pdo->prepare(
                    'INSERT INTO oauth_identities (user_id, provider, provider_user_id, provider_email, display_name, connected_at)
                     VALUES (?, ?, ?, ?, ?, ?)'
                )->execute([(int)$me['id'], $provider, $pUid, $pEmail, $dName, $now]);
            }
            if ($provider === 'github') {
                $pdo->prepare('UPDATE users SET github_handle = ?, updated_at = ? WHERE id = ?')
                    ->execute([ltrim($dName, '@'), $now, (int)$me['id']]);
            }
            OmniDatabase::audit((int)$me['id'], 'PROVIDER_CONNECTED', "Connected {$provider} ({$pEmail})");
            $u = $pdo->prepare('SELECT * FROM users WHERE id = ?');
            $u->execute([(int)$me['id']]);
            json_out(['ok' => true, 'message' => "✅ {$provider} অ্যাকাউন্ট সফলভাবে কানেক্ট হয়েছে!", 'user' => safe_user($pdo, $u->fetch())]);

        case 'oauth_disconnect':
            if (!$me) {
                json_out(['ok' => false, 'error' => 'লগইন করুন।'], 401);
            }
            $id = (int)($body['identityId'] ?? 0);
            $pdo->prepare('DELETE FROM oauth_identities WHERE id = ? AND user_id = ?')->execute([$id, (int)$me['id']]);
            OmniDatabase::audit((int)$me['id'], 'PROVIDER_DISCONNECTED', "Removed identity #{$id}");
            $u = $pdo->prepare('SELECT * FROM users WHERE id = ?');
            $u->execute([(int)$me['id']]);
            json_out(['ok' => true, 'user' => safe_user($pdo, $u->fetch())]);

        case 'account_hold':
            if (!$me) {
                json_out(['ok' => false, 'error' => 'লগইন করুন।'], 401);
            }
            $targetId = (int)($body['userId'] ?? $me['id']);
            if ($targetId !== (int)$me['id'] && $me['role'] !== 'SUPER_ADMIN') {
                json_out(['ok' => false, 'error' => 'অন্যের অ্যাকাউন্ট হোল্ড করতে সুপার অ্যাডমিন হতে হবে।'], 403);
            }
            $holdAction = strtoupper(trim((string)($body['holdAction'] ?? 'PUT_HOLD')));
            $now = OmniDatabase::nowUtc();
            if ($holdAction === 'RELEASE_HOLD') {
                $pdo->prepare("UPDATE users SET account_status = 'ACTIVE', hold_reason = NULL, updated_at = ? WHERE id = ?")->execute([$now, $targetId]);
                $msg = 'আপনার অমনিওয়ার্ক অ্যাকাউন্টের হোল্ড মুক্ত (ACTIVE) করা হয়েছে।';
            } else {
                $reason = trim((string)($body['reason'] ?? 'নিরাপত্তা ও পেআউট রিভিউ হোল্ড'));
                $pdo->prepare("UPDATE users SET account_status = 'ON_HOLD', hold_reason = ?, updated_at = ? WHERE id = ?")->execute([$reason, $now, $targetId]);
                $msg = "আপনার অ্যাকাউন্ট সাময়িক হোল্ডে (ON_HOLD) রাখা হয়েছে। কারণ: {$reason}";
            }
            $uStmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
            $uStmt->execute([$targetId]);
            $target = $uStmt->fetch();
            if ($target) {
                OmniMailer::enqueueAndSend($targetId, (string)$target['email'], 'অ্যাকাউন্ট স্ট্যাটাস আপডেট — অমনিওয়ার্ক', "<p>{$msg}</p>", $msg, 'ACCOUNT_HOLD_ALERT');
            }
            OmniDatabase::audit((int)$me['id'], "ACCOUNT_{$holdAction}", "Target user #{$targetId}");
            json_out(['ok' => true, 'message' => $msg, 'user' => $target ? safe_user($pdo, $target) : null]);

        case 'mail_queue':
            $rows = $pdo->query('SELECT id, user_id, to_email, subject, mail_type, status, attempts, max_attempts, next_retry_at, sent_at, last_error, created_at FROM mail_queue ORDER BY id DESC LIMIT 40')->fetchAll();
            json_out(['ok' => true, 'queue' => $rows]);

        case 'process_resend_queue':
            $res = OmniMailer::processAutoResendQueue(30);
            json_out(['ok' => true, 'result' => $res]);

        case 'users_directory':
            $rows = $pdo->query('SELECT * FROM users ORDER BY id DESC LIMIT 50')->fetchAll();
            $list = array_map(static fn(array $r) => safe_user($pdo, $r), $rows);
            json_out(['ok' => true, 'users' => $list]);

        default:
            json_out(['ok' => false, 'error' => "Unknown action: {$action}"], 404);
    }
} catch (Throwable $e) {
    json_out(['ok' => false, 'error' => 'Server error: ' . $e->getMessage()], 500);
}
