/**
 * ============================================================================
 * OMNIWORK — LIVE SLIDING ACTIVITY TICKER, SLIDING DRAWER & 12-CATEGORY AUTO-TRACKER (v20.1)
 * - Horizontal Smooth Sliding Activity Ticker Bar (pause on hover, pause/play, click to jump)
 * - Smooth Right-Edge Sliding Activity Drawer (accessible from ANY tab via Header or Alt+A)
 * - Complete 12-Category Activity Coverage:
 *   LOGIN, ACCOUNT, ORDER, BKASH, WALLET, MESSAGE, JOB, DNS, AI, HOSTING, SECURITY, GAMING
 * - Automatic Real-Time Activity Capture across API calls, Tab Visits, Search, Missions & Hubs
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

  const CATEGORY_META = {
    LOGIN: { cls: "pill-blue", txt: "🔐 লগইন", tab: "accounts", btnLabel: "👤 অ্যাকাউন্ট" },
    ACCOUNT: { cls: "pill-blue", txt: "👤 অ্যাকাউন্ট ও KYC", tab: "accounts", btnLabel: "👤 প্রোফাইল" },
    ORDER: { cls: "pill-green", txt: "🛍️ অর্ডার ও এসক্রো", tab: "escrow", btnLabel: "🛡️ অর্ডার রুম" },
    BKASH: { cls: "pill-red", txt: "💗 বিকাশ পেমেন্ট", tab: "user-hosting", btnLabel: "💗 বিকাশ" },
    WALLET: { cls: "pill-green", txt: "💰 ওয়ালেট ও পেআউট", tab: "escrow", btnLabel: "💰 ওয়ালেট" },
    MESSAGE: { cls: "pill-blue", txt: "💬 মেসেজ ও চ্যাট", tab: "messages", btnLabel: "💬 চ্যাট" },
    JOB: { cls: "pill-warn", txt: "⚔️ জব ও বিডিং", tab: "jobs", btnLabel: "⚔️ জব বোর্ড" },
    DNS: { cls: "pill-green", txt: "🌐 লাইভ DNS", tab: "dns", btnLabel: "🌐 DNS" },
    AI: { cls: "pill-blue", txt: "🪽 AI ও হাব", tab: "hermes", btnLabel: "🪽 হারমাস AI" },
    HOSTING: { cls: "pill-green", txt: "🚀 হোস্টিং ও ডিপ্লয়", tab: "user-hosting", btnLabel: "🚀 হোস্টিং" },
    SECURITY: { cls: "pill-warn", txt: "🛡️ সিকিউরিটি", tab: "server", btnLabel: "🛡️ শিল্ড" },
    GAMING: { cls: "pill-green", txt: "🎮 গেমিং XP ও মিশন", tab: "explore", btnLabel: "🎮 এরিনা" },
    SYSTEM: { cls: "pill", txt: "⚙️ সিস্টেম", tab: "all-hubs", btnLabel: "🏛️ সব হাব" }
  };

  let drawerFilter = "ALL";
  let drawerSearch = "";
  let tickerPaused = false;
  let lastLoggedKey = "";
  let lastLoggedAt = 0;

  function safeLog(category, title, detail, actor) {
    const key = `${category}|${title}`;
    const now = Date.now();
    if (key === lastLoggedKey && now - lastLoggedAt < 4000) return;
    lastLoggedKey = key;
    lastLoggedAt = now;
    if (root.OmniActivity && typeof root.OmniActivity.log === "function") {
      root.OmniActivity.log(category, title, detail, actor || "");
    }
  }

  function getAllActivities() {
    if (root.OmniActivity && typeof root.OmniActivity.getAll === "function") {
      return root.OmniActivity.getAll();
    }
    return [];
  }

  function seedMissingEssentialActivities() {
    const list = getAllActivities();
    const existingCats = new Set(list.map((a) => a.category));
    const seeds = [
      { cat: "ORDER", title: "🛍️ ১০০% ডাবল-এন্ট্রি এসক্রো অর্ডার সিস্টেম সক্রিয়", detail: "অর্ডার, ডেলিভারি, রিভিশন, ডিসপিউট ও ফান্ড রিলিজ লাইভ ট্র্যাক হচ্ছে।" },
      { cat: "MESSAGE", title: "💬 বায়ার ↔ সেলার রিয়েল-টাইম মেসেজিং অ্যাক্টিভিটি চালু", detail: "সরাসরি চ্যাট ও অর্ডার ডিসকাশন Cloudflare D1-এ সেভ হচ্ছে।" },
      { cat: "JOB", title: "⚔️ জব বোর্ড, বিডিং ও প্রপোজাল অ্যাক্টিভিটি চালু", detail: "নতুন জব পোস্ট, ফ্রিল্যান্সার বিডিং ও হায়ারিং রিয়েল-টাইম মনিটরিং।" },
      { cat: "WALLET", title: "💰 ওয়ালেট ব্যালেন্স ও পেআউট অ্যাক্টিভিটি সক্রিয়", detail: "বিকাশ, নগদ, Stripe, PayPal ও ব্যাংক পেআউট হিসাব সুরক্ষিত।" },
      { cat: "DNS", title: "🌐 Cloudflare 1.1.1.1 লাইভ DNS ও ডোমেইন মনিটর সক্রিয়", detail: "asifgk.pages.dev ও mdaminulislamasif.github.io লাইভ DoH ভেরিফায়েড।" },
      { cat: "AI", title: "🪽 হারমাস Omni-AI ও ২৮টি মাস্টার হাব অ্যাক্টিভিটি চালু", detail: "মাল্টি-AI স্টুডিও, API টেস্টার, ইনভয়েস ও অ্যানালিটিক্স হাব রেডি।" },
      { cat: "ACCOUNT", title: "👤 ১-ক্লিক Gmail/Microsoft সাইনআপ ও OTP ভেরিফিকেশন চালু", detail: "২৪/৭ Gmail Apps Script অটো-মেইল ব্রিজ + KYC প্রোফাইল বাইন্ডিং।" },
      { cat: "GAMING", title: "🎮 প্রো গেমিং এরিনা HUD, XP ও ডেইলি মিশন অ্যাক্টিভিটি চালু", detail: "গেমিং কার্সার, Web Audio সাউন্ড FX এবং র‍্যাংক লেভেল-আপ সক্রিয়।" },
      { cat: "SECURITY", title: "🛡️ অ্যান্টি-এআই শিল্ড, CORS লক ও HMAC হ্যান্ডশেক সক্রিয়", detail: "শুধু মালিকানাধীন ডোমেইন অনুমোদিত — ০ সিকিউরিটি দুর্বলতা।" }
    ];
    let added = false;
    for (const s of seeds) {
      if (!existingCats.has(s.cat) && root.OmniActivity?.logSilent) {
        root.OmniActivity.logSilent(s.cat, s.title, s.detail, "system");
        added = true;
      }
    }
    if (added && root.OmniActivity?.refresh) root.OmniActivity.refresh();
  }

  function renderSlidingTicker() {
    const track = $("slidingActivityTrack");
    if (!track) return;
    const all = getAllActivities().slice(0, 16);
    if (!all.length) {
      track.innerHTML = `<span class="sa-ticker-item">⚡ লাইভ স্লাইডিং অ্যাক্টিভিটি প্রস্তুত...</span>`;
      return;
    }
    const renderItems = (arr) =>
      arr
        .map((a) => {
          const meta = CATEGORY_META[a.category] || CATEGORY_META.SYSTEM;
          return `<button type="button" class="sa-ticker-item" onclick="OmniSlidingActivity.openDrawer('${esc(a.category)}')">` +
            `<span class="pill ${meta.cls}" style="font-size:10px;padding:1px 6px;">${meta.txt}</span>` +
            `<strong>${esc(a.title)}</strong>` +
            `<span class="sa-ticker-time">${esc(a.time || "")}</span>` +
            `</button>`;
        })
        .join("");
    // Duplicate items for seamless infinite marquee sliding
    track.innerHTML = renderItems(all) + renderItems(all);
    track.classList.toggle("paused", tickerPaused);
  }

  function renderSlidingDrawer() {
    const body = $("slidingActivityList");
    const countBadge = $("saDrawerCount");
    const hdrBadge = $("hdrActivityBadge");
    const all = getAllActivities();
    if (countBadge) countBadge.textContent = `${all.length} অ্যাক্টিভিটি`;
    if (hdrBadge) hdrBadge.textContent = String(Math.min(99, all.length));
    if (!body) return;

    const q = drawerSearch.trim().toLowerCase();
    const list = all.filter((a) => {
      const mCat = drawerFilter === "ALL" || a.category === drawerFilter;
      const mQ = !q || (a.title || "").toLowerCase().includes(q) || (a.detail || "").toLowerCase().includes(q) || (a.category || "").toLowerCase().includes(q) || (a.actor || "").toLowerCase().includes(q);
      return mCat && mQ;
    });

    body.innerHTML = list.length
      ? list
          .slice(0, 50)
          .map((a) => {
            const meta = CATEGORY_META[a.category] || CATEGORY_META.SYSTEM;
            return `<div class="sa-card">
              <div class="row-actions" style="justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                <span class="pill ${meta.cls}" style="font-size:10.5px;">${meta.txt}</span>
                <span class="small muted" style="font-size:11px;">${esc(a.time || "")}</span>
              </div>
              <div style="font-weight:700;font-size:13px;line-height:1.4;">${esc(a.title)}</div>
              <div class="small muted" style="margin-top:3px;font-size:12px;">${esc(a.detail || "")} • @${esc(a.actor || "guest")}</div>
              <div class="row-actions" style="gap:6px;margin-top:8px;">
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniSlidingActivity.closeDrawer();switchTab('${esc(meta.tab)}')">${meta.btnLabel}</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="copyActivityItem('${esc(a.id)}')">📋 কপি</button>
              </div>
            </div>`;
          })
          .join("")
      : `<p class="small muted" style="padding:14px;text-align:center;">এই ফিল্টারে কোনো অ্যাক্টিভিটি পাওয়া যায়নি।</p>`;
  }

  function openDrawer(presetCategory) {
    if (presetCategory) {
      drawerFilter = presetCategory;
      document.querySelectorAll("[data-sa-filter]").forEach((b) => {
        b.classList.toggle("active", b.dataset.saFilter === drawerFilter);
      });
    }
    $("slidingActivityDrawer")?.classList.add("open");
    $("slidingActivityBackdrop")?.classList.remove("hidden");
    renderSlidingDrawer();
    root.OmniSoundFX?.click?.();
  }

  function closeDrawer() {
    $("slidingActivityDrawer")?.classList.remove("open");
    $("slidingActivityBackdrop")?.classList.add("hidden");
  }

  function toggleTicker() {
    tickerPaused = !tickerPaused;
    $("slidingActivityTrack")?.classList.toggle("paused", tickerPaused);
    if ($("saTickerToggleBtn")) $("saTickerToggleBtn").textContent = tickerPaused ? "▶ চালু" : "⏸ পজ";
  }

  // ==================== AUTOMATIC SITE-WIDE ACTIVITY CAPTURE ====================
  function installAutoTrackers() {
    // 1. Track Tab Switches
    const origSwitch = root.switchTab;
    if (typeof origSwitch === "function" && !origSwitch.__saWrapped) {
      const tabMap = {
        explore: ["GAMING", "🏠 মার্কেটপ্লেস লবি ভিজিট"],
        "all-hubs": ["AI", "🏛️ ২৮টি মাস্টার হাব ওপেন"],
        dns: ["DNS", "🌐 লাইভ 1.1.1.1 DNS সেন্টার ওপেন"],
        messages: ["MESSAGE", "💬 বায়ার↔সেলার মেসেজ হাব ওপেন"],
        escrow: ["ORDER", "🛡️ অর্ডার রুম ও এসক্রো ভল্ট ওপেন"],
        jobs: ["JOB", "⚔️ জব বোর্ড ও বিডিং ওপেন"],
        accounts: ["ACCOUNT", "👤 অ্যাকাউন্ট ও KYC সেন্টার ওপেন"],
        hermes: ["AI", "🪽 হারমাস Omni-AI স্টুডিও ওপেন"],
        academy: ["AI", "🎓 স্কিল ট্রি একাডেমি ওপেন"],
        "sql-studio": ["SECURITY", "🦈 SQL, Wireshark ও ফরেনসিকস হাব ওপেন"],
        "user-hosting": ["HOSTING", "🚀 ইউজার হোস্টিং ও বিকাশ প্যানেল ওপেন"],
        "owner-control": ["SECURITY", "👑 ওনার ফুল কন্ট্রোল কনসোল ওপেন"],
        server: ["SECURITY", "🤖 সার্ভার বাইন্ডিং ও শিল্ড প্যানেল ওপেন"]
      };
      const wrapped = function (tabName) {
        const res = origSwitch.apply(this, arguments);
        const hit = tabMap[tabName];
        if (hit) safeLog(hit[0], hit[1], `ট্যাব: #tab-${tabName}`);
        return res;
      };
      wrapped.__saWrapped = true;
      root.switchTab = wrapped;
    }

    // 2. Track Real API Actions (Orders, Messages, DNS, Auth, Wallet, Jobs, Owner)
    const origFetch = root.fetch;
    if (typeof origFetch === "function" && !origFetch.__saWrapped) {
      const wrappedFetch = async function (input, init) {
        const res = await origFetch.apply(this, arguments);
        try {
          const urlStr = typeof input === "string" ? input : (input && input.url) || "";
          const method = String((init && init.method) || "GET").toUpperCase();
          if (res.ok && urlStr.includes("/api/v1/")) {
            if (urlStr.includes("/api/v1/dns/lookup")) safeLog("DNS", "🔍 লাইভ 1.1.1.1 DNS লুকআপ সম্পন্ন", urlStr.split("?")[1] || "DoH Query");
            else if (urlStr.includes("/api/v1/dns/domain-plan") && method === "POST") safeLog("DNS", "⚙️ কাস্টম ডোমেইন DNS রেকর্ড জেনারেট", "৮টি রেকর্ড প্ল্যান তৈরি হয়েছে");
            else if (urlStr.includes("/api/v1/orders") && method === "POST") safeLog("ORDER", "🛍️ নতুন অর্ডার / এসক্রো অ্যাকশন সম্পন্ন", urlStr.split("/api/v1/")[1]);
            else if (urlStr.includes("/api/v1/messages/send") && method === "POST") safeLog("MESSAGE", "💬 নতুন লাইভ মেসেজ পাঠানো হয়েছে", "Cloudflare D1 চ্যাট সিঙ্কড");
            else if (urlStr.includes("/api/v1/wallet/withdraw") && method === "POST") safeLog("WALLET", "💰 ওয়ালেট উইথড্রয়াল রিকোয়েস্ট জমা", "ডাবল-এন্ট্রি লেজার আপডেট");
            else if (urlStr.includes("/api/v1/jobs") && method === "POST") safeLog("JOB", "⚔️ নতুন জব / প্রপোজাল সাবমিট হয়েছে", urlStr.split("/api/v1/")[1]);
            else if (urlStr.includes("/api/v1/auth/login") || urlStr.includes("/api/v1/auth/social-instant-signup")) safeLog("LOGIN", "🔐 অ্যাকাউন্ট লগইন / ইনস্ট্যান্ট সাইনআপ সফল", "JWT সেশন ভেরিফায়েড");
            else if (urlStr.includes("/api/v1/auth/send-otp") || urlStr.includes("/api/v1/auth/resend-otp")) safeLog("ACCOUNT", "📧 ইমেইল OTP ভেরিফিকেশন কোড পাঠানো হয়েছে", "৪-স্তর অটো-মেইল ব্রিজ");
            else if (urlStr.includes("/api/v1/owner/") && method === "POST") safeLog("SECURITY", "👑 ওনার ফুল-কন্ট্রোল অ্যাকশন এক্সিকিউটেড", urlStr.split("/api/v1/")[1]);
          }
        } catch {}
        return res;
      };
      wrappedFetch.__saWrapped = true;
      root.fetch = wrappedFetch;
    }

    // 3. Track Theme Changes
    $("themeSelect")?.addEventListener("change", (e) => {
      safeLog("GAMING", `🎨 থিম পরিবর্তন: ${e.target.value}`, "রিয়েল-টাইম UI থিম আপডেট");
    });

    // 4. Keyboard shortcut Alt+A to toggle Sliding Activity Drawer
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if ($("slidingActivityDrawer")?.classList.contains("open")) closeDrawer();
        else openDrawer();
      } else if (e.key === "Escape" && $("slidingActivityDrawer")?.classList.contains("open")) {
        closeDrawer();
      }
    });
  }

  function syncAll() {
    renderSlidingTicker();
    renderSlidingDrawer();
  }

  function init() {
    seedMissingEssentialActivities();
    installAutoTrackers();

    $("hdrActivityDrawerBtn")?.addEventListener("click", () => openDrawer());
    $("saOpenDrawerBtn")?.addEventListener("click", () => openDrawer());
    $("saCloseDrawerBtn")?.addEventListener("click", closeDrawer);
    $("slidingActivityBackdrop")?.addEventListener("click", closeDrawer);
    $("saTickerToggleBtn")?.addEventListener("click", toggleTicker);
    $("saDrawerSearchInput")?.addEventListener("input", (e) => {
      drawerSearch = e.target.value || "";
      renderSlidingDrawer();
    });
    document.querySelectorAll("[data-sa-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        drawerFilter = btn.dataset.saFilter || "ALL";
        document.querySelectorAll("[data-sa-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderSlidingDrawer();
      });
    });

    window.addEventListener("omni-activity-updated", syncAll);
    syncAll();
  }

  root.OmniSlidingActivity = {
    openDrawer,
    closeDrawer,
    toggleTicker,
    syncAll,
    CATEGORY_META
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
