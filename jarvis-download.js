/**
 * ============================================================
 * OMNIWORK — JARVIS AI DOWNLOAD HUB (v1.0)
 * ১০০ টাকা bKash পেমেন্ট করলে ডাউনলোড লিংক unlock হবে।
 * ============================================================
 */
(function (root) {
  "use strict";

  // ── Config ───────────────────────────────────────────────────────────────
  const PRICE_BDT    = 100;
  const PRODUCT_ID   = "JARVIS-EXE-V1";
  const PRODUCT_NAME = "JARVIS AI v1.0 — Windows EXE";
  // এই লিংক GitHub Release আপলোডের পরে বসান:
  const DOWNLOAD_URL = "https://github.com/mdaminulislamasif/JARVIS-AI/releases/download/v1.0-exe/JARVIS.exe";
  const BKASH_VERIFY_API = "/api/v1/payments/verify-trx";   // Cloudflare Worker endpoint

  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const toast = m => typeof root.showToast === "function" ? root.showToast(m) : alert(m);

  // ── Render the JARVIS download hub modal/section ─────────────────────────
  function renderJarvisHub(containerId) {
    const el = $(containerId);
    if (!el) return;
    el.innerHTML = `
<div class="jarvis-hub panel" style="max-width:600px;margin:0 auto;">

  <!-- Header -->
  <div style="text-align:center;padding:28px 20px 10px;">
    <div style="font-size:48px;line-height:1;">🤖</div>
    <h2 style="font-size:1.6rem;margin:10px 0 4px;background:linear-gradient(120deg,#ff2d55,#ffb703);-webkit-background-clip:text;background-clip:text;color:transparent;">
      JARVIS AI — Iron Man Style PC Assistant
    </h2>
    <p class="muted small" style="margin:0;">Windows EXE — Python লাগবে না। ডাবল-ক্লিকেই চালু।</p>
  </div>

  <!-- Feature list -->
  <ul style="list-style:none;padding:16px 24px;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
    <li>✅ Gemini + GPT-4o + Claude + Groq</li>
    <li>✅ Hermes Smart AI Router</li>
    <li>✅ Voice Control (বাংলা + English)</li>
    <li>✅ 3D Animated Iron Man Face</li>
    <li>✅ Full PC Automation</li>
    <li>✅ Self-Learning Brain</li>
    <li>✅ বাংলা / Banglish সাপোর্ট</li>
    <li>✅ Offline fallback brain</li>
    <li>🆓 Cloudflare Free AI — API key ছাড়াই চলে (lifetime free)</li>
  </ul>

  <!-- Price badge -->
  <div style="text-align:center;margin:8px 0 20px;">
    <span class="pill" style="font-size:1.3rem;padding:8px 24px;background:var(--brand-soft);color:var(--brand-soft-text);border:1px solid var(--brand);">
      💰 মাত্র ৳${PRICE_BDT} — Lifetime (Free Cloudflare AI Built-in!)
    </span>
  </div>

  <!-- Step 1: Send bKash -->
  <div class="surface-2" style="border-radius:12px;padding:20px;margin:0 20px 16px;">
    <h4 style="margin:0 0 10px;">ধাপ ১ — bKash পেমেন্ট করুন</h4>
    <p class="small muted" style="margin:0 0 12px;">নিচের নম্বরে <strong>Send Money</strong> করুন। Reference-এ <code>JARVIS</code> লিখুন।</p>
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
      <span style="font-size:1.5rem;font-weight:700;color:var(--primary);" id="jrvBkashNum">লোড হচ্ছে...</span>
      <button class="btn btn-outline btn-sm" onclick="OmniJarvis.copyBkash()">📋 কপি</button>
    </div>
    <p class="small muted" style="margin:8px 0 0;">পরিমাণ: <strong>৳${PRICE_BDT}</strong> • রেফারেন্স: <strong>JARVIS</strong></p>
  </div>

  <!-- Step 2: Enter TrxID -->
  <div class="surface-2" style="border-radius:12px;padding:20px;margin:0 20px 16px;">
    <h4 style="margin:0 0 10px;">ধাপ ২ — Transaction ID দিন</h4>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <input id="jrvTrxInput" class="input" placeholder="bKash TrxID (যেমন: ABC123XYZ)"
        style="flex:1;min-width:180px;" maxlength="20" autocomplete="off"/>
      <input id="jrvPhoneInput" class="input" placeholder="আপনার বিকাশ নম্বর (01XXXXXXXXX)"
        style="flex:1;min-width:160px;" maxlength="11" autocomplete="off"/>
    </div>
    <p class="small muted" style="margin:8px 0 0;" id="jrvVerifyMsg"></p>
    <button class="btn btn-brand" style="margin-top:12px;width:100%;" onclick="OmniJarvis.verify()">
      ✅ যাচাই করুন ও ডাউনলোড পান
    </button>
  </div>

  <!-- Download area (hidden until verified) -->
  <div id="jrvDownloadArea" style="display:none;padding:20px;text-align:center;">
    <div style="font-size:36px;">🎉</div>
    <h3 style="margin:8px 0;">পেমেন্ট নিশ্চিত! JARVIS রেডি।</h3>
    <a id="jrvDownloadBtn" class="btn btn-brand" href="${DOWNLOAD_URL}" download
       style="font-size:1.1rem;padding:14px 32px;display:inline-block;margin-top:8px;">
      ⬇️ JARVIS.exe ডাউনলোড করুন
    </a>
    <p class="small muted" style="margin:12px 0 0;">
      ইনস্টল নেই — ডাউনলোড করে সরাসরি চালান।<br/>
      সমস্যা হলে: <a href="https://github.com/mdaminulislamasif/JARVIS-AI" target="_blank">GitHub দেখুন</a>
    </p>
  </div>

  <!-- Already have a key -->
  <div style="text-align:center;padding:0 20px 24px;">
    <p class="small muted">আগে কিনেছেন?
      <button class="btn btn-outline btn-sm" onclick="OmniJarvis.unlockDirect()">🔑 আগের TrxID দিয়ে unlock</button>
    </p>
  </div>

</div>`;
    // load bkash number from site-config (via state or fetch)
    _loadBkashNum();
  }

  // ── Load owner bKash from Worker config (private — not in public JSON) ───
  async function _loadBkashNum() {
    const el = $("jrvBkashNum");
    if (!el) return;
    try {
      const res = await fetch("/api/v1/config/owner-bkash");
      const d = await res.json();
      if (d && d.number) { el.textContent = d.number; return; }
    } catch (_) {}
    // Fallback: show placeholder so owner can type manually
    el.innerHTML = '<em class="muted">কনফিগে পাওয়া যায়নি — Admin-এ নম্বর সেট করুন</em>';
  }

  // ── Copy bKash number ────────────────────────────────────────────────────
  function copyBkash() {
    const num = ($("jrvBkashNum") || {}).textContent || "";
    if (!num || num.includes("কনফিগ")) return toast("⚠️ নম্বর লোড হয়নি।");
    navigator.clipboard.writeText(num).then(() => toast("✅ বিকাশ নম্বর কপি হয়েছে: " + num));
  }

  // ── Verify TrxID with Worker ─────────────────────────────────────────────
  async function verify() {
    const trx   = ($("jrvTrxInput")  || {}).value?.trim() || "";
    const phone = ($("jrvPhoneInput") || {}).value?.trim() || "";
    const msg   = $("jrvVerifyMsg");

    if (!trx || trx.length < 6)  { toast("⚠️ সঠিক Transaction ID দিন।"); return; }
    if (!phone || phone.length < 11) { toast("⚠️ ১১ ডিজিটের বিকাশ নম্বর দিন।"); return; }

    if (msg) msg.textContent = "⏳ যাচাই হচ্ছে...";

    try {
      const res = await fetch(BKASH_VERIFY_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trxId:        trx,
          senderBkash:  phone,
          productId:    PRODUCT_ID,
          amountBdt:    PRICE_BDT,
        })
      });
      const d = await res.json();

      if (d.ok || d.verified) {
        _unlockDownload();
        if (msg) msg.textContent = "✅ " + (d.message || "পেমেন্ট নিশ্চিত হয়েছে!");
        // Save locally so page refresh still unlocks
        try { localStorage.setItem("jarvis_unlocked_trx", trx); } catch(_) {}
      } else {
        if (msg) msg.textContent = "❌ " + (d.error || "TrxID মেলেনি। সঠিক ID দিন।");
        toast("❌ পেমেন্ট যাচাই হয়নি।");
      }
    } catch (e) {
      if (msg) msg.textContent = "⚠️ নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন।";
    }
  }

  // ── Direct unlock with previously-saved TrxID ───────────────────────────
  function unlockDirect() {
    try {
      const saved = localStorage.getItem("jarvis_unlocked_trx");
      if (saved) { _unlockDownload(); toast("🔓 আগের ক্রয় দিয়ে unlock হয়েছে।"); }
      else toast("⚠️ কোনো আগের TrxID পাওয়া যায়নি।");
    } catch(_) {}
  }

  function _unlockDownload() {
    const area = $("jrvDownloadArea");
    if (area) area.style.display = "block";
    area?.scrollIntoView({ behavior: "smooth" });
  }

  // ── Auto-unlock on page load if already paid ────────────────────────────
  function init() {
    try {
      if (localStorage.getItem("jarvis_unlocked_trx")) {
        const area = $("jrvDownloadArea");
        if (area) area.style.display = "block";
      }
    } catch(_) {}
  }

  // ── Public API ───────────────────────────────────────────────────────────
  root.OmniJarvis = { renderJarvisHub, copyBkash, verify, unlockDirect, init };

  // Auto-init when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})(window);
