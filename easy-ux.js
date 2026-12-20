/**
 * ============================================================================
 * OMNIWORK ARENA — ১০০% বাংলা গেমিং HUD ও প্রো-টুলস কন্ট্রোলার (public/easy-ux.js)
 * সর্বদা বাংলা ভাষা, লাইভ প্লেয়ার র‍্যাংক/XP HUD ও ১-ক্লিক প্রো টুলস সুইচ।
 * ============================================================================
 */
(function (root) {
  "use strict";

  let proToolsVisible = localStorage.getItem("omniwork_pro_tools") === "true";

  function updateGamerHud(stats) {
    const u = (stats && stats.user) || null;
    const ordersCount = (stats && stats.ordersCount) || 0;
    const walletUsd = (stats && stats.walletUsd) || 0;
    const fx = (stats && stats.fxRate) || 120;
    const learnDone = JSON.parse(localStorage.getItem("omniwork_learn_done") || "[]").length;

    const xp = 350 + (ordersCount * 250) + (learnDone * 120) + (u && u.kycStatus === "VERIFIED" ? 300 : 0);
    const level = Math.floor(xp / 250) + 1;
    const pctInLevel = Math.round(((xp % 250) / 250) * 100);
    const rankMap = {
      PRO: "💎 মিথিক প্রো",
      TOP_RATED: "🏆 ডায়মন্ড",
      LEVEL_2: "🥇 গোল্ড II",
      LEVEL_1: "🥈 সিলভার I",
      NEW: "🥉 ব্রোঞ্জ রুকি",
      NONE: "🎮 প্লেয়ার"
    };
    const rank = rankMap[(u && u.sellerLevel) || "NONE"] || "🎮 প্লেয়ার";
    const energy = u ? Number(u.connects || 0) : 25;

    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl("hudPlayerName", u ? `🎮 @${u.username}` : "🎮 গেস্ট প্লেয়ার");
    setEl("hudRankBadge", rank);
    setEl("hudLevelText", `লেভেল ${level} • ${xp} XP`);
    setEl("hudEnergyVal", `${energy} ⚡`);
    setEl("hudLootVal", `৳${Math.round(walletUsd * fx).toLocaleString()}`);
    const bar = document.getElementById("hudXpFill");
    if (bar) bar.style.width = `${pctInLevel}%`;
  }

  function applyProToolsState() {
    document.documentElement.lang = "bn";
    document.body.classList.toggle("easy-mode", !proToolsVisible);
    const btn = document.getElementById("sideProToggleBtn");
    if (btn) btn.textContent = proToolsVisible ? "🎮 সাধারণ গেমিং ভিউ" : "⚡ প্রো টুলস দেখাও";
    updateGamerHud(root.__omniHudStats);
  }

  function initEasyUX() {
    const sideProBtn = document.getElementById("sideProToggleBtn");
    if (sideProBtn) {
      sideProBtn.addEventListener("click", () => {
        proToolsVisible = !proToolsVisible;
        localStorage.setItem("omniwork_pro_tools", String(proToolsVisible));
        applyProToolsState();
        if (typeof root.showToast === "function") {
          root.showToast(proToolsVisible ? "⚡ অ্যাডভান্সড প্রো টুলস আনলক হয়েছে!" : "🎮 ক্লিন গেমিং ভিউ চালু হয়েছে!");
        }
      });
    }

    const helpBtn = document.getElementById("openEasyHelpBtn");
    if (helpBtn) {
      helpBtn.addEventListener("click", () => {
        const m = document.getElementById("easyHelpModal");
        if (m) m.classList.remove("hidden");
      });
    }

    applyProToolsState();
  }

  root.OmniEasyUX = {
    init: initEasyUX,
    apply: applyProToolsState,
    updateGamerHud,
    getLang: () => "bn",
    t: (k) => (k === "hsVerified" ? "অ্যান্টি-চিট ভেরিফায়েড ✓" : k)
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEasyUX);
  } else {
    initEasyUX();
  }
})(window);
