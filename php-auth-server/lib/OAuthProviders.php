<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config/env.php';

/**
 * ============================================================================
 * OMNIWORK MULTI-PROVIDER OAUTH 2.0 / OIDC REGISTRY
 * Supports: Apple Sign-In, Microsoft (Outlook/Hotmail/Live), Google (Gmail),
 *           GitHub, Yahoo Mail, iCloud, Zoho & Any Custom Mail Holder!
 * ============================================================================
 */
final class OmniOAuthProviders
{
    public static function catalog(): array
    {
        $appUrl = rtrim(omni_env('APP_URL', 'http://localhost:8095'), '/');
        $cb = $appUrl . '/api/oauth.php';

        return [
            'google' => [
                'id' => 'google',
                'name' => 'Google / Gmail',
                'icon' => '🔴',
                'authUrl' => 'https://accounts.google.com/o/oauth2/v2/auth',
                'tokenUrl' => 'https://oauth2.googleapis.com/token',
                'userInfoUrl' => 'https://openidconnect.googleapis.com/v1/userinfo',
                'scope' => 'openid email profile',
                'clientId' => omni_env('GOOGLE_CLIENT_ID'),
                'clientSecret' => omni_env('GOOGLE_CLIENT_SECRET'),
                'redirectUri' => $cb . '?provider=google',
                'configured' => omni_env('GOOGLE_CLIENT_ID') !== '' && omni_env('GOOGLE_CLIENT_SECRET') !== '',
            ],
            'apple' => [
                'id' => 'apple',
                'name' => 'Apple ID / iCloud',
                'icon' => '🍎',
                'authUrl' => 'https://appleid.apple.com/auth/authorize',
                'tokenUrl' => 'https://appleid.apple.com/auth/token',
                'scope' => 'name email',
                'clientId' => omni_env('APPLE_CLIENT_ID'),
                'redirectUri' => $cb . '?provider=apple',
                'configured' => omni_env('APPLE_CLIENT_ID') !== '',
            ],
            'microsoft' => [
                'id' => 'microsoft',
                'name' => 'Microsoft / Outlook / Hotmail',
                'icon' => '🪟',
                'authUrl' => 'https://login.microsoftonline.com/' . omni_env('MICROSOFT_TENANT', 'common') . '/oauth2/v2.0/authorize',
                'tokenUrl' => 'https://login.microsoftonline.com/' . omni_env('MICROSOFT_TENANT', 'common') . '/oauth2/v2.0/token',
                'userInfoUrl' => 'https://graph.microsoft.com/v1.0/me',
                'scope' => 'openid email profile User.Read',
                'clientId' => omni_env('MICROSOFT_CLIENT_ID'),
                'clientSecret' => omni_env('MICROSOFT_CLIENT_SECRET'),
                'redirectUri' => $cb . '?provider=microsoft',
                'configured' => omni_env('MICROSOFT_CLIENT_ID') !== '' && omni_env('MICROSOFT_CLIENT_SECRET') !== '',
            ],
            'github' => [
                'id' => 'github',
                'name' => 'GitHub Account',
                'icon' => '🐙',
                'authUrl' => 'https://github.com/login/oauth/authorize',
                'tokenUrl' => 'https://github.com/login/oauth/access_token',
                'userInfoUrl' => 'https://api.github.com/user',
                'scope' => 'read:user user:email',
                'clientId' => omni_env('GITHUB_CLIENT_ID'),
                'clientSecret' => omni_env('GITHUB_CLIENT_SECRET'),
                'redirectUri' => $cb . '?provider=github',
                'configured' => omni_env('GITHUB_CLIENT_ID') !== '' && omni_env('GITHUB_CLIENT_SECRET') !== '',
            ],
            'yahoo' => [
                'id' => 'yahoo',
                'name' => 'Yahoo Mail',
                'icon' => '🟣',
                'authUrl' => 'https://api.login.yahoo.com/oauth2/request_auth',
                'tokenUrl' => 'https://api.login.yahoo.com/oauth2/get_token',
                'userInfoUrl' => 'https://api.login.yahoo.com/openid/v1/userinfo',
                'scope' => 'openid email profile',
                'clientId' => omni_env('YAHOO_CLIENT_ID'),
                'clientSecret' => omni_env('YAHOO_CLIENT_SECRET'),
                'redirectUri' => $cb . '?provider=yahoo',
                'configured' => omni_env('YAHOO_CLIENT_ID') !== '' && omni_env('YAHOO_CLIENT_SECRET') !== '',
            ],
            'custom_email' => [
                'id' => 'custom_email',
                'name' => 'যেকোনো ইমেইল (Zoho / Proton / Domain Mail)',
                'icon' => '📧',
                'configured' => true,
            ],
        ];
    }

    public static function buildAuthorizeUrl(string $provider, string $state): ?string
    {
        $all = self::catalog();
        if (!isset($all[$provider]) || empty($all[$provider]['authUrl']) || !$all[$provider]['configured']) {
            return null;
        }
        $p = $all[$provider];
        $params = [
            'client_id' => $p['clientId'],
            'redirect_uri' => $p['redirectUri'],
            'response_type' => 'code',
            'scope' => $p['scope'],
            'state' => $state,
        ];
        if ($provider === 'apple') {
            $params['response_mode'] = 'form_post';
        }
        return $p['authUrl'] . '?' . http_build_query($params);
    }
}
