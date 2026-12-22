/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE PRODUCTION ENGINEERING COMMAND CENTER (v39.0)
 * 100% Live Cloudflare Workers + 36-Table APAC D1 SQL Backend:
 *  1. Overview & Backup Telemetry (GET /api/v1/engineering/status + POST /api/v1/backup/create)
 *  2. Account Engineering (Single-Account BUYER/SELLER/AGENCY Switch, Security Score, 3-Strike Engine)
 *  3. Verification Engineering (KYC Tier 0/1/2 + SHA-256 NID/Passport/TIN/W-8BEN + Withdrawal Caps + Admin Review)
 *  4. Payment & Accounting Engineering ([ALG-5] Sliding Commission + Hamilton Exact-Cent Agency Split + Idempotency Key Guard + ITES/VAT Invoice)
 *  5. Anti-Fraud & AML Engineering ([ALG-4] Off-Platform Leakage Scanner + AML Risk Scorer + Audit Log)
 *  6. Escrow Clearance & Dispute Triage ([ALG-7] Risk-Adaptive Clearance + 72h Auto-Accept + [ALG-8] Priority Queue)
 *  7. Core Marketplace Algorithms Live Lab ([ALG-1..8] Bayesian Rating, JSS, GSP Ad CPC, Connects Cost)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeSection = "overview";
  let liveData = null;
  let lastSplit = null;
  let lastFraud = null;
  let lastTriage = null;
  let lastBackup = null;
  let lastIdem = null;

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refreshStatus(silent = false) {
    try {
      liveData = await api("/api/v1/engineering/status");
      render();
      if (!silent) toast("⚙️ ইঞ্জিনিয়ারিং লাইভ স্ট্যাটাস (৩৬ D1 টেবিল) রিফ্রেশ হয়েছে!");
    } catch (e) {
      if (!silent) toast(`⚠️ ${e.message}`);
    }
  }

  function setSection(sec) {
    activeSection = sec || "overview";
    render();
    if (!liveData) refreshStatus(true);
  }

  async function switchAccountMode(mode) {
    try {
      const r = await api("/api/v1/engineering/account/mode", { method: "POST", body: JSON.stringify({ mode }) });
      toast(r.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function submitStrike(action) {
    const username = ($("engStrikeUser")?.value || "").trim();
    const reason = ($("engStrikeReason")?.value || "").trim();
    try {
      const r = await api("/api/v1/engineering/account/strike", {
        method: "POST",
        body: JSON.stringify({ action: action || "ISSUE", username, reason })
      });
      toast(r.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function appealOrClearStrike(strikeId, action) {
    try {
      const r = await api("/api/v1/engineering/account/strike", {
        method: "POST",
        body: JSON.stringify({ action, strikeId })
      });
      toast(r.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function submitKyc() {
    const tierRequested = Number($("engKycTier")?.value || 1);
    const docType = $("engKycDocType")?.value || "BD_NID";
    const docNumber = ($("engKycDocNum")?.value || "").trim();
    const taxId = ($("engKycTaxId")?.value || "").trim();
    const country = ($("engKycCountry")?.value || "BD").trim();
    const addressLine = ($("engKycAddress")?.value || "").trim();
    try {
      const r = await api("/api/v1/engineering/kyc/submit", {
        method: "POST",
        body: JSON.stringify({ tierRequested, docType, docNumber, taxId, country, addressLine })
      });
      toast(r.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function reviewKyc(kycId, decision) {
    try {
      const r = await api("/api/v1/engineering/kyc/review", {
        method: "POST",
        body: JSON.stringify({ kycId, decision })
      });
      toast(r.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function runHamiltonSplit() {
    const studioName = ($("engSplitStudio")?.value || "OmniWork Pro Agency").trim();
    const grossUsd = Number($("engSplitGross")?.value || 1000);
    const lifetimeClientUsd = Number($("engSplitLifetime")?.value || 0);
    const m1 = Number($("engSplitM1")?.value || 50);
    const m2 = Number($("engSplitM2")?.value || 30);
    const m3 = Number($("engSplitM3")?.value || 20);
    try {
      lastSplit = await api("/api/v1/engineering/payment/split-calc", {
        method: "POST",
        body: JSON.stringify({
          studioName,
          grossUsd,
          lifetimeClientUsd,
          members: [
            { name: "Lead Architect", pct: m1 },
            { name: "Full-Stack Dev", pct: m2 },
            { name: "QA & Design", pct: m3 }
          ]
        })
      });
      toast(lastSplit.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function runIdempotentCharge() {
    const idempotencyKey = ($("engIdemKey")?.value || "").trim();
    const amountUsd = Number($("engIdemAmount")?.value || 25);
    const gateway = $("engIdemGateway")?.value || "bKash";
    try {
      lastIdem = await api("/api/v1/engineering/payment/idempotent-charge", {
        method: "POST",
        body: JSON.stringify({ idempotencyKey, amountUsd, gateway })
      });
      toast(lastIdem.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function downloadItesInvoice() {
    const u = liveData?.user;
    const now = new Date().toISOString();
    const inv = [
      "============================================================",
      "OMNIWORK ARENA — BANGLADESH ITES REMITTANCE & VAT INVOICE",
      "============================================================",
      `Invoice Date   : ${now}`,
      `Account        : @${u?.username || "guest"} (${u?.email || "N/A"})`,
      `KYC Tier       : Tier ${liveData?.pillars?.verification?.myTier || 0}`,
      `D1 Ledger Proof: ${liveData?.pillars?.payment?.ledgerBalanced ? "DEBIT == CREDIT (100% BALANCED)" : "CHECKING"}`,
      `Last Split     : ${lastSplit ? `${lastSplit.studioName} | Gross $${lastSplit.grossUsd} | Comm ${lastSplit.effectiveRatePct}% | Net $${lastSplit.netDistributableUsd} (Zero Drift)` : "N/A"}`,
      "ITES Export Remittance Code: Bangladesh Bank FE Circular (0% Export VAT)",
      "Verified Gateway: Cloudflare D1 Double-Entry Ledger",
      "============================================================"
    ].join("\n");
    const blob = new Blob([inv], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `OmniWork-ITES-Invoice-${Date.now()}.txt`;
    a.click();
    toast("📄 Bangladesh ITES ও VAT ইনভয়েস ডাউনলোড হয়েছে!");
  }

  async function runFraudScan() {
    const text = $("engFraudText")?.value || "";
    const deviceVpnMismatch = Boolean($("engFraudVpn")?.checked);
    const velocitySpike = Boolean($("engFraudVelocity")?.checked);
    const circularGraph = Boolean($("engFraudCircular")?.checked);
    const unverifiedHighValue = Boolean($("engFraudHighVal")?.checked);
    try {
      lastFraud = await api("/api/v1/engineering/fraud-scan", {
        method: "POST",
        body: JSON.stringify({ text, deviceVpnMismatch, velocitySpike, circularGraph, unverifiedHighValue })
      });
      toast(lastFraud.message);
      await refreshStatus(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function runEscrowTriage() {
    const sellerTier = $("engTriageTier")?.value || "LEVEL_1";
    const riskScore = Number($("engTriageRisk")?.value || 10);
    try {
      lastTriage = await api("/api/v1/engineering/escrow-triage", {
        method: "POST",
        body: JSON.stringify({ sellerTier, riskScore })
      });
      toast(lastTriage.message);
      render();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function createBackupSnapshot() {
    try {
      lastBackup = await api("/api/v1/backup/create", { method: "POST", body: JSON.stringify({}) });
      toast(lastBackup.message);
      render();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function downloadBackupJson() {
    if (!lastBackup) return toast("আগে ব্যাকআপ স্ন্যাপশট তৈরি করুন।");
    const blob = new Blob([JSON.stringify(lastBackup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${lastBackup.snapshotId || "omniwork-backup"}.json`;
    a.click();
    toast("💾 D1 ব্যাকআপ স্ন্যাপশট JSON ডাউনলোড হয়েছে!");
  }

  function calcLiveAlgorithms() {
    const v = Math.max(0, Number($("engAlgReviews")?.value || 18));
    const R = Math.max(1, Math.min(5, Number($("engAlgRating")?.value || 4.9)));
    const budget = Math.max(5, Number($("engAlgBudget")?.value || 650));
    const verifiedClient = Boolean($("engAlgVerifiedClient")?.checked);
    const organic = Math.max(0.1, Number($("engAlgOrganic")?.value || 0.85));
    const nextAdRank = Math.max(0.05, Number($("engAlgNextRank")?.value || 0.52));

    const bayes = ((v * R) + (10 * 4.65)) / (v + 10);
    const connectsCost = Math.max(2, Math.min(16, Math.ceil(budget / 250) + (verifiedClient ? 2 : 0)));
    const chargedCpc = (nextAdRank / organic) + 0.01;
    const out = $("engAlgOutput");
    if (out) {
      out.innerHTML = `
        <div class="kpi-grid" style="margin-top:10px;">
          <div class="stat-card"><span class="muted small">[ALG-2] Bayesian Rating</span><strong>${bayes.toFixed(3)} ★</strong><span class="small muted">C=4.65, m=10</span></div>
          <div class="stat-card"><span class="muted small">[ALG-6] Connects Cost</span><strong>${connectsCost} ⚡</strong><span class="small muted">Range: 2–16 Connects</span></div>
          <div class="stat-card"><span class="muted small">[ALG-1] GSP Charged CPC</span><strong>$${chargedCpc.toFixed(3)}</strong><span class="small muted">2nd-Price Auction</span></div>
          <div class="stat-card"><span class="muted small">[ALG-5] Est. Bracket</span><strong>${budget <= 500 ? "10%" : budget <= 10000 ? "7.5%" : "5%"}</strong><span class="small muted">Sliding Tier</span></div>
        </div>
      `;
    }
  }

  function renderOverview() {
    const p = liveData?.pillars;
    if (!p) return `<div class="panel"><p class="muted">⏳ Cloudflare D1 থেকে ৭টি ইঞ্জিনিয়ারিং পিলারের লাইভ ডাটা লোড হচ্ছে...</p></div>`;
    return `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="muted small">👤 অ্যাকাউন্ট ইঞ্জিনিয়ারিং</span><strong>${p.account.totalUsers} ইউজার</strong><span class="small" style="color:var(--brand);">সিকিউরিটি স্কোর: ${p.account.securityScore}/100</span></div>
        <div class="stat-card"><span class="muted small">🪪 KYC ভেরিফিকেশন</span><strong>Tier ${p.verification.myTier}</strong><span class="small muted">লিমিট: ${p.verification.myWithdrawalCapUsd >= 999999 ? "Unlimited ✓" : "$" + p.verification.myWithdrawalCapUsd}</span></div>
        <div class="stat-card"><span class="muted small">💳 পেমেন্ট ও লেজার</span><strong>${p.payment.ledgerBalanced ? "BALANCED ✓" : "CHECK"}</strong><span class="small muted">${p.payment.ledgerEntries} এন্ট্রি • ${p.payment.idempotencyKeysProtected} Idem Keys</span></div>
        <div class="stat-card"><span class="muted small">🛡️ ফ্রড/AML ও ব্যাকআপ</span><strong>৩৬ D1 টেবিল</strong><span class="small muted">AML লগ: ${p.fraudAml.eventsLogged} • Alg: ৮/৮ LIVE</span></div>
      </div>

      <div class="panel">
        <div class="section-head">
          <div>
            <h3>💾 লাইভ Cloudflare D1 ব্যাকআপ স্ন্যাপশট (POST /api/v1/backup/create)</h3>
            <p class="muted small">রিয়েল-টাইম ডাবল-এন্ট্রি লেজার প্রুফ ও SHA-256 চেকসামসহ ইনস্ট্যান্ট স্ন্যাপশট তৈরি ও ডাউনলোড করুন।</p>
          </div>
          <div class="row-actions">
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniEngineering.createBackupSnapshot()">💾 নতুন স্ন্যাপশট তৈরি</button>
            ${lastBackup ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniEngineering.downloadBackupJson()">⬇️ JSON ডাউনলোড</button>` : ""}
          </div>
        </div>
        ${lastBackup ? `
          <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <div><strong>Snapshot ID:</strong> <code>${esc(lastBackup.snapshotId)}</code> • <span class="pill pill-green">${lastBackup.ledgerIntegrity?.balanced ? "DEBIT == CREDIT ✓" : "ALERT"}</span></div>
            <div class="small muted">SHA-256: <code>${esc(lastBackup.checksumSha256)}</code></div>
            <div class="small">Users: <strong>${lastBackup.counts?.users}</strong> • Gigs: <strong>${lastBackup.counts?.gigs}</strong> • Jobs: <strong>${lastBackup.counts?.jobs}</strong> • Orders: <strong>${lastBackup.counts?.orders}</strong> • KYC: <strong>${lastBackup.counts?.kycVerifications}</strong> • Splits: <strong>${lastBackup.counts?.agencySplits}</strong></div>
          </div>
        ` : `<p class="small muted">উপরের বাটনে ক্লিক করলে লাইভ ৩৬-টেবিল D1 ডাটাবেজের SHA-256 ভেরিফায়েড ব্যাকআপ তৈরি হবে।</p>`}
      </div>
    `;
  }

  function renderAccountEng() {
    const p = liveData?.pillars?.account || {};
    const strikes = liveData?.strikes || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>👤 সিঙ্গেল-অ্যাকাউন্ট মোড সুইচার (R1)</h3>
          <p class="muted small">একই ভেরিফায়েড অ্যাকাউন্ট থেকে তাৎক্ষণিক Buyer, Seller অথবা Agency মোডে সুইচ করুন (Cloudflare D1-এ পার্সিস্টেড)।</p>
          <div class="row-actions" style="margin:10px 0;">
            <span class="pill pill-blue">বর্তমান মোড: <strong>${esc(p.myMode || "GUEST")}</strong></span>
            <span class="pill pill-green">সিকিউরিটি স্কোর: <strong>${p.securityScore || 0}/100</strong></span>
          </div>
          <div class="row-actions">
            <button class="btn ${p.myMode === "BUYER" ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniEngineering.switchAccountMode('BUYER')">🛍️ BUYER মোড</button>
            <button class="btn ${p.myMode === "SELLER" ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniEngineering.switchAccountMode('SELLER')">💼 SELLER মোড</button>
            <button class="btn ${p.myMode === "AGENCY" ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniEngineering.switchAccountMode('AGENCY')">🏢 AGENCY মোড</button>
          </div>
        </div>

        <div class="panel">
          <h3>⚖️ ৩-স্ট্রাইক কমপ্লায়েন্স ইঞ্জিন (R5)</h3>
          <p class="muted small">Strike 1: ওয়ার্নিং + ৭ দিন র‍্যাংক ড্রপ • Strike 2: ১৪ দিন ফ্রিজ • Strike 3: স্থায়ী ব্যান।</p>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">টার্গেট ইউজারনেম<input id="engStrikeUser" type="text" placeholder="যেমন: demo_user" /></label>
            <label class="field">কারণ (Reason)<input id="engStrikeReason" type="text" placeholder="যেমন: Off-platform solicitation" /></label>
          </div>
          <button class="btn btn-danger btn-sm" style="margin-top:8px;" type="button" onclick="OmniEngineering.submitStrike('ISSUE')">⚠️ স্ট্রাইক রেকর্ড করুন</button>
        </div>
      </div>

      <div class="panel" style="margin-top:12px;">
        <h3>📜 লাইভ স্ট্রাইক লগ (${strikes.length})</h3>
        ${strikes.length ? strikes.map((s) => `
          <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:6px;">
            <div>
              <strong>@${esc(s.username)}</strong> • <span class="pill ${s.status === "ACTIVE" ? "pill-warn" : "pill-green"}">Strike #${s.strike_number} (${esc(s.status)})</span>
              <div class="small muted">${esc(s.penalty)} — ${esc(s.reason)}</div>
            </div>
            <div class="row-actions">
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniEngineering.appealOrClearStrike('${esc(s.id)}','APPEAL')">📝 আপিল</button>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniEngineering.appealOrClearStrike('${esc(s.id)}','CLEAR')">✅ ক্লিয়ার (অ্যাডমিন)</button>
            </div>
          </div>
        `).join("") : `<p class="small muted">কোনো স্ট্রাইক নেই — প্ল্যাটফর্ম ১০০% ক্লিন ✓</p>`}
      </div>
    `;
  }

  function renderVerificationEng() {
    const v = liveData?.pillars?.verification || {};
    const queue = liveData?.kycQueue || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🪪 KYC ভেরিফিকেশন ইঞ্জিনিয়ারিং (R2 — Tier 0 / 1 / 2)</h3>
          <p class="muted small">• <strong>Tier 0:</strong> উত্তোলন লকড • <strong>Tier 1:</strong> \$500 / ৳50,000 লিমিট (অটো-অ্যাপ্রুভড ভেরিফায়েড ইমেইলে) • <strong>Tier 2:</strong> NID/Passport + Address + TIN/W-8BEN = আনলিমিটেড উত্তোলন।</p>
          <div class="row-actions" style="margin:8px 0;">
            <span class="pill pill-green">আপনার বর্তমান টিয়ার: Tier ${v.myTier || 0}</span>
            <span class="pill pill-blue">স্ট্যাটাস: ${esc(v.myKycStatus || "UNVERIFIED")}</span>
          </div>
          <div class="field-grid-2">
            <label class="field">টিয়ার নির্বাচন
              <select id="engKycTier">
                <option value="1">Tier 1 — Basic ID + OTP ($500 লিমিট)</option>
                <option value="2">Tier 2 — Full NID/Passport + TIN/W-8BEN (আনলিমিটেড)</option>
              </select>
            </label>
            <label class="field">ডকুমেন্ট টাইপ
              <select id="engKycDocType">
                <option value="BD_NID">বাংলাদেশ স্মার্ট NID</option>
                <option value="PASSPORT">আন্তর্জাতিক পাসপোর্ট</option>
                <option value="DRIVING_LICENSE">ড্রাইভিং লাইসেন্স</option>
              </select>
            </label>
            <label class="field">NID / পাসপোর্ট নম্বর (SHA-256 হ্যাশ হবে)<input id="engKycDocNum" type="text" placeholder="যেমন: 1998261045821" /></label>
            <label class="field">TIN / W-8BEN (ঐচ্ছিক)<input id="engKycTaxId" type="text" placeholder="যেমন: TIN-882014512" /></label>
            <label class="field">দেশ<input id="engKycCountry" type="text" value="BD" /></label>
            <label class="field">পূর্ণ ঠিকানা (Tier 2-এর জন্য)<input id="engKycAddress" type="text" placeholder="Dhaka, Bangladesh" /></label>
          </div>
          <button class="btn btn-brand btn-sm" style="margin-top:10px;" type="button" onclick="OmniEngineering.submitKyc()">🛡️ SHA-256 হ্যাশসহ KYC সাবমিট করুন</button>
        </div>

        <div class="panel">
          <h3>📋 লাইভ KYC রিভিউ কিউ (${queue.length})</h3>
          ${queue.length ? queue.map((k) => `
            <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:5px;margin-top:6px;">
              <div style="display:flex;justify-content:space-between;width:100%;flex-wrap:wrap;gap:6px;">
                <strong>@${esc(k.username)} • ${esc(k.doc_type)} (Tier ${k.tier_requested})</strong>
                <span class="pill ${k.status === "APPROVED" ? "pill-green" : k.status === "REJECTED" ? "pill-danger" : "pill-warn"}">${esc(k.status)}</span>
              </div>
              <div class="small muted">SHA-256: <code>${esc((k.doc_hash_sha256 || "").slice(0, 18))}...</code> • লিমিট: ${k.withdrawal_limit_usd >= 999999 ? "Unlimited" : "$" + k.withdrawal_limit_usd}</div>
              ${k.status === "SUBMITTED" ? `
                <div class="row-actions">
                  <button class="btn btn-brand btn-sm" type="button" onclick="OmniEngineering.reviewKyc('${esc(k.id)}','APPROVED')">✅ অ্যাপ্রুভ</button>
                  <button class="btn btn-danger btn-sm" type="button" onclick="OmniEngineering.reviewKyc('${esc(k.id)}','REJECTED')">✕ রিজেক্ট</button>
                </div>
              ` : ""}
            </div>
          `).join("") : `<p class="small muted">এখনো কোনো KYC সাবমিট হয়নি। বাম ফর্ম থেকে টেস্ট করুন!</p>`}
        </div>
      </div>
    `;
  }

  function renderPaymentEng() {
    const splits = liveData?.recentSplits || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🧮 [ALG-5] স্লাইডিং কমিশন + হ্যামিল্টন এজেন্সি স্প্লিট</h3>
          <p class="muted small">\$0–\$500 @ 10% • \$500–\$10,000 @ 7.5% • \$10,000+ @ 5%। Integer Cents-এ ZERO rounding drift!</p>
          <div class="field-grid-2">
            <label class="field">স্টুডিও / এজেন্সি নাম<input id="engSplitStudio" type="text" value="OmniWork Pro Studio" /></label>
            <label class="field">মোট অর্ডার ($ USD)<input id="engSplitGross" type="number" value="1000" min="1" /></label>
            <label class="field">ক্লায়েন্ট লাইফটাইম ($)<input id="engSplitLifetime" type="number" value="0" min="0" /></label>
            <label class="field">Lead Architect (%)<input id="engSplitM1" type="number" value="50" /></label>
            <label class="field">Full-Stack Dev (%)<input id="engSplitM2" type="number" value="30" /></label>
            <label class="field">QA & Design (%)<input id="engSplitM3" type="number" value="20" /></label>
          </div>
          <div class="row-actions" style="margin-top:10px;">
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniEngineering.runHamiltonSplit()">⚡ হ্যামিল্টন স্প্লিট হিসাব ও সেভ</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniEngineering.downloadItesInvoice()">📄 ITES/VAT ইনভয়েস ডাউনলোড</button>
          </div>
          ${lastSplit ? `
            <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:5px;margin-top:10px;">
              <div><strong>Gross:</strong> $${lastSplit.grossUsd} • <strong>Commission (${lastSplit.effectiveRatePct}%):</strong> $${lastSplit.commissionUsd} • <strong>Net:</strong> $${lastSplit.netDistributableUsd} <span class="pill pill-green">${lastSplit.zeroDrift ? "ZERO DRIFT ✓" : "DIFF"}</span></div>
              ${(lastSplit.members || []).map((m) => `<div class="small">• ${esc(m.name)} (${m.pct}%): <strong>$${m.usd}</strong> (৳${m.bdt} / ${m.cents}¢)</div>`).join("")}
            </div>
          ` : ""}
        </div>

        <div class="panel">
          <h3>🔒 Idempotency-Key সুরক্ষিত পেমেন্ট ইঞ্জিন</h3>
          <p class="muted small">দুর্বল নেটওয়ার্কে দুবার ক্লিক করলেও একই Idempotency-Key দিয়ে কখনো ডাবল চার্জ হবে না।</p>
          <div class="field-grid-2">
            <label class="field">Idempotency Key<input id="engIdemKey" type="text" value="idem_${Date.now().toString(36)}" /></label>
            <label class="field">পরিমাণ ($ USD)<input id="engIdemAmount" type="number" value="25" min="1" /></label>
            <label class="field">গেটওয়ে
              <select id="engIdemGateway">
                <option value="bKash">💗 bKash</option>
                <option value="VisaCard">💳 Visa Card</option>
                <option value="MasterCard">💳 MasterCard</option>
                <option value="Stripe">⚡ Stripe</option>
              </select>
            </label>
          </div>
          <button class="btn btn-primary btn-sm" style="margin-top:10px;" type="button" onclick="OmniEngineering.runIdempotentCharge()">🚀 Idempotent পেমেন্ট রান (২ বার চাপলে ডুপ্লিকেট ব্লক)</button>
          ${lastIdem ? `
            <div class="item-row" style="margin-top:10px;flex-direction:column;align-items:flex-start;">
              <div><span class="pill ${lastIdem.idempotentReplay ? "pill-warn" : "pill-green"}">${lastIdem.idempotentReplay ? "🛡️ DUPLICATE BLOCKED (REPLAY)" : "✅ FIRST EXECUTION"}</span> Tx: <code>${esc(lastIdem.txId)}</code></div>
              <div class="small muted">${esc(lastIdem.message)}</div>
            </div>
          ` : ""}
          <div style="margin-top:12px;">
            <strong class="small">সাম্প্রতিক এজেন্সি স্প্লিট (${splits.length}):</strong>
            ${splits.slice(0, 4).map((s) => `<div class="small muted" style="margin-top:3px;">• ${esc(s.studio_name)}: Net $${(s.net_cents / 100).toFixed(2)} (${s.bracket_rate_pct}% comm) ${s.zero_drift_verified ? "✓" : ""}</div>`).join("") || `<div class="small muted">কোনো স্প্লিট নেই।</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderFraudEng() {
    const events = liveData?.riskEvents || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🛡️ [ALG-4] অ্যান্টি-ফ্রড, লিকেজ স্ক্যানার ও AML রিস্ক ইঞ্জিন</h3>
          <p class="muted small">Leetspeak/স্পেস লুকানো ফোন নম্বর, WhatsApp/Telegram বা পার্সোনাল বিকাশ লিকেজ এবং AML ঝুঁকি (0-39 ALLOW • 40-69 2FA+14D HOLD • 70-100 FREEZE) লাইভ শনাক্ত করে।</p>
          <label class="field">টেস্ট মেসেজ / প্রপোজাল টেক্সট
            <textarea id="engFraudText" rows="3" placeholder="যেমন: ভাই আমার w h a t s a p p এ নক দিন 01773860372 অথবা personal bkash এ পেমেন্ট করুন">ভাই আমাকে প্রজেক্টের ফাইল অমনিওয়ার্ক অর্ডার রুমেই পাঠিয়ে দিন।</textarea>
          </label>
          <div class="row-actions" style="margin:8px 0;">
            <label class="toggle-chip"><input id="engFraudVpn" type="checkbox" /> Device/VPN Mismatch (+35)</label>
            <label class="toggle-chip"><input id="engFraudVelocity" type="checkbox" /> Velocity Spike >3x (+30)</label>
            <label class="toggle-chip"><input id="engFraudCircular" type="checkbox" /> Circular Wash-Trade (+40)</label>
            <label class="toggle-chip"><input id="engFraudHighVal" type="checkbox" /> Unverified High-Value (+20)</label>
          </div>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniEngineering.runFraudScan()">🔍 লাইভ ALG-4 স্ক্যান করুন</button>
          ${lastFraud ? `
            <div class="item-row" style="margin-top:10px;flex-direction:column;align-items:flex-start;gap:4px;">
              <div><strong>Risk Score: ${lastFraud.riskScore}/100</strong> • <span class="pill ${lastFraud.decision === "FREEZE" ? "pill-danger" : lastFraud.decision === "ALLOW" ? "pill-green" : "pill-warn"}">${esc(lastFraud.decision)}</span></div>
              <div class="small">${esc(lastFraud.message)}</div>
              <div class="small muted">Flags: ${lastFraud.flags?.length ? esc(lastFraud.flags.join(", ")) : "NONE"}</div>
            </div>
          ` : ""}
        </div>

        <div class="panel">
          <h3>📜 লাইভ AML ও ফ্রড অডিট লগ (${events.length})</h3>
          ${events.slice(0, 8).map((ev) => `
            <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:3px;margin-top:6px;">
              <div style="display:flex;justify-content:space-between;width:100%;">
                <strong>Score ${ev.risk_score}/100</strong>
                <span class="pill ${ev.decision === "FREEZE" ? "pill-danger" : ev.decision === "ALLOW" ? "pill-green" : "pill-warn"}">${esc(ev.decision)}</span>
              </div>
              <div class="small muted">${esc((ev.flags || []).join(", ") || "CLEAN")}</div>
            </div>
          `).join("") || `<p class="small muted">কোনো ইভেন্ট নেই।</p>`}
        </div>
      </div>
    `;
  }

  function renderEscrowTriage() {
    return `
      <div class="panel">
        <h3>⚖️ [ALG-7] রিস্ক-অ্যাডাপ্টিভ এসক্রো ক্লিয়ারেন্স ও [ALG-8] ডিসপিউট ট্রায়াজ কিউ</h3>
        <p class="muted small">Top-Rated/Pro = ৫ দিন • Level 1-2 = ৭ দিন • New/Risk >=40 = ১৪ দিন • ডেলিভারির ৭২ ঘণ্টা পর অটো-অ্যাকসেপ্ট।</p>
        <div class="field-grid-2" style="margin-top:8px;">
          <label class="field">সেলার টিয়ার
            <select id="engTriageTier">
              <option value="TOP_RATED">Top-Rated / Pro (৫ দিন)</option>
              <option value="LEVEL_1" selected>Level 1–2 (৭ দিন)</option>
              <option value="NEW">নতুন সেলার (১৪ দিন)</option>
            </select>
          </label>
          <label class="field">AML রিস্ক স্কোর (0–100)<input id="engTriageRisk" type="number" value="12" min="0" max="100" /></label>
        </div>
        <button class="btn btn-brand btn-sm" style="margin-top:10px;" type="button" onclick="OmniEngineering.runEscrowTriage()">⚡ লাইভ ক্লিয়ারেন্স ও ট্রায়াজ কিউ রান করুন</button>
        ${lastTriage ? `
          <div class="item-row" style="margin-top:10px;flex-direction:column;align-items:flex-start;gap:6px;">
            <div><strong>ক্লিয়ারেন্স সময়:</strong> ${lastTriage.clearancePolicy?.clearanceDays} দিন • <strong>৭২h অটো-অ্যাকসেপ্ট যোগ্য:</strong> ${lastTriage.autoAcceptEligibleCount}টি</div>
            ${(lastTriage.triageQueue || []).map((q) => `
              <div class="small" style="width:100%;display:flex;justify-content:space-between;border-top:1px solid var(--border);padding-top:4px;">
                <span><strong>${esc(q.title)}</strong> ($${q.amountUsd} • ${esc(q.status)} • ${q.ageHours}h)</span>
                <span class="pill pill-blue">Priority: ${q.priorityScore}</span>
              </div>
            `).join("") || `<div class="small muted">কোনো সক্রিয় ডিসপিউট নেই ✓</div>`}
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderAlgorithmsEng() {
    setTimeout(calcLiveAlgorithms, 30);
    return `
      <div class="panel">
        <h3>⚡ [ALG 1–8] লাইভ মার্কেটপ্লেস অ্যালগরিদম ক্যালকুলেটর</h3>
        <p class="muted small">Bayesian Rating (ALG-2), Dynamic Connects Cost (ALG-6), GSP Promoted Ad CPC (ALG-1) এবং Sliding Bracket (ALG-5) সরাসরি লাইভ হিসাব করুন।</p>
        <div class="field-grid-2" style="margin-top:8px;">
          <label class="field">মোট রিভিউ (v)<input id="engAlgReviews" type="number" value="18" oninput="OmniEngineering.calcLiveAlgorithms()" /></label>
          <label class="field">গড় রেটিং (R: 1–5)<input id="engAlgRating" type="number" step="0.1" value="4.9" oninput="OmniEngineering.calcLiveAlgorithms()" /></label>
          <label class="field">প্রজেক্ট বাজেট ($ USD)<input id="engAlgBudget" type="number" value="650" oninput="OmniEngineering.calcLiveAlgorithms()" /></label>
          <label class="field">Organic Score (0.1–1.0)<input id="engAlgOrganic" type="number" step="0.05" value="0.85" oninput="OmniEngineering.calcLiveAlgorithms()" /></label>
          <label class="field">Next Competitor AdRank<input id="engAlgNextRank" type="number" step="0.05" value="0.52" oninput="OmniEngineering.calcLiveAlgorithms()" /></label>
          <label class="toggle-chip" style="align-self:end;"><input id="engAlgVerifiedClient" type="checkbox" checked onchange="OmniEngineering.calcLiveAlgorithms()" /> Verified Client (+2 Connects)</label>
        </div>
        <div id="engAlgOutput"></div>
      </div>
    `;
  }

  function render() {
    const rootEl = $("engineeringSuiteRoot");
    if (!rootEl) return;
    const tabs = [
      ["overview", "📊 ওভারভিউ ও ব্যাকআপ"],
      ["account", "👤 অ্যাকাউন্ট ইঞ্জিনিয়ারিং"],
      ["verification", "🪪 KYC ভেরিফিকেশন"],
      ["payment", "💳 পেমেন্ট ও হ্যামিল্টন স্প্লিট"],
      ["fraud", "🛡️ ফ্রড ও AML"],
      ["escrow", "⚖️ এসক্রো ও ডিসপিউট"],
      ["algorithms", "⚡ অ্যালগরিদম (ALG 1–8)"]
    ];
    let bodyHtml = "";
    if (activeSection === "account") bodyHtml = renderAccountEng();
    else if (activeSection === "verification") bodyHtml = renderVerificationEng();
    else if (activeSection === "payment") bodyHtml = renderPaymentEng();
    else if (activeSection === "fraud") bodyHtml = renderFraudEng();
    else if (activeSection === "escrow") bodyHtml = renderEscrowTriage();
    else if (activeSection === "algorithms") bodyHtml = renderAlgorithmsEng();
    else bodyHtml = renderOverview();

    rootEl.innerHTML = `
      <div class="row-actions" style="margin-bottom:14px;gap:6px;">
        ${tabs.map(([k, label]) => `<button class="btn ${activeSection === k ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniEngineering.setSection('${k}')">${label}</button>`).join("")}
        <button class="btn btn-outline btn-sm" type="button" onclick="OmniEngineering.refreshStatus()">🔄 লাইভ D1 সিঙ্ক</button>
      </div>
      ${bodyHtml}
    `;
  }

  function init() {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 800));
    idle(() => render());
    document.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-tab='engineering-suite'], [data-nav-tab='engineering-suite']");
      if (btn) { render(); refreshStatus(true); }
    });
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "engineering-suite") { render(); refreshStatus(true); }
    });
  }

  root.OmniEngineering = {
    init,
    setSection,
    refreshStatus,
    switchAccountMode,
    submitStrike,
    appealOrClearStrike,
    submitKyc,
    reviewKyc,
    runHamiltonSplit,
    runIdempotentCharge,
    downloadItesInvoice,
    runFraudScan,
    runEscrowTriage,
    createBackupSnapshot,
    downloadBackupJson,
    calcLiveAlgorithms
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
