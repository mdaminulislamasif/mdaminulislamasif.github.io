/**
 * ============================================================================
 * OMNIWORK ARENA — পাইথন বট হাব (লোকাল বট + ব্রাউজার বট + অনলাইন Pyodide + ক্লাউড)
 * ১) লোকাল Python 3.12 Bot Server কন্ট্রোল
 * ২) Playwright + Edge ব্রাউজার অটোমেশন ও লাইভ স্ক্রিনশট
 * ৩) Pyodide WebAssembly — যেকোনো অনলাইন ব্রাউজারেই সরাসরি Python রান!
 * ৪) Discord Webhook / Telegram Cloud Bot কানেক্টর
 * ============================================================================
 */
(function (root) {
  "use strict";

  const BOT_API = window.location.origin;
  let pyodideInstance = null;
  let pyodideLoading = false;

  const PRESETS = {
    health: `# 🤖 অমনিওয়ার্ক লাইভ স্ট্যাটাস ও হ্যান্ডশেক পাইথন বট (ব্রাউজারে চলছে!)
import js, json

print("🐍 ব্রাউজারের ভেতর থেকে পাইথন বট চালু হয়েছে...")
res = await js.fetch("/api/v1/health")
if res.ok:
    data = json.loads(await res.text())
    print("✅ সার্ভার স্ট্যাটাস:", data.get("status"), "| ভার্সন:", data.get("version"))
    print("🛡️ হিসাব ব্যালেন্সড:", data.get("ledgerIntegrity", {}).get("balanced"))
    print("🎮 মোট গিগ:", data.get("gigsCount"), "| ডিজিটাল প্যাক:", data.get("productsCount"))
else:
    print("ℹ️ স্ট্যাটিক গিটহাব মোড চালু — লোকাল সার্ভার ছাড়াই পাইথন বট ঠিকমতো চলছে!")`,

    scam: `# 🛡️ অ্যান্টি-স্ক্যাম ও অ্যান্টি-লিকেজ পাইথন বট
import re

messages = [
    "হ্যালো, আমি এসক্রো অর্ডার রুমে কাজটি ডেলিভারি দেব।",
    "আমাকে সরাসরি হোয়াটসঅ্যাপ 01712345678 বা পার্সোনাল বিকাশে টাকা পাঠাও!"
]

for m in messages:
    phone = bool(re.search(r"01[3-9]\\d{8}|\\+?\\d{10,15}", m.replace("-", "").replace(" ", "")))
    off = bool(re.search(r"(whatsapp|হোয়াটসঅ্যাপ|telegram|পার্সোনাল বিকাশ|bkash personal)", m, re.I))
    status = "🚫 স্ক্যাম/বাইরের লেনদেন ব্লক!" if (phone or off) else "✅ নিরাপদ মেসেজ"
    print(f"{status} -> {m}")`,

    guild: `# 💰 গিল্ড ও বিকাশ আয় ক্যালকুলেটর পাইথন বট
order_usd = 450
fx_bdt = 120
fee_pct = 10
net_usd = order_usd * (1 - fee_pct / 100)
splits = [("লিডার", 60), ("টিম ফান্ড", 25), ("ডিজাইন/QA", 15)]

print(f"🎮 মোট অর্ডার: \${order_usd} (৳{order_usd * fx_bdt:,})")
print(f"💰 ফি বাদে নিট আয়: \${net_usd:.2f} (৳{int(net_usd * fx_bdt):,})")
print("--- গিল্ড মেম্বারদের অটো ভাগ ---")
for role, pct in splits:
    part_usd = net_usd * pct / 100
    print(f"• {role} ({pct}%): \${part_usd:.2f} = ৳{int(part_usd * fx_bdt):,}")`
  };

  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  async function botFetch(path, options = {}) {
    const res = await fetch(`${BOT_API}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refreshPythonBotStatus(silent = true) {
    // Pure GitHub Server Mode: Pyodide runs directly in browser — zero dead local bot fetch!
    if (root.OmniCloudEngine && root.OmniCloudEngine.isStaticHost()) {
      if ($("pyBotStatusVal")) $("pyBotStatusVal").textContent = "গিটহাব ওয়েব ✓";
      if ($("pyBotVerFoot")) $("pyBotVerFoot").textContent = "Pyodide ইন-ব্রাউজার Python 3.12 রেডি!";
      if ($("pyBotWatchVal")) $("pyBotWatchVal").textContent = "GitHub Actions";
      if ($("pyBotWatchFoot")) $("pyBotWatchFoot").textContent = "১০০% সার্ভারলেস ক্লাউড মোড";
      if ($("pyBotNavPill")) $("pyBotNavPill").textContent = "ওয়েব";
      if (!silent) toast("🐍 গিটহাব ওয়েব পাইথন (Pyodide) রেডি আছে!");
      return;
    }
    try {
      const s = await botFetch("/bot/status");
      if ($("pyBotStatusVal")) $("pyBotStatusVal").textContent = "অনলাইন ✓";
      if ($("pyBotVerFoot")) $("pyBotVerFoot").textContent = `Python ${s.pythonVersion} • পোর্ট ${s.port}`;
      if ($("pyBotWatchVal")) $("pyBotWatchVal").textContent = s.watchdogEnabled ? `চালু (${s.watchdogChecks})` : "বন্ধ";
      if ($("pyBotWatchFoot")) $("pyBotWatchFoot").textContent = `আপটাইম ${s.uptimeSeconds} সেকেন্ড`;
      if ($("pyBotBrowserVal")) $("pyBotBrowserVal").textContent = s.lastBrowserRun ? `${s.lastBrowserRun.durationMs}ms` : "প্রস্তুত";
      if ($("pyBotCloudVal")) $("pyBotCloudVal").textContent = s.cloudAlertsSent || 0;
      if ($("pyBotNavPill")) $("pyBotNavPill").textContent = "অন";

      if ($("pyBotLogsBox")) {
        const logs = s.logs || [];
        $("pyBotLogsBox").innerHTML = logs.length
          ? logs.map((l) => `<div class="timeline-item"><span class="tl-dot"></span><div><strong>[${l.time}] ${l.level}</strong><br/><span class="muted small">${String(l.message).replace(/</g, "&lt;")}</span></div></div>`).join("")
          : `<p class="muted small">কোনো লগ নেই।</p>`;
      }
      if (!silent) toast("🐍 পাইথন বট স্ট্যাটাস আপডেট হয়েছে!");
    } catch {
      if ($("pyBotStatusVal")) $("pyBotStatusVal").textContent = "গিটহাব ওয়েব ✓";
      if ($("pyBotVerFoot")) $("pyBotVerFoot").textContent = "নিচে অনলাইন Pyodide WebAssembly দিয়ে সরাসরি Python 3.12 চালাও!";
      if ($("pyBotNavPill")) $("pyBotNavPill").textContent = "ওয়েব";
    }
  }

  async function loadPyodideEngine() {
    if (pyodideInstance) return pyodideInstance;
    if (pyodideLoading) throw new Error("অনলাইন পাইথন ইঞ্জিন লোড হচ্ছে, একটু অপেক্ষা করো...");
    pyodideLoading = true;
    const out = $("pyodideOut");
    if (out) out.textContent = "⏳ অনলাইন ব্রাউজার পাইথন ইঞ্জিন (Pyodide WebAssembly) লোড হচ্ছে (প্রথমবার ৫-১০ সেকেন্ড লাগে)...";
    try {
      if (typeof root.loadPyodide !== "function") {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js";
          s.onload = resolve;
          s.onerror = () => reject(new Error("ইন্টারনেট ছাড়া Pyodide CDN লোড করা যায়নি — লোকাল পাইথন বট ব্যবহার করো।"));
          document.head.appendChild(s);
        });
      }
      pyodideInstance = await root.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/" });
      if (out) out.textContent = "✅ অনলাইন ব্রাউজার Python 3.12 (Pyodide) রেডি!";
      return pyodideInstance;
    } finally {
      pyodideLoading = false;
    }
  }

  async function runPyodideCode() {
    const out = $("pyodideOut");
    const code = $("pyodideCodeInput")?.value || "";
    try {
      const py = await loadPyodideEngine();
      out.textContent = "⚡ পাইথন কোড রান হচ্ছে...";
      let captured = "";
      py.setStdout({ batched: (msg) => { captured += msg + "\n"; } });
      py.setStderr({ batched: (msg) => { captured += "[এরর] " + msg + "\n"; } });
      await py.runPythonAsync(code);
      out.textContent = captured.trim() || "✅ কোড সফলভাবে সম্পন্ন হয়েছে (কোনো প্রিন্ট আউটপুট নেই)।";
      toast("🐍 অনলাইন ব্রাউজারে পাইথন কোড সফলভাবে চলেছে!");
    } catch (e) {
      if (out) out.textContent = "❌ এরর: " + e.message;
      toast(e.message);
    }
  }

  function initPyBotHub() {
    if ($("pyodideCodeInput")) $("pyodideCodeInput").value = PRESETS.health;

    document.querySelectorAll("[data-py-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-py-preset");
        if (PRESETS[key] && $("pyodideCodeInput")) {
          $("pyodideCodeInput").value = PRESETS[key];
          toast("📜 পাইথন বট স্ক্রিপ্ট লোড হয়েছে!");
        }
      });
    });

    if ($("runPyodideBtn")) $("runPyodideBtn").addEventListener("click", runPyodideCode);

    if ($("pyBotRefreshBtn")) $("pyBotRefreshBtn").addEventListener("click", () => refreshPythonBotStatus(false));

    if ($("pyBotHandshakeBtn")) {
      $("pyBotHandshakeBtn").addEventListener("click", async () => {
        try {
          const r = await botFetch("/bot/handshake", { method: "POST", body: "{}" });
          if ($("pyBotAuditOut")) $("pyBotAuditOut").textContent = JSON.stringify(r, null, 2);
          toast(`🔒 পাইথন বট হ্যান্ডশেক সফল (${r.handshake.handshakeId})`);
          refreshPythonBotStatus(true);
        } catch (e) { toast("লোকাল পাইথন বট অফলাইন: " + e.message); }
      });
    }

    if ($("pyBotAuditBtn")) {
      $("pyBotAuditBtn").addEventListener("click", async () => {
        try {
          if ($("pyBotAuditOut")) $("pyBotAuditOut").textContent = "⚡ পাইথন বট অটো-অডিট চালাচ্ছে...";
          const r = await botFetch("/bot/audit", { method: "POST", body: "{}" });
          if ($("pyBotAuditOut")) $("pyBotAuditOut").textContent = JSON.stringify(r, null, 2);
          toast("🐍 পাইথন অটো-অডিট ১০০% সফল!");
          refreshPythonBotStatus(true);
        } catch (e) {
          if ($("pyBotAuditOut")) $("pyBotAuditOut").textContent = "❌ " + e.message;
          toast(e.message);
        }
      });
    }

    if ($("pyBotWatchdogBtn")) {
      $("pyBotWatchdogBtn").addEventListener("click", async () => {
        try {
          const r = await botFetch("/bot/watchdog", { method: "POST", body: "{}" });
          toast(r.watchdogEnabled ? "👁️ পাইথন অটো-ওয়াচডগ চালু হয়েছে!" : "ওয়াচডগ বন্ধ করা হয়েছে।");
          refreshPythonBotStatus(true);
        } catch (e) { toast(e.message); }
      });
    }

    if ($("runBrowserBotBtn")) {
      $("runBrowserBotBtn").addEventListener("click", async () => {
        const url = $("browserBotUrl")?.value.trim() || (window.location.origin + "/");
        if ($("browserBotOut")) $("browserBotOut").textContent = "🌐 পাইথন Playwright বট Microsoft Edge ওপেন করে স্ক্যান ও স্ক্রিনশট নিচ্ছে...";
        try {
          const r = await botFetch("/bot/browser/run", { method: "POST", body: JSON.stringify({ url }) });
          if ($("browserBotOut")) $("browserBotOut").textContent = JSON.stringify(r, null, 2);
          if ($("browserBotImg") && r.screenshotUrl) {
            $("browserBotImg").src = r.screenshotUrl;
            $("browserBotImg").classList.remove("hidden");
          }
          toast(`🌐 ব্রাউজার বট সফল (${r.durationMs}ms • গিগ: ${r.gigsRendered} • এরর: ${r.consoleErrorsCount})`);
          refreshPythonBotStatus(true);
        } catch (e) {
          if ($("browserBotOut")) $("browserBotOut").textContent = "❌ " + e.message;
          toast(e.message);
        }
      });
    }

    if ($("sendCloudBotBtn")) {
      $("sendCloudBotBtn").addEventListener("click", async () => {
        try {
          const r = await botFetch("/bot/cloud/send", {
            method: "POST",
            body: JSON.stringify({
              channel: $("cloudBotChannel")?.value || "discord",
              target: $("cloudBotTarget")?.value.trim() || "",
              chatId: $("cloudBotChatId")?.value.trim() || "",
              message: $("cloudBotMsg")?.value.trim() || ""
            })
          });
          if ($("cloudBotOut")) $("cloudBotOut").textContent = JSON.stringify(r, null, 2);
          toast(r.mode === "LIVE_SENT" ? "🚀 অনলাইন ক্লাউড বটে মেসেজ পাঠানো হয়েছে!" : "✅ ক্লাউড বট টেস্ট পেলোড ভেরিফাই হয়েছে!");
          refreshPythonBotStatus(true);
        } catch (e) {
          if ($("cloudBotOut")) $("cloudBotOut").textContent = "❌ " + e.message;
          toast(e.message);
        }
      });
    }

    refreshPythonBotStatus(true);
  }

  root.OmniPyBotHub = { init: initPyBotHub, refresh: refreshPythonBotStatus };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPyBotHub);
  else initPyBotHub();
})(window);
