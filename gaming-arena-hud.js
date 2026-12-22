/**
 * ============================================================================
 * OMNIWORK — PRO GAMING ARENA HUD, XP QUESTS & WORKSTATION CONTROLLER (v20.0)
 * - Live Rank Tier + XP Progress + Edge Ping Telemetry
 * - 3 Interactive Daily Work Missions (Earn XP while working cleanly!)
 * - 1-Click Gaming Cursor, Audio FX, Theme Cycler & Distraction-Free Work Focus Mode
 * ============================================================================
 */
(function (root) {
  "use strict";

  const XP_KEY = "omniwork_gamer_xp_v20";
  const THEMES_CYCLE = [
    { id: "ultra-pro-2026", label: "✨ আল্ট্রা-প্রো 2026 (সুপার অ্যাডভান্সড)" },
    { id: "pro-gaming-arena", label: "🎮 প্রো গেমিং এরিনা" },
    { id: "rog-crimson", label: "🔴 আরওজি রেড" },
    { id: "cyber-violet", label: "🟣 সাইবার ভায়োলেট" },
    { id: "esports-arena", label: "🟢 ইস্পোর্টস এরিনা" },
    { id: "stealth-gold", label: "🟡 স্টেলথ গোল্ড" },
    { id: "classic-modern", label: "☀️ মডার্ন ক্লাসিক (হালকা)" }
  ];

  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  function loadXp() {
    try {
      const p = JSON.parse(localStorage.getItem(XP_KEY) || "null");
      if (p && typeof p.xp === "number") return p;
    } catch {}
    return { xp: 450, completed: {} };
  }

  function saveXp(data) {
    try { localStorage.setItem(XP_KEY, JSON.stringify(data)); } catch {}
  }

  function getRank(xp) {
    if (xp >= 2000) return { title: "👑 গ্র্যান্ডমাস্টার প্রো", level: Math.floor(xp / 250) + 1, next: 3000 };
    if (xp >= 1200) return { title: "💎 ডায়মন্ড এলিট", level: Math.floor(xp / 200) + 1, next: 2000 };
    if (xp >= 700) return { title: "🥇 গোল্ড ফ্রিল্যান্সার", level: Math.floor(xp / 180) + 1, next: 1200 };
    if (xp >= 350) return { title: "🥈 সিলভার অ্যারেনা", level: Math.floor(xp / 150) + 1, next: 700 };
    return { title: "🥉 রুকি চ্যালেঞ্জার", level: 1, next: 350 };
  }

  function renderHud() {
    const data = loadXp();
    const rk = getRank(data.xp);
    const pct = Math.min(100, Math.round((data.xp / rk.next) * 100));
    const user = root.state?.user;

    if ($("pghRankBadge")) $("pghRankBadge").textContent = rk.title;
    if ($("pghLevelLabel")) $("pghLevelLabel").textContent = `লেভেল ${rk.level} • ${data.xp} / ${rk.next} XP`;
    if ($("pghXpBarFill")) $("pghXpBarFill").style.width = `${pct}%`;
    if ($("pghPlayerTag")) $("pghPlayerTag").textContent = user ? `🎮 @${user.username} (${user.role})` : "🎮 প্রো এরিনা ওয়ার্কস্পেস";
    if ($("pghPingBadge")) {
      const ms = root.__omniNetStats?.lastRttMs || 38;
      const colo = root.__omniNetStats?.edgeColo || "DAC";
      $("pghPingBadge").textContent = `⚡ Edge ${colo} • ${ms}ms`;
    }

    if ($("hudRankBadge")) $("hudRankBadge").textContent = rk.title;
    if ($("hudLevelText")) $("hudLevelText").textContent = `লেভেল ${rk.level} • ${data.xp} XP`;
    if ($("hudXpFill")) $("hudXpFill").style.width = `${pct}%`;

    ["m_market", "m_hubs", "m_msg"].forEach((id) => {
      const el = $("pghBtn_" + id);
      if (el) el.classList.toggle("done", Boolean(data.completed[id]));
      const st = $("pghStat_" + id);
      if (st) st.textContent = data.completed[id] ? "✅ সম্পন্ন" : "ক্লিক করুন";
    });
  }

  function awardMission(id, xpGain, msg, actionFn) {
    const data = loadXp();
    if (!data.completed[id]) {
      data.completed[id] = true;
      data.xp += xpGain;
      saveXp(data);
      root.OmniFX?.play?.("success");
      toast(`🏆 মিশন সম্পন্ন! +${xpGain} XP অর্জিত — ${msg}`);
    } else {
      root.OmniFX?.play?.("click");
    }
    renderHud();
    if (typeof actionFn === "function") actionFn();
  }

  function cycleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "pro-gaming-arena";
    const idx = THEMES_CYCLE.findIndex((t) => t.id === cur);
    const next = THEMES_CYCLE[(idx + 1) % THEMES_CYCLE.length];
    document.documentElement.setAttribute("data-theme", next.id);
    try { localStorage.setItem("omniwork_theme_v21", next.id); } catch {}
    if ($("themeSelect")) $("themeSelect").value = next.id;
    root.OmniFX?.play?.("click");
    toast(`🎨 থিম পরিবর্তিত: ${next.label}`);
  }

  function toggleCursor() {
    const cur = root.OmniFX?.loadFx?.() || { gamingCursor: true, soundFx: true, hoverSound: false, volume: 0.18, clickRipple: true };
    cur.gamingCursor = !cur.gamingCursor;
    cur.clickRipple = cur.gamingCursor;
    root.OmniFX?.saveFx?.(cur);
    if ($("pghCursorToggleBtn")) $("pghCursorToggleBtn").textContent = cur.gamingCursor ? "🎯 কার্সার FX: চালু" : "🎯 কার্সার FX: বন্ধ";
    toast(cur.gamingCursor ? "🎯 গেমিং কার্সার ও নিওন রিপল চালু!" : "🎯 নরমাল সিস্টেম কার্সার চালু।");
  }

  function toggleWorkFocus() {
    const on = document.body.classList.toggle("work-focus-mode");
    if ($("pghFocusToggleBtn")) $("pghFocusToggleBtn").textContent = on ? "🧘 ফোকাস মোড: চালু" : "⚡ ফোকাস মোড";
    root.OmniFX?.play?.("click");
    toast(on ? "🧘 ডিস্ট্রাকশন-ফ্রি ওয়ার্ক ফোকাস মোড চালু!" : "🎮 ফুল গেমিং মিশন HUD চালু!");
  }

  function init() {
    $("pghBtn_m_market")?.addEventListener("click", () =>
      awardMission("m_market", 50, "মার্কেটপ্লেস সার্ভিস এক্সপ্লোর", () => $("gigsGrid")?.scrollIntoView({ behavior: "smooth" }))
    );
    $("pghBtn_m_hubs")?.addEventListener("click", () =>
      awardMission("m_hubs", 75, "২৮টি মাস্টার হাব ভিজিট", () => root.switchTab?.("all-hubs"))
    );
    $("pghBtn_m_msg")?.addEventListener("click", () =>
      awardMission("m_msg", 100, "বায়ার-সেলার মেসেজ হাব চেক", () => root.switchTab?.("messages"))
    );
    $("pghThemeCycleBtn")?.addEventListener("click", cycleTheme);
    $("pghCursorToggleBtn")?.addEventListener("click", toggleCursor);
    $("pghFocusToggleBtn")?.addEventListener("click", toggleWorkFocus);

    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
    idle(() => renderHud());
    setInterval(() => {
      if (!document.hidden) renderHud();
    }, 20000);
  }

  root.OmniGamingHud = {
    render: renderHud,
    cycleTheme,
    toggleCursor,
    toggleWorkFocus
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
