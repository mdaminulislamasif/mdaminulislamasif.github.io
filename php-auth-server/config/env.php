<?php
declare(strict_types=1);

/**
 * Lightweight zero-dependency .env loader for OmniWork PHP Auth Server
 */
function omni_load_env(string $baseDir): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;
    $envPath = $baseDir . DIRECTORY_SEPARATOR . '.env';
    if (!is_file($envPath)) {
        return;
    }
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if (!is_array($lines)) {
        return;
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#') || !str_contains($trimmed, '=')) {
            continue;
        }
        [$key, $val] = explode('=', $trimmed, 2);
        $key = trim($key);
        $val = trim($val);
        if ((str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))) {
            $val = substr($val, 1, -1);
        }
        if ($key !== '' && getenv($key) === false) {
            putenv("{$key}={$val}");
            $_ENV[$key] = $val;
        }
    }
}

function omni_env(string $key, string $default = ''): string
{
    $v = getenv($key);
    return ($v !== false && $v !== '') ? (string)$v : $default;
}
