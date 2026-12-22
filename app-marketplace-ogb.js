/**
 * ============================================================================
 * OMNIWORK WORKSPACE MARKETPLACE — FULL GOOGLE WORKSPACE MARKETPLACE POWER (v31.0)
 * Mirrors https://workspace.google.com/marketplace (?pann=ogb):
 *  - Real Cloudflare D1 Backend: Admin Domain Install + Individual User Install
 *  - "Works With" Integration Facets (Gmail, Docs, Store, AI, Cloud D1, Escrow)
 *  - Full App Listing Detail Modal (#wsAppDetailModal) with Verified Badge,
 *    OAuth Permission Scopes Audit, Real D1 User Reviews & 1–5★ Rating Form
 *  - Developer App Console wired to live Cloudflare D1 (workspace_marketplace_apps)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const ACTOR_KEY = "omniwork_ws_actor_key_v31";
  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeCat = "ALL";
  let activeWorksWith = "ALL";
  let activeSort = "POPULAR";
  let ogbContext = false;
  let d1State = { customApps: [], installCounts: {}, activeInstalls: [], reviewStats: {} };
  let activeModalAppId = null;

  const CORE_APPS = [
    { id: "shopify-pro", name: "Shopify-Pro Commerce Engine", dev: "OmniWork Flagship", icon: "🛒", color: "#10b981", cat: "Commerce & Payments", worksWith: ["Store", "Gmail", "Escrow"], scopes: ["store.products.manage", "gmail.invoice.send", "ledger.double_entry"], pricing: "FREE", rating: 4.9, installsBase: 184200, featured: true, tab: "shopify-store", desc: "সম্পূর্ণ Shopify Plus স্টোরফ্রন্ট, স্লাইড কার্ট, কুপন, ডাবল-এন্ট্রি চেকআউট ও ফুলফিলমেন্ট।" },
    { id: "jarvis-ai", name: "JARVIS-AI Automation & Power Book", dev: "Asif AI Labs", icon: "🤖", color: "#38bdf8", cat: "AI & Automation", worksWith: ["AI", "Gmail", "Cloud D1", "Docs"], scopes: ["edge.automate.run", "gmail.brief.send", "docs.vault.write"], pricing: "FREE", rating: 4.9, installsBase: 210500, featured: true, tab: "jarvis-powerbook", desc: "Cloudflare Edge অটোমেশন, Python স্ক্রিপ্ট জেনারেটর, World AI ১০ + Google ১২ টুল ও পাওয়ার বুক।" },
    { id: "google-search", name: "Google-Power Omni-Search & AI", dev: "OmniWork Core", icon: "🔍", color: "#4285f4", cat: "AI & Automation", worksWith: ["AI", "Cloud D1", "Store", "Docs"], scopes: ["search.federated.read", "ai.overview.generate"], pricing: "FREE", rating: 5.0, installsBase: 320900, featured: true, tab: "google-search", desc: "প্যারালাল D1 সার্চ, AI Overview, ক্যালকুলেটর, কারেন্সি, 1.1.1.1 DNS ও উইকিপিডিয়া গ্রাফ।" },
    { id: "youtube-db", name: "YouTube-Scale TubeDB Studio", dev: "OmniWork Media", icon: "▶️", color: "#ef4444", cat: "Media & Video", worksWith: ["Cloud D1", "AI"], scopes: ["tube.videos.publish", "tube.comments.write", "tube.subs.manage"], pricing: "FREE", rating: 4.9, installsBase: 145600, featured: true, tab: "youtube-db", desc: "৫-টেবিল রিলেশনাল YouTube D1 ডাটাবেজ, লাইভ ভিডিও প্লেয়ার, শর্টস, সাবস্ক্রিপশন ও SQL স্কিমা।" },
    { id: "sdk-factory", name: "12-SDK Master Library Factory", dev: "OmniWork Dev", icon: "📚", color: "#6366f1", cat: "Developer & SDK", worksWith: ["Cloud D1", "Docs"], scopes: ["libraries.registry.read", "libraries.registry.publish"], pricing: "FREE", rating: 4.9, installsBase: 112300, featured: false, tab: "libraries", desc: "১২টি প্রোডাকশন JS, Python, CSS ও SQL লাইব্রেরি, লাইভ স্যান্ডবক্স ও D1 কাস্টম রেজিস্ট্রি।" },
    { id: "hermes-ai", name: "Hermes Multi-Agent AI Studio", dev: "OmniWork AI", icon: "🪽", color: "#a855f7", cat: "AI & Automation", worksWith: ["AI", "Gmail", "Docs"], scopes: ["ai.agents.chat", "gmail.compose", "gigs.draft"], pricing: "FREE", rating: 4.8, installsBase: 168400, featured: false, tab: "hermes", desc: "৬ স্পেশালিস্ট AI এজেন্ট, Gemini/Groq/OpenAI রাউটার, ভয়েস ও ১-ক্লিক গিগ/ইমেইল ব্রিজ।" },
    { id: "freelance-hub", name: "Fiverr + Upwork Escrow Market", dev: "OmniWork Core", icon: "🛍️", color: "#059669", cat: "Commerce & Payments", worksWith: ["Escrow", "Gmail", "Cloud D1"], scopes: ["marketplace.orders", "escrow.double_entry"], pricing: "FREE", rating: 4.9, installsBase: 290100, featured: false, tab: "explore", desc: "গিগ শপ, জব বোর্ড, প্রপোজাল বিডিং ও শতভাগ ব্যালেন্সড ডাবল-এন্ট্রি এসক্রো ভল্ট।" },
    { id: "antigravity-fx", name: "Antigravity 60fps Motion Engine", dev: "OmniWork UI", icon: "✨", color: "#8b5cf6", cat: "Productivity", worksWith: ["AI"], scopes: ["ui.motion.toggle"], pricing: "FREE", rating: 4.9, installsBase: 98400, featured: false, action: () => root.OmniAntigravityFX && root.OmniAntigravityFX.toggle(), desc: "ওয়েটলেস অ্যান্টি-গ্র্যাভিটি পার্টিকেল, কার্সার স্পটলাইট, ম্যাগনেটিক বাটন ও অরোরা টাইপোগ্রাফি।" },
    { id: "dns-1111", name: "Cloudflare 1.1.1.1 Live DNS Lab", dev: "OmniWork Cloud", icon: "🌐", color: "#06b6d4", cat: "Security & Cloud", worksWith: ["Cloud D1"], scopes: ["dns.doh.resolve"], pricing: "FREE", rating: 4.8, installsBase: 84200, featured: false, tab: "dns", desc: "রিয়েল-টাইম A/AAAA/MX/TXT/NS রেকর্ড লুকআপ ও ২-লেয়ার সরাসরি DoH ফেইলওভার।" },
    { id: "card-bkash", name: "PCI-Safe Visa/MasterCard & bKash", dev: "FinTech BD", icon: "💳", color: "#ec4899", cat: "Commerce & Payments", worksWith: ["Escrow", "Store", "Gmail"], scopes: ["payments.tokenized", "gmail.receipt.send"], pricing: "FREE", rating: 4.9, installsBase: 176800, featured: false, action: () => root.OmniCardPay && root.OmniCardPay.open(), desc: "১৭টি পেমেন্ট রেইল, Luhn টোকেনাইজার, ৩D কার্ড প্রিভিউ ও ভেরিফায়েড বিকাশ পেমেন্ট।" },
    { id: "docs-vault", name: "Cloudflare D1 Document Vault", dev: "OmniWork Cloud", icon: "📄", color: "#f59e0b", cat: "Productivity", worksWith: ["Docs", "Cloud D1"], scopes: ["docs.read", "docs.upload"], pricing: "FREE", rating: 4.8, installsBase: 74500, featured: false, tab: "documents", desc: "ফাইল আপলোড, লাইভ প্রিভিউ ও নিরাপদ ডাউনলোড—সব অফিশিয়াল ডকুমেন্ট D1 ক্লাউডে।" },
    { id: "sql-cyber", name: "Wireshark, SQL & Forensics Lab", dev: "BlueTeam BD", icon: "🛡️", color: "#ef4444", cat: "Security & Cloud", worksWith: ["Cloud D1"], scopes: ["security.audit.read", "sql.studio.query"], pricing: "FREE", rating: 4.9, installsBase: 92100, featured: false, tab: "sql-studio", desc: "MySQL 8.0 স্টুডিও, ব্লু-টিম YARA ভ্যালিডেটর, SHA-256 ফাইল চেকার ও SOC লগ অ্যানালাইজার।" },
    { id: "live-chat", name: "Buyer ↔ Seller Live Messaging", dev: "OmniWork Core", icon: "💬", color: "#14b8a6", cat: "Productivity", worksWith: ["Gmail", "Escrow"], scopes: ["messages.send", "gmail.notify"], pricing: "FREE", rating: 4.8, installsBase: 138300, featured: false, tab: "messages", desc: "রিয়েল-টাইম ডাইরেক্ট মেসেজিং, অনলাইন স্ট্যাটাস ও অটোমেটিক Gmail নোটিফিকেশন।" },
    { id: "all-hubs-28", name: "28 Master Hubs Super Center", dev: "OmniWork Core", icon: "🏛️", color: "#6366f1", cat: "Productivity", worksWith: ["Docs", "Store", "Cloud D1"], scopes: ["hubs.workspace.access"], pricing: "FREE", rating: 4.9, installsBase: 119200, featured: false, tab: "all-hubs", desc: "API টেস্টার, ইনভয়েস জেনারেটর, GitHub DevOps মনিটর, অ্যাফিলিয়েট ও হেল্পডেস্ক একসাথে।" },
    { id: "skill-academy", name: "Creator Skill Tree Academy", dev: "OmniWork Edu", icon: "🎓", color: "#eab308", cat: "Productivity", worksWith: ["Docs", "AI"], scopes: ["academy.progress.save"], pricing: "FREE", rating: 4.8, installsBase: 67900, featured: false, tab: "academy", desc: "ফাইভার, ওয়েব ডিজাইন, ডেভেলপমেন্ট ও ক্রিয়েটর ক্যারিয়ারের ধাপে-ধাপে লার্নিং পাথ।" },
    { id: "owner-command", name: "Owner Full Control Command", dev: "OmniWork Admin", icon: "👑", color: "#f59e0b", cat: "Security & Cloud", worksWith: ["Gmail", "Cloud D1", "Escrow"], scopes: ["admin.domain.manage", "admin.users.control"], pricing: "PRO", rating: 5.0, installsBase: 52400, featured: false, tab: "owner-control", desc: "মালিকের সম্পূর্ণ ইউজার, বিকাশ, OAuth ও রেভিনিউ ম্যানেজমেন্ট কমান্ড সেন্টার।" }
  ];

  function getActorKey() {
    try {
      let k = localStorage.getItem(ACTOR_KEY);
      if (!k) { k = "ws_" + Math.random().toString(36).slice(2, 10); localStorage.setItem(ACTOR_KEY, k); }
      return k;
    } catch { return "ws_guest"; }
  }

  function getAllApps() {
    const custom = (d1State.customApps || []).map((c) => ({
      id: c.id,
      name: c.name,
      dev: c.dev || "Community Developer",
      icon: c.icon || "🧩",
      color: c.color || "#4285f4",
      cat: c.cat || "Productivity",
      worksWith: Array.isArray(c.worksWith) ? c.worksWith : ["Workspace"],
      scopes: Array.isArray(c.scopes) ? c.scopes : ["profile.read"],
      pricing: c.pricing || "FREE",
      rating: 5.0,
      installsBase: Number(c.installs_count || 1),
      featured: false,
      launchUrl: c.launch_url || "",
      desc: c.description || "",
      isCommunity: true
    }));
    return [...CORE_APPS, ...custom].map((a) => {
      const liveInst = Number(d1State.installCounts?.[a.id] || 0);
      const rev = d1State.reviewStats?.[a.id];
      const modes = (d1State.activeInstalls || []).filter((x) => x.app_id === a.id).map((x) => x.install_mode);
      return {
        ...a,
        totalInstalls: a.installsBase + liveInst,
        liveRating: rev ? rev.avg : a.rating,
        reviewCount: rev ? rev.count : 0,
        isIndividualInstalled: modes.includes("INDIVIDUAL"),
        isAdminDomainInstalled: modes.includes("ADMIN_DOMAIN")
      };
    });
  }

  function fmtInstalls(n) {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M+`;
    if (n >= 1000) return `${Math.round(n / 1000)}K+`;
    return String(n);
  }

  async function syncD1() {
    try {
      const r = await fetch(`${API_BASE}/api/v1/workspace/apps?actorKey=${encodeURIComponent(getActorKey())}`);
      const d = await r.json();
      if (r.ok && d.ok) {
        d1State = d;
      }
    } catch {}
    renderMarketplace();
  }

  async function toggleInstall(appId, installMode = "INDIVIDUAL") {
    try {
      const r = await fetch(`${API_BASE}/api/v1/workspace/install`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId, actorKey: getActorKey(), installMode })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(d.message);
        await syncD1();
        if (activeModalAppId === appId) openAppDetail(appId);
      }
    } catch {}
  }

  function launchApp(appId) {
    const app = getAllApps().find((a) => a.id === appId);
    if (!app) return;
    closeAppDetail();
    if (typeof app.action === "function") { app.action(); return; }
    if (app.launchUrl && /^https?:\/\//i.test(app.launchUrl)) { window.open(app.launchUrl, "_blank", "noopener"); return; }
    if (app.tab && typeof root.switchTab === "function") {
      root.switchTab(app.tab);
      toast(`🚀 ${app.name} ওপেন হয়েছে!`);
    }
  }

  async function openAppDetail(appId) {
    const app = getAllApps().find((a) => a.id === appId);
    const modal = $("wsAppDetailModal");
    const body = $("wsAppDetailBody");
    if (!app || !modal || !body) return;
    activeModalAppId = appId;
    modal.classList.remove("hidden");

    let reviews = [];
    try {
      const r = await fetch(`${API_BASE}/api/v1/workspace/reviews?appId=${encodeURIComponent(appId)}`);
      const d = await r.json();
      if (r.ok && Array.isArray(d.reviews)) reviews = d.reviews;
    } catch {}

    body.innerHTML = `
      <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:14px;">
        <span style="width:64px;height:64px;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;font-size:32px;background:${app.color}22;border:1.5px solid ${app.color}66;">${app.icon}</span>
        <div style="flex:1;min-width:220px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="pill pill-blue">✓ Verified by OmniWork</span>
            <span class="pill pill-outline">${esc(app.cat)}</span>
            <span class="pill pill-green">${esc(app.pricing)}</span>
          </div>
          <h2 style="margin:2px 0;">${esc(app.name)}</h2>
          <div class="small muted">By <strong>${esc(app.dev)}</strong> • ⭐ ${app.liveRating} (${app.reviewCount} D1 রিভিউ) • 📥 ${fmtInstalls(app.totalInstalls)} ইনস্টল</div>
        </div>
      </div>

      <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="btn btn-brand" type="button" onclick="OmniAppMarketplace.toggleInstall('${esc(app.id)}','ADMIN_DOMAIN')">${app.isAdminDomainInstalled ? "✅ ডোমেইন-ওয়াইড ইনস্টলড (সরাও)" : "🏢 Admin Install (পুরো ডোমেইন)"}</button>
        <button class="btn btn-primary" type="button" onclick="OmniAppMarketplace.toggleInstall('${esc(app.id)}','INDIVIDUAL')">${app.isIndividualInstalled ? "✅ ইনস্টলড (আনইনস্টল)" : "👤 Individual Install"}</button>
        <button class="btn btn-outline" type="button" onclick="OmniAppMarketplace.launchApp('${esc(app.id)}')">🚀 অ্যাপ ওপেন করুন</button>
      </div>

      <div class="two-col" style="margin-bottom:14px;">
        <div class="panel" style="padding:12px;">
          <strong style="font-size:13px;">🔗 Works With (ইন্টিগ্রেশনসমূহ)</strong>
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-top:8px;">
            ${(app.worksWith || []).map((w) => `<span class="pill pill-blue">✓ Works with ${esc(w)}</span>`).join("")}
          </div>
          <p class="small" style="margin:10px 0 0;line-height:1.6;">${esc(app.desc)}</p>
        </div>
        <div class="panel" style="padding:12px;">
          <strong style="font-size:13px;">🔐 OAuth ও সিকিউরিটি পারমিশন স্কোপস</strong>
          <ul class="small muted" style="margin:8px 0 0;padding-left:18px;line-height:1.65;">
            ${(app.scopes || []).map((sc) => `<li><code>${esc(sc)}</code></li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="panel" style="padding:14px;">
        <h3 class="panel-title">⭐ ইউজার রিভিউ ও রেটিং (Cloudflare D1 Live)</h3>
        <div class="row-actions" style="gap:6px;margin-bottom:10px;flex-wrap:wrap;">
          <input id="wsRevAuthor" type="text" value="@asif_reviewer" style="max-width:140px;" />
          <select id="wsRevStars" style="max-width:110px;">
            <option value="5">⭐⭐⭐⭐⭐ (5)</option>
            <option value="4">⭐⭐⭐⭐ (4)</option>
            <option value="3">⭐⭐⭐ (3)</option>
          </select>
          <input id="wsRevComment" type="text" placeholder="এই অ্যাপটি সম্পর্কে আপনার মতামত লিখুন..." style="flex:1;min-width:180px;" />
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniAppMarketplace.submitReview('${esc(app.id)}')">রিভিউ দিন</button>
        </div>
        <div class="stack-list">
          ${reviews.map((rv) => `<div class="panel" style="padding:9px 12px;"><div class="small"><strong>${esc(rv.reviewer)}</strong> • ${"⭐".repeat(rv.rating || 5)}</div><div class="small muted" style="margin-top:3px;">${esc(rv.comment)}</div></div>`).join("") || `<div class="small muted">এখনো কোনো রিভিউ নেই — প্রথম রিভিউটি আপনিই দিন!</div>`}
        </div>
      </div>
    `;
  }

  function closeAppDetail() {
    const m = $("wsAppDetailModal");
    if (m) m.classList.add("hidden");
    activeModalAppId = null;
  }

  async function submitReview(appId) {
    const reviewer = ($("wsRevAuthor")?.value || "@user").trim();
    const rating = Number($("wsRevStars")?.value || 5);
    const comment = ($("wsRevComment")?.value || "").trim();
    if (comment.length < 2) { toast("⚠️ রিভিউ লিখুন।"); return; }
    try {
      const r = await fetch(`${API_BASE}/api/v1/workspace/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId, reviewer, rating, comment })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(d.message);
        await syncD1();
        openAppDetail(appId);
      }
    } catch {}
  }

  async function publishWorkspaceApp() {
    const name = ($("ogbSubName")?.value || "").trim();
    const dev = ($("ogbSubDev")?.value || "Asif Workspace Labs").trim();
    const cat = ($("ogbSubCat")?.value || "Productivity").trim();
    const worksWith = ($("ogbSubWorksWith")?.value || "Gmail, Docs, AI").trim();
    const launchUrl = ($("ogbSubUrl")?.value || "").trim();
    const description = ($("ogbSubDesc")?.value || "").trim();
    const msg = $("ogbSubStatus");
    if (name.length < 2) { if (msg) msg.textContent = "⚠️ অ্যাপের নাম লিখুন।"; return; }
    if (msg) msg.textContent = "⏳ Cloudflare D1 Workspace Marketplace-এ পাবলিশ হচ্ছে...";
    try {
      const r = await fetch(`${API_BASE}/api/v1/workspace/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, dev, cat, worksWith, launchUrl, description })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        if (msg) msg.textContent = d.message;
        toast(d.message);
        await syncD1();
      } else if (msg) {
        msg.textContent = `❌ ${d.error || "ত্রুটি"}`;
      }
    } catch (e) {
      if (msg) msg.textContent = `❌ ${e?.message || e}`;
    }
  }

  function renderMarketplace() {
    const box = $("appMarketplaceBody");
    if (!box) return;
    const allApps = getAllApps();
    const q = String($("ogbSearchInput")?.value || "").trim().toLowerCase();
    const cats = ["ALL", "AI & Automation", "Commerce & Payments", "Developer & SDK", "Media & Video", "Security & Cloud", "Productivity"];
    const worksList = ["ALL", "Gmail", "AI", "Store", "Docs", "Cloud D1", "Escrow"];

    let list = allApps.filter((a) => {
      const okCat = activeCat === "ALL" || a.cat === activeCat;
      const okW = activeWorksWith === "ALL" || (a.worksWith || []).includes(activeWorksWith);
      const okQ = !q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q) || a.cat.toLowerCase().includes(q) || a.dev.toLowerCase().includes(q);
      return okCat && okW && okQ;
    });

    if (activeSort === "INSTALLED") list = list.filter((a) => a.isIndividualInstalled || a.isAdminDomainInstalled);
    else if (activeSort === "ADMIN") list = list.filter((a) => a.isAdminDomainInstalled);
    else if (activeSort === "TOP_RATED") list = [...list].sort((a, b) => b.liveRating - a.liveRating);

    const installedCount = allApps.filter((a) => a.isIndividualInstalled || a.isAdminDomainInstalled).length;

    box.innerHTML = `
      <div class="panel" style="padding:18px;margin-bottom:14px;border-color:rgba(66,133,244,0.48);background:linear-gradient(135deg,rgba(66,133,244,0.13),rgba(16,185,129,0.09),rgba(168,85,247,0.08));">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="pill pill-blue">✓ GOOGLE WORKSPACE MARKETPLACE POWER • ?pann=ogb</span>
            <h2 style="margin:6px 0 2px;font-size:21px;">🧩 OmniWork Workspace Marketplace</h2>
            <div class="small muted">Admin Domain-Wide Install, Individual Install, Works-With ইন্টিগ্রেশন, OAuth স্কোপ অডিট ও লাইভ Cloudflare D1 রিভিউ!</div>
          </div>
          <div class="row-actions" style="gap:6px;">
            <span class="pill pill-green">☁️ D1 সক্রিয় ইনস্টল: ${installedCount}</span>
            <button class="btn btn-outline btn-sm" type="button" onclick="navigator.clipboard?.writeText(location.origin + '/marketplace?pann=ogb');showToast('🔗 /marketplace?pann=ogb লিংক কপি হয়েছে!')">🔗 লিংক কপি</button>
          </div>
        </div>
        <div class="row-actions" style="gap:8px;flex-wrap:wrap;">
          <input id="ogbSearchInput" type="text" value="${esc(q)}" placeholder="🔍 অ্যাপ, প্লাগইন, Gmail, AI, Shopify বা ডেভেলপার খুঁজুন..." style="flex:1;min-width:230px;padding:10px 14px;border-radius:999px;" oninput="OmniAppMarketplace.renderMarketplace()" />
          <select id="ogbSortSelect" onchange="OmniAppMarketplace.setSort(this.value)" style="max-width:190px;">
            <option value="POPULAR" ${activeSort === "POPULAR" ? "selected" : ""}>🔥 জনপ্রিয় সব অ্যাপ</option>
            <option value="TOP_RATED" ${activeSort === "TOP_RATED" ? "selected" : ""}>⭐ সেরা রেটিং</option>
            <option value="INSTALLED" ${activeSort === "INSTALLED" ? "selected" : ""}>✅ আমার ইনস্টলড</option>
            <option value="ADMIN" ${activeSort === "ADMIN" ? "selected" : ""}>🏢 Admin Domain Installed</option>
          </select>
        </div>
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-top:10px;">
          <span class="small muted" style="font-weight:700;">Works with:</span>
          ${worksList.map((w) => `<button class="filter-chip ${activeWorksWith === w ? "active" : ""}" type="button" onclick="OmniAppMarketplace.setWorksWith('${esc(w)}')">${w === "ALL" ? "সব" : esc(w)}</button>`).join("")}
        </div>
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-top:8px;">
          ${cats.map((c) => `<button class="filter-chip ${activeCat === c ? "active" : ""}" type="button" onclick="OmniAppMarketplace.setCat('${esc(c)}')">${esc(c)}</button>`).join("")}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin-bottom:16px;">
        ${list
          .map((a) => `
            <div class="panel" style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;border-color:${a.isAdminDomainInstalled ? "#4285f4" : a.isIndividualInstalled ? "rgba(16,185,129,0.5)" : "var(--border)"};">
              <div style="cursor:pointer;" onclick="OmniAppMarketplace.openAppDetail('${esc(a.id)}')">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                  <span style="width:46px;height:46px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:23px;background:${a.color}22;border:1px solid ${a.color}55;flex-shrink:0;">${a.icon}</span>
                  <div style="min-width:0;">
                    <strong style="font-size:14px;display:block;">${esc(a.name)}</strong>
                    <div class="small muted" style="font-size:11px;">${esc(a.dev)} ✓ • ⭐ ${a.liveRating} • ${fmtInstalls(a.totalInstalls)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;">
                  ${a.featured ? `<span class="pill pill-blue" style="font-size:10px;">★ Editor's Choice</span>` : ""}
                  ${a.isAdminDomainInstalled ? `<span class="pill pill-blue" style="font-size:10px;">🏢 Domain Installed</span>` : ""}
                  ${a.isIndividualInstalled ? `<span class="pill pill-green" style="font-size:10px;">✓ Installed</span>` : ""}
                  ${(a.worksWith || []).slice(0, 3).map((w) => `<span class="pill pill-outline" style="font-size:9.5px;">${esc(w)}</span>`).join("")}
                </div>
                <p class="small muted" style="margin:0;line-height:1.5;">${esc(a.desc)}</p>
              </div>
              <div class="row-actions" style="gap:6px;">
                <button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniAppMarketplace.openAppDetail('${esc(a.id)}')">📋 ডিটেইলস ও ইনস্টল</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniAppMarketplace.launchApp('${esc(a.id)}')">🚀 ওপেন</button>
              </div>
            </div>`)
          .join("")}
      </div>

      <div class="panel" style="border-color:rgba(66,133,244,0.4);">
        <h3 class="panel-title">🛠️ Google Workspace Developer Console — নতুন অ্যাপ পাবলিশ করুন (D1 Live)</h3>
        <div class="field-grid-2" style="margin-bottom:8px;">
          <label class="field">অ্যাপের নাম *<input id="ogbSubName" type="text" placeholder="যেমন: Smart Invoice & Gmail CRM" /></label>
          <label class="field">ডেভেলপার / অর্গানাইজেশন<input id="ogbSubDev" type="text" value="Asif Workspace Labs" /></label>
          <label class="field">ক্যাটাগরি
            <select id="ogbSubCat"><option>AI & Automation</option><option>Commerce & Payments</option><option>Developer & SDK</option><option>Media & Video</option><option>Security & Cloud</option><option>Productivity</option></select>
          </label>
          <label class="field">Works With (কমা দিয়ে)<input id="ogbSubWorksWith" type="text" value="Gmail, Docs, AI" /></label>
        </div>
        <div class="field-grid-2" style="margin-bottom:8px;">
          <label class="field">অ্যাপ URL (ঐচ্ছিক)<input id="ogbSubUrl" type="text" placeholder="https://..." /></label>
          <label class="field">সংক্ষিপ্ত বিবরণ<input id="ogbSubDesc" type="text" placeholder="অ্যাপটি কী কাজ করে..." /></label>
        </div>
        <div class="row-actions" style="justify-content:space-between;">
          <span id="ogbSubStatus" class="small" style="color:var(--brand);font-weight:700;"></span>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniAppMarketplace.publishWorkspaceApp()">🚀 Workspace Marketplace-এ পাবলিশ</button>
        </div>
      </div>
    `;
  }

  function handleUrlQueryRoute() {
    try {
      const sp = new URLSearchParams(window.location.search || "");
      const pann = (sp.get("pann") || "").toLowerCase();
      const tab = (sp.get("tab") || "").toLowerCase();
      if (pann === "ogb") ogbContext = true;
      const target = tab || (pann === "ogb" ? "app-marketplace" : "");
      if (target && typeof root.switchTab === "function") {
        setTimeout(() => {
          root.switchTab(target);
          if (ogbContext) toast("🧩 Workspace Marketplace (?pann=ogb) ওপেন হয়েছে!");
        }, 120);
      }
    } catch {}
  }

  function openOgbMarketplace() {
    if (typeof root.switchTab === "function") root.switchTab("app-marketplace");
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("pann", "ogb");
      u.searchParams.set("tab", "app-marketplace");
      window.history.replaceState({}, "", u.toString());
    } catch {}
    renderMarketplace();
  }

  function init() {
    const mount = $("appMarketplaceRoot");
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 700));
    const mountUi = () => {
      if (mount && !$("appMarketplaceBody")) {
        mount.innerHTML = `<div id="appMarketplaceBody"></div>`;
        renderMarketplace();
      }
    };
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "app-marketplace") {
        mountUi();
        syncD1();
      }
    });
    handleUrlQueryRoute();
    if (document.getElementById("tab-app-marketplace")?.classList.contains("active")) {
      mountUi();
      syncD1();
    } else {
      idle(mountUi);
    }
  }

  root.OmniAppMarketplace = {
    init,
    syncD1,
    renderMarketplace,
    toggleInstall,
    launchApp,
    openAppDetail,
    closeAppDetail,
    submitReview,
    publishWorkspaceApp,
    openOgbMarketplace,
    setCat(c) { activeCat = c; renderMarketplace(); },
    setWorksWith(w) { activeWorksWith = w; renderMarketplace(); },
    setSort(s) { activeSort = s; renderMarketplace(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
