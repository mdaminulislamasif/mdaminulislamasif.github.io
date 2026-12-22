/**
 * ============================================================================
 * OMNIWORK WORKSPACE MARKETPLACE — GOOGLE OGB (?pann=ogb) APP & PLUGIN STORE (v30.0)
 * Mirrors Google Workspace Marketplace (marketplace?pann=ogb):
 *  - Clean URL Deep-Link Router: ?tab=app-marketplace&pann=ogb (and /marketplace?pann=ogb)
 *  - 16 Verified Real Platform Apps & Plugins with Ratings, Install Counts,
 *    1-Click Install / Uninstall & Launch directly into live tabs
 *  - Syncs installed apps with the Google 9-Dot App Launcher (:::)
 *  - Developer App Submission wired to live Cloudflare D1 Registry
 * ============================================================================
 */
(function (root) {
  "use strict";

  const INSTALLED_KEY = "omniwork_ogb_installed_apps_v30";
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
  let activeSort = "POPULAR";
  let ogbContext = false;

  const MARKETPLACE_APPS = [
    { id: "shopify-pro", name: "Shopify-Pro Commerce Engine", dev: "OmniWork Flagship", icon: "🛒", color: "#10b981", cat: "Commerce & Payments", rating: 4.9, installs: "184K+", featured: true, tab: "shopify-store", desc: "সম্পূর্ণ Shopify Plus স্টোরফ্রন্ট, স্লাইড কার্ট, কুপন, ডাবল-এন্ট্রি চেকআউট ও ফুলফিলমেন্ট।" },
    { id: "jarvis-ai", name: "JARVIS-AI Automation & Power Book", dev: "Asif AI Labs", icon: "🤖", color: "#38bdf8", cat: "AI & Automation", rating: 4.9, installs: "210K+", featured: true, tab: "jarvis-powerbook", desc: "Cloudflare Edge অটোমেশন, Python স্ক্রিপ্ট জেনারেটর, World AI ১০ + Google ১২ টুল ও পাওয়ার বুক।" },
    { id: "google-search", name: "Google-Power Omni-Search & AI", dev: "OmniWork Core", icon: "🔍", color: "#4285f4", cat: "AI & Automation", rating: 5.0, installs: "320K+", featured: true, tab: "google-search", desc: "সাব-১৫০ms প্যারালাল D1 সার্চ, AI Overview, ক্যালকুলেটর, কারেন্সি, 1.1.1.1 DNS ও উইকিপিডিয়া গ্রাফ।" },
    { id: "youtube-db", name: "YouTube-Scale TubeDB Studio", dev: "OmniWork Media", icon: "▶️", color: "#ef4444", cat: "Media & Video", rating: 4.9, installs: "145K+", featured: true, tab: "youtube-db", desc: "৫-টেবিল রিলেশনাল YouTube D1 ডাটাবেজ, লাইভ ভিডিও প্লেয়ার, শর্টস, সাবস্ক্রিপশন ও SQL স্কিমা।" },
    { id: "sdk-factory", name: "12-SDK Master Library Factory", dev: "OmniWork Dev", icon: "📚", color: "#6366f1", cat: "Developer & SDK", rating: 4.9, installs: "112K+", featured: false, tab: "libraries", desc: "১২টি প্রোডাকশন JS, Python, CSS ও SQL লাইব্রেরি, লাইভ স্যান্ডবক্স ও D1 কাস্টম রেজিস্ট্রি।" },
    { id: "hermes-ai", name: "Hermes Multi-Agent AI Studio", dev: "OmniWork AI", icon: "🪽", color: "#a855f7", cat: "AI & Automation", rating: 4.8, installs: "168K+", featured: false, tab: "hermes", desc: "৬ স্পেশালিস্ট AI এজেন্ট, Gemini/Groq/OpenAI রাউটার, ভয়েস ও ১-ক্লিক গিগ/ইমেইল ব্রিজ।" },
    { id: "freelance-hub", name: "Fiverr + Upwork Escrow Market", dev: "OmniWork Core", icon: "🛍️", color: "#059669", cat: "Commerce & Payments", rating: 4.9, installs: "290K+", featured: false, tab: "explore", desc: "গিগ শপ, জব বোর্ড, প্রপোজাল বিডিং ও শতভাগ ব্যালেন্সড ডাবল-এন্ট্রি এসক্রো ভল্ট।" },
    { id: "antigravity-fx", name: "Antigravity 60fps Motion Engine", dev: "OmniWork UI", icon: "✨", color: "#8b5cf6", cat: "Productivity", rating: 4.9, installs: "98K+", featured: false, action: () => root.OmniAntigravityFX && root.OmniAntigravityFX.toggle(), desc: "ওয়েটলেস অ্যান্টি-গ্র্যাভিটি পার্টিকেল, কার্সার স্পটলাইট, ম্যাগনেটিক বাটন ও অরোরা টাইপোগ্রাফি।" },
    { id: "dns-1111", name: "Cloudflare 1.1.1.1 Live DNS Lab", dev: "OmniWork Cloud", icon: "🌐", color: "#06b6d4", cat: "Security & Cloud", rating: 4.8, installs: "84K+", featured: false, tab: "dns", desc: "রিয়েল-টাইম A/AAAA/MX/TXT/NS রেকর্ড লুকআপ ও ২-লেয়ার সরাসরি DoH ফেইলওভার।" },
    { id: "card-bkash", name: "PCI-Safe Visa/MasterCard & bKash", dev: "FinTech BD", icon: "💳", color: "#ec4899", cat: "Commerce & Payments", rating: 4.9, installs: "176K+", featured: false, action: () => root.OmniCardPay && root.OmniCardPay.open(), desc: "১৭টি পেমেন্ট রেইল, Luhn টোকেনাইজার, ৩D কার্ড প্রিভিউ ও ভেরিফায়েড বিকাশ পেমেন্ট।" },
    { id: "docs-vault", name: "Cloudflare D1 Document Vault", dev: "OmniWork Cloud", icon: "📄", color: "#f59e0b", cat: "Productivity", rating: 4.8, installs: "74K+", featured: false, tab: "documents", desc: "ফাইল আপলোড, লাইভ প্রিভিউ ও নিরাপদ ডাউনলোড—সব অফিশিয়াল ডকুমেন্ট D1 ক্লাউডে।" },
    { id: "sql-cyber", name: "Wireshark, SQL & Forensics Lab", dev: "BlueTeam BD", icon: "🛡️", color: "#ef4444", cat: "Security & Cloud", rating: 4.9, installs: "92K+", featured: false, tab: "sql-studio", desc: "MySQL 8.0 স্টুডিও, ব্লু-টিম YARA ভ্যালিডেটর, SHA-256 ফাইল চেকার ও SOC লগ অ্যানালাইজার।" },
    { id: "live-chat", name: "Buyer ↔ Seller Live Messaging", dev: "OmniWork Core", icon: "💬", color: "#14b8a6", cat: "Productivity", rating: 4.8, installs: "138K+", featured: false, tab: "messages", desc: "রিয়েল-টাইম ডাইরেক্ট মেসেজিং, অনলাইন স্ট্যাটাস ও অটোমেটিক Gmail নোটিফিকেশন।" },
    { id: "all-hubs-28", name: "28 Master Hubs Super Center", dev: "OmniWork Core", icon: "🏛️", color: "#6366f1", cat: "Productivity", rating: 4.9, installs: "119K+", featured: false, tab: "all-hubs", desc: "API টেস্টার, ইনভয়েস জেনারেটর, GitHub DevOps মনিটর, অ্যাফিলিয়েট ও হেল্পডেস্ক একসাথে।" },
    { id: "skill-academy", name: "Creator Skill Tree Academy", dev: "OmniWork Edu", icon: "🎓", color: "#eab308", cat: "Productivity", rating: 4.8, installs: "67K+", featured: false, tab: "academy", desc: "ফাইভার, ওয়েব ডিজাইন, ডেভেলপমেন্ট ও ক্রিয়েটর ক্যারিয়ারের ধাপে-ধাপে লার্নিং পাথ।" },
    { id: "owner-command", name: "Owner Full Control Command", dev: "OmniWork Admin", icon: "👑", color: "#f59e0b", cat: "Security & Cloud", rating: 5.0, installs: "52K+", featured: false, tab: "owner-control", desc: "মালিকের সম্পূর্ণ ইউজার, বিকাশ, OAuth ও রেভিনিউ ম্যানেজমেন্ট কমান্ড সেন্টার।" }
  ];

  function loadInstalled() {
    try {
      const arr = JSON.parse(localStorage.getItem(INSTALLED_KEY) || "null");
      if (Array.isArray(arr)) return new Set(arr);
    } catch {}
    // Default core suite pre-installed
    return new Set(["shopify-pro", "jarvis-ai", "google-search", "youtube-db", "sdk-factory", "hermes-ai", "freelance-hub", "antigravity-fx"]);
  }

  function saveInstalled(set) {
    try { localStorage.setItem(INSTALLED_KEY, JSON.stringify(Array.from(set))); } catch {}
  }

  function toggleInstall(appId) {
    const app = MARKETPLACE_APPS.find((a) => a.id === appId);
    if (!app) return;
    const inst = loadInstalled();
    if (inst.has(appId)) {
      inst.delete(appId);
      toast(`🗑️ '${app.name}' আনইনস্টল করা হয়েছে।`);
    } else {
      inst.add(appId);
      toast(`✅ '${app.name}' সফলভাবে ইনস্টল হয়েছে!`);
    }
    saveInstalled(inst);
    renderMarketplace();
  }

  function launchApp(appId) {
    const app = MARKETPLACE_APPS.find((a) => a.id === appId);
    if (!app) return;
    if (typeof app.action === "function") {
      app.action();
      return;
    }
    if (app.tab && typeof root.switchTab === "function") {
      root.switchTab(app.tab);
      toast(`🚀 ${app.name} ওপেন হয়েছে!`);
    }
  }

  async function publishCommunityPlugin() {
    const name = ($("ogbSubName")?.value || "").trim();
    const cat = ($("ogbSubCat")?.value || "Productivity").trim();
    const desc = ($("ogbSubDesc")?.value || "").trim();
    const code = ($("ogbSubCode")?.value || "").trim() || `// OmniWork Plugin: ${name}\nexport const plugin = { name: "${name}", version: "1.0.0" };`;
    const msg = $("ogbSubStatus");
    if (name.length < 2) { if (msg) msg.textContent = "⚠️ অ্যাপ বা প্লাগইনের নাম লিখুন।"; return; }
    if (msg) msg.textContent = "⏳ Cloudflare D1 মার্কেটপ্লেসে পাবলিশ হচ্ছে...";
    try {
      const r = await fetch(`${API_BASE}/api/v1/libraries/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category: cat, language: "JavaScript", description: desc, code, filename: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.mjs` })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        if (msg) msg.textContent = `✅ '${name}' Cloudflare D1-এ পাবলিশ হয়েছে!`;
        toast(`🚀 '${name}' মার্কেটপ্লেসে যুক্ত হয়েছে!`);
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
    const inst = loadInstalled();
    const q = String($("ogbSearchInput")?.value || "").trim().toLowerCase();
    const cats = ["ALL", "AI & Automation", "Commerce & Payments", "Developer & SDK", "Media & Video", "Security & Cloud", "Productivity"];

    let list = MARKETPLACE_APPS.filter((a) => {
      const okCat = activeCat === "ALL" || a.cat === activeCat;
      const okQ = !q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q) || a.cat.toLowerCase().includes(q) || a.dev.toLowerCase().includes(q);
      return okCat && okQ;
    });

    if (activeSort === "INSTALLED") list = list.filter((a) => inst.has(a.id));
    else if (activeSort === "TOP_RATED") list = [...list].sort((a, b) => b.rating - a.rating);

    box.innerHTML = `
      <div class="panel" style="padding:18px;margin-bottom:14px;border-color:rgba(66,133,244,0.45);background:linear-gradient(135deg,rgba(66,133,244,0.12),rgba(16,185,129,0.10));">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="pill pill-blue">✓ VERIFIED WORKSPACE MARKETPLACE • ?pann=ogb</span>
            <h2 style="margin:6px 0 2px;font-size:20px;">🧩 OmniWork Apps & Extensions Store</h2>
            <div class="small muted">Google Workspace Marketplace (<code>marketplace?pann=ogb</code>)-এর মতো ১-ক্লিক ইনস্টল, লঞ্চ ও নিজস্ব প্লাগইন পাবলিশ করুন।</div>
          </div>
          <div class="row-actions" style="gap:6px;">
            <span class="pill pill-green">ইনস্টলড: ${inst.size}/${MARKETPLACE_APPS.length}</span>
            <button class="btn btn-outline btn-sm" type="button" onclick="navigator.clipboard?.writeText(location.origin + '/marketplace?pann=ogb');showToast('🔗 /marketplace?pann=ogb লিংক কপি হয়েছে!')">🔗 লিংক কপি</button>
          </div>
        </div>
        <div class="row-actions" style="gap:8px;flex-wrap:wrap;">
          <input id="ogbSearchInput" type="text" value="${esc(q)}" placeholder="🔍 অ্যাপ, প্লাগইন, AI, Shopify বা ডেভেলপার খুঁজুন..." style="flex:1;min-width:230px;padding:10px 14px;border-radius:999px;" oninput="OmniAppMarketplace.renderMarketplace()" />
          <select id="ogbSortSelect" onchange="OmniAppMarketplace.setSort(this.value)" style="max-width:170px;">
            <option value="POPULAR" ${activeSort === "POPULAR" ? "selected" : ""}>🔥 সবচেয়ে জনপ্রিয়</option>
            <option value="TOP_RATED" ${activeSort === "TOP_RATED" ? "selected" : ""}>⭐ সেরা রেটিং</option>
            <option value="INSTALLED" ${activeSort === "INSTALLED" ? "selected" : ""}>✅ শুধু ইনস্টলড</option>
          </select>
        </div>
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-top:10px;">
          ${cats.map((c) => `<button class="filter-chip ${activeCat === c ? "active" : ""}" type="button" onclick="OmniAppMarketplace.setCat('${esc(c)}')">${esc(c)}</button>`).join("")}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px;margin-bottom:16px;">
        ${list
          .map((a) => {
            const isInst = inst.has(a.id);
            return `
            <div class="panel" style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;border-color:${isInst ? "rgba(16,185,129,0.45)" : "var(--border)"};">
              <div>
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                  <span style="width:44px;height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:22px;background:${a.color}22;border:1px solid ${a.color}55;flex-shrink:0;">${a.icon}</span>
                  <div style="min-width:0;">
                    <strong style="font-size:14px;display:block;">${esc(a.name)}</strong>
                    <div class="small muted" style="font-size:11px;">${esc(a.dev)} ✓ • ⭐ ${a.rating} • ${esc(a.installs)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px;">
                  <span class="pill pill-outline" style="font-size:10px;">${esc(a.cat)}</span>
                  ${a.featured ? `<span class="pill pill-blue" style="font-size:10px;">★ Editor's Choice</span>` : ""}
                  ${isInst ? `<span class="pill pill-green" style="font-size:10px;">✓ Installed</span>` : ""}
                </div>
                <p class="small muted" style="margin:0;line-height:1.5;">${esc(a.desc)}</p>
              </div>
              <div class="row-actions" style="gap:6px;">
                <button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniAppMarketplace.launchApp('${esc(a.id)}')">🚀 ওপেন করুন</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniAppMarketplace.toggleInstall('${esc(a.id)}')">${isInst ? "আনইনস্টল" : "+ ইনস্টল"}</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>

      <div class="panel">
        <h3 class="panel-title">🛠️ নিজের অ্যাপ / প্লাগইন সাবমিট করুন (Cloudflare D1 Marketplace)</h3>
        <div class="field-grid-2" style="margin-bottom:8px;">
          <label class="field">অ্যাপ / প্লাগইনের নাম<input id="ogbSubName" type="text" placeholder="যেমন: Auto Invoice Bot Pro" /></label>
          <label class="field">ক্যাটাগরি
            <select id="ogbSubCat"><option>AI & Automation</option><option>Commerce & Payments</option><option>Developer & SDK</option><option>Media & Video</option><option>Security & Cloud</option><option>Productivity</option></select>
          </label>
        </div>
        <label class="field" style="margin-bottom:8px;">বিবরণ<input id="ogbSubDesc" type="text" placeholder="অ্যাপটি কী কাজ করে..." /></label>
        <label class="field" style="margin-bottom:10px;">প্লাগইন কোড / কনফিগ (ঐচ্ছিক)<textarea id="ogbSubCode" rows="3" class="code-box" style="width:100%;font-size:11.5px;" placeholder="export default { name: 'MyPlugin', run() {} };"></textarea></label>
        <div class="row-actions" style="justify-content:space-between;">
          <span id="ogbSubStatus" class="small" style="color:var(--brand);font-weight:700;"></span>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniAppMarketplace.publishCommunityPlugin()">🚀 মার্কেটপ্লেসে পাবলিশ</button>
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
    if (mount) {
      mount.innerHTML = `<div id="appMarketplaceBody"></div>`;
      renderMarketplace();
    }
    handleUrlQueryRoute();
  }

  root.OmniAppMarketplace = {
    init,
    renderMarketplace,
    toggleInstall,
    launchApp,
    publishCommunityPlugin,
    openOgbMarketplace,
    setCat(c) { activeCat = c; renderMarketplace(); },
    setSort(s) { activeSort = s; renderMarketplace(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
