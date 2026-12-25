const state = window.state = {
  apiOnline: true,
  currency: "BDT",
  fxRate: 120,
  buyerFeePct: 5,
  searchQuery: "",
  gigCategory: "ALL",
  gigSort: "default",
  gigMaxDays: 0,
  gigMaxPrice: 0,
  gigSavedOnly: false,
  favorites: new Set(JSON.parse(localStorage.getItem("omniwork_favs") || "[]")),
  appliedPromo: null,
  coupons: [],
  user: null,
  walletUsd: 0,
  handshake: null,
  activeGig: null,
  activeGigTier: "basicUsd",
  activeOrderId: null,
  activeReviewRating: 5,
  activeProposalJob: null,
  activeContest: null,
  orders: [],
  reviews: [],
  proposals: [],
  contestEntries: [],
  gigs: [
    { id: "gig_001", sellerUsername: "asif_dev", title: "Build Full-Stack Freelance Marketplace & SaaS App (Next.js + Escrow)", description: "Complete SaaS & Marketplace web platform with responsive 2026 UI, Double-Entry Escrow ledger, Admin Command Center, and Global + Bangladesh payment rails.", category: "Web Development", deliveryDays: 7, rating: 5.0, reviews: 28, status: "ACTIVE", revisions: { basic: 2, standard: 5, premium: "Unlimited" }, packages: { basicUsd: 150, standardUsd: 450, premiumUsd: 1200 } },
    { id: "gig_002", sellerUsername: "asif_dev", title: "Create GitHub.io Developer Portfolio + Custom Domain Setup", description: "High-converting developer portfolio deployed to GitHub Pages with auto-synced repositories, custom CNAME HTTPS, SEO metadata, and instant mobile responsiveness.", category: "Portfolio & UI/UX", deliveryDays: 3, rating: 4.9, reviews: 41, status: "ACTIVE", revisions: { basic: 2, standard: 4, premium: "Unlimited" }, packages: { basicUsd: 60, standardUsd: 140, premiumUsd: 300 } },
    { id: "gig_003", sellerUsername: "asif_dev", title: "Integrate Stripe, PayPal, Payoneer, SSLCommerz & bKash Gateways", description: "Bank-grade multi-currency checkout & payout webhooks covering Stripe, PayPal, Payoneer, Wise, SSLCommerz, bKash, and Nagad with idempotent ledger safety.", category: "Payments & FinTech", deliveryDays: 4, rating: 5.0, reviews: 19, status: "ACTIVE", revisions: { basic: 2, standard: 5, premium: "Unlimited" }, packages: { basicUsd: 120, standardUsd: 280, premiumUsd: 600 } },
    { id: "gig_004", sellerUsername: "asif_dev", title: "Design Pro Gaming Stream Overlay, Alerts & Custom Discord Clan Server", description: "Complete Esports & Streamer setup: animated Twitch/YouTube overlays, custom Discord roles/bots/Anti-Spam, tournament brackets, and bKash/Stripe tip integration.", category: "Gaming & Esports", deliveryDays: 3, rating: 5.0, reviews: 34, status: "ACTIVE", revisions: { basic: 3, standard: 6, premium: "Unlimited" }, packages: { basicUsd: 45, standardUsd: 110, premiumUsd: 240 } }
  ],
  jobs: [
    { id: "job_001", buyerName: "Alex Carter", title: "Senior Full-Stack Engineer for SaaS Web & Mobile API", budgetType: "FIXED", budgetUsd: 1800, connectsRequired: 4, proposalsCount: 5, status: "OPEN", skills: ["Next.js", "PostgreSQL", "Stripe", "Docker"] },
    { id: "job_002", buyerName: "Alex Carter", title: "Bangladesh bKash + SSLCommerz Checkout & Admin Dashboard", budgetType: "HOURLY", budgetUsd: 35, connectsRequired: 2, proposalsCount: 3, status: "OPEN", skills: ["Node.js", "bKash API", "SSLCommerz", "Security"] }
  ],
  contests: [
    { id: "cnt_001", title: "Modern Fintech Logo & Brand System Contest", prizeUsd: 350, isGuaranteed: true, entriesCount: 14, status: "OPEN" }
  ],
  products: [
    { id: "prd_001", sellerUsername: "asif_dev", type: "DIGITAL_PRODUCT", title: "OmniWork SaaS & Marketplace Next.js + Escrow Starter Kit", category: "Code & Templates", priceUsd: 49, sales: 37, rating: 5.0, deliverable: "Instant ZIP + GitHub Repo Access" },
    { id: "prd_002", sellerUsername: "asif_dev", type: "DIGITAL_PRODUCT", title: "Bangladesh FinTech SDK (bKash + Nagad + SSLCommerz Webhooks)", category: "Payments & APIs", priceUsd: 39, sales: 52, rating: 4.9, deliverable: "TypeScript SDK + Postman Collection" },
    { id: "prd_003", sellerUsername: "asif_dev", type: "CONSULTATION", title: "1:1 Architecture, GitHub Portfolio & Freelance Growth Session (45 min)", category: "1:1 Consultation", priceUsd: 35, sales: 24, rating: 5.0, deliverable: "Live Video Call + Action Roadmap" },
    { id: "prd_004", sellerUsername: "asif_dev", type: "DIGITAL_PRODUCT", title: "Pro Esports Stream Overlay + Gaming HUD + Discord Template Pack", category: "Gaming & Esports", priceUsd: 25, sales: 68, rating: 5.0, deliverable: "Instant OBS Scene ZIP + Animated Alerts + Discord Template" }
  ],
  agencies: [
    {
      id: "agn_001", name: "Asif Full-Stack & FinTech Studio", ownerUsername: "asif_dev",
      tagline: "Specialized SaaS, AI, GitHub.io & Bangladesh + Global Payment Engineering",
      verified: true, activeProjects: 4,
      members: [
        { name: "Asif (Lead Architect)", role: "Lead Engineer", splitPct: 65 },
        { name: "Agency Treasury", role: "Ops & Reserve", splitPct: 20 },
        { name: "QA & UI Specialist", role: "Design & QA", splitPct: 15 }
      ]
    }
  ]
};

let liveSiteConfig = null;
let toastTimer = null;
const $ = (id) => document.getElementById(id);

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtMoney(usd) {
  if (window.OmniGlobal && typeof window.OmniGlobal.formatMoney === "function") {
    return window.OmniGlobal.formatMoney(usd);
  }
  const num = Number(usd) || 0;
  if (state.currency === "BDT") return `৳${Math.round(num * state.fxRate).toLocaleString()}`;
  return `$${num.toFixed(2)}`;
}

function showToast(msg) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 3600);
}
window.showToast = showToast;

function closeAllModals() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
}

async function apiFetch(path, options = {}) {
  const extraHeaders = {};
  if (state.handshake) {
    extraHeaders["X-Omni-Handshake"] = state.handshake.handshakeId;
    extraHeaders["X-Omni-CSRF"] = state.handshake.csrfToken;
  }
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...extraHeaders, ...(options.headers || {}) },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

// HMAC-SHA256 Client-Server Security Handshake
async function performSecurityHandshake(silent = true) {
  try {
    const hs = await apiFetch("/api/v1/security/handshake", {
      method: "POST",
      body: JSON.stringify({ clientId: "omniwork-web-v3", clientTime: new Date().toISOString() })
    });
    state.handshake = hs;
    if ($("handshakeBadgeText")) $("handshakeBadgeText").textContent = "অ্যান্টি-চিট ভেরিফায়েড ✓";
    if ($("sideHandshake")) $("sideHandshake").textContent = "HMAC হ্যান্ডশেক ✓";
    if ($("hsDetailText")) $("hsDetailText").textContent = `প্রটোকল: ${hs.protocol} • আইডি: ${hs.handshakeId} • অ্যান্টি-বট শিল্ড চালু`;
    if (!silent) showToast(`🔒 সিকিউরিটি হ্যান্ডশেক সফল (${hs.handshakeId})`);
  } catch {
    if ($("handshakeBadgeText")) $("handshakeBadgeText").textContent = "স্ট্যাটিক মোড";
    if ($("sideHandshake")) $("sideHandshake").textContent = "স্ট্যাটিক নিরাপদ";
  }
}

// Handcrafted SVG Cover Artworks for Studio-Quality Gig Cards
function getCategorySvg(cat) {
  const c = (cat || "").toLowerCase();
  if (c.includes("gaming") || c.includes("esport")) {
    return `<svg class="gig-cover-art" viewBox="0 0 120 100" fill="none"><rect x="14" y="28" width="92" height="48" rx="24" stroke="white" stroke-width="5"/><path d="M36 44V60M28 52H44" stroke="white" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="46" r="4" fill="white"/><circle cx="88" cy="54" r="4" fill="white"/><circle cx="78" cy="60" r="4" fill="white" fill-opacity="0.65"/></svg>`;
  }
  if (c.includes("payment") || c.includes("fintech")) {
    return `<svg class="gig-cover-art" viewBox="0 0 120 100" fill="none"><path d="M60 10L100 26V52C100 74 82 88 60 95C38 88 20 74 20 52V26L60 10Z" stroke="white" stroke-width="5"/><path d="M44 52L55 63L78 40" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (c.includes("portfolio") || c.includes("ui") || c.includes("design")) {
    return `<svg class="gig-cover-art" viewBox="0 0 120 100" fill="none"><rect x="14" y="14" width="92" height="72" rx="12" stroke="white" stroke-width="4.5"/><line x1="14" y1="34" x2="106" y2="34" stroke="white" stroke-width="4"/><rect x="24" y="44" width="32" height="30" rx="6" fill="white" fill-opacity="0.35"/><rect x="64" y="44" width="32" height="12" rx="4" fill="white" fill-opacity="0.5"/><rect x="64" y="62" width="22" height="12" rx="4" fill="white" fill-opacity="0.35"/></svg>`;
  }
  return `<svg class="gig-cover-art" viewBox="0 0 120 100" fill="none"><rect x="12" y="16" width="96" height="68" rx="12" stroke="white" stroke-width="4.5"/><path d="M36 42L24 52L36 62M84 42L96 52L84 62M66 36L54 68" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

// Unified 3-Line Sidebar Drawer Controller (v43.1 — Single Source of Truth, Zero Race Conditions!)
window.toggleSidebarDrawer = function (forceOpen, ev) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  const sidebar = $("sidebarNav");
  const backdrop = $("sidebarBackdrop");
  const btn = $("mobileMenuBtn");
  if (!sidebar) return;
  const willOpen = typeof forceOpen === "boolean" ? forceOpen : !sidebar.classList.contains("open");
  sidebar.classList.toggle("open", willOpen);
  if (backdrop) backdrop.classList.toggle("hidden", !willOpen);
  if (btn) btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  if (willOpen && typeof window.closeHeaderNavBox === "function") {
    window.closeHeaderNavBox();
  }
};

// Sidebar & Mobile Navigation (v56.1 — Smart Alias Map + Zero Dead Tab Links!)
const TAB_ALIASES = {
  wallet: "payment-account",
  payments: "payment-account",
  payment: "payment-account",
  profile: "user-profile",
  store: "shopify-store",
  shop: "shopify-store",
  social: "social-power",
  "seller-finder": "finder",
  "buyer-finder": "finder",
  "google-power": "google-search",
  docs: "documents",
  about: "about-legal",
  privacy: "about-legal",
  manual: "about-legal",
  marketplace: "explore",
  home: "explore",
  orders: "escrow",
  labs: "all-labs",
  lab: "all-labs",
  "code-lab": "all-labs",
  "cyber-lab": "all-labs",
  "ai-lab": "all-labs",
  "math-lab": "all-labs",
  "science-lab": "all-labs",
  "design-lab": "all-labs",
  "media-lab": "all-labs",
  "gaming-lab": "all-labs",
  "devtools-lab": "all-labs",
  party: "party-club",
  club: "party-club",
  clubs: "party-club",
  groups: "party-club",
  fun: "party-club",
  "gaming-club": "party-club",
  "party-chat": "party-club",
  emulator: "cyber-deck",
  android: "cyber-deck",
  ios: "cyber-deck",
  apple: "cyber-deck",
  bots: "cyber-deck",
  bot: "cyber-deck",
  "automation-server": "cyber-deck",
  servers: "cyber-deck"
};
window.switchTab = function (rawTabName) {
  const tabName = TAB_ALIASES[rawTabName] || rawTabName;
  if (!document.getElementById("tab-" + tabName)) return;
  document.querySelectorAll(".side-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".nav-link").forEach((b) => b.classList.toggle("active", b.dataset.navTab === tabName));
  document.querySelectorAll("[data-hdr-tab]").forEach((b) => b.classList.toggle("active", b.dataset.hdrTab === tabName));
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + tabName));
  window.toggleSidebarDrawer(false);
  if (typeof window.closeHeaderNavBox === "function") window.closeHeaderNavBox();
  if (tabName === "dns" && window.OmniDnsCenter && typeof window.OmniDnsCenter.onTabOpen === "function") {
    window.OmniDnsCenter.onTabOpen();
  }
  if (tabName === "portfolio" && $("githubUserInput")?.value && !window._omniGhPortfolioLoaded) {
    window._omniGhPortfolioLoaded = true;
    syncGithubRepos($("githubUserInput").value);
  }
  window.dispatchEvent(new CustomEvent("omni-tab-change", { detail: { tab: tabName } }));
  window.scrollTo({ top: 0, behavior: "smooth" });
};
document.querySelectorAll(".side-btn").forEach((btn) => {
  btn.addEventListener("click", () => window.switchTab(btn.dataset.tab));
});

document.querySelectorAll(".close-modal-btn").forEach((b) => b.addEventListener("click", closeAllModals));
document.querySelectorAll(".modal").forEach((m) => { m.addEventListener("click", (e) => { if (e.target === m) closeAllModals(); }); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAllModals();
    window.toggleSidebarDrawer(false);
  }
});

// Live Global Search
if ($("globalSearch")) {
  $("globalSearch").addEventListener("input", (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    renderGigs();
    renderJobs();
    renderProducts();
  });
}

// মুদ্রা সুইচ (টাকা ৳ / ডলার $)
$("currencyBtn").addEventListener("click", () => {
  state.currency = state.currency === "BDT" ? "USD" : "BDT";
  $("currencyBtn").textContent = state.currency === "BDT" ? "টাকা (৳)" : "ডলার ($)";
  renderGigs();
  renderJobs();
  renderProducts();
  if (state.apiOnline) loadEscrowAndAdmin();
});

// Futuristic Cyber-Gaming & Hacker Elite ডিফল্ট থিম সুইচার (v67.0)
function initThemeSwitcher() {
  const valid = ["cyber-hacker", "elite-enemy", "rog-crimson", "classic-modern", "realistic-gaming", "ultra-pro-2026", "pro-gaming-arena", "cyber-violet", "esports-arena", "stealth-gold", "alien-classic"];
  let saved = localStorage.getItem("omniwork_theme_v67");
  if (!valid.includes(saved)) saved = "cyber-hacker";
  document.documentElement.dataset.theme = saved;
  if ($("themeSelect")) {
    $("themeSelect").value = saved;
    $("themeSelect").addEventListener("change", (e) => {
      document.documentElement.dataset.theme = e.target.value;
      localStorage.setItem("omniwork_theme_v67", e.target.value);
      showToast(`থিম পরিবর্তন হয়েছে: ${e.target.options[e.target.selectedIndex].text}`);
    });
  }
}

// GitHub Public Profile + Repo Auto-Sync
async function syncGithubRepos(username) {
  const clean = (username || "").trim();
  if (!clean) return;
  $("repoStatus").textContent = `Fetching public profile & repositories for @${clean}...`;
  if ($("ghPagesLink")) {
    $("ghPagesLink").textContent = `${clean}.github.io`;
    $("ghPagesLink").href = `https://${encodeURIComponent(clean)}.github.io`;
  }
  try {
    const res = await fetch(`/api/v1/github/summary?user=${encodeURIComponent(clean)}`);
    if (!res.ok) throw new Error(`GitHub user @${clean} not found.`);
    const data = await res.json();
    const repos = Array.isArray(data.repos) ? data.repos : [];
    const prof = data.profile || {};
    if ($("ghDisplayName")) $("ghDisplayName").textContent = prof.name || `@${clean}`;
    if ($("ghBioText")) $("ghBioText").textContent = prof.bio || `${prof.public_repos || repos.length} Public Repos • ${prof.followers || 0} Followers on GitHub.`;
    if (prof.avatar_url && $("ghAvatarWrap")) {
      $("ghAvatarWrap").outerHTML = `<img id="ghAvatarWrap" class="gh-profile-img" src="${esc(prof.avatar_url)}" alt="${esc(clean)}" />`;
    }
    localStorage.setItem("omniwork_github_user", clean);
    if (state.apiOnline) {
      apiFetch("/api/v1/config/github", { method: "POST", body: JSON.stringify({ githubUsername: clean }) }).catch(() => {});
    }
    $("repoStatus").textContent = `Live synced ${repos.length} public repositories from github.com/${clean}`;
    $("reposGrid").innerHTML = repos.length
      ? repos.map((r) => `
          <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
            <div>
              <div class="row-actions" style="justify-content:space-between;margin-bottom:8px;">
                <span class="pill pill-blue">${esc(r.language || "Repository")}</span>
                <span class="pill">★ ${Number(r.stargazers_count || 0)} • ⑂ ${Number(r.forks_count || 0)}</span>
              </div>
              <h3 class="gig-title">${esc(r.name)}</h3>
              <p class="muted small" style="margin:0;">${esc(r.description || "Published open-source repository on GitHub.")}</p>
            </div>
            <div class="row-actions">
              <a class="btn btn-outline btn-sm" href="${esc(r.html_url)}" target="_blank" rel="noopener">View Repo →</a>
              ${r.homepage ? `<a class="btn btn-brand btn-sm" href="${esc(r.homepage)}" target="_blank" rel="noopener">Live Demo</a>` : ""}
            </div>
          </div>
        `).join("")
      : `<div class="panel"><p class="muted small" style="margin:0;">@${esc(clean)} has 0 public repositories yet. Push your first repo to GitHub and click Sync!</p></div>`;
  } catch (err) {
    $("repoStatus").textContent = `${err.message} (Offline/Static safe fallback active)`;
  }
}
$("syncGithubBtn").addEventListener("click", () => syncGithubRepos($("githubUserInput").value));

