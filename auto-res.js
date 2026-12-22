/**
 * ============================================================================
 * OMNIWORK ARENA — UNIVERSAL AUTO-RESOLUTION ENGINE (public/auto-res.js)
 * সব বাটন, ইনপুট, কার্ড, ট্যাব ও ফাংশনের রেজোলিউশন অটোমেটিক ফিক্স করে!
 * সাপোর্টেড: 320px/360px/390px অ্যান্ড্রয়েড, 768px/820px ট্যাবলেট,
 * 1280x720 HD ল্যাপটপ, 1366x768 ল্যাপটপ, 1920x1080 FHD, 2K & 4K ডেস্কটপ + HiDPI
 * ============================================================================
 */
(function (root) {
  "use strict";

  function applyAutoResolution() {
    const doc = document.documentElement;
    const w = root.innerWidth || doc.clientWidth || 1366;
    const h = root.innerHeight || doc.clientHeight || 768;
    const dpr = Math.max(1, Math.min(3, root.devicePixelRatio || 1));

    let tier = "laptop-fhd";
    let btnH = 38;
    let btnHSm = 32;
    let btnFs = 13.5;
    let btnFsSm = 12.2;
    let btnPx = 14;
    let btnPxSm = 10;
    let uiGap = 8;

    if (w <= 400) {
      tier = "android-compact";
      btnH = 34; btnHSm = 30; btnFs = 12; btnFsSm = 11.2; btnPx = 10; btnPxSm = 8; uiGap = 6;
    } else if (w <= 640) {
      tier = "android-phone";
      btnH = 36; btnHSm = 31; btnFs = 12.5; btnFsSm = 11.5; btnPx = 11; btnPxSm = 9; uiGap = 6;
    } else if (w <= 1024) {
      tier = "tablet";
      btnH = 36; btnHSm = 32; btnFs = 13; btnFsSm = 12; btnPx = 12; btnPxSm = 10; uiGap = 7;
    } else if (w <= 1380 || h <= 760) {
      tier = "laptop-hd";
      btnH = 36; btnHSm = 31; btnFs = 13; btnFsSm = 12; btnPx = 13; btnPxSm = 10; uiGap = 7;
    } else if (w <= 1980) {
      tier = "desktop-fhd";
      btnH = 38; btnHSm = 33; btnFs = 13.5; btnFsSm = 12.4; btnPx = 15; btnPxSm = 11; uiGap = 8;
    } else {
      tier = "desktop-4k";
      btnH = 42; btnHSm = 36; btnFs = 14.5; btnFsSm = 13.2; btnPx = 18; btnPxSm = 13; uiGap = 10;
    }

    doc.dataset.ctrlTier = tier;
    doc.style.setProperty("--app-dpr", String(dpr));
    doc.style.setProperty("--app-dpi", String(Math.round(96 * dpr)));
    doc.style.setProperty("--btn-h", `${btnH}px`);
    doc.style.setProperty("--btn-h-sm", `${btnHSm}px`);
    doc.style.setProperty("--btn-fs", `${btnFs}px`);
    doc.style.setProperty("--btn-fs-sm", `${btnFsSm}px`);
    doc.style.setProperty("--btn-px", `${btnPx}px`);
    doc.style.setProperty("--btn-px-sm", `${btnPxSm}px`);
    doc.style.setProperty("--ctrl-gap", `${uiGap}px`);
    if (root.OmniAutoResolution && typeof root.OmniAutoResolution.sync === "function") {
      root.OmniAutoResolution.sync();
    }

    // Ensure crisp SVG vector precision everywhere
    document.querySelectorAll("svg").forEach((svg) => {
      if (!svg.getAttribute("shape-rendering")) {
        svg.setAttribute("shape-rendering", "geometricPrecision");
      }
    });
  }

  let rafTimer = null;
  function scheduleApply() {
    if (rafTimer) cancelAnimationFrame(rafTimer);
    rafTimer = requestAnimationFrame(applyAutoResolution);
  }

  root.OmniAutoRes = { apply: applyAutoResolution };
  root.addEventListener("resize", scheduleApply, { passive: true });
  root.addEventListener("orientationchange", scheduleApply, { passive: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyAutoResolution);
  } else {
    applyAutoResolution();
  }
})(window);
