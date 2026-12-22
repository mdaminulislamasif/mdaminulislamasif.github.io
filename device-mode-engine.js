/**
 * ============================================================================
 * OMNIWORK ARENA — AUTO / DESKTOP / TABLET / MOBILE MODE ENGINE (v36.0)
 * Real-Time Responsive & Manual Device Mode Switcher:
 *  - AUTO    : Live viewport + pointer + UA detection (auto-adapts on resize/rotate)
 *  - DESKTOP : Full wide multi-column pro workspace layout
 *  - TABLET  : Balanced 820px touch-friendly 2-column workspace + drawer sidebar
 *  - MOBILE  : Crisp 430px single-column mobile app layout + bottom thumb dock
 * ============================================================================
 */
(function (root) {
  "use strict";

  const MODE_KEY = "omniwork_device_mode_v36";
  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let selectedMode = "auto"; // auto | desktop | tablet | mobile
  let effectiveMode = "desktop";

  function detectAutoDevice() {
    const w = window.innerWidth || document.documentElement.clientWidth || 1280;
    const ua = navigator.userAgent || "";
    const isCoarse = Boolean(root.matchMedia && root.matchMedia("(pointer: coarse)").matches);
    if (w <= 640 || (/Android.*Mobile|iPhone|iPod/i.test(ua) && w < 768)) return "mobile";
    if (w <= 1080 || /iPad|Tablet/i.test(ua) || (isCoarse && w < 1180)) return "tablet";
    return "desktop";
  }

  function applyMode(mode, silent = false) {
    const m = ["auto", "desktop", "tablet", "mobile"].includes(mode) ? mode : "auto";
    selectedMode = m;
    try { localStorage.setItem(MODE_KEY, m); } catch {}

    effectiveMode = m === "auto" ? detectAutoDevice() : m;

    const body = document.body;
    body.classList.remove("omni-view-desktop", "omni-view-tablet", "omni-view-mobile", "omni-forced-frame");
    body.classList.add(`omni-view-${effectiveMode}`);

    // If user manually picks Tablet or Mobile on a wide desktop screen, frame it cleanly!
    const realW = window.innerWidth || 1280;
    if (m !== "auto" && ((m === "mobile" && realW > 520) || (m === "tablet" && realW > 940))) {
      body.classList.add("omni-forced-frame");
    }

    // Show Mobile Bottom Thumb Nav only in mobile view
    const mobBar = $("omniMobileBottomNav");
    if (mobBar) mobBar.classList.toggle("hidden", effectiveMode !== "mobile");

    // Highlight active buttons
    document.querySelectorAll("[data-dev-mode]").forEach((btn) => {
      const isAct = btn.getAttribute("data-dev-mode") === selectedMode;
      btn.classList.toggle("active", isAct);
    });

    const badge = $("deviceModeLiveBadge");
    if (badge) {
      const labels = { desktop: "💻 ডেস্কটপ", tablet: "📲 ট্যাবলেট", mobile: "📱 মোবাইল" };
      badge.textContent = selectedMode === "auto" ? `🤖 অটো (${labels[effectiveMode]})` : labels[effectiveMode];
    }

    if (!silent) {
      const names = {
        auto: `🤖 অটো মোড চালু (বর্তমানে ${effectiveMode.toUpperCase()})`,
        desktop: "💻 ডেস্কটপ মোড চালু হয়েছে!",
        tablet: "📲 ট্যাবলেট মোড চালু হয়েছে!",
        mobile: "📱 মোবাইল মোড চালু হয়েছে!"
      };
      toast(names[selectedMode]);
    }
  }

  function init() {
    let saved = "auto";
    try { saved = localStorage.getItem(MODE_KEY) || "auto"; } catch {}
    applyMode(saved, true);

    let resizeT = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        applyMode(selectedMode, true);
      }, 120);
    }, { passive: true });
  }

  root.OmniDeviceMode = {
    init,
    setMode(m) { applyMode(m, false); },
    getMode: () => selectedMode,
    getEffectiveMode: () => effectiveMode
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
