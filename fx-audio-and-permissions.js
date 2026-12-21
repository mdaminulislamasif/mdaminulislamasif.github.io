/**
 * ============================================================================
 * OMNIWORK ARENA — GAMING CURSOR, WEB AUDIO SOUND FX & PERMISSIONS ENGINE (v5.4)
 * - Precision Gaming Cursor + Click Ripple FX (toggleable)
 * - Realistic Synthesized Gaming Audio FX (Click, Hover, Success, bKash, Alert, Error)
 * - Complete Browser Permissions Hub (Notifications, Clipboard, Mic, Camera, Geo, Storage)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const FX_KEY = "omniwork_fx_audio_cursor_v20";
  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let audioCtx = null;
  let lastHoverAt = 0;

  function loadFx() {
    try {
      const p = JSON.parse(localStorage.getItem(FX_KEY) || "null");
      if (p) return { gamingCursor: true, soundFx: true, hoverSound: false, volume: 0.18, clickRipple: true, ...p };
    } catch {}
    return { gamingCursor: true, soundFx: true, hoverSound: false, volume: 0.18, clickRipple: true };
  }

  function saveFx(cfg) {
    localStorage.setItem(FX_KEY, JSON.stringify(cfg));
    applyFx(cfg);
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, durSec, type = "sine", gainMult = 1.0, freqEnd = null) {
    const cfg = loadFx();
    if (!cfg.soundFx) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durSec);
      const vol = Math.max(0.01, Math.min(0.45, Number(cfg.volume || 0.28) * gainMult));
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durSec + 0.02);
    } catch {}
  }

  const SoundFX = {
    hover: () => {
      const cfg = loadFx();
      if (!cfg.hoverSound) return;
      const now = performance.now();
      if (now - lastHoverAt < 90) return;
      lastHoverAt = now;
      playTone(620, 0.025, "triangle", 0.22, 740);
    },
    click: () => playTone(480, 0.055, "sine", 0.45, 720),
    success: () => {
      playTone(523.25, 0.09, "sine", 0.55);
      setTimeout(() => playTone(659.25, 0.09, "sine", 0.55), 80);
      setTimeout(() => playTone(783.99, 0.16, "triangle", 0.65), 165);
    },
    bkash: () => {
      playTone(587.33, 0.09, "triangle", 0.65);
      setTimeout(() => playTone(880.0, 0.11, "triangle", 0.7), 90);
      setTimeout(() => playTone(1174.66, 0.22, "sine", 0.75), 185);
    },
    error: () => playTone(220, 0.18, "sawtooth", 0.4, 140),
    notify: () => {
      playTone(880, 0.07, "sine", 0.45);
      setTimeout(() => playTone(1046.5, 0.12, "sine", 0.5), 75);
    }
  };

  function applyFx(cfg) {
    document.body.classList.toggle("gaming-cursor-on", !!cfg.gamingCursor);
    if ($("hdrSoundBtn")) $("hdrSoundBtn").textContent = cfg.soundFx ? "🔊" : "🔇";
    if ($("qsGamingCursor")) $("qsGamingCursor").checked = !!cfg.gamingCursor;
    if ($("qsSound")) $("qsSound").checked = !!cfg.soundFx;
    if ($("setGamingCursorOn")) $("setGamingCursorOn").checked = !!cfg.gamingCursor;
    if ($("setSoundFxOn")) $("setSoundFxOn").checked = !!cfg.soundFx;
    if ($("setSoundVol")) $("setSoundVol").value = String(Math.round((cfg.volume || 0.28) * 100));
  }

  // Browser Permissions Manager (All permissions cleanly requested & tracked)
  const permState = {
    notifications: typeof Notification !== "undefined" ? Notification.permission : "unsupported",
    clipboard: "prompt",
    microphone: "prompt",
    camera: "prompt",
    geolocation: "prompt",
    storage: "prompt"
  };

  async function refreshPermissionsUI() {
    if (typeof Notification !== "undefined") permState.notifications = Notification.permission;
    if (navigator.permissions && navigator.permissions.query) {
      for (const [key, name] of [["microphone", "microphone"], ["camera", "camera"], ["geolocation", "geolocation"]]) {
        try {
          const st = await navigator.permissions.query({ name });
          permState[key] = st.state;
        } catch {}
      }
    }
    if (navigator.storage && navigator.storage.persisted) {
      try {
        permState.storage = (await navigator.storage.persisted()) ? "granted" : "prompt";
      } catch {}
    }

    const labelMap = {
      granted: { cls: "pill-green", txt: "✅ অনুমোদিত" },
      denied: { cls: "pill-red", txt: "🚫 ব্লকড" },
      default: { cls: "pill-warn", txt: "⏳ অনুমোদন বাকি" },
      prompt: { cls: "pill-warn", txt: "⏳ অনুমোদন বাকি" },
      unsupported: { cls: "pill", txt: "সাপোর্টেড নয়" }
    };
    Object.entries(permState).forEach(([k, v]) => {
      const el = $("permBadge_" + k);
      if (el) {
        const m = labelMap[v] || labelMap.prompt;
        el.className = "pill " + m.cls;
        el.textContent = m.txt;
      }
    });
  }

  root.requestOmniPermission = async function (kind) {
    SoundFX.click();
    try {
      if (kind === "notifications") {
        if (typeof Notification === "undefined") return toast("এই ব্রাউজারে নোটিফিকেশন সাপোর্ট নেই।");
        const r = await Notification.requestPermission();
        permState.notifications = r;
        if (r === "granted") {
          SoundFX.success();
          new Notification("👽 অমনিওয়ার্ক এরিনা", { body: "লাইভ নোটিফিকেশন, বিকাশ পেমেন্ট ও অর্ডার অ্যালার্ট চালু হয়েছে!" });
          toast("✅ ব্রাউজার নোটিফিকেশন পারমিশন চালু হয়েছে!");
        } else {
          toast("নোটিফিকেশন স্ট্যাটাস: " + r);
        }
      } else if (kind === "clipboard") {
        await navigator.clipboard.writeText("01773860372");
        permState.clipboard = "granted";
        SoundFX.success();
        toast("✅ ক্লিপবোর্ড পারমিশন চালু হয়েছে (বিকাশ নম্বর কপি টেস্ট সফল)!");
      } else if (kind === "microphone") {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        permState.microphone = "granted";
        SoundFX.success();
        toast("✅ মাইক্রোফোন (ভয়েস) পারমিশন চালু হয়েছে!");
      } else if (kind === "camera") {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach((t) => t.stop());
        permState.camera = "granted";
        SoundFX.success();
        toast("✅ ক্যামেরা (KYC সেলফি) পারমিশন চালু হয়েছে!");
      } else if (kind === "geolocation") {
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000 });
        });
        permState.geolocation = "granted";
        SoundFX.success();
        toast("✅ লোকেশন (বাংলাদেশ টাইমজোন ও নিরাপত্তা) পারমিশন চালু হয়েছে!");
      } else if (kind === "storage") {
        const ok = navigator.storage?.persist ? await navigator.storage.persist() : true;
        permState.storage = ok ? "granted" : "prompt";
        SoundFX.success();
        toast(ok ? "✅ পারসিস্টেন্ট স্টোরেজ লক অনুমোদিত!" : "ℹ️ ব্রাউজার অটো স্টোরেজ চালু আছে।");
      }
      if (root.OmniActivity) root.OmniActivity.log("SECURITY", `ব্রাউজার পারমিশন আপডেট: ${kind} -> ${permState[kind]}`);
    } catch (e) {
      SoundFX.error();
      toast(`পারমিশন নোট (${kind}): ${e.message || "অনুমতি পাওয়া যায়নি"}`);
    }
    refreshPermissionsUI();
  };

  root.requestAllSafePermissions = async function () {
    await root.requestOmniPermission("notifications");
    await root.requestOmniPermission("clipboard");
    await root.requestOmniPermission("storage");
  };

  function bindGlobalFx() {
    applyFx(loadFx());
    refreshPermissionsUI();

    // Global button hover + click sound & gaming ripple FX
    document.addEventListener("pointerenter", (e) => {
      if (e.target && e.target.closest && e.target.closest("button, .btn, .gig-card, .account-type-card")) {
        SoundFX.hover();
      }
    }, true);

    document.addEventListener("click", (e) => {
      const cfg = loadFx();
      if (e.target && e.target.closest && e.target.closest("button, .btn, .side-btn, .nav-link, .tb-app-btn, .account-type-card")) {
        SoundFX.click();
      }
      if (cfg.gamingCursor && cfg.clickRipple) {
        const rip = document.createElement("span");
        rip.className = "gaming-click-ripple";
        rip.style.left = e.clientX + "px";
        rip.style.top = e.clientY + "px";
        document.body.appendChild(rip);
        setTimeout(() => rip.remove(), 440);
      }
    });

    $("hdrSoundBtn")?.addEventListener("click", () => {
      const c = loadFx();
      c.soundFx = !c.soundFx;
      saveFx(c);
      if (c.soundFx) SoundFX.success();
      toast(c.soundFx ? "🔊 গেমিং সাউন্ড ইফেক্ট চালু হয়েছে!" : "🔇 সাউন্ড ইফেক্ট মিউট করা হয়েছে।");
    });

    ["qsGamingCursor", "setGamingCursorOn"].forEach((id) => {
      $(id)?.addEventListener("change", (e) => {
        const c = loadFx();
        c.gamingCursor = e.target.checked;
        saveFx(c);
        toast(c.gamingCursor ? "🎯 গেমিং কারসার চালু হয়েছে!" : "নরমাল কারসার চালু হয়েছে।");
      });
    });

    ["qsSound", "setSoundFxOn"].forEach((id) => {
      $(id)?.addEventListener("change", (e) => {
        const c = loadFx();
        c.soundFx = e.target.checked;
        saveFx(c);
      });
    });

    $("setSoundVol")?.addEventListener("input", (e) => {
      const c = loadFx();
      c.volume = Math.max(0.05, Number(e.target.value) / 100);
      saveFx(c);
    });
  }

  root.OmniSoundFX = SoundFX;
  root.OmniFX = { loadFx, saveFx, play: (k) => SoundFX[k]?.() };
  root.OmniPermissions = { refresh: refreshPermissionsUI };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindGlobalFx);
  } else {
    bindGlobalFx();
  }
})(window);