// Dynamic Gateway Sync (All Cards + MFS + Global Wallets + Banks)
function syncGatewayUI(gatewaysEnabled) {
  if (!gatewaysEnabled) return;
  const labels = {
    VisaCard: "💳 Visa Card (Credit / Debit)",
    MasterCard: "💳 MasterCard (Credit / Debit)",
    DebitCard: "💳 Debit Card (BD / Global)",
    CreditCard: "💳 Credit Card (BD / Global)",
    AmexCard: "💳 American Express (Amex)",
    ApplePay: "🍎 Apple Pay",
    GooglePay: "🟢 Google Pay",
    bKash: "💗 bKash (Bangladesh)",
    Nagad: "🟠 Nagad (Bangladesh)",
    Rocket: "🟣 Rocket (DBBL)",
    Upay: "🔵 Upay (Bangladesh)",
    SSLCommerz: "🛡️ SSLCommerz (All BD Cards/MFS)",
    Stripe: "⚡ Stripe (Global Cards USD)",
    PayPal: "🅿️ PayPal (Global)",
    Payoneer: "🌐 Payoneer (Global)",
    Wise: "⚡ Wise (Multi-Currency)",
    LocalBankEFT: "🏦 Local Bank EFT / NPSB"
  };
  const merged = {
    VisaCard: true, MasterCard: true, DebitCard: true, CreditCard: true, AmexCard: true,
    bKash: true, Nagad: true, Rocket: true, Upay: true, SSLCommerz: true,
    Stripe: true, PayPal: true, Payoneer: true, Wise: true, LocalBankEFT: true,
    ...gatewaysEnabled
  };
  const enabled = Object.keys(merged).filter((k) => merged[k]);
  if ($("gatewaySelect")) {
    const prev = $("gatewaySelect").value;
    $("gatewaySelect").innerHTML = enabled.length
      ? enabled.map((gw) => `<option value="${esc(gw)}">${esc(labels[gw] || gw)}</option>`).join("")
      : `<option value="VisaCard">Visa / MasterCard</option>`;
    if (enabled.includes(prev)) $("gatewaySelect").value = prev;
  }
  if ($("trustStrip")) {
    const bdRails = ["bKash", "Nagad", "Rocket", "Upay", "SSLCommerz", "LocalBankEFT"];
    $("trustStrip").innerHTML = `<span>পেমেন্ট মাধ্যম (${enabled.length}):</span>` +
      enabled.map((gw) => `<span class="pill ${bdRails.includes(gw) ? "pill-green" : "pill-blue"}" style="cursor:pointer;" onclick="OmniCardPay && OmniCardPay.open('মার্কেটপ্লেস পেমেন্ট', 25)">${esc(labels[gw] || gw)}</span>`).join("");
  }
}

