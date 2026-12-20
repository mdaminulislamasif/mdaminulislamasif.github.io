/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE ACCOUNT CENTER, ACCOUNT HOLD & REMOTE SERVER BRIDGE
 * Supports: Public, Personal, Buyer, Seller, Agency Accounts + Account Hold,
 * GitHub Profile Sync, Mode Switcher, and Dedicated Account Server Connector.
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const ROLE_LABELS = {
    PUBLIC: "🌐 পাবলিক অ্যাকাউন্ট",
    PERSONAL: "👤 পার্সোনাল (বায়ার+সেলার)",
    BUYER: "🛒 বায়ার অ্যাকাউন্ট",
    SELLER: "💼 সেলার অ্যাকাউন্ট",
    AGENCY_OWNER: "🛡️ এজেন্সি / গিল্ড",
    SUPER_ADMIN: "👑 সুপার অ্যাডমিন (মালিক)"
  };

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  root.openQuickSignupWithRole = function (role) {
    const regRole = $("regRole");
    if (regRole) regRole.value = role;
    $("openAuthBtn")?.click();
    setTimeout(() => $("tabRegisterMode")?.click(), 20);
    toast(`✨ ${ROLE_LABELS[role] || role} তৈরির ফর্ম খোলা হয়েছে!`);
  };

  async function refreshAccountCenter() {
    if (!$("tab-accounts")) return;
    try {
      const [meRes, dirRes] = await Promise.all([
        api("/api/v1/auth/me"),
        api("/api/v1/accounts/directory")
      ]);
      const me = meRes.user;
      const accs = dirRes.accounts || [];
      const c = dirRes.counts || {};

      if ($("accTotalCount")) $("accTotalCount").textContent = c.total ?? accs.length;
      if ($("accActiveCount")) $("accActiveCount").textContent = c.active ?? 0;
      if ($("accHoldCount")) $("accHoldCount").textContent = c.onHold ?? 0;
      if ($("accSellersBuyersCount")) $("accSellersBuyersCount").textContent = `${c.sellers ?? 0} / ${c.buyers ?? 0}`;

      // Current logged-in user profile & Hold banner
      const meFull = me ? (accs.find((a) => a.id === me.id) || me) : null;
      if ($("myAccountHoldBanner")) {
        const isHold = meFull && meFull.accountStatus === "ON_HOLD";
        $("myAccountHoldBanner").classList.toggle("hidden", !isHold);
        if (isHold) {
          $("myAccountHoldBanner").textContent = `⏸️ সতর্কতা: আপনার অ্যাকাউন্ট বর্তমানে হোল্ডে আছে (${meFull.holdReason || "নিরাপত্তা যাচাই"})। টাকা উত্তোলন সাময়িকভাবে স্থগিত, তবে এসক্রো নিরাপদ আছে।`;
        }
      }

      if ($("myProfileSummary")) {
        if (meFull) {
          const isHold = meFull.accountStatus === "ON_HOLD";
          $("myProfileSummary").innerHTML = `
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
              <div class="avatar" style="width:48px;height:48px;font-size:19px;">${esc((meFull.username || "U")[0].toUpperCase())}</div>
              <div>
                <strong style="font-size:16px;">${esc(meFull.fullName)} (@${esc(meFull.username)})</strong><br/>
                <span class="pill pill-blue">${ROLE_LABELS[meFull.role] || esc(meFull.role)}</span>
                <span class="pill ${isHold ? "pill-red" : "pill-green"}">${isHold ? "⏸️ ON HOLD" : "✅ ACTIVE"}</span>
                ${meFull.githubHandle ? `<a class="pill pill-blue" href="https://github.com/${encodeURIComponent(meFull.githubHandle)}" target="_blank" rel="noopener">🐙 @${esc(meFull.githubHandle)}</a>` : ""}
              </div>
            </div>
            <div class="row-actions">
              <button class="btn btn-outline btn-sm" type="button" onclick="toggleMyAccountHold('${isHold ? "RELEASE_HOLD" : "PUT_HOLD"}')">
                ${isHold ? "✅ আমার অ্যাকাউন্ট হোল্ড ছাড়ো" : "⏸️ নিরাপত্তা হোল্ড (Account Hold) দাও"}
              </button>
              <button class="btn btn-primary btn-sm" type="button" onclick="switchTab('portfolio')">🏆 আমার পোর্টফোলিও দেখো</button>
            </div>
          `;
          if ($("accEditName")) $("accEditName").value = meFull.fullName || "";
          if ($("accEditGithub")) $("accEditGithub").value = meFull.githubHandle || "";
          if ($("accEditMode")) $("accEditMode").value = meFull.activeMode || meFull.role || "PERSONAL";
          if ($("accEditSkills")) $("accEditSkills").value = meFull.skills || "";
          if ($("accEditBio")) $("accEditBio").value = meFull.bio || "";
        } else {
          $("myProfileSummary").innerHTML = `
            <p class="muted small" style="margin:0 0 10px;">তুমি এখন গেস্ট হিসেবে আছো। উপরের যেকোনো অ্যাকাউন্ট কার্ডে ক্লিক করে ফ্রি অ্যাকাউন্ট খোলো অথবা লগইন করো!</p>
            <button class="btn btn-brand btn-sm" type="button" onclick="document.getElementById('openAuthBtn')?.click()">লগইন / নতুন অ্যাকাউন্ট খোলো →</button>
          `;
        }
      }

      // Public + Account Hold Governance Directory
      if ($("accountsDirectoryList")) {
        const isAdmin = me?.role === "SUPER_ADMIN";
        $("accountsDirectoryList").innerHTML = accs.map((a) => {
          const isHold = a.accountStatus === "ON_HOLD";
          const canHold = isAdmin || (me && me.id === a.id);
          return `
            <div class="item-row" style="flex-wrap:wrap;gap:10px;">
              <div>
                <strong>${esc(a.fullName)}</strong> <span class="muted small">@${esc(a.username)}</span>
                <span class="pill pill-blue" style="margin-left:4px;">${ROLE_LABELS[a.role] || esc(a.role)}</span>
                <span class="pill ${isHold ? "pill-red" : "pill-green"}">${isHold ? "⏸️ ON HOLD" : "✅ ACTIVE"}</span>
                ${a.githubHandle ? `<a class="pill" href="https://github.com/${encodeURIComponent(a.githubHandle)}" target="_blank" rel="noopener">🐙 GitHub</a>` : ""}
                <div class="small muted" style="margin-top:4px;">
                  ${esc(a.bio || "")} • ওয়ালেট: <strong>$${Number(a.walletUsd || 0).toFixed(2)}</strong> • এনার্জি: ${Number(a.connects || 0)} ⚡
                  ${isHold && a.holdReason ? ` • <span style="color:var(--danger);">হোল্ড কারণ: ${esc(a.holdReason)}</span>` : ""}
                </div>
              </div>
              <div class="row-actions">
                ${canHold && a.role !== "SUPER_ADMIN"
                  ? (isHold
                      ? `<button class="btn btn-brand btn-sm" type="button" onclick="adminToggleHold('${esc(a.id)}','RELEASE_HOLD')">✅ হোল্ড ছাড়ো</button>`
                      : `<button class="btn btn-danger btn-sm" type="button" onclick="adminToggleHold('${esc(a.id)}','PUT_HOLD')">⏸️ হোল্ড করো</button>`)
                  : ""}
              </div>
            </div>
          `;
        }).join("");
      }

      // Remote Dedicated Account Server UI
      if ($("remoteApiUrlInput") && root.OmniCloudEngine) {
        const cur = root.OmniCloudEngine.getRemoteApiUrl();
        if (cur && !$("remoteApiUrlInput").value) $("remoteApiUrlInput").value = cur;
        if ($("remoteServerStatusPill")) {
          $("remoteServerStatusPill").textContent = cur ? `☁️ ডেডিকেটেড সার্ভার: ${cur}` : "⚡ গিটহাব.আইও বিল্ট-ইন ইঞ্জিন সক্রিয়";
        }
      }
    } catch (e) {
      console.warn("AccountCenter refresh error:", e);
    }
  }

  root.toggleMyAccountHold = async function (action) {
    try {
      const reason = action === "PUT_HOLD" ? "ইউজার নিজেই নিরাপত্তা হোল্ড (Self-Hold) চালু করেছেন" : "";
      await api("/api/v1/accounts/hold", { method: "POST", body: JSON.stringify({ action, reason }) });
      toast(action === "PUT_HOLD" ? "⏸️ আপনার অ্যাকাউন্ট নিরাপত্তা হোল্ডে রাখা হয়েছে।" : "✅ আপনার অ্যাকাউন্ট হোল্ড মুক্ত হয়েছে!");
      await refreshAccountCenter();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) { toast(e.message); }
  };

  root.adminToggleHold = async function (userId, action) {
    try {
      const reason = action === "PUT_HOLD" ? "অ্যাডমিন পেআউট ও সিকিউরিটি হোল্ড (Account Hold)" : "";
      await api("/api/v1/accounts/hold", { method: "POST", body: JSON.stringify({ userId, action, reason }) });
      toast(action === "PUT_HOLD" ? "⏸️ অ্যাকাউন্ট হোল্ড (ON_HOLD) করা হয়েছে!" : "✅ অ্যাকাউন্ট হোল্ড রিলিজ করা হয়েছে!");
      await refreshAccountCenter();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) { toast(e.message); }
  };

  function bindEvents() {
    if ($("saveMyProfileBtn")) {
      $("saveMyProfileBtn").addEventListener("click", async () => {
        try {
          const gh = ($("accEditGithub")?.value || "").trim().replace(/^@/, "");
          await api("/api/v1/accounts/profile", {
            method: "POST",
            body: JSON.stringify({
              fullName: $("accEditName")?.value.trim(),
              githubHandle: gh,
              activeMode: $("accEditMode")?.value,
              skills: $("accEditSkills")?.value.trim(),
              bio: $("accEditBio")?.value.trim()
            })
          });
          if (gh && $("githubUserInput")) {
            $("githubUserInput").value = gh;
            $("syncGithubBtn")?.click();
          }
          toast("✅ প্রোফাইল ও GitHub অ্যাকাউন্ট লিংক সেভ হয়েছে!");
          await refreshAccountCenter();
          if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
        } catch (e) { toast(e.message); }
      });
    }

    if ($("connectRemoteServerBtn")) {
      $("connectRemoteServerBtn").addEventListener("click", async () => {
        const url = ($("remoteApiUrlInput")?.value || "").trim().replace(/\/$/, "");
        if (root.OmniCloudEngine) root.OmniCloudEngine.setRemoteApiUrl(url);
        if (!url) {
          toast("⚡ লোকাল GitHub.io মোডে ফিরে এসেছে।");
          return refreshAccountCenter();
        }
        try {
          const r = await fetch(`${url}/api/v1/health`);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const d = await r.json();
          if ($("remoteServerStatusPill")) $("remoteServerStatusPill").textContent = `🟢 কানেক্টেড: ${url} (${d.engine || "SQLite"})`;
          toast(`🟢 আলাদা ডেডিকেটেড অ্যাকাউন্ট সার্ভার কানেক্ট হয়েছে! (${url})`);
          await refreshAccountCenter();
          if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
        } catch (e) {
          toast(`⚠️ সার্ভার (${url}) এখন সাড়া দিচ্ছে না — গিটহাব.আইও অটো ফলব্যাক চালু আছে।`);
        }
      });
    }
  }

  root.connectExternalProvider = async function (provider) {
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return toast("আগে সঠিক ইমেইল ঠিকানা (Gmail / Apple / Outlook / Yahoo / Custom) লিখুন।");
    }
    const phpUrl = ($("phpAuthUrlInput")?.value || "").trim().replace(/\/$/, "");
    if (phpUrl) {
      try {
        const tok = localStorage.getItem("omni_php_token") || "";
        const r = await fetch(`${phpUrl}/api/auth.php?action=oauth_connect`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(tok ? { Authorization: `Bearer ${tok}` } : {}) },
          body: JSON.stringify({ provider, providerEmail: email })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "PHP error");
        if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = d.message || `✅ ${provider} কানেক্ট হয়েছে (PHP SQL DB)!`;
        toast(`✅ ${provider} PHP ডাটাবেসে কানেক্ট হয়েছে!`);
        return;
      } catch (e) {
        toast(`PHP সার্ভার নোটিশ: ${e.message}`);
      }
    }
    const list = JSON.parse(localStorage.getItem("omni_connected_providers_v52") || "[]");
    if (!list.some((x) => x.provider === provider && x.email === email)) {
      list.push({ provider, email, connectedAt: new Date().toISOString() });
      localStorage.setItem("omni_connected_providers_v52", JSON.stringify(list));
    }
    renderConnectedProviders();
    toast(`✅ ${provider.toUpperCase()} (${email}) আপনার অ্যাকাউন্টে যুক্ত হয়েছে!`);
  };

  function renderConnectedProviders() {
    const box = $("connectedProvidersList");
    if (!box) return;
    const list = JSON.parse(localStorage.getItem("omni_connected_providers_v52") || "[]");
    const icons = { google: "🔴", apple: "🍎", microsoft: "🪟", github: "🐙", yahoo: "🟣", custom_email: "📧" };
    box.innerHTML = list.length
      ? list.map((x) => `<span class="pill pill-green">${icons[x.provider] || "🔗"} ${esc(x.provider)}: ${esc(x.email)} ✓</span>`).join("")
      : `<span class="small muted">এখনো কোনো অতিরিক্ত প্রোভাইডার যুক্ত করা হয়নি — উপরের যেকোনো বাটনে ক্লিক করো!</span>`;
  }

  root.verifyPhpOtp = async function () {
    const otp = ($("phpOtpInput")?.value || "").trim();
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase();
    const phpUrl = ($("phpAuthUrlInput")?.value || "").trim().replace(/\/$/, "");
    if (!otp) return toast("আগে ৬-ডিজিট OTP কোড লিখুন।");
    if (phpUrl) {
      try {
        const r = await fetch(`${phpUrl}/api/auth.php?action=verify_email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp })
        });
        const d = await r.json();
        if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = d.message || d.error;
        toast(d.ok ? "✅ ইমেইল ভেরিফায়েড!" : d.error);
        return;
      } catch (e) { toast(e.message); }
    }
    if (/^\d{6}$/.test(otp)) {
      if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = "✅ ৬-ডিজিট OTP ভেরিফিকেশন সফল (লাইভ MySQL-এ চালাতে PHP সার্ভার URL দিন)।";
      toast("✅ OTP ভেরিফায়েড!");
    } else {
      toast("৬ সংখ্যার OTP দিন।");
    }
  };

  root.resendPhpOtp = async function () {
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase();
    const phpUrl = ($("phpAuthUrlInput")?.value || "").trim().replace(/\/$/, "");
    if (!email) return toast("রিসেন্ড করতে ইমেইল ঠিকানা দিন।");
    if (phpUrl) {
      try {
        const r = await fetch(`${phpUrl}/api/auth.php?action=resend_verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const d = await r.json();
        if (d.verification?.devPreviewOtp && $("phpOtpInput")) $("phpOtpInput").value = d.verification.devPreviewOtp;
        if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = d.message || d.error;
        toast(d.ok ? "🔄 ভেরিফিকেশন মেইল আবার পাঠানো হয়েছে!" : d.error);
        return;
      } catch (e) { toast(e.message); }
    }
    const demoOtp = String(Math.floor(100000 + Math.random() * 900000));
    if ($("phpOtpInput")) $("phpOtpInput").value = demoOtp;
    if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = `🔄 অটো-রিসেন্ড প্রস্তুত (${email}) — প্রিভিউ OTP: ${demoOtp} (লাইভ SMTP-এর জন্য PHP সার্ভার URL দিন)।`;
    toast(`🔄 অটো-রিসেন্ড OTP তৈরি: ${demoOtp}`);
  };

  root.refreshAccountCenter = refreshAccountCenter;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { bindEvents(); renderConnectedProviders(); setTimeout(refreshAccountCenter, 420); });
  } else {
    bindEvents();
    renderConnectedProviders();
    setTimeout(refreshAccountCenter, 420);
  }
})(window);
