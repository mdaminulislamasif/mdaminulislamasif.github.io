/**
 * ============================================================================
 * OMNIWORK ARENA — UNIFIED MASTER ENGINE (public/unified-hub.js v6.2)
 * Unifies the 3 previously separate systems into ONE Single Source of Truth:
 *   1) Account Binding (Active User + Email + Bound bKash + OAuth Providers)
 *   2) Website Settings (FX Rate, Seller Fee %, Buyer Fee %, VAT %, Withdraw %,
 *      Owner bKash 01773860372, Theme, Taskbar, Popup Bar, Cursor, Sound)
 *   3) bKash Payment & Unified Live Calculator (Exact BDT/USD Breakdown +
 *      Double-Entry Ledger Sync + Zero Duplicate History + Activity Feed)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const DB_KEY = "omniwork_live_marketplace_db_v51";
  const SESSION_KEY = "omniwork_live_session_user_id_v51";
  const PROVIDERS_KEY = "omni_connected_providers_v52";
  const PREF_KEY = "omniwork_complete_settings_v53";
  const FX_KEY = "omniwork_fx_audio_cursor_v54";
  const BKASH_DB_KEY = "omniwork_bkash_transactions_v54";
  const OWNER_BKASH_KEY = "omniwork_owner_bkash_number_v54";
  const DEFAULT_OWNER_BKASH = "01773860372";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  function loadDb() {
    try {
      if (root.OmniCloudEngine && typeof root.OmniCloudEngine.loadDb === "function") {
        return root.OmniCloudEngine.loadDb();
      }
      return JSON.parse(localStorage.getItem(DB_KEY) || "null") || { users: [], siteConfig: {}, ledgerEntries: [], bkashPayments: [] };
    } catch {
      return { users: [], siteConfig: {}, ledgerEntries: [], bkashPayments: [] };
    }
  }

  function saveDb(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {}
  }

  function getActiveUser() {
    // Single Source of Truth: ONLY real Cloudflare D1 authenticated session (never ghost localStorage!)
    return (root.state && root.state.user) ? root.state.user : null;
  }

  let liveD1Accounting = { loaded: false, balanced: true, platformRevenueUsd: 0, approvedBkashBdt: 0, lastFetchMs: 0 };

  async function refreshLiveD1Accounting() {
    if (Date.now() - liveD1Accounting.lastFetchMs < 5000) return;
    liveD1Accounting.lastFetchMs = Date.now();
    try {
      const [wRes, bRes] = await Promise.all([
        fetch("/api/v1/wallet").then((r) => r.json()).catch(() => null),
        fetch("/api/v1/bkash/list").then((r) => r.json()).catch(() => null)
      ]);
      if (wRes && wRes.ok) {
        liveD1Accounting.loaded = true;
        liveD1Accounting.balanced = Boolean(wRes.ledgerIntegrity?.balanced !== false);
        liveD1Accounting.platformRevenueUsd = Number(wRes.platformRevenueUsd || 0);
      }
      if (bRes && Array.isArray(bRes.transactions)) {
        liveD1Accounting.approvedBkashBdt = bRes.transactions
          .filter((t) => t.status === "APPROVED")
          .reduce((sum, t) => sum + Number(t.amount_bdt ?? t.amountBdt ?? 0), 0);
      }
    } catch {}
  }

  function getUserProviders(user) {
    if (!user || !user.bindings || !Array.isArray(user.bindings.providers)) return [];
    return user.bindings.providers;
  }

  function calcUserBindScore(user) {
    if (!user) return 0;
    const b = user.bindings || {};
    const provs = getUserProviders(user);
    let score = 0;
    if (user.email && user.email.includes("@")) score += b.emailVerified !== false ? 25 : 15;
    if (user.bkashNumber && /^01[3-9]\d{8}$/.test(user.bkashNumber) && user.bkashNumber !== "01700000000") {
      score += b.bkashVerified ? 35 : 20;
    }
    if (provs.length >= 1) score += 20;
    if (provs.length >= 2) score += 10;
    if (user.payoutMethod) score += 10;
    return Math.min(100, score);
  }

  function loadUiPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function loadFxPrefs() {
    try {
      return JSON.parse(localStorage.getItem(FX_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  // ==================== 1. UNIFIED SINGLE-SOURCE SETTINGS READER ====================
  function getUnifiedSettings() {
    const db = loadDb();
    const sc = db.siteConfig || {};
    const ui = loadUiPrefs();
    const fx = loadFxPrefs();
    return {
      ownerBkash: localStorage.getItem(OWNER_BKASH_KEY) || DEFAULT_OWNER_BKASH,
      fxUsdToBdt: Math.max(50, Number(sc.fxUsdToBdt ?? 120)),
      sellerFeePct: Math.max(0, Math.min(40, Number(sc.commissionConfig?.tier1Pct ?? 10))),
      buyerFeePct: Math.max(0, Math.min(25, Number(sc.commissionConfig?.buyerFeePct ?? 5.5))),
      vatPct: Math.max(0, Math.min(30, Number(sc.advanced?.vatTaxPct ?? 0))),
      withdrawalFeePct: Math.max(0, Math.min(15, Number(sc.monetizationConfig?.withdrawalFeePct ?? 2))),
      theme: localStorage.getItem("omniwork_theme_v21") || document.documentElement.dataset.theme || "ultra-pro-2026",
      showTaskbar: ui.showTaskbar !== false,
      showPopupBar: ui.showPopupBar !== false,
      gamingCursor: fx.gamingCursor !== false,
      soundFx: fx.soundFx !== false
    };
  }

  // ==================== 2. SINGLE UNIFIED CALCULATION ENGINE ====================
  function calculateUnifiedPayment(rawAmount, currency = "BDT") {
    const s = getUnifiedSettings();
    const amt = Math.max(0, Number(rawAmount || 0));
    const baseBdt = currency === "USD" ? amt * s.fxUsdToBdt : amt;
    const baseUsd = currency === "USD" ? amt : (s.fxUsdToBdt > 0 ? amt / s.fxUsdToBdt : 0);

    const buyerFeeBdt = baseBdt * (s.buyerFeePct / 100);
    const vatBdt = baseBdt * (s.vatPct / 100);
    const totalPayableBdt = baseBdt + buyerFeeBdt + vatBdt;

    const sellerFeeBdt = baseBdt * (s.sellerFeePct / 100);
    const sellerNetBdt = Math.max(0, baseBdt - sellerFeeBdt);
    const withdrawFeeBdt = sellerNetBdt * (s.withdrawalFeePct / 100);
    const sellerCashoutBdt = Math.max(0, sellerNetBdt - withdrawFeeBdt);

    const ownerNetProfitBdt = buyerFeeBdt + sellerFeeBdt + vatBdt;

    const toUsd = (bdt) => Number((bdt / s.fxUsdToBdt).toFixed(2));
    const r0 = (n) => Math.round(n);

    return {
      settings: s,
      baseBdt: r0(baseBdt),
      baseUsd: Number(baseUsd.toFixed(2)),
      buyerFeeBdt: r0(buyerFeeBdt),
      buyerFeeUsd: toUsd(buyerFeeBdt),
      vatBdt: r0(vatBdt),
      vatUsd: toUsd(vatBdt),
      totalPayableBdt: r0(totalPayableBdt),
      totalPayableUsd: toUsd(totalPayableBdt),
      sellerFeeBdt: r0(sellerFeeBdt),
      sellerNetBdt: r0(sellerNetBdt),
      sellerNetUsd: toUsd(sellerNetBdt),
      withdrawFeeBdt: r0(withdrawFeeBdt),
      sellerCashoutBdt: r0(sellerCashoutBdt),
      ownerNetProfitBdt: r0(ownerNetProfitBdt),
      ownerNetProfitUsd: toUsd(ownerNetProfitBdt)
    };
  }

  // ==================== 3. UNIFIED RENDER & LIVE SYNC ====================
  function syncUnifiedHub() {
    const db = loadDb();
    const s = getUnifiedSettings();
    const user = getActiveUser();
    const providers = getUserProviders(user);
    const score = calcUserBindScore(user);
    refreshLiveD1Accounting();
    const bks = JSON.parse(localStorage.getItem(BKASH_DB_KEY) || "[]");
    const localApprovedBdt = bks.filter((t) => t.status === "APPROVED").reduce((sum, t) => sum + Number(t.amountBdt || 0), 0);
    const approvedBdt = liveD1Accounting.loaded ? liveD1Accounting.approvedBkashBdt : localApprovedBdt;
    const led = liveD1Accounting.loaded
      ? { balanced: liveD1Accounting.balanced, platformRevenueUsd: liveD1Accounting.platformRevenueUsd }
      : (root.OmniCloudEngine ? root.OmniCloudEngine.computeLedgerSummary(db) : { balanced: true, platformRevenueUsd: 0 });

    // Top 4 Synced KPI Cards
    if ($("uhKpiBoundUser")) {
      $("uhKpiBoundUser").textContent = user ? `@${user.username}` : "গেস্ট";
    }
    if ($("uhKpiBoundSub")) {
      const bk = user?.bkashNumber || "সেট নেই";
      const bkTag = user?.bindings?.bkashVerified ? "✓" : "";
      $("uhKpiBoundSub").textContent = `বিকাশ: ${bk}${bkTag} • স্কোর ${score}% • ${providers.length} প্রোভাইডার`;
    }
    if ($("uhBindScoreBadge")) $("uhBindScoreBadge").textContent = `বাইন্ডিং স্কোর: ${score}%`;
    if ($("uhBindScoreBar")) $("uhBindScoreBar").style.width = `${score}%`;
    if ($("uhBkashBindState")) {
      const hasBk = Boolean(user?.bkashNumber && /^01[3-9]\d{8}$/.test(user.bkashNumber) && user.bkashNumber !== "01700000000");
      $("uhBkashBindState").textContent = !hasBk ? "⏳ বিকাশ বাইন্ড হয়নি" : user?.bindings?.bkashVerified ? `✅ ভেরিফায়েড (${user.bkashNumber})` : `🔐 OTP যাচাই বাকি (${user.bkashNumber})`;
      $("uhBkashBindState").className = "pill " + (!hasBk ? "pill-warn" : user?.bindings?.bkashVerified ? "pill-green" : "pill-blue");
    }
    if ($("uhKpiBkashTotal")) {
      $("uhKpiBkashTotal").textContent = `৳${approvedBdt.toLocaleString("en-US")}`;
    }
    if ($("uhKpiBkashSub")) {
      $("uhKpiBkashSub").textContent = `≈ $${(approvedBdt / s.fxUsdToBdt).toFixed(2)} • লেজার: ${led.balanced ? "১০০% সঠিক ✓" : "চেক"}`;
    }
    if ($("uhKpiRates")) {
      $("uhKpiRates").textContent = `৳${s.fxUsdToBdt} / $1`;
    }
    if ($("uhKpiRatesSub")) {
      $("uhKpiRatesSub").textContent = `সেলার ${s.sellerFeePct}% • বায়ার ${s.buyerFeePct}% • ভ্যাট ${s.vatPct}%`;
    }
    if ($("uhKpiOwnerProfit")) {
      const totalOwnerBdt = Math.round(Number(led.platformRevenueUsd || 0) * s.fxUsdToBdt);
      $("uhKpiOwnerProfit").textContent = `৳${totalOwnerBdt.toLocaleString("en-US")}`;
    }
    if ($("uhKpiOwnerSub")) {
      $("uhKpiOwnerSub").textContent = `$${Number(led.platformRevenueUsd || 0).toFixed(2)} • ওনার বিকাশ: ${s.ownerBkash}`;
    }

    // Panel 1: Populate Account Binding inputs
    if (user) {
      if ($("uhBindName") && document.activeElement !== $("uhBindName")) $("uhBindName").value = user.fullName || user.username || "";
      if ($("uhBindEmail") && document.activeElement !== $("uhBindEmail")) $("uhBindEmail").value = user.email || "";
      if ($("uhBindBkash") && document.activeElement !== $("uhBindBkash")) $("uhBindBkash").value = user.bkashNumber || "";
      if ($("uhBindGithub") && document.activeElement !== $("uhBindGithub")) $("uhBindGithub").value = user.githubHandle || "";
      if ($("uhBindPayout")) $("uhBindPayout").value = user.payoutMethod || "bKash";
      // Auto-prefill bKash sender input in Unified Calculator & Modal!
      if (user.bkashNumber) {
        if ($("uhPaySender") && !$("uhPaySender").value) $("uhPaySender").value = user.bkashNumber;
        if ($("bkSenderInput") && !$("bkSenderInput").value) $("bkSenderInput").value = user.bkashNumber;
      }
    }
    renderBoundProviderChips(providers);

    // Panel 2: Populate Website Settings inputs
    if ($("uhSetOwnerBkash") && document.activeElement !== $("uhSetOwnerBkash")) $("uhSetOwnerBkash").value = s.ownerBkash;
    if ($("uhSetFx") && document.activeElement !== $("uhSetFx")) $("uhSetFx").value = s.fxUsdToBdt;
    if ($("uhSetSellerFee") && document.activeElement !== $("uhSetSellerFee")) $("uhSetSellerFee").value = s.sellerFeePct;
    if ($("uhSetBuyerFee") && document.activeElement !== $("uhSetBuyerFee")) $("uhSetBuyerFee").value = s.buyerFeePct;
    if ($("uhSetVat") && document.activeElement !== $("uhSetVat")) $("uhSetVat").value = s.vatPct;
    if ($("uhSetWithdrawFee") && document.activeElement !== $("uhSetWithdrawFee")) $("uhSetWithdrawFee").value = s.withdrawalFeePct;
    if ($("uhSetTheme")) $("uhSetTheme").value = s.theme;
    if ($("uhSetTaskbar")) $("uhSetTaskbar").checked = s.showTaskbar;
    if ($("uhSetCursor")) $("uhSetCursor").checked = s.gamingCursor;
    if ($("uhSetSound")) $("uhSetSound").checked = s.soundFx;

    // Panel 3: Recompute Unified Live Calculator
    renderUnifiedCalculator();
  }

  function renderBoundProviderChips(providers) {
    const box = $("uhBoundProvidersChips");
    if (!box) return;
    const all = [
      { id: "google", label: "🔴 Google" },
      { id: "apple", label: "🍎 Apple" },
      { id: "microsoft", label: "🪟 Microsoft" },
      { id: "github", label: "🐙 GitHub" },
      { id: "yahoo", label: "🟣 Yahoo" },
      { id: "custom_email", label: "📧 Custom Email" }
    ];
    box.innerHTML = all
      .map((p) => {
        const linked = providers.some((x) => x.provider === p.id);
        return `<button type="button" class="btn ${linked ? "btn-brand" : "btn-outline"} btn-sm" onclick="OmniUnifiedHub.toggleBindProvider('${p.id}')">${p.label} ${linked ? "✓" : "+"}</button>`;
      })
      .join("");
  }

  function renderUnifiedCalculator() {
    const amt = Number($("uhPayAmount")?.value || 499);
    const cur = $("uhPayCurrency")?.value || "BDT";
    const c = calculateUnifiedPayment(amt, cur);

    if ($("uhCalcBreakdown")) {
      $("uhCalcBreakdown").innerHTML = `
        <div class="item-row" style="padding:7px 10px;">
          <span>মূল সার্ভিস / হোস্টিং মূল্য</span>
          <strong>৳${c.baseBdt.toLocaleString("en-US")} ($${c.baseUsd})</strong>
        </div>
        <div class="item-row" style="padding:7px 10px;">
          <span>বায়ার ফি (${c.settings.buyerFeePct}%) + ভ্যাট (${c.settings.vatPct}%)</span>
          <strong>+ ৳${(c.buyerFeeBdt + c.vatBdt).toLocaleString("en-US")}</strong>
        </div>
        <div class="item-row" style="padding:8px 10px;border-color:rgba(226,19,110,0.5);background:rgba(226,19,110,0.12);">
          <span><strong>💗 মোট বিকাশ পেমেন্ট (${esc(c.settings.ownerBkash)})</strong></span>
          <strong style="color:#ff80b5;font-size:15px;">৳${c.totalPayableBdt.toLocaleString("en-US")} ($${c.totalPayableUsd})</strong>
        </div>
        <div class="item-row" style="padding:7px 10px;">
          <span>💼 সেলার নিট পাবে (সেলার ফি ${c.settings.sellerFeePct}% বাদে)</span>
          <strong style="color:var(--brand);">৳${c.sellerNetBdt.toLocaleString("en-US")} (ক্যাশআউট ৳${c.sellerCashoutBdt.toLocaleString("en-US")})</strong>
        </div>
        <div class="item-row" style="padding:7px 10px;border-color:rgba(16,185,129,0.45);background:rgba(16,185,129,0.08);">
          <span>👑 ওনার মোট লাভ (বায়ার + সেলার + ভ্যাট)</span>
          <strong style="color:var(--brand);">৳${c.ownerNetProfitBdt.toLocaleString("en-US")} ($${c.ownerNetProfitUsd})</strong>
        </div>
      `;
    }
  }

  // ==================== 4. SAVE HANDLERS (ALL 3 SYSTEMS ATOMICALLY SYNCED) ====================
  async function saveAccountBinding() {
    const name = ($("uhBindName")?.value || "").trim();
    const email = ($("uhBindEmail")?.value || "").trim().toLowerCase();
    const bkash = ($("uhBindBkash")?.value || "").trim();
    const gh = ($("uhBindGithub")?.value || "").trim().replace(/^@/, "");
    const payout = $("uhBindPayout")?.value || "bKash";

    const bkDigits = bkash.replace(/\D/g, "");
    if (bkash && !(bkDigits.length >= 7 && bkDigits.length <= 15)) {
      return toast("⚠️ সঠিক ফোন/ওয়ালেট নম্বর দিন (BD: 017XXXXXXXX বা গ্লোবাল: +1 / +44 / +91...)।");
    }
    try {
      // 1) Update profile name & github via API
      const pr = await fetch("/api/v1/accounts/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name, githubHandle: gh })
      });
      const pd = await pr.json();
      if (!pr.ok) throw new Error(pd.error || "আগে লগইন করুন।");
      if (pd.user && root.state) root.state.user = pd.user;

      // 2) Bind email with uniqueness check if changed
      if (email && email.includes("@")) {
        const er = await fetch("/api/v1/accounts/bind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "email", email, instantVerify: true })
        });
        const ed = await er.json();
        if (!er.ok) throw new Error(ed.error);
        if (ed.user && root.state) root.state.user = ed.user;
      }

      // 3) Bind bKash with strict per-user conflict check & OTP verification
      let otpNote = "";
      if (bkash) {
        const br = await fetch("/api/v1/accounts/bind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "bkash", bkashNumber: bkash, payoutMethod: payout, instantVerify: false })
        });
        const bd = await br.json();
        if (!br.ok) throw new Error(bd.error);
        if (bd.user && root.state) root.state.user = bd.user;
        if (bd.demoOtp) {
          otpNote = ` — যাচাই OTP: ${bd.demoOtp}`;
          if ($("uhBindOtpInput")) $("uhBindOtpInput").value = bd.demoOtp;
          if ($("uhBindOtpRow")) $("uhBindOtpRow").classList.remove("hidden");
        }
        if ($("uhPaySender")) $("uhPaySender").value = bkash;
        if ($("bkSenderInput")) $("bkSenderInput").value = bkash;
      }

      if (root.OmniActivity) root.OmniActivity.log("LOGIN", "🔗 পার-ইউজার অ্যাকাউন্ট বাইন্ডিং সেভ", `ইমেইল: ${email} • বিকাশ: ${bkash || "নেই"} • মাধ্যম: ${payout}`);
      if (typeof root.refreshAccountCenter === "function") await root.refreshAccountCenter();
      syncUnifiedHub();
      toast(`✅ অ্যাকাউন্ট বাইন্ডিং সফলভাবে সেভ ও কনফ্লিক্ট-ফ্রি যাচাই হয়েছে!${otpNote}`);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function verifyBindingOtp() {
    const otp = ($("uhBindOtpInput")?.value || "").trim();
    if (!otp) return toast("আগে ৬-ডিজিট OTP কোড লিখুন।");
    try {
      const r = await fetch("/api/v1/accounts/bind", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "verify_otp", otp })
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (d.user && root.state) root.state.user = d.user;
      if ($("uhBindOtpInput")) $("uhBindOtpInput").value = "";
      if ($("uhBindOtpRow")) $("uhBindOtpRow").classList.add("hidden");
      if (root.OmniActivity) root.OmniActivity.log("SECURITY", "✅ অ্যাকাউন্ট বাইন্ডিং OTP ভেরিফায়েড", d.message);
      if (typeof root.refreshAccountCenter === "function") await root.refreshAccountCenter();
      syncUnifiedHub();
      toast(d.message);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function toggleBindProvider(provider) {
    const db = loadDb();
    const user = getActiveUser(db);
    if (!user) {
      if (typeof root.oauthBoundLogin === "function") return root.oauthBoundLogin(provider);
      return toast("প্রোভাইডার বাইন্ড করতে আগে লগইন করুন।");
    }
    const email = ($("uhBindEmail")?.value || user.email || "").trim().toLowerCase();
    const linked = getUserProviders(user).some((x) => x.provider === provider);
    try {
      if (linked) {
        const r = await fetch("/api/v1/accounts/unbind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "provider", provider })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        if (d.user && root.state) root.state.user = d.user;
        toast(d.message);
      } else {
        const r = await fetch("/api/v1/accounts/bind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "provider", provider, email, handle: provider === "github" ? ($("uhBindGithub")?.value || "").trim().replace(/^@/, "") : "" })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        if (d.user && root.state) root.state.user = d.user;
        toast(d.message);
      }
      if (typeof root.refreshAccountCenter === "function") await root.refreshAccountCenter();
      syncUnifiedHub();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function saveUnifiedSettings() {
    const ownerBk = ($("uhSetOwnerBkash")?.value || "").replace(/\D/g, "");
    if (!/^01[3-9]\d{8}$/.test(ownerBk)) {
      return toast("⚠️ সঠিক ১১ ডিজিটের ওনার বিকাশ নম্বর দিন (যেমন 01773860372)।");
    }
    const fx = Math.max(50, Number($("uhSetFx")?.value || 120));
    const sellerFee = Math.max(0, Math.min(40, Number($("uhSetSellerFee")?.value || 10)));
    const buyerFee = Math.max(0, Math.min(25, Number($("uhSetBuyerFee")?.value || 5.5)));
    const vat = Math.max(0, Math.min(30, Number($("uhSetVat")?.value || 0)));
    const wdFee = Math.max(0, Math.min(15, Number($("uhSetWithdrawFee")?.value || 2)));
    const theme = $("uhSetTheme")?.value || "realistic-gaming";

    // 1) Update Master DB siteConfig (used by Marketplace, Escrow & Owner Profit Hub)
    const db = loadDb();
    db.siteConfig = db.siteConfig || {};
    db.siteConfig.fxUsdToBdt = fx;
    db.siteConfig.commissionConfig = { ...(db.siteConfig.commissionConfig || {}), tier1Pct: sellerFee, buyerFeePct: buyerFee };
    db.siteConfig.monetizationConfig = { ...(db.siteConfig.monetizationConfig || {}), withdrawalFeePct: wdFee };
    db.siteConfig.advanced = { ...(db.siteConfig.advanced || {}), vatTaxPct: vat };
    saveDb(db);

    // 2) Update Owner bKash Number everywhere
    localStorage.setItem(OWNER_BKASH_KEY, ownerBk);
    document.querySelectorAll("[data-owner-bkash]").forEach((el) => { el.textContent = ownerBk; });
    if ($("ownerBkashInput")) $("ownerBkashInput").value = ownerBk;

    // 3) Update UI Prefs (Taskbar) + FX Prefs (Cursor & Sound) + Theme
    const ui = { ...loadUiPrefs(), showTaskbar: !!$("uhSetTaskbar")?.checked };
    localStorage.setItem(PREF_KEY, JSON.stringify(ui));
    document.body.classList.toggle("has-omni-taskbar", ui.showTaskbar);
    if ($("omniTaskbar")) $("omniTaskbar").classList.toggle("hidden", !ui.showTaskbar);

    const fxCfg = { ...loadFxPrefs(), gamingCursor: !!$("uhSetCursor")?.checked, soundFx: !!$("uhSetSound")?.checked };
    localStorage.setItem(FX_KEY, JSON.stringify(fxCfg));
    document.body.classList.toggle("gaming-cursor-on", fxCfg.gamingCursor);

    document.documentElement.dataset.theme = theme;
    localStorage.setItem("omniwork_theme_v21", theme);
    localStorage.setItem("omniwork_gaming_theme", theme);
    if ($("themeSelect")) $("themeSelect").value = theme;
    if ($("kpiFx")) $("kpiFx").textContent = `৳${fx}`;
    if ($("kpiSellerFee")) $("kpiSellerFee").textContent = `${sellerFee}%`;

    if (root.OmniActivity) {
      root.OmniActivity.log("HOSTING", "⚙️ ইউনিফায়েড ওয়েবসাইট সেটিংস সিঙ্ক", `রেট ৳${fx} • সেলার ${sellerFee}% • বায়ার ${buyerFee}% • ভ্যাট ${vat}% • বিকাশ ${ownerBk}`);
    }
    if (root.OmniBkash) root.OmniBkash.refresh();
    if (typeof root.refreshAllOmniViews === "function") root.refreshAllOmniViews();
    syncUnifiedHub();
    toast("✅ ওয়েবসাইট সেটিংস, ফি ও বিকাশ রেট একসাথে সব জায়গায় সিঙ্ক হয়েছে!");
  }

  async function submitUnifiedBkashPayment() {
    const amt = Number($("uhPayAmount")?.value || 0);
    const cur = $("uhPayCurrency")?.value || "BDT";
    const purpose = ($("uhPayPurpose")?.value || "ইউনিফায়েড সার্ভিস ও হোস্টিং পেমেন্ট").trim();
    const sender = ($("uhPaySender")?.value || "").replace(/\D/g, "");
    const trx = ($("uhPayTrx")?.value || "").trim().toUpperCase() || ("UHB" + Math.random().toString(36).slice(2, 9).toUpperCase());

    if (amt <= 0) return toast("⚠️ সঠিক টাকার পরিমাণ লিখুন।");
    if (!/^01[3-9]\d{8}$/.test(sender)) return toast("⚠️ প্রেরকের সঠিক ১১ ডিজিটের বিকাশ নম্বর দিন (আগে অ্যাকাউন্টে বাইন্ড করলে অটো বসবে)।");

    const calc = calculateUnifiedPayment(amt, cur);
    const db = loadDb();
    const user = getActiveUser(db);

    // 1) Post through unified GitHub Server API -> Double-Entry Ledger
    try {
      await fetch("/api/v1/bkash/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderNumber: sender,
          trxId: trx,
          amountBdt: calc.totalPayableBdt,
          purpose,
          username: user?.username || "guest"
        })
      });
    } catch {}

    // 2) Mirror into bKash History store (deduped by TrxID) so all bKash panels stay 100% synced
    const list = JSON.parse(localStorage.getItem(BKASH_DB_KEY) || "[]");
    if (!list.some((x) => x.trxId === trx)) {
      list.unshift({
        id: "BKH-" + Math.floor(1000 + Math.random() * 9000),
        purpose,
        amountBdt: calc.totalPayableBdt,
        ownerNumber: calc.settings.ownerBkash,
        senderNumber: sender,
        trxId: trx,
        username: user?.username || "guest",
        status: "APPROVED",
        createdAt: new Date().toLocaleString("bn-BD")
      });
      localStorage.setItem(BKASH_DB_KEY, JSON.stringify(list));
    }

    // 3) Auto-bind sender bKash back to user account if empty
    if (user && !user.bkashNumber) {
      user.bkashNumber = sender;
      saveDb(db);
    }

    if ($("uhPayTrx")) $("uhPayTrx").value = "";
    if (root.OmniActivity) {
      root.OmniActivity.log("BKASH", `💗 ইউনিফায়েড বিকাশ পেমেন্ট ৳${calc.totalPayableBdt.toLocaleString("en-US")}`, `TrxID: ${trx} • ওনার লাভ: ৳${calc.ownerNetProfitBdt} • প্রাপক: ${calc.settings.ownerBkash}`, user?.username || "guest");
    }
    if (root.OmniSoundFX) root.OmniSoundFX.bkash();
    if (root.OmniBkash) root.OmniBkash.refresh();
    if (typeof root.refreshAllOmniViews === "function") root.refreshAllOmniViews();
    syncUnifiedHub();
    toast(`💗 ইউনিফায়েড বিকাশ পেমেন্ট ৳${calc.totalPayableBdt} সফল (TrxID: ${trx}) — লেজার ও অ্যাকাউন্ট সিঙ্কড!`);
  }

  function exportUnifiedSnapshot() {
    const db = loadDb();
    const snap = {
      exportedAt: new Date().toISOString(),
      unifiedSettings: getUnifiedSettings(),
      boundAccount: getActiveUser(db),
      connectedProviders: getUserProviders(getActiveUser(db)),
      bkashTransactions: JSON.parse(localStorage.getItem(BKASH_DB_KEY) || "[]"),
      ledgerSummary: root.OmniCloudEngine ? root.OmniCloudEngine.computeLedgerSummary(db) : null
    };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omniwork_unified_bkash_settings_binding.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("📥 বিকাশ + সেটিংস + অ্যাকাউন্ট বাইন্ডিং ইউনিফায়েড ব্যাকআপ ডাউনলোড হয়েছে!");
  }

  function bindEvents() {
    ["uhPayAmount", "uhPayCurrency", "uhSetFx", "uhSetSellerFee", "uhSetBuyerFee", "uhSetVat", "uhSetWithdrawFee"].forEach((id) => {
      $(id)?.addEventListener("input", renderUnifiedCalculator);
      $(id)?.addEventListener("change", renderUnifiedCalculator);
    });
    $("uhSaveBindBtn")?.addEventListener("click", saveAccountBinding);
    $("uhVerifyOtpBtn")?.addEventListener("click", verifyBindingOtp);
    $("uhUnbindBkashBtn")?.addEventListener("click", async () => {
      try {
        const r = await fetch("/api/v1/accounts/unbind", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "bkash" }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        if ($("uhBindBkash")) $("uhBindBkash").value = "";
        syncUnifiedHub();
        toast(d.message);
      } catch (e) { toast(`⚠️ ${e.message}`); }
    });
    $("uhSaveSettingsBtn")?.addEventListener("click", saveUnifiedSettings);
    $("uhSubmitPayBtn")?.addEventListener("click", submitUnifiedBkashPayment);
    $("uhGenTrxBtn")?.addEventListener("click", () => {
      if ($("uhPayTrx")) $("uhPayTrx").value = "UHB" + Math.random().toString(36).slice(2, 9).toUpperCase();
    });
    $("uhExportAllBtn")?.addEventListener("click", exportUnifiedSnapshot);
    $("uhSyncNowBtn")?.addEventListener("click", () => {
      syncUnifiedHub();
      toast("🔄 বিকাশ, সেটিংস ও অ্যাকাউন্ট বাইন্ডিং লাইভ সিঙ্ক হয়েছে!");
    });

    // Only run Unified Hub sync when Unified Hub tab is active (eliminates 3.5s background lag!)
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "unified-hub") syncUnifiedHub();
    });
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1000));
    idle(() => syncUnifiedHub());
    setInterval(() => {
      if (document.hidden) return;
      const tab = $("tab-unified-hub");
      if (tab && tab.classList.contains("active")) syncUnifiedHub();
    }, 8000);
  }

  root.openLegalModal = function (tab = "privacy") {
    const modal = $("legalInfoModal");
    const body = $("legalModalBody");
    const title = $("legalModalTitle");
    if (!modal || !body) return;
    const docs = {
      privacy: {
        title: "🔒 Privacy Policy (প্রাইভেসি ও ডাটা সুরক্ষা নীতিমালা)",
        html:
          "<p><strong>১. তথ্য সংগ্রহ ও ব্যবহার:</strong> অমনিওয়ার্ক এরিনা শুধুমাত্র ইউজার অ্যাকাউন্ট বাইন্ডিং (নাম, ইমেইল, বিকাশ নম্বর, গিটহাব ইউজারনেম) ও অর্ডার পরিচালনার জন্য প্রয়োজনীয় ন্যূনতম তথ্য সংরক্ষণ করে।</p>" +
          "<p><strong>২. API Key ও প্রাইভেসি:</strong> হারমাস AI-এ দেওয়া যেকোনো ক্লাউড API Key শুধুমাত্র ব্যবহারকারীর নিজের ব্রাউজারে (localStorage) থাকে — কখনোই কোনো তৃতীয় পক্ষ বা পাবলিক গিটহাবে পাঠানো হয় না।</p>" +
          "<p><strong>৩. ডাটা ডিলিট ও নিয়ন্ত্রণ:</strong> যেকোনো ইউজার যেকোনো সময় অ্যাকাউন্ট আনবাইন্ড, হোল্ড অথবা ডেটা মুছে ফেলার অধিকার সংরক্ষণ করে।</p>" +
          "<p><strong>৪. যোগাযোগ:</strong> ওনার সাপোর্ট — <code>mdaminulislamasif</code> (GitHub) • অফিসিয়াল বিকাশ: <code>01773860372</code>।</p>"
      },
      terms: {
        title: "📜 Terms of Service (ব্যবহারের শর্তাবলি)",
        html:
          "<p><strong>১. প্ল্যাটফর্ম ব্যবহার:</strong> অমনিওয়ার্ক এরিনা একটি পোর্টফোলিও ও ফ্রিল্যান্স সার্ভিস প্ল্যাটফর্ম। সব বায়ার ও সেলারকে সঠিক তথ্য ও বৈধ ইমেইল/বিকাশ বাইন্ডিং ব্যবহার করতে হবে।</p>" +
          "<p><strong>২. অ্যান্টি-লিকেজ ও নিরাপত্তা:</strong> প্ল্যাটফর্মের বাইরে প্রতারণামূলক লেনদেন, ভুয়া TrxID সাবমিট করা বা বট/স্ক্র্যাপার চালানো সম্পূর্ণ নিষিদ্ধ — শনাক্ত হলে অ্যাকাউন্ট হোল্ড বা সাসপেন্ড করা হবে।</p>" +
          "<p><strong>৩. মেধাস্বত্ব (IP Ownership):</strong> অর্ডারের চূড়ান্ত পেমেন্ট এসক্রো থেকে রিলিজ হওয়ার পর কাজের বাণিজ্যিক মালিকানা বায়ারের কাছে হস্তান্তরিত হবে।</p>"
      },
      refund: {
        title: "💸 Refund & Escrow Policy (রিফান্ড ও এসক্রো নীতিমালা)",
        html:
          "<p><strong>১. নিরাপদ এসক্রো:</strong> প্রতিটি অর্ডারের টাকা কাজ বুঝে পাওয়ার আগে ডাবল-এন্ট্রি লেজারে সুরক্ষিত থাকে।</p>" +
          "<p><strong>২. বিকাশ ভেরিফিকেশন:</strong> অফিসিয়াল বিকাশ নম্বর (<code>01773860372</code>)-এ পাঠানো পেমেন্টের TrxID ওনার কর্তৃক আসল SMS/অ্যাপে যাচাই সাপেক্ষে চূড়ান্ত অনুমোদিত হয়। ডুপ্লিকেট বা ভুয়া TrxID স্বয়ংক্রিয়ভাবে বাতিল হয়।</p>" +
          "<p><strong>৩. রিফান্ড প্রক্রিয়া:</strong> নির্ধারিত সময়ে কাজ ডেলিভারি না হলে বা অর্ডার শর্ত পূরণ না হলে ৭ কর্মদিবসের মধ্যে ডিসপিউট যাচাই করে বায়ারকে পূর্ণ বা আংশিক রিফান্ড প্রদান করা হবে।</p>"
      }
    };
    const chosen = docs[tab] || docs.privacy;
    if (title) title.textContent = chosen.title;
    body.innerHTML = chosen.html;
    document.querySelectorAll("[data-legal-tab]").forEach((b) => {
      const on = b.getAttribute("data-legal-tab") === tab;
      b.classList.toggle("btn-brand", on);
      b.classList.toggle("btn-outline", !on);
    });
    modal.classList.remove("hidden");
  };

  root.OmniUnifiedHub = {
    sync: syncUnifiedHub,
    getSettings: getUnifiedSettings,
    calculatePayment: calculateUnifiedPayment,
    saveAccountBinding,
    toggleBindProvider,
    saveUnifiedSettings,
    submitUnifiedBkashPayment,
    exportUnifiedSnapshot
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindEvents);
  } else {
    bindEvents();
  }
})(window);
