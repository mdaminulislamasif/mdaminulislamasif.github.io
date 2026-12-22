/**
 * ============================================================================
 * OMNIWORK ARENA — AUTOMATIC RESOLUTION, DPI & AUTO ZOOM-IN/OUT ENGINE (v38.1)
 * 100% Silent, Automatic & Default-Resolution Native (Zero Manual Buttons!):
 *   • Detects live viewport width/height, screen physical resolution,
 *     devicePixelRatio (DPR), effective DPI (96 * DPR) & visualViewport zoom
 *   • Automatically ZOOMS OUT smoothly on narrow/high-DPI smartphones so ALL
 *     buttons (Header, Menu Box, Payment, Language, Web Browser) remain 100%
 *     visible with ZERO hidden controls & ZERO horizontal overflow!
 *   • Runs at crisp 1.00x (100%) on standard default desktop resolutions
 *   • Automatically ZOOMS IN smoothly on 2K / 4K / 5K / 8K / Ultrawide displays
 *   • Re-calibrates live on resize, orientation change, multi-monitor DPI move,
 *     or browser zoom change while respecting mobile pinch-to-zoom!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  let activeDprMedia = null;

  function computeAutoZoomAndDpi(w, h, dpr) {
    const safeW = Math.max(120, Number(w) || 1280);
    const safeH = Math.max(160, Number(h) || 720);
    const safeDpr = Math.max(1, Math.min(5, Number(dpr) || 1));
    const dpi = Math.round(96 * safeDpr);

    // High-DPI compensation: on 3x-4x mobile displays, subtly tighten scale so dense UI stays crisp & fits completely
    let dpiComp = 1;
    if (safeW <= 640 && safeDpr >= 2.75) {
      dpiComp = 0.96;
    } else if (safeW <= 640 && safeDpr >= 2) {
      dpiComp = 0.98;
    } else if (safeW > 1920 && safeDpr >= 1.5) {
      // OS already scaled 150-200%, so moderate extra zoom-in
      dpiComp = 0.94;
    }

    let tier = "desktop";
    let view = "desktop";
    let autoZoom = 1.0;

    if (safeW < 360) {
      tier = "xs";
      view = "mobile";
      autoZoom = Math.max(0.74, (safeW / 380) * dpiComp);
    } else if (safeW <= 440) {
      tier = "mobile";
      view = "mobile";
      // Auto zoom-out gently on phones (360-440px) so every button fits cleanly
      autoZoom = Math.max(0.84, Math.min(0.95, (safeW / 445) * dpiComp));
    } else if (safeW <= 640) {
      tier = "mobile";
      view = "mobile";
      autoZoom = Math.max(0.92, Math.min(0.98, (safeW / 640) * dpiComp));
    } else if (safeW <= 1080) {
      tier = "tablet";
      view = "tablet";
      autoZoom = Math.max(0.94, Math.min(1.0, (safeW / 1080) * 0.99));
    } else if (safeW <= 1920) {
      tier = "desktop";
      view = "desktop";
      // Default resolution: crisp 100% (gentle 0.95 fit on short 720p laptops)
      autoZoom = safeH < 700 ? 0.95 : 1.0;
    } else if (safeW <= 2560) {
      tier = "2k";
      view = "desktop";
      autoZoom = Math.min(1.14, (1 + (safeW - 1920) / 5600) * dpiComp);
    } else {
      tier = "4k-inf";
      view = "desktop";
      // Smooth auto zoom-in for 4K / 5K / 8K / Smart TV / Infinite displays
      autoZoom = Math.min(1.42, (1 + (safeW - 1920) / 4600) * dpiComp);
    }

    autoZoom = Number(autoZoom.toFixed(3));

    // Progressive DPI font-size factor (especially helpful for browsers without CSS zoom support like older Firefox)
    const supportsCssZoom = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("zoom", "1");
    const dpiFontScale = supportsCssZoom ? 1.0 : autoZoom;

    return {
      tier,
      view,
      autoZoom,
      dpiFontScale: Number(dpiFontScale.toFixed(3)),
      dpr: Number(safeDpr.toFixed(2)),
      dpi,
      physW: Math.round((root.screen?.width || safeW) * safeDpr),
      physH: Math.round((root.screen?.height || safeH) * safeDpr)
    };
  }

  function watchDprChanges(currentDpr, cb) {
    if (typeof root.matchMedia !== "function") return;
    try {
      if (activeDprMedia && activeDprMedia.removeEventListener) {
        activeDprMedia.removeEventListener("change", cb);
      }
      activeDprMedia = root.matchMedia(`(resolution: ${currentDpr}dppx)`);
      if (activeDprMedia && activeDprMedia.addEventListener) {
        activeDprMedia.addEventListener("change", cb, { once: true });
      }
    } catch {}
  }

  function syncViewport() {
    // Respect active user pinch-to-zoom on touch devices — never fight user fingers
    const vv = root.visualViewport;
    if (vv && Number(vv.scale || 1) > 1.08) return;

    const w = Math.max(1, root.innerWidth || document.documentElement.clientWidth || 1280);
    const h = Math.max(1, root.innerHeight || document.documentElement.clientHeight || 720);
    const dpr = Math.max(1, Number(root.devicePixelRatio || 1));
    const m = computeAutoZoomAndDpi(w, h, dpr);

    const docEl = document.documentElement;
    docEl.style.setProperty("--omni-vw", `${w}px`);
    docEl.style.setProperty("--omni-vh", `${h}px`);
    docEl.style.setProperty("--omni-dpr", String(m.dpr));
    docEl.style.setProperty("--omni-dpi", String(m.dpi));
    docEl.style.setProperty("--omni-auto-zoom", String(m.autoZoom));
    docEl.style.setProperty("--omni-dpi-scale", String(m.dpiFontScale));
    docEl.style.setProperty("--omni-fluid-scale", String(m.autoZoom));
    docEl.dataset.resTier = m.tier;
    docEl.dataset.resView = m.view;
    docEl.dataset.autoZoom = `${Math.round(m.autoZoom * 100)}%`;
    docEl.dataset.dpi = `${m.dpi}dpi`;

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
      body.classList.add(`omni-view-${m.view}`, `omni-tier-${m.tier}`);
    }

    const mobBar = $("omniMobileBottomNav");
    if (mobBar) mobBar.classList.toggle("hidden", m.view !== "mobile");

    watchDprChanges(dpr, scheduleSync);
  }

  let raf = null;
  function scheduleSync() {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(syncViewport);
  }

  function init() {
    syncViewport();
    root.addEventListener("resize", scheduleSync, { passive: true });
    root.addEventListener("orientationchange", scheduleSync, { passive: true });
    if (root.visualViewport && root.visualViewport.addEventListener) {
      root.visualViewport.addEventListener("resize", scheduleSync, { passive: true });
    }
  }

  root.OmniAutoResolution = {
    init,
    sync: syncViewport,
    getResolution: () => {
      const w = root.innerWidth || document.documentElement.clientWidth || 1280;
      const h = root.innerHeight || document.documentElement.clientHeight || 720;
      const dpr = root.devicePixelRatio || 1;
      return {
        width: w,
        height: h,
        ...computeAutoZoomAndDpi(w, h, dpr)
      };
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
