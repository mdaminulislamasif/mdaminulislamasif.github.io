<?php
declare(strict_types=1);

require_once __DIR__ . '/env.php';
omni_load_env(dirname(__DIR__));

/**
 * Production PDO Database Manager — supports BOTH MySQL/MariaDB & SQLite
 */
final class OmniDatabase
{
    private static ?PDO $pdo = null;
    private static string $activeDriver = 'sqlite';

    public static function driver(): string
    {
        return self::$activeDriver;
    }

    public static function pdo(): PDO
    {
        if (self::$pdo instanceof PDO) {
            return self::$pdo;
        }

        $driver = strtolower(omni_env('DB_DRIVER', 'sqlite'));
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];

        if ($driver === 'mysql') {
            $host = omni_env('DB_HOST', '127.0.0.1');
            $port = omni_env('DB_PORT', '3306');
            $name = omni_env('DB_NAME', 'omniwork_auth');
            $user = omni_env('DB_USER', 'root');
            $pass = omni_env('DB_PASS', '');
            $dsn  = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
            self::$pdo = new PDO($dsn, $user, $pass, $options);
            self::$activeDriver = 'mysql';
            return self::$pdo;
        }

        // Zero-setup SQLite PDO database (stored inside php-auth-server/storage/)
        $storageDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'storage';
        if (!is_dir($storageDir)) {
            mkdir($storageDir, 0755, true);
        }
        $dbFile = $storageDir . DIRECTORY_SEPARATOR . 'omniwork_php_auth.sqlite';
        self::$pdo = new PDO('sqlite:' . $dbFile, null, null, $options);
        self::$pdo->exec('PRAGMA foreign_keys = ON;');
        self::$pdo->exec('PRAGMA journal_mode = WAL;');
        self::$activeDriver = 'sqlite';

        $schemaFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'database' . DIRECTORY_SEPARATOR . 'schema_sqlite.sql';
        if (is_file($schemaFile)) {
            self::$pdo->exec((string)file_get_contents($schemaFile));
        }
        self::seedDefaults(self::$pdo);
        return self::$pdo;
    }

    public static function nowUtc(): string
    {
        return gmdate('Y-m-d H:i:s');
    }

    public static function addSecondsUtc(int $seconds): string
    {
        return gmdate('Y-m-d H:i:s', time() + $seconds);
    }

    public static function uuidV4(): string
    {
        $b = random_bytes(16);
        $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
        $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
    }

    public static function audit(?int $userId, string $action, string $details): void
    {
        $pdo = self::pdo();
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        $stmt = $pdo->prepare('INSERT INTO audit_logs (user_id, action, ip_address, details, created_at) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$userId, $action, $ip, $details, self::nowUtc()]);
    }

    private static function seedDefaults(PDO $pdo): void
    {
        $count = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        if ($count > 0) {
            return;
        }
        $now = self::nowUtc();
        $stmt = $pdo->prepare(
            'INSERT INTO users (uuid, username, full_name, email, mail_provider, password_hash, role, active_mode, account_status, email_verified_at, kyc_status, connects, github_handle, bio, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            self::uuidV4(),
            'asif_owner',
            'আসিফ (প্ল্যাটফর্ম মালিক)',
            'admin@omniwork.local',
            'custom_email',
            password_hash('Admin@1234', PASSWORD_DEFAULT),
            'SUPER_ADMIN',
            'SUPER_ADMIN',
            'ACTIVE',
            $now,
            'VERIFIED',
            250,
            'mdaminulislamasif',
            'OmniWork Arena Founder & Super Admin',
            $now,
            $now,
        ]);
        $ownerId = (int)$pdo->lastInsertId();
        $pdo->prepare(
            'INSERT INTO oauth_identities (user_id, provider, provider_user_id, provider_email, display_name, connected_at)
             VALUES (?, ?, ?, ?, ?, ?)'
        )->execute([$ownerId, 'github', 'mdaminulislamasif', 'admin@omniwork.local', 'mdaminulislamasif', $now]);
    }
}
