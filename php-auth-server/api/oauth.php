<?php
declare(strict_types=1);

/**
 * OAuth 2.0 / OIDC Redirect Initiator & Callback Endpoint
 * Supports: Apple Sign-In, Microsoft (Outlook/Live), Google (Gmail), GitHub, Yahoo
 */
require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/lib/OAuthProviders.php';

session_start();
$provider = strtolower(trim((string)($_GET['provider'] ?? '')));
$code = trim((string)($_GET['code'] ?? $_POST['code'] ?? ''));

if ($provider === '') {
    http_response_code(400);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Missing ?provider=google|apple|microsoft|github|yahoo'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Step 1: Start OAuth redirect flow
if ($code === '') {
    $state = bin2hex(random_bytes(16));
    $_SESSION['omni_oauth_state'] = $state;
    $url = OmniOAuthProviders::buildAuthorizeUrl($provider, $state);
    if ($url === null) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(400);
        echo json_encode([
            'ok' => false,
            'provider' => $provider,
            'error' => strtoupper($provider) . ' OAuth Client ID/Secret .env ফাইলে সেট করুন (অথবা PHP পোর্টাল থেকে ইনস্ট্যান্ট ইমেইল কানেক্ট ব্যবহার করুন)।',
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Location: ' . $url);
    exit;
}

// Step 2: Callback received with authorization code
$returnedState = (string)($_GET['state'] ?? $_POST['state'] ?? '');
if (!isset($_SESSION['omni_oauth_state']) || !hash_equals((string)$_SESSION['omni_oauth_state'], $returnedState)) {
    http_response_code(403);
    exit('Invalid OAuth state CSRF token.');
}
unset($_SESSION['omni_oauth_state']);

$frontend = rtrim(omni_env('FRONTEND_ORIGIN', 'https://mdaminulislamasif.github.io'), '/');
header('Location: ' . $frontend . '/?oauth_provider=' . urlencode($provider) . '&oauth_status=callback_received');
exit;
