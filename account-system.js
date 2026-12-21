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

  let cachedAccounts = [];
  let cachedMe = null;
  let accDirFilter = "ALL";
  let accDirQuery = "";

  root.switchAccountSubTab = function (sub) {
    document.querySelectorAll(".acc-subtab-btn").forEach((b) => b.classList.toggle("active", b.dataset.accSub === sub));
    ["create", "mail", "server"].forEach((k) => {
      const p = $("accPane-" + k);
      if (p) p.classList.toggle("hidden", k !== sub);
    });
  };

  root.selectInlineAccountRole = function (role, cardEl) {
    document.querySelectorAll(".account-type-card[data-pick-role]").forEach((c) => c.classList.remove("selected"));
    if (cardEl) cardEl.classList.add("selected");
    if ($("inlineRegRole")) $("inlineRegRole").value = role;
    $("inlineRegUser")?.focus();
  };

  root.quickConnectDataServer = function (url) {
    if ($("remoteApiUrlInput")) $("remoteApiUrlInput").value = url;
    $("connectRemoteServerBtn")?.click();
  };

  root.setAccDirFilter = function (f, btnEl) {
    accDirFilter = f;
    document.querySelectorAll("[data-acc-filter]").forEach((b) => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderAccountsDirectory();
  };

  function renderAccountsDirectory() {
    const box = $("accountsDirectoryList");
    if (!box) return;
    const isAdmin = cachedMe?.role === "SUPER_ADMIN";
    const q = accDirQuery.trim().toLowerCase();
    const filtered = cachedAccounts.filter((a) => {
      const matchQ = !q || (a.username || "").toLowerCase().includes(q) || (a.fullName || "").toLowerCase().includes(q) || (a.email || "").toLowerCase().includes(q);
      if (!matchQ) return false;
      if (accDirFilter === "ACTIVE") return (a.accountStatus || "ACTIVE") === "ACTIVE";
      if (accDirFilter === "ON_HOLD") return a.accountStatus === "ON_HOLD";
      if (accDirFilter === "SELLER") return ["SELLER", "PERSONAL", "AGENCY_OWNER"].includes(a.role);
      if (accDirFilter === "BUYER") return ["BUYER", "PERSONAL"].includes(a.role);
      return true;
    });
    box.innerHTML = filtered.length
      ? filtered.map((a) => {
          const isHold = a.accountStatus === "ON_HOLD";
          const canHold = isAdmin || (cachedMe && cachedMe.id === a.id);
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
                ${cachedMe && cachedMe.id !== a.id
                  ? `<button class="btn btn-brand btn-sm" type="button" onclick="contactMarketplaceUser('${esc(a.username)}', 'সরাসরি যোগাযোগ')">💬 মেসেজ করো</button>`
                  : `<button class="btn btn-outline btn-sm" type="button" onclick="contactMarketplaceUser('${esc(a.username)}', 'সরাসরি যোগাযোগ')">💬 কন্টাক্ট</button>`}
                ${canHold && a.role !== "SUPER_ADMIN"
                  ? (isHold
                      ? `<button class="btn btn-brand btn-sm" type="button" onclick="adminToggleHold('${esc(a.id)}','RELEASE_HOLD')">✅ হোল্ড ছাড়ো</button>`
                      : `<button class="btn btn-danger btn-sm" type="button" onclick="adminToggleHold('${esc(a.id)}','PUT_HOLD')">⏸️ হোল্ড করো</button>`)
                  : ""}
              </div>
            </div>
          `;
        }).join("")
      : `<p class="muted small" style="margin:6px 0;">এই ফিল্টারে কোনো অ্যাকাউন্ট পাওয়া যায়নি।</p>`;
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
      const c = dirRes.counts || {
        total: accs.length,
        active: accs.filter((a) => (a.accountStatus || "ACTIVE") === "ACTIVE").length,
        onHold: accs.filter((a) => a.accountStatus === "ON_HOLD").length,
        sellers: accs.filter((a) => ["SELLER", "PERSONAL", "AGENCY_OWNER"].includes(a.role)).length,
        buyers: accs.filter((a) => ["BUYER", "PERSONAL"].includes(a.role)).length
      };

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
          const emailOk = Boolean(meFull.bindings?.emailVerified);
          $("myProfileSummary").innerHTML = `
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
              <div class="avatar" style="width:48px;height:48px;font-size:19px;">${esc((meFull.username || "U")[0].toUpperCase())}</div>
              <div>
                <strong style="font-size:16px;">${esc(meFull.fullName)} (@${esc(meFull.username)})</strong><br/>
                <span class="pill pill-blue">${ROLE_LABELS[meFull.role] || esc(meFull.role)}</span>
                <span class="pill ${isHold ? "pill-red" : "pill-green"}">${isHold ? "⏸️ ON HOLD" : "✅ ACTIVE"}</span>
                <span class="pill ${emailOk ? "pill-green" : "pill-warn"}">${emailOk ? "📧 ইমেইল ভেরিফায়েড ✓" : "⚠️ ইমেইল ভেরিফাই বাকি"}</span>
                ${meFull.githubHandle ? `<a class="pill pill-blue" href="https://github.com/${encodeURIComponent(meFull.githubHandle)}" target="_blank" rel="noopener">🐙 @${esc(meFull.githubHandle)}</a>` : ""}
              </div>
            </div>
            <div class="row-actions">
              ${!emailOk ? `<button class="btn btn-brand btn-sm" type="button" onclick="switchAccountSubTab('mail');resendPhpOtp();">📧 এখনই ইমেইল OTP ভেরিফাই করো</button>` : ""}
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

      // Public + Account Hold Governance Directory (with Search & Filter Chips)
      cachedAccounts = accs;
      cachedMe = me;
      renderAccountsDirectory();

      // Pure GitHub Server Only Status
      if ($("remoteServerStatusPill")) {
        $("remoteServerStatusPill").textContent = "🐙 ১০০% পিওর GitHub Server (mdaminulislamasif.github.io) • নরমাল সার্ভার বন্ধ";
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
    if ($("inlineRegSubmitBtn")) {
      $("inlineRegSubmitBtn").addEventListener("click", async () => {
        try {
          const res = await api("/api/v1/auth/register", {
            method: "POST",
            body: JSON.stringify({
              username: ($("inlineRegUser")?.value || "").trim(),
              fullName: ($("inlineRegName")?.value || "").trim(),
              email: ($("inlineRegEmail")?.value || "").trim(),
              bkashNumber: ($("inlineRegBkash")?.value || "").replace(/\D/g, ""),
              payoutMethod: $("inlineRegPayout")?.value || "bKash",
              password: $("inlineRegPass")?.value || "",
              role: $("inlineRegRole")?.value || "PERSONAL",
              githubHandle: ($("inlineRegGithub")?.value || "").trim()
            })
          });
          if ($("inlineRegMsg")) {
            $("inlineRegMsg").innerHTML = res.verificationOtp
              ? `✅ @${esc(res.user.username)} রিয়েল D1-এ তৈরি হয়েছে! ভেরিফিকেশন OTP: <strong style="color:var(--brand);">${esc(res.verificationOtp)}</strong> — নিচের OTP ঘরে বসিয়ে '✅ OTP ভেরিফাই' চাপুন!`
              : `✅ অভিনন্দন @${esc(res.user.username)}! ইমেইল ও বিকাশ (${esc(res.user.bkashNumber || "সেভড")}) সহ ফ্রি অ্যাকাউন্ট তৈরি হয়েছে (+২৫ এনার্জি)।`;
          }
          if (res.verificationOtp && $("phpOtpInput")) $("phpOtpInput").value = res.verificationOtp;
          if (res.user?.email && $("multiProvEmailInput")) $("multiProvEmailInput").value = res.user.email;
          if (root.state && res.user) root.state.user = res.user;
          if (typeof root.updateAuthUI === "function") root.updateAuthUI();
          ["inlineRegUser", "inlineRegName", "inlineRegEmail", "inlineRegBkash", "inlineRegPass"].forEach((id) => { if ($(id)) $(id).value = ""; });
          toast(res.message || `🎉 নতুন অ্যাকাউন্ট @${res.user.username} সফলভাবে তৈরি হয়েছে!`);
          if (root.OmniAuthPro) root.OmniAuthPro.refreshInbox();
          await refreshAccountCenter();
          if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
        } catch (e) {
          if ($("inlineRegMsg")) $("inlineRegMsg").textContent = `⚠️ ${e.message}`;
          toast(e.message);
        }
      });
    }

    if ($("accDirSearch")) {
      $("accDirSearch").addEventListener("input", (e) => {
        accDirQuery = e.target.value || "";
        renderAccountsDirectory();
      });
    }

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
        if (root.OmniCloudEngine) root.OmniCloudEngine.setRemoteApiUrl("");
        toast("🔒 শুধুমাত্র GitHub Server (mdaminulislamasif.github.io) চালু থাকবে — নরমাল সার্ভার নিষ্ক্রিয়!");
        return refreshAccountCenter();
      });
    }
  }

  root.connectExternalProvider = async function (provider) {
    const activeUser = root.state?.user || cachedMe;
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase() || (activeUser?.email || "");
    // If user is not logged in yet, seamlessly sign in + bind with 1-click OAuth on real D1!
    if (!activeUser) {
      if ($("multiProvEmailInput") && email) $("multiProvEmailInput").value = email;
      return root.oauthBoundLogin(provider);
    }
    if (!email || !email.includes("@")) {
      return toast("আগে সঠিক ইমেইল ঠিকানা (Gmail / Apple / Outlook / Yahoo / Custom) লিখুন।");
    }
    try {
      const res = await api("/api/v1/accounts/bind", {
        method: "POST",
        body: JSON.stringify({ type: "provider", provider, email, handle: provider === "github" ? (activeUser?.githubHandle || "") : "" })
      });
      if (res.user && root.state) root.state.user = res.user;
      if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = res.message;
      if (root.OmniActivity) root.OmniActivity.log("LOGIN", `🔗 ${provider.toUpperCase()} বাইন্ড সম্পন্ন`, `ইমেইল: ${email}`);
      toast(res.message || `✅ ${provider.toUpperCase()} বাইন্ড হয়েছে!`);
      await renderConnectedProviders();
      await refreshAccountCenter();
      if (root.OmniUnifiedHub) root.OmniUnifiedHub.sync();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  };

  root.unbindExternalProvider = async function (provider) {
    try {
      const res = await api("/api/v1/accounts/unbind", {
        method: "POST",
        body: JSON.stringify({ type: "provider", provider })
      });
      if (res.user && root.state) root.state.user = res.user;
      toast(res.message || `🔌 ${provider.toUpperCase()} আনবাইন্ড হয়েছে।`);
      await renderConnectedProviders();
      await refreshAccountCenter();
      if (root.OmniUnifiedHub) root.OmniUnifiedHub.sync();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  };

  root.oauthBoundLogin = async function (provider) {
    const rawLoginEmail = ($("loginEmail")?.value || "").trim().toLowerCase();
    const altEmail = ($("otpLoginEmail")?.value || $("multiProvEmailInput")?.value || "").trim().toLowerCase();
    const pickedEmail = (rawLoginEmail && !rawLoginEmail.endsWith(".local") && rawLoginEmail.includes("@"))
      ? rawLoginEmail
      : (altEmail.includes("@") ? altEmail : "");
    try {
      const res = await api("/api/v1/auth/oauth-login", {
        method: "POST",
        body: JSON.stringify({ provider, email: pickedEmail })
      });
      if (root.state && res.user) root.state.user = res.user;
      if (typeof root.updateAuthUI === "function") root.updateAuthUI();
      document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
      if (root.OmniActivity) root.OmniActivity.log("LOGIN", `🔗 রিয়েল D1 ${provider.toUpperCase()} দিয়ে ১-ক্লিক লগইন`, `ইউজার: @${res.user.username} (${res.user.email})`, res.user.username);
      toast(res.message || `✅ ${provider.toUpperCase()} (@${res.user.username}) রিয়েল D1-এ সফলভাবে লগইন হয়েছে!`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      await refreshAccountCenter();
      await renderConnectedProviders();
      if (root.OmniUnifiedHub) root.OmniUnifiedHub.sync();
      if (root.OmniAuthPro) root.OmniAuthPro.refreshAutomationStatus();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  };

  async function renderConnectedProviders() {
    const box = $("connectedProvidersList");
    if (!box) return;
    try {
      const data = await api("/api/v1/accounts/bindings");
      if (!data.user) {
        box.innerHTML = `<span class="small muted">অ্যাকাউন্ট বাইন্ডিং দেখতে ও যুক্ত করতে আগে লগইন করো।</span>`;
        return;
      }
      const list = data.bindings?.providers || [];
      const icons = { google: "🔴", apple: "🍎", microsoft: "🪟", github: "🐙", yahoo: "🟣", custom_email: "📧" };
      box.innerHTML = list.length
        ? list.map((x) =>
            `<span class="pill pill-green" style="display:inline-flex;align-items:center;gap:6px;">` +
            `${icons[x.provider] || "🔗"} ${esc(x.provider.toUpperCase())}: ${esc(x.email)} ✓ ` +
            `<button type="button" style="background:none;border:none;color:#fda4af;cursor:pointer;font-weight:900;padding:0 2px;" title="আনবাইন্ড করো" onclick="unbindExternalProvider('${esc(x.provider)}')">✕</button>` +
            `</span>`
          ).join("")
        : `<span class="small muted">@${esc(data.user.username)}-এ এখনো কোনো প্রোভাইডার বাইন্ড নেই — উপরের যেকোনো বাটনে ক্লিক করো!</span>`;
    } catch {
      box.innerHTML = `<span class="small muted">লগইন করলে তোমার অ্যাকাউন্টের বাইন্ডিং এখানে দেখাবে।</span>`;
    }
  }

  root.verifyPhpOtp = async function () {
    const otp = ($("phpOtpInput")?.value || "").trim();
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase() || (cachedMe?.email || "");
    if (!otp || !/^\d{6}$/.test(otp)) return toast("সঠিক ৬-ডিজিট OTP কোড লিখুন।");
    try {
      const res = await api("/api/v1/auth/verify-otp-login", {
        method: "POST",
        body: JSON.stringify({ email, otp })
      });
      if (root.state && res.user) root.state.user = res.user;
      if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = res.message;
      toast(res.message);
      if (typeof root.updateAuthUI === "function") root.updateAuthUI();
      await refreshAccountCenter();
      if (root.OmniUnifiedHub) root.OmniUnifiedHub.sync();
      if (root.OmniAuthPro) root.OmniAuthPro.refreshInbox();
    } catch (e) {
      if ($("phpMailStatusOut")) $("phpMailStatusOut").textContent = `⚠️ ${e.message}`;
      toast(`⚠️ ${e.message}`);
    }
  };

  root.resendPhpOtp = async function () {
    const email = ($("multiProvEmailInput")?.value || "").trim().toLowerCase() || (cachedMe?.email || "") || ($("loginEmail")?.value || "").trim().toLowerCase();
    if (!email || !email.includes("@")) return toast("OTP পাঠাতে আগে সঠিক ইমেইল ঠিকানা লিখুন (যেমন: name@gmail.com)।");
    try {
      const res = await api("/api/v1/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ email, purpose: "EMAIL_VERIFY_LOGIN" })
      });
      if (res.otpCode && $("phpOtpInput")) $("phpOtpInput").value = res.otpCode;
      if ($("phpMailStatusOut")) {
        $("phpMailStatusOut").innerHTML = `✅ <strong>${esc(email)}</strong>-এ ৬-ডিজিট OTP পাঠানো হয়েছে! কোড: <strong style="color:var(--brand);font-size:15px;">${esc(res.otpCode)}</strong> (মেয়াদ ৫ মিনিট • অটো-ফিল করা হয়েছে — এখন '✅ OTP ভেরিফাই' চাপুন!)`;
      }
      toast(res.message);
      if (root.OmniAuthPro) {
        root.OmniAuthPro.maybeSendRealEmail(email, res.otpCode, "EMAIL_VERIFY_LOGIN");
        root.OmniAuthPro.refreshInbox();
      }
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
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
