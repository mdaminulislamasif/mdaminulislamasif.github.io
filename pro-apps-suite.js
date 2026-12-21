/**
 * ============================================================================
 * OMNIWORK — SUPER-ADVANCED DYNAMIC SVG GRAPHS, AUTOMATED GMAIL MAIL STUDIO,
 *            LIVE PRESENCE & NETWORKING/MARKETING/LEARNING APP SUITE (v21.0)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const PRESENCE_KEY = "omniwork_presence_status_v21";
  const NET_FEED_KEY = "omniwork_network_posts_v21";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  // ==================== 1. DYNAMIC INTERACTIVE SVG GRAPHS ====================
  let chartRange = "7d";
  const SERIES = {
    "7d": {
      labels: ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র"],
      revenue: [42, 68, 55, 92, 115, 104, 148],
      orders: [3, 5, 4, 7, 9, 8, 12]
    },
    "30d": {
      labels: ["সপ্তাহ ১", "সপ্তাহ ২", "সপ্তাহ ৩", "সপ্তাহ ৪", "চলতি"],
      revenue: [185, 260, 310, 420, 515],
      orders: [14, 19, 23, 31, 39]
    },
    all: {
      labels: ["অক্টো", "নভে", "ডিসে", "জানু", "ফেব্রু", "মার্চ"],
      revenue: [210, 340, 490, 620, 780, 960],
      orders: [18, 29, 41, 54, 68, 84]
    }
  };

  function renderDynamicGraphs() {
    const lineBox = $("proLineChartSvgWrap");
    const donutBox = $("proDonutChartSvgWrap");
    if (!lineBox) return;

    const base = SERIES[chartRange] || SERIES["7d"];
    const liveRev = Number(root.state?.adminOverview?.platformRevenueUsd || 55);
    const vals = base.revenue.map((v, i) => Math.round(v + (i === base.revenue.length - 1 ? liveRev * 0.4 : 0)));
    const maxV = Math.max(...vals, 100);
    const W = 540;
    const H = 195;
    const padX = 34;
    const padY = 22;
    const stepX = (W - padX * 2) / Math.max(1, vals.length - 1);

    const pts = vals.map((v, i) => {
      const x = padX + i * stepX;
      const y = H - padY - ((v / maxV) * (H - padY * 2));
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), v, label: base.labels[i], ord: base.orders[i] };
    });

    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;

    const gridLines = [0.25, 0.5, 0.75, 1].map((r) => {
      const gy = (H - padY - r * (H - padY * 2)).toFixed(1);
      return `<line x1="${padX}" y1="${gy}" x2="${W - padX}" y2="${gy}" stroke="rgba(148,163,184,0.16)" stroke-dasharray="4 4" />`;
    }).join("");

    const dots = pts.map((p) =>
      `<g class="svg-pt" style="cursor:pointer;" onmouseenter="OmniProSuite.showChartTip('${esc(p.label)}', ${p.v}, ${p.ord})">` +
      `<circle cx="${p.x}" cy="${p.y}" r="9" fill="rgba(16,185,129,0.16)" />` +
      `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#10b981" stroke="#ffffff" stroke-width="1.8" />` +
      `<text x="${p.x}" y="${H - 5}" text-anchor="middle" fill="#94a3b8" font-size="10.5">${esc(p.label)}</text>` +
      `</g>`
    ).join("");

    lineBox.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;" role="img" aria-label="Dynamic Revenue & Orders Graph">
        <defs>
          <linearGradient id="omniAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366f1" stop-opacity="0.45" />
            <stop offset="55%" stop-color="#10b981" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#10b981" stop-opacity="0.01" />
          </linearGradient>
          <linearGradient id="omniStrokeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#818cf8" />
            <stop offset="55%" stop-color="#10b981" />
            <stop offset="100%" stop-color="#06b6d4" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#omniAreaGrad)" />
        <path d="${linePath}" fill="none" stroke="url(#omniStrokeGrad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        ${dots}
      </svg>`;

    const last = pts[pts.length - 1];
    showChartTip(last.label, last.v, last.ord);

    // Live SVG Donut Chart (Category & Activity Mix)
    if (donutBox) {
      const gigsCount = Math.max(1, (root.state?.gigs || []).length);
      const jobsCount = Math.max(1, (root.state?.jobs || []).length);
      const ordersCount = Math.max(1, (root.state?.orders || []).length);
      const actsCount = Math.max(1, root.OmniActivity?.getAll?.().length || 12);
      const segments = [
        { label: "লাইভ গিগ", val: gigsCount, color: "#6366f1" },
        { label: "অর্ডার ও এসক্রো", val: ordersCount + 2, color: "#10b981" },
        { label: "খোলা জব", val: jobsCount + 1, color: "#06b6d4" },
        { label: "অ্যাক্টিভিটি", val: Math.min(18, actsCount), color: "#f59e0b" }
      ];
      const total = segments.reduce((s, x) => s + x.val, 0);
      const R = 52;
      const C = 2 * Math.PI * R;
      let offset = 0;
      const rings = segments.map((s) => {
        const len = (s.val / total) * C;
        const el = `<circle cx="72" cy="72" r="${R}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" stroke-linecap="round" />`;
        offset += len;
        return el;
      }).join("");

      const legend = segments.map((s) =>
        `<div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:5px;">` +
        `<span><span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${s.color};margin-right:6px;"></span>${esc(s.label)}</span>` +
        `<strong class="mono">${s.val}</strong></div>`
      ).join("");

      donutBox.innerHTML = `
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          <svg viewBox="0 0 144 144" style="width:136px;height:136px;flex-shrink:0;transform:rotate(-90deg);">
            <circle cx="72" cy="72" r="${R}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="14" />
            ${rings}
            <text x="72" y="76" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="800" transform="rotate(90 72 72)">${total}</text>
          </svg>
          <div style="flex:1;min-width:130px;">${legend}</div>
        </div>`;
    }
  }

  function showChartTip(label, revUsd, ordCnt) {
    const el = $("proChartTipBar");
    if (!el) return;
    const fx = Number(root.state?.fxRate || 120);
    el.innerHTML = `📅 <strong>${esc(label)}</strong> • ভলিউম: <strong style="color:var(--brand);">$${revUsd} (৳${(revUsd * fx).toLocaleString()})</strong> • অর্ডার: <strong>${ordCnt}টি</strong>`;
  }

  // ==================== 2. AUTOMATED WEBSITE, COMPANY & BUYER-SELLER MAIL STUDIO ====================
  const MAIL_TEMPLATES = {
    order_update: {
      mode: "NOTIFICATION",
      subject: "🛡️ আপনার প্রজেক্ট অর্ডার আপডেট — OmniWork Marketplace",
      message: "আসসালামু আলাইকুম,\nআপনার অর্ডারটির কাজ দারুণভাবে এগিয়ে চলছে। বিস্তারিত দেখতে ও লাইভ চ্যাট করতে এখনই অমনিওয়ার্ক অর্ডার রুমে লগইন করুন।\n\nধন্যবাদ,\nঅমনিওয়ার্ক টিম"
    },
    buyer_offer: {
      mode: "BUYER_SELLER",
      subject: "💼 প্রজেক্ট কাস্টম অফার ও আলোচনার আমন্ত্রণ — OmniWork",
      message: "হ্যালো,\nআপনার প্রজেক্টের রিকোয়ারমেন্ট দেখেছি। আমি ১০০% এসক্রো সুরক্ষার মাধ্যমে নির্ধারিত সময়ে কাজটি ডেলিভারি করতে প্রস্তুত। দয়া করে মার্কেটপ্লেসে রিপ্লাই দিন।"
    },
    company_notice: {
      mode: "COMPANY",
      subject: "🏢 অমনিওয়ার্ক অফিশিয়াল কোম্পানি নোটিশ ও নতুন ফিচার আপডেট",
      message: "প্রিয় মেম্বার,\nঅমনিওয়ার্ক গ্লোবাল মার্কেটপ্লেসে এখন ২৪/৭ অটোমেটিক ইমেইল নোটিফিকেশন, বিকাশ এসক্রো, লাইভ চ্যাট ও ২৮টি প্রফেশনাল হাব চালু আছে। আপনার ড্যাশবোর্ড ভিজিট করুন: https://asifgk.pages.dev"
    }
  };

  function applyMailTemplate(key) {
    const t = MAIL_TEMPLATES[key];
    if (!t) return;
    if ($("mailSendMode")) $("mailSendMode").value = t.mode;
    if ($("mailSendSubject")) $("mailSendSubject").value = t.subject;
    if ($("mailSendBody")) $("mailSendBody").value = t.message;
    toast("📝 প্রফেশনাল মেইল টেমপ্লেট বসানো হয়েছে!");
  }

  async function sendRealWebsiteMail() {
    const mode = $("mailSendMode")?.value || "BUYER_SELLER";
    const toEmail = ($("mailSendTo")?.value || "").trim().toLowerCase();
    const subject = ($("mailSendSubject")?.value || "").trim();
    const message = ($("mailSendBody")?.value || "").trim();
    const copyOwner = Boolean($("mailCopyOwnerChk")?.checked);
    const out = $("mailSendStatusOut");
    const btn = $("mailSendSubmitBtn");

    if (!root.state?.user) {
      toast("⚠️ ইমেইল পাঠাতে আগে লগইন করুন।");
      return root.openAuthModal?.("login");
    }
    if (!toEmail || !toEmail.includes("@")) {
      return toast("⚠️ সঠিক প্রাপকের ইমেইল ঠিকানা লিখুন (যেমন: client@gmail.com)।");
    }
    if (!subject || !message) {
      return toast("⚠️ ইমেইলের বিষয় এবং বার্তা লিখুন।");
    }
    if (btn) { btn.disabled = true; btn.textContent = "⏳ জিমেইল ব্রিজ দিয়ে পাঠানো হচ্ছে..."; }
    if (out) out.textContent = "⏳ আসল ইমেইল পাঠানো হচ্ছে...";
    try {
      const res = await api("/api/v1/mail/send", {
        method: "POST",
        body: JSON.stringify({ mode, toEmail, subject, message, copyOwner })
      });
      if (out) out.innerHTML = `<span style="color:var(--brand);font-weight:700;">${esc(res.message)}</span>`;
      toast(res.message);
      root.OmniActivity?.log?.("MESSAGE", `📧 ইমেইল পাঠানো হয়েছে → ${toEmail}`, `${subject} (${res.provider})`);
      loadSentMailLogs();
    } catch (e) {
      if (out) out.innerHTML = `<span style="color:var(--danger);">⚠️ ${esc(e.message)}</span>`;
      toast(`⚠️ ${e.message}`);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "📨 আসল ইমেইল পাঠাও →"; }
    }
  }

  async function loadSentMailLogs() {
    const box = $("mailSentLogsBox");
    if (!box) return;
    try {
      const d = await api("/api/v1/mail/logs");
      const logs = d.logs || [];
      box.innerHTML = logs.length
        ? logs.slice(0, 12).map((l) =>
            `<div class="item-row"><div><strong>${esc(l.title)}</strong><div class="small muted">${esc(l.detail)} • ${esc(new Date(l.created_at).toLocaleString("bn-BD"))}</div></div><span class="pill pill-green">SENT ✓</span></div>`
          ).join("")
        : `<p class="small muted" style="margin:0;">এখনো কোনো ইমেইল লগ নেই — উপরে থেকে প্রথম মেইল পাঠান!</p>`;
    } catch {
      box.innerHTML = `<p class="small muted" style="margin:0;">লগইন করলে পাঠানো সব ইমেইলের হিস্ট্রি এখানে দেখাবে।</p>`;
    }
  }

  // ==================== 3. LIVE USER PRESENCE & ACTIVITY STATUS ====================
  const PRESENCE_META = {
    online: { cls: "presence-online", label: "🟢 অনলাইন (কাজের জন্য প্রস্তুত)" },
    busy: { cls: "presence-busy", label: "🟡 ব্যস্ত (প্রজেক্টে আছি)" },
    away: { cls: "presence-away", label: "🌙 অ্যাওয়ে" },
    dnd: { cls: "presence-dnd", label: "🔴 ডু-নট-ডিস্টার্ব" }
  };

  function setPresenceStatus(status) {
    const st = PRESENCE_META[status] ? status : "online";
    try { localStorage.setItem(PRESENCE_KEY, st); } catch {}
    if ($("presenceSelect")) $("presenceSelect").value = st;
    const badge = $("presenceLiveBadge");
    if (badge) badge.innerHTML = `<span class="presence-dot ${PRESENCE_META[st].cls}"></span>${PRESENCE_META[st].label}`;
    // Broadcast heartbeat to Cloudflare Worker
    fetch("/api/v1/network/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: st })
    }).catch(() => {});
    root.OmniActivity?.log?.("ACCOUNT", `🟢 অ্যাক্টিভিটি স্ট্যাটাস: ${PRESENCE_META[st].label}`, "রিয়েল-টাইম নেটওয়ার্ক প্রেজেন্স আপডেট");
  }

  // ==================== 4. NETWORKING, MARKETING & LEARNING SKILL APPS ====================
  function openSkillApp(pane) {
    document.querySelectorAll("[data-skill-app-btn]").forEach((b) => {
      b.classList.toggle("btn-brand", b.dataset.skillAppBtn === pane);
      b.classList.toggle("btn-outline", b.dataset.skillAppBtn !== pane);
    });
    document.querySelectorAll("[data-skill-app-pane]").forEach((p) => {
      p.classList.toggle("hidden", p.dataset.skillAppPane !== pane);
    });
    if (pane === "networking") renderNetworkingApp();
    if (pane === "marketing") calcMarketingRoi();
    if (pane === "learning") renderSkillQuiz();
  }

  async function renderNetworkingApp() {
    const peopleBox = $("netPeopleGrid");
    const feedBox = $("netStatusFeedBox");
    if (peopleBox) {
      try {
        const d = await api("/api/v1/accounts/directory");
        const accs = (d.accounts || []).slice(0, 8);
        peopleBox.innerHTML = accs.map((a) => `
          <div class="item-row" style="flex-wrap:wrap;gap:8px;">
            <div>
              <span class="presence-dot presence-online"></span>
              <strong>${esc(a.fullName || a.username)}</strong> <span class="small muted">@${esc(a.username)}</span>
              <span class="pill pill-blue" style="margin-left:4px;font-size:10.5px;">${esc(a.role)}</span>
              <div class="small muted" style="margin-top:2px;">${esc(a.skills || a.bio || "Verified OmniWork Pro Member")}</div>
            </div>
            <div class="row-actions" style="gap:6px;">
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProSuite.followUser('${esc(a.username)}')">➕ ফলো</button>
              <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('messages');window.contactMarketplaceUser&&contactMarketplaceUser('${esc(a.username)}','নেটওয়ার্ক কানেক্ট')">💬 চ্যাট</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProSuite.openQuickMail('${esc(a.email || "")}','${esc(a.username)}')">📧 মেইল</button>
            </div>
          </div>`
        ).join("");
      } catch {
        peopleBox.innerHTML = `<p class="small muted">নেটওয়ার্ক মেম্বার লোড হচ্ছে...</p>`;
      }
    }
    if (feedBox) {
      let posts = [];
      try { posts = JSON.parse(localStorage.getItem(NET_FEED_KEY) || "[]"); } catch {}
      if (!posts.length) {
        posts = [
          { author: "asif_owner", text: "🚀 অমনিওয়ার্ক v21.0 লাইভ! এখন বায়ার-সেলার সরাসরি জিমেইল নোটিফিকেশন ও নেটওয়ার্কিং অ্যাপ চালু!", time: "আজ" },
          { author: "asif_dev", text: "🌐 Cloudflare 1.1.1.1 DNS ও ফুল-স্ট্যাক ওয়েব প্রজেক্টের জন্য নতুন স্লট ওপেন আছে — মেসেজ দিন!", time: "আজ" }
        ];
      }
      feedBox.innerHTML = posts.slice(0, 12).map((p) =>
        `<div class="item-row"><div><strong>@${esc(p.author)}</strong> <span class="small muted">• ${esc(p.time)}</span><div style="margin-top:3px;">${esc(p.text)}</div></div></div>`
      ).join("");
    }
  }

  async function followUser(username) {
    if (!root.state?.user) return root.openAuthModal?.("login");
    try {
      const r = await api("/api/v1/network/follow", { method: "POST", body: JSON.stringify({ targetUsername: username }) });
      toast(r.message || `✅ @${username}-কে ফলো করা হয়েছে!`);
    } catch (e) { toast(`⚠️ ${e.message}`); }
  }

  function postNetworkStatus() {
    const txt = ($("netPostInput")?.value || "").trim();
    if (!txt) return toast("⚠️ নেটওয়ার্ক আপডেট লিখুন।");
    let posts = [];
    try { posts = JSON.parse(localStorage.getItem(NET_FEED_KEY) || "[]"); } catch {}
    posts.unshift({ author: root.state?.user?.username || "guest_pro", text: txt, time: new Date().toLocaleTimeString("bn-BD") });
    try { localStorage.setItem(NET_FEED_KEY, JSON.stringify(posts.slice(0, 30))); } catch {}
    if ($("netPostInput")) $("netPostInput").value = "";
    renderNetworkingApp();
    toast("✅ আপনার নেটওয়ার্ক পোস্ট পাবলিশ হয়েছে!");
  }

  function openQuickMail(email, username) {
    root.switchTab?.("messages");
    setTimeout(() => {
      if ($("mailSendTo") && email && !email.endsWith(".local")) $("mailSendTo").value = email;
      if ($("mailSendSubject")) $("mailSendSubject").value = `💼 প্রজেক্ট আলোচনা — @${username}`;
      $("emailAutomationHubPanel")?.scrollIntoView({ behavior: "smooth" });
      $("mailSendTo")?.focus();
    }, 100);
  }

  // Marketing App: ROI / ROAS + Promo Generator
  function calcMarketingRoi() {
    const spend = Math.max(1, Number($("mktSpendUsd")?.value || 50));
    const clicks = Math.max(1, Number($("mktClicks")?.value || 250));
    const convPct = Math.max(0.5, Number($("mktConvPct")?.value || 4));
    const orderVal = Math.max(5, Number($("mktOrderVal")?.value || 60));
    const orders = Math.round((clicks * convPct) / 100);
    const revenue = orders * orderVal;
    const profit = revenue - spend;
    const roas = (revenue / spend).toFixed(2);
    if ($("mktRoiOut")) {
      $("mktRoiOut").innerHTML = `📈 সম্ভাব্য অর্ডার: <strong>${orders}টি</strong> • মোট সেল: <strong>$${revenue}</strong> • নেট প্রফিট: <strong style="color:${profit >= 0 ? "var(--brand)" : "var(--danger)"};">$${profit}</strong> • ROAS: <strong>${roas}x</strong>`;
    }
  }

  function generateMarketingCopy() {
    const gig = ($("mktGigTopic")?.value || "প্রফেশনাল ওয়েবসাইট ও Cloudflare DNS সেটআপ").trim();
    const out = $("mktCopyOut");
    if (!out) return;
    const copy = `🔥 ${gig} খুঁজছেন?\n✅ ১০০% ডাবল-এন্ট্রি এসক্রো সুরক্ষা\n✅ দ্রুত ডেলিভারি + লাইভ চ্যাট সাপোর্ট\n✅ বিকাশ, নগদ, Stripe ও PayPal পেমেন্ট\n👉 এখনই অর্ডার করুন: https://asifgk.pages.dev\n#Freelancing #Bangladesh #OmniWork #WebDev`;
    out.value = copy;
    navigator.clipboard?.writeText(copy).catch(() => {});
    toast("📣 মার্কেটিং প্রোমো পোস্ট তৈরি ও কপি হয়েছে!");
  }

  // Learning App: Interactive Skill Quiz
  const QUIZ_QS = [
    { q: "১. ফ্রিল্যান্স মার্কেটপ্লেসে বায়ারের টাকা নিরাপদ রাখার সেরা সিস্টেম কোনটি?", opts: ["সরাসরি অজানা পার্সোনাল ট্রান্সফার", "ডাবল-এন্ট্রি এসক্রো (Escrow)", "কাজের আগে পুরো টাকা খরচ করা"], ans: 1 },
    { q: "২. ওয়েবসাইটের ডোমেইনকে সার্ভার IP-তে পয়েন্ট করতে কোন DNS রেকর্ড লাগে?", opts: ["A বা CNAME রেকর্ড", "শুধু MP3 ফাইল", "CSS ফাইল"], ans: 0 },
    { q: "৩. ইমেইল যেন Spam-এ না গিয়ে সরাসরি Inbox-এ যায় তার জন্য কোন DNS রেকর্ড জরুরি?", opts: ["SPF, DKIM ও DMARC", "শুধু Favicon", "শুধু PNG লোগো"], ans: 0 },
    { q: "৪. SQL Injection থেকে ডাটাবেজ নিরাপদ রাখার সেরা উপায় কী?", opts: ["Prepared Statements (Parameterized Queries)", "পাসওয়ার্ড প্লেইন টেক্সটে রাখা", "সব ফাইল পাবলিক করা"], ans: 0 }
  ];

  function renderSkillQuiz() {
    const box = $("skillQuizBox");
    if (!box) return;
    box.innerHTML = QUIZ_QS.map((item, idx) => `
      <div class="item-row" style="flex-direction:column;align-items:stretch;gap:6px;">
        <strong>${esc(item.q)}</strong>
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
          ${item.opts.map((o, oi) => `<label class="toggle-chip" style="cursor:pointer;"><input type="radio" name="sq_${idx}" value="${oi}" /> ${esc(o)}</label>`).join("")}
        </div>
      </div>`
    ).join("");
  }

  function gradeSkillQuiz() {
    let score = 0;
    QUIZ_QS.forEach((item, idx) => {
      const picked = document.querySelector(`input[name="sq_${idx}"]:checked`);
      if (picked && Number(picked.value) === item.ans) score++;
    });
    const pct = Math.round((score / QUIZ_QS.length) * 100);
    if ($("skillQuizResult")) {
      $("skillQuizResult").innerHTML = `🎓 আপনার স্কিল টেস্ট স্কোর: <strong style="color:var(--brand);">${score}/${QUIZ_QS.length} (${pct}%)</strong> ${pct >= 75 ? "— 🏆 প্রো সার্টিফায়েড ব্যাজ অর্জিত!" : "— আরেকবার চেষ্টা করুন!"}`;
    }
    toast(`🎓 স্কিল টেস্ট সম্পন্ন: ${pct}%`);
  }

  function init() {
    document.querySelectorAll("[data-chart-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        chartRange = btn.dataset.chartRange || "7d";
        document.querySelectorAll("[data-chart-range]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDynamicGraphs();
      });
    });

    $("mailSendSubmitBtn")?.addEventListener("click", sendRealWebsiteMail);
    $("mailRefreshLogsBtn")?.addEventListener("click", loadSentMailLogs);
    $("presenceSelect")?.addEventListener("change", (e) => setPresenceStatus(e.target.value));
    $("hdrMailQuickBtn")?.addEventListener("click", () => {
      root.switchTab?.("messages");
      setTimeout(() => $("emailAutomationHubPanel")?.scrollIntoView({ behavior: "smooth" }), 90);
    });

    document.querySelectorAll("[data-skill-app-btn]").forEach((btn) => {
      btn.addEventListener("click", () => openSkillApp(btn.dataset.skillAppBtn));
    });
    $("netPostSubmitBtn")?.addEventListener("click", postNetworkStatus);
    ["mktSpendUsd", "mktClicks", "mktConvPct", "mktOrderVal"].forEach((id) => $(id)?.addEventListener("input", calcMarketingRoi));
    $("mktGenCopyBtn")?.addEventListener("click", generateMarketingCopy);
    $("skillQuizSubmitBtn")?.addEventListener("click", gradeSkillQuiz);

    const savedPresence = localStorage.getItem(PRESENCE_KEY) || "online";
    if ($("presenceSelect")) $("presenceSelect").value = savedPresence;
    const badge = $("presenceLiveBadge");
    if (badge && PRESENCE_META[savedPresence]) {
      badge.innerHTML = `<span class="presence-dot ${PRESENCE_META[savedPresence].cls}"></span>${PRESENCE_META[savedPresence].label}`;
    }

    renderDynamicGraphs();
    calcMarketingRoi();
    renderSkillQuiz();
    setTimeout(loadSentMailLogs, 900);
  }

  root.OmniProSuite = {
    renderGraphs: renderDynamicGraphs,
    showChartTip,
    applyMailTemplate,
    sendMail: sendRealWebsiteMail,
    setPresence: setPresenceStatus,
    openSkillApp,
    followUser,
    openQuickMail
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
