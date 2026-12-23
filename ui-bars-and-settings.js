/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE UI BARS & MISSING SETTINGS CONTROLLER (v5.3)
 * Controls:
 *  1) Header Bar Quick Controls (Notifications Popup, Dialog Bar, Quick Settings)
 *  2) Floating Alien Classic Task Bar (Pinned Apps, Live Clock, Server Pulse)
 *  3) Interactive System Dialog Bar (Confirm / Info / Quick Action / Support)
 *  4) Smart Popup Bar (Dismissible Floating Action Popups + Live Triggers)
 *  5) All Missing Settings: UI Preferences, Font Size, Low-Motion Mode,
 *     SMTP Auto-Mail & Auto-Resend Config, OAuth Provider Toggles, JSON Export & Reset
 * ============================================================================
 */
(function (root) {
  "use strict";

  const PREF_KEY = "omniwork_complete_settings_v22";
  const NOTIF_KEY = "omniwork_notifications_v53";
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const DEFAULT_PREFS = {
    showTaskbar: false,
    showPopupBar: false,
    reducedMotion: false,
    compactCards: false,
    soundEffects: true,
    fontScale: "normal",
    autoMailOnSignup: true,
    autoResendEnabled: true,
    autoResendCooldownSec: 60,
    autoResendMaxRetries: 5,
    holdAlertEmail: true,
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    smtpEnc: "tls",
    smtpFrom: "no-reply@omniwork.local",
    oauthProviders: {
      google: true,
      apple: true,
      microsoft: true,
      github: true,
      yahoo: true,
      custom_email: true
    }
  };

  function loadPrefs() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PREF_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        return {
          ...DEFAULT_PREFS,
          ...parsed,
          oauthProviders: { ...DEFAULT_PREFS.oauthProviders, ...(parsed.oauthProviders || {}) }
        };
      }
    } catch {}
    return { ...DEFAULT_PREFS, oauthProviders: { ...DEFAULT_PREFS.oauthProviders } };
  }

  function savePrefs(prefs) {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    applyPrefs(prefs);
  }

  function loadNotifications() {
    try {
      const parsed = JSON.parse(localStorage.getItem(NOTIF_KEY) || "null");
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {}
    return [
      { id: "n1", title: "অমনিওয়ার্ক নতুন ডিজাইন লাইভ", body: "পরিষ্কার ডার্ক অবসিডিয়ান ডিজাইন ও দ্রুত নেভিগেশন সক্রিয় রয়েছে।", time: "এইমাত্র", unread: true, tab: "explore" },
      { id: "n2", title: "লাইভ গেম টুর্নামেন্ট চালু", body: "প্রতি কিলে নগদ ক্যাশ ও বুইয়াহ বোনাস সরাসরি ওয়ালেটে গ্রহণ করুন।", time: "২ মি. আগে", unread: true, tab: "tournaments" },
      { id: "n3", title: "নিরাপদ এসক্রো ও পেমেন্ট সক্রিয়", body: "বিকাশ, নগদ, ব্যাংক ও কার্ড পেমেন্ট ৫টি রেইলে সুরক্ষিতভাবে চলছে।", time: "৫ মি. আগে", unread: false, tab: "payment-account" }
    ];
  }

  function saveNotifications(list) {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(list.slice(0, 30)));
    renderNotifications();
  }

  function pushNotification(title, body, tab = "explore") {
    const list = loadNotifications();
    list.unshift({ id: "n_" + Date.now(), title, body, time: "এইমাত্র", unread: true, tab });
    saveNotifications(list);
  }

  function renderNotifications() {
    const list = loadNotifications();
    const unreadCount = list.filter((n) => n.unread).length;
    if ($("hdrNotifBadge")) {
      $("hdrNotifBadge").textContent = String(unreadCount);
      $("hdrNotifBadge").classList.toggle("hidden", unreadCount === 0);
    }
    if ($("notifPopupList")) {
      $("notifPopupList").innerHTML = list.length
        ? list.map((n) => `
            <div class="notif-item ${n.unread ? "unread" : ""}" onclick="OmniShell.openNotifTab('${esc(n.id)}','${esc(n.tab || "explore")}')">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <strong>${esc(n.title)}</strong>
                <span class="small muted">${esc(n.time)}</span>
              </div>
              <div class="small muted" style="margin-top:3px;">${esc(n.body)}</div>
            </div>
          `).join("")
        : `<p class="muted small" style="margin:8px 0;">কোনো নতুন নোটিফিকেশন নেই ✓</p>`;
    }
  }

  // 1) APPLY ALL UI PREFERENCES LIVE
  function applyPrefs(prefs) {
    const tb = $("omniTaskbar");
    if (tb) tb.classList.toggle("hidden", !prefs.showTaskbar);
    document.body.classList.toggle("has-omni-taskbar", !!prefs.showTaskbar);
    document.body.classList.toggle("omni-reduced-motion", !!prefs.reducedMotion);
    document.body.classList.toggle("omni-compact", !!prefs.compactCards);

    const scaleMap = { small: "14px", normal: "15.5px", large: "17px" };
    document.documentElement.style.fontSize = scaleMap[prefs.fontScale] || "15.5px";

    // Sync checkboxes & inputs across BOTH Quick Settings modal and Advanced Settings tab
    const syncCheck = (id, val) => { if ($(id)) $(id).checked = !!val; };
    const syncVal = (id, val) => { if ($(id)) $(id).value = val; };

    syncCheck("qsTaskbar", prefs.showTaskbar);
    syncCheck("qsPopupBar", prefs.showPopupBar);
    syncCheck("qsReducedMotion", prefs.reducedMotion);
    syncCheck("qsCompact", prefs.compactCards);
    syncCheck("qsSound", prefs.soundEffects);
    syncVal("qsFontScale", prefs.fontScale);

    syncCheck("setTaskbarOn", prefs.showTaskbar);
    syncCheck("setPopupBarOn", prefs.showPopupBar);
    syncCheck("setReducedMotionOn", prefs.reducedMotion);
    syncCheck("setCompactOn", prefs.compactCards);
    syncVal("setFontScale", prefs.fontScale);

    syncCheck("setAutoMailSignup", prefs.autoMailOnSignup);
    syncCheck("setAutoResendOn", prefs.autoResendEnabled);
    syncCheck("setHoldEmailAlert", prefs.holdAlertEmail);
    syncVal("setResendCooldown", prefs.autoResendCooldownSec);
    syncVal("setResendMaxRetry", prefs.autoResendMaxRetries);
    syncVal("setSmtpHost", prefs.smtpHost);
    syncVal("setSmtpPort", prefs.smtpPort);
    syncVal("setSmtpEnc", prefs.smtpEnc);
    syncVal("setSmtpFrom", prefs.smtpFrom);

    document.querySelectorAll("#oauthProviderSettings input[data-oauth-p]").forEach((cb) => {
      cb.checked = prefs.oauthProviders[cb.dataset.oauthP] !== false;
    });
  }

  // 2) SMART POPUP BAR (পপআপ বার)
  function showPopupBar({ icon = "👽", title = "অমনিওয়ার্ক নোটিশ", text = "", ctaLabel = "", onCta = null } = {}) {
    const prefs = loadPrefs();
    if (!prefs.showPopupBar) return;
    const bar = $("omniPopupBar");
    if (!bar) return;
    if ($("popupBarIcon")) $("popupBarIcon").textContent = icon;
    if ($("popupBarTitle")) $("popupBarTitle").textContent = title;
    if ($("popupBarText")) $("popupBarText").textContent = text;
    const btn = $("popupBarCtaBtn");
    if (btn) {
      if (ctaLabel) {
        btn.textContent = ctaLabel;
        btn.classList.remove("hidden");
        btn.onclick = () => {
          if (typeof onCta === "function") onCta();
          bar.classList.add("hidden");
        };
      } else {
        btn.classList.add("hidden");
      }
    }
    bar.classList.remove("hidden");
  }

  // 3) INTERACTIVE SYSTEM DIALOG BAR (ডায়ালগ বার)
  let dialogConfirmCb = null;
  function openDialog({ title = "💬 সিস্টেম ডায়ালগ", message = "", confirmText = "ঠিক আছে", cancelText = "বন্ধ করো", showInput = false, inputPlaceholder = "আপনার বার্তা বা নির্দেশ লিখুন...", onConfirm = null } = {}) {
    const bar = $("omniDialogBar");
    if (!bar) return;
    if ($("dialogBarTitle")) $("dialogBarTitle").textContent = title;
    if ($("dialogBarMsg")) $("dialogBarMsg").textContent = message;
    if ($("dialogBarConfirmBtn")) $("dialogBarConfirmBtn").textContent = confirmText;
    if ($("dialogBarCancelBtn")) $("dialogBarCancelBtn").textContent = cancelText;
    const inp = $("dialogBarInput");
    if (inp) {
      inp.value = "";
      inp.placeholder = inputPlaceholder;
      inp.classList.toggle("hidden", !showInput);
    }
    dialogConfirmCb = onConfirm;
    bar.classList.remove("hidden");
    if (showInput && inp) setTimeout(() => inp.focus(), 40);
  }

  function closeDialog() {
    $("omniDialogBar")?.classList.add("hidden");
    dialogConfirmCb = null;
  }

  // 4) TASK BAR ACTIVE SYNC & LIVE BANGLADESH CLOCK
  function syncTaskbarActive(tabName) {
    document.querySelectorAll("#omniTaskbar .tb-app-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tbTab === tabName);
    });
  }

  function startTaskbarClock() {
    const tick = () => {
      const el = $("tbClockVal");
      if (!el) return;
      try {
        el.textContent = new Date().toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
      } catch {
        el.textContent = new Date().toTimeString().slice(0, 5);
      }
    };
    tick();
    setInterval(tick, 15000);
  }

  function collectSettingsFromTab() {
    const prefs = loadPrefs();
    prefs.showTaskbar = !!$("setTaskbarOn")?.checked;
    prefs.showPopupBar = !!$("setPopupBarOn")?.checked;
    prefs.reducedMotion = !!$("setReducedMotionOn")?.checked;
    prefs.compactCards = !!$("setCompactOn")?.checked;
    prefs.fontScale = $("setFontScale")?.value || "normal";

    prefs.autoMailOnSignup = !!$("setAutoMailSignup")?.checked;
    prefs.autoResendEnabled = !!$("setAutoResendOn")?.checked;
    prefs.holdAlertEmail = !!$("setHoldEmailAlert")?.checked;
    prefs.autoResendCooldownSec = Math.max(15, Number($("setResendCooldown")?.value) || 60);
    prefs.autoResendMaxRetries = Math.max(1, Number($("setResendMaxRetry")?.value) || 5);
    prefs.smtpHost = ($("setSmtpHost")?.value || "smtp.gmail.com").trim();
    prefs.smtpPort = Number($("setSmtpPort")?.value) || 587;
    prefs.smtpEnc = $("setSmtpEnc")?.value || "tls";
    prefs.smtpFrom = ($("setSmtpFrom")?.value || "no-reply@omniwork.local").trim();

    document.querySelectorAll("#oauthProviderSettings input[data-oauth-p]").forEach((cb) => {
      prefs.oauthProviders[cb.dataset.oauthP] = cb.checked;
    });
    return prefs;
  }

  function exportAllSettingsJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      uiAndMailSettings: loadPrefs(),
      notifications: loadNotifications(),
      theme: document.documentElement.dataset.theme || "alien-classic"
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "omniwork_all_settings_backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("📥 সব সেটিংস JSON ব্যাকআপ ডাউনলোড হয়েছে!");
  }

  function bindAll() {
    const prefs = loadPrefs();
    applyPrefs(prefs);
    renderNotifications();
    startTaskbarClock();

    // Hook into window.switchTab so Task Bar stays synced with active tab
    if (typeof root.switchTab === "function") {
      const origSwitch = root.switchTab;
      root.switchTab = function (tabName) {
        origSwitch(tabName);
        syncTaskbarActive(tabName);
      };
    }

    // Header Bar: Notification Popup Toggle
    $("hdrNotifBtn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      $("notifPopupPanel")?.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      const p = $("notifPopupPanel");
      if (p && !p.classList.contains("hidden") && !p.contains(e.target) && e.target !== $("hdrNotifBtn")) {
        p.classList.add("hidden");
      }
    });
    $("notifMarkAllBtn")?.addEventListener("click", () => {
      const list = loadNotifications().map((n) => ({ ...n, unread: false }));
      saveNotifications(list);
      toast("সব নোটিফিকেশন পড়া হয়েছে ✓");
    });
    $("notifClearBtn")?.addEventListener("click", () => {
      saveNotifications([]);
      toast("নোটিফিকেশন তালিকা পরিষ্কার করা হয়েছে।");
    });

    // Header Bar & Task Bar: Quick Settings Modal
    const openQuickSettings = () => {
      applyPrefs(loadPrefs());
      $("quickSettingsModal")?.classList.remove("hidden");
    };
    $("hdrQuickSettingsBtn")?.addEventListener("click", openQuickSettings);
    $("tbQuickSettingsBtn")?.addEventListener("click", openQuickSettings);

    // Quick Settings Live Checkboxes
    ["qsTaskbar", "qsPopupBar", "qsReducedMotion", "qsCompact", "qsSound", "qsFontScale"].forEach((id) => {
      $(id)?.addEventListener("change", () => {
        const cur = loadPrefs();
        cur.showTaskbar = !!$("qsTaskbar")?.checked;
        cur.showPopupBar = !!$("qsPopupBar")?.checked;
        cur.reducedMotion = !!$("qsReducedMotion")?.checked;
        cur.compactCards = !!$("qsCompact")?.checked;
        cur.soundEffects = !!$("qsSound")?.checked;
        cur.fontScale = $("qsFontScale")?.value || "normal";
        savePrefs(cur);
        toast("⚙️ কুইক সেটিংস সাথে সাথে আপডেট হয়েছে!");
      });
    });

    // Header Bar & Task Bar: Interactive Dialog Bar launcher
    const launchQuickDialog = () => {
      openDialog({
        title: "💬 কুইক ডায়ালগ ও সাপোর্ট বার",
        message: "সরাসরি কোনো নোট, সাপোর্ট টিকেট বা Hermes AI প্রশ্ন পাঠাতে নিচে লিখুন:",
        showInput: true,
        inputPlaceholder: "যেমন: আমার অ্যাকাউন্ট হোল্ড চেক করো অথবা নতুন গিগ আইডিয়া দাও...",
        confirmText: "🪽 Hermes-এ পাঠাও ও সেভ করো",
        cancelText: "বন্ধ করো",
        onConfirm: (val) => {
          const txt = (val || "").trim();
          if (!txt) return;
          pushNotification("💬 নতুন ডায়ালগ মেসেজ", txt, "accounts");
          const fab = $("hermesFabBtn");
          const drawer = $("hermesDrawer");
          if (drawer && drawer.classList.contains("hidden")) fab?.click();
          if ($("hermesPromptInput")) {
            $("hermesPromptInput").value = txt;
            $("hermesChatForm")?.dispatchEvent(new Event("submit", { cancelable: true }));
          }
          toast("💬 ডায়ালগ বার্তা পাঠানো হয়েছে!");
        }
      });
    };
    $("hdrDialogBtn")?.addEventListener("click", launchQuickDialog);
    $("tbDialogBtn")?.addEventListener("click", launchQuickDialog);

    // Dialog Bar Buttons
    $("dialogBarCancelBtn")?.addEventListener("click", closeDialog);
    $("dialogBarCloseX")?.addEventListener("click", closeDialog);
    $("dialogBarConfirmBtn")?.addEventListener("click", () => {
      const val = $("dialogBarInput")?.value || "";
      const cb = dialogConfirmCb;
      closeDialog();
      if (typeof cb === "function") cb(val);
    });

    // Popup Bar Close
    $("popupBarCloseBtn")?.addEventListener("click", () => {
      $("omniPopupBar")?.classList.add("hidden");
      sessionStorage.setItem("omniwork_popup_closed", "1");
    });

    // Save Extended Missing Settings in tab-hosting
    $("saveExtendedSettingsBtn")?.addEventListener("click", () => {
      const p = collectSettingsFromTab();
      savePrefs(p);
      pushNotification("⚙️ সব সেটিংস সেভ হয়েছে", `SMTP (${p.smtpHost}:${p.smtpPort}), অটো-রিসেন্ড (${p.autoResendCooldownSec}s) ও UI সেটিংস সংরক্ষিত।`, "hosting");
      toast("✅ সব UI, SMTP অটো-মেইল, অটো-রিসেন্ড ও OAuth সেটিংস সেভ হয়েছে!");
    });
    $("exportSettingsJsonBtn")?.addEventListener("click", exportAllSettingsJson);
    $("resetDemoDataBtn")?.addEventListener("click", () => {
      openDialog({
        title: "⚠️ লোকাল ডেমো ডাটা রিসেট করবেন?",
        message: "এটি করলে ব্রাউজারের লোকাল সেভ করা ডেমো ডাটা নতুন করে ফ্রেশ স্টার্ট হবে (আসল GitHub/SQLite সার্ভারের ডাটা নিরাপদ থাকবে)।",
        confirmText: "হ্যাঁ, ফ্রেশ রিসেট করো",
        cancelText: "বাতিল",
        onConfirm: () => {
          localStorage.removeItem("omniwork_live_marketplace_db_v51");
          localStorage.removeItem("omniwork_live_session_user_id_v51");
          toast("🔄 ডেমো ডাটা রিসেট হয়েছে — পেজ রিলোড হচ্ছে...");
          setTimeout(() => location.reload(), 600);
        }
      });
    });

    // Show welcoming Alien Classic Popup Bar once per session if enabled
    if (prefs.showPopupBar && sessionStorage.getItem("omniwork_popup_closed") !== "1") {
      setTimeout(() => {
        showPopupBar({
          icon: "👽",
          title: "অমনিওয়ার্ক এরিনা v5.3 প্রস্তুত!",
          text: "এলিয়েন ক্লাসিক ডিজাইন, সব অ্যাকাউন্ট (Apple/Microsoft/Google/GitHub), মালিকের প্রফিট হাব ও Hermes AI চালু আছে।",
          ctaLabel: "👤 অ্যাকাউন্ট খুলুন",
          onCta: () => root.switchTab && root.switchTab("accounts")
        });
      }, 900);
    }
  }

  root.OmniShell = {
    openDialog,
    closeDialog,
    showPopupBar,
    pushNotification,
    loadPrefs,
    savePrefs,
    exportAllSettingsJson,
    openNotifTab: (id, tab) => {
      const list = loadNotifications().map((n) => (n.id === id ? { ...n, unread: false } : n));
      saveNotifications(list);
      $("notifPopupPanel")?.classList.add("hidden");
      if (typeof root.switchTab === "function") root.switchTab(tab);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindAll);
  } else {
    bindAll();
  }
})(window);