// Render Studio-Quality Fiverr Gig Cards
function renderGigs() {
  const visibleGigs = state.user?.role === "SUPER_ADMIN" ? state.gigs : state.gigs.filter((g) => g.status !== "PAUSED");
  const categories = ["ALL", ...new Set(visibleGigs.map((g) => g.category))];
  if ($("gigCategoryBar")) {
    $("gigCategoryBar").innerHTML = categories.map((cat) => `
      <button class="filter-chip ${state.gigCategory === cat ? "active" : ""}" onclick="setGigCategory('${esc(cat)}')">${cat === "ALL" ? "সব ক্যাটাগরি" : esc(cat)}</button>
    `).join("");
  }
  const q = state.searchQuery;
  const isHubIntent = Boolean(q && (/\b(hub|hubs|invoice|affiliate|ticket|analytics|devops|webhook|api)\b/i.test(q) || /হাব|ইনভয়েস|রেফারেল|অ্যাফিলিয়েট|টিকেট|অ্যানালিটিক্স/.test(q)));
  const hubQuickCardHtml = isHubIntent
    ? `<div class="panel" style="grid-column:1/-1;border-color:var(--brand);background:var(--surface-2,var(--surface));">
        <div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="font-size:1.02rem;">🏛️ সব হাব সেন্টার (২৮টি প্রফেশনাল হাব একসাথে!)</strong>
            <div class="small muted" style="margin-top:3px;">মার্কেটপ্লেস, DNS, API টেস্টার, ইনভয়েস, অ্যানালিটিক্স, GitHub DevOps, অ্যাফিলিয়েট, সাপোর্ট টিকেট, ব্যাকআপ ও সিকিউরিটি অডিট হাব।</div>
          </div>
          <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('all-hubs')">🏛️ ২৮টি হাব খুলুন →</button>
        </div>
      </div>`
    : "";

  const isDnsIntent = Boolean(
    q && (
      /\b(dns|cname|mx|spf|dmarc|nameserver|nslookup|doh|cloudflare|domain|whois|ssl)\b/i.test(q) ||
      /ডিএনএস|ডোমেইন|ক্লাউডফ্লেয়ার/.test(q) ||
      /^[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?\.(com|net|org|io|dev|xyz|bd|co|ai|app|site|info|me|tech|online)$/i.test(q)
    )
  );
  const dnsQuickTarget = /^[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?\.[a-z]{2,}$/i.test(q) ? q : "mdaminulislamasif.github.io";
  const dnsQuickCardHtml = isDnsIntent
    ? `<div class="panel" style="grid-column:1/-1;border-color:var(--brand);background:var(--surface-2,var(--surface));">
        <div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="font-size:1.02rem;">🌐 লাইভ Cloudflare 1.1.1.1 DNS সেন্টার সক্রিয় আছে!</strong>
            <div class="small muted" style="margin-top:3px;">সরাসরি <code>${esc(dnsQuickTarget)}</code> বা যেকোনো ডোমেইনের রিয়েল A, AAAA, CNAME, MX, TXT, NS রেকর্ড ও কাস্টম ডোমেইন DNS জেনারেটর দেখুন।</div>
          </div>
          <div class="row-actions" style="gap:8px;flex-wrap:wrap;">
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('dns');window.OmniDnsCenter&&window.OmniDnsCenter.lookup('${esc(dnsQuickTarget)}')">🔍 লাইভ DNS চেক (${esc(dnsQuickTarget)})</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('dns')">⚙️ কাস্টম ডোমেইন DNS জেনারেটর</button>
          </div>
        </div>
      </div>`
    : "";

  let filtered = visibleGigs.filter((g) => {
    const matchCat = state.gigCategory === "ALL" || g.category === state.gigCategory;
    const matchQ = !q ||
      (g.title || "").toLowerCase().includes(q) ||
      (g.description || "").toLowerCase().includes(q) ||
      (g.category || "").toLowerCase().includes(q) ||
      (g.sellerUsername || "").toLowerCase().includes(q) ||
      (isDnsIntent && /dns|domain|cloudflare|ssl|সার্ভার|ডোমেইন|হোস্টিং|ডিএনএস/i.test(`${g.title} ${g.description} ${g.category}`));
    const matchDays = !state.gigMaxDays || Number(g.deliveryDays || 5) <= state.gigMaxDays;
    const matchPrice = !state.gigMaxPrice || Number(g.packages.basicUsd || 0) <= state.gigMaxPrice;
    const matchFav = !state.gigSavedOnly || state.favorites.has(g.id);
    return matchCat && matchQ && matchDays && matchPrice && matchFav;
  });
  if (state.gigSort === "rating") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (state.gigSort === "price_asc") filtered.sort((a, b) => (a.packages.basicUsd || 0) - (b.packages.basicUsd || 0));
  else if (state.gigSort === "price_desc") filtered.sort((a, b) => (b.packages.basicUsd || 0) - (a.packages.basicUsd || 0));
  else if (state.gigSort === "reviews") filtered.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
  else if (window.OmniAlgorithms) {
    // Real Fiverr / Upwork ALG-1 Discovery Ranking + GSP Promoted Gig Ad Auction
    filtered = filtered.map((g) => {
      const bm25 = q ? (g.title.toLowerCase().includes(q) ? 1.0 : 0.72) : 0.88;
      const organic = window.OmniAlgorithms.computeGigOrganicScore({ ...g, bm25Score: bm25 });
      const adRank = g.promoted ? organic * Math.max(0.25, Number(g.cpcBidUsd || 0.5)) : 0;
      return { ...g, _organicScore: organic, _rankPct: Math.min(99, Math.round(organic * 100)), _adRank: adRank };
    }).sort((a, b) => {
      if (a.promoted && !b.promoted) return -1;
      if (!a.promoted && b.promoted) return 1;
      if (a.promoted && b.promoted) return b._adRank - a._adRank;
      return b._organicScore - a._organicScore;
    });
  }

  if ($("savedCountBadge")) $("savedCountBadge").textContent = state.favorites.size;
  if ($("kpiGigsCount")) $("kpiGigsCount").textContent = visibleGigs.length;
  const levelLabels = { PRO: "👑 প্রো VIP", TOP_RATED: "⭐ টপ রেটেড", LEVEL_2: "🔥 লেভেল ২", LEVEL_1: "⚡ লেভেল ১", NEW: "✨ নতুন" };
  $("gigsGrid").innerHTML = hubQuickCardHtml + dnsQuickCardHtml + (filtered.map((g, idx) => {
    const isFav = state.favorites.has(g.id);
    const catL = `${g.category || ""} ${g.title || ""}`.toLowerCase();
    const coverImg = (g.coverImageUrl && g.coverImageUrl.trim())
      ? g.coverImageUrl.trim()
      : catL.includes("gam") || catL.includes("esport") || catL.includes("স্ট্রিম") || catL.includes("ওভারলে")
      ? "./assets/images/gig-gaming.jpg"
      : catL.includes("bot") || catL.includes("python") || catL.includes("পাইথন") || catL.includes("বট")
      ? "./assets/images/gig-bot.jpg"
      : catL.includes("port") || catL.includes("github") || catL.includes("পোর্টফোলিও")
      ? "./assets/images/gig-portfolio.jpg"
      : "./assets/images/gig-saas.jpg";
    const lvlBadge = levelLabels[g.sellerLevel] ? "প্রো ✓" : "ভেরিফায়েড ✓";
    const mediaTagHtml = `${g.videoUrl ? `<span class="pill pill-blue" style="font-size:10px;padding:2px 6px;">🎬</span>` : ""}${g.audioUrl ? `<span class="pill pill-green" style="font-size:10px;padding:2px 6px;">🎙️</span>` : ""}`;
    return `
    <div class="gig-card" style="${g.status === "PAUSED" ? "opacity:0.65;" : ""}">
      <div class="gig-cover has-photo c${(idx % 4) + 1}" style="cursor:pointer;background-image:linear-gradient(180deg, rgba(9,9,13,0.16) 0%, rgba(9,9,13,0.58) 100%), url('${coverImg}');" onclick="openGigDetail('${esc(g.id)}','basicUsd')">
        <button class="fav-btn ${isFav ? "saved" : ""}" type="button" title="Save to Favorites" onclick="event.stopPropagation();toggleFavorite('${esc(g.id)}')">${isFav ? "♥" : "♡"}</button>
        <div style="display:flex;gap:6px;flex-wrap:wrap;z-index:1;align-items:center;">
          <span class="gig-cover-tag">${esc(g.category)}${g.status === "PAUSED" ? " • পজ" : ""}</span>
          ${mediaTagHtml}
        </div>
      </div>
      <div class="gig-body">
        <div>
          <div class="seller-row" style="cursor:pointer;" title="ভেরিফায়েড ফ্রিল্যান্সার প্রোফাইল দেখুন" onclick="event.stopPropagation();window.OmniDocs && window.OmniDocs.openSellerProfile('${esc(g.sellerUsername)}')">
            <div class="avatar">${esc((g.sellerUsername || "S")[0].toUpperCase())}</div>
            <strong style="font-size:13px;">@${esc(g.sellerUsername)}</strong>
            <span class="pill pill-green" style="margin-left:auto;font-size:10.5px;padding:2px 7px;">${lvlBadge}</span>
          </div>
          <h3 class="gig-title" style="cursor:pointer;" onclick="openGigDetail('${esc(g.id)}','basicUsd')">${esc(g.title)}</h3>
          <div class="gig-meta">
            <span><span class="star">★ ${Number(g.rating || 5).toFixed(1)}</span> (${Number(g.reviews || 0)})</span>
            <span>${Number(g.deliveryDays || 5)} দিন ডেলিভারি</span>
          </div>
        </div>
        <div class="gig-card-footer" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div class="gig-price-block">
            <span class="small muted" style="font-size:11px;">শুরু</span>
            <strong style="font-size:16px;color:#fff;">${fmtMoney(g.packages.basicUsd)}</strong>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="btn btn-brand btn-sm" type="button" onclick="openGigDetail('${esc(g.id)}','basicUsd')">দেখুন →</button>
            <button class="btn btn-outline btn-sm" type="button" title="মাল্টি-ভেন্ডর কার্টে যোগ করুন" onclick="event.stopPropagation();window.OmniCart && window.OmniCart.add({id:'${esc(g.id)}',type:'GIG',title:'${esc(g.title)}',sellerUsername:'${esc(g.sellerUsername)}',tier:'basicUsd',priceUsd:${Number(g.packages.basicUsd || 50)}})">🛒</button>
          </div>
        </div>
      </div>
    </div>
  `;
  }).join("") || (dnsQuickCardHtml || hubQuickCardHtml ? "" : `<div class="panel"><p class="muted small" style="margin:0;">কোনো সার্ভিস পাওয়া যায়নি। ফিল্টার বদলে দেখুন।</p></div>`));
}
window.setGigCategory = (cat) => { state.gigCategory = cat; renderGigs(); };
window.toggleFavorite = (gigId) => {
  if (state.favorites.has(gigId)) state.favorites.delete(gigId);
  else state.favorites.add(gigId);
  localStorage.setItem("omniwork_favs", JSON.stringify([...state.favorites]));
  renderGigs();
  showToast(state.favorites.has(gigId) ? "♥ পছন্দের তালিকায় সেভ হয়েছে!" : "পছন্দের তালিকা থেকে সরানো হয়েছে।");
};

// Fiverr Gig Detail & Interactive 3-Tier Package Modal
window.openGigDetail = function (gigId, initialTier = "basicUsd") {
  const g = state.gigs.find((x) => x.id === gigId);
  if (!g) return;
  state.activeGig = g;
  state.activeGigTier = initialTier;
  $("gdCat").textContent = g.category;
  $("gdTitle").textContent = g.title;
  $("gdSellerMeta").innerHTML = `Seller: <strong>@${esc(g.sellerUsername)}</strong> • <span class="star">★ ${Number(g.rating || 5).toFixed(1)}</span> (${Number(g.reviews || 0)} reviews) • 100% Upfront Escrow ${window.OmniMedia ? window.OmniMedia.mediaBadgesHtml(g) : ""}`;
  if ($("gdMediaShowcase")) {
    $("gdMediaShowcase").innerHTML = window.OmniMedia ? window.OmniMedia.renderMediaBlock(g) : "";
  }
  $("gdDesc").textContent = g.description || "Production-ready end-to-end delivery with clean documentation, revisions, and Escrow protection.";
  $("gdReqs").value = "";
  state.appliedPromo = null;
  if ($("gdPromoInput")) $("gdPromoInput").value = "";
  if ($("gdPromoStatus")) $("gdPromoStatus").textContent = "";

  const gigReviews = state.reviews.filter((r) => r.gigId === g.id);
  $("gdReviewsList").innerHTML = gigReviews.length
    ? gigReviews.map((r) => `<div class="item-row"><div><strong>@${esc(r.reviewer)}</strong> <span class="star">${"★".repeat(r.rating)}</span><br/><span class="muted small">${esc(r.comment)}</span></div></div>`).join("")
    : `<p class="muted small" style="margin:0;">★ ${Number(g.rating || 5).toFixed(1)} verified rating across ${Number(g.reviews || 0)} completed contracts.</p>`;

  window.selectGigTier(initialTier);
  $("gigDetailModal").classList.remove("hidden");
};

window.selectGigTier = function (tier) {
  const g = state.activeGig;
  if (!g) return;
  state.activeGigTier = tier;
  $("tierBtnBasic").classList.toggle("active", tier === "basicUsd");
  $("tierBtnStd").classList.toggle("active", tier === "standardUsd");
  $("tierBtnPro").classList.toggle("active", tier === "premiumUsd");

  const map = {
    basicUsd: { name: "Basic Package — Essential Delivery", mult: 1, rev: g.revisions?.basic ?? 2 },
    standardUsd: { name: "Standard Package — Growth & Integrations", mult: 1.5, rev: g.revisions?.standard ?? 5 },
    premiumUsd: { name: "Premium Package — Full Studio Turnkey + Priority", mult: 2, rev: g.revisions?.premium ?? "Unlimited" }
  };
  const info = map[tier] || map.basicUsd;
  const rawPriceUsd = Number(g.packages[tier] || g.packages.basicUsd);
  let discUsd = 0;
  if (state.appliedPromo) {
    discUsd = Math.min(Number(state.appliedPromo.maxDiscountUsd || 100), Number((rawPriceUsd * (Number(state.appliedPromo.discountPct) / 100)).toFixed(2)));
  }
  const priceUsd = Math.max(1, rawPriceUsd - discUsd);
  const vatPct = Number(liveSiteConfig?.advanced?.vatTaxPct || 0);
  const vatUsd = priceUsd * (vatPct / 100);
  const buyerFee = priceUsd * (state.buyerFeePct / 100);
  const totalUsd = priceUsd + buyerFee + vatUsd;
  const gw = $("gatewaySelect") ? $("gatewaySelect").value : "Stripe";
  $("gdTierName").textContent = info.name;
  $("gdTierPrice").textContent = fmtMoney(priceUsd);
  $("gdTierMeta").textContent = `Delivery: ${Math.max(1, Math.round((g.deliveryDays || 5) * info.mult))} Days • Revisions: ${info.rev} • Source Code & Commercial Rights included`;
  $("gdFeeBreakdown").textContent = `Subtotal: ${fmtMoney(priceUsd)}${discUsd > 0 ? ` (Saved ${fmtMoney(discUsd)} with ${state.appliedPromo.code})` : ""} + Protection (${state.buyerFeePct}%): ${fmtMoney(buyerFee)}${vatUsd > 0 ? ` + VAT (${vatPct}%): ${fmtMoney(vatUsd)}` : ""} = Total: ${fmtMoney(totalUsd)} (≈ ৳${Math.round(totalUsd * state.fxRate).toLocaleString()} BDT via ${gw})`;
};

$("gdCheckoutBtn").addEventListener("click", async () => {
  if (!state.activeGig) return;
  await window.placeOrder(state.activeGig.id, state.activeGigTier, $("gdReqs").value.trim(), state.appliedPromo?.code || "");
});

// Render Upwork Jobs & Freelancer Contests
function renderJobs() {
  const q = state.searchQuery;
  const jobs = state.jobs.filter((j) => !q || j.title.toLowerCase().includes(q) || (j.skills || []).some((s) => s.toLowerCase().includes(q)));
  if ($("kpiJobsCount")) $("kpiJobsCount").textContent = jobs.filter((j) => j.status === "OPEN").length;
  const jobCards = jobs.map((j) => {
    const jobProps = state.proposals.filter((p) => p.jobId === j.id);
    return `
      <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div class="row-actions" style="justify-content:space-between;margin-bottom:10px;">
            <span class="pill ${j.status === "OPEN" ? "pill-blue" : "pill-green"}">${esc(j.budgetType)} • ${esc(j.status || "OPEN")}</span>
            <span class="pill">${Number(j.connectsRequired || 2)} Connects • ${Number(j.proposalsCount || 0)} Proposals</span>
          </div>
          <h3 class="gig-title">${esc(j.title)}</h3>
          <p class="muted small" style="margin:0 0 8px;">Client: <strong>${esc(j.buyerName)}</strong> • Payment Verified ✓</p>
          <div style="font-size:19px;font-weight:800;margin:6px 0 10px;">${fmtMoney(j.budgetUsd)} ${j.budgetType === "HOURLY" ? "/ hr" : "Fixed"}</div>
          <div class="row-actions">${(j.skills || []).map((s) => `<span class="pill">${esc(s)}</span>`).join("")}</div>
        </div>
        <div class="row-actions">
          ${j.status === "OPEN" ? `<button class="btn btn-brand btn-sm" onclick="openProposalModal('${esc(j.id)}')">⚔️ প্রপোজাল দাও</button>` : ""}
          <button class="btn btn-primary btn-sm" onclick="openJobProposalsModal('${esc(j.id)}')">প্রপোজাল দেখো (${jobProps.length}) ও হায়ার</button>
        </div>
      </div>
    `;
  }).join("");

  const contestCards = state.contests.map((c) => `
    <div class="panel" style="border-color:var(--brand);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
      <div>
        <div class="row-actions" style="justify-content:space-between;margin-bottom:10px;">
          <span class="pill pill-green">🏆 গ্যারান্টেড টুর্নামেন্ট</span>
          <span class="pill">${Number(c.entriesCount || 0)} এন্ট্রি</span>
        </div>
        <h3 class="gig-title">${esc(c.title)}</h3>
        <p class="muted small" style="margin:0;">১০০% প্রাইজ মানি আগে থেকেই এসক্রোতে লক করা আছে।</p>
        <div style="font-size:20px;font-weight:900;color:var(--brand);margin-top:8px;">প্রাইজ: ${fmtMoney(c.prizeUsd)}</div>
      </div>
      <div class="row-actions">
        <button class="btn btn-brand btn-sm" onclick="openContestModal('${esc(c.id)}')">🏆 টুর্নামেন্ট ও এন্ট্রি খোলো</button>
      </div>
    </div>
  `).join("");
  $("jobsGrid").innerHTML = jobCards + contestCards;
}

// Upwork Proposals Review & 1-Click Hire into Escrow
window.openJobProposalsModal = function (jobId) {
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return;
  const props = state.proposals.filter((p) => p.jobId === jobId);
  $("jpTitle").textContent = `Proposals for: ${job.title}`;
  $("jpSub").textContent = `${props.length} live proposals • Click "Accept & Hire into Escrow" to fund contract immediately.`;
  $("jpList").innerHTML = props.length
    ? props.map((p) => `
        <div class="item-row" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong>@${esc(p.sellerUsername)}</strong>
              <span class="pill ${p.status === "HIRED" ? "pill-green" : "pill-blue"}" style="margin-left:6px;">${esc(p.status)}</span>
              <span class="pill">Bid: ${fmtMoney(p.bidUsd)} • ${Number(p.deliveryDays)} Days</span>
            </div>
            ${p.status !== "HIRED" ? `<button class="btn btn-brand btn-sm" onclick="hireProposal('${esc(p.id)}')">Accept &amp; Hire into Escrow</button>` : `<span class="pill pill-green">✓ Contract Funded</span>`}
          </div>
          <p class="muted small" style="margin:6px 0 0;white-space:pre-wrap;">${esc(p.coverLetter)}</p>
        </div>
      `).join("")
    : `<p class="muted small" style="margin:0;">No proposals submitted yet on this job. Click <strong>Submit Proposal</strong> to bid!</p>`;
  $("jobProposalsModal").classList.remove("hidden");
};

window.hireProposal = async function (proposalId) {
  if (!state.user) { showToast("আগে লগইন করুন।"); return openAuthModal("login"); }
  try {
    const gateway = $("gatewaySelect").value;
    const res = await apiFetch("/api/v1/jobs/hire", { method: "POST", body: JSON.stringify({ proposalId, gateway }) });
    closeAllModals();
    showToast(`Hired! Upwork Escrow Contract ${res.order.id} funded via ${gateway}`);
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
    window.switchTab("escrow");
    window.openOrderRoom(res.order.id);
  } catch (e) {
    showToast(e.message);
    if (e.message.toLowerCase().includes("log in")) openAuthModal("login");
  }
};

// Contest Modal (Submit Entry + Award Winner — Zero prompt()!)
window.openContestModal = function (contestId) {
  const c = state.contests.find((x) => x.id === contestId);
  if (!c) return;
  state.activeContest = c;
  $("cmTitle").textContent = c.title;
  $("cmSub").textContent = `Guaranteed Prize: ${fmtMoney(c.prizeUsd)} • Status: ${c.status || "OPEN"} • ${c.entriesCount} total entries`;
  $("cmPitch").value = "";
  $("cmPreviewUrl").value = "";
  const entries = state.contestEntries.filter((e) => e.contestId === contestId);
  $("cmEntriesList").innerHTML = entries.length
    ? entries.map((e) => `
        <div class="item-row" style="flex-wrap:wrap;">
          <div>
            <strong>@${esc(e.sellerUsername)}</strong>
            ${e.status === "WINNER" ? `<span class="pill pill-green" style="margin-left:6px;">🏆 WINNER</span>` : ""}
            <div class="small muted" style="margin-top:3px;">${esc(e.pitch)}</div>
            ${e.previewUrl ? `<a class="small" href="${esc(e.previewUrl)}" target="_blank" rel="noopener" style="color:var(--accent);">Preview Link →</a>` : ""}
          </div>
          ${c.status !== "AWARDED" ? `<button class="btn btn-brand btn-sm" onclick="awardContestWinner('${esc(c.id)}','${esc(e.id)}')">Award Winner</button>` : ""}
        </div>
      `).join("")
    : `<p class="muted small" style="margin:0;">Be the first to submit a live entry above!</p>`;
  $("contestModal").classList.remove("hidden");
};

$("cmSubmitEntryBtn").addEventListener("click", async () => {
  if (!state.activeContest) return;
  if (!state.user) { showToast("আগে লগইন করুন।"); return openAuthModal("login"); }
  const pitch = $("cmPitch").value.trim();
  if (!pitch) return showToast("Enter your concept pitch first.");
  try {
    await apiFetch("/api/v1/contests/enter", {
      method: "POST",
      body: JSON.stringify({ contestId: state.activeContest.id, pitch, previewUrl: $("cmPreviewUrl").value.trim() })
    });
    showToast("Contest entry submitted!");
    await refreshMarketplaceData();
    window.openContestModal(state.activeContest.id);
  } catch (e) {
    showToast(e.message);
    if (e.message.toLowerCase().includes("log in")) openAuthModal("login");
  }
});

window.awardContestWinner = async function (contestId, entryId) {
  try {
    const gateway = $("gatewaySelect").value;
    await apiFetch("/api/v1/contests/award", { method: "POST", body: JSON.stringify({ contestId, entryId, gateway }) });
    showToast("Contest Prize Awarded via Balanced Double-Entry Ledger!");
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
    window.openContestModal(contestId);
  } catch (e) { showToast(e.message); }
};

// Render Digital Products & Agencies
function renderProducts() {
  if (!$("productsGrid")) return;
  const q = state.searchQuery;
  const items = state.products.filter((p) => !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  $("productsGrid").innerHTML = items.map((p) => `
    <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
      <div>
        <div class="row-actions" style="justify-content:space-between;margin-bottom:8px;">
          <span class="pill ${p.type === "CONSULTATION" ? "pill-warn" : "pill-blue"}">${p.type === "CONSULTATION" ? "1:1 CONSULTATION" : "DIGITAL KIT"}</span>
          <span class="pill">★ ${Number(p.rating || 5).toFixed(1)} • ${Number(p.sales || 0)} sales</span>
        </div>
        <h3 class="gig-title">${esc(p.title)}</h3>
        <p class="muted small" style="margin:0 0 8px;">${esc(p.deliverable)} • by @${esc(p.sellerUsername)}</p>
        <div style="font-size:19px;font-weight:800;">${fmtMoney(p.priceUsd)}</div>
      </div>
      <button class="btn btn-brand btn-sm" onclick="buyProduct('${esc(p.id)}')">⚡ ১-ক্লিকে ইনস্ট্যান্ট কিনুন</button>
    </div>
  `).join("") || `<div class="panel"><p class="muted small" style="margin:0;">কোনো ডিজিটাল প্যাক পাওয়া যায়নি।</p></div>`;
}

function renderAgencies() {
  if (!$("agenciesGrid")) return;
  $("agenciesGrid").innerHTML = state.agencies.map((a) => {
    const members = a.members || [];
    return `
      <div class="panel">
        <div class="row-actions" style="justify-content:space-between;margin-bottom:8px;">
          <span class="pill pill-green">${a.verified ? "Verified Studio ✓" : "Agency Studio"}</span>
          <span class="pill">${members.length} Specialists • ${Number(a.activeProjects || 0)} Active</span>
        </div>
        <h3 class="gig-title">${esc(a.name)}</h3>
        <p class="muted small" style="margin:0 0 8px;">${esc(a.tagline)} • Lead: @${esc(a.ownerUsername)}</p>
        <div class="split-bar">
          ${members.map((m, i) => `<div class="split-seg-${(i % 3) + 1}" style="width:${Number(m.splitPct)}%;" title="${esc(m.name)}: ${Number(m.splitPct)}%"></div>`).join("")}
        </div>
        <div class="row-actions">
          ${members.map((m) => `<span class="pill">${esc(m.name)}: <strong>${Number(m.splitPct)}%</strong></span>`).join("")}
        </div>
      </div>
    `;
  }).join("");
}

// Place Escrow Order & Open Real Order Room
window.placeOrder = async function (gigId, tier, requirements = "", promoCode = "") {
  if (liveSiteConfig?.maintenanceMode && state.user?.role !== "SUPER_ADMIN") {
    return showToast("Platform is in Maintenance Mode — checkout temporarily paused.");
  }
  if (!state.apiOnline) {
    return showToast("GitHub Pages Static Mode — লাইভ এসক্রোর জন্য সার্ভার চালু করুন।");
  }
  try {
    const gateway = $("gatewaySelect").value;
    const res = await apiFetch("/api/v1/orders", {
      method: "POST",
      body: JSON.stringify({ gigId, tier, gateway, requirements, promoCode })
    });
    closeAllModals();
    showToast(`Escrow Funded! Order ${res.order.id} via ${gateway}`);
    await loadEscrowAndAdmin();
    window.switchTab("escrow");
    window.openOrderRoom(res.order.id);
  } catch (e) {
    showToast(e.message);
    if (e.message.toLowerCase().includes("log in")) openAuthModal("login");
  }
};

// LIVE FIVERR / UPWORK ORDER ROOM MODAL (Chat + Delivery + Revision + Release + 5-Star Review + Dispute)
window.openOrderRoom = function (orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  state.activeOrderId = orderId;
  const st = o.escrowStatus;
  const isFunded = st === "ESCROW_FUNDED";
  const isRev = st === "REVISION_REQUESTED";
  const isDelivered = st === "DELIVERED_PENDING_APPROVAL";
  const isDisputed = st === "DISPUTED";
  const isSettled = ["RELEASED_TO_WALLET", "REFUNDED_TO_BUYER", "INSTANT_DELIVERED"].includes(st);
  const step = isSettled ? 4 : isDelivered ? 3 : 2;
  const isAdmin = state.user?.role === "SUPER_ADMIN";

  $("orStatusPill").textContent = st;
  $("orStatusPill").className = `pill ${isDisputed ? "pill-red" : isSettled ? "pill-green" : isDelivered ? "pill-blue" : "pill-warn"}`;
  $("orGatewayPill").textContent = o.gateway;
  $("orIdText").textContent = o.id;
  $("orTitle").textContent = o.title;
  $("orMeta").textContent = `Escrow: ${fmtMoney(o.subtotalCents / 100)} • Buyer: ${o.buyerName} • Seller: @${o.sellerUsername} • Revisions: ${Number(o.revisionsCount || 0)}`;

  $("orStepperBar").innerHTML = [1, 2, 3, 4].map((n) => `<div class="escrow-step ${step >= n ? "done" : ""}"></div>`).join("");
  $("orStepperLabels").innerHTML = ["1. Funded", "2. In Progress", "3. Delivered", "4. Released"]
    .map((lbl, idx) => `<span class="${step >= idx + 1 ? "done" : ""}">${lbl}</span>`).join("");

  const msgs = o.messages || [];
  $("orChatBox").innerHTML = msgs.length
    ? msgs.map((m) => {
        const isSys = m.role === "SYSTEM";
        const isMine = state.user && m.sender === state.user.username;
        return `<div class="chat-msg ${isSys ? "sys" : isMine ? "mine" : ""}">
          ${!isSys ? `<div style="font-size:11px;font-weight:700;margin-bottom:2px;">@${esc(m.sender)} <span class="muted">(${esc(m.role)})</span></div>` : ""}
          <div>${esc(m.text)}</div>
        </div>`;
      }).join("")
    : `<div class="chat-msg sys">Escrow Room active. All messages are screened by ALG-4 Anti-Leakage AI.</div>`;
  $("orChatBox").scrollTop = $("orChatBox").scrollHeight;

  // Dynamic Action Panel (Zero prompt()!)
  let html = "";
  if (isFunded || isRev) {
    html = `
      <div class="small" style="font-weight:700;margin-bottom:8px;">${isRev ? "🔁 Revision Requested — Submit Updated Delivery" : "📦 Seller Delivery / Buyer Controls"}</div>
      <div class="row-actions" style="margin-bottom:10px;">
        <input id="orDeliverInput" type="text" placeholder="Enter Deliverable URL / GitHub Release / Staging Notes..." style="flex:1;" />
        <button class="btn btn-primary btn-sm" onclick="submitRoomDelivery('${esc(o.id)}')">Submit Delivery</button>
      </div>
      <div class="row-actions" style="justify-content:space-between;">
        <button class="btn btn-brand btn-sm" onclick="releaseOrder('${esc(o.id)}')">Approve &amp; Release Escrow</button>
        <div class="row-actions">
          <input id="orDisputeInput" type="text" placeholder="Dispute reason (if needed)..." style="width:200px;" />
          <button class="btn btn-danger btn-sm" onclick="submitRoomDispute('${esc(o.id)}')">Open Dispute</button>
        </div>
      </div>`;
  } else if (isDelivered) {
    html = `
      <div class="small" style="font-weight:700;color:var(--brand-soft-text);margin-bottom:8px;">✓ Delivery Submitted: ${esc(o.deliveryNote)}</div>
      <div class="row-actions" style="margin-bottom:10px;">
        <button class="btn btn-brand btn-sm" onclick="releaseOrder('${esc(o.id)}')">Approve Delivery &amp; Release Escrow</button>
        <input id="orRevisionInput" type="text" placeholder="Revision feedback..." style="flex:1;" />
        <button class="btn btn-outline btn-sm" onclick="submitRoomRevision('${esc(o.id)}')">Request Revision</button>
      </div>
      <div class="row-actions">
        <input id="orDisputeInput" type="text" placeholder="Escalate dispute reason..." style="flex:1;" />
        <button class="btn btn-danger btn-sm" onclick="submitRoomDispute('${esc(o.id)}')">Open 4-Stage Dispute</button>
      </div>`;
  } else if (isDisputed) {
    html = `
      <div class="small" style="font-weight:700;color:var(--danger);margin-bottom:8px;">⚠ Order Under 4-Stage Dispute Arbitration (Escrow Frozen)</div>
      ${isAdmin ? `
        <div class="row-actions">
          <button class="btn btn-brand btn-sm" onclick="resolveDispute('${esc(o.id)}','RELEASE_TO_SELLER')">Arbitrator Ruling: Release to Seller</button>
          <button class="btn btn-outline btn-sm" onclick="resolveDispute('${esc(o.id)}','REFUND_TO_BUYER')">Arbitrator Ruling: Refund Buyer</button>
        </div>` : `<p class="muted small" style="margin:0;">Awaiting Super Admin Arbitrator ruling.</p>`}`;
  } else if (o.review) {
    html = `<div class="small"><strong>Verified Buyer Review:</strong> <span class="star">${"★".repeat(o.review.rating)}</span> — "${esc(o.review.comment)}"</div>`;
  } else {
    state.activeReviewRating = 5;
    html = `
      <div class="small" style="font-weight:700;margin-bottom:8px;">⭐ Contract Complete! Leave a Verified Buyer Review</div>
      <div class="star-picker" style="margin-bottom:8px;">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn ${n === 5 ? "active" : ""}" data-star="${n}" onclick="pickReviewStar(${n})">${n} ★</button>`).join("")}
      </div>
      <div class="row-actions">
        <input id="orReviewInput" type="text" placeholder="Share your experience with @${esc(o.sellerUsername)}..." style="flex:1;" />
        <button class="btn btn-brand btn-sm" onclick="submitRoomReview('${esc(o.id)}')">Post Review</button>
      </div>`;
  }
  $("orActionsBox").innerHTML = html;
  $("orderRoomModal").classList.remove("hidden");
};

window.pickReviewStar = function (n) {
  state.activeReviewRating = n;
  document.querySelectorAll(".star-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.star) === n));
};

$("orSendMsgBtn").addEventListener("click", async () => {
  if (!state.activeOrderId) return;
  const text = $("orChatInput").value.trim();
  if (!text) return;
  try {
    await apiFetch("/api/v1/orders/message", {
      method: "POST",
      body: JSON.stringify({ orderId: state.activeOrderId, text, _hp_website: $("orHpTrap").value })
    });
    $("orChatInput").value = "";
    await loadEscrowAndAdmin();
    window.openOrderRoom(state.activeOrderId);
  } catch (e) { showToast(e.message); }
});

window.submitRoomDelivery = async function (orderId) {
  const note = ($("orDeliverInput")?.value || "").trim() || "Final files & live preview link uploaded cleanly in Order Room.";
  try {
    await apiFetch("/api/v1/orders/deliver", { method: "POST", body: JSON.stringify({ orderId, deliveryNote: note }) });
    showToast(`Delivery submitted for ${orderId}!`);
    await loadEscrowAndAdmin();
    window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.submitRoomRevision = async function (orderId) {
  const feedback = ($("orRevisionInput")?.value || "").trim() || "Please polish the requested details.";
  try {
    await apiFetch("/api/v1/orders/revision", { method: "POST", body: JSON.stringify({ orderId, feedback }) });
    showToast(`Revision requested on ${orderId}!`);
    await loadEscrowAndAdmin();
    window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.submitRoomDispute = async function (orderId) {
  const reason = ($("orDisputeInput")?.value || "").trim() || "Requesting 4-stage Admin Arbitration review.";
  try {
    await apiFetch("/api/v1/orders/dispute", { method: "POST", body: JSON.stringify({ orderId, reason }) });
    showToast(`Dispute opened on ${orderId} — Routed to ALG-8 Queue!`);
    await loadEscrowAndAdmin();
    window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.submitRoomReview = async function (orderId) {
  const comment = ($("orReviewInput")?.value || "").trim() || "Outstanding quality, fast delivery, and smooth Escrow experience!";
  try {
    await apiFetch("/api/v1/orders/review", {
      method: "POST",
      body: JSON.stringify({ orderId, rating: state.activeReviewRating, comment })
    });
    showToast("5-Star Review published & Gig rating updated!");
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
    window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.releaseOrder = async function (orderId) {
  try {
    await apiFetch("/api/v1/orders/release", { method: "POST", body: JSON.stringify({ orderId }) });
    showToast(`Escrow Released for ${orderId} — Seller Wallet & Revenue Updated!`);
    await loadEscrowAndAdmin();
    if (!$("orderRoomModal").classList.contains("hidden") && state.activeOrderId === orderId) window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.resolveDispute = async function (orderId, decision) {
  try {
    await apiFetch("/api/v1/orders/resolve", { method: "POST", body: JSON.stringify({ orderId, decision }) });
    showToast(`Arbitration Ruled: ${orderId} → ${decision}`);
    await loadEscrowAndAdmin();
    if (!$("orderRoomModal").classList.contains("hidden") && state.activeOrderId === orderId) window.openOrderRoom(orderId);
  } catch (e) { showToast(e.message); }
};

window.buyProduct = async function (productId) {
  if (!state.user) { showToast("অর্ডার করতে আগে লগইন করুন।"); return openAuthModal("login"); }
  try {
    const gateway = $("gatewaySelect").value;
    const res = await apiFetch("/api/v1/products/buy", { method: "POST", body: JSON.stringify({ productId, gateway }) });
    showToast(`Purchased! Instant Delivery unlocked (${res.order.id}) via ${gateway}`);
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
    window.switchTab("escrow");
  } catch (e) {
    showToast(e.message);
    if (e.message.toLowerCase().includes("log in")) openAuthModal("login");
  }
};

// Super Admin Governance Actions (Users, Bots, Gigs, Jobs)
window.adminUserAction = async function (userId, action) {
  try {
    const res = await apiFetch("/api/v1/admin/users/action", { method: "POST", body: JSON.stringify({ userId, action }) });
    showToast(`Admin Action ${res.action} applied to @${res.username}`);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
};

window.adminGigAction = async function (gigId, action) {
  try {
    await apiFetch("/api/v1/admin/gigs/action", { method: "POST", body: JSON.stringify({ gigId, action }) });
    showToast(`Gig ${gigId} → ${action}`);
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
};

window.adminJobAction = async function (jobId, action) {
  try {
    await apiFetch("/api/v1/admin/jobs/action", { method: "POST", body: JSON.stringify({ jobId, action }) });
    showToast(`Job ${jobId} → ${action}`);
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
};

$("reHandshakeBtn").addEventListener("click", async () => {
  await performSecurityHandshake(false);
  await loadEscrowAndAdmin();
});
$("purgeBotsBtn").addEventListener("click", async () => {
  try {
    const res = await apiFetch("/api/v1/admin/security/purge-bots", { method: "POST", body: JSON.stringify({ revokeAllOtherSessions: false }) });
    showToast(res.message);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});
$("revokeOtherSessionsBtn").addEventListener("click", async () => {
  try {
    const res = await apiFetch("/api/v1/admin/security/purge-bots", { method: "POST", body: JSON.stringify({ revokeAllOtherSessions: true }) });
    showToast(res.message);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

window.openProposalModal = function (jobId) {
  if (!state.user) { showToast("প্রপোজাল পাঠাতে আগে লগইন করুন।"); return openAuthModal("login"); }
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return;
  state.activeProposalJob = job;
  $("propJobSubtitle").textContent = `${job.title} • Cost: ${job.connectsRequired} Connects`;
  $("propBidUsd").value = job.budgetUsd;
  $("propCover").value = "";
  $("proposalModal").classList.remove("hidden");
};

// Refresh Marketplace Lists (Fault-Tolerant Promise.allSettled)
async function refreshMarketplaceData() {
  const [gR, jR, pR, aR] = await Promise.allSettled([
    apiFetch("/api/v1/gigs"),
    apiFetch("/api/v1/jobs"),
    apiFetch("/api/v1/products"),
    apiFetch("/api/v1/agencies")
  ]);
  const gData = gR.status === "fulfilled" ? gR.value : {};
  const jData = jR.status === "fulfilled" ? jR.value : {};
  const pData = pR.status === "fulfilled" ? pR.value : {};
  const aData = aR.status === "fulfilled" ? aR.value : {};
  if (Array.isArray(gData.gigs)) state.gigs = gData.gigs;
  if (Array.isArray(gData.reviews)) state.reviews = gData.reviews;
  if (Array.isArray(jData.jobs)) state.jobs = jData.jobs;
  if (Array.isArray(jData.contests)) state.contests = jData.contests;
  if (Array.isArray(jData.proposals)) state.proposals = jData.proposals;
  if (Array.isArray(jData.contestEntries)) state.contestEntries = jData.contestEntries;
  if (Array.isArray(pData.products)) state.products = pData.products;
  if (Array.isArray(aData.agencies)) state.agencies = aData.agencies;
  renderGigs();
  renderJobs();
  renderProducts();
  renderAgencies();
}

// Load Live Escrow, Wallet, Security Shield, Moderation & Server Telemetry (Fault-Tolerant!)
async function loadEscrowAndAdmin() {
  try {
    const results = await Promise.allSettled([
      apiFetch("/api/v1/wallet"),
      apiFetch("/api/v1/orders"),
      apiFetch("/api/v1/admin/overview"),
      apiFetch("/api/v1/backup/list"),
      apiFetch("/api/v1/health"),
      apiFetch("/api/v1/admin/users"),
      apiFetch("/api/v1/admin/security"),
      apiFetch("/api/v1/coupons"),
      apiFetch("/api/v1/admin/analytics")
    ]);
    const val = (i, fb) => (results[i] && results[i].status === "fulfilled" && results[i].value ? results[i].value : fb);
    const wallet = val(0, { fxUsdToBdt: 120, walletUsd: 0, walletBdt: 0, escrowFloatUsd: 0, platformRevenueUsd: 0, ledgerIntegrity: { balanced: true }, recentEntries: [], payouts: [] });
    const ordData = val(1, { orders: [] });
    const admin = val(2, { gmvUsd: 0, usersCount: 0, ordersCount: 0, openDisputesCount: 0, blockedBotsCount: 0, feeRules: { sellerCommissionPct: 10, buyerServiceFeePct: 5.5 }, auditLogs: [] });
    const backups = val(3, { backups: [] });
    const health = val(4, { ok: false, status: "RECONNECTING", version: "14.1.0", d1Tables: 17, edgeColo: "DAC", tlsVersion: "TLSv1.3" });
    const adminUsers = val(5, { users: [], disputes: [] });
    const secData = val(6, { verifiedHandshakes: 0, activeSessions: 0, blockedBots: [], flaggedBotUsers: 0, rateLimitHits: 0, securityEvents: [] });
    const couponData = val(7, { coupons: [] });
    const analytics = val(8, { gmvByGateway: {} });
    state.coupons = couponData.coupons || [];
    state.orders = ordData.orders || [];
    state.fxRate = wallet.fxUsdToBdt || 120;
    state.buyerFeePct = admin.feeRules.buyerServiceFeePct ?? 5;
    state.walletUsd = wallet.walletUsd || 0;
    window.__omniHudStats = { user: state.user, ordersCount: state.orders.length, walletUsd: state.walletUsd, fxRate: state.fxRate };
    if (window.OmniEasyUX) window.OmniEasyUX.updateGamerHud(window.__omniHudStats);
    if ($("kpiFx")) $("kpiFx").textContent = `৳${state.fxRate}`;
    if ($("kpiSellerFee")) $("kpiSellerFee").textContent = `${admin.feeRules.sellerCommissionPct}%`;
    if ($("navOrdersPill")) $("navOrdersPill").textContent = state.orders.length;
    if ($("navDisputesPill")) $("navDisputesPill").textContent = (admin.openDisputesCount || 0) + (admin.blockedBotsCount || 0);

    $("walletBal").textContent = fmtMoney(wallet.walletUsd);
    if ($("walletBalSub")) $("walletBalSub").textContent = `≈ ৳${Number(wallet.walletBdt || 0).toLocaleString()} BDT Available`;
    $("escrowFloat").textContent = fmtMoney(wallet.escrowFloatUsd);
    $("platformRev").textContent = fmtMoney(wallet.platformRevenueUsd);
    $("ledgerCheck").textContent = wallet.ledgerIntegrity.balanced ? "100% Balanced" : "Check!";
    if ($("sideLedger")) $("sideLedger").textContent = wallet.ledgerIntegrity.balanced ? "Balanced ✓" : "Alert";

    // Server & Security KPI Cards (Real Cloudflare Workers + APAC D1 Telemetry)
    if ($("srvStatusVal")) $("srvStatusVal").textContent = health.ok ? `🟢 ${health.status || "ONLINE"} (${health.edgeColo || "DAC"})` : "⚠️ অফলাইন";
    if ($("srvPortFoot")) $("srvPortFoot").textContent = `Cloudflare D1 (${health.d1Tables || 17} টেবিল) • v${health.version || "14.0.0"} • ${health.tlsVersion || "TLSv1.3"}`;
    if ($("srvHsVal")) $("srvHsVal").textContent = secData.verifiedHandshakes;
    if ($("srvSessionsFoot")) $("srvSessionsFoot").textContent = `${secData.activeSessions} Active Sessions`;
    if ($("srvBotsVal")) $("srvBotsVal").textContent = (secData.blockedBots || []).length + (secData.flaggedBotUsers || 0);
    if ($("srvRateFoot")) $("srvRateFoot").textContent = `${secData.rateLimitHits} Rate-Limit Blocks`;
    if ($("srvGmvVal")) $("srvGmvVal").textContent = fmtMoney(admin.gmvUsd);
    if ($("srvUsersFoot")) $("srvUsersFoot").textContent = `${admin.usersCount} রিয়েল D1 ইউজার • ${admin.ordersCount || 0} অর্ডার`;
    $("healthJson").textContent = JSON.stringify(health, null, 2);

    // Security Events List
    if ($("securityEventsList")) {
      const evs = secData.securityEvents || [];
      $("securityEventsList").innerHTML = evs.length
        ? evs.slice(0, 8).map((e) => `
            <div class="item-row">
              <div>
                <span class="pill ${e.severity === "HIGH" ? "pill-red" : e.severity === "WARN" ? "pill-warn" : "pill-green"}">${esc(e.type)}</span>
                <strong style="margin-left:6px;">${esc(e.actor)}</strong><br/>
                <span class="muted small">${esc(e.detail)}</span>
              </div>
            </div>
          `).join("")
        : `<p class="muted small" style="margin:0;">All clear — zero bot intrusions detected ✓</p>`;
    }

    // Orders List with "Open Order Room"
    $("ordersList").innerHTML = state.orders.length
      ? state.orders.map((o) => {
          const st = o.escrowStatus;
          const isDisputed = st === "DISPUTED";
          const isSettled = ["RELEASED_TO_WALLET", "REFUNDED_TO_BUYER", "INSTANT_DELIVERED"].includes(st);
          const isDelivered = st === "DELIVERED_PENDING_APPROVAL";
          const pillCls = isDisputed ? "pill-red" : isSettled ? "pill-green" : isDelivered ? "pill-blue" : "pill-warn";
          const stepCount = isSettled ? 4 : isDelivered ? 3 : 2;
          return `
            <div class="item-row" style="flex-direction:column;align-items:stretch;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                <div>
                  <span class="pill ${pillCls}">${esc(st)}</span>
                  <span class="pill pill-blue">${esc(o.gateway)}</span>
                  <strong style="margin-left:6px;">${esc(o.id)}</strong> — ${esc(o.title)}<br/>
                  <span class="muted small">Subtotal: ${fmtMoney(o.subtotalCents / 100)} • Seller: @${esc(o.sellerUsername)} • ${(o.messages || []).length} messages</span>
                </div>
                <div class="row-actions">
                  <button class="btn btn-primary btn-sm" onclick="openOrderRoom('${esc(o.id)}')">🛡️ অর্ডার রুম খোলো</button>
                  <button class="btn btn-outline btn-sm" onclick="openInvoiceModal('${esc(o.id)}')">📄 রিসিপ্ট</button>
                  ${!isSettled && !isDisputed ? `<button class="btn btn-brand btn-sm" onclick="releaseOrder('${esc(o.id)}')">✓ অ্যাপ্রুভ ও টাকা রিলিজ</button>` : ""}
                </div>
              </div>
              <div class="escrow-steps">
                <div class="escrow-step ${stepCount >= 1 ? "done" : ""}"></div>
                <div class="escrow-step ${stepCount >= 2 ? "done" : ""}"></div>
                <div class="escrow-step ${stepCount >= 3 ? "done" : ""}"></div>
                <div class="escrow-step ${stepCount >= 4 ? "done" : ""}"></div>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="muted small">No Escrow orders yet. Go to <strong>Explore &amp; Gigs</strong> and click any Gig to fund Escrow!</p>`;

    // Payout Receipts
    if ($("payoutsList")) {
      const pos = wallet.payouts || [];
      $("payoutsList").innerHTML = pos.length
        ? pos.map((p) => `
            <div class="item-row">
              <div>
                <span class="pill pill-green">${esc(p.method)} PAYOUT</span>
                <strong style="margin-left:6px;">${esc(p.id)}</strong> (@${esc(p.username)})<br/>
                <span class="muted small">${esc(p.accountRef)} • ৳${Number(p.amountBdt || 0).toLocaleString()} BDT</span>
              </div>
              <strong>${fmtMoney(p.amountUsd)}</strong>
            </div>
          `).join("")
        : "";
    }

    // Immutable Double-Entry Ledger Table
    if ($("ledgerTableBody")) {
      const entries = [...(wallet.recentEntries || [])].reverse();
      $("ledgerTableBody").innerHTML = entries.length
        ? entries.map((e) => `
            <tr>
              <td class="mono">${esc(e.accountCode)}</td>
              <td><span class="pill ${e.direction === "DEBIT" ? "pill-warn" : "pill-green"}">${esc(e.direction)}</span></td>
              <td><strong>${fmtMoney(e.amountCents / 100)}</strong></td>
              <td class="mono muted">${esc(e.transactionId)}</td>
            </tr>
          `).join("")
        : `<tr><td colspan="4" class="muted">No ledger entries recorded yet.</td></tr>`;
    }

    // Full Admin User & Bot Governance
    const isAdmin = state.user?.role === "SUPER_ADMIN";
    if ($("adminUsersList")) {
      $("adminUsersList").innerHTML = (adminUsers.users || []).map((u) => `
        <div class="item-row" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>@${esc(u.username)}</strong> <span class="pill pill-blue">${esc(u.role)}</span>
              <span class="pill ${u.kycStatus === "VERIFIED" ? "pill-green" : "pill-warn"}">KYC: ${esc(u.kycStatus)}</span>
              ${u.accountStatus === "SUSPENDED" ? `<span class="pill pill-red">SUSPENDED</span>` : ""}
              ${u.isBotFlagged ? `<span class="pill pill-red">BOT FLAGGED</span>` : ""}
              <br/><span class="muted small">${esc(u.email)} • Wallet: <strong>${fmtMoney(u.walletUsd)}</strong> • ${Number(u.connects)} Connects • ${esc(u.sellerLevel)}</span>
            </div>
          </div>
          ${isAdmin && u.role !== "SUPER_ADMIN" ? `
            <div class="row-actions" style="margin-top:6px;">
              ${u.kycStatus !== "VERIFIED" ? `<button class="btn btn-brand btn-sm" onclick="adminUserAction('${esc(u.id)}','VERIFY_KYC')">Verify KYC</button>` : ""}
              <button class="btn btn-outline btn-sm" onclick="adminUserAction('${esc(u.id)}','PROMOTE_PRO')">Make Pro</button>
              <button class="btn btn-outline btn-sm" onclick="adminUserAction('${esc(u.id)}','GRANT_CONNECTS')">+50 Connects</button>
              ${u.accountStatus === "SUSPENDED"
                ? `<button class="btn btn-brand btn-sm" onclick="adminUserAction('${esc(u.id)}','ACTIVATE')">Restore</button>`
                : `<button class="btn btn-danger btn-sm" onclick="adminUserAction('${esc(u.id)}','SUSPEND')">Suspend</button>`}
              <button class="btn btn-danger btn-sm" onclick="adminUserAction('${esc(u.id)}','DELETE_BOT')">Remove Bot</button>
            </div>` : ""}
        </div>
      `).join("");
    }

    // Admin Marketplace Moderation (Gigs & Jobs)
    if ($("adminModerationList")) {
      const gigRows = state.gigs.map((g) => `
        <div class="item-row" style="flex-wrap:wrap;">
          <div>
            <span class="pill ${g.status === "PAUSED" ? "pill-warn" : "pill-green"}">GIG • ${esc(g.status || "ACTIVE")}</span>
            <strong style="margin-left:6px;">${esc(g.title)}</strong>
          </div>
          ${isAdmin ? `
            <div class="row-actions">
              <button class="btn btn-outline btn-sm" onclick="adminGigAction('${esc(g.id)}','${g.status === "PAUSED" ? "ACTIVATE" : "PAUSE"}')">${g.status === "PAUSED" ? "Activate" : "Pause"}</button>
              <button class="btn btn-danger btn-sm" onclick="adminGigAction('${esc(g.id)}','DELETE')">Delete</button>
            </div>` : `<span class="small muted">Sign in as Admin</span>`}
        </div>
      `).join("");
      const jobRows = state.jobs.map((j) => `
        <div class="item-row" style="flex-wrap:wrap;">
          <div>
            <span class="pill ${j.status === "OPEN" ? "pill-blue" : "pill-warn"}">JOB • ${esc(j.status || "OPEN")}</span>
            <strong style="margin-left:6px;">${esc(j.title)}</strong>
          </div>
          ${isAdmin ? `
            <div class="row-actions">
              <button class="btn btn-outline btn-sm" onclick="adminJobAction('${esc(j.id)}','${j.status === "OPEN" ? "CLOSE" : "REOPEN"}')">${j.status === "OPEN" ? "Close" : "Reopen"}</button>
              <button class="btn btn-danger btn-sm" onclick="adminJobAction('${esc(j.id)}','DELETE')">Delete</button>
            </div>` : ""}
        </div>
      `).join("");
      $("adminModerationList").innerHTML = gigRows + jobRows;
    }

    // Admin Disputes Queue
    if ($("adminDisputesList")) {
      const ds = adminUsers.disputes || [];
      $("adminDisputesList").innerHTML = ds.length
        ? ds.map((d) => `
            <div class="item-row" style="flex-wrap:wrap;">
              <div>
                <span class="pill ${d.status === "OPEN" ? "pill-red" : "pill-green"}">${esc(d.status)}</span>
                <span class="pill pill-warn">ALG-8 Priority: ${Number(d.priorityScore || 0)}</span>
                <strong style="margin-left:6px;">${esc(d.orderId)}</strong> (${fmtMoney(d.amountUsd)})<br/>
                <span class="muted small">Opened by @${esc(d.openedBy)} — ${esc(d.reason)}</span>
              </div>
              ${d.status === "OPEN" && isAdmin ? `
                <div class="row-actions">
                  <button class="btn btn-brand btn-sm" onclick="resolveDispute('${esc(d.orderId)}','RELEASE_TO_SELLER')">Release Seller</button>
                  <button class="btn btn-outline btn-sm" onclick="resolveDispute('${esc(d.orderId)}','REFUND_TO_BUYER')">Refund Buyer</button>
                </div>` : `<span class="pill">${esc(d.resolution || d.stage)}</span>`}
            </div>
          `).join("")
        : `<p class="muted small" style="margin:0;">Zero open disputes. All Escrow contracts healthy ✓</p>`;
    }

    // Revenue Analytics by Payment Gateway
    if ($("gatewayAnalyticsBox") && analytics) {
      const gwMap = analytics.gmvByGateway || {};
      const entries = Object.entries(gwMap);
      const totalGmv = entries.reduce((acc, [, v]) => acc + Number(v || 0), 0) || 1;
      $("gatewayAnalyticsBox").innerHTML = entries.length
        ? entries.sort((a, b) => b[1] - a[1]).map(([gw, val]) => {
            const pct = Math.round((Number(val) / totalGmv) * 100);
            return `<div class="analytics-bar-row">
              <div class="analytics-bar-head"><span>${esc(gw)}</span><span>${fmtMoney(val)} (${pct}%)</span></div>
              <div class="analytics-track"><div class="analytics-fill" style="width:${Math.max(4, pct)}%;"></div></div>
            </div>`;
          }).join("")
        : `<p class="muted small" style="margin:0;">Place orders to see live revenue analytics by gateway.</p>`;
    }

    // Admin Promo Codes List
    if ($("adminCouponsList")) {
      $("adminCouponsList").innerHTML = state.coupons.length
        ? state.coupons.map((cp) => `
            <div class="item-row" style="flex-wrap:wrap;">
              <div>
                <span class="pill ${cp.active ? "pill-green" : "pill-red"}">${esc(cp.code)}</span>
                <strong style="margin-left:6px;">${Number(cp.discountPct)}% OFF</strong>
                <span class="muted small"> (max $${Number(cp.maxDiscountUsd)} • ${Number(cp.uses || 0)} uses)</span>
              </div>
              ${isAdmin ? `<div class="row-actions">
                <button class="btn btn-outline btn-sm" onclick="adminCouponAction('${esc(cp.code)}','TOGGLE')">${cp.active ? "Pause" : "Enable"}</button>
                <button class="btn btn-danger btn-sm" onclick="adminCouponAction('${esc(cp.code)}','DELETE')">Delete</button>
              </div>` : ""}
            </div>
          `).join("")
        : `<p class="muted small" style="margin:0;">No active promo codes yet.</p>`;
    }

    $("backupsList").innerHTML = backups.backups.length
      ? backups.backups.map((b) => `<div class="item-row"><div><strong>${esc(b.fileName)}</strong><br/><span class="muted small">${(b.sizeBytes / 1024).toFixed(1)} KB</span></div>${isAdmin ? `<button class="btn btn-outline btn-sm" onclick="restoreBackupSnapshot('${esc(b.fileName)}')">↺ Restore</button>` : `<span class="pill">${(b.sizeBytes / 1024).toFixed(1)} KB</span>`}</div>`).join("")
      : `<p class="muted small">No snapshots yet. Click <strong>Create Backup Snapshot</strong> above.</p>`;

    $("auditList").innerHTML = (admin.auditLogs || []).map((a) => `
      <div class="timeline-item">
        <span class="tl-dot"></span>
        <div>
          <strong>${esc(a.action)}</strong> <span class="pill" style="margin-left:4px;">${esc(a.actor)}</span><br/>
          <span class="muted small">${esc(a.details)}</span>
        </div>
      </div>
    `).join("");
    if (typeof window.refreshOwnerProfitHub === "function") window.refreshOwnerProfitHub();
    if (typeof window.refreshAccountCenter === "function") window.refreshAccountCenter();
  } catch (err) { console.warn(err); }
}

window.refreshAllOmniViews = async function () {
  try {
    const me = await apiFetch("/api/v1/auth/me");
    state.user = me.user;
    updateAuthUI();
    await loadMasterSiteConfig();
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
  } catch {}
};

// Auth Modal (Sign In + Email OTP Login + Register + Password Reset)
window.fillDemo = (email, pass) => {
  if ($("loginEmail")) $("loginEmail").value = email;
  if ($("loginPass")) $("loginPass").value = pass;
  if ($("authHpTrap")) $("authHpTrap").value = "";
};
function openAuthModal(mode = "login") {
  if ($("authMsg")) $("authMsg").textContent = "";
  if ($("authHpTrap")) $("authHpTrap").value = "";
  const isLogin = mode === "login";
  const isOtp = mode === "otp";
  const isReg = mode === "register";
  const isSocial = mode === "social";
  $("tabLoginMode")?.classList.toggle("active", isLogin);
  $("tabSocialMode")?.classList.toggle("active", isSocial);
  $("tabOtpMode")?.classList.toggle("active", isOtp);
  $("tabRegisterMode")?.classList.toggle("active", isReg);
  $("loginFormPane")?.classList.toggle("hidden", !isLogin);
  $("otpFormPane")?.classList.toggle("hidden", !isOtp);
  $("registerFormPane")?.classList.toggle("hidden", !isReg);
  $("socialOAuthPane")?.classList.toggle("hidden", !isSocial);
  $("authModal")?.classList.remove("hidden");
}
window.openAuthModal = openAuthModal;
$("tabLoginMode")?.addEventListener("click", () => openAuthModal("login"));
$("tabSocialMode")?.addEventListener("click", () => {
  if (window.OmniAuthPro && typeof window.OmniAuthPro.openSocialSignIn === "function") window.OmniAuthPro.openSocialSignIn("google");
  else openAuthModal("social");
});
$("tabOtpMode")?.addEventListener("click", () => openAuthModal("otp"));
$("tabRegisterMode")?.addEventListener("click", () => openAuthModal("register"));
$("openAuthBtn")?.addEventListener("click", () => openAuthModal("login"));

function updateAuthUI() {
  if (state.user) {
    $("userPill").textContent = `${state.user.username} (${state.user.role})`;
    $("userPill").classList.remove("hidden");
    if ($("connectsPill")) {
      $("connectsPill").textContent = `${Number(state.user.connects || 0)} ⚡ এনার্জি`;
      $("connectsPill").classList.remove("hidden");
    }
    $("logoutBtn").classList.remove("hidden");
    $("openAuthBtn").classList.add("hidden");
  } else {
    $("userPill").classList.add("hidden");
    if ($("connectsPill")) $("connectsPill").classList.add("hidden");
    $("logoutBtn").classList.add("hidden");
    $("openAuthBtn").classList.remove("hidden");
  }
  renderGigs();
  window.__omniHudStats = { user: state.user, ordersCount: state.orders.length, walletUsd: state.walletUsd };
  if (window.OmniEasyUX) window.OmniEasyUX.updateGamerHud(window.__omniHudStats);
  if (window.OmniUnifiedHub) window.OmniUnifiedHub.sync();
  if (typeof window.refreshAccountCenter === "function") window.refreshAccountCenter();
  if (window.OmniMessaging) window.OmniMessaging.refresh();
  if (window.OmniOwnerControl) window.OmniOwnerControl.refresh();
}
window.updateAuthUI = updateAuthUI;

async function handleLoginSubmit() {
  const btn = $("submitLoginBtn");
  try {
    if ($("authMsg")) $("authMsg").textContent = "";
    const emailVal = ($("loginEmail")?.value || "").trim();
    const passVal = $("loginPass")?.value || "";
    if (!emailVal || !passVal) {
      if ($("authMsg")) $("authMsg").textContent = "ইমেইল/ইউজারনেম এবং পাসওয়ার্ড দিন।";
      return showToast("⚠️ ইমেইল এবং পাসওয়ার্ড দিন।");
    }
    if (btn) { btn.disabled = true; btn.textContent = "⏳ লগইন হচ্ছে..."; }
    const res = await apiFetch("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: emailVal,
        password: passVal,
        bkashNumber: ($("loginBkash")?.value || "").trim(),
        _hp_website: ""
      })
    });
    state.user = res.user;
    if (res.user?.bkashNumber && $("bkSenderInput")) $("bkSenderInput").value = res.user.bkashNumber;
    if (res.user?.bkashNumber && $("wdAccountRef")) $("wdAccountRef").value = res.user.bkashNumber;
    updateAuthUI();
    closeAllModals();
    showToast(`✅ স্বাগতম ${res.user.fullName}! (রিয়েল D1 লগইন সফল)`);
    await loadEscrowAndAdmin();
  } catch (e) {
    if ($("authMsg")) $("authMsg").textContent = e.message;
    showToast(`⚠️ ${e.message}`);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "লগইন করো →"; }
  }
}
$("submitLoginBtn")?.addEventListener("click", handleLoginSubmit);
["loginEmail", "loginPass", "loginBkash"].forEach((id) => {
  $(id)?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); handleLoginSubmit(); } });
});

async function handleRegisterSubmit() {
  try {
    if ($("authMsg")) $("authMsg").textContent = "";
    const res = await apiFetch("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: ($("regUser")?.value || "").trim(),
        fullName: ($("regName")?.value || "").trim(),
        email: ($("regEmail")?.value || "").trim(),
        bkashNumber: ($("regBkash")?.value || "").trim(),
        payoutMethod: $("regPayoutMethod")?.value || "bKash",
        password: $("regPass")?.value || "",
        role: $("regRole")?.value || "PERSONAL",
        githubHandle: ($("regGithub")?.value || "").trim(),
        _hp_website: ""
      })
    });
    state.user = res.user;
    if (res.user?.bkashNumber && $("bkSenderInput")) $("bkSenderInput").value = res.user.bkashNumber;
    if (res.user?.bkashNumber && $("wdAccountRef")) $("wdAccountRef").value = res.user.bkashNumber;
    updateAuthUI();
    if (res.requiresVerification && res.verificationOtp && window.OmniAuthPro) {
      openAuthModal("otp");
      if ($("otpLoginEmail")) $("otpLoginEmail").value = res.user.email || "";
      if ($("otpCodeInput")) $("otpCodeInput").value = res.verificationOtp;
      if ($("otpLiveInboxCard")) {
        $("otpLiveInboxCard").classList.remove("hidden");
        $("otpLiveInboxCard").innerHTML =
          `<div><strong>🎉 @${esc(res.user.username)} তৈরি হয়েছে! এখনই ভেরিফাই করুন:</strong>` +
          `<div class="small muted">আপনার রিয়েল D1 ভেরিফিকেশন OTP: <strong style="color:var(--brand);font-size:16px;">${esc(res.verificationOtp)}</strong> (অটো-ফিল করা হয়েছে — নিচের '✅ OTP ভেরিফাই' চাপুন!)</div></div>`;
      }
      showToast(`🎉 @${res.user.username} তৈরি হয়েছে! ভেরিফিকেশন OTP (${res.verificationOtp}) অটো-ফিল করা হয়েছে!`);
    } else {
      closeAllModals();
      showToast(res.deliveredByRealEmail
        ? `🎉 স্বাগতম @${res.user.username}! অ্যাকাউন্ট তৈরি ও লগইন সফল (+২৫ এনার্জি) — আপনার ইমেইল ইনবক্সে ভেরিফিকেশন কোড পাঠানো হয়েছে!`
        : `🎉 স্বাগতম @${res.user.username}! অ্যাকাউন্ট তৈরি ও +২৫ এনার্জি যুক্ত হয়েছে!`);
    }
    await loadEscrowAndAdmin();
  } catch (e) {
    if ($("authMsg")) $("authMsg").textContent = e.message;
    showToast(`⚠️ ${e.message}`);
  }
}
$("submitRegisterBtn")?.addEventListener("click", handleRegisterSubmit);

$("logoutBtn").addEventListener("click", async () => {
  await apiFetch("/api/v1/auth/logout", { method: "POST" });
  state.user = null;
  updateAuthUI();
  showToast("নিরাপদে লগআউট সম্পন্ন হয়েছে।");
  await loadEscrowAndAdmin();
});

// Publish Gig, Post Job, Submit Proposal, Create Agency & Withdraw Modals
$("openGigModalBtn").addEventListener("click", () => {
  if (!state.user) return openAuthModal("login");
  $("gigModal").classList.remove("hidden");
});
$("submitGigBtn").addEventListener("click", async () => {
  const btn = $("submitGigBtn");
  const title = $("newGigTitle").value.trim();
  if (title.length < 5) return showToast("⚠️ গিগের সুন্দর একটি শিরোনাম দিন (কমপক্ষে ৫ অক্ষর)।");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ পাবলিশ হচ্ছে..."; }
  try {
    await apiFetch("/api/v1/gigs", {
      method: "POST",
      body: JSON.stringify({
        title,
        description: $("newGigDesc").value.trim(),
        category: $("newGigCat").value,
        deliveryDays: Number($("newGigDays").value) || 3,
        basicUsd: Number($("newGigBasic").value) || 25,
        standardUsd: Number($("newGigStd").value) || 60,
        premiumUsd: Number($("newGigPro").value) || 120,
        coverImageUrl: ($("newGigCoverImg")?.value || "").trim(),
        audioUrl: ($("newGigAudioUrl")?.value || "").trim(),
        videoUrl: ($("newGigVideoUrl")?.value || "").trim()
      })
    });
    await refreshMarketplaceData();
    closeAllModals();
    $("newGigTitle").value = ""; $("newGigDesc").value = "";
    if ($("newGigCoverImg")) $("newGigCoverImg").value = "";
    if ($("newGigAudioUrl")) $("newGigAudioUrl").value = "";
    if ($("newGigVideoUrl")) $("newGigVideoUrl").value = "";
    if ($("newGigMediaPreview")) $("newGigMediaPreview").innerHTML = "";
    showToast("✅ অভিনন্দন! আপনার মিডিয়া-ভেরিফায়েড গিগ মার্কেটপ্লেসে লাইভ পাবলিশ হয়েছে!");
    window.switchTab("explore");
    $("gigsGrid")?.scrollIntoView({ behavior: "smooth" });
    await loadEscrowAndAdmin();
  } catch (e) { showToast(`⚠️ ${e.message}`); }
  finally { if (btn) { btn.disabled = false; btn.textContent = "🚀 গিগ পাবলিশ করুন"; } }
});

$("openJobModalBtn").addEventListener("click", () => {
  if (!state.user) return openAuthModal("login");
  $("jobModal").classList.remove("hidden");
});
$("submitJobBtn").addEventListener("click", async () => {
  const btn = $("submitJobBtn");
  const title = $("newJobTitle").value.trim();
  if (title.length < 5) return showToast("⚠️ জবের স্পষ্ট শিরোনাম দিন (কমপক্ষে ৫ অক্ষর)।");
  if (btn) { btn.disabled = true; btn.textContent = "⏳ পোস্ট হচ্ছে..."; }
  try {
    await apiFetch("/api/v1/jobs", {
      method: "POST",
      body: JSON.stringify({
        title,
        budgetType: $("newJobType").value,
        budgetUsd: Number($("newJobBudget").value) || 50,
        skills: $("newJobSkills").value
      })
    });
    await refreshMarketplaceData();
    closeAllModals();
    $("newJobTitle").value = "";
    showToast("✅ আপনার জব মার্কেটপ্লেসে লাইভ পোস্ট হয়েছে — এখন ফ্রিল্যান্সাররা প্রপোজাল দিতে পারবে!");
    window.switchTab("jobs");
    await loadEscrowAndAdmin();
  } catch (e) { showToast(`⚠️ ${e.message}`); }
  finally { if (btn) { btn.disabled = false; btn.textContent = "📝 জব পোস্ট করুন"; } }
});

$("autofill4PBtn").addEventListener("click", () => {
  const job = state.activeProposalJob;
  const gh = $("githubUserInput").value.trim() || "mdaminulislamasif";
  if (window.OmniCompanyEngine && job) {
    $("propCover").value = window.OmniCompanyEngine.generate4PProposal(
      job.buyerName, job.title, `https://github.com/${gh}`, $("propDays").value
    );
  }
});
$("submitPropBtn").addEventListener("click", async () => {
  if (!state.activeProposalJob) return;
  try {
    const res = await apiFetch("/api/v1/jobs/propose", {
      method: "POST",
      body: JSON.stringify({
        jobId: state.activeProposalJob.id,
        bidUsd: Number($("propBidUsd").value),
        deliveryDays: Number($("propDays").value),
        coverLetter: $("propCover").value.trim(),
        _hp_website: $("propHpTrap").value
      })
    });
    if (state.user) state.user.connects = res.remainingConnects;
    updateAuthUI();
    await refreshMarketplaceData();
    closeAllModals();
    showToast(`Proposal sent! Remaining Connects: ${res.remainingConnects}`);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

$("openAgencyModalBtn").addEventListener("click", () => {
  if (!state.user) return openAuthModal("login");
  $("agencyModal").classList.remove("hidden");
});
$("submitAgencyBtn").addEventListener("click", async () => {
  try {
    await apiFetch("/api/v1/agencies", {
      method: "POST",
      body: JSON.stringify({
        name: $("agnName").value.trim(),
        tagline: $("agnTagline").value.trim(),
        members: [
          { name: `${state.user.username} (Lead)`, role: "Lead", splitPct: Number($("agnPct1").value) },
          { name: "Agency Treasury", role: "Operations", splitPct: Number($("agnPct2").value) },
          { name: "QA & Design", role: "Quality", splitPct: Number($("agnPct3").value) }
        ]
      })
    });
    await refreshMarketplaceData();
    closeAllModals();
    $("agnName").value = "";
    showToast("Agency Studio launched with 100% atomic revenue splits!");
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

function updateWithdrawPreview() {
  const amt = Number($("wdAmount").value) || 0;
  const method = $("wdMethod").value;
  const bdt = Math.round(amt * state.fxRate).toLocaleString();
  $("wdPreview").textContent = ["bKash", "Nagad", "LocalBankEFT"].includes(method)
    ? `Estimated Bangladesh Payout via ${method}: ৳${bdt} BDT (FX ৳${state.fxRate}/USD)`
    : `Estimated Global Payout via ${method}: $${amt.toFixed(2)} USD`;
}
$("wdAmount").addEventListener("input", updateWithdrawPreview);
$("wdMethod").addEventListener("change", updateWithdrawPreview);
$("openWithdrawModalBtn").addEventListener("click", () => {
  if (!state.user) return openAuthModal("login");
  $("withdrawAvailSub").textContent = `Available balance for @${state.user.username}: ${fmtMoney(state.walletUsd)} (KYC: ${state.user.kycStatus})`;
  $("wdAmount").value = Math.min(25, Math.max(1, state.walletUsd)).toFixed(2);
  updateWithdrawPreview();
  $("withdrawModal").classList.remove("hidden");
});
$("submitWithdrawBtn").addEventListener("click", async () => {
  try {
    const res = await apiFetch("/api/v1/wallet/withdraw", {
      method: "POST",
      body: JSON.stringify({
        amountUsd: Number($("wdAmount").value),
        method: $("wdMethod").value,
        accountRef: $("wdAccountRef").value.trim()
      })
    });
    closeAllModals();
    showToast(`Payout ${res.payout.id} processed via ${res.payout.method}!`);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

$("refreshHealthBtn").addEventListener("click", loadEscrowAndAdmin);
$("createBackupBtn").addEventListener("click", async () => {
  try {
    const res = await apiFetch("/api/v1/backup/create", { method: "POST" });
    showToast(`Snapshot saved: ${res.snapshot.fileName}`);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

// Algorithms Lab & Guidelines Rendering
function initAlgorithmsAndGuidelines() {
  const A = window.OmniAlgorithms;
  const C = window.OmniCompanyEngine;
  if (C && $("companyRulesList")) {
    $("companyRulesList").innerHTML = C.companyRules.map((r) => `
      <div class="item-row"><div><span class="pill pill-blue">${esc(r.code)} • ${esc(r.category)}</span><div style="font-weight:700;margin-top:4px;">${esc(r.title)}</div><span class="muted small">${esc(r.detail)}</span></div></div>
    `).join("");
    $("usingGuidesList").innerHTML = C.usingGuides.map((g) => `
      <div class="item-row"><div><strong>${esc(g.role)}</strong><br/><span class="muted small">${esc(g.steps)}</span></div></div>
    `).join("");

    const doneSet = new Set(JSON.parse(localStorage.getItem("omniwork_learn_done") || "[]"));
    const renderChecklist = () => {
      const pct = C.learningRoadmap.length ? Math.round((doneSet.size / C.learningRoadmap.length) * 100) : 0;
      $("learnProgressBadge").textContent = `Learning Progress: ${pct}%`;
      if ($("learnProgressBar")) $("learnProgressBar").style.width = `${pct}%`;
      $("learningList").innerHTML = C.learningRoadmap.map((item) => `
        <label class="item-row" style="cursor:pointer;justify-content:flex-start;align-items:flex-start;">
          <input type="checkbox" style="margin-top:4px;accent-color:var(--brand);" ${doneSet.has(item.id) ? "checked" : ""} onchange="toggleLearnStep('${esc(item.id)}')" />
          <div><strong>${esc(item.stage)}</strong><br/><span class="muted small">${esc(item.task)}</span></div>
        </label>
      `).join("");
    };
    window.toggleLearnStep = (id) => {
      if (doneSet.has(id)) doneSet.delete(id); else doneSet.add(id);
      localStorage.setItem("omniwork_learn_done", JSON.stringify([...doneSet]));
      renderChecklist();
    };
    renderChecklist();

    $("genProposalBtn").onclick = () => {
      const gh = $("githubUserInput").value.trim() || localStorage.getItem("omniwork_github_user") || "mdaminulislamasif";
      $("proposalOut").textContent = C.generate4PProposal(
        $("pClient").value, $("pGoal").value, `https://github.com/${gh}`, $("pDays").value
      );
    };
    if ($("copyProposalBtn")) {
      $("copyProposalBtn").onclick = async () => {
        try { await navigator.clipboard.writeText($("proposalOut").textContent); showToast("4P Proposal copied!"); }
        catch { showToast("Select and copy proposal text."); }
      };
    }
    $("genProposalBtn").click();
  }

  if (A && $("runFinanceAlgBtn")) {
    $("runFinanceAlgBtn").onclick = () => {
      try {
        const orderCents = Math.round(Number($("algOrderUsd").value) * 100);
        const priorCents = Math.round(Number($("algPriorUsd").value) * 100);
        const pcts = $("algSplits").value.split(",").map((s) => Number(s.trim()));
        const comm = A.computeSlidingCommissionCents(priorCents, orderCents);
        const split = A.computeAgencyAtomicSplit(comm.netSellerCents, [
          { name: "Lead Specialist", pct: pcts[0] || 0 },
          { name: "Agency Treasury", pct: pcts[1] || 0 },
          { name: "Business Dev / QA", pct: pcts[2] || 0 }
        ]);
        $("financeAlgOut").textContent = JSON.stringify({ slidingCommission: comm, agencyAtomicSplit: split }, null, 2);
      } catch (e) { $("financeAlgOut").textContent = "Error: " + e.message; }
    };
    $("runLeakageBtn").onclick = async () => {
      const text = $("leakageInput").value;
      const clientScan = A.scanOffPlatformLeakage(text, false);
      let serverScan = null;
      if (state.apiOnline) {
        try { serverScan = await apiFetch("/api/v1/algorithms/scan-leakage", { method: "POST", body: JSON.stringify({ text }) }); } catch {}
      }
      $("leakageOut").textContent = JSON.stringify(serverScan ? { clientEngine: clientScan, serverAPI: serverScan } : clientScan, null, 2);
    };
    $("runAllAlgsBtn").onclick = () => {
      const report = {
        ALG_1_PromotedGigAuction: A.runPromotedGigAuction([
          { id: "gig_001", rating: 5.0, reviews: 28, orders: 40, impressions: 500, sellerLevel: "TOP_RATED", cpcBidUsd: 0.45 },
          { id: "gig_002", rating: 4.9, reviews: 41, orders: 55, impressions: 600, sellerLevel: "PRO", cpcBidUsd: 0.35 }
        ]),
        ALG_2_BayesianAndJSS: {
          newSeller1Review5Star: A.computeBayesianRating(5.0, 1),
          topRated200Reviews492: A.computeBayesianRating(4.92, 200),
          jssScore: A.computeJobSuccessScore([
            { valueUsd: 1200, privateFeedback01: 0.98, publicRating: 5, isRepeatClient: true },
            { valueUsd: 450, privateFeedback01: 0.95, publicRating: 4.9, isRepeatClient: false }
          ])
        },
        ALG_3_JobTalentMatch: A.computeJobTalentMatch(["Next.js", "PostgreSQL", "Stripe", "bKash"], ["Next.js", "PostgreSQL", "bKash", "Docker"], { jss: 98 }),
        ALG_4_FraudAndLeakage: {
          leakage: A.scanOffPlatformLeakage("Pay me on WhatsApp 01712345678", false),
          highRiskTx: A.computeTransactionRiskScore({ deviceOrVpnMismatch: true, amountUsd: 900, avg30dUsd: 100, kycVerified: false })
        },
        ALG_5_CommissionAndSplit: A.computeSlidingCommissionCents(30000, 75000),
        ALG_6_ConnectsAndBoost: {
          connectsFor1800Job: A.computeConnectsCost(1800, true),
          boostAuction: A.runBoostedProposalAuction([
            { seller: "s1", boostCredits: 25, submittedAt: 1 },
            { seller: "s2", boostCredits: 40, submittedAt: 2 },
            { seller: "s3", boostCredits: 15, submittedAt: 3 },
            { seller: "s4", boostCredits: 10, submittedAt: 4 }
          ])
        },
        ALG_7_ClearanceDays: { PRO: A.computeEscrowClearanceDays("PRO"), LEVEL_1: A.computeEscrowClearanceDays("LEVEL_1"), NEW: A.computeEscrowClearanceDays("NEW") },
        ALG_8_DisputePriority: A.computeDisputePriorityScore({ amountUsd: 2400, elapsedHours: 60, slaHours: 72, isProOrEnterprise: true })
      };
      $("allAlgsOut").textContent = JSON.stringify(report, null, 2);
      showToast("All 8 Marketplace Algorithms executed!");
    };
  }
}

// Hosting & Security Control Center
async function loadMasterSiteConfig() {
  try {
    if (state.apiOnline) {
      const res = await apiFetch("/api/v1/control/site-config");
      liveSiteConfig = res.config;
    } else {
      const r = await fetch("./site-config.json");
      if (r.ok) liveSiteConfig = await r.json();
    }
  } catch (e) { console.warn(e); }
  if (liveSiteConfig) applyLiveSiteConfig();
}

function applyLiveSiteConfig() {
  const c = liveSiteConfig;
  if (!c) return;
  const brand = c.siteName || "অমনিওয়ার্ক";
  if ($("brandTitle")) $("brandTitle").textContent = brand;
  document.title = `${brand} — বাংলাদেশের ফ্রিল্যান্স মার্কেটপ্লেস ও প্রজেক্ট প্ল্যাটফর্ম`;
  const isBn = window.OmniEasyUX && window.OmniEasyUX.getLang() === "bn";
  const isDefaultTagline = c.tagline && c.tagline.startsWith("All-in-One Freelance Marketplace");
  if (c.tagline && $("heroSiteTagline") && !(isBn && isDefaultTagline)) {
    $("heroSiteTagline").textContent = c.tagline;
  }
  if ($("kpiDomain")) $("kpiDomain").textContent = c.customDomain || "Ready";
  if ($("maintenanceBanner")) $("maintenanceBanner").classList.toggle("hidden", !c.maintenanceMode);
  if ($("tabRegisterMode")) $("tabRegisterMode").disabled = (c.registrationOpen === false);

  syncGatewayUI(c.gatewaysEnabled);

  if (window.OmniAlgorithms && c.algorithms) {
    window.OmniAlgorithms.setAlgorithmConfig(c.algorithms);
    state.fxRate = c.algorithms.alg5_commission?.fxUsdToBdt || 120;
    state.buyerFeePct = c.algorithms.alg5_commission?.buyerFeePct ?? 5;
    if ($("kpiFx")) $("kpiFx").textContent = `৳${state.fxRate}`;
    if ($("kpiSellerFee") && c.algorithms.alg5_commission?.tier1Pct != null) {
      $("kpiSellerFee").textContent = `${c.algorithms.alg5_commission.tier1Pct}%`;
    }
  }
  if (window.OmniCompanyEngine) {
    if (Array.isArray(c.companyRules)) window.OmniCompanyEngine.companyRules = c.companyRules.filter((r) => r.active !== false);
    if (Array.isArray(c.learningRoadmap)) window.OmniCompanyEngine.learningRoadmap = c.learningRoadmap;
    if (Array.isArray(c.usingGuides)) window.OmniCompanyEngine.usingGuides = c.usingGuides;
  }

  $("ctrlSiteName").value = brand;
  $("ctrlTagline").value = c.tagline || "";
  $("ctrlGhUser").value = c.githubUsername || "";
  $("ctrlDomain").value = c.customDomain || "";
  const validTheme = ["cyber-hacker", "elite-enemy", "rog-crimson", "classic-modern", "realistic-gaming", "ultra-pro-2026", "pro-gaming-arena", "cyber-violet", "esports-arena", "stealth-gold", "alien-classic"].includes(c.defaultTheme) ? c.defaultTheme : "cyber-hacker";
  if ($("ctrlDefaultTheme")) $("ctrlDefaultTheme").value = validTheme;
  if (!localStorage.getItem("omniwork_theme_v67")) {
    document.documentElement.dataset.theme = validTheme;
    if ($("themeSelect")) $("themeSelect").value = validTheme;
  }
  $("ctrlMaint").checked = !!c.maintenanceMode;
  $("ctrlRegOpen").checked = c.registrationOpen !== false;
  $("ctrlLeakageOn").checked = c.algorithms?.alg4_security?.leakageScannerEnabled !== false;
  $("ctrlAntiBot").checked = c.security?.antiBotEnabled !== false;
  $("ctrlHandshake").checked = c.security?.handshakeEnforced !== false;
  $("ctrlHoneypot").checked = c.security?.honeypotEnabled !== false;
  $("ctrlRateLimit").value = c.security?.rateLimitPerMin || 120;
  if ($("ctrlMaxLogin")) $("ctrlMaxLogin").value = c.security?.maxLoginAttempts || 5;
  if ($("ctrlSessTtl")) $("ctrlSessTtl").value = c.security?.sessionTtlHours || 72;

  const adv = c.advanced || {};
  if ($("ctrlMinWd")) $("ctrlMinWd").value = adv.minWithdrawalUsd ?? 10;
  if ($("ctrlMaxWd")) $("ctrlMaxWd").value = adv.maxWithdrawalUsd ?? 10000;
  if ($("ctrlVatPct")) $("ctrlVatPct").value = adv.vatTaxPct ?? 0;
  if ($("ctrlPromoOn")) $("ctrlPromoOn").checked = adv.promoCodesEnabled !== false;
  if ($("ctrlAnnounceOn")) $("ctrlAnnounceOn").checked = !!adv.announcementEnabled;
  if ($("ctrlAnnounceText")) $("ctrlAnnounceText").value = adv.announcementText || "";
  if ($("ctrlWebhookUrl")) $("ctrlWebhookUrl").value = adv.webhookUrl || "";
  if ($("ctrlWebhookEvents")) $("ctrlWebhookEvents").value = adv.webhookEvents || "ORDER_CREATED,ESCROW_RELEASED,PAYOUT_PROCESSED,BOT_BLOCKED";

  if ($("announcementBar") && $("announcementText")) {
    const showAnn = !!adv.announcementEnabled && !!adv.announcementText && sessionStorage.getItem("omniwork_ann_dismissed") !== "1";
    $("announcementText").textContent = adv.announcementText || "";
    $("announcementBar").classList.toggle("hidden", !showAnn);
  }
  if (adv.featureFlags) {
    document.querySelectorAll("#featureFlagsWrap input[data-ff]").forEach((cb) => {
      cb.checked = adv.featureFlags[cb.dataset.ff] !== false;
    });
  }

  if ($("gatewayToggles") && c.gatewaysEnabled) {
    $("gatewayToggles").innerHTML = Object.keys(c.gatewaysEnabled).map((gw) => `
      <label class="toggle-chip"><input type="checkbox" data-gw="${esc(gw)}" ${c.gatewaysEnabled[gw] ? "checked" : ""} /> ${esc(gw)}</label>
    `).join("");
  }

  const a = c.algorithms || {};
  if (a.alg1_gigWeights) { $("cAlg1Bm25").value = a.alg1_gigWeights.bm25; $("cAlg1Conv").value = a.alg1_gigWeights.conversion; $("cAlg1Bayes").value = a.alg1_gigWeights.bayesian; }
  if (a.alg2_bayesian) { $("cAlg2C").value = a.alg2_bayesian.globalMeanC; $("cAlg2M").value = a.alg2_bayesian.priorWeightM; }
  if (a.alg4_security) { $("cAlg4Freeze").value = a.alg4_security.freezeMinRisk; $("cAlg4Keywords").value = a.alg4_security.customBlockedKeywords || ""; }
  if (a.alg5_commission) {
    $("cAlg5T1").value = a.alg5_commission.tier1Pct; $("cAlg5T2").value = a.alg5_commission.tier2Pct;
    $("cAlg5T3").value = a.alg5_commission.tier3Pct; $("cAlg5Buyer").value = a.alg5_commission.buyerFeePct;
    $("cAlg5Fx").value = a.alg5_commission.fxUsdToBdt;
  }
  if (a.alg7_escrow) { $("cAlg7Pro").value = a.alg7_escrow.proClearanceDays; $("cAlg7New").value = a.alg7_escrow.newSellerClearanceDays; $("cAlg7Auto").value = a.alg7_escrow.autoAcceptHours; }

  const ghTarget = localStorage.getItem("omniwork_github_user") || c.githubUsername;
  if (ghTarget && !$("githubUserInput").value) {
    $("githubUserInput").value = ghTarget;
    // Lazy-loaded when opening Portfolio tab to prevent GitHub API 403 spam & boost startup speed
  }

  renderControlRulesAndGuides();
  initAlgorithmsAndGuidelines();
}

function renderControlRulesAndGuides() {
  if (!liveSiteConfig) return;
  $("ctrlRulesList").innerHTML = (liveSiteConfig.companyRules || []).map((r, i) => `
    <div class="item-row">
      <div>
        <span class="pill pill-blue">${esc(r.code)}</span> ${r.active === false ? '<span class="pill pill-red">Disabled</span>' : ''}
        <div style="font-weight:700;margin-top:3px;">${esc(r.title)}</div>
        <span class="muted small">${esc(r.detail)}</span>
      </div>
      <div class="row-actions">
        <button class="btn btn-outline btn-sm" onclick="toggleRuleActive(${i})">${r.active === false ? "Enable" : "Disable"}</button>
        <button class="btn btn-danger btn-sm" onclick="deleteRule(${i})">Delete</button>
      </div>
    </div>
  `).join("");
  $("ctrlGuidesList").innerHTML = (liveSiteConfig.learningRoadmap || []).map((g, i) => `
    <div class="item-row">
      <div><strong>${esc(g.stage)}</strong><br/><span class="muted small">${esc(g.task)}</span></div>
      <button class="btn btn-danger btn-sm" onclick="deleteGuide(${i})">Delete</button>
    </div>
  `).join("");
}

window.toggleRuleActive = (i) => { liveSiteConfig.companyRules[i].active = liveSiteConfig.companyRules[i].active === false; renderControlRulesAndGuides(); };
window.deleteRule = (i) => { liveSiteConfig.companyRules.splice(i, 1); renderControlRulesAndGuides(); };
window.deleteGuide = (i) => { liveSiteConfig.learningRoadmap.splice(i, 1); renderControlRulesAndGuides(); };

function collectControlFormIntoConfig() {
  if (!liveSiteConfig) return null;
  liveSiteConfig.siteName = $("ctrlSiteName").value.trim() || "OmniWork";
  liveSiteConfig.tagline = $("ctrlTagline").value.trim();
  liveSiteConfig.githubUsername = $("ctrlGhUser").value.trim();
  liveSiteConfig.customDomain = $("ctrlDomain").value.trim();
  liveSiteConfig.defaultTheme = $("ctrlDefaultTheme").value;
  liveSiteConfig.maintenanceMode = $("ctrlMaint").checked;
  liveSiteConfig.registrationOpen = $("ctrlRegOpen").checked;
  liveSiteConfig.security = {
    antiBotEnabled: $("ctrlAntiBot").checked,
    handshakeEnforced: $("ctrlHandshake").checked,
    honeypotEnabled: $("ctrlHoneypot").checked,
    rateLimitPerMin: Number($("ctrlRateLimit").value) || 120,
    autoBlockSuspiciousAgents: true,
    maxLoginAttempts: Number($("ctrlMaxLogin")?.value) || 5,
    sessionTtlHours: Number($("ctrlSessTtl")?.value) || 72
  };
  const ff = {};
  document.querySelectorAll("#featureFlagsWrap input[data-ff]").forEach((cb) => { ff[cb.dataset.ff] = cb.checked; });
  liveSiteConfig.advanced = {
    announcementEnabled: !!$("ctrlAnnounceOn")?.checked,
    announcementText: ($("ctrlAnnounceText")?.value || "").trim(),
    minWithdrawalUsd: Number($("ctrlMinWd")?.value) || 10,
    maxWithdrawalUsd: Number($("ctrlMaxWd")?.value) || 10000,
    vatTaxPct: Number($("ctrlVatPct")?.value) || 0,
    promoCodesEnabled: $("ctrlPromoOn")?.checked !== false,
    webhookUrl: ($("ctrlWebhookUrl")?.value || "").trim(),
    webhookEvents: ($("ctrlWebhookEvents")?.value || "").trim(),
    featureFlags: ff
  };
  document.querySelectorAll("#gatewayToggles input[data-gw]").forEach((cb) => { liveSiteConfig.gatewaysEnabled[cb.dataset.gw] = cb.checked; });
  liveSiteConfig.algorithms.alg1_gigWeights.bm25 = Number($("cAlg1Bm25").value);
  liveSiteConfig.algorithms.alg1_gigWeights.conversion = Number($("cAlg1Conv").value);
  liveSiteConfig.algorithms.alg1_gigWeights.bayesian = Number($("cAlg1Bayes").value);
  liveSiteConfig.algorithms.alg2_bayesian.globalMeanC = Number($("cAlg2C").value);
  liveSiteConfig.algorithms.alg2_bayesian.priorWeightM = Number($("cAlg2M").value);
  liveSiteConfig.algorithms.alg4_security.leakageScannerEnabled = $("ctrlLeakageOn").checked;
  liveSiteConfig.algorithms.alg4_security.freezeMinRisk = Number($("cAlg4Freeze").value);
  liveSiteConfig.algorithms.alg4_security.customBlockedKeywords = $("cAlg4Keywords").value;
  liveSiteConfig.algorithms.alg5_commission.tier1Pct = Number($("cAlg5T1").value);
  liveSiteConfig.algorithms.alg5_commission.tier2Pct = Number($("cAlg5T2").value);
  liveSiteConfig.algorithms.alg5_commission.tier3Pct = Number($("cAlg5T3").value);
  liveSiteConfig.algorithms.alg5_commission.buyerFeePct = Number($("cAlg5Buyer").value);
  liveSiteConfig.algorithms.alg5_commission.fxUsdToBdt = Number($("cAlg5Fx").value);
  liveSiteConfig.algorithms.alg7_escrow.proClearanceDays = Number($("cAlg7Pro").value);
  liveSiteConfig.algorithms.alg7_escrow.newSellerClearanceDays = Number($("cAlg7New").value);
  liveSiteConfig.algorithms.alg7_escrow.autoAcceptHours = Number($("cAlg7Auto").value);
  return liveSiteConfig;
}

$("addRuleBtn").addEventListener("click", () => {
  const title = $("newRuleTitle").value.trim();
  if (!title) return showToast("Enter a Rule Title first.");
  liveSiteConfig.companyRules.push({
    code: $("newRuleCode").value.trim() || `R-0${liveSiteConfig.companyRules.length + 1}`,
    category: $("newRuleCat").value.trim() || "Custom Policy",
    title, detail: $("newRuleDetail").value.trim() || title, active: true
  });
  $("newRuleTitle").value = ""; $("newRuleDetail").value = "";
  renderControlRulesAndGuides();
  showToast("Rule added! Click 'Save ALL Controls Live' to persist.");
});

$("addGuideBtn").addEventListener("click", () => {
  const stage = $("newGuideStage").value.trim();
  const task = $("newGuideTask").value.trim();
  if (!stage || !task) return showToast("Enter both Stage Title and Guideline.");
  liveSiteConfig.learningRoadmap.push({ id: "learn_" + Date.now(), stage, task });
  $("newGuideStage").value = ""; $("newGuideTask").value = "";
  renderControlRulesAndGuides();
  showToast("Guideline added! Click 'Save ALL Controls Live' to persist.");
});

$("saveMasterControlBtn").addEventListener("click", async () => {
  const cfg = collectControlFormIntoConfig();
  applyLiveSiteConfig();
  if (!state.apiOnline) return showToast("Applied in browser!");
  try {
    await apiFetch("/api/v1/control/site-config", { method: "POST", body: JSON.stringify(cfg) });
    showToast("ALL Branding, Security Shield, Gateways, Algorithms & Rules saved LIVE!");
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
});

$("exportHostingZipBtn").addEventListener("click", async () => {
  try {
    const cfg = collectControlFormIntoConfig();
    await apiFetch("/api/v1/control/site-config", { method: "POST", body: JSON.stringify(cfg) });
    if (window.OmniSqlStudio && typeof window.OmniSqlStudio.downloadFullMysqlDump === "function") {
      window.OmniSqlStudio.downloadFullMysqlDump();
    }
    $("exportStatusMsg").textContent = "✅ GitHub Server কনফিগ সেভ ও পূর্ণাঙ্গ MySQL (.sql) ব্যাকআপ ডাউনলোড হয়েছে!";
    showToast("📦 GitHub Server কনফিগ ও ব্যাকআপ ডাউনলোড সম্পন্ন!");
  } catch (e) { showToast(e.message); }
});

async function boot() {
  initThemeSwitcher();
  initAlgorithmsAndGuidelines();
  state.apiOnline = true;
  // Paint initial marketplace cards IMMEDIATELY on frame 1 (zero blank reload delay!)
  renderGigs();
  renderJobs();
  renderProducts();
  renderAgencies();

  // Wire CSV export buttons so they also work cleanly on GitHub.io without a server
  document.querySelectorAll('a[href="/api/v1/admin/export-csv"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (window.OmniCloudEngine && window.OmniCloudEngine.isStaticHost()) {
        e.preventDefault();
        window.downloadStaticLedgerCsv();
        showToast("📊 ডাবল-এন্ট্রি লেজার CSV ডাউনলোড হয়েছে!");
      }
    });
  });

  // Fire critical boot APIs IN PARALLEL (eliminates 6x sequential network waterfall!)
  await Promise.allSettled([
    apiFetch("/api/v1/health").then(() => {
      if ($("modeBadge")) $("modeBadge").textContent = "সার্ভিস সক্রিয় • অনলাইন";
    }),
    performSecurityHandshake(true),
    apiFetch("/api/v1/auth/me").then((me) => {
      state.user = me.user;
      updateAuthUI();
    }),
    refreshMarketplaceData(),
    loadMasterSiteConfig()
  ]);

  // Defer secondary Escrow & Admin ledger load until main thread is idle
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 350));
  idle(() => {
    loadEscrowAndAdmin().catch(() => {});
  });
}

// v4.0 Advanced Functions: Smart Filters, Promo Apply, Coupons, Invoice, Backup Restore, Webhook Test & Ctrl+K
if ($("dismissAnnounceBtn")) {
  $("dismissAnnounceBtn").addEventListener("click", () => {
    sessionStorage.setItem("omniwork_ann_dismissed", "1");
    $("announcementBar").classList.add("hidden");
  });
}
if ($("gigSortSelect")) $("gigSortSelect").addEventListener("change", (e) => { state.gigSort = e.target.value; renderGigs(); });
if ($("gigDeliveryFilter")) $("gigDeliveryFilter").addEventListener("change", (e) => { state.gigMaxDays = Number(e.target.value) || 0; renderGigs(); });
if ($("gigMaxPriceFilter")) $("gigMaxPriceFilter").addEventListener("input", (e) => { state.gigMaxPrice = Number(e.target.value) || 0; renderGigs(); });
if ($("gigSavedOnly")) $("gigSavedOnly").addEventListener("change", (e) => { state.gigSavedOnly = e.target.checked; renderGigs(); });

if ($("gdApplyPromoBtn")) {
  $("gdApplyPromoBtn").addEventListener("click", async () => {
    if (!state.activeGig) return;
    const code = $("gdPromoInput").value.trim().toUpperCase();
    if (!code) return;
    const amt = Number(state.activeGig.packages[state.activeGigTier] || 0);
    try {
      if (state.apiOnline) {
        const res = await apiFetch("/api/v1/coupons/validate", { method: "POST", body: JSON.stringify({ code, amountUsd: amt }) });
        state.appliedPromo = res.coupon;
        $("gdPromoStatus").textContent = `✓ Promo ${res.coupon.code} applied! You save ${fmtMoney(res.discountUsd)} (${res.coupon.discountPct}% OFF)`;
      } else {
        state.appliedPromo = { code, discountPct: 10, maxDiscountUsd: 100 };
        $("gdPromoStatus").textContent = `✓ Promo ${code} preview applied (10% OFF)!`;
      }
      window.selectGigTier(state.activeGigTier);
    } catch (e) {
      state.appliedPromo = null;
      $("gdPromoStatus").textContent = `✗ ${e.message}`;
      window.selectGigTier(state.activeGigTier);
    }
  });
}

if ($("addCouponBtn")) {
  $("addCouponBtn").addEventListener("click", async () => {
    const code = $("newCouponCode").value.trim().toUpperCase();
    if (!code) return showToast("Enter a Promo Code first.");
    try {
      await apiFetch("/api/v1/admin/coupons", {
        method: "POST",
        body: JSON.stringify({ action: "CREATE", code, discountPct: Number($("newCouponPct").value) || 10, maxDiscountUsd: Number($("newCouponMax").value) || 100 })
      });
      $("newCouponCode").value = "";
      showToast(`Promo Code ${code} created live!`);
      await loadEscrowAndAdmin();
    } catch (e) { showToast(e.message); }
  });
}

window.adminCouponAction = async function (code, action) {
  try {
    await apiFetch("/api/v1/admin/coupons", { method: "POST", body: JSON.stringify({ code, action }) });
    showToast(`Promo ${code} -> ${action}`);
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
};

window.restoreBackupSnapshot = async function (fileName) {
  try {
    const res = await apiFetch("/api/v1/backup/restore", { method: "POST", body: JSON.stringify({ fileName }) });
    showToast(`Restored ${res.restoredFrom}! Safety backup saved: ${res.safetySnapshot}`);
    await refreshMarketplaceData();
    await loadEscrowAndAdmin();
  } catch (e) { showToast(e.message); }
};

if ($("testWebhookBtn")) {
  $("testWebhookBtn").addEventListener("click", async () => {
    try {
      const res = await apiFetch("/api/v1/admin/webhooks/test", {
        method: "POST",
        body: JSON.stringify({ webhookUrl: $("ctrlWebhookUrl").value.trim(), event: "ORDER_CREATED" })
      });
      $("webhookTestOut").textContent = `✓ Signed HMAC: ${res.webhook.signature.slice(0, 20)}... (${res.webhook.status})`;
      showToast("Webhook HMAC-SHA256 payload signed & verified!");
      await loadEscrowAndAdmin();
    } catch (e) { showToast(e.message); }
  });
}

// Official Printable Tax Invoice & Bangladesh Bank ITES Remittance Receipt
window.openInvoiceModal = function (orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  const subUsd = Number(o.subtotalCents || 0) / 100;
  const feeUsd = Number(o.buyerFeeCents || 0) / 100;
  const vatUsd = Number(o.vatCents || 0) / 100;
  const totUsd = Number(o.totalPaidCents || 0) / 100;
  const totBdt = Math.round(totUsd * state.fxRate).toLocaleString();
  $("invoiceSheetBody").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;border-bottom:2px solid #0f172a;padding-bottom:10px;">
      <div>
        <strong style="font-size:18px;">${esc(liveSiteConfig?.siteName || "OmniWork")} Escrow &amp; ITES Receipt</strong><br/>
        <span style="color:#475569;font-size:12px;">Bangladesh Bank ITES Export Remittance &amp; Global Tax Statement</span>
      </div>
      <div style="text-align:right;font-size:12px;">
        <strong>Invoice #${esc(o.id)}</strong><br/>
        Date: ${new Date(o.createdAt || Date.now()).toLocaleDateString()}<br/>
        Status: <strong>${esc(o.escrowStatus)}</strong>
      </div>
    </div>
    <div style="margin-bottom:12px;">
      <div><strong>Service / Contract:</strong> ${esc(o.title)}</div>
      <div><strong>Buyer:</strong> ${esc(o.buyerName)} &nbsp;|&nbsp; <strong>Seller:</strong> @${esc(o.sellerUsername)} &nbsp;|&nbsp; <strong>Gateway:</strong> ${esc(o.gateway)}</div>
    </div>
    <div class="invoice-row"><span>Escrow Subtotal ${o.promoCode ? `(Promo: ${esc(o.promoCode)})` : ""}</span><span>$${subUsd.toFixed(2)}</span></div>
    <div class="invoice-row"><span>Buyer Protection Fee</span><span>$${feeUsd.toFixed(2)}</span></div>
    ${vatUsd > 0 ? `<div class="invoice-row"><span>VAT / Withholding Tax</span><span>$${vatUsd.toFixed(2)}</span></div>` : ""}
    <div class="invoice-row total"><span>Total Settled (USD / BDT @ ৳${state.fxRate})</span><span>$${totUsd.toFixed(2)} / ৳${totBdt}</span></div>
    <p style="margin:12px 0 0;font-size:11.5px;color:#475569;">Verified by OmniWork Immutable Double-Entry Ledger (SUM DEBIT == SUM CREDIT). Commercial IP rights transfer strictly upon Escrow release.</p>
  `;
  $("invoiceModal").classList.remove("hidden");
};
if ($("printInvoiceBtn")) $("printInvoiceBtn").addEventListener("click", () => window.print());

// Ctrl+K দ্রুত কমান্ড প্যালেট (১০০% বাংলা)
const CMD_ACTIONS = [
  { label: "👽 এলিয়েন ক্লাসিক থিম (মডার্ন স্টাইলিশ)", kw: "theme alien classic modern", run: () => { $("themeSelect").value = "alien-classic"; $("themeSelect").dispatchEvent(new Event("change")); } },
  { label: "👤 অ্যাকাউন্ট, হোল্ড ও মাল্টি-মেইল সেন্টার", kw: "account hold apple microsoft google php", run: () => window.switchTab("accounts") },
  { label: "💰 মালিকের আয় ও প্রফিট হাব", kw: "revenue profit owner money income", run: () => window.switchTab("revenue") },
  { label: "⚙️ কুইক সেটিংস (টাস্ক বার ও পপআপ বার)", kw: "quick settings taskbar popup font", run: () => $("hdrQuickSettingsBtn")?.click() },
  { label: "💬 কুইক ডায়ালগ বার খোলো", kw: "dialog bar message support", run: () => $("hdrDialogBtn")?.click() },
  { label: "🔔 নোটিফিকেশন পপআপ খোলো", kw: "notification bell popup alert", run: () => $("hdrNotifBtn")?.click() },
  { label: "🟢 ইস্পোর্টস এরিনা থিম (সবুজ/সায়ান)", kw: "theme esports green", run: () => { $("themeSelect").value = "esports-arena"; $("themeSelect").dispatchEvent(new Event("change")); } },
  { label: "🔴 আরওজি রেড গেমিং থিম", kw: "theme rog red crimson", run: () => { $("themeSelect").value = "rog-crimson"; $("themeSelect").dispatchEvent(new Event("change")); } },
  { label: "🟣 সাইবার ভায়োলেট গেমিং থিম", kw: "theme cyber violet purple", run: () => { $("themeSelect").value = "cyber-violet"; $("themeSelect").dispatchEvent(new Event("change")); } },
  { label: "🟡 স্টেলথ গোল্ড গেমিং থিম", kw: "theme stealth gold", run: () => { $("themeSelect").value = "stealth-gold"; $("themeSelect").dispatchEvent(new Event("change")); } },
  { label: "🎮 লবি ও গিগ শপে যাও", kw: "home lobby explore gigs", run: () => window.switchTab("explore") },
  { label: "🏛️ সব হাব সেন্টার (২৮টি হাব একসাথে) খোলো", kw: "all hubs hub api invoice analytics github affiliate support backup security সব হাব", run: () => window.switchTab("all-hubs") },
  { label: "🧪 সব ল্যাব হাব (১৬টি প্রো ল্যাব)", kw: "labs lab code api cyber crypto dns ai math physics chemistry design media regex gaming ল্যাব", run: () => window.switchTab("all-labs") },
  { label: "🎉 গেমিং পার্টি, চ্যাট, ফান ও সব গ্রুপ/ক্লাব", kw: "party club clubs group fun chat wheel trivia social পার্টি ক্লাব ফান", run: () => window.switchTab("party-club") },
  { label: "📱 Android/Apple ইমুলেটর, বট ও অটোমেশন সার্ভার", kw: "emulator android ios apple bot bots automation server mesh ইমুলেটর বট সার্ভার", run: () => window.switchTab("cyber-deck") },
  { label: "🌐 লাইভ DNS (1.1.1.1) ও কাস্টম ডোমেইন সেন্টার খোলো", kw: "dns domain cloudflare cname mx spf dmarc nslookup ডিএনএস ডোমেইন", run: () => window.switchTab("dns") },
  { label: "🌐 ওয়েব ব্রাউজারে যাও / নতুন ট্যাব খোলো", kw: "browser web surf url search", run: () => window.switchTab("browser") },
  { label: "🎬 প্রোমো ভিডিও ও থিম গ্যালারি খোলো", kw: "video photo media theme studio gallery", run: () => $("mediaStudioModal")?.classList.remove("hidden") },
  { label: "⚔️ জব, টুর্নামেন্ট ও লুট শপে যাও", kw: "jobs contests shop bounty", run: () => window.switchTab("jobs") },
  { label: "🛡️ অর্ডার রুম ও গোল্ড ভল্টে যাও", kw: "orders escrow wallet money", run: () => window.switchTab("escrow") },
  { label: "🛡️ অ্যাডমিন ও সিকিউরিটি শিল্ডে যাও", kw: "admin security shield", run: () => window.switchTab("server") },
  { label: "👤 প্রো ইউজার প্রোফাইল, ছবি আপলোড ও সেটিংসে যাও", kw: "profile avatar settings content studio প্রোফাইল সেটিংস", run: () => window.switchTab("user-profile") },
  { label: "⚙️ অ্যাডভান্সড সেটিংস স্টুডিওতে যাও", kw: "settings hosting webhooks flags", run: () => window.switchTab("hosting") },
  { label: "💾 ইনস্ট্যান্ট ব্যাকআপ স্ন্যাপশট নাও", kw: "backup snapshot save", run: () => $("createBackupBtn")?.click() },
  { label: "📊 এক্সেল CSV হিসাব ডাউনলোড করো", kw: "csv excel ledger export", run: () => { if (typeof window.downloadStaticLedgerCsv === "function") window.downloadStaticLedgerCsv(); else window.location.href = "/api/v1/admin/export-csv"; } },
  { label: "📦 রেডি-টু-হোস্ট ZIP বানাও ও ডাউনলোড", kw: "zip export host netlify", run: () => $("exportHostingZipBtn")?.click() },
  { label: "❓ ৩০ সেকেন্ডের সহজ গাইড খোলো", kw: "help guide tutorial", run: () => $("openEasyHelpBtn")?.click() }
];

function renderCmdList(q = "") {
  const clean = q.trim().toLowerCase();
  const list = CMD_ACTIONS.filter((a) => !clean || a.label.toLowerCase().includes(clean) || a.kw.includes(clean));
  $("cmdResultsList").innerHTML = list.map((a, i) => `<button class="cmd-item" type="button" data-cmd-idx="${CMD_ACTIONS.indexOf(a)}"><span>${esc(a.label)}</span><span class="small muted">↵</span></button>`).join("") || `<p class="muted small">No matching command.</p>`;
  $("cmdResultsList").querySelectorAll(".cmd-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeAllModals();
      CMD_ACTIONS[Number(btn.dataset.cmdIdx)]?.run();
    });
  });
}
function openCmdPalette() {
  $("cmdSearchInput").value = "";
  renderCmdList("");
  $("cmdPaletteModal").classList.remove("hidden");
  setTimeout(() => $("cmdSearchInput").focus(), 40);
}
if ($("openCmdBtn")) $("openCmdBtn").addEventListener("click", openCmdPalette);
if ($("cmdSearchInput")) $("cmdSearchInput").addEventListener("input", (e) => renderCmdList(e.target.value));
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openCmdPalette();
  }
});

boot();

// ==================== v5.0 স্টুডিও মিডিয়া, হিরো ভিডিও ও থিম গ্যালারি (Zero-Lag Lazy Video) ====================
(function () {
  const toggleVidBtn = document.getElementById("toggleHeroVideoBtn");
  const heroVid = document.getElementById("heroBgVideo");

  function attachHeroVideoSource() {
    if (!heroVid || heroVid.dataset.loaded === "1") return;
    const src = heroVid.getAttribute("data-src");
    if (!src) return;
    heroVid.dataset.loaded = "1";
    const s = document.createElement("source");
    s.src = src;
    s.type = "video/mp4";
    heroVid.appendChild(s);
    heroVid.load();
  }

  if (toggleVidBtn && heroVid) {
    let vidOn = false;
    const conn = navigator.connection || {};
    const allowAuto = !conn.saveData && window.innerWidth >= 960 && (!navigator.deviceMemory || navigator.deviceMemory >= 4);
    if (allowAuto) {
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1800));
      window.addEventListener("load", () => {
        idle(() => {
          if (document.hidden) return;
          attachHeroVideoSource();
          heroVid.play?.().then(() => {
            vidOn = true;
            toggleVidBtn.textContent = "🎥 ভিডিও: চালু";
          }).catch(() => {});
        });
      }, { once: true });
    } else {
      toggleVidBtn.textContent = "🎥 ভিডিও: বন্ধ";
    }

    toggleVidBtn.addEventListener("click", () => {
      vidOn = !vidOn;
      if (vidOn) {
        attachHeroVideoSource();
        heroVid.classList.remove("video-paused");
        heroVid.play?.().catch(() => {});
        toggleVidBtn.textContent = "🎥 ভিডিও: চালু";
        if (typeof showToast === "function") showToast("🎬 হিরো ব্যাকগ্রাউন্ড ভিডিও চালু হয়েছে!");
      } else {
        heroVid.pause?.();
        heroVid.classList.add("video-paused");
        toggleVidBtn.textContent = "🎥 ভিডিও: বন্ধ";
        if (typeof showToast === "function") showToast("🎥 ব্যাকগ্রাউন্ড ভিডিও বন্ধ করা হয়েছে (লো-ডাটা মোড)।");
      }
    });
  }
  document.querySelectorAll("[data-pick-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const th = btn.getAttribute("data-pick-theme");
      const sel = document.getElementById("themeSelect");
      if (sel && th) {
        sel.value = th;
        sel.dispatchEvent(new Event("change"));
      }
      if (typeof showToast === "function") showToast("🎨 নতুন AAA থিম ওয়ালপেপার চালু হয়েছে!");
    });
  });
})();
