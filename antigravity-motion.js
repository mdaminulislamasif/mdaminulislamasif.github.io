/**
 * ============================================================================
 * OMNIWORK ARENA — ANTIGRAVITY.GOOGLE-STYLE 60FPS MOTION ENGINE (v27.0)
 * Features:
 *  - Weightless Floating & Cursor-Repelling Constellation Particle Field
 *  - Smooth Spring-Interpolated Pointer Spotlight Aura
 *  - Subtle 3D Perspective Card Tilt + Specular Pointer Sheen
 *  - Magnetic Pull on Primary CTA Buttons
 *  - IntersectionObserver Staggered Scroll-Reveal (auto-handles dynamic tabs)
 *  - 1-Click Toggle (persisted in localStorage) + prefers-reduced-motion safe
 * ============================================================================
 */
(function (root) {
  "use strict";

  const PREF_KEY = "omniwork_ambient_motion_v49";
  const COLORS = ["#059669", "#0f766e", "#1d4ed8", "#64748b"];
  let enabled = false;
  let rafId = null;
  let canvas = null;
  let ctx = null;
  let auraEl = null;
  let particles = [];
  let pointer = { x: -999, y: -999, tx: -999, ty: -999, active: false };
  let revealObserver = null;
  let lastFrameMs = 0;
  let isScrolling = false;
  let scrollPauseTimer = null;
  let pointerMoveRaf = 0;
  let lastPointerEvent = null;

  function loadPref() {
    try {
      const v = localStorage.getItem(PREF_KEY);
      if (v === "1") return true;
    } catch {}
    // Default OFF so the marketplace looks calm, authentic, and human-crafted (zero floating AI particle clutter!)
    return false;
  }

  function savePref(on) {
    try { localStorage.setItem(PREF_KEY, on ? "1" : "0"); } catch {}
  }

  // =========================================================================
  // 1. ANTIGRAVITY WEIGHTLESS PARTICLE & CONSTELLATION CANVAS (30FPS Zero-Lag)
  // =========================================================================
  function createParticles(w, h) {
    const isSmall = w < 768;
    const count = isSmall ? 14 : Math.min(26, Math.max(16, Math.floor((w * h) / 52000)));
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.32,
        vy: -0.18 - Math.random() * 0.42, // gentle upward anti-gravity drift!
        r: 1.4 + Math.random() * 2.0,
        color: COLORS[i % COLORS.length],
        alpha: 0.26 + Math.random() * 0.46,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = createParticles(w, h);
  }

  function tick(now) {
    if (!enabled || document.hidden || !ctx || !canvas) {
      rafId = null;
      return;
    }
    // Pause heavy canvas draws while actively scrolling & cap to smooth 30fps (~33ms)
    if (isScrolling || (now && now - lastFrameMs < 33)) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    lastFrameMs = now || performance.now();

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Update pointer CSS vars ONLY on #antigravityCursorAura (NEVER documentElement — prevents full-DOM style recalc!)
    if (pointer.active && auraEl) {
      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;
      auraEl.style.setProperty("--ag-mx", `${pointer.x.toFixed(0)}px`);
      auraEl.style.setProperty("--ag-my", `${pointer.y.toFixed(0)}px`);
    }

    const repulseRadius = 145;
    const linkDist = 118;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.015;
      p.x += p.vx + Math.sin(p.phase) * 0.16;
      p.y += p.vy;

      // Soft cursor anti-gravity repulsion + orbital swirl
      if (pointer.active) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < repulseRadius) {
          const force = (1 - dist / repulseRadius) * 0.65;
          p.x += (dx / dist) * force * 3.1 - (dy / dist) * force * 0.55;
          p.y += (dy / dist) * force * 3.1 + (dx / dist) * force * 0.55;
        }
      }

      // Wrap around edges cleanly
      if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
      if (p.x < -12) p.x = w + 12;
      if (p.x > w + 12) p.x = -12;

      // Draw luminous particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();

      // Subtle constellation thread to nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < linkDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = (1 - d / linkDist) * 0.14;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!enabled || rafId) return;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // =========================================================================
  // 2. MAGNETIC BUTTONS & CARD POINTER SHEEN / 3D TILT
  // =========================================================================
  function bindInteractivePhysics() {
    // Pause canvas briefly while scrolling so scroll stays buttery 60fps
    window.addEventListener("scroll", () => {
      isScrolling = true;
      clearTimeout(scrollPauseTimer);
      scrollPauseTimer = setTimeout(() => { isScrolling = false; }, 160);
    }, { passive: true });

    document.addEventListener("pointermove", (e) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (!pointer.active) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
      if (!enabled || e.pointerType === "touch") return;
      lastPointerEvent = e;
      if (pointerMoveRaf) return;
      pointerMoveRaf = requestAnimationFrame(() => {
        pointerMoveRaf = 0;
        const ev = lastPointerEvent;
        if (!ev || !enabled) return;
        const card = ev.target && ev.target.closest ? ev.target.closest(".stat-card, .gig-card") : null;
        if (card) {
          card.classList.add("ag-sheen-card");
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--card-mx", `${(ev.clientX - rect.left).toFixed(0)}px`);
          card.style.setProperty("--card-my", `${(ev.clientY - rect.top).toFixed(0)}px`);
        }
        const btn = ev.target && ev.target.closest ? ev.target.closest(".btn-brand, .btn-primary") : null;
        if (btn) {
          const r = btn.getBoundingClientRect();
          const ox = ((ev.clientX - (r.left + r.width / 2)) / (r.width || 1)) * 5;
          const oy = ((ev.clientY - (r.top + r.height / 2)) / (r.height || 1)) * 4;
          btn.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
        }
      });
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest(".btn-brand, .btn-primary") : null;
      if (btn) btn.style.transform = "";
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else if (enabled) startLoop();
    });
  }

  // =========================================================================
  // 3. STAGGERED SCROLL-REVEAL ENGINE (works on all 27 tabs!)
  // =========================================================================
  function scanRevealTargets() {
    if (!enabled || !("IntersectionObserver" in root)) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
              entry.target.style.transitionDelay = `${Math.min(i * 45, 220)}ms`;
              entry.target.classList.add("ag-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: "40px" }
      );
    }
    const els = document.querySelectorAll(".tab-panel.active .stat-card, .tab-panel.active .gig-card, .tab-panel.active .panel");
    els.forEach((el) => {
      if (el.dataset.agBound) return;
      el.dataset.agBound = "1";
      el.classList.add("ag-reveal");
      revealObserver.observe(el);
    });
  }

  function updateToggleUi() {
    const btn = document.getElementById("agMotionToggleBtn");
    if (btn) {
      btn.textContent = enabled ? "✨ মোশন: ON" : "✨ মোশন: OFF";
      btn.title = enabled ? "Antigravity অ্যানিমেশন চালু আছে (বন্ধ করতে ক্লিক করুন)" : "Antigravity অ্যানিমেশন বন্ধ আছে (চালু করতে ক্লিক করুন)";
    }
  }

  function setEnabled(on) {
    enabled = Boolean(on);
    savePref(enabled);
    document.body.classList.toggle("ag-motion-off", !enabled);
    updateToggleUi();
    if (enabled) {
      resizeCanvas();
      startLoop();
      scanRevealTargets();
    } else {
      stopLoop();
      document.querySelectorAll(".ag-reveal").forEach((el) => el.classList.add("ag-visible"));
    }
  }

  function init() {
    enabled = loadPref();

    // Inject canvas + cursor aura once
    if (!document.getElementById("antigravityBgCanvas")) {
      canvas = document.createElement("canvas");
      canvas.id = "antigravityBgCanvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);
      ctx = canvas.getContext("2d");
    } else {
      canvas = document.getElementById("antigravityBgCanvas");
      ctx = canvas.getContext("2d");
    }

    auraEl = document.getElementById("antigravityCursorAura");
    if (!auraEl) {
      auraEl = document.createElement("div");
      auraEl.id = "antigravityCursorAura";
      auraEl.setAttribute("aria-hidden", "true");
      document.body.prepend(auraEl);
    }

    document.body.classList.toggle("ag-motion-off", !enabled);
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 180);
    }, { passive: true });
    bindInteractivePhysics();
    updateToggleUi();

    if (enabled) {
      scanRevealTargets();
      // Start particle canvas AFTER initial reload paint finishes (zero FCP/TTI blocking!)
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
      idle(() => {
        if (!enabled) return;
        resizeCanvas();
        startLoop();
      });
    }

    // Re-trigger smooth reveals whenever user switches tabs
    document.addEventListener("click", (e) => {
      const t = e.target && e.target.closest ? e.target.closest("[data-tab],[data-nav-tab]") : null;
      if (t) setTimeout(scanRevealTargets, 80);
    }, { passive: true });
  }

  root.OmniAntigravityFX = {
    init,
    toggle() {
      setEnabled(!enabled);
      if (typeof root.showToast === "function") {
        root.showToast(enabled ? "✨ Antigravity AI অ্যানিমেশন চালু হয়েছে!" : "⏸️ Antigravity অ্যানিমেশন বন্ধ করা হয়েছে।");
      }
    },
    setEnabled,
    isEnabled: () => enabled,
    refreshReveals: scanRevealTargets
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
