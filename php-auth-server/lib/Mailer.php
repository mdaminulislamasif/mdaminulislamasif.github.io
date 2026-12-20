<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/database.php';

/**
 * ============================================================================
 * OMNIWORK PHP AUTO-MAIL & AUTO-RESEND QUEUE ENGINE (Zero Composer Dependencies)
 * - Native SMTP STARTTLS / SSL client (Gmail, Microsoft Outlook, Yahoo, Zoho, Brevo, cPanel)
 * - Every email is stored in SQL `mail_queue` first for 100% reliability
 * - Automatic Exponential-Backoff Auto-Resend on failure (1m -> 5m -> 15m -> 30m -> 60m)
 * ============================================================================
 */
final class OmniMailer
{
    public static function detectMailProvider(string $email): string
    {
        $domain = strtolower(trim((string)substr(strrchr($email, '@') ?: '', 1)));
        return match (true) {
            in_array($domain, ['gmail.com', 'googlemail.com'], true) => 'google',
            in_array($domain, ['icloud.com', 'me.com', 'mac.com', 'privaterelay.appleid.com'], true) => 'apple',
            in_array($domain, ['outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'office365.com'], true) => 'microsoft',
            in_array($domain, ['yahoo.com', 'ymail.com', 'rocketmail.com'], true) => 'yahoo',
            in_array($domain, ['zoho.com', 'zohomail.com'], true) => 'zoho',
            default => 'custom_email',
        };
    }

    /**
     * Queue email in SQL database AND attempt immediate delivery (Auto-Send)
     */
    public static function enqueueAndSend(
        ?int $userId,
        string $toEmail,
        string $subject,
        string $bodyHtml,
        string $bodyText,
        string $mailType = 'TRANSACTIONAL'
    ): array {
        $pdo = OmniDatabase::pdo();
        $now = OmniDatabase::nowUtc();
        $stmt = $pdo->prepare(
            'INSERT INTO mail_queue (user_id, to_email, subject, body_html, body_text, mail_type, status, attempts, max_attempts, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, 5, ?)'
        );
        $stmt->execute([$userId, $toEmail, $subject, $bodyHtml, $bodyText, $mailType, 'PENDING', $now]);
        $queueId = (int)$pdo->lastInsertId();

        return self::deliverQueueItem($queueId);
    }

    /**
     * Deliver a specific mail_queue record; schedules automatic Auto-Resend if SMTP fails
     */
    public static function deliverQueueItem(int $queueId): array
    {
        $pdo = OmniDatabase::pdo();
        $stmt = $pdo->prepare('SELECT * FROM mail_queue WHERE id = ?');
        $stmt->execute([$queueId]);
        $item = $stmt->fetch();
        if (!$item) {
            return ['ok' => false, 'error' => 'Mail queue record not found'];
        }

        $attempts = ((int)$item['attempts']) + 1;
        $maxAttempts = (int)$item['max_attempts'];
        $mode = strtolower(omni_env('MAIL_MODE', 'database_queue'));

        if ($mode !== 'smtp') {
            // Database Queue / Staging Mode: records full rendered email as SENT in SQL DB
            $pdo->prepare(
                'UPDATE mail_queue SET status = ?, attempts = ?, sent_at = ?, last_error = NULL WHERE id = ?'
            )->execute(['SENT', $attempts, OmniDatabase::nowUtc(), $queueId]);
            return [
                'ok' => true,
                'queueId' => $queueId,
                'status' => 'SENT',
                'deliveryMode' => 'DATABASE_QUEUE_PREVIEW',
            ];
        }

        try {
            self::sendViaSmtp(
                (string)$item['to_email'],
                (string)$item['subject'],
                (string)$item['body_html'],
                (string)$item['body_text']
            );
            $pdo->prepare(
                'UPDATE mail_queue SET status = ?, attempts = ?, sent_at = ?, next_retry_at = NULL, last_error = NULL WHERE id = ?'
            )->execute(['SENT', $attempts, OmniDatabase::nowUtc(), $queueId]);
            return ['ok' => true, 'queueId' => $queueId, 'status' => 'SENT', 'deliveryMode' => 'SMTP_LIVE'];
        } catch (Throwable $e) {
            // Exponential Backoff Auto-Resend schedule: 1m, 5m, 15m, 30m, 60m
            $backoffSeconds = [60, 300, 900, 1800, 3600];
            $delay = $backoffSeconds[min($attempts - 1, count($backoffSeconds) - 1)];
            $nextStatus = $attempts >= $maxAttempts ? 'FAILED' : 'RETRYING';
            $nextRetry = $nextStatus === 'RETRYING' ? OmniDatabase::addSecondsUtc($delay) : null;

            $pdo->prepare(
                'UPDATE mail_queue SET status = ?, attempts = ?, next_retry_at = ?, last_error = ? WHERE id = ?'
            )->execute([$nextStatus, $attempts, $nextRetry, substr($e->getMessage(), 0, 480), $queueId]);

            return [
                'ok' => false,
                'queueId' => $queueId,
                'status' => $nextStatus,
                'nextRetryAt' => $nextRetry,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Auto-Resend Worker: picks up all PENDING / RETRYING emails whose next_retry_at <= NOW
     */
    public static function processAutoResendQueue(int $limit = 20): array
    {
        $pdo = OmniDatabase::pdo();
        $now = OmniDatabase::nowUtc();
        $stmt = $pdo->prepare(
            "SELECT id FROM mail_queue
             WHERE (status = 'PENDING' OR (status = 'RETRYING' AND (next_retry_at IS NULL OR next_retry_at <= ?)))
               AND attempts < max_attempts
             ORDER BY id ASC
             LIMIT ?"
        );
        $stmt->execute([$now, $limit]);
        $ids = $stmt->fetchAll(PDO::FETCH_COLUMN);

        $results = ['processed' => 0, 'sent' => 0, 'retrying' => 0, 'failed' => 0];
        foreach ($ids as $id) {
            $res = self::deliverQueueItem((int)$id);
            $results['processed']++;
            if (($res['status'] ?? '') === 'SENT') {
                $results['sent']++;
            } elseif (($res['status'] ?? '') === 'RETRYING') {
                $results['retrying']++;
            } else {
                $results['failed']++;
            }
        }
        return $results;
    }

    /**
     * Native PHP SMTP STARTTLS / SSL Client (No external library required)
     */
    private static function sendViaSmtp(string $to, string $subject, string $html, string $text): void
    {
        $host = omni_env('SMTP_HOST', 'smtp.gmail.com');
        $port = (int)omni_env('SMTP_PORT', '587');
        $enc  = strtolower(omni_env('SMTP_ENCRYPTION', 'tls'));
        $user = omni_env('SMTP_USER', '');
        $pass = omni_env('SMTP_PASS', '');
        $fromEmail = omni_env('MAIL_FROM_EMAIL', $user ?: 'no-reply@omniwork.local');
        $fromName  = omni_env('MAIL_FROM_NAME', 'OmniWork Arena');

        $target = ($enc === 'ssl') ? "ssl://{$host}:{$port}" : "tcp://{$host}:{$port}";
        $fp = @stream_socket_client($target, $errno, $errstr, 15);
        if (!$fp) {
            throw new RuntimeException("SMTP connect failed ({$errno}): {$errstr}");
        }
        stream_set_timeout($fp, 15);

        $expect = static function ($sock, int $code): string {
            $resp = '';
            while (($line = fgets($sock, 515)) !== false) {
                $resp .= $line;
                if (strlen($line) >= 4 && $line[3] === ' ') {
                    break;
                }
            }
            if ((int)substr($resp, 0, 3) !== $code) {
                throw new RuntimeException("SMTP expected {$code}, got: " . trim($resp));
            }
            return $resp;
        };
        $cmd = static function ($sock, string $command, int $code) use ($expect): string {
            fwrite($sock, $command . "\r\n");
            return $expect($sock, $code);
        };

        $expect($fp, 220);
        $cmd($fp, 'EHLO omniwork.local', 250);
        if ($enc === 'tls') {
            $cmd($fp, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('SMTP STARTTLS negotiation failed');
            }
            $cmd($fp, 'EHLO omniwork.local', 250);
        }
        if ($user !== '' && $pass !== '') {
            $cmd($fp, 'AUTH LOGIN', 334);
            $cmd($fp, base64_encode($user), 334);
            $cmd($fp, base64_encode($pass), 235);
        }

        $cmd($fp, "MAIL FROM:<{$fromEmail}>", 250);
        $cmd($fp, "RCPT TO:<{$to}>", 250);
        $cmd($fp, 'DATA', 354);

        $boundary = 'omni_' . bin2hex(random_bytes(8));
        $encodedSubj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
        $headers = [
            "From: {$fromName} <{$fromEmail}>",
            "To: <{$to}>",
            "Subject: {$encodedSubj}",
            'MIME-Version: 1.0',
            "Content-Type: multipart/alternative; boundary=\"{$boundary}\"",
        ];
        $payload = implode("\r\n", $headers) . "\r\n\r\n"
            . "--{$boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($text)) . "\r\n"
            . "--{$boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($html)) . "\r\n"
            . "--{$boundary}--\r\n.";

        $cmd($fp, $payload, 250);
        fwrite($fp, "QUIT\r\n");
        fclose($fp);
    }

    /**
     * Branded Alien Classic Bilingual Verification / OTP Email Template
     */
    public static function renderOtpEmail(string $fullName, string $otp, string $verifyLink, string $purpose = 'VERIFY_EMAIL'): array
    {
        $title = $purpose === 'PASSWORD_RESET'
            ? 'পাসওয়ার্ড রিসেট কোড — অমনিওয়ার্ক এরিনা'
            : 'ইমেইল ভেরিফিকেশন কোড — অমনিওয়ার্ক এরিনা';

        $text = "প্রিয় {$fullName},\n\nআপনার অমনিওয়ার্ক এরিনা ভেরিফিকেশন কোড: {$otp}\nলিংক: {$verifyLink}\nএই কোডটি ১৫ মিনিট পর্যন্ত কার্যকর থাকবে।\n";
        $html = <<<HTML
<!DOCTYPE html>
<html lang="bn">
<body style="margin:0;padding:24px;background:#06090f;color:#f3f7fc;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:540px;margin:0 auto;background:#0d141f;border:1px solid #00ff88;border-radius:16px;padding:28px;">
    <div style="color:#00ff88;font-weight:800;font-size:13px;letter-spacing:1px;">👽 OMNIWORK ARENA SECURITY</div>
    <h2 style="margin:10px 0 8px;color:#ffffff;">{$title}</h2>
    <p style="color:#c9d6e8;line-height:1.6;">প্রিয় <strong>{$fullName}</strong>, আপনার অ্যাকাউন্ট নিরাপদে ভেরিফাই করতে নিচের ৬-ডিজিটের OTP কোডটি বসান:</p>
    <div style="margin:20px 0;padding:18px;text-align:center;background:#121c2b;border:1px dashed #22e5ff;border-radius:12px;font-size:32px;font-weight:900;letter-spacing:8px;color:#00ff88;">
      {$otp}
    </div>
    <p style="text-align:center;margin:20px 0;">
      <a href="{$verifyLink}" style="display:inline-block;padding:12px 24px;background:#00ff88;color:#04120c;text-decoration:none;font-weight:800;border-radius:10px;">১ ক্লিকে ইমেইল ভেরিফাই করুন →</a>
    </p>
    <p style="font-size:12px;color:#8499b5;">কোডটি ১৫ মিনিটের মধ্যে মেয়াদোত্তীর্ণ হবে। আপনি এটি অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।</p>
  </div>
</body>
</html>
HTML;
        return ['subject' => $title, 'html' => $html, 'text' => $text];
    }
}
