/**
 * ============================================================================
 * OMNIWORK GLOBAL MARKETPLACE — OWNER FULL-CONTROL MASTER CONSOLE (v17.0.0)
 * Gives the Platform Owner (SUPER_ADMIN) 100% Live Cloud D1 Control over:
 *  1) Global Platform Switches & Fee Rates (Registration, Instant Social, Maint)
 *  2) 1-Click Direct Account Creator (Gmail / Microsoft / Apple / GitHub / Any)
 *  3) Full User Control (Role, Balanced Wallet +/-, Password Reset, Verify, Hold, Delete)
 *  4) Escrow Order Override (Force Release / Force Refund) & bKash Approvals
 *  5) Live D1 Ledger Integrity, 4-Layer Email Pipeline & Full Export
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let cachedData = null;

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refreshOwnerConsole() {
    const gate = $("ownerFcAuthGate");
    const main = $("ownerFcMainArea");
    if (!gate || !main) return;

    const isOwner = root.state?.user?.role === "SUPER_ADMIN";
    gate.classList.toggle("hidden", isOwner);
    main.classList.toggle("hidden", !isOwner);
    if (!isOwner) return;

    try {
      const data = await api("/api/v1/owner/full-control");
      cachedData = data;
      const s = data.settings || {};
      const L = data.ledger || {};

      // KPIs
      if ($("ofcKpiUsers")) $("ofcKpiUsers").textContent = String(data.counts?.users ?? 0);
      if ($("ofcKpiOrders")) $("ofcKpiOrders").textContent = String(data.counts?.orders ?? 0);
      if ($("ofcKpiRev")) $("ofcKpiRev").textContent = `$${Number(L.platformRevenueUsd || 0).toFixed(2)}`;
      if ($("ofcKpiLedger")) $("ofcKpiLedger").textContent = L.balanced ? "100% BALANCED ✓" : "ALERT!";

      // Populate master switches
      if ($("ofcSwRegOpen")) $("ofcSwRegOpen").checked = s.registrationOpen !== false;
      if ($("ofcSwInstantSocial")) $("ofcSwInstantSocial").checked = s.instantSocialSignup !== false;
      if ($("ofcSwMaint")) $("ofcSwMaint").checked = s.maintenanceMode === true;
      if ($("ofcSellerFee")) $("ofcSellerFee").value = s.sellerFeePct ?? 10;
      if ($("ofcBuyerFee")) $("ofcBuyerFee").value = s.buyerFeePct ?? 5.5;
      if ($("ofcWdFee")) $("ofcWdFee").value = s.withdrawalFeePct ?? 2;
      if ($("ofcFxBdt")) $("ofcFxBdt").value = s.fxBdt ?? 120;
      if ($("ofcOwnerBkash")) $("ofcOwnerBkash").value = s.ownerBkash || "01773860372";
      if ($("ofcAnnouncement")) $("ofcAnnouncement").value = s.announcement || "";

      renderUsersTable();
      renderOrdersOverride();
      renderBkashOverride();
    } catch (e) {
      toast(`⚠️ ওনার কন্ট্রোল লোড এরর: ${e.message}`);
    }
  }

  function renderUsersTable() {
    const box = $("ofcUsersList");
    if (!box || !cachedData) return;
    const q = ($("ofcUserSearch")?.value || "").trim().toLowerCase();
    const list = (cachedData.users || []).filter(
      (u) => !q || (u.username || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.fullName || "").toLowerCase().includes(q)
    );
    box.innerHTML = list.length
      ? list
          .map((u) => {
            const isOwnerRow = u.role === "SUPER_ADMIN";
            return (
              `<div class="item-row" style="flex-direction:column;align-items:stretch;gap:8px;">` +
              `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
              `<div><strong>@${esc(u.username)}</strong> <span class="muted small">(${esc(u.email)})</span> ` +
              `<span class="pill pill-blue">${esc(u.role)}</span> ` +
              `<span class="pill ${u.accountStatus === "ACTIVE" ? "pill-green" : "pill-red"}">${esc(u.accountStatus)}</span> ` +
              `<span class="pill ${u.bindings?.emailVerified ? "pill-green" : "pill-warn"}">${u.bindings?.emailVerified ? "Verified ✓" : "Unverified"}</span>` +
              `<div class="small muted" style="margin-top:3px;">ওয়ালেট: <strong style="color:var(--brand);">$${Number(u.walletUsd || 0).toFixed(2)}</strong> • এনার্জি: <strong>${Number(u.connects || 0)} ⚡</strong> • ফোন: ${esc(u.bkashNumber || "নেই")}</div></div>` +
              `</div>` +
              `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
              `<button class="btn btn-brand btn-sm" type="button" onclick="OmniOwnerControl.userAction('${esc(u.id)}','VERIFY_ALL')">✅ ভেরিফাই</button>` +
              `<button class="btn btn-outline btn-sm" type="button" onclick="OmniOwnerControl.walletPrompt('${esc(u.id)}','${esc(u.username)}')">💵 ওয়ালেট +/-</button>` +
              `<button class="btn btn-outline btn-sm" type="button" onclick="OmniOwnerControl.userAction('${esc(u.id)}','GRANT_CONNECTS',{connects:50})">⚡ +৫০ এনার্জি</button>` +
              `<button class="btn btn-outline btn-sm" type="button" onclick="OmniOwnerControl.rolePrompt('${esc(u.id)}','${esc(u.username)}')">🎭 রোল বদলাও</button>` +
              `<button class="btn btn-outline btn-sm" type="button" onclick="OmniOwnerControl.passPrompt('${esc(u.id)}','${esc(u.username)}')">🔑 পাসওয়ার্ড</button>` +
              (!isOwnerRow
                ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniOwnerControl.userAction('${esc(u.id)}','${u.accountStatus === "ACTIVE" ? "HOLD" : "ACTIVATE"}')">${u.accountStatus === "ACTIVE" ? "⏸️ হোল্ড" : "▶ অ্যাক্টিভ"}</button>` +
                  `<button class="btn btn-danger btn-sm" type="button" onclick="OmniOwnerControl.deleteUser('${esc(u.id)}','${esc(u.username)}')">🗑️ ডিলিট</button>`
                : `<span class="pill pill-green">👑 ওনার সুরক্ষিত</span>`) +
              `</div></div>`
            );
          })
          .join("")
      : `<p class="small muted">কোনো ইউজার পাওয়া যায়নি।</p>`;
  }

  function renderOrdersOverride() {
    const box = $("ofcOrdersList");
    if (!box || !cachedData) return;
    const list = cachedData.orders || [];
    box.innerHTML = list.length
      ? list
          .slice(0, 20)
          .map((o) => {
            const settled = ["RELEASED_TO_WALLET", "REFUNDED_TO_BUYER", "REFUNDED"].includes(o.escrow_status);
            return (
              `<div class="item-row" style="flex-wrap:wrap;gap:8px;justify-content:space-between;">` +
              `<div><strong>${esc(o.id)}</strong> — ${esc(o.title)} <span class="pill ${settled ? "pill-green" : "pill-warn"}">${esc(o.escrow_status)}</span>` +
              `<div class="small muted">বায়ার: @${esc(o.buyer_username)} → সেলার: @${esc(o.seller_username)} • $${(Number(o.total_paid_cents || 0) / 100).toFixed(2)} (${esc(o.gateway)})</div></div>` +
              (!settled
                ? `<div class="row-actions" style="gap:6px;">` +
                  `<button class="btn btn-brand btn-sm" type="button" onclick="OmniOwnerControl.orderOverride('${esc(o.id)}','RELEASE_TO_SELLER')">✅ ফোর্স রিলিজ</button>` +
                  `<button class="btn btn-danger btn-sm" type="button" onclick="OmniOwnerControl.orderOverride('${esc(o.id)}','REFUND_BUYER')">↩️ ফোর্স রিফান্ড</button></div>`
                : `<span class="pill pill-green">সেটেল্ড ✓</span>`) +
              `</div>`
            );
          })
          .join("")
      : `<p class="small muted">এখনো কোনো অর্ডার নেই।</p>`;
  }

  function renderBkashOverride() {
    const box = $("ofcBkashList");
    if (!box || !cachedData) return;
    const list = cachedData.bkashPayments || [];
    box.innerHTML = list.length
      ? list
          .slice(0, 20)
          .map((t) =>
            `<div class="item-row" style="flex-wrap:wrap;gap:8px;justify-content:space-between;">` +
            `<div><strong>${esc(t.trx_id)}</strong> • ৳${Number(t.amount_bdt || 0).toLocaleString()} <span class="pill ${t.status === "APPROVED" ? "pill-green" : t.status === "REJECTED" ? "pill-red" : "pill-warn"}">${esc(t.status)}</span>` +
            `<div class="small muted">প্রেরক: ${esc(t.sender_bkash)} (@${esc(t.username)}) • ${esc(t.purpose)}</div></div>` +
            (t.status === "PENDING_VERIFY"
              ? `<div class="row-actions" style="gap:6px;">` +
                `<button class="btn btn-brand btn-sm" type="button" onclick="OmniOwnerControl.bkashDecision('${esc(t.trx_id)}','APPROVED')">✅ অ্যাপ্রুভ</button>` +
                `<button class="btn btn-danger btn-sm" type="button" onclick="OmniOwnerControl.bkashDecision('${esc(t.trx_id)}','REJECTED')">✕ রিজেক্ট</button></div>`
              : `<span class="pill">${esc(t.status)}</span>`) +
            `</div>`
          )
          .join("")
      : `<p class="small muted">কোনো পেন্ডিং বা সম্পন্ন বিকাশ পেমেন্ট নেই।</p>`;
  }

  async function saveOwnerSettings() {
    try {
      const res = await api("/api/v1/owner/settings", {
        method: "POST",
        body: JSON.stringify({
          registrationOpen: Boolean($("ofcSwRegOpen")?.checked),
          instantSocialSignup: Boolean($("ofcSwInstantSocial")?.checked),
          maintenanceMode: Boolean($("ofcSwMaint")?.checked),
          sellerFeePct: Number($("ofcSellerFee")?.value || 10),
          buyerFeePct: Number($("ofcBuyerFee")?.value || 5.5),
          withdrawalFeePct: Number($("ofcWdFee")?.value || 2),
          fxBdt: Number($("ofcFxBdt")?.value || 120),
          ownerBkash: ($("ofcOwnerBkash")?.value || "01773860372").trim(),
          announcement: ($("ofcAnnouncement")?.value || "").trim()
        })
      });
      toast(res.message);
      await refreshOwnerConsole();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function createAccountDirect() {
    const email = ($("ofcNewEmail")?.value || "").trim();
    const provider = $("ofcNewProvider")?.value || "google";
    const fullName = ($("ofcNewName")?.value || "").trim();
    const role = $("ofcNewRole")?.value || "PERSONAL";
    const password = $("ofcNewPass")?.value || "Omni@12345";
    const phone = ($("ofcNewPhone")?.value || "").trim();
    const connects = Number($("ofcNewConnects")?.value || 50);
    if (!email || !email.includes("@")) return toast("⚠️ সঠিক ইমেইল ঠিকানা লিখুন।");
    try {
      const res = await api("/api/v1/owner/create-account", {
        method: "POST",
        body: JSON.stringify({ email, provider, fullName, role, password, phone, connects })
      });
      if ($("ofcNewEmail")) $("ofcNewEmail").value = "";
      if ($("ofcNewName")) $("ofcNewName").value = "";
      if ($("ofcNewPhone")) $("ofcNewPhone").value = "";
      toast(res.message);
      await refreshOwnerConsole();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function userAction(userId, action, extra = {}) {
    try {
      const res = await api("/api/v1/owner/user-control", {
        method: "POST",
        body: JSON.stringify({ userId, action, ...extra })
      });
      toast(res.message);
      await refreshOwnerConsole();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function orderOverride(orderId, decision) {
    try {
      await api("/api/v1/orders/resolve", { method: "POST", body: JSON.stringify({ orderId, decision }) });
      toast(`✅ অর্ডার ${orderId} → ${decision} সম্পন্ন!`);
      await refreshOwnerConsole();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function bkashDecision(trxId, decision) {
    try {
      await api("/api/v1/bkash/approve", { method: "POST", body: JSON.stringify({ trxId, decision }) });
      toast(`✅ বিকাশ ${trxId} → ${decision}`);
      await refreshOwnerConsole();
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function quickOwnerLogin() {
    if (typeof root.fillDemo === "function") root.fillDemo("admin@omniwork.local", "Admin@1234");
    if (typeof root.openAuthModal === "function") root.openAuthModal("login");
    toast("👑 সুপার অ্যাডমিন ক্রেডেনশিয়াল বসানো হয়েছে — 'লগইন করো' চাপুন!");
  }

  function init() {
    $("ofcSaveSettingsBtn")?.addEventListener("click", saveOwnerSettings);
    $("ofcCreateAccBtn")?.addEventListener("click", createAccountDirect);
    $("ofcRefreshBtn")?.addEventListener("click", refreshOwnerConsole);
    $("ofcQuickLoginBtn")?.addEventListener("click", quickOwnerLogin);
    $("ofcUserSearch")?.addEventListener("input", renderUsersTable);
    setTimeout(refreshOwnerConsole, 700);
  }

  root.OmniOwnerControl = {
    refresh: refreshOwnerConsole,
    userAction,
    orderOverride,
    bkashDecision,
    walletPrompt(userId, uname) {
      const amt = prompt(`@${uname}-এর ওয়ালেটে কত ডলার যোগ (+) বা কাটবেন (-)? (যেমন: 50 অথবা -10)`, "50");
      if (amt !== null && amt.trim() !== "") userAction(userId, "ADJUST_WALLET", { amountUsd: Number(amt) });
    },
    rolePrompt(userId, uname) {
      const r = prompt(`@${uname}-এর নতুন রোল লিখুন (PERSONAL / SELLER / BUYER / AGENCY_OWNER / SUPER_ADMIN):`, "SELLER");
      if (r && r.trim()) userAction(userId, "EDIT_ROLE", { role: r.trim().toUpperCase() });
    },
    passPrompt(userId, uname) {
      const p = prompt(`@${uname}-এর নতুন পাসওয়ার্ড লিখুন (কমপক্ষে ৬ অক্ষর):`, "");
      if (p && p.length >= 6) userAction(userId, "RESET_PASSWORD", { newPassword: p });
    },
    deleteUser(userId, uname) {
      if (confirm(`সত্যিই কি @${uname} অ্যাকাউন্টটি স্থায়ীভাবে ডিলিট করবেন?`)) userAction(userId, "DELETE_USER");
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
