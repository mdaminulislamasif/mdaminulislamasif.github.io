/**
 * OMNIWORK ARENA — API BRIDGE (v66.0.1)
 * লাইভ ফ্রন্টএন্ড (github.io / pages.dev) স্ট্যাটিক হোস্ট — তাই রিলেটিভ "/api/..." রিকোয়েস্ট
 * এখানে কোনো সার্ভার পায় না। এই ব্রিজ প্রথমে লোড হয়ে window.fetch এমনভাবে মোড়ে দেয় যাতে:
 *   1) "/api/..." path → REAL Cloudflare Worker API-তে যায় (CORS allow-listed উভয় ফ্রন্টএন্ড origin)।
 *   2) থাকলে Bearer JWT (localStorage "omniwork_cf_d1_jwt_v90") অটো অ্যাটাচ হয়।
 *   3) লগইন/রেজিস্টার রেসপন্সে token এলে সেটি অ্যাডো সেভ হয়; লগআউট/401-এ ক্লিয়ার হয়।
 * অন্য সব fetch (ভিন্ন origin বা ফাইল path) অপরিবর্তিত যায়।
 */
(function (root) {
  "use strict";
  var API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  var JWT_KEY = "omniwork_cf_d1_jwt_v90";
  var nativeFetch = root.fetch ? root.fetch.bind(root) : null;
  if (!nativeFetch) return;

  function readJwt() {
    try { return localStorage.getItem(JWT_KEY) || ""; } catch (e) { return ""; }
  }
  function saveJwt(tok) {
    try { if (tok) localStorage.setItem(JWT_KEY, tok); } catch (e) {}
  }
  function clearJwt() {
    try { localStorage.removeItem(JWT_KEY); } catch (e) {}
  }

  root.fetch = function omniBridgedFetch(input, init) {
    try {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      if (typeof input === "string" && url.indexOf("/api/") === 0) {
        var opts = Object.assign({}, init || {});
        var headers = new Headers(opts.headers || {});
        var tok = readJwt();
        if (tok && !headers.has("Authorization")) headers.set("Authorization", "Bearer " + tok);
        opts.headers = headers;
        opts.credentials = "omit";
        opts.mode = "cors";
        var target = API_BASE + url;
        return nativeFetch(target, opts).then(function (res) {
          var origJson = res.json.bind(res);
          res.json = function () {
            return origJson().then(function (data) {
              try {
                if (data && data.token && data.user) saveJwt(data.token);
                if (data && data.ok === true && target.indexOf("/auth/logout") >= 0) clearJwt();
              } catch (e) {}
              return data;
            });
          };
          if (res.status === 401 && target.indexOf("/api/v1/auth/") >= 0) clearJwt();
          return res;
        });
      }
    } catch (e) {}
    return nativeFetch(input, init);
  };

  root.OMNI_API_BRIDGE = { base: API_BASE, jwtKey: JWT_KEY };
})(window);
