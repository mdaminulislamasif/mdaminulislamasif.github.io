/**
 * ============================================================================
 * OMNIWORK ARENA — 0px TO INFINITY (∞) AUTO DISPLAY RESOLUTION ENGINE (v37.0)
 * Pure Silent Automatic Adaptive Engine (Zero Manual Mode Buttons!):
 * Automatically matches EVERY screen resolution from 0px -> ∞:
 *   • 0px – 359px    : Ultra-Compact / Mini Watch / Micro Display (tier-xs)
 *   • 360px – 640px  : Smartphones (tier-mobile + bottom thumb nav)
 *   • 641px – 1080px : Foldables & Tablets (tier-tablet)
 *   • 1081px – 1920px: Laptops & Full HD Desktops (tier-desktop)
 *   • 1921px – 2560px: 2K / QHD Monitors (tier-2k)
 *   • 2561px – ∞     : 4K / 5K / 8K / Smart TV / Ultrawide (tier-4k-inf)
 * Dynamically updates root CSS variables (--omni-vw, --omni-vh, --omni-dpr)
 * on every resize, orientation change, zoom, or multi-monitor move!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  function computeResolutionTier(w) {
    if (w < 360) return { tier: "xs", view: "mobile", scale: Math.max(0.78, w / 360) };
    if (w <= 640) return { tier: "mobile", view: "mobile", scale: 1 };
    if (w <= 1080) return { tier: "tablet", view: "tablet", scale: 1 };
    if (w <= 1920) return { tier: "desktop", view: "desktop", scale: 1 };
    if (w <= 2560) return { tier: "2k", view: "desktop", scale: 1.06 };
    // 4K -> 8K -> Infinite ultrawide proportional clarity boost
    const infScale = Math.min(1.5, 1 + (w - 1920) / 4800);
    return { tier: "4k-inf", view: "desktop", scale: +infScale.toFixed(3) };
  }

  function syncViewport() {
    const w = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1280);
    const h = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 720);
    const dpr = Math.max(1, Number(window.devicePixelRatio || 1));
    const { tier, view, scale } = computeResolutionTier(w);

    const docEl = document.documentElement;
    docEl.style.setProperty("--omni-vw", `${w}px`);
    docEl.style.setProperty("--omni-vh", `${h}px`);
    docEl.style.setProperty("--omni-dpr", String(dpr.toFixed(2)));
    docEl.style.setProperty("--omni-fluid-scale", String(scale));
    docEl.dataset.resTier = tier;
    docEl.dataset.resView = view;

    const body = document.body;
    if (body) {
      body.classList.remove(
        "omni-view-desktop",
        "omni-view-tablet",
        "omni-view-mobile",
        "omni-forced-frame",
        "omni-tier-xs",
        "omni-tier-mobile",
        "omni-tier-tablet",
        "omni-tier-desktop",
        "omni-tier-2k",
        "omni-tier-4k-inf"
      );
      body.classList.add(`omni-view-${view}`, `omni-tier-${tier}`);
    }

    const mobBar = $("omniMobileBottomNav");
    if (mobBar) mobBar.classList.toggle("hidden", view !== "mobile");
  }

  function init() {
    syncViewport();
    let raf = null;
    const onResize = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncViewport);
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
  }

  root.OmniAutoResolution = {
    init,
    sync: syncViewport,
    getResolution: () => ({
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: window.devicePixelRatio || 1,
      tier: document.documentElement.dataset.resTier || "desktop"
    })
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
