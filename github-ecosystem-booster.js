/**
 * ============================================================================
 * OMNIWORK ARENA — GITHUB 14-PROJECT ECOSYSTEM BOOSTER (github-ecosystem-booster.js)
 * Connects ALL 14 real GitHub repositories of `mdaminulislamasif` directly into
 * OmniWork Arena:
 *  1) Verified 14-Repo Showcase Grid with Category Filters & Live GitHub Refresh
 *  2) 1-Click "Turn Any GitHub Repo into a Verified Fiverr/Upwork Gig"
 *  3) Real Tech-Stack Authority Score (JS, Python, Kotlin, TypeScript, Web Audio, RAG)
 *  4) Ready-to-Copy Cross-Repo README Booster Banner (funnels traffic from all
 *     14 repos straight to https://mdaminulislamasif.github.io)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const GITHUB_USER = "mdaminulislamasif";
  const FLAGSHIP_URL = "https://mdaminulislamasif.github.io";

  // Verified live snapshot of all 14 GitHub repos of mdaminulislamasif (auto-refreshed via GitHub API)
  let ECOSYSTEM_REPOS = [
    {
      name: "mdaminulislamasif.github.io",
      language: "JavaScript",
      category: "WEB_MARKET",
      sizeKb: 30975,
      stars: 0,
      hasPages: true,
      url: "https://github.com/mdaminulislamasif/mdaminulislamasif.github.io",
      liveUrl: "https://mdaminulislamasif.github.io",
      boostRole: "👑 ফ্ল্যাগশিপ মার্কেটপ্লেস, পোর্টফোলিও, বিকাশ (01773860372) ও হারমাস AI হাব",
      gigTitle: "ফাইভার-আপওয়ার্ক স্টাইল ফুল-স্ট্যাক মার্কেটপ্লেস ও পোর্টফোলিও ওয়েবসাইট",
      gigPriceUsd: 120,
      gigCat: "Web Development"
    },
    {
      name: "JARVIS-AI",
      language: "Python",
      category: "AI_JARVIS",
      sizeKb: 7222,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/JARVIS-AI",
      liveUrl: "",
      boostRole: "🤖 Python ডেস্কটপ ভয়েস AI অ্যাসিস্ট্যান্ট — হারমাস AI ও অটোমেশনের ব্যাকবোন!",
      gigTitle: "কাস্টম Python JARVIS AI ভয়েস অ্যাসিস্ট্যান্ট ও ডেস্কটপ অটোমেশন বট",
      gigPriceUsd: 75,
      gigCat: "Python & Bots"
    },
    {
      name: "JarvisAI_Android",
      language: "Kotlin",
      category: "MOBILE_ANDROID",
      sizeKb: 66,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/JarvisAI_Android",
      liveUrl: "",
      boostRole: "📱 নেটিভ Android Kotlin AI অ্যাপ — মোবাইল অ্যাপ ডেভেলপমেন্ট প্রুফ!",
      gigTitle: "নেটিভ Android Kotlin AI অ্যাসিস্ট্যান্ট ও স্মার্ট মোবাইল অ্যাপ তৈরি",
      gigPriceUsd: 95,
      gigCat: "Web Development"
    },
    {
      name: "langflow",
      language: "AI / RAG",
      category: "AI_JARVIS",
      sizeKb: 477370,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/langflow",
      liveUrl: "",
      boostRole: "🧠 মাল্টি-এজেন্ট RAG ও লো-কোড AI ওয়ার্কফ্লো ইঞ্জিন — হারমাস AI-এর পাওয়ার বুস্ট!",
      gigTitle: "মাল্টি-এজেন্ট RAG AI চ্যাটবট ও Langflow অটোমেশন পাইপলাইন সেটআপ",
      gigPriceUsd: 110,
      gigCat: "Python & Bots"
    },
    {
      name: "audio-attenuator",
      language: "HTML / Web Audio",
      category: "WEB_MARKET",
      sizeKb: 2875,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/audio-attenuator",
      liveUrl: "",
      boostRole: "🔊 ওয়েব অডিও সিগন্যাল ও সাউন্ড কন্ট্রোল ইঞ্জিন — গেমিং সাউন্ড FX বুস্ট!",
      gigTitle: "কাস্টম ওয়েব অডিও টুল, সাউন্ড কন্ট্রোলার ও গেমিং স্ট্রিম অডিও অ্যাপ",
      gigPriceUsd: 45,
      gigCat: "Gaming & Esports"
    },
    {
      name: "System32",
      language: "TypeScript",
      category: "WEB_MARKET",
      sizeKb: 744,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/System32",
      liveUrl: "",
      boostRole: "⚡ TypeScript সিস্টেম ও মডার্ন ওয়েব ইঞ্জিনিয়ারিং প্রুফ!",
      gigTitle: "মডার্ন TypeScript / React সিস্টেম ড্যাশবোর্ড ও SaaS ওয়েব অ্যাপ",
      gigPriceUsd: 85,
      gigCat: "Web Development"
    },
    {
      name: "AutoHotkeyDocs",
      language: "Automation",
      category: "AUTOMATION",
      sizeKb: 29668,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/AutoHotkeyDocs",
      liveUrl: "",
      boostRole: "⌨️ Windows ডেস্কটপ ম্যাক্রো ও হটকি অটোমেশন দক্ষতা!",
      gigTitle: "Windows AutoHotkey ম্যাক্রো, গেমিং হটকি ও রিপিটিটিভ টাস্ক অটোমেশন",
      gigPriceUsd: 35,
      gigCat: "Python & Bots"
    },
    {
      name: "omniwork-freelance-platform",
      language: "Web Platform",
      category: "WEB_MARKET",
      sizeKb: 0,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/omniwork-freelance-platform",
      liveUrl: FLAGSHIP_URL,
      boostRole: "🌐 অমনিওয়ার্ক ফ্রিল্যান্স প্ল্যাটফর্ম কম্প্যানিয়ন রিপোজিটরি",
      gigTitle: "কাস্টম ফ্রিল্যান্স মার্কেটপ্লেস ও এসক্রো ওয়েবসাইট সেটআপ",
      gigPriceUsd: 140,
      gigCat: "Web Development"
    },
    {
      name: "mdaminulislamasif",
      language: "Python",
      category: "AUTOMATION",
      sizeKb: 407,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/mdaminulislamasif",
      liveUrl: "",
      boostRole: "🐙 গিটহাব প্রোফাইল হাব — সব ভিজিটরকে অমনিওয়ার্ক সাইটে পাঠানোর ট্রাফিক গেটওয়ে!",
      gigTitle: "প্রফেশনাল GitHub প্রোফাইল README ও পোর্টফোলিও ব্র্যান্ডিং",
      gigPriceUsd: 25,
      gigCat: "Portfolio & UI/UX"
    },
    {
      name: "temp-files-guide",
      language: "Python",
      category: "AUTOMATION",
      sizeKb: 7,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/temp-files-guide",
      liveUrl: "",
      boostRole: "🧹 Python সিস্টেম ক্লিনআপ ও টেম্প ফাইল অপ্টিমাইজেশন গাইড",
      gigTitle: "Python সিস্টেম ক্লিনআপ ও পিসি স্পিড বুস্টার ইউটিলিটি স্ক্রিপ্ট",
      gigPriceUsd: 25,
      gigCat: "Python & Bots"
    },
    {
      name: ".GK",
      language: "HTML",
      category: "WEB_MARKET",
      sizeKb: 9,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/.GK",
      liveUrl: "",
      boostRole: "🎨 ফাস্ট লাইটওয়েট HTML ওয়েব মিনি-প্রজেক্ট",
      gigTitle: "হাই-স্পিড রেস্পন্সিভ HTML5 ল্যান্ডিং পেজ ও পোর্টফোলিও ডিজাইন",
      gigPriceUsd: 30,
      gigCat: "Portfolio & UI/UX"
    },
    {
      name: "jarvis-loncher",
      language: "Launcher",
      category: "AI_JARVIS",
      sizeKb: 0,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/jarvis-loncher",
      liveUrl: "",
      boostRole: "🚀 JARVIS AI কুইক লঞ্চার প্রজেক্ট",
      gigTitle: "কাস্টম গেমিং ও AI অ্যাপ ডেস্কটপ লঞ্চার UI তৈরি",
      gigPriceUsd: 40,
      gigCat: "Gaming & Esports"
    },
    {
      name: "JATAMATA-J2K",
      language: "Web / Bio",
      category: "WEB_MARKET",
      sizeKb: 0,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/JATAMATA-J2K",
      liveUrl: "",
      boostRole: "✨ ক্রিয়েটিভ পার্সোনাল বায়ো ও লিংক-ট্রি প্রজেক্ট",
      gigTitle: "স্টাইলিশ বায়ো-লিংক ও সোশ্যাল প্রোফাইল কার্ড ওয়েবসাইট",
      gigPriceUsd: 20,
      gigCat: "Portfolio & UI/UX"
    },
    {
      name: "pythonProject1",
      language: "Python",
      category: "AUTOMATION",
      sizeKb: 0,
      stars: 0,
      hasPages: false,
      url: "https://github.com/mdaminulislamasif/pythonProject1",
      liveUrl: "",
      boostRole: "🐍 Python এক্সপেরিমেন্টাল স্ক্রিপ্টিং ও বট স্যান্ডবক্স",
      gigTitle: "কাস্টম Python অটোমেশন স্ক্রিপ্ট ও ডাটা প্রসেসিং টুল",
      gigPriceUsd: 30,
      gigCat: "Python & Bots"
    }
  ];

  let activeFilter = "ALL";

  const CROSS_REPO_BANNER_MD =
`---
### 🚀 Powered by [OmniWork Arena — Live Portfolio & Freelance Marketplace](https://mdaminulislamasif.github.io)
> 🪽 **Hermes Multi-AI Studio** • 💗 **bKash Payments (01773860372)** • 🛡️ **Double-Entry Escrow** • 💻 **Python, Kotlin, TypeScript & Web Audio**
> 👉 **Hire me or try live demos:** [https://mdaminulislamasif.github.io](https://mdaminulislamasif.github.io)
---`;

  function formatKb(kb) {
    if (!kb) return "লাইট";
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  }

  function renderEcosystemBoost() {
    const grids = [
      { box: $("ghBoostPortfolioGrid"), limit: 14 },
      { box: $("ghBoostHomeStrip"), limit: 6 }
    ];

    const filtered = activeFilter === "ALL"
      ? ECOSYSTEM_REPOS
      : ECOSYSTEM_REPOS.filter((r) => r.category === activeFilter);

    const totalMb = (ECOSYSTEM_REPOS.reduce((s, r) => s + Number(r.sizeKb || 0), 0) / 1024).toFixed(1);
    const langs = [...new Set(ECOSYSTEM_REPOS.map((r) => r.language))].filter(Boolean);

    if ($("ghEcoRepoCount")) $("ghEcoRepoCount").textContent = `${ECOSYSTEM_REPOS.length}টি রিপো`;
    if ($("ghEcoTotalSize")) $("ghEcoTotalSize").textContent = `${totalMb} MB কোড`;
    if ($("ghEcoTechStack")) $("ghEcoTechStack").textContent = `${langs.length} টেক স্ট্যাক`;

    for (const { box, limit } of grids) {
      if (!box) continue;
      const slice = (box.id === "ghBoostHomeStrip" ? ECOSYSTEM_REPOS : filtered).slice(0, limit);
      box.innerHTML = slice
        .map((r) => {
          const catBadge =
            r.category === "AI_JARVIS" ? "pill-green" :
            r.category === "MOBILE_ANDROID" ? "pill-blue" :
            r.category === "AUTOMATION" ? "pill-warn" : "pill";
          return `
            <div class="panel ds-card" style="padding:14px;gap:8px;${r.hasPages ? "border-color:var(--brand);" : ""}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                  <strong style="font-size:14px;word-break:break-word;">🐙 ${esc(r.name)}</strong>
                  <span class="pill ${catBadge}">${esc(r.language)}</span>
                </div>
                <div class="small muted" style="margin:6px 0;line-height:1.45;">${esc(r.boostRole)}</div>
                <div class="row-actions" style="gap:5px;margin-bottom:6px;">
                  <span class="pill">${formatKb(r.sizeKb)}</span>
                  ${r.hasPages ? `<span class="pill pill-green">🌐 LIVE Pages</span>` : ""}
                  <span class="pill pill-blue">গিগ ভ্যালু: $${r.gigPriceUsd}</span>
                </div>
              </div>
              <div class="row-actions" style="justify-content:space-between;gap:6px;">
                <a class="btn btn-outline btn-sm" href="${esc(r.url)}" target="_blank" rel="noopener">GitHub ↗</a>
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniGithubBooster.createGigFromRepo('${esc(r.name)}')">✨ গিগ বুস্ট</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  async function syncLiveFromGitHub() {
    try {
      const cacheKey = "omniwork_gh_eco_cache_v1";
      const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (cached && Date.now() - Number(cached.ts || 0) < 30 * 60 * 1000 && Array.isArray(cached.repos) && cached.repos.length) {
        ECOSYSTEM_REPOS = cached.repos;
        renderEcosystemBoost();
        return;
      }
      const res = await fetch(`/api/v1/github/summary?user=${encodeURIComponent(GITHUB_USER)}`);
      if (!res.ok) return;
      const d = await res.json();
      const liveRepos = Array.isArray(d.repos) ? d.repos : [];
      if (!Array.isArray(liveRepos) || !liveRepos.length) return;

      const byName = new Map(ECOSYSTEM_REPOS.map((r) => [r.name.toLowerCase(), r]));
      const merged = liveRepos.map((lr) => {
        const prev = byName.get(String(lr.name || "").toLowerCase());
        const lang = lr.language || prev?.language || "Web / Code";
        const cat = prev?.category || (
          /jarvis|ai|langflow/i.test(lr.name) ? "AI_JARVIS" :
          /android|kotlin/i.test(lr.name + " " + lang) ? "MOBILE_ANDROID" :
          /python|hotkey|temp/i.test(lr.name + " " + lang) ? "AUTOMATION" : "WEB_MARKET"
        );
        return {
          name: lr.name,
          language: lang,
          category: cat,
          sizeKb: lr.size || prev?.sizeKb || 0,
          stars: lr.stargazers_count || 0,
          hasPages: Boolean(lr.has_pages),
          url: lr.html_url,
          liveUrl: lr.homepage || prev?.liveUrl || "",
          boostRole: prev?.boostRole || lr.description || `🐙 গিটহাব প্রজেক্ট (${lang}) — পোর্টফোলিও অথরিটি বুস্টার`,
          gigTitle: prev?.gigTitle || `${lr.name} স্টাইল কাস্টম ${lang} প্রজেক্ট ডেভেলপমেন্ট`,
          gigPriceUsd: prev?.gigPriceUsd || 55,
          gigCat: prev?.gigCat || "Web Development"
        };
      });
      ECOSYSTEM_REPOS = merged;
      try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), repos: merged })); } catch {}
      renderEcosystemBoost();
    } catch {}
  }

  async function createGigFromRepo(repoName) {
    const repo = ECOSYSTEM_REPOS.find((r) => r.name === repoName);
    if (!repo) return;
    try {
      const res = await fetch("/api/v1/gigs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: repo.gigTitle,
          category: repo.gigCat,
          description: `আমার ভেরিফায়েড গিটহাব প্রজেক্ট (${repo.name} — ${repo.language}) ভিত্তিক প্রোডাকশন-রেডি সার্ভিস। গিটহাব প্রুফ: ${repo.url}`,
          priceUsd: repo.gigPriceUsd,
          deliveryDays: 3,
          tags: `${repo.language}, GitHub Verified, ${repo.name}, OmniWork`
        })
      });
      const d = await res.json();
      if (!res.ok) {
        toast(`⚠️ ${d.error || "গিগ বানাতে আগে লগইন করুন!"}`);
        $("openAuthBtn")?.click();
        return;
      }
      if (root.OmniActivity) {
        root.OmniActivity.log("HOSTING", `🚀 GitHub রিপো (${repo.name}) থেকে নতুন গিগ বুস্ট!`, `সার্ভিস: ${repo.gigTitle} ($${repo.gigPriceUsd})`);
      }
      if (typeof root.refreshMarketplaceData === "function") await root.refreshMarketplaceData();
      toast(`🚀 গিটহাব প্রজেক্ট "${repo.name}" দিয়ে মার্কেটপ্লেসে নতুন গিগ পাবলিশ হয়েছে!`);
      if (typeof root.switchTab === "function") root.switchTab("explore");
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function boostAllFlagshipGigs() {
    const flagships = ["JARVIS-AI", "JarvisAI_Android", "audio-attenuator", "System32"];
    let created = 0;
    for (const name of flagships) {
      const repo = ECOSYSTEM_REPOS.find((r) => r.name === name);
      if (!repo) continue;
      try {
        const res = await fetch("/api/v1/gigs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: repo.gigTitle,
            category: repo.gigCat,
            description: `ভেরিফায়েড GitHub প্রজেক্ট ${repo.name} (${repo.language}) ভিত্তিক প্রফেশনাল সার্ভিস। রেফারেন্স: ${repo.url}`,
            priceUsd: repo.gigPriceUsd,
            deliveryDays: 3,
            tags: `${repo.language}, GitHub Proof, ${repo.name}`
          })
        });
        if (res.ok) created++;
        else if (res.status === 401) {
          toast("⚠️ গিগ বুস্ট করতে আগে লগইন করুন (১-ক্লিক অ্যাডমিন/সেলার লগইন)!");
          $("openAuthBtn")?.click();
          return;
        }
      } catch {}
    }
    if (created > 0) {
      if (typeof root.refreshMarketplaceData === "function") await root.refreshMarketplaceData();
      if (root.OmniActivity) root.OmniActivity.log("HOSTING", `🔥 ৪টি GitHub ফ্ল্যাগশিপ প্রজেক্ট দিয়ে গিগ শপ বুস্ট!`, "JARVIS-AI, JarvisAI_Android, audio-attenuator ও System32 যুক্ত হয়েছে।");
      toast(`🔥 দারুণ! তোমার ৪টি ফ্ল্যাগশিপ GitHub প্রজেক্ট দিয়ে গিগ শপ বুস্ট করা হয়েছে!`);
    }
  }

  function copyCrossRepoBanner() {
    navigator.clipboard?.writeText(CROSS_REPO_BANNER_MD).catch(() => {});
    toast("📋 সব ১৪টি গিটহাব রিপোর README-তে বসানোর ট্রাফিক-বুস্টার ব্যানার কপি হয়েছে!");
  }

  function setFilter(cat, btn) {
    activeFilter = cat;
    document.querySelectorAll("[data-gheco-filter]").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("btn-brand", on);
      b.classList.toggle("btn-outline", !on);
    });
    renderEcosystemBoost();
  }

  function init() {
    let synced = false;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 900));
    idle(() => renderEcosystemBoost());
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && (e.detail.tab === "github-booster" || e.detail.tab === "all-hubs") && !synced) {
        synced = true;
        syncLiveFromGitHub();
      }
    });
  }

  root.OmniGithubBooster = {
    init,
    refresh: syncLiveFromGitHub,
    getRepos: () => ECOSYSTEM_REPOS.slice(),
    setFilter,
    createGigFromRepo,
    boostAllFlagshipGigs,
    copyCrossRepoBanner
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
