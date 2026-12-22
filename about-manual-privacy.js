/**
 * ============================================================================
 * OMNIWORK ARENA — ABOUT WEBSITE, COMPLETE WEB MANUAL & PRIVACY POLICY (v32.0)
 * Full Official Documentation & Legal Compliance Hub:
 *  1. About Website (Architecture, Owner, 31 D1 Tables, 116 Edge Routes)
 *  2. Complete Interactive Web Manual (8 Chapters + Search + 1-Click Launch)
 *  3. Privacy Policy (2026 GDPR / PCI-DSS / PBKDF2 / OAuth Transparency)
 *  4. Terms of Service, Double-Entry Escrow & Refund Policy
 *  5. 1-Click Print & Download Complete Offline Handbook (.html)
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

  let activeSection = "about"; // about | manual | privacy | terms | refund

  const MANUAL_CHAPTERS = [
    {
      num: "01",
      icon: "🔐",
      title: "অ্যাকাউন্ট তৈরি, OAuth (Google/MS/Apple) ও Gmail OTP লগইন",
      tab: "accounts",
      steps: [
        "উপরের ডানপাশে 'লগইন / জয়েন' বাটনে ক্লিক করে নতুন অ্যাকাউন্ট খুলুন অথবা Google / Microsoft / Apple দিয়ে সাইন-ইন করুন।",
        "পাসওয়ার্ড ছাড়া লগইন করতে '📧 ইমেইল OTP' ট্যাবে গিয়ে ইমেইল দিন — ৬-ডিজিট ভেরিফিকেশন কোড সরাসরি আপনার ইমেইলে যাবে।",
        "অ্যাকাউন্ট সুরক্ষার জন্য সব পাসওয়ার্ড PBKDF2-SHA256 (১,০০,০০০ ইটারেশন) হ্যাশিং ও HMAC-SHA256 JWT টোকেনে সুরক্ষিত থাকে।"
      ]
    },
    {
      num: "02",
      icon: "🛍️",
      title: "মার্কেটপ্লেস গিগ, জব বোর্ড ও ডাবল-এন্ট্রি এসক্রো অর্ডার",
      tab: "explore",
      steps: [
        "সেলাররা '➕ গিগ পাবলিশ করুন' বাটন দিয়ে Basic / Standard / Premium ৩-টিয়ার প্যাকেজে সার্ভিস প্রকাশ করতে পারেন।",
        "বায়াররা জব পোস্ট করতে পারেন অথবা পছন্দের গিগে অর্ডার দিলে টাকা নিরাপদ Cloudflare D1 ডাবল-এন্ট্রি এসক্রো ভল্টে লক থাকে।",
        "কাজ ডেলিভারি ও অ্যাপ্রুভ হলেই সেলারের ওয়ালেটে টাকা যোগ হয় এবং বায়ার-সেলার উভয়ের Gmail-এ অটো রসিদ চলে যায়।"
      ]
    },
    {
      num: "03",
      icon: "🛒",
      title: "Shopify-Pro স্টোর, স্লাইড কার্ট, কুপন ও চেকআউট",
      tab: "shopify-store",
      steps: [
        "উপরের '📦 মেনু বক্স ▾' থেকে '🛒 স্টোর' ওপেন করে মাল্টি-ভ্যারিয়েন্ট প্রোডাক্ট দেখে 'কার্টে যোগ' করুন।",
        "স্লাইড-ওভার কার্টে WELCOME10 (১০% ছাড়) বা PRO20 (২০% ছাড়) কুপন অ্যাপ্লাই করুন; $50+ অর্ডারে ফ্রি শিপিং।",
        "Visa/MasterCard, bKash (01773860372), Escrow বা COD দিয়ে চেকআউট করলেই লাইভ ট্র্যাকিং কোড ও ডাউনলোডযোগ্য Tax Invoice পাবেন।"
      ]
    },
    {
      num: "04",
      icon: "🤖",
      title: "JARVIS-AI ফুল অটোমেশন, পাওয়ার বুক ও Python স্ক্রিপ্ট",
      tab: "jarvis-powerbook",
      steps: [
        "বাম মেনু থেকে '🤖 JARVIS পাওয়ার বুক' খুলে ১ ক্লিকে FULL_AUDIT, GROWTH_PACK, DAILY_BRIEF_EMAIL বা SELF_REPAIR রান করুন।",
        "'🐍 Python ফুল অটোমেশন স্ক্রিপ্ট (.py)' বাটনে ক্লিক করে নিজের পিসি বা সার্ভারে চালানোর জিরো-ডিপেন্ডেন্সি স্ক্রিপ্ট ডাউনলোড করুন।",
        "ভেতরেই পাবেন ২৩ সিক্রেট স্ল্যাশ কমান্ড, ২৫ ভাইরাল হুক, ৩০ AI অ্যালগরিদম, World AI ১০ + Google ১২ ফ্রি টুল ও ৫টি রোডম্যাপ।"
      ]
    },
    {
      num: "05",
      icon: "🔍",
      title: "Google-Power সার্চ, ::: ৯-ডট অ্যাপ ও Workspace Marketplace",
      tab: "google-search",
      steps: [
        "কীবোর্ডে '/' চাপুন অথবা '🔍 গুগল-পাওয়ার সার্চ' ট্যাবে গিয়ে গিগ, প্রোডাক্ট, SDK, ক্যালকুলেটর (250*120), কারেন্সি (100 USD to BDT) বা 1.1.1.1 DNS একসাথে সার্চ করুন।",
        "হেডারের ':::' (৯-ডট) আইকনে ক্লিক করে ১ ক্লিকে সব ১২টি সুপার-অ্যাপ সুইচ করুন।",
        "'/marketplace?pann=ogb' ভিজিট করে Admin Domain Install বা Individual Install দিয়ে অ্যাপ ম্যানেজ করুন।"
      ]
    },
    {
      num: "06",
      icon: "▶️",
      title: "YouTube-DB ৫-টেবিল ভিডিও স্টুডিও ও ১২+ SDK লাইব্রেরি ফ্যাক্টরি",
      tab: "youtube-db",
      steps: [
        "'▶️ YouTube-DB ও স্টুডিও' ট্যাবে ভিডিও ও শর্টস দেখুন, লাইক/কমেন্ট/সাবস্ক্রাইব করুন এবং নতুন ভিডিও D1 ডাটাবেজে পাবলিশ করুন।",
        "'📚 লাইব্রেরি ফ্যাক্টরি (SDK)' ট্যাবে ১২টি রেডি JS/Python/CSS/SQL লাইব্রেরি টেস্ট ও ডাউনলোড করুন অথবা নিজের কাস্টম SDK পাবলিশ করুন।"
      ]
    },
    {
      num: "07",
      icon: "💳",
      title: "বিকাশ (01773860372), Visa/MasterCard ও ডকুমেন্ট ভল্ট",
      tab: "documents",
      steps: [
        "কার্ড পেমেন্ট সম্পূর্ণ PCI-DSS টোকেনাইজড—আসল ১৬-ডিজিট কার্ড নম্বর বা CVV কখনো সার্ভারে পাঠানো বা সেভ করা হয় না।",
        "বিকাশ পেমেন্টে অফিশিয়াল নম্বর 01773860372-এ টাকা পাঠিয়ে TrxID সাবমিট করলে অ্যাডমিন ভেরিফিকেশন ও লেজার আপডেট হয়।",
        "'📄 ডকুমেন্ট' ট্যাবে যেকোনো প্রজেক্ট ফাইল বা নীতিমালা আপলোড, লাইভ প্রিভিউ ও ডাউনলোড করতে পারবেন।"
      ]
    },
    {
      num: "08",
      icon: "⌨️",
      title: "দ্রুত কীবোর্ড শর্টকাট, অ্যানিমেশন কন্ট্রোল ও লাইভ সাপোর্ট",
      tab: "messages",
      steps: [
        "কীবোর্ড শর্টকাট: '/' (Google-Power সার্চ), 'Alt+A' (স্লাইডিং অ্যাক্টিভিটি ড্রয়ার), 'Ctrl+K' (কুইক কমান্ড)।",
        "সাইডবার থেকে '✨ মোশন: ON/OFF' দিয়ে Antigravity ৬০fps অ্যানিমেশন এবং '🎨 থিম' দিয়ে ৯টি প্রিমিয়াম থিম বদলানো যায়।",
        "যেকোনো সহায়তার জন্য '💬 মেসেজ' ট্যাব অথবা ইমেইল করুন: asifgk.hacker@gmail.com।"
      ]
    }
  ];

  function openSection(sec) {
    activeSection = ["about", "manual", "privacy", "terms", "refund"].includes(sec) ? sec : "about";
    if (typeof root.switchTab === "function") root.switchTab("about-legal");
    renderHub();
  }

  function downloadOfflineHandbook() {
    const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>OmniWork Arena — About, Web Manual & Privacy Policy (v32.0)</title>
    <style>body{font-family:system-ui,sans-serif;max-width:860px;margin:32px auto;padding:24px;line-height:1.7;color:#0f172a}h1,h2,h3{color:#0f172a}section{margin:24px 0;padding:18px;border:1px solid #e2e8f0;border-radius:12px}</style></head>
    <body>
      <h1>📘 OmniWork Arena — Official About, Web Manual & Privacy Policy (v32.0)</h1>
      <p><strong>Primary URL:</strong> https://asifgk.pages.dev | <strong>Mirror URL:</strong> https://mdaminulislamasif.github.io | <strong>Owner Contact:</strong> asifgk.hacker@gmail.com</p>
      <section><h2>1. About Website</h2><p>OmniWork Arena is a full-stack Freelance Marketplace, Shopify-Pro Commerce Engine, AI Automation Studio (JARVIS & Hermes), 12-SDK Library Factory, Google-Power Edge Search, YouTube-Scale 5-Table D1 Studio, and Workspace Marketplace built on Cloudflare Pages, Workers Edge, and 31 live Cloudflare D1 SQL tables.</p></section>
      <section><h2>2. Complete Web Manual</h2>${MANUAL_CHAPTERS.map((c) => `<h3>${c.num}. ${esc(c.title)}</h3><ul>${c.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`).join("")}</section>
      <section><h2>3. Privacy Policy (2026)</h2><p>We strictly enforce privacy-by-design: passwords are salted PBKDF2-SHA256 (100,000 iterations), sessions use HMAC-SHA256 JWTs, payment cards are tokenized client-side (zero raw PAN/CVV stored on servers), and all data transit is encrypted via TLS 1.3. Users may request data export or deletion anytime via asifgk.hacker@gmail.com.</p></section>
      <section><h2>4. Terms of Service & Escrow Refund Policy</h2><p>All marketplace funds are tracked in a strict Double-Entry Ledger (SUM(DEBIT) === SUM(CREDIT)). Buyers are eligible for full Escrow refunds if work is undelivered or violates agreed order specifications. Only ethical, legal, and defensive digital services are permitted.</p></section>
    </body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "OmniWork_Manual_and_Privacy_Policy_2026.html";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    toast("📥 সম্পূর্ণ ওয়েব ম্যানুয়াল ও প্রাইভেসি পলিসি (.html) ডাউনলোড হয়েছে!");
  }

  function renderHub() {
    const box = $("aboutLegalBody");
    if (!box) return;

    document.querySelectorAll("[data-al-sec]").forEach((b) => {
      b.classList.toggle("btn-brand", b.getAttribute("data-al-sec") === activeSection);
      b.classList.toggle("btn-outline", b.getAttribute("data-al-sec") !== activeSection);
    });

    if (activeSection === "about") {
      box.innerHTML = `
        <div class="panel" style="border-color:var(--brand);margin-bottom:14px;background:linear-gradient(135deg,rgba(16,185,129,0.10),rgba(66,133,244,0.10));">
          <span class="pill pill-green">✓ OFFICIAL PLATFORM PROFILE • PRODUCTION v32.0</span>
          <h2 style="margin:8px 0 6px;">🏢 অমনিওয়ার্ক এরিনা (OmniWork Arena) সম্পর্কে</h2>
          <p class="small" style="line-height:1.75;margin:0;">
            <strong>অমনিওয়ার্ক এরিনা</strong> হলো বাংলাদেশ ও গ্লোবাল ফ্রিল্যান্সার, উদ্যোক্তা, ডেভেলপার এবং ই-কমার্স মার্চেন্টদের জন্য নির্মিত একটি অল-ইন-ওয়ান <strong>ফুল-স্ট্যাক ক্লাউড প্ল্যাটফর্ম</strong>। এখানে Fiverr ও Upwork-এর মতো নিরাপদ ডাবল-এন্ট্রি এসক্রো মার্কেটপ্লেস, Shopify-Pro ই-কমার্স স্টোর, JARVIS-AI ও হারমাস মাল্টি-এজেন্ট অটোমেশন, ১২+ প্রোডাকশন SDK লাইব্রেরি ফ্যাক্টরি, Google-Power ইনস্ট্যান্ট ওমনি-সার্চ, YouTube-স্কেল ৫-টেবিল ডাটাবেজ স্টুডিও এবং Workspace App Marketplace—সবকিছু এক প্ল্যাটফর্মে যুক্ত করা হয়েছে।
          </p>
        </div>

        <div class="stats-grid" style="margin-bottom:14px;">
          <div class="stat-card"><span class="stat-label">🗄️ লাইভ SQL ডাটাবেজ</span><strong class="stat-value">31 Tables</strong><span class="small muted">Cloudflare D1 Global SQL</span></div>
          <div class="stat-card"><span class="stat-label">⚡ লাইভ Edge API</span><strong class="stat-value">116 Routes</strong><span class="small muted">Cloudflare Workers Edge</span></div>
          <div class="stat-card"><span class="stat-label">🧩 মডুলার হাব ও অ্যাপ</span><strong class="stat-value">31 Tabs</strong><span class="small muted">Zero-Issue Verified</span></div>
          <div class="stat-card"><span class="stat-label">🛡️ অ্যাকাউন্টিং গ্যারান্টি</span><strong class="stat-value">100%</strong><span class="small muted">SUM(DEBIT) === SUM(CREDIT)</span></div>
        </div>

        <div class="two-col">
          <div class="panel">
            <h3 class="panel-title">👑 প্রতিষ্ঠাতা ও অফিশিয়াল যোগাযোগ</h3>
            <ul class="small" style="line-height:1.85;padding-left:18px;margin:8px 0 0;">
              <li><strong>ওনার / আর্কিটেক্ট:</strong> Md. Aminul Islam Asif (<code>@mdaminulislamasif</code>)</li>
              <li><strong>প্রাইমারি লাইভ ওয়েবসাইট:</strong> <a href="https://asifgk.pages.dev" target="_blank" rel="noopener">https://asifgk.pages.dev</a></li>
              <li><strong>মিরর লাইভ ওয়েবসাইট:</strong> <a href="https://mdaminulislamasif.github.io" target="_blank" rel="noopener">https://mdaminulislamasif.github.io</a></li>
              <li><strong>অফিশিয়াল ইমেইল সাপোর্ট:</strong> <code>asifgk.hacker@gmail.com</code></li>
              <li><strong>ভেরিফায়েড বিকাশ নম্বর:</strong> <code>01773860372</code></li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel-title">⚙️ টেকনোলজি ও ক্লাউড আর্কিটেকচার</h3>
            <ul class="small" style="line-height:1.85;padding-left:18px;margin:8px 0 0;">
              <li><strong>Frontend Cloud:</strong> Cloudflare Pages + GitHub Pages (PWA Offline Ready)</li>
              <li><strong>Backend Compute:</strong> Cloudflare Workers Edge (Sub-10ms Startup + 15m Cron)</li>
              <li><strong>Primary Database:</strong> Cloudflare D1 SQL (Parameterized 100% SQLi-Proof)</li>
              <li><strong>Auth & Security:</strong> PBKDF2-SHA256, HMAC-SHA256 JWT, Google/MS/Apple OAuth, Gmail OTP</li>
              <li><strong>Payments:</strong> Double-Entry Escrow, bKash, PCI-DSS Tokenized Visa/MasterCard</li>
            </ul>
          </div>
        </div>
      `;
      return;
    }

    if (activeSection === "manual") {
      const q = String($("alManualSearch")?.value || "").trim().toLowerCase();
      const list = MANUAL_CHAPTERS.filter((c) => !q || c.title.toLowerCase().includes(q) || c.steps.some((s) => s.toLowerCase().includes(q)));
      box.innerHTML = `
        <div class="panel" style="margin-bottom:14px;">
          <div class="row-actions" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="margin:0;font-size:19px;">📖 সম্পূর্ণ ওয়েব ম্যানুয়াল ও ব্যবহার নির্দেশিকা (৮টি অধ্যায়)</h2>
              <div class="small muted">নতুন ইউজার, বায়ার, সেলার ও অ্যাডমিনদের জন্য ধাপে-ধাপে কমপ্লিট গাইড:</div>
            </div>
            <input id="alManualSearch" type="text" value="${esc(q)}" placeholder="🔍 ম্যানুয়ালে খুঁজুন (যেমন: বিকাশ, Shopify, OTP)..." style="min-width:250px;" oninput="OmniAboutLegal.renderHub()" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;">
          ${list
            .map(
              (c) => `
            <div class="panel" style="padding:15px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                  <span class="pill pill-blue">অধ্যায় ${c.num}</span>
                  <span style="font-size:20px;">${c.icon}</span>
                </div>
                <strong style="font-size:14.5px;display:block;margin-bottom:8px;">${esc(c.title)}</strong>
                <ol class="small muted" style="padding-left:18px;margin:0;line-height:1.65;">
                  ${c.steps.map((s) => `<li style="margin-bottom:4px;">${esc(s)}</li>`).join("")}
                </ol>
              </div>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('${esc(c.tab)}')">🚀 এই ফিচারটি ওপেন করুন →</button>
            </div>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeSection === "privacy") {
      box.innerHTML = `
        <div class="panel" style="border-color:rgba(66,133,244,0.45);">
          <span class="pill pill-blue">🔒 EFFECTIVE: 2026 • GDPR & PCI-DSS SAFE</span>
          <h2 style="margin:8px 0 12px;">🔒 প্রাইভেসি পলিসি ও ডাটা সুরক্ষা নীতিমালা (Privacy Policy)</h2>
          <div class="stack-list" style="gap:12px;font-size:13.5px;line-height:1.75;">
            <div class="panel" style="padding:13px;">
              <strong>১. আমরা কী ধরনের তথ্য সংগ্রহ করি (Information We Collect)</strong>
              <p class="small muted" style="margin:6px 0 0;">অ্যাকাউন্ট তৈরি, অর্ডার, মেসেজিং ও পেমেন্ট যাচাইয়ের জন্য আমরা কেবল প্রয়োজনীয় তথ্য সংগ্রহ করি—যেমন আপনার নাম, ইউজারনেম, ইমেইল ঠিকানা, ফোন/বিকাশ নম্বর (ঐচ্ছিক), পাবলিক প্রোফাইল স্কিল এবং প্ল্যাটফর্মের অর্ডার ও ইনভয়েস রেকর্ড।</p>
            </div>
            <div class="panel" style="padding:13px;">
              <strong>২. পেমেন্ট ও কার্ড তথ্যের সর্বোচ্চ সুরক্ষা (Zero Raw Card Storage — PCI-DSS)</strong>
              <p class="small muted" style="margin:6px 0 0;">আপনার ১৬-ডিজিট Visa/MasterCard/Debit/Credit কার্ড নম্বর বা CVV কখনোই আমাদের সার্ভারে পাঠানো বা ডাটাবেজে সংরক্ষণ করা হয় না। সব কার্ড ব্রাউজারেই টোকেনাইজড হয় এবং কেবল শেষ ৪ ডিজিট ও ব্যালেন্সড লেনদেনের রসিদ সেভ থাকে।</p>
            </div>
            <div class="panel" style="padding:13px;">
              <strong>৩. পাসওয়ার্ড এনক্রিপশন, OAuth ও সেশন নিরাপত্তা</strong>
              <p class="small muted" style="margin:6px 0 0;">প্রতিটি পাসওয়ার্ড ইউনিক সল্টসহ <strong>PBKDF2-SHA256 (১,০০,০০০ ইটারেশন)</strong> দিয়ে হ্যাশ করা হয়। লগইন সেশন <strong>HMAC-SHA256 স্বাক্ষরিত JWT</strong> এবং সম্পূর্ণ ট্রাফিক <strong>HTTPS / TLS 1.3</strong> এনক্রিপ্টেড। Google, Microsoft বা Apple OAuth সাইন-ইনে আমরা শুধু আপনার বেসিক প্রোফাইল (নাম ও ইমেইল) যাচাই করি।</p>
            </div>
            <div class="panel" style="padding:13px;">
              <strong>৪. কুকি, লোকাল স্টোরেজ ও ব্রাউজার প্রাইভেসি</strong>
              <p class="small muted" style="margin:6px 0 0;">আমরা কোনো থার্ড-পার্টি অ্যাড ট্র্যাকার বা ডাটা ব্রোকারের কাছে আপনার তথ্য বিক্রি করি না। ব্রাউজারের <code>localStorage</code> কেবল আপনার থিম, কার্ট, লগইন সেশন ও অফলাইন PWA স্পিডের জন্য ব্যবহৃত হয়।</p>
            </div>
            <div class="panel" style="padding:13px;">
              <strong>৫. আপনার ডাটা অধিকার ও যোগাযোগ (Your Rights & Data Deletion)</strong>
              <p class="small muted" style="margin:6px 0 0;">আপনি যেকোনো সময় আপনার প্রোফাইল তথ্য আপডেট, এক্সপোর্ট বা সম্পূর্ণ অ্যাকাউন্ট ডিলিট করার অনুরোধ করতে পারেন। প্রাইভেসি সংক্রান্ত যেকোনো প্রশ্নের জন্য ইমেইল করুন: <strong>asifgk.hacker@gmail.com</strong>।</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeSection === "terms") {
      box.innerHTML = `
        <div class="panel">
          <span class="pill pill-green">📜 TERMS OF SERVICE (2026)</span>
          <h2 style="margin:8px 0 12px;">📜 ব্যবহারের শর্তাবলি (Terms of Service)</h2>
          <ol class="small" style="line-height:1.85;padding-left:20px;margin:0;">
            <li><strong>বৈধ ও এথিক্যাল ব্যবহার:</strong> অমনিওয়ার্ক এরিনা শুধুমাত্র বৈধ ফ্রিল্যান্সিং, ই-কমার্স, সফটওয়্যার ডেভেলপমেন্ট, এআই অটোমেশন এবং ব্লু-টিম ডিফেন্সিভ সিকিউরিটি কাজের জন্য উন্মুক্ত। কোনো অবৈধ, ক্ষতিকর বা প্রতারণামূলক কার্যক্রম কঠোরভাবে নিষিদ্ধ।</li>
            <li><strong>অ্যাকাউন্টের দায়বদ্ধতা:</strong> প্রতিটি ইউজার নিজের অ্যাকাউন্ট, ইমেইল OTP এবং পাসওয়ার্ডের নিরাপত্তার জন্য দায়ী। ভুয়া TrxID বা স্প্যাম অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে হোল্ড/সাসপেন্ড হতে পারে।</li>
            <li><strong>ডাবল-এন্ট্রি এসক্রো নিয়ম:</strong> মার্কেটপ্লেসের সব লেনদেন <code>SUM(DEBIT) === SUM(CREDIT)</code> নীতিমালায় পরিচালিত হয়। অর্ডার অ্যাপ্রুভাল ছাড়া সেলার ফান্ড রিলিজ হয় না।</li>
            <li><strong>মেধাস্বত্ব (Intellectual Property):</strong> ডেলিভারি ও পেমেন্ট সম্পন্ন হলে কাস্টম কাজের স্বত্ব বায়ারের কাছে হস্তান্তরিত হয় এবং ডেভেলপাররা তাদের প্রকাশিত ওপেন-সোর্স SDK লাইব্রেরির লাইসেন্স (যেমন MIT) বজায় রাখেন।</li>
          </ol>
        </div>
      `;
      return;
    }

    // Refund & Escrow Policy
    box.innerHTML = `
      <div class="panel">
        <span class="pill pill-warn">💸 ESCROW & REFUND PROTECTION</span>
        <h2 style="margin:8px 0 12px;">💸 রিফান্ড ও ডিসপিউট সুরক্ষা নীতিমালা (Refund & Escrow Policy)</h2>
        <ul class="small" style="line-height:1.85;padding-left:20px;margin:0;">
          <li><strong>১০০% এসক্রো সুরক্ষা:</strong> নির্ধারিত সময়ের মধ্যে সেলার কাজ ডেলিভারি করতে ব্যর্থ হলে বা অর্ডারের শর্ত পূরণ না করলে বায়ার সম্পূর্ণ রিফান্ড পাওয়ার যোগ্য।</li>
          <li><strong>রিভিশন ও ডিসপিউট সমাধান:</strong> ডেলিভারির পর বায়ার অর্ডার রুমে রিভিশন চাইতে পারেন অথবা অ্যাডমিন ডিসপিউট ওপেন করতে পারেন—অ্যাডমিন উভয় পক্ষের প্রমাণ যাচাই করে ন্যায্য নিষ্পত্তি করবেন।</li>
          <li><strong>Shopify স্টোর ও ডিজিটাল পণ্য:</strong> ত্রুটিপূর্ণ বা অকার্যকর ডিজিটাল ফাইলের ক্ষেত্রে ৭ দিনের মধ্যে <code>asifgk.hacker@gmail.com</code>-এ অর্ডার নম্বরসহ জানালে দ্রুত রিপ্লেসমেন্ট বা রিফান্ড দেওয়া হয়।</li>
          <li><strong>উত্তোলন ও সেটেলমেন্ট:</strong> ভেরিফায়েড সেলাররা সর্বনিম্ন $10 ব্যালেন্স হলেই bKash, Nagad বা ব্যাংক অ্যাকাউন্টে উত্তোলন করতে পারবেন।</li>
        </ul>
      </div>
    `;
  }

  function handleLegalRoutes() {
    try {
      const sp = new URLSearchParams(window.location.search || "");
      const legal = (sp.get("legal") || "").toLowerCase();
      const tab = (sp.get("tab") || "").toLowerCase();
      if (tab === "about-legal" || legal) {
        activeSection = ["about", "manual", "privacy", "terms", "refund"].includes(legal) ? legal : "about";
        setTimeout(() => {
          if (typeof root.switchTab === "function") root.switchTab("about-legal");
          renderHub();
        }, 140);
      }
    } catch {}
  }

  function init() {
    const mount = $("aboutLegalRoot");
    if (mount) {
      mount.innerHTML = `
        <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <button class="btn btn-brand btn-sm" type="button" data-al-sec="about" onclick="OmniAboutLegal.openSection('about')">🏢 About Website</button>
          <button class="btn btn-outline btn-sm" type="button" data-al-sec="manual" onclick="OmniAboutLegal.openSection('manual')">📖 Web Manual (৮ অধ্যায়)</button>
          <button class="btn btn-outline btn-sm" type="button" data-al-sec="privacy" onclick="OmniAboutLegal.openSection('privacy')">🔒 Privacy Policy</button>
          <button class="btn btn-outline btn-sm" type="button" data-al-sec="terms" onclick="OmniAboutLegal.openSection('terms')">📜 Terms of Service</button>
          <button class="btn btn-outline btn-sm" type="button" data-al-sec="refund" onclick="OmniAboutLegal.openSection('refund')">💸 Refund & Escrow</button>
          <button class="btn btn-primary btn-sm" type="button" onclick="OmniAboutLegal.downloadOfflineHandbook()">📥 হ্যান্ডবুক ডাউনলোড</button>
          <button class="btn btn-outline btn-sm" type="button" onclick="window.print()">🖨️ প্রিন্ট</button>
        </div>
        <div id="aboutLegalBody"></div>
      `;
      renderHub();
    }
    handleLegalRoutes();
  }

  root.OmniAboutLegal = {
    init,
    openSection,
    renderHub,
    downloadOfflineHandbook
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
