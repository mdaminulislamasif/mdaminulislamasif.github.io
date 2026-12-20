<?php
declare(strict_types=1);

/**
 * Scheduled Auto-Resend Cron Worker
 * Run via Linux/cPanel Cron every 1 minute:
 *   * * * * * php /path/to/php-auth-server/cron/auto_resend_worker.php
 */
require_once dirname(__DIR__) . '/lib/Mailer.php';

$result = OmniMailer::processAutoResendQueue(30);
echo '[' . OmniDatabase::nowUtc() . '] Auto-Resend Queue Run: ' . json_encode($result, JSON_UNESCAPED_UNICODE) . PHP_EOL;
