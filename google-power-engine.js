/**
 * ============================================================================
 * OMNIWORK — GOOGLE-POWER WORLD ALL DATABASE & AUTO-SYNC ENGINE (v54.0)
 * 1. Own-Website Live Auto-Synced Cloudflare D1 SQL Search (ALL 68 Tables:
 *    Users, Gigs, Jobs, Tournaments, Store Products, Libraries, Docs, Videos, Posts, Projects)
 * 2. World All Database Live Federation (250+ World Countries, Open Library Books,
 *    OpenAlex Science Papers, npm Packages, Hacker News, Wikipedia, GitHub, 1.1.1.1 DNS)
 * 3. Automatic Cascade User Deletion (Owner 1-Click Delete + User Self-Delete +
 *    15-Minute Cloudflare Cron Auto-Cleanup Policy for Unverified/Stale Users & Sessions)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const HIST_KEY = "omniwork_google_search_hist_v54";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeFilter = "ALL";
  let lastQuery = "";
  let lastData = null;
  let lastWiki = null;
  let lastGithub = [];
  let lastAiOverview = "";
  let lastInstantCard = null;
  let liveTypeTimer = null;

  const WORKSPACE_APPS = [
    { icon: "🔍", name: "World Search", color: "#4285F4", tab: "google-search" },
    { icon: "🛍️", name: "Marketplace", color: "#10B981", tab: "explore" },
    { icon: "🏆", name: "Tournaments", color: "#F59E0B", tab: "tournaments" },
    { icon: "🛒", name: "Digital Store", color: "#059669", tab: "shopify-store" },
    { icon: "📋", name: "Projects & API", color: "#6366F1", tab: "pm-studio" },
    { icon: "💬", name: "Live Chat & Calls", color: "#EC4899", tab: "messages" },
    { icon: "🛡️", name: "Escrow & PDF", color: "#14B8A6", tab: "escrow" },
    { icon: "📄", name: "Docs Vault", color: "#F97316", tab: "documents" },
    { icon: "🌐", name: "1.1.1.1 DNS", color: "#06B6D4", tab: "dns" },
    { icon: "📚", name: "SDK Libs", color: "#8B5CF6", tab: "libraries" },
    { icon: "▶️", name: "Media Hub", color: "#EF4444", tab: "youtube-db" },
    { icon: "👑", name: "Owner Hub", color: "#EAB308", tab: "owner-control" }
  ];

  async function api(path, opts = {}) {
    const res = await fetch(path.startsWith("http") ? path : path, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function safeCalc(expr) {
    const clean = String(expr || "").replace(/\s+/g, "");
    if (!/^[0-9+\-*/().]+$/.test(clean) || !/[+\-*/]/.test(clean) || clean.length > 60) return null;
    try {
      const tokens = clean.match(/(\d+\.?\d*|[+\-*/()])/g);
      if (!tokens) return null;
      const out = [], ops = [];
      const prec = { "+": 1, "-": 1, "*": 2, "/": 2 };
      for (const t of tokens) {
        if (/^\d/.test(t)) out.push(Number(t));
        else if (t === "(") ops.push(t);
        else if (t === ")") {
          while (ops.length && ops[ops.length - 1] !== "(") out.push(ops.pop());
          if (ops.pop() !== "(") return null;
        } else {
          while (ops.length && prec[ops[ops.length - 1]] >= prec[t]) out.push(ops.pop());
          ops.push(t);
        }
      }
      while (ops.length) out.push(ops.pop());
      const st = [];
      for (const t of out) {
        if (typeof t === "number") st.push(t);
        else {
          const b = st.pop(), a = st.pop();
          if (a === undefined || b === undefined) return null;
          if (t === "+") st.push(a + b);
          else if (t === "-") st.push(a - b);
          else if (t === "*") st.push(a * b);
          else if (t === "/") st.push(b === 0 ? NaN : a / b);
        }
      }
      const ans = st[0];
      return Number.isFinite(ans) ? +(ans.toFixed(6)) : null;
    } catch { return null; }
  }

  function detectInstantAnswer(q) {
    const s = String(q || "").trim();
    if (!s) return null;
    const calcVal = safeCalc(s);
    if (calcVal !== null) {
      return { type: "CALCULATOR", icon: "🧮", title: "Instant Calculator", main: `${s} = ${calcVal.toLocaleString()}`, sub: "Zero-latency precision math engine" };
    }
    const rates = { USD: 1, BDT: 120, EUR: 0.92, GBP: 0.79, INR: 84, SAR: 3.75, AED: 3.67 };
    const cm = s.match(/^(\d+(?:\.\d+)?)\s*(usd|bdt|eur|gbp|inr|sar|aed)\s*(?:to|in)\s*(usd|bdt|eur|gbp|inr|sar|aed)$/i);
    if (cm) {
      const amt = Number(cm[1]);
      const from = cm[2].toUpperCase();
      const to = cm[3].toUpperCase();
      const converted = (amt / rates[from]) * rates[to];
      return {
        type: "CURRENCY",
        icon: "💱",
        title: `World Currency Converter (${from} → ${to})`,
        main: `${amt.toLocaleString()} ${from} = ${converted.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${to}`,
        sub: `Reference rate: 1 USD ≈ ${rates.BDT} BDT`
      };
    }
    if (/^(time|dhaka time|bd time|utc|clock|সময়)$/i.test(s)) {
      const now = new Date();
      return {
        type: "CLOCK",
        icon: "🕒",
        title: "World & Dhaka Live Clock",
        main: now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        sub: `${now.toDateString()} • UTC: ${now.toUTCString().slice(17, 25)}`
      };
    }
    return null;
  }

  async function fetchInstantDnsIfDomain(q) {
    const clean = String(q || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!/^[a-z0-9][a-z0-9\-]*\.[a-z]{2,}$/i.test(clean)) return null;
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(clean)}&type=A`, { headers: { Accept: "application/dns-json" } });
      const d = await r.json();
      const ips = (d.Answer || []).map((a) => a.data).slice(0, 4);
      if (ips.length) {
        return { type: "DNS", icon: "🌐", title: `Live 1.1.1.1 Global DNS — ${clean}`, main: ips.join(" • "), sub: `${ips.length} IPv4 A-Record(s) resolved live` };
      }
    } catch {}
    return null;
  }

  async function fetchWikipediaSummary(q) {
    if (!q || q.length < 2) return null;
    try {
      const isBn = /[\u0980-\u09FF]/.test(q);
      const host = isBn ? "bn.wikipedia.org" : "en.wikipedia.org";
      const r = await fetch(`https://${host}/api/rest_v1/page/summary/${encodeURIComponent(q.replace(/\s+/g, "_"))}`);
      if (!r.ok) return null;
      const d = await r.json();
      if (d && d.extract && d.type !== "disambiguation") {
        return { title: d.title, desc: d.description || "World Encyclopedia", extract: d.extract.slice(0, 340), thumb: d.thumbnail?.source || "", url: d.content_urls?.desktop?.page || `https://${host}/wiki/${encodeURIComponent(q)}` };
      }
    } catch {}
    return null;
  }

  async function fetchGitHubRepos(q) {
    if (!q || q.length < 2) return [];
    try {
      const r = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=4`);
      if (!r.ok) return [];
      const d = await r.json();
      return (d.items || []).map((it) => ({ name: it.full_name, desc: it.description || "", stars: it.stargazers_count || 0, lang: it.language || "Code", url: it.html_url }));
    } catch { return []; }
  }

  function saveSearchHistory(q) {
    if (!q) return;
    try {
      const arr = JSON.parse(localStorage.getItem(HIST_KEY) || "[]").filter((x) => x !== q);
      arr.unshift(q);
      localStorage.setItem(HIST_KEY, JSON.stringify(arr.slice(0, 8)));
    } catch {}
  }

  function loadSearchHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }

  async function runSearch(queryOverride, withAiOverview = false) {
    const inp = $("googlePowerInput");
    const q = String(queryOverride !== undefined ? queryOverride : inp ? inp.value : "").trim();
    if (inp && queryOverride !== undefined) inp.value = q;
    lastQuery = q;
    if (q) saveSearchHistory(q);

    const out = $("googlePowerResults");
    if (out) {
      out.innerHTML = `<div class="panel" style="padding:18px;text-align:center;"><span class="pill pill-blue">অটোমেটিক ওয়েবসাইট ও ওয়ার্ল্ড ডাটাবেজ সার্চ চলছে...</span></div>`;
    }

    lastInstantCard = detectInstantAnswer(q);
    lastAiOverview = "";

    const [d1Res, dnsCard, wikiRes, ghRes] = await Promise.all([
      api(`/api/v1/google/search?q=${encodeURIComponent(q)}&world=1`).catch(() => ({ ok: false, results: {}, world: {} })),
      lastInstantCard ? Promise.resolve(null) : fetchInstantDnsIfDomain(q),
      q ? fetchWikipediaSummary(q) : Promise.resolve(null),
      q ? fetchGitHubRepos(q) : Promise.resolve([])
    ]);

    if (!lastInstantCard && dnsCard) lastInstantCard = dnsCard;
    lastData = d1Res;
    lastWiki = wikiRes;
    lastGithub = ghRes;

    if (withAiOverview && q) generateAiOverview(q);
    renderResults();
  }

  async function generateAiOverview(qOverride) {
    const q = String(qOverride || lastQuery || $("googlePowerInput")?.value || "").trim();
    if (!q) return;
    const box = $("googleAiOverviewBox");
    if (box) box.innerHTML = `<div class="small muted">AI সারাংশ তৈরি হচ্ছে...</div>`;
    try {
      const r = await fetch(`${API_BASE}/api/v1/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, persona: "architect", lang: "bn" })
      });
      const d = await r.json();
      lastAiOverview = d.reply || "";
      renderResults();
    } catch {
      lastAiOverview = "AI সারাংশ সাময়িকভাবে অফলাইন আছে — নিচের লাইভ ওয়েবসাইট ও ওয়ার্ল্ড ডাটাবেজ রেজাল্ট দেখুন।";
      renderResults();
    }
  }

  async function deleteUserFromDatabase(userId, username) {
    if (!root.confirm(`সতর্কতা: আপনি কি নিশ্চিত যে @${username} অ্যাকাউন্টটি ওয়েবসাইট ও সম্পূর্ণ ডাটাবেজ থেকে স্থায়ীভাবে ডিলিট করবেন?`)) return;
    try {
      const r = await api("/api/v1/google/user-delete", {
        method: "POST",
        body: JSON.stringify({ userId, username })
      });
      toast(r.message || `@${username} ডাটাবেজ থেকে ডিলিট হয়েছে!`);
      await runSearch(lastQuery, false);
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function selfDeleteMyAccount() {
    if (!root.state?.user) return toast("আগে লগইন করুন।");
    const typed = root.prompt("আপনার অ্যাকাউন্ট ওয়েবসাইট ও ডাটাবেজ থেকে স্থায়ীভাবে ডিলিট করতে নিচে বড় হাতের DELETE লিখুন:");
    if (!typed || typed.trim().toUpperCase() !== "DELETE") return toast("ডিলিট বাতিল করা হয়েছে।");
    try {
      const r = await api("/api/v1/auth/delete-account", {
        method: "POST",
        body: JSON.stringify({ confirm: "DELETE" })
      });
      toast(r.message || "আপনার অ্যাকাউন্ট সম্পূর্ণ ডিলিট হয়েছে।");
      localStorage.removeItem("omniwork_remote_bearer_token_v52");
      if (typeof root.logoutUser === "function") root.logoutUser();
      else location.reload();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function toggleAutoCleanup(enabled, runNow = true) {
    const days = Number($("gpAutoDelDaysInput")?.value || lastData?.dbMeta?.autoDeleteDays || 7);
    try {
      const r = await api("/api/v1/google/auto-cleanup", {
        method: "POST",
        body: JSON.stringify({ autoDeleteEnabled: Boolean(enabled), autoDeleteDays: days, runNow })
      });
      toast(r.message || "অটোমেটিক ডাটাবেজ ক্লিনআপ আপডেট হয়েছে!");
      await runSearch(lastQuery, false);
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  function feelingLucky() {
    const samples = ["Bangladesh", "Free Fire", "Python", "100 USD to BDT", "asifgk.pages.dev", "Quantum Computing", "React", "Valorant"];
    const pick = samples[Math.floor(Math.random() * samples.length)];
    runSearch(pick, true);
    toast(`ডিসকভারি সার্চ: "${pick}"`);
  }

  function startVoiceSearch() {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) { toast("ভয়েস সার্চ Chrome/Edge-এ সাপোর্ট করে।"); return; }
    const rec = new SR();
    rec.lang = "en-US";
    rec.onstart = () => toast("বলুন — কী খুঁজতে চান?");
    rec.onresult = (ev) => {
      const txt = String(ev.results?.[0]?.[0]?.transcript || "").trim();
      if (txt) runSearch(txt, false);
    };
    rec.start();
  }

  function renderResults() {
    const out = $("googlePowerResults");
    if (!out) return;
    const res = lastData?.results || {};
    const world = lastData?.world || {};
    const dbMeta = lastData?.dbMeta || { totalTables: 68, totalUsers: 0, unverifiedUsers: 0, autoDeleteEnabled: false, autoDeleteDays: 7 };
    const isOwner = Boolean(lastData?.isOwner || root.state?.user?.role === "SUPER_ADMIN");

    const gigs = res.gigs || [];
    const jobs = res.jobs || [];
    const tournaments = res.tournaments || [];
    const products = res.products || [];
    const libraries = res.libraries || [];
    const docs = res.documents || [];
    const videos = res.videos || [];
    const posts = res.posts || [];
    const projects = res.projects || [];
    const users = res.users || [];

    const countries = world.countries || [];
    const books = world.books || [];
    const papers = world.papers || [];
    const packages = world.packages || [];
    const news = world.news || [];

    const ownTotal = Number(lastData?.ownHits || 0);
    const worldTotal = Number(lastData?.worldHits || 0) + lastGithub.length + (lastWiki ? 1 : 0);
    const grandTotal = ownTotal + worldTotal;
    const ms = Number(lastData?.elapsedMs || 0);

    // Live Auto-Database & Automatic User Cleanup Control Bar
    let html = `
      <div class="panel" style="padding:14px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-color:var(--brand);">
        <div>
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="pill pill-green">অটো-সিঙ্ক ডাটাবেজ চালু (${dbMeta.totalTables} টেবিল)</span>
            <span class="pill pill-blue">মোট ইউজার: ${dbMeta.totalUsers}</span>
            <span class="pill ${dbMeta.autoDeleteEnabled ? "pill-green" : "pill-warn"}">অটো ইউজার ডিলিট Cron: ${dbMeta.autoDeleteEnabled ? `চালু (${dbMeta.autoDeleteDays} দিন)` : "বন্ধ"}</span>
          </div>
          <div class="small muted">আপনার ওয়েবসাইটের সব ডাটাবেজ + ওয়ার্ল্ড ডাটাবেজ (২৫০+ দেশ, বই, গবেষণা পেপার, npm, GitHub, Wikipedia ও নিউজ) এক জায়গায় অটোমেটিক সিঙ্ক হয়।</div>
        </div>
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
          ${isOwner ? `
            <input id="gpAutoDelDaysInput" type="number" min="1" max="365" value="${dbMeta.autoDeleteDays}" style="width:68px;" title="কত দিন পর আনভেরিফায়েড ইউজার অটো ডিলিট হবে" />
            <button class="btn ${dbMeta.autoDeleteEnabled ? "btn-outline" : "btn-brand"} btn-sm" type="button" onclick="OmniGooglePower.toggleAutoCleanup(${!dbMeta.autoDeleteEnabled}, false)">${dbMeta.autoDeleteEnabled ? "অটো-ডিলিট বন্ধ করুন" : "অটো ইউজার ডিলিট চালু করুন"}</button>
            <button class="btn btn-primary btn-sm" type="button" onclick="OmniGooglePower.toggleAutoCleanup(${dbMeta.autoDeleteEnabled}, true)">এখনই অটো-ক্লিন ও সিঙ্ক</button>
          ` : (root.state?.user ? `<button class="btn btn-danger btn-sm" type="button" onclick="OmniGooglePower.selfDeleteMyAccount()">আমার অ্যাকাউন্ট স্থায়ীভাবে ডিলিট</button>` : "")}
        </div>
      </div>
    `;

    const tabs = [
      ["ALL", `সব (${grandTotal})`],
      ["OWN", `আমার ওয়েবসাইট (${ownTotal})`],
      ["USERS", `ইউজার ও ডিলিট (${users.length})`],
      ["WORLD", `ওয়ার্ল্ড ডাটাবেজ (${worldTotal})`],
      ["PLAY", `টুর্নামেন্ট ও জব (${tournaments.length + jobs.length})`],
      ["SHOP", `স্টোর ও গিগ (${products.length + gigs.length})`],
      ["CODE", `SDK, ডক ও প্রজেক্ট (${libraries.length + docs.length + projects.length})`]
    ];

    html += `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
          ${tabs.map(([k, lbl]) => `<button class="filter-chip ${activeFilter === k ? "active" : ""}" type="button" onclick="OmniGooglePower.setFilter('${k}')">${esc(lbl)}</button>`).join("")}
        </div>
        <div class="small muted">মোট <strong>${grandTotal}</strong>টি লাইভ ফলাফল (${ms}ms)</div>
      </div>
    `;

    if (lastInstantCard) {
      html += `
        <div class="panel" style="margin-bottom:14px;border-color:#2563eb;background:var(--accent-soft);">
          <div class="small" style="color:var(--primary);font-weight:800;">${lastInstantCard.icon} ${esc(lastInstantCard.title)}</div>
          <div class="mono" style="font-size:22px;font-weight:900;margin:6px 0;">${esc(lastInstantCard.main)}</div>
          <div class="small muted">${esc(lastInstantCard.sub)}</div>
        </div>
      `;
    }

    if (lastQuery) {
      html += `
        <div class="panel" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong>AI সারাংশ (Smart Overview)</strong>
            ${!lastAiOverview ? `<button class="btn btn-brand btn-sm" type="button" onclick="OmniGooglePower.generateAiOverview()">AI সারাংশ তৈরি করুন</button>` : `<span class="pill pill-green">প্রস্তুত ✓</span>`}
          </div>
          <div id="googleAiOverviewBox" class="small" style="white-space:pre-wrap;line-height:1.6;">${lastAiOverview ? esc(lastAiOverview) : `"${esc(lastQuery)}" সম্পর্কে তাৎক্ষণিক সারাংশ পেতে বাটনে ক্লিক করুন।`}</div>
        </div>
      `;
    }

    if (lastWiki && (activeFilter === "ALL" || activeFilter === "WORLD")) {
      html += `
        <div class="panel" style="margin-bottom:14px;display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;">
          ${lastWiki.thumb ? `<img src="${esc(lastWiki.thumb)}" alt="${esc(lastWiki.title)}" style="width:96px;height:96px;object-fit:cover;border-radius:12px;" />` : ""}
          <div style="flex:1;min-width:220px;">
            <span class="pill pill-blue" style="font-size:10px;">WORLD ENCYCLOPEDIA</span>
            <h3 style="margin:4px 0;">${esc(lastWiki.title)}</h3>
            <div class="small muted" style="margin-bottom:6px;">${esc(lastWiki.desc)}</div>
            <p class="small" style="margin:0 0 8px;line-height:1.55;">${esc(lastWiki.extract)}</p>
            <a href="${esc(lastWiki.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">বিস্তারিত পড়ুন ↗</a>
          </div>
        </div>
      `;
    }

    html += `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;">`;

    // 1. OWN-WEBSITE USERS (With Live Owner Cascade Delete!)
    if (activeFilter === "ALL" || activeFilter === "OWN" || activeFilter === "USERS") {
      users.forEach((u) => {
        html += `
          <div class="panel" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span class="pill pill-blue" style="font-size:10px;">USER • ${esc(u.role)}</span>
              <span class="pill ${u.email_verified ? "pill-green" : "pill-warn"}" style="font-size:10px;">${u.email_verified ? "ভেরিফায়েড ✓" : "আনভেরিফায়েড"}</span>
            </div>
            <strong style="display:block;margin-top:6px;">${esc(u.full_name || u.username)} (@${esc(u.username)})</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(u.email || "")} • যোগদান: ${esc((u.created_at || "").slice(0, 10))}</div>
            <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" type="button" onclick="window.OmniMarketPro && OmniMarketPro.openPublicProfile('${esc(u.username)}')">প্রোফাইল</button>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniMessaging && OmniMessaging.startChatWith('${esc(u.username)}')">মেসেজ</button>
              ${u.canDelete ? `<button class="btn btn-danger btn-sm" type="button" onclick="OmniGooglePower.deleteUser('${esc(u.id)}','${esc(u.username)}')">ডাটাবেজ থেকে ডিলিট</button>` : ""}
            </div>
          </div>`;
      });
    }

    // 2. OWN-WEBSITE TOURNAMENTS & JOBS
    if (activeFilter === "ALL" || activeFilter === "OWN" || activeFilter === "PLAY") {
      tournaments.forEach((t) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-green" style="font-size:10px;">TOURNAMENT • ${esc(t.game_name)} (${esc(t.format)})</span>
            <strong style="display:block;margin-top:6px;">${esc(t.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">প্রাইজ: ৳${Number(t.prize_pool_bdt || 0).toLocaleString()} • এন্ট্রি: ${t.entry_fee_bdt ? "৳" + t.entry_fee_bdt : "ফ্রি"} • ${esc(t.status)}</div>
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('tournaments');setTimeout(()=>window.OmniTournaments && OmniTournaments.open('${esc(t.id)}','room'),150)">টুর্নামেন্ট রুম খুলুন →</button>
          </div>`;
      });
      jobs.forEach((j) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-green" style="font-size:10px;">OPEN JOB • $${j.budget_usd}</span>
            <strong style="display:block;margin-top:6px;">${esc(j.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(j.category)} • বায়ার: @${esc(j.buyer_username)}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('jobs')">বিড করুন →</button>
          </div>`;
      });
    }

    // 3. OWN-WEBSITE GIGS & STORE PRODUCTS
    if (activeFilter === "ALL" || activeFilter === "OWN" || activeFilter === "SHOP") {
      gigs.forEach((g) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-blue" style="font-size:10px;">SERVICE GIG • $${g.basic_usd}</span>
            <strong style="display:block;margin-top:6px;">${esc(g.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">@${esc(g.seller_username)} • ${esc(g.category)} • ★ ${g.rating || 5.0}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('explore')">সার্ভিস দেখুন →</button>
          </div>`;
      });
      products.forEach((p) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-green" style="font-size:10px;">DIGITAL STORE • $${Number(p.priceUsd || 0).toFixed(2)}</span>
            <strong style="display:block;margin-top:6px;">${esc(p.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(p.vendor)} • ${esc(p.category)} • স্টক: ${p.inventory_qty}</div>
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('shopify-store');OmniShopifyPro.addToCart('${esc(p.slug)}')">কার্টে যোগ করুন</button>
          </div>`;
      });
    }

    // 4. OWN-WEBSITE SDK LIBRARIES, DOCS, PROJECTS, VIDEOS, POSTS
    if (activeFilter === "ALL" || activeFilter === "OWN" || activeFilter === "CODE") {
      libraries.forEach((l) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill" style="font-size:10px;">SDK LIBRARY • ${esc(l.language)} v${esc(l.version)}</span>
            <strong style="display:block;margin-top:6px;">${esc(l.name)}</strong>
            <div class="mono small" style="color:var(--brand);margin:2px 0 6px;">${esc(l.slug)}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('libraries');OmniMasterLibraries.inspect('${esc(l.slug)}')">কোড দেখুন →</button>
          </div>`;
      });
      docs.forEach((d) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-warn" style="font-size:10px;">DOCUMENT • ${esc(d.category)}</span>
            <strong style="display:block;margin-top:6px;">${esc(d.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(d.filename)}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('documents')">ডকুমেন্ট খুলুন →</button>
          </div>`;
      });
      projects.forEach((pr) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-blue" style="font-size:10px;">PROJECT • ${esc(pr.status)}</span>
            <strong style="display:block;margin-top:6px;">${esc(pr.name)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">ওনার: @${esc(pr.owner_username)} • প্রাইওরিটি: ${esc(pr.priority)}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('pm-studio')">প্রজেক্ট খুলুন →</button>
          </div>`;
      });
      videos.forEach((v) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-red" style="font-size:10px;">MEDIA VIDEO • ${v.views_count || 0} ভিউ</span>
            <strong style="display:block;margin-top:6px;">${esc(v.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(v.channel_name)} • ${esc(v.category)}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('youtube-db')">ভিডিও দেখুন →</button>
          </div>`;
      });
      posts.forEach((pt) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill" style="font-size:10px;">COMMUNITY POST</span>
            <strong style="display:block;margin-top:6px;">@${esc(pt.author_username)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(String(pt.content || "").slice(0, 110))}</div>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('social-power')">কমিউনিটি খুলুন →</button>
          </div>`;
      });
    }

    // 5. WORLD ALL DATABASE RESULTS (Countries, Books, Research Papers, npm, Hacker News, GitHub)
    if (activeFilter === "ALL" || activeFilter === "WORLD") {
      countries.forEach((c) => {
        html += `
          <div class="panel" style="padding:14px;border-top:3px solid #1dbf73;">
            <div style="display:flex;align-items:center;gap:8px;">
              ${c.flag ? `<img src="${esc(c.flag)}" alt="${esc(c.name)}" style="width:32px;height:20px;object-fit:cover;border-radius:3px;border:1px solid var(--border);" />` : ""}
              <span class="pill pill-green" style="font-size:10px;">WORLD COUNTRY DB • ${esc(c.region)}</span>
            </div>
            <strong style="display:block;margin-top:6px;">${esc(c.name)} (${esc(c.code)})</strong>
            <div class="small muted" style="margin:4px 0 6px;">রাজধানী: ${esc(c.capital || "—")} • মুদ্রা: ${esc(c.currencies || "—")}<br/>জনসংখ্যা: ${Number(c.population || 0).toLocaleString()}</div>
          </div>`;
      });
      books.forEach((b) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-warn" style="font-size:10px;">WORLD BOOKS DB • ${esc(b.year || "Book")}</span>
            <strong style="display:block;margin-top:6px;">${esc(b.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">লেখক: ${esc(b.author)}</div>
            <a href="${esc(b.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Open Library ↗</a>
          </div>`;
      });
      papers.forEach((p) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-blue" style="font-size:10px;">WORLD SCIENCE DB • ${esc(p.year || "")} • ${p.citedBy} citations</span>
            <strong style="display:block;margin-top:6px;">${esc(String(p.title || "").slice(0, 110))}</strong>
            <div class="small muted" style="margin:4px 0 8px;">OpenAlex Global Academic Index</div>
            ${p.doi ? `<a href="${esc(p.doi)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">পেপার পড়ুন ↗</a>` : ""}
          </div>`;
      });
      packages.forEach((pk) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill" style="font-size:10px;">WORLD NPM REGISTRY • v${esc(pk.version)}</span>
            <strong style="display:block;margin-top:6px;">${esc(pk.name)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(String(pk.desc || "").slice(0, 110))}</div>
            ${pk.url ? `<a href="${esc(pk.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">npm প্যাক দেখুন ↗</a>` : ""}
          </div>`;
      });
      news.forEach((n) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill pill-warn" style="font-size:10px;">WORLD TECH NEWS • ${n.points} pts</span>
            <strong style="display:block;margin-top:6px;">${esc(n.title)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">by ${esc(n.author)}</div>
            <a href="${esc(n.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">খবর পড়ুন ↗</a>
          </div>`;
      });
      lastGithub.forEach((repo) => {
        html += `
          <div class="panel" style="padding:14px;">
            <span class="pill" style="font-size:10px;">WORLD GITHUB • ★ ${repo.stars.toLocaleString()} • ${esc(repo.lang)}</span>
            <strong style="display:block;margin-top:6px;">${esc(repo.name)}</strong>
            <div class="small muted" style="margin:4px 0 8px;">${esc(repo.desc.slice(0, 110))}</div>
            <a href="${esc(repo.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">GitHub দেখুন ↗</a>
          </div>`;
      });
    }

    html += `</div>`;
    out.innerHTML = html;
  }

  function renderNineDotMenu() {
    const grid = $("googleAppLauncherGrid");
    if (!grid) return;
    grid.innerHTML = WORKSPACE_APPS.map(
      (a) => `
      <button type="button" class="panel" style="padding:10px 6px;text-align:center;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;border-radius:12px;"
        onclick="OmniGooglePower.closeAppsMenu();switchTab('${esc(a.tab)}');">
        <span style="width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;background:${a.color}22;border:1px solid ${a.color}55;">${a.icon}</span>
        <span style="font-size:11px;font-weight:700;">${esc(a.name)}</span>
      </button>`
    ).join("");
  }

  function toggleAppsMenu() {
    const m = $("googleAppLauncherMenu");
    if (!m) return;
    renderNineDotMenu();
    m.classList.toggle("hidden");
  }

  function closeAppsMenu() {
    const m = $("googleAppLauncherMenu");
    if (m) m.classList.add("hidden");
  }

  function init() {
    const mount = $("googlePowerRoot");
    if (mount) {
      const hist = loadSearchHistory();
      mount.innerHTML = `
        <div class="panel" style="padding:24px 20px;text-align:center;margin-bottom:16px;border-color:var(--brand);">
          <div style="font-size:26px;font-weight:900;letter-spacing:-0.5px;margin-bottom:6px;">
            <span style="color:#4285F4;">O</span><span style="color:#EA4335;">m</span><span style="color:#FBBC05;">n</span><span style="color:#4285F4;">i</span><span style="color:#34A853;">W</span><span style="color:#EA4335;">o</span><span style="color:#4285F4;">r</span><span style="color:#34A853;">k</span>
            <span style="font-size:15px;font-weight:700;opacity:0.85;margin-left:6px;">World All Database & Auto-Sync Search</span>
          </div>
          <p class="small muted" style="margin:0 0 14px;">আপনার ওয়েবসাইটের সব ৬৮টি লাইভ ডাটাবেজ টেবিল (ইউজার, গিগ, জব, টুর্নামেন্ট, স্টোর, ডক, প্রজেক্ট) + ওয়ার্ল্ড ডাটাবেজ (২৫০+ দেশ, বই, সায়েন্স পেপার, npm, GitHub, Wikipedia, নিউজ ও DNS) একসাথে অটোমেটিক সার্চ করুন।</p>
          <div style="max-width:720px;margin:0 auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <input id="googlePowerInput" type="text" placeholder="যেমন: Bangladesh, Free Fire, Python, 100 USD to BDT, asifgk.pages.dev..." style="flex:1;min-width:240px;padding:12px 16px;border-radius:999px;font-size:14px;" onkeydown="if(event.key==='Enter')OmniGooglePower.runSearch(undefined,false)" />
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniGooglePower.startVoiceSearch()" title="ভয়েস সার্চ">ভয়েস</button>
            <button class="btn btn-brand" type="button" onclick="OmniGooglePower.runSearch(undefined,false)">সার্চ করুন</button>
            <button class="btn btn-primary" type="button" onclick="OmniGooglePower.runSearch(undefined,true)">AI সারাংশ</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniGooglePower.feelingLucky()">ডিসকভার</button>
          </div>
          <div class="row-actions" style="justify-content:center;gap:6px;margin-top:12px;flex-wrap:wrap;">
            ${["Bangladesh", "Free Fire", "100 USD to BDT", "Python", "asifgk.pages.dev", "250 * 120", ...hist.slice(0, 3)]
              .filter((v, i, a) => a.indexOf(v) === i)
              .map((chip) => `<button class="filter-chip" type="button" onclick="OmniGooglePower.runSearch('${esc(chip)}',false)">${esc(chip)}</button>`)
              .join("")}
          </div>
        </div>
        <div id="googlePowerResults"></div>
      `;

      // Automatic live debounced search as user types!
      $("googlePowerInput")?.addEventListener("input", () => {
        clearTimeout(liveTypeTimer);
        liveTypeTimer = setTimeout(() => runSearch(undefined, false), 520);
      });
    }

    const gs = $("globalSearch");
    if (gs && !gs.dataset.gpBound) {
      gs.dataset.gpBound = "1";
      gs.placeholder = "সার্ভিস, টুর্নামেন্ট বা ওয়ার্ল্ড ডাটাবেজ খুঁজুন...";
      gs.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && gs.value.trim()) {
          if (typeof root.switchTab === "function") root.switchTab("google-search");
          runSearch(gs.value.trim(), false);
        }
      });
    }

    document.addEventListener("click", (e) => {
      const m = $("googleAppLauncherMenu");
      const btn = $("googleAppLauncherBtn");
      if (!m || m.classList.contains("hidden")) return;
      if (!m.contains(e.target) && (!btn || !btn.contains(e.target))) closeAppsMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
        e.preventDefault();
        if (typeof root.switchTab === "function") root.switchTab("google-search");
        setTimeout(() => $("googlePowerInput")?.focus(), 60);
      }
    });

    runSearch("", false);
  }

  root.OmniGooglePower = {
    init,
    runSearch,
    generateAiOverview,
    feelingLucky,
    startVoiceSearch,
    toggleAppsMenu,
    closeAppsMenu,
    deleteUser: deleteUserFromDatabase,
    selfDeleteMyAccount,
    toggleAutoCleanup,
    setFilter(f) { activeFilter = f; renderResults(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
