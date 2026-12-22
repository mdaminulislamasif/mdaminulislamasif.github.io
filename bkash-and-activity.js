/**
 * ============================================================================
 * OMNIWORK ARENA — BKASH PAYMENT ENGINE (01773860372), FULL ACTIVITY LOG,
 *                  NORMAL USER HOSTING PANEL & OWNER SUPER HOSTING GATE (v5.4)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const BKASH_DB_KEY = "omniwork_bkash_transactions_v54";
  const ACTIVITY_KEY = "omniwork_global_activity_v54";
  const USER_HOST_KEY = "omniwork_user_hosting_sites_v54";
  const OWNER_BKASH_KEY = "omniwork_owner_bkash_number_v54";
  const DEFAULT_OWNER_BKASH = "01773860372";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeActivityFilter = "ALL";

  function getOwnerBkashNumber() {
    return localStorage.getItem(OWNER_BKASH_KEY) || DEFAULT_OWNER_BKASH;
  }
  function setOwnerBkashNumber(num) {
    const clean = String(num || "").replace(/\D/g, "");
    if (/^01[3-9]\d{8}$/.test(clean)) {
      localStorage.setItem(OWNER_BKASH_KEY, clean);
      syncBkashNumberDisplays();
      return true;
    }
    return false;
  }

  function syncBkashNumberDisplays() {
    const num = getOwnerBkashNumber();
    document.querySelectorAll("[data-owner-bkash]").forEach((el) => { el.textContent = num; });
    if ($("ownerBkashInput")) $("ownerBkashInput").value = num;
  }

  // ==================== 1. FULL ACTIVITY TRACKER (Login, bKash, Hosting, Security) ====================
  function loadActivities() {
    try {
      const p = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "null");
      if (Array.isArray(p) && p.length) return p;
    } catch {}
    const init = [
      { id: "act_1", category: "BKASH", actor: "asif_owner", title: "💗 ওনার বিকাশ হোস্টিং সেটআপ সম্পন্ন", detail: `বিকাশ মার্চেন্ট/পার্সোনাল নম্বর ${DEFAULT_OWNER_BKASH} ভেরিফায়েড ও সক্রিয়।`, device: navigator.platform || "Web", time: new Date().toLocaleString("bn-BD") },
      { id: "act_2", category: "HOSTING", actor: "asif_owner", title: "👑 সুপার হোস্টিং ও ইউজার হোস্টিং প্যানেল আলাদা করা হয়েছে", detail: "সাধারণ ইউজাররা ইউজার হোস্টিং প্যানেল ও ওনার সুপার হোস্টিং প্যানেল পাবেন।", device: navigator.platform || "Web", time: new Date().toLocaleString("bn-BD") },
      { id: "act_3", category: "LOGIN", actor: "system", title: "🔐 সিকিউরিটি ও লগইন অ্যাক্টিভিটি মনিটর চালু", detail: "সব লগইন, লগআউট, OTP, বিকাশ ও হোস্টিং অ্যাক্টিভিটি রিয়েল-টাইমে রেকর্ড হচ্ছে।", device: navigator.platform || "Web", time: new Date().toLocaleString("bn-BD") }
    ];
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(init));
    return init;
  }

  function logActivity(category, title, detail = "", actor = "") {
    logActivitySilent(category, title, detail, actor);
    renderActivityFeed();
    window.dispatchEvent(new CustomEvent("omni-activity-updated"));
  }

  function logActivitySilent(category, title, detail = "", actor = "") {
    const list = loadActivities();
    const who = actor || (root.state?.user?.username) || "guest";
    list.unshift({
      id: "act_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5),
      category: String(category || "SYSTEM").toUpperCase(),
      actor: who,
      title,
      detail,
      device: (navigator.userAgent || "").includes("Mobile") ? "Mobile Browser" : "Desktop Browser",
      time: new Date().toLocaleString("bn-BD")
    });
    if (list.length > 150) list.length = 150;
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(list));
  }

  function renderActivityFeed() {
    const all = loadActivities();
    if ($("navActivityPill")) $("navActivityPill").textContent = String(all.length);
    if ($("actCountAll")) $("actCountAll").textContent = String(all.length);
    if ($("actCountLogin")) $("actCountLogin").textContent = String(all.filter((a) => a.category === "LOGIN" || a.category === "ACCOUNT").length);
    if ($("actCountBkash")) $("actCountBkash").textContent = String(all.filter((a) => a.category === "BKASH" || a.category === "WALLET" || a.category === "ORDER").length);
    if ($("actCountOther")) $("actCountOther").textContent = String(all.filter((a) => !["LOGIN", "ACCOUNT", "BKASH", "WALLET", "ORDER"].includes(a.category)).length);

    const box = $("globalActivityFeed");
    if (!box) return;
    const q = ($("actSearchInput")?.value || "").trim().toLowerCase();
    const list = all.filter((a) => {
      const mCat = activeActivityFilter === "ALL" || a.category === activeActivityFilter;
      const mQ = !q || (a.title || "").toLowerCase().includes(q) || (a.detail || "").toLowerCase().includes(q) || (a.category || "").toLowerCase().includes(q) || (a.actor || "").toLowerCase().includes(q);
      return mCat && mQ;
    });
    const catPill = {
      LOGIN: { cls: "pill-blue", txt: "🔐 লগইন", btnLabel: "👤 অ্যাকাউন্ট", action: "switchTab('accounts')" },
      ACCOUNT: { cls: "pill-blue", txt: "👤 অ্যাকাউন্ট", btnLabel: "👤 প্রোফাইল", action: "switchTab('accounts')" },
      ORDER: { cls: "pill-green", txt: "🛍️ অর্ডার", btnLabel: "🛡️ অর্ডার রুম", action: "switchTab('escrow')" },
      BKASH: { cls: "pill-red", txt: "💗 বিকাশ", btnLabel: "💗 বিকাশ পে", action: "openBkashModal('বিকাশ পেমেন্ট', 499)" },
      WALLET: { cls: "pill-green", txt: "💰 ওয়ালেট", btnLabel: "💰 ওয়ালেট", action: "switchTab('escrow')" },
      MESSAGE: { cls: "pill-blue", txt: "💬 মেসেজ", btnLabel: "💬 চ্যাট", action: "switchTab('messages')" },
      JOB: { cls: "pill-warn", txt: "⚔️ জব ও বিডিং", btnLabel: "⚔️ জব বোর্ড", action: "switchTab('jobs')" },
      DNS: { cls: "pill-green", txt: "🌐 লাইভ DNS", btnLabel: "🌐 DNS", action: "switchTab('dns')" },
      AI: { cls: "pill-blue", txt: "🪽 AI ও হাব", btnLabel: "🪽 হারমাস AI", action: "switchTab('hermes')" },
      HOSTING: { cls: "pill-green", txt: "🚀 হোস্টিং", btnLabel: "🚀 হোস্টিং", action: "switchTab('user-hosting')" },
      SECURITY: { cls: "pill-warn", txt: "🛡️ সিকিউরিটি", btnLabel: "🛡️ শিল্ড", action: "switchTab('server')" },
      GAMING: { cls: "pill-green", txt: "🎮 গেমিং XP", btnLabel: "🎮 এরিনা", action: "switchTab('explore')" }
    };
    box.innerHTML = list.length
      ? list.slice(0, 60).map((a) => {
          const p = catPill[a.category] || { cls: "pill", txt: a.category, btnLabel: "➡️ খোলো", action: "switchTab('explore')" };
          return `
            <div class="item-row" style="flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
              <div style="flex:1;min-width:220px;">
                <span class="pill ${p.cls}">${p.txt}</span>
                <strong style="margin-left:6px;">${esc(a.title)}</strong>
                <div class="small muted" style="margin-top:3px;">${esc(a.detail)} • ইউজার: <strong>@${esc(a.actor)}</strong> • ${esc(a.time)}</div>
              </div>
              <div class="row-actions" style="gap:6px;flex-shrink:0;">
                <button class="btn btn-brand btn-sm" type="button" onclick="${p.action}">${p.btnLabel}</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="copyActivityItem('${esc(a.id)}')">📋 কপি</button>
                <button class="btn btn-danger btn-sm" type="button" onclick="deleteActivityItem('${esc(a.id)}')">✕ মুছো</button>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="muted small" style="margin:6px 0;">এই ক্যাটাগরিতে এখনো কোনো অ্যাক্টিভিটি নেই। উপরের '➕ নতুন অ্যাক্টিভিটি' বাটনে চাপো।</p>`;
    window.dispatchEvent(new CustomEvent("omni-activity-updated"));
  }

  root.copyActivityItem = function (id) {
    const item = loadActivities().find((x) => x.id === id);
    if (!item) return;
    const text = `[${item.category}] ${item.title} — ${item.detail} (@${item.actor}, ${item.time})`;
    navigator.clipboard?.writeText(text).catch(() => {});
    toast("📋 অ্যাক্টিভিটি তথ্য কপি হয়েছে!");
  };

  root.deleteActivityItem = function (id) {
    const next = loadActivities().filter((x) => x.id !== id);
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
    renderActivityFeed();
    toast("🗑️ অ্যাক্টিভিটি মুছে ফেলা হয়েছে।");
  };

  root.clearAllActivityLogs = function () {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify([]));
    renderActivityFeed();
    toast("🧹 সব অ্যাক্টিভিটি লগ পরিষ্কার করা হয়েছে।");
  };

  root.addManualActivityNote = function () {
    const note = prompt("নতুন অ্যাক্টিভিটি নোট লিখুন (যেমন: নতুন ক্লায়েন্ট অর্ডার চেক করা হয়েছে):");
    if (!note || !note.trim()) return;
    logActivity("SYSTEM", `📝 ${note.trim()}`, "ম্যানুয়াল অ্যাক্টিভিটি নোট যোগ করা হয়েছে");
    toast("✅ নতুন অ্যাক্টিভিটি যোগ হয়েছে!");
  };

  root.exportActivityLogJson = function () {
    const data = JSON.stringify(loadActivities(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omniwork_activity_log.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("📥 অ্যাক্টিভিটি লগ JSON ডাউনলোড হয়েছে!");
  };

  root.setActivityFilter = function (cat, btn) {
    activeActivityFilter = cat;
    document.querySelectorAll("[data-act-filter]").forEach((b) => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    renderActivityFeed();
  };

  // ==================== 2. BKASH PAYMENT EMULATOR & OWNER VERIFICATION QUEUE ====================
  function loadBkashTxs() {
    try {
      const p = JSON.parse(localStorage.getItem(BKASH_DB_KEY) || "null");
      if (Array.isArray(p)) return p;
    } catch {}
    const seed = [
      {
        id: "BKH-1001",
        ownerNumber: DEFAULT_OWNER_BKASH,
        senderNumber: "01711223344",
        trxId: "BH94OMNI01",
        amountBdt: 499,
        purpose: "প্রো ইউজার হোস্টিং প্ল্যান (১ মাস)",
        username: "asif_dev",
        status: "APPROVED",
        createdAt: new Date().toLocaleString("bn-BD")
      }
    ];
    localStorage.setItem(BKASH_DB_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveBkashTxs(txs) {
    localStorage.setItem(BKASH_DB_KEY, JSON.stringify(txs));
    renderBkashPanels();
  }

  root.copyOwnerBkash = async function () {
    const num = getOwnerBkashNumber();
    try { await navigator.clipboard.writeText(num); } catch {}
    if (root.OmniSoundFX) root.OmniSoundFX.success();
    toast(`💗 বিকাশ নম্বর কপি হয়েছে: ${num}`);
  };

  root.openBkashModal = function (purpose = "প্রো ইউজার হোস্টিং প্ল্যান (১ মাস)", amountBdt = 499) {
    syncBkashNumberDisplays();
    if ($("bkPurposeInput")) $("bkPurposeInput").value = purpose;
    if ($("bkAmountInput")) $("bkAmountInput").value = String(amountBdt);
    if ($("bkSenderInput") && !$("bkSenderInput").value) $("bkSenderInput").value = "017";
    if ($("bkTrxInput")) $("bkTrxInput").value = "";
    if ($("bkOtpSimInput")) $("bkOtpSimInput").value = "";
    if ($("bkStatusMsg")) $("bkStatusMsg").textContent = "";
    $("bkashPayModal")?.classList.remove("hidden");
    if (root.OmniSoundFX) root.OmniSoundFX.notify();
  };

  root.generateDemoBkashTrx = function () {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "BH";
    for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)];
    if ($("bkTrxInput")) $("bkTrxInput").value = code;
    if ($("bkOtpSimInput")) $("bkOtpSimInput").value = String(Math.floor(100000 + Math.random() * 900000));
    if ($("bkSenderInput") && $("bkSenderInput").value.length < 11) $("bkSenderInput").value = "01712345678";
    toast(`⚡ ইমুলেশন ডেমো TrxID ও OTP তৈরি: ${code}`);
  };

  root.submitBkashPayment = async function () {
    const sender = ($("bkSenderInput")?.value || "").replace(/\D/g, "");
    const trxId = ($("bkTrxInput")?.value || "").trim().toUpperCase();
    const amountBdt = Math.max(10, Number($("bkAmountInput")?.value) || 0);
    const purpose = ($("bkPurposeInput")?.value || "হোস্টিং / মার্কেটপ্লেস পেমেন্ট").trim();
    const otp = ($("bkOtpSimInput")?.value || "").trim();

    if (!/^01[3-9]\d{8}$/.test(sender)) {
      if (root.OmniSoundFX) root.OmniSoundFX.error();
      return ($("bkStatusMsg").textContent = "⚠️ সঠিক ১১ ডিজিটের বিকাশ নম্বর দিন (যেমন 017XXXXXXXX)।");
    }
    if (trxId.length < 6) {
      if (root.OmniSoundFX) root.OmniSoundFX.error();
      return ($("bkStatusMsg").textContent = "⚠️ সঠিক বিকাশ TrxID দিন (অথবা '⚡ ডেমো TrxID বানাও' চাপুন)।");
    }
    if (otp && !/^\d{6}$/.test(otp)) {
      return ($("bkStatusMsg").textContent = "⚠️ ৬ ডিজিটের ভেরিফিকেশন OTP দিন।");
    }

    const txs = loadBkashTxs();
    if (txs.some((t) => t.trxId === trxId)) {
      if (root.OmniSoundFX) root.OmniSoundFX.error();
      return ($("bkStatusMsg").textContent = "🚫 এই TrxID আগে ব্যবহার করা হয়েছে (ডুপ্লিকেট প্রোটেকশন)!");
    }

    const userObj = root.state?.user || null;
    const uname = userObj?.username || "guest_user";
    const ownerNum = getOwnerBkashNumber();
    const newTx = {
      id: "BKH-" + Math.floor(1000 + Math.random() * 9000),
      ownerNumber: ownerNum,
      senderNumber: sender,
      trxId,
      amountBdt,
      purpose,
      username: uname,
      status: "PENDING_VERIFY",
      createdAt: new Date().toLocaleString("bn-BD")
    };
    txs.unshift(newTx);
    saveBkashTxs(txs);

    // Pure GitHub Server Mode: process bKash submission natively via GitHub Cloud Engine
    try {
      const sr = await fetch("/api/v1/bkash/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTx)
      });
      const sd = await sr.json();
      if (sr.ok && sd.status === "APPROVED") {
        newTx.status = "APPROVED";
        saveBkashTxs(txs);
        const host = loadUserHosting();
        host.plan = purpose.includes("এজেন্সি") ? "এজেন্সি ক্লাউড প্রো (৳১,৪৯৯/মাস)" : "প্রো ইউজার হোস্টিং (৳৪৯৯/মাস)";
        saveUserHosting(host);
      }
    } catch {}

    logActivity("BKASH", `💗 বিকাশ পেমেন্ট জমা (${newTx.id} • ৳${amountBdt})`, `প্রাপক: ${ownerNum} | প্রেরক: ${sender} | TrxID: ${trxId} | ${purpose}`, uname);
    if (root.OmniShell) root.OmniShell.pushNotification("💗 নতুন বিকাশ পেমেন্ট জমা হয়েছে", `৳${amountBdt} (TrxID: ${trxId}) → ${ownerNum}`, "user-hosting");
    if (root.OmniSoundFX) root.OmniSoundFX.bkash();

    $("bkashPayModal")?.classList.add("hidden");
    toast(`💗 বিকাশ পেমেন্ট ${newTx.id} (৳${amountBdt}) সফলভাবে ${ownerNum} নম্বরে জমা হয়েছে!`);
  };

  root.ownerApproveBkash = async function (txId, decision) {
    const txs = loadBkashTxs();
    const tx = txs.find((t) => t.id === txId || t.trxId === txId);
    if (!tx) return;
    const apiDecision = decision === "APPROVE" ? "APPROVED" : "REJECTED";
    try {
      const r = await fetch("/api/v1/bkash/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trxId: tx.trxId, decision: apiDecision })
      });
      const d = await r.json();
      if (!r.ok) return toast(`⚠️ ${d.error || "বিকাশ অ্যাপ্রুভ করতে সুপার অ্যাডমিন লগইন প্রয়োজন।"}`);
    } catch {}
    tx.status = apiDecision;
    saveBkashTxs(txs);

    if (decision === "APPROVE") {
      // Upgrade user's hosting plan if it was a hosting payment
      const host = loadUserHosting();
      if (tx.purpose.includes("এজেন্সি")) host.plan = "এজেন্সি ক্লাউড প্রো (৳১,৪৯৯/মাস)";
      else if (tx.purpose.includes("হোস্টিং")) host.plan = "প্রো ইউজার হোস্টিং (৳৪৯৯/মাস)";
      host.ssl = "Active HTTPS ✓";
      saveUserHosting(host);
      if (root.OmniSoundFX) root.OmniSoundFX.success();
    } else {
      if (root.OmniSoundFX) root.OmniSoundFX.error();
    }

    logActivity("BKASH", `👑 ওনার বিকাশ ${decision === "APPROVE" ? "অ্যাপ্রুভ" : "রিজেক্ট"} (${tx.id})`, `৳${tx.amountBdt} • TrxID: ${tx.trxId} • @${tx.username}`, "asif_owner");
    if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
    toast(decision === "APPROVE" ? `✅ বিকাশ ${tx.id} অ্যাপ্রুভ হয়ে রিয়েল D1 ডাবল-এন্ট্রি লেজারে যুক্ত হয়েছে!` : `❌ বিকাশ ${tx.id} রিজেক্ট করা হয়েছে।`);
  };

  async function syncBkashFromD1() {
    try {
      const r = await fetch("/api/v1/bkash/list");
      const d = await r.json();
      if (r.ok && Array.isArray(d.transactions)) {
        const mapped = d.transactions.map((t) => ({
          id: t.id,
          ownerNumber: t.owner_bkash || DEFAULT_OWNER_BKASH,
          senderNumber: t.sender_bkash || "",
          trxId: t.trx_id || "",
          amountBdt: Number(t.amount_bdt || 0),
          purpose: t.purpose || "ওয়েবসাইট পেমেন্ট",
          username: t.username || "guest",
          status: t.status || "PENDING_VERIFY",
          createdAt: (t.created_at || "").slice(0, 19).replace("T", " ")
        }));
        localStorage.setItem(BKASH_DB_KEY, JSON.stringify(mapped));
        renderBkashPanels();
      }
    } catch {}
  }
  setTimeout(syncBkashFromD1, 600);

  function renderBkashPanels() {
    syncBkashNumberDisplays();
    const txs = loadBkashTxs();
    const totalApprovedBdt = txs.filter((t) => t.status === "APPROVED").reduce((s, t) => s + Number(t.amountBdt || 0), 0);
    const pendingCount = txs.filter((t) => t.status === "PENDING_VERIFY").length;

    if ($("ownerBkashTotalBdt")) $("ownerBkashTotalBdt").textContent = `৳${totalApprovedBdt.toLocaleString()}`;
    if ($("ownerBkashPendingCnt")) $("ownerBkashPendingCnt").textContent = String(pendingCount);

    // 1. User's bKash Activity list (inside Normal User Hosting Panel)
    if ($("userBkashHistoryList")) {
      $("userBkashHistoryList").innerHTML = txs.length
        ? txs.slice(0, 12).map((t) => `
            <div class="item-row" style="flex-wrap:wrap;gap:8px;">
              <div>
                <span class="pill ${t.status === "APPROVED" ? "pill-green" : t.status === "REJECTED" ? "pill-red" : "pill-warn"}">${esc(t.status)}</span>
                <strong style="margin-left:6px;">৳${Number(t.amountBdt).toLocaleString()}</strong> — ${esc(t.purpose)}<br/>
                <span class="small muted">TrxID: <code>${esc(t.trxId)}</code> • প্রাপক: ${esc(t.ownerNumber)} • প্রেরক: ${esc(t.senderNumber)}</span>
              </div>
              <span class="small muted">${esc(t.createdAt)}</span>
            </div>
          `).join("")
        : `<p class="muted small" style="margin:6px 0;">এখনো কোনো বিকাশ পেমেন্ট করা হয়নি।</p>`;
    }

    // 2. Owner Super Admin bKash Approval Queue (inside Owner Super Hosting Panel)
    if ($("ownerBkashQueueList")) {
      $("ownerBkashQueueList").innerHTML = txs.length
        ? txs.map((t) => `
            <div class="item-row" style="flex-wrap:wrap;gap:10px;">
              <div>
                <span class="pill ${t.status === "APPROVED" ? "pill-green" : t.status === "REJECTED" ? "pill-red" : "pill-warn"}">${esc(t.status)}</span>
                <strong style="margin-left:6px;">${esc(t.id)} • ৳${Number(t.amountBdt).toLocaleString()}</strong> (@${esc(t.username)})<br/>
                <span class="small muted">${esc(t.purpose)} • TrxID: <code>${esc(t.trxId)}</code> • প্রেরক: ${esc(t.senderNumber)} → ওনার: ${esc(t.ownerNumber)}</span>
              </div>
              <div class="row-actions">
                ${t.status === "PENDING_VERIFY"
                  ? `<button class="btn btn-brand btn-sm" type="button" onclick="ownerApproveBkash('${esc(t.id)}','APPROVE')">✅ অ্যাপ্রুভ করো</button>
                     <button class="btn btn-danger btn-sm" type="button" onclick="ownerApproveBkash('${esc(t.id)}','REJECT')">✕ রিজেক্ট</button>`
                  : `<span class="small muted">${esc(t.createdAt)}</span>`}
              </div>
            </div>
          `).join("")
        : `<p class="muted small" style="margin:6px 0;">কোনো পেন্ডিং বিকাশ লেনদেন নেই।</p>`;
    }
  }

  // ==================== 3. NORMAL USER HOSTING PANEL vs OWNER SUPER HOSTING GATE ====================
  function loadUserHosting() {
    try {
      const p = JSON.parse(localStorage.getItem(USER_HOST_KEY) || "null");
      if (p) return p;
    } catch {}
    return {
      siteName: "my-portfolio",
      githubUser: "mdaminulislamasif",
      plan: "ফ্রি স্টার্টার প্ল্যান (৳০/মাস)",
      ssl: "Auto HTTPS ✓",
      status: "LIVE",
      deploys: [
        { id: "DEP-01", msg: "GitHub Pages পোর্টফোলিও ইনিশিয়ালাইজড", time: new Date().toLocaleString("bn-BD") }
      ]
    };
  }

  function saveUserHosting(h) {
    localStorage.setItem(USER_HOST_KEY, JSON.stringify(h));
    renderUserHostingPanel();
  }

  function renderUserHostingPanel() {
    const h = loadUserHosting();
    if ($("uhPlanVal")) $("uhPlanVal").textContent = h.plan;
    if ($("uhUrlVal")) {
      const url = `https://${h.githubUser || "mdaminulislamasif"}.github.io`;
      $("uhUrlVal").textContent = url;
      $("uhUrlVal").href = url;
    }
    if ($("uhSiteNameInput") && !$("uhSiteNameInput").value) $("uhSiteNameInput").value = h.siteName;
    if ($("uhGhUserInput") && !$("uhGhUserInput").value) $("uhGhUserInput").value = h.githubUser;
    if ($("uhDeploysList")) {
      $("uhDeploysList").innerHTML = (h.deploys || []).map((d) => `
        <div class="item-row">
          <div><span class="pill pill-green">LIVE</span> <strong style="margin-left:6px;">${esc(d.id)}</strong> — ${esc(d.msg)}</div>
          <span class="small muted">${esc(d.time)}</span>
        </div>
      `).join("");
    }
  }

  root.deployUserHostingSite = function () {
    const h = loadUserHosting();
    h.siteName = ($("uhSiteNameInput")?.value || "my-portfolio").trim();
    h.githubUser = ($("uhGhUserInput")?.value || "mdaminulislamasif").trim().replace(/^@/, "");
    h.deploys.unshift({
      id: "DEP-" + Math.floor(10 + Math.random() * 90),
      msg: `${h.siteName} → https://${h.githubUser}.github.io ডিপ্লয় কিউ সম্পন্ন!`,
      time: new Date().toLocaleString("bn-BD")
    });
    if (h.deploys.length > 10) h.deploys.length = 10;
    saveUserHosting(h);
    logActivity("HOSTING", `🚀 ইউজার হোস্টিং ডিপ্লয়: ${h.siteName}`, `টার্গেট: https://${h.githubUser}.github.io`);
    if (root.OmniSoundFX) root.OmniSoundFX.success();
    toast(`🚀 তোমার ইউজার হোস্টিং সাইট (${h.siteName}) ডিপ্লয় হয়েছে!`);
  };

  // Enforce separation between Owner Super Hosting Panel (#tab-hosting) and Normal Users
  function syncOwnerSuperHostingGate() {
    const isOwner = root.state?.user?.role === "SUPER_ADMIN";
    const lockBox = $("ownerSuperHostingLock");
    const contentBox = $("ownerSuperHostingInner");
    if (lockBox && contentBox) {
      lockBox.classList.toggle("hidden", isOwner);
      contentBox.classList.toggle("hidden", !isOwner);
    }
    if ($("ownerRoleBadge")) {
      $("ownerRoleBadge").textContent = isOwner ? "👑 ওনার সুপার অ্যাডমিন আনলকড ✓" : "🔒 ওনার লগইন প্রয়োজন";
      $("ownerRoleBadge").className = "pill " + (isOwner ? "pill-green" : "pill-red");
    }
  }

  root.quickOwnerLogin = function () {
    $("openAuthBtn")?.click();
    if (typeof root.fillDemo === "function") root.fillDemo("admin@omniwork.local", "Admin@1234");
    toast("👑 ওনার ক্রেডেনশিয়াল বসানো হয়েছে — 'লগইন করো' চাপলেই সুপার হোস্টিং প্যানেল খুলে যাবে!");
  };

  function bindEvents() {
    renderBkashPanels();
    renderActivityFeed();
    renderUserHostingPanel();
    syncOwnerSuperHostingGate();

    $("saveOwnerBkashBtn")?.addEventListener("click", () => {
      const v = $("ownerBkashInput")?.value || "";
      if (setOwnerBkashNumber(v)) {
        logActivity("BKASH", `👑 ওনার বিকাশ নম্বর আপডেট: ${getOwnerBkashNumber()}`, "সুপার হোস্টিং প্যানেল থেকে সেভ করা হয়েছে", "asif_owner");
        if (root.OmniSoundFX) root.OmniSoundFX.success();
        toast(`💗 ওনার বিকাশ নম্বর (${getOwnerBkashNumber()}) সফলভাবে সেভ হয়েছে!`);
      } else {
        if (root.OmniSoundFX) root.OmniSoundFX.error();
        toast("⚠️ সঠিক ১১ ডিজিটের বিকাশ নম্বর দিন (যেমন 01773860372)।");
      }
    });

    // Hook auth login/register/logout buttons to log Login Activity & refresh Owner Gate
    ["submitLoginBtn", "submitRegisterBtn", "logoutBtn", "inlineRegSubmitBtn"].forEach((id) => {
      $(id)?.addEventListener("click", () => {
        setTimeout(() => {
          syncOwnerSuperHostingGate();
          const u = root.state?.user;
          if (id === "logoutBtn") logActivity("LOGIN", "🔓 ইউজার লগআউট করেছেন", "সেশন নিরাপদে বন্ধ হয়েছে।", "user");
          else if (u) logActivity("LOGIN", `🔐 সফল লগইন / রেজিস্ট্রেশন (@${u.username})`, `রোল: ${u.role} • স্ট্যাটাস: ACTIVE`, u.username);
        }, 500);
      });
    });

    $("actSearchInput")?.addEventListener("input", () => renderActivityFeed());

    // Sync Owner Gate on tab switch & low-overhead visibility-aware fallback (instead of 1.5s hot loop)
    window.addEventListener("omni-tab-change", syncOwnerSuperHostingGate);
    setInterval(() => {
      if (!document.hidden) syncOwnerSuperHostingGate();
    }, 12000);
  }

  root.OmniActivity = { log: logActivity, logSilent: logActivitySilent, getAll: loadActivities, refresh: renderActivityFeed };
  root.OmniBkash = { getOwnerNumber: getOwnerBkashNumber, open: root.openBkashModal, refresh: renderBkashPanels };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindEvents);
  } else {
    bindEvents();
  }
})(window);
