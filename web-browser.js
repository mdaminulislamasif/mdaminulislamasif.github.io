/**
 * ============================================================================
 * OMNIWORK ARENA — বিল্ট-ইন গেমিং ওয়েব ব্রাউজার ও ব্রাউজার-স্টাইল নেভিগেশন ইঞ্জিন
 * ১) সব ফাংশন রিয়েল ব্রাউজার ট্যাব + ব্যাক/ফরোয়ার্ড + স্মার্ট অ্যাড্রেস বার (Omnibox)
 * ২) ৩-ইঞ্জিন ওয়েব ব্রাউজিং: অটো স্মার্ট, লাইভ ফ্রেম, সেফ রিডার প্রক্সি, Edge লাইভ ভিউ
 * ৩) বুকমার্ক বার, ব্রাউজিং হিস্ট্রি, জুম, ইনকগনিটো মোড, ফুলস্ক্রিন ও স্পিড ডায়াল
 * ============================================================================
 */
(function (root) {
  "use strict";

  const LS_BOOKMARKS = "omniwork_browser_bookmarks_v1";
  const LS_HISTORY = "omniwork_browser_history_v1";
  const LS_OPTS = "omniwork_browser_opts_v1";
  const BOT_API = window.location.origin;

  const INTERNAL_PAGES = {
    explore:          { icon: "🎮", title: "লবি ও গিগ শপ",         url: "omni://অমনিওয়ার্ক/লবি" },
    "unified-hub":    { icon: "🎛️", title: "ইউনিফায়েড হাব",         url: "omni://অমনিওয়ার্ক/ইউনিফায়েড" },
    messages:         { icon: "💬", title: "মেসেজ ও কন্টাক্ট",      url: "omni://অমনিওয়ার্ক/মেসেজ" },
    "sql-studio":     { icon: "🗄️", title: "SQL ও MySQL স্টুডিও",   url: "omni://অমনিওয়ার্ক/এসকিউএল" },
    hermes:           { icon: "🪽", title: "হারমাস AI স্টুডিও",     url: "omni://অমনিওয়ার্ক/হারমাস-এআই" },
    "fiverr-catalog": { icon: "📚", title: "ফাইভারের সব কাজ",       url: "omni://অমনিওয়ার্ক/ফাইভার-কাজ" },
    accounts:         { icon: "👤", title: "অ্যাকাউন্ট সেন্টার",     url: "omni://অমনিওয়ার্ক/অ্যাকাউন্ট" },
    revenue:          { icon: "💰", title: "মালিকের আয় ও প্রফিট",   url: "omni://অমনিওয়ার্ক/মালিকের-আয়" },
    "user-hosting":   { icon: "🚀", title: "ইউজার হোস্টিং ও বাটন", url: "omni://অমনিওয়ার্ক/ইউজার-হোস্টিং" },
    activity:         { icon: "📜", title: "অ্যাক্টিভিটি সেন্টার",   url: "omni://অমনিওয়ার্ক/অ্যাক্টিভিটি" },
    browser:          { icon: "🌐", title: "ওয়েব ব্রাউজার",          url: "omni://অমনিওয়ার্ক/ব্রাউজার" },
    jobs:             { icon: "⚔️", title: "জব ও টুর্নামেন্ট",       url: "omni://অমনিওয়ার্ক/জব" },
    portfolio:        { icon: "🏆", title: "প্লেয়ার ও গিল্ড",        url: "omni://অমনিওয়ার্ক/প্রোফাইল" },
    escrow:           { icon: "🛡️", title: "অর্ডার ও টাকা",         url: "omni://অমনিওয়ার্ক/অর্ডার" },
    guidelines:       { icon: "📘", title: "নিয়ম ও গাইড",           url: "omni://অমনিওয়ার্ক/নিয়ম" },
    algorithms:       { icon: "⚡", title: "অ্যালগরিদম ল্যাব",       url: "omni://অমনিওয়ার্ক/অ্যালগরিদম" },
    server:           { icon: "🤖", title: "অ্যাডমিন ও এআই শিল্ড",   url: "omni://অমনিওয়ার্ক/অ্যাডমিন" },
    pybot:            { icon: "🐍", title: "পাইথন বট হাব",          url: "omni://অমনিওয়ার্ক/পাইথন-বট" },
    hosting:          { icon: "👑", title: "সুপার হোস্টিং (ওনার)",   url: "omni://অমনিওয়ার্ক/সেটিংস" }
  };

  const DEFAULT_BOOKMARKS = [
    { icon: "🎮", title: "লবি",             url: "omni://explore" },
    { icon: "🌐", title: "নতুন ব্রাউজার",    url: "omni://browser" },
    { icon: "🤖", title: "এআই শিল্ড",       url: "omni://server" },
    { icon: "🐍", title: "পাইথন বট",        url: "omni://pybot" },
    { icon: "📖", title: "বাংলা উইকিপিডিয়া", url: "https://bn.wikipedia.org/wiki/%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE%E0%A6%A6%E0%A7%87%E0%A6%B6" },
    { icon: "💻", title: "GitHub প্রোফাইল",  url: "https://github.com/mdaminulislamasif" },
    { icon: "🌐", title: "Example.com",      url: "https://example.com" }
  ];

  const state = {
    tabs: [{ id: "tab_home", kind: "internal", internalTab: "explore", icon: "🎮", title: "লবি ও গিগ শপ", url: INTERNAL_PAGES.explore.url }],
    activeTabId: "tab_home",
    backStack: [],
    forwardStack: [],
    zoom: 100,
    incognito: false,
    mode: "auto",
    opts: { engine: "wikipedia", mode: "auto", aiBlock: true, popupBlock: true, httpsOnly: true, showBm: true },
    bookmarks: [],
    history: []
  };

  let origSwitchTab = null;
  let internalSwitchGuard = false;

  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function loadStorage() {
    try {
      const bm = JSON.parse(localStorage.getItem(LS_BOOKMARKS) || "null");
      state.bookmarks = Array.isArray(bm) && bm.length ? bm : DEFAULT_BOOKMARKS.slice();
    } catch { state.bookmarks = DEFAULT_BOOKMARKS.slice(); }
    try {
      const h = JSON.parse(localStorage.getItem(LS_HISTORY) || "[]");
      state.history = Array.isArray(h) ? h : [];
    } catch { state.history = []; }
    try {
      const o = JSON.parse(localStorage.getItem(LS_OPTS) || "null");
      if (o && typeof o === "object") state.opts = { ...state.opts, ...o };
      state.mode = state.opts.mode || "auto";
    } catch {}
  }

  function saveStorage() {
    try { localStorage.setItem(LS_BOOKMARKS, JSON.stringify(state.bookmarks)); } catch {}
    try { localStorage.setItem(LS_OPTS, JSON.stringify(state.opts)); } catch {}
    if (!state.incognito) {
      try { localStorage.setItem(LS_HISTORY, JSON.stringify(state.history.slice(0, 40))); } catch {}
    }
  }

  function getActiveTab() {
    return state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0];
  }

  function resolveInternalKey(raw) {
    const clean = String(raw || "").trim().toLowerCase();
    if (!clean.startsWith("omni://")) return null;
    const slug = clean.replace(/^omni:\/\//, "").replace(/^অমনিওয়ার্ক\//, "").replace(/^omniwork\//, "");
    const map = {
      "explore": "explore", "লবি": "explore", "home": "explore", "lobby": "explore",
      "unified-hub": "unified-hub", "ইউনিফায়েড": "unified-hub", "unified": "unified-hub",
      messages: "messages", "মেসেজ": "messages", "chat": "messages", "inbox": "messages",
      "sql-studio": "sql-studio", "এসকিউএল": "sql-studio", "sql": "sql-studio", "mysql": "sql-studio",
      "hermes": "hermes", "হারমাস-এআই": "hermes", "ai": "hermes",
      "fiverr-catalog": "fiverr-catalog", "ফাইভার-কাজ": "fiverr-catalog", "fiverr": "fiverr-catalog",
      "accounts": "accounts", "অ্যাকাউন্ট": "accounts",
      "revenue": "revenue", "মালিকের-আয়": "revenue", "profit": "revenue",
      "user-hosting": "user-hosting", "ইউজার-হোস্টিং": "user-hosting", "bkash": "user-hosting",
      "activity": "activity", "অ্যাক্টিভিটি": "activity", "logs": "activity",
      "browser": "browser", "ব্রাউজার": "browser", "newtab": "browser", "web": "browser",
      "jobs": "jobs", "জব": "jobs", "contests": "jobs",
      "portfolio": "portfolio", "প্রোফাইল": "portfolio", "guild": "portfolio",
      "escrow": "escrow", "অর্ডার": "escrow", "wallet": "escrow",
      "guidelines": "guidelines", "নিয়ম": "guidelines", "rules": "guidelines",
      "algorithms": "algorithms", "অ্যালগরিদম": "algorithms",
      "server": "server", "অ্যাডমিন": "server", "admin": "server", "shield": "server",
      "pybot": "pybot", "পাইথন-বট": "pybot", "python": "pybot",
      "hosting": "hosting", "সেটিংস": "hosting", "settings": "hosting"
    };
    return map[slug] || null;
  }

  function parseOmniboxInput(rawInput) {
    const text = String(rawInput || "").trim();
    if (!text) return { kind: "internal", internalTab: "browser" };

    const intKey = resolveInternalKey(text);
    if (intKey) return { kind: "internal", internalTab: intKey };

    if (/^https?:\/\//i.test(text)) {
      const normalized = (state.opts.httpsOnly && text.startsWith("http://") && !text.startsWith(window.location.origin))
        ? text.replace(/^http:\/\//i, "https://")
        : text;
      return { kind: "web", url: normalized };
    }
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(text) && !text.includes(" ")) {
      return { kind: "web", url: "https://" + text };
    }

    // Search query using selected search engine
    const eng = state.opts.engine || "wikipedia";
    const q = encodeURIComponent(text);
    if (eng === "omniwork") {
      return { kind: "market-search", query: text };
    }
    const engines = {
      wikipedia: `https://bn.wikipedia.org/w/index.php?search=${q}`,
      duckduckgo: `https://html.duckduckgo.com/html/?q=${q}`,
      bing: `https://www.bing.com/search?q=${q}`,
      github: `https://github.com/search?q=${q}`
    };
    return { kind: "web", url: engines[eng] || engines.wikipedia, title: `সার্চ: ${text}` };
  }

  function pushHistoryEntry(entry) {
    if (state.incognito) return;
    state.history.unshift({ ...entry, time: new Date().toLocaleTimeString("bn-BD") });
    state.history = state.history.slice(0, 40);
    saveStorage();
    renderHistory();
  }

  function renderTabs() {
    const strip = $("browserTabStrip");
    if (!strip) return;
    strip.innerHTML = state.tabs.map((t) => `
      <div class="btab ${t.id === state.activeTabId ? "active" : ""}" data-btab-id="${esc(t.id)}" title="${esc(t.url)}">
        <span>${t.icon || "🌐"}</span>
        <span class="btab-title">${esc(t.title)}</span>
        ${state.tabs.length > 1 ? `<button class="btab-close" type="button" data-btab-close="${esc(t.id)}" title="ট্যাব বন্ধ করুন">✕</button>` : ""}
      </div>`).join("");

    strip.querySelectorAll("[data-btab-id]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-btab-close]")) return;
        activateTab(el.dataset.btabId, true);
      });
    });
    strip.querySelectorAll("[data-btab-close]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeTab(btn.dataset.btabClose);
      });
    });

    if ($("browserTabCountPill")) $("browserTabCountPill").textContent = String(state.tabs.length);
  }

  function renderBookmarks() {
    const bar = $("browserBookmarksBar");
    if (!bar) return;
    bar.classList.toggle("hidden", !state.opts.showBm);
    bar.innerHTML = state.bookmarks.map((b, idx) => `
      <button class="bm-chip" type="button" data-bm-idx="${idx}" title="${esc(b.url)}">
        <span>${b.icon || "⭐"}</span><span>${esc(b.title)}</span>
      </button>`).join("");
    bar.querySelectorAll("[data-bm-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bm = state.bookmarks[Number(btn.dataset.bmIdx)];
        if (bm) navigateTo(bm.url);
      });
    });
  }

  function renderHistory() {
    const el = $("browserHistoryList");
    if (!el) return;
    if (state.incognito) {
      el.innerHTML = `<p class="muted small">🕶️ প্রাইভেট / ইনকগনিটো মোড চালু — কোনো হিস্ট্রি সেভ হচ্ছে না।</p>`;
      return;
    }
    el.innerHTML = state.history.length
      ? state.history.map((h, idx) => `
        <div class="item-row">
          <div style="min-width:0;">
            <strong>${h.icon || "🌐"} ${esc(h.title)}</strong><br/>
            <span class="muted small" style="word-break:break-all;">${esc(h.url)} • ${esc(h.time || "")}</span>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-hist-idx="${idx}">খোলো</button>
        </div>`).join("")
      : `<p class="muted small">এখনো কোনো ব্রাউজিং হিস্ট্রি জমা হয়নি।</p>`;

    el.querySelectorAll("[data-hist-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = state.history[Number(btn.dataset.histIdx)];
        if (h) navigateTo(h.url);
      });
    });
  }

  function updateNavChrome() {
    const cur = getActiveTab();
    if ($("browserOmniboxInput") && cur) $("browserOmniboxInput").value = cur.url || "";
    if ($("browserBackBtn")) $("browserBackBtn").disabled = state.backStack.length === 0;
    if ($("browserFwdBtn")) $("browserFwdBtn").disabled = state.forwardStack.length === 0;
    if ($("browserLockIcon") && cur) {
      $("browserLockIcon").textContent = cur.kind === "internal" || String(cur.url).startsWith("https://") ? "🔒" : "⚠️";
    }
    const isBm = cur && state.bookmarks.some((b) => b.url === cur.url || (cur.kind === "internal" && b.url === `omni://${cur.internalTab}`));
    if ($("browserBookmarkBtn")) $("browserBookmarkBtn").textContent = isBm ? "★" : "☆";
    if ($("browserZoomVal")) $("browserZoomVal").textContent = `${state.zoom}%`;
    document.querySelectorAll(".bmode-btn").forEach((b) => b.classList.toggle("active", b.dataset.bmode === state.mode));
    renderTabs();
  }

  function showSpeedDial() {
    if ($("browserSpeedDialView")) $("browserSpeedDialView").classList.remove("hidden");
    if ($("browserViewportWrap")) $("browserViewportWrap").classList.add("hidden");
    if ($("browserOpenExtLink")) $("browserOpenExtLink").classList.add("hidden");
    if ($("browserLoadStatus")) $("browserLoadStatus").textContent = "🏠 স্পিড ডায়াল প্রস্তুত";
  }

  async function renderWebUrlInViewport(url, tabObj) {
    if ($("browserSpeedDialView")) $("browserSpeedDialView").classList.add("hidden");
    if ($("browserViewportWrap")) $("browserViewportWrap").classList.remove("hidden");
    if ($("browserOpenExtLink")) {
      $("browserOpenExtLink").href = url;
      $("browserOpenExtLink").classList.remove("hidden");
    }

    const iframe = $("webBrowserFrame");
    const reader = $("browserReaderPanel");
    const edgeView = $("browserEdgeView");
    const statusPill = $("browserLoadStatus");

    // Hide all 3 engines first
    iframe.classList.add("hidden");
    reader.classList.add("hidden");
    edgeView.classList.add("hidden");

    // Mode 1: Playwright Microsoft Edge Live View
    if (state.mode === "edge") {
      if (statusPill) statusPill.textContent = "📸 Edge লাইভ ব্রাউজার লোড হচ্ছে...";
      edgeView.classList.remove("hidden");
      try {
        const res = await fetch(`${BOT_API}/bot/browser/run`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "পাইথন Edge বট অফলাইন");
        if ($("browserEdgeImg")) $("browserEdgeImg").src = data.screenshotUrl;
        if ($("browserEdgeTitle")) $("browserEdgeTitle").textContent = `📸 ${data.title || url} (${data.durationMs}ms)`;
        if (tabObj && data.title) { tabObj.title = data.title.slice(0, 26); renderTabs(); }
        if (statusPill) statusPill.textContent = `✅ Edge লাইভ ভিউ (${data.durationMs}ms)`;
        return;
      } catch (e) {
        if (statusPill) statusPill.textContent = "⚠️ Edge বট অফলাইন — সেফ রিডার চালু হচ্ছে";
      }
    }

    // Mode 2: Direct Live Iframe
    if (state.mode === "iframe") {
      iframe.removeAttribute("srcdoc");
      iframe.src = url;
      iframe.classList.remove("hidden");
      if (statusPill) statusPill.textContent = "🌐 লাইভ ওয়েব ফ্রেম চালু";
      return;
    }

    // Mode 3: Auto Smart OR Safe Reader Proxy
    if (statusPill) statusPill.textContent = "🛡️ এআই-শিল্ড স্ক্যান ও পেজ লোড হচ্ছে...";
    try {
      const res = await fetch("/api/v1/browser/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "প্রক্সি অফলাইন");

      if (tabObj && data.title) {
        tabObj.title = data.title.slice(0, 26);
        renderTabs();
      }

      // In AUTO mode, if remote site allows iframe, show full interactive iframe!
      if (state.mode === "auto" && !data.blocksIframe) {
        iframe.removeAttribute("srcdoc");
        iframe.src = url;
        iframe.classList.remove("hidden");
        if (statusPill) statusPill.textContent = `✅ লাইভ ওয়েব (HTTP ${data.httpStatus}) • এআই-শিল্ড নিরাপদ`;
        return;
      }

      // Otherwise render clean Safe Reader + Links + Safe HTML option!
      reader.classList.remove("hidden");
      reader.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span class="pill pill-green">🛡️ এআই-শিল্ড ও ট্র্যাকার ফ্রি রিডার</span>
            <h2 style="margin:8px 0 4px;">${esc(data.title || data.host)}</h2>
            <div class="muted small">${esc(data.url)} • HTTP ${data.httpStatus} ${data.blocksIframe ? "• (সাইটটি iframe ব্লক করে, তাই সেফ রিডার চালু হয়েছে)" : ""}</div>
          </div>
          <div class="row-actions">
            <button id="brSwitchSafeHtmlBtn" class="btn btn-primary btn-sm" type="button">🎨 ফুল পেজ প্রিভিউ</button>
            <button id="brSwitchEdgeBtn" class="btn btn-brand btn-sm" type="button">📸 Edge লাইভ ভিউ</button>
            <a href="${esc(data.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">↗ আসল ট্যাবে খোলো</a>
          </div>
        </div>
        <div class="panel" style="margin-bottom:14px;background:rgba(255,255,255,0.03);">
          <p style="line-height:1.75;margin:0;white-space:pre-line;">${esc(data.summary || "এই পেজে কোনো টেক্সট পাওয়া যায়নি।")}</p>
        </div>
        ${(data.links && data.links.length) ? `
          <h4 style="margin:0 0 8px;">🔗 পেজের দ্রুত লিংকসমূহ (ক্লিক করলেই এই ব্রাউজারে খুলবে):</h4>
          <div class="row-actions" style="gap:8px;">
            ${data.links.map((l) => `<button class="bm-chip" type="button" data-reader-link="${esc(l.url)}">🔗 ${esc(l.text)}</button>`).join("")}
          </div>` : ""}`;

      reader.querySelectorAll("[data-reader-link]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.readerLink));
      });
      const safeHtmlBtn = $("brSwitchSafeHtmlBtn");
      if (safeHtmlBtn && data.safeHtml) {
        safeHtmlBtn.addEventListener("click", () => {
          reader.classList.add("hidden");
          iframe.removeAttribute("src");
          iframe.srcdoc = data.safeHtml;
          iframe.classList.remove("hidden");
          if (statusPill) statusPill.textContent = "🎨 স্যানিটাইজড সেফ HTML প্রিভিউ";
        });
      }
      const edgeBtn = $("brSwitchEdgeBtn");
      if (edgeBtn) {
        edgeBtn.addEventListener("click", () => {
          state.mode = "edge";
          updateNavChrome();
          renderWebUrlInViewport(url, tabObj);
        });
      }
      if (statusPill) statusPill.textContent = `🛡️ সেফ রিডার প্রক্সি (HTTP ${data.httpStatus})`;
    } catch {
      // Static GitHub Pages fallback -> Direct Iframe
      iframe.removeAttribute("srcdoc");
      iframe.src = url;
      iframe.classList.remove("hidden");
      if (statusPill) statusPill.textContent = "🌐 ডাইরেক্ট ব্রাউজার ফ্রেম মোড";
    }
  }

  function applyInternalSwitch(tabName) {
    internalSwitchGuard = true;
    try {
      if (typeof origSwitchTab === "function") origSwitchTab(tabName);
    } finally {
      internalSwitchGuard = false;
    }
    document.querySelectorAll("[data-mbn-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mbnTab === tabName);
    });
    if ($("sidebarBackdrop")) $("sidebarBackdrop").classList.add("hidden");
  }

  function activateTab(tabId, recordBack = false) {
    const prev = getActiveTab();
    const next = state.tabs.find((t) => t.id === tabId);
    if (!next) return;
    if (recordBack && prev && prev.id !== next.id) {
      state.backStack.push({ url: prev.url, tabId: prev.id });
      state.forwardStack = [];
    }
    state.activeTabId = next.id;
    if (next.kind === "internal") {
      applyInternalSwitch(next.internalTab);
      if (next.internalTab === "browser") showSpeedDial();
    } else {
      applyInternalSwitch("browser");
      renderWebUrlInViewport(next.url, next);
    }
    updateNavChrome();
  }

  function openOrFocusInternalTab(tabName, recordBack = true) {
    const meta = INTERNAL_PAGES[tabName] || INTERNAL_PAGES.explore;
    const prev = getActiveTab();
    if (recordBack && prev && !(prev.kind === "internal" && prev.internalTab === tabName)) {
      state.backStack.push({ url: prev.url, tabId: prev.id });
      state.forwardStack = [];
    }
    let tab = state.tabs.find((t) => t.kind === "internal" && t.internalTab === tabName);
    if (!tab) {
      tab = { id: "tab_" + tabName + "_" + Date.now(), kind: "internal", internalTab: tabName, icon: meta.icon, title: meta.title, url: meta.url };
      state.tabs.push(tab);
    }
    state.activeTabId = tab.id;
    applyInternalSwitch(tabName);
    if (tabName === "browser") showSpeedDial();
    pushHistoryEntry({ icon: meta.icon, title: meta.title, url: meta.url });
    updateNavChrome();
  }

  function navigateTo(rawInput, opts = {}) {
    const parsed = parseOmniboxInput(rawInput);
    const prev = getActiveTab();

    if (parsed.kind === "market-search") {
      openOrFocusInternalTab("explore", !opts.fromHistory);
      if ($("globalSearch")) {
        $("globalSearch").value = parsed.query;
        $("globalSearch").dispatchEvent(new Event("input", { bubbles: true }));
      }
      toast(`🔍 অমনিওয়ার্ক মার্কেটে খোঁজা হচ্ছে: "${parsed.query}"`);
      return;
    }

    if (parsed.kind === "internal") {
      openOrFocusInternalTab(parsed.internalTab, !opts.fromHistory);
      return;
    }

    // External Web URL!
    if (!opts.fromHistory && prev) {
      state.backStack.push({ url: prev.url, tabId: prev.id });
      state.forwardStack = [];
    }
    let hostLabel = parsed.title || parsed.url;
    try { hostLabel = parsed.title || new URL(parsed.url).hostname.replace(/^www\./, ""); } catch {}

    let tab = state.tabs.find((t) => t.kind === "web" && t.url === parsed.url);
    if (!tab) {
      // Reuse active empty browser dial tab if active
      const cur = getActiveTab();
      if (cur && cur.kind === "internal" && cur.internalTab === "browser" && !opts.newTab) {
        cur.kind = "web";
        cur.internalTab = null;
        cur.icon = "🌐";
        cur.title = hostLabel;
        cur.url = parsed.url;
        tab = cur;
      } else {
        tab = { id: "wtab_" + Date.now(), kind: "web", internalTab: null, icon: "🌐", title: hostLabel, url: parsed.url };
        state.tabs.push(tab);
      }
    }
    state.activeTabId = tab.id;
    applyInternalSwitch("browser");
    renderWebUrlInViewport(parsed.url, tab);
    pushHistoryEntry({ icon: "🌐", title: hostLabel, url: parsed.url });
    updateNavChrome();
  }

  function closeTab(tabId) {
    if (state.tabs.length <= 1) return;
    const idx = state.tabs.findIndex((t) => t.id === tabId);
    if (idx < 0) return;
    const wasActive = state.tabs[idx].id === state.activeTabId;
    state.tabs.splice(idx, 1);
    if (wasActive) {
      const fallback = state.tabs[Math.max(0, idx - 1)];
      activateTab(fallback.id, false);
    } else {
      updateNavChrome();
    }
  }

  function openNewTab() {
    const t = { id: "dial_" + Date.now(), kind: "internal", internalTab: "browser", icon: "🌐", title: "নতুন ট্যাব", url: INTERNAL_PAGES.browser.url };
    state.tabs.push(t);
    activateTab(t.id, true);
    setTimeout(() => { $("browserOmniboxInput")?.focus(); $("browserOmniboxInput")?.select(); }, 40);
  }

  function toggleBookmarkCurrent() {
    const cur = getActiveTab();
    if (!cur) return;
    const targetUrl = cur.kind === "internal" ? `omni://${cur.internalTab}` : cur.url;
    const idx = state.bookmarks.findIndex((b) => b.url === targetUrl || b.url === cur.url);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
      toast("☆ বুকমার্ক থেকে সরানো হয়েছে।");
    } else {
      state.bookmarks.push({ icon: cur.icon || "⭐", title: cur.title.slice(0, 18), url: targetUrl });
      toast(`⭐ "${cur.title}" বুকমার্ক বারে সেভ হয়েছে!`);
    }
    saveStorage();
    renderBookmarks();
    updateNavChrome();
  }

  function applyZoom(delta) {
    state.zoom = Math.max(80, Math.min(130, state.zoom + delta));
    const wrap = document.querySelector(".content-wrap");
    if (wrap) wrap.style.zoom = `${state.zoom}%`;
    updateNavChrome();
  }

  function initWebBrowser() {
    loadStorage();

    // Wrap global window.switchTab so ALL app functions work like real browser tabs!
    if (typeof root.switchTab === "function") {
      origSwitchTab = root.switchTab;
      root.switchTab = function (tabName) {
        if (internalSwitchGuard) { origSwitchTab(tabName); return; }
        openOrFocusInternalTab(tabName, true);
      };
    }

    // Wire Omnibox & Navigation buttons
    if ($("browserOmniboxForm")) {
      $("browserOmniboxForm").addEventListener("submit", (e) => {
        e.preventDefault();
        navigateTo($("browserOmniboxInput")?.value || "");
      });
    }
    if ($("browserDialSearchForm")) {
      $("browserDialSearchForm").addEventListener("submit", (e) => {
        e.preventDefault();
        if ($("browserDialEngine")) {
          state.opts.engine = $("browserDialEngine").value;
          if ($("browserOptEngine")) $("browserOptEngine").value = state.opts.engine;
          saveStorage();
        }
        navigateTo($("browserDialSearchInput")?.value || "");
      });
    }
    if ($("browserNewTabBtn")) $("browserNewTabBtn").addEventListener("click", openNewTab);
    if ($("browserHomeBtn")) $("browserHomeBtn").addEventListener("click", () => openOrFocusInternalTab("explore", true));
    if ($("browserShowDialBtn")) $("browserShowDialBtn").addEventListener("click", () => { showSpeedDial(); });
    if ($("browserBookmarkBtn")) $("browserBookmarkBtn").addEventListener("click", toggleBookmarkCurrent);

    if ($("browserBackBtn")) {
      $("browserBackBtn").addEventListener("click", () => {
        if (!state.backStack.length) return;
        const cur = getActiveTab();
        if (cur) state.forwardStack.push({ url: cur.url, tabId: cur.id });
        const prev = state.backStack.pop();
        navigateTo(prev.url, { fromHistory: true });
      });
    }
    if ($("browserFwdBtn")) {
      $("browserFwdBtn").addEventListener("click", () => {
        if (!state.forwardStack.length) return;
        const cur = getActiveTab();
        if (cur) state.backStack.push({ url: cur.url, tabId: cur.id });
        const nxt = state.forwardStack.pop();
        navigateTo(nxt.url, { fromHistory: true });
      });
    }
    if ($("browserReloadBtn")) {
      $("browserReloadBtn").addEventListener("click", () => {
        const cur = getActiveTab();
        if (!cur) return;
        if (cur.kind === "web") renderWebUrlInViewport(cur.url, cur);
        else {
          if (typeof root.refreshMarketplaceData === "function") root.refreshMarketplaceData();
          if (root.OmniAiShield) root.OmniAiShield.refresh(true);
          if (root.OmniPyBotHub) root.OmniPyBotHub.refresh(true);
        }
        toast("↻ বর্তমান ব্রাউজার ট্যাব রিলোড হয়েছে!");
      });
    }

    // Zoom, Incognito, History, Options & Fullscreen
    if ($("browserZoomInBtn")) $("browserZoomInBtn").addEventListener("click", () => applyZoom(10));
    if ($("browserZoomOutBtn")) $("browserZoomOutBtn").addEventListener("click", () => applyZoom(-10));
    if ($("browserIncognitoBtn")) {
      $("browserIncognitoBtn").addEventListener("click", () => {
        state.incognito = !state.incognito;
        document.body.classList.toggle("browser-incognito", state.incognito);
        $("browserIncognitoBtn").classList.toggle("active", state.incognito);
        if ($("browserIncognitoPill")) $("browserIncognitoPill").classList.toggle("hidden", !state.incognito);
        renderHistory();
        toast(state.incognito ? "🕶️ প্রাইভেট/ইনকগনিটো মোড চালু — হিস্ট্রি সেভ হবে না!" : "প্রাইভেট মোড বন্ধ করা হয়েছে।");
      });
    }
    if ($("browserHistoryBtn")) {
      $("browserHistoryBtn").addEventListener("click", () => {
        openOrFocusInternalTab("browser", true);
        $("browserOptionsPanel")?.scrollIntoView({ behavior: "smooth" });
      });
    }
    if ($("browserOptionsBtn")) {
      $("browserOptionsBtn").addEventListener("click", () => {
        openOrFocusInternalTab("browser", true);
        $("browserOptionsPanel")?.scrollIntoView({ behavior: "smooth" });
      });
    }
    if ($("browserFullscreenBtn")) {
      $("browserFullscreenBtn").addEventListener("click", () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
        else document.exitFullscreen?.().catch(() => {});
      });
    }

    // Browsing Engine Mode buttons & Speed Dial tiles
    document.querySelectorAll(".bmode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.dataset.bmode || "auto";
        state.opts.mode = state.mode;
        if ($("browserOptMode")) $("browserOptMode").value = state.mode;
        saveStorage();
        updateNavChrome();
        const cur = getActiveTab();
        if (cur && cur.kind === "web") renderWebUrlInViewport(cur.url, cur);
        toast(`🌐 ব্রাউজিং ইঞ্জিন পরিবর্তন হয়েছে: ${btn.textContent.trim()}`);
      });
    });

    document.querySelectorAll("[data-browse-url]").forEach((tile) => {
      tile.addEventListener("click", () => navigateTo(tile.dataset.browseUrl));
    });

    // Browsing Options controls
    if ($("browserOptEngine")) {
      $("browserOptEngine").value = state.opts.engine;
      if ($("browserDialEngine")) $("browserDialEngine").value = state.opts.engine;
      $("browserOptEngine").addEventListener("change", (e) => {
        state.opts.engine = e.target.value;
        if ($("browserDialEngine")) $("browserDialEngine").value = e.target.value;
        saveStorage();
        toast("🔍 ডিফল্ট সার্চ ইঞ্জিন আপডেট হয়েছে!");
      });
    }
    if ($("browserOptMode")) {
      $("browserOptMode").value = state.opts.mode;
      $("browserOptMode").addEventListener("change", (e) => {
        state.opts.mode = e.target.value;
        state.mode = e.target.value;
        saveStorage();
        updateNavChrome();
      });
    }
    [["browserOptAiBlock", "aiBlock"], ["browserOptPopup", "popupBlock"], ["browserOptHttps", "httpsOnly"], ["browserOptShowBm", "showBm"]].forEach(([id, key]) => {
      if ($(id)) {
        $(id).checked = Boolean(state.opts[key]);
        $(id).addEventListener("change", (e) => {
          state.opts[key] = e.target.checked;
          saveStorage();
          if (key === "showBm") renderBookmarks();
          toast("⚙️ ব্রাউজিং অপশন সেভ হয়েছে!");
        });
      }
    });

    if ($("browserClearHistoryBtn")) {
      $("browserClearHistoryBtn").addEventListener("click", () => {
        state.history = [];
        try { localStorage.removeItem(LS_HISTORY); } catch {}
        renderHistory();
        toast("🧹 সব ব্রাউজিং হিস্ট্রি মুছে ফেলা হয়েছে!");
      });
    }

    // Browser keyboard shortcuts (Alt+←, Alt+→, Ctrl+L, Alt+T)
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.key === "ArrowLeft") { e.preventDefault(); $("browserBackBtn")?.click(); }
      else if (e.altKey && e.key === "ArrowRight") { e.preventDefault(); $("browserFwdBtn")?.click(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") { e.preventDefault(); $("browserOmniboxInput")?.focus(); $("browserOmniboxInput")?.select(); }
      else if (e.altKey && e.key.toLowerCase() === "t") { e.preventDefault(); openNewTab(); }
    });

    renderBookmarks();
    renderHistory();
    updateNavChrome();

    // Wire Android/Mobile Fixed Bottom Navigation & Sidebar Drawer Backdrop
    const sidebar = $("sidebarNav");
    const backdrop = $("sidebarBackdrop");
    const toggleDrawer = (forceOpen) => {
      if (!sidebar) return;
      const open = typeof forceOpen === "boolean" ? forceOpen : !sidebar.classList.contains("open");
      sidebar.classList.toggle("open", open);
      if (backdrop) backdrop.classList.toggle("hidden", !open);
    };
    document.querySelectorAll("[data-mbn-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleDrawer(false);
        openOrFocusInternalTab(btn.dataset.mbnTab, true);
      });
    });
    if ($("mbnMenuBtn")) $("mbnMenuBtn").addEventListener("click", () => toggleDrawer());
    if ($("mobileMenuBtn")) {
      $("mobileMenuBtn").addEventListener("click", () => {
        setTimeout(() => { if (backdrop && sidebar) backdrop.classList.toggle("hidden", !sidebar.classList.contains("open")); }, 10);
      });
    }
    if (backdrop) backdrop.addEventListener("click", () => toggleDrawer(false));
  }

  root.OmniWebBrowser = { init: initWebBrowser, navigate: navigateTo, newTab: openNewTab };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initWebBrowser);
  else initWebBrowser();
})(window);
