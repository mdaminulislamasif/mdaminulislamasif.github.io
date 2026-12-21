/**
 * ============================================================================
 * OMNIWORK — OFFICIAL GOOGLE, MICROSOFT & APPLE OAUTH 2.0 / OIDC ENGINE (v21.1)
 * - Loads live Client IDs from Cloudflare D1 (/api/v1/auth/oauth-config)
 * - Google Login: Official Google Identity Services (GIS) One-Tap / Popup -> /api/v1/auth/google-idtoken
 * - Microsoft Account Login: Official Microsoft Entra / Live OAuth 2.0 -> Graph API /api/v1/auth/microsoft-token
 * - Apple Login: Official Sign in with Apple JS SDK -> Apple JWKS RS256 /api/v1/auth/apple-idtoken
 * - Seamless Fallback: When a provider's Client ID is not yet pasted by Admin,
 *   automatically opens the verified 1-Click Signup + Real Email OTP flow so login NEVER breaks!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let oauthCfg = {
    googleClientId: "",
    microsoftClientId: "",
    appleClientId: "",
    googleEnabled: false,
    microsoftEnabled: false,
    appleEnabled: false
  };

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function finalizeSession(res, providerLabel) {
    if (root.state && res.user) root.state.user = res.user;
    if (typeof root.updateAuthUI === "function") root.updateAuthUI();
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
    toast(`✅ অফিশিয়াল ${providerLabel} লগইন সফল (@${res.user?.username || ""})!`);
    if (root.OmniActivity) {
      root.OmniActivity.log("LOGIN", `🔑 ${providerLabel} OAuth লগইন সফল`, `ইউজার: @${res.user?.username || ""}`, res.user?.username || "");
    }
    if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
  }

  async function loadOAuthConfig() {
    try {
      const d = await api("/api/v1/auth/oauth-config");
      if (d && d.ok) {
        oauthCfg = {
          googleClientId: d.googleClientId || localStorage.getItem("omniwork_google_client_id_v14") || "",
          microsoftClientId: d.microsoftClientId || "",
          appleClientId: d.appleClientId || "",
          googleEnabled: Boolean(d.googleClientId || localStorage.getItem("omniwork_google_client_id_v14")),
          microsoftEnabled: Boolean(d.microsoftClientId),
          appleEnabled: Boolean(d.appleClientId)
        };
      }
    } catch {}
    syncStatusUI();
    return oauthCfg;
  }

  function syncStatusUI() {
    if ($("oauthGoogleCidInput") && oauthCfg.googleClientId) $("oauthGoogleCidInput").value = oauthCfg.googleClientId;
    if ($("oauthMsCidInput") && oauthCfg.microsoftClientId) $("oauthMsCidInput").value = oauthCfg.microsoftClientId;
    if ($("oauthAppleCidInput") && oauthCfg.appleClientId) $("oauthAppleCidInput").value = oauthCfg.appleClientId;

    const setBadge = (id, on, label) => {
      const el = $(id);
      if (!el) return;
      el.className = `pill ${on ? "pill-green" : "pill-warn"}`;
      el.textContent = on ? `✅ ${label}: অফিশিয়াল পপআপ সক্রিয়` : `📧 ${label}: ইনস্ট্যান্ট + ইমেইল OTP মোড`;
    };
    setBadge("oauthBadgeGoogle", oauthCfg.googleEnabled, "Google");
    setBadge("oauthBadgeMicrosoft", oauthCfg.microsoftEnabled, "Microsoft");
    setBadge("oauthBadgeApple", oauthCfg.appleEnabled, "Apple");
  }

  // ==================== 1. GOOGLE OFFICIAL LOGIN ====================
  async function loginWithGoogle() {
    if (!oauthCfg.googleClientId) await loadOAuthConfig();
    const cid = oauthCfg.googleClientId;
    if (cid && root.google?.accounts?.id) {
      try {
        root.google.accounts.id.initialize({
          client_id: cid,
          callback: async (resp) => {
            if (!resp?.credential) return;
            try {
              const res = await api("/api/v1/auth/google-idtoken", {
                method: "POST",
                body: JSON.stringify({ credential: resp.credential })
              });
              await finalizeSession(res, "Google");
            } catch (err) {
              toast(`⚠️ Google যাচাই ব্যর্থ: ${err.message}`);
            }
          }
        });
        root.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
            // Also render official button inside social pane
            root.OmniAuthPro?.openSocialSignIn?.("google");
            const wrap = $("realGoogleGisWrap");
            const btnEl = $("realGoogleGisBtn");
            if (wrap && btnEl) {
              wrap.classList.remove("hidden");
              btnEl.innerHTML = "";
              root.google.accounts.id.renderButton(btnEl, { theme: "filled_black", size: "large", width: 320 });
            }
          }
        });
        return;
      } catch {}
    }
    // Seamless verified fallback when Google Client ID is not yet added in Admin
    root.OmniAuthPro?.openSocialSignIn?.("google");
    toast("🔴 Google সাইন-ইন খোলা হয়েছে — আপনার Gmail লিখে ১-ক্লিকে সাইনআপ বা OTP লগইন করুন!");
  }

  // ==================== 2. MICROSOFT OFFICIAL LOGIN ====================
  async function loginWithMicrosoft() {
    if (!oauthCfg.microsoftClientId) await loadOAuthConfig();
    const cid = oauthCfg.microsoftClientId;
    if (cid) {
      const redirectUri = `${root.location.origin}/`;
      const stateVal = `omni_ms_${Date.now().toString(36)}`;
      try { sessionStorage.setItem("omni_oauth_state", stateVal); } catch {}
      const authUrl =
        `https://login.microsoftonline.com/common/oauth2/v2.0/authorize` +
        `?client_id=${encodeURIComponent(cid)}` +
        `&response_type=token` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&scope=${encodeURIComponent("openid profile email User.Read")}` +
        `&response_mode=fragment` +
        `&state=${encodeURIComponent(stateVal)}`;
      root.location.href = authUrl;
      return;
    }
    root.OmniAuthPro?.openSocialSignIn?.("microsoft");
    toast("🪟 Microsoft সাইন-ইন খোলা হয়েছে — আপনার Outlook/Hotmail লিখে ১-ক্লিকে সাইনআপ বা OTP লগইন করুন!");
  }

  // ==================== 3. APPLE OFFICIAL SIGN-IN ====================
  function loadAppleSdk() {
    return new Promise((resolve) => {
      if (root.AppleID?.auth) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
      s.async = true;
      s.onload = () => resolve(Boolean(root.AppleID?.auth));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function loginWithApple() {
    if (!oauthCfg.appleClientId) await loadOAuthConfig();
    const cid = oauthCfg.appleClientId;
    if (cid) {
      const loaded = await loadAppleSdk();
      if (loaded && root.AppleID?.auth) {
        try {
          root.AppleID.auth.init({
            clientId: cid,
            scope: "name email",
            redirectURI: `${root.location.origin}/`,
            usePopup: true
          });
          const data = await root.AppleID.auth.signIn();
          const idToken = data?.authorization?.id_token;
          if (idToken) {
            const fullName = data?.user?.name ? `${data.user.name.firstName || ""} ${data.user.name.lastName || ""}`.trim() : "";
            const res = await api("/api/v1/auth/apple-idtoken", {
              method: "POST",
              body: JSON.stringify({ idToken, fullName })
            });
            await finalizeSession(res, "Apple");
            return;
          }
        } catch (err) {
          toast(`⚠️ Apple Sign-In বাতিল বা ত্রুটি: ${err?.error || err?.message || "cancelled"}`);
          return;
        }
      }
    }
    root.OmniAuthPro?.openSocialSignIn?.("apple");
    toast("🍎 Apple সাইন-ইন খোলা হয়েছে — আপনার iCloud/Apple ইমেইল লিখে ১-ক্লিকে সাইনআপ বা OTP লগইন করুন!");
  }

  // ==================== 4. CAPTURE OAUTH REDIRECT CALLBACK (#access_token / #id_token) ====================
  async function handleOAuthHashCallback() {
    const hash = String(root.location.hash || "");
    if (!hash || (!hash.includes("access_token=") && !hash.includes("id_token="))) return;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const stateVal = params.get("state") || "";
    const accessToken = params.get("access_token") || "";
    const idToken = params.get("id_token") || "";
    // Clean sensitive token from browser address bar immediately
    try { history.replaceState(null, "", root.location.pathname + root.location.search); } catch {}

    if (accessToken && stateVal.startsWith("omni_ms_")) {
      toast("⏳ Microsoft অ্যাকাউন্ট ভেরিফাই হচ্ছে...");
      try {
        const res = await api("/api/v1/auth/microsoft-token", {
          method: "POST",
          body: JSON.stringify({ accessToken })
        });
        await finalizeSession(res, "Microsoft");
      } catch (e) {
        toast(`⚠️ Microsoft লগইন ব্যর্থ: ${e.message}`);
      }
    } else if (idToken && stateVal.startsWith("omni_apple_")) {
      toast("⏳ Apple ID ভেরিফাই হচ্ছে...");
      try {
        const res = await api("/api/v1/auth/apple-idtoken", {
          method: "POST",
          body: JSON.stringify({ idToken })
        });
        await finalizeSession(res, "Apple");
      } catch (e) {
        toast(`⚠️ Apple লগইন ব্যর্থ: ${e.message}`);
      }
    }
  }

  async function saveAdminOAuthConfig() {
    const googleClientId = ($("oauthGoogleCidInput")?.value || "").trim();
    const microsoftClientId = ($("oauthMsCidInput")?.value || "").trim();
    const appleClientId = ($("oauthAppleCidInput")?.value || "").trim();
    try {
      const res = await api("/api/v1/admin/oauth-config", {
        method: "POST",
        body: JSON.stringify({ googleClientId, microsoftClientId, appleClientId })
      });
      if (googleClientId) try { localStorage.setItem("omniwork_google_client_id_v14", googleClientId); } catch {}
      await loadOAuthConfig();
      toast(res.message || "✅ OAuth Client IDs সেভ হয়েছে!");
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function init() {
    handleOAuthHashCallback();
    loadOAuthConfig();
    $("saveAllOAuthCidsBtn")?.addEventListener("click", saveAdminOAuthConfig);
  }

  root.OmniOAuth = {
    loginWithGoogle,
    loginWithMicrosoft,
    loginWithApple,
    loadConfig: loadOAuthConfig,
    saveAdminConfig: saveAdminOAuthConfig,
    getConfig: () => oauthCfg
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
