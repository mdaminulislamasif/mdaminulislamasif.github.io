/**
 * ============================================================================
 * OMNIWORK ARENA — DIGITAL FORENSICS, INTEGRITY & DEFENSIVE HARDENING LAB
 * File: forensics-hardening-tools.js (v7.4.0)
 * 100% Pure GitHub Server • Zero-Eval • Zero-IP • 100% Blue-Team & Defensive
 *
 * Adds Sub-tab 7 inside #tab-sql-studio:
 *  1) Local File Integrity & Magic-Byte Header Verifier (Hashdeep / SHA-256 / SHA-512)
 *  2) Defensive YARA-Style Rule Syntax Validator & Own-Code Secret/Leak Scanner
 *  3) SOC / Server Log Forensics Analyzer (Nginx / MySQL / OmniWork logs)
 *  4) Interactive Lynis-Style 12-Point Server Hardening Checklist (0-100% + Report Export)
 *  5) Safe Dev/Sysadmin CLI Reference (VS Code, PowerShell, Tailscale, Lynis, YARA)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);
  const copy = (txt, lbl) => {
    if (root.OmniDevTools && typeof root.OmniDevTools.copyText === "function") {
      root.OmniDevTools.copyText(txt, lbl);
    }
  };

  const HARDENING_KEY = "omniwork_hardening_checklist_v74";

  // ==================== 1. LOCAL FILE INTEGRITY & MAGIC-BYTE VERIFIER ====================
  function detectMagicSignature(bytes) {
    if (!bytes || !bytes.length) return "Empty File (0 bytes)";
    const hex = Array.from(bytes.slice(0, 8))
      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
      .join(" ");
    if (hex.startsWith("89 50 4E 47")) return `PNG Image (${hex})`;
    if (hex.startsWith("FF D8 FF")) return `JPEG Image (${hex})`;
    if (hex.startsWith("25 50 44 46")) return `PDF Document (${hex})`;
    if (hex.startsWith("50 4B 03 04")) return `ZIP / DOCX / APK Archive (${hex})`;
    if (hex.startsWith("7F 45 4C 46")) return `Linux ELF Binary (${hex})`;
    if (hex.startsWith("4D 5A")) return `Windows PE/MZ Executable (${hex})`;
    if (hex.startsWith("1F 8B")) return `GZIP Compressed Archive (${hex})`;
    if (hex.startsWith("53 51 4C 69")) return `SQLite 3 Database (${hex})`;
    return `UTF-8 Text / Generic Binary (${hex})`;
  }

  let lastFileSha256 = "";

  async function inspectLocalFile() {
    const inp = $("forFileInput");
    const out = $("forFileResult");
    const cmpOut = $("forFileCompareOut");
    if (!inp || !out) return;
    const file = inp.files && inp.files[0];
    if (!file) {
      out.textContent = "আগে আপনার পিসি থেকে যেকোনো একটি ফাইল সিলেক্ট করুন (১০০% লোকাল — কোথাও আপলোড হয় না)।";
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      out.textContent = "⚠️ ব্রাউজার মেমোরি নিরাপদ রাখতে ৫০ MB-এর ছোট ফাইল সিলেক্ট করুন।";
      return;
    }

    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const magic = detectMagicSignature(bytes);
      let sha256 = "(HTTPS-এ Web Crypto পূর্ণ হ্যাশ সক্রিয় হবে)";
      let sha512 = "(HTTPS প্রয়োজন)";

      if (window.crypto && window.crypto.subtle) {
        const d256 = await window.crypto.subtle.digest("SHA-256", buf);
        sha256 = Array.from(new Uint8Array(d256)).map((b) => b.toString(16).padStart(2, "0")).join("");
        const d512 = await window.crypto.subtle.digest("SHA-512", buf);
        sha512 = Array.from(new Uint8Array(d512)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      lastFileSha256 = sha256;

      out.textContent =
        `📄 ফাইল: ${file.name}\n` +
        `📏 সাইজ: ${file.size.toLocaleString()} bytes (${(file.size / 1024).toFixed(2)} KB)\n` +
        `🧬 Magic Header: ${magic}\n` +
        `🔐 SHA-256: ${sha256}\n` +
        `🔐 SHA-512: ${sha512.slice(0, 64)}...`;

      compareFileChecksum();
      if (cmpOut && !$("forExpectedHash")?.value.trim()) {
        cmpOut.innerHTML = `<span class="pill pill-green">✅ লোকাল ফাইল ইন্টিগ্রিটি বিশ্লেষণ সম্পন্ন</span>`;
      }
      toast("🔬 লোকাল ফাইলের Magic Header ও SHA-256 যাচাই হয়েছে!");
    } catch (e) {
      out.textContent = `❌ ফাইল পড়তে সমস্যা: ${e.message}`;
    }
  }

  function compareFileChecksum() {
    const exp = String($("forExpectedHash")?.value || "").trim().toLowerCase();
    const out = $("forFileCompareOut");
    if (!out || !exp || !lastFileSha256 || lastFileSha256.startsWith("(")) return;
    const match = lastFileSha256.toLowerCase() === exp;
    out.innerHTML = match
      ? `<span class="pill pill-green">✅ SHA-256 হুবহু মিলেছে — ফাইলটি নিরাপদ ও অপরিবর্তিত!</span>`
      : `<span class="pill pill-red">🚨 চেকসাম মেলেনি — ফাইলটি পরিবর্তিত বা ক্ষতিগ্রস্ত হতে পারে!</span>`;
  }

  // ==================== 2. DEFENSIVE YARA RULE VALIDATOR & OWN-CODE LEAK SCANNER ====================
  const YARA_PRESETS = {
    secret_leak: {
      rule: `rule Detect_Accidental_Secret_Leak {\n  meta:\n    author = "OmniWork BlueTeam"\n    purpose = "Prevent committing API keys or tokens"\n  strings:\n    $gh_pat = "ghp_"\n    $aws_key = "AKIA"\n    $priv_key = "BEGIN PRIVATE KEY"\n  condition:\n    any of them\n}`,
      sample: `// Config review sample\nconst appName = "OmniWork Arena";\n// Accidental token check:\nconst leaked = "ghp_ExamplePlaceholderToken123456";`
    },
    unsafe_web: {
      rule: `rule Detect_Unsafe_Frontend_Sink {\n  meta:\n    author = "OmniWork AppSec"\n    purpose = "Audit own JS/HTML for XSS sinks"\n  strings:\n    $s1 = "outerHTML ="\n    $s2 = "innerHTML ="\n    $s3 = "<script>"\n  condition:\n    any of them\n}`,
      sample: `function renderBio(txt) {\n  el.textContent = txt;\n  // Old legacy code check:\n  el.innerHTML = userBio;\n}`
    }
  };

  function loadYaraPreset(key) {
    const p = YARA_PRESETS[key];
    if (!p) return;
    if ($("forYaraRuleInput")) $("forYaraRuleInput").value = p.rule;
    if ($("forYaraSampleInput")) $("forYaraSampleInput").value = p.sample;
    runDefensiveYaraCheck();
  }

  function runDefensiveYaraCheck() {
    const ruleTxt = String($("forYaraRuleInput")?.value || "");
    const sampleTxt = String($("forYaraSampleInput")?.value || "");
    const out = $("forYaraOutput");
    if (!out) return;

    const ruleNameM = ruleTxt.match(/\brule\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\{/);
    const hasStrings = /\bstrings\s*:/i.test(ruleTxt);
    const hasCond = /\bcondition\s*:/i.test(ruleTxt);

    if (!ruleNameM || !hasCond) {
      out.innerHTML = `<div class="hold-banner" style="margin:0;">❌ YARA সিনট্যাক্স ত্রুটি: <code>rule Name { strings: ... condition: ... }</code> স্ট্রাকচার থাকতে হবে।</div>`;
      return;
    }

    const stringDefs = [];
    const rx = /(\$[a-zA-Z0-9_]+)\s*=\s*"([^"]+)"/g;
    let m;
    while ((m = rx.exec(ruleTxt)) !== null) {
      stringDefs.push({ id: m[1], needle: m[2] });
    }

    const matched = stringDefs.filter((s) => sampleTxt.includes(s.needle));
    const requireAll = /\ball\s+of\s+them\b/i.test(ruleTxt);
    const triggered = requireAll ? matched.length === stringDefs.length && stringDefs.length > 0 : matched.length > 0;

    out.innerHTML =
      `<div class="list-row">` +
      `<div><strong>📜 Rule: <code>${esc(ruleNameM[1])}</code></strong> ` +
      `<span class="pill pill-green">সিনট্যাক্স বৈধ ✓</span> ` +
      `<span class="pill ${triggered ? "pill-warn" : "pill-green"}">${triggered ? `⚠️ ${matched.length}টি প্যাটার্ন শনাক্ত` : "✅ কোনো ঝুঁকিপূর্ণ প্যাটার্ন নেই"}</span>` +
      `<div class="small muted" style="margin-top:4px;">পরীক্ষিত সিগনেচার: ${stringDefs.length}টি${hasStrings ? "" : " (strings ব্লক খালি)"}${matched.length ? " • ম্যাচ: " + matched.map((x) => `${x.id} ("${esc(x.needle)}")`).join(", ") : ""}</div>` +
      `</div></div>`;
  }

  // ==================== 3. SOC / SERVER LOG FORENSICS ANALYZER ====================
  function runLogForensics() {
    const raw = String($("forLogInput")?.value || "").trim();
    const out = $("forLogOutput");
    if (!out) return;
    if (!raw) {
      out.innerHTML = `<p class="small muted">লগ পেস্ট করে <strong>🔍 লগ বিশ্লেষণ করো</strong> চাপুন।</p>`;
      return;
    }

    const lines = raw.split(/\r?\n/).filter((l) => l.trim());
    let errCnt = 0;
    let warnCnt = 0;
    let http4xx = 0;
    let http5xx = 0;
    let authFail = 0;
    const flagged = [];

    lines.forEach((line, idx) => {
      const upper = line.toUpperCase();
      const isErr = /\b(ERROR|FATAL|CRITICAL|EXCEPTION)\b/.test(upper);
      const isWarn = /\b(WARN|WARNING)\b/.test(upper);
      const is4xx = /\b(401|403|404|429)\b/.test(line);
      const is5xx = /\b(500|502|503|504)\b/.test(line);
      const isAuth = /(FAILED LOGIN|UNAUTHORIZED|INVALID TOKEN|DUPLICATE TRXID)/i.test(line);

      if (isErr) errCnt++;
      if (isWarn) warnCnt++;
      if (is4xx) http4xx++;
      if (is5xx) http5xx++;
      if (isAuth) authFail++;
      if (isErr || is5xx || isAuth) {
        flagged.push(`লাইন ${idx + 1}: ${line.slice(0, 140)}`);
      }
    });

    out.innerHTML =
      `<div class="row-actions" style="gap:6px;margin-bottom:8px;flex-wrap:wrap;">` +
      `<span class="pill pill-green">মোট লাইন: ${lines.length}</span>` +
      `<span class="pill ${errCnt ? "pill-red" : "pill-green"}">ERROR: ${errCnt}</span>` +
      `<span class="pill ${warnCnt ? "pill-warn" : "pill-green"}">WARN: ${warnCnt}</span>` +
      `<span class="pill ${http4xx ? "pill-warn" : "pill-green"}">HTTP 4xx: ${http4xx}</span>` +
      `<span class="pill ${http5xx ? "pill-red" : "pill-green"}">HTTP 5xx: ${http5xx}</span>` +
      `<span class="pill ${authFail ? "pill-red" : "pill-green"}">Auth/Fraud Alert: ${authFail}</span>` +
      `</div>` +
      (flagged.length
        ? `<pre class="code-box" style="white-space:pre-wrap;max-height:150px;overflow:auto;">${esc(flagged.slice(0, 15).join("\n"))}</pre>`
        : `<div class="easy-tip-bar" style="margin:0;">✅ এই লগে কোনো ক্রিটিক্যাল ERROR, 5xx বা Auth Alert পাওয়া যায়নি।</div>`);
  }

  // ==================== 4. INTERACTIVE LYNIS-STYLE SERVER HARDENING CHECKLIST ====================
  const HARDENING_ITEMS = [
    { id: "h_https", title: "HTTPS + HSTS (TLS 1.2/1.3) বাধ্যতামূলক করা হয়েছে", pts: 10 },
    { id: "h_csp", title: "Content-Security-Policy (CSP) ও X-Frame-Options সেট করা আছে", pts: 8 },
    { id: "h_pdo", title: "সব SQL কোয়েরিতে Prepared Statements (? / :param) ব্যবহৃত", pts: 10 },
    { id: "h_dbport", title: "MySQL (3306) / PostgreSQL (5432) পাবলিক ইন্টারনেটে বন্ধ আছে", pts: 10 },
    { id: "h_hash", title: "পাসওয়ার্ডের জন্য Argon2id বা bcrypt হ্যাশিং ব্যবহৃত", pts: 10 },
    { id: "h_priv", title: "ডাটাবেজ ইউজারের Least-Privilege পারমিশন (root নয়)", pts: 8 },
    { id: "h_otp", title: "অ্যাডমিন ও ইউজার অ্যাকাউন্ট বাইন্ডিং / 2FA OTP চালু", pts: 8 },
    { id: "h_rate", title: "API ও বিকাশ পেমেন্ট রুটে Rate Limiting ও Duplicate TrxID গার্ড চালু", pts: 8 },
    { id: "h_vpn", title: "অ্যাডমিন/SSH অ্যাক্সেস প্রাইভেট VPN (Tailscale) বা SSH Key-তে সীমাবদ্ধ", pts: 8 },
    { id: "h_backup", title: "নিয়মিত এনক্রিপ্টেড MySQL .sql ব্যাকআপ ও রিস্টোর টেস্ট করা হয়", pts: 8 },
    { id: "h_fim", title: "ফাইল ইন্টিগ্রিটি মনিটরিং (SHA-256 / Git Clean Status) যাচাই করা হয়", pts: 6 },
    { id: "h_deps", title: "সার্ভার ও লাইব্রেরি প্যাকেজ নিয়মিত আপডেট ও অডিট করা হয়", pts: 6 }
  ];

  function loadHardeningState() {
    try {
      return JSON.parse(localStorage.getItem(HARDENING_KEY) || "null") || {
        h_https: true, h_pdo: true, h_otp: true, h_rate: true, h_backup: true, h_fim: true
      };
    } catch {
      return {};
    }
  }

  function renderHardeningChecklist() {
    const box = $("forHardeningList");
    const scoreEl = $("forHardeningScore");
    if (!box) return;
    const state = loadHardeningState();
    let earned = 0;
    const total = HARDENING_ITEMS.reduce((s, it) => s + it.pts, 0);

    box.innerHTML = HARDENING_ITEMS.map((it) => {
      const checked = Boolean(state[it.id]);
      if (checked) earned += it.pts;
      return (
        `<label class="list-row" style="cursor:pointer;gap:8px;justify-content:flex-start;">` +
        `<input type="checkbox" data-hardening-id="${it.id}" ${checked ? "checked" : ""} />` +
        `<span style="flex:1;font-size:12.5px;">${esc(it.title)}</span>` +
        `<span class="pill ${checked ? "pill-green" : "pill-warn"}">+${it.pts}</span>` +
        `</label>`
      );
    }).join("");

    const pct = Math.round((earned / total) * 100);
    if (scoreEl) {
      scoreEl.textContent = `হার্ডেনিং স্কোর: ${pct}% (${earned}/${total})`;
      scoreEl.className = `pill ${pct >= 80 ? "pill-green" : pct >= 50 ? "pill-warn" : "pill-red"}`;
    }

    box.querySelectorAll("[data-hardening-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const st = loadHardeningState();
        st[cb.getAttribute("data-hardening-id")] = cb.checked;
        try { localStorage.setItem(HARDENING_KEY, JSON.stringify(st)); } catch {}
        renderHardeningChecklist();
      });
    });
  }

  function exportHardeningReport() {
    const state = loadHardeningState();
    const lines = [
      "============================================================",
      "OMNIWORK ARENA — DEFENSIVE HARDENING & COMPLIANCE REPORT",
      `Generated: ${new Date().toISOString()} | Version: 7.4.0`,
      "============================================================",
      ""
    ];
    let earned = 0;
    HARDENING_ITEMS.forEach((it) => {
      const ok = Boolean(state[it.id]);
      if (ok) earned += it.pts;
      lines.push(`[${ok ? "PASS" : "TODO"}] (+${it.pts}) ${it.title}`);
    });
    lines.push("", `TOTAL HARDENING SCORE: ${earned}/100`);
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omniwork_hardening_audit_report.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("📥 হার্ডেনিং অডিট রিপোর্ট ডাউনলোড হয়েছে!");
  }

  // ==================== 5. SAFE DEV & BLUE-TEAM CLI REFERENCE ====================
  const SAFE_CLI_CARDS = [
    { name: "Lynis (Linux Security Audit)", cmd: "sudo lynis audit system --quick", desc: "নিজের Linux সার্ভারের হার্ডেনিং স্কোর ও কনফিগারেশন অডিট" },
    { name: "Chkrootkit / Rkhunter", cmd: "sudo rkhunter --check --sk", desc: "নিজের সার্ভারে অননুমোদিত রুটকিট বা সিস্টেম পরিবর্তন যাচাই" },
    { name: "YARA (Blue-Team File Scan)", cmd: "yara -r ./security_rules.yar ./src/", desc: "নিজের প্রজেক্ট ফাইলে সিক্রেট লিক বা সিগনেচার স্ক্যান" },
    { name: "PowerShell File Hash (Windows)", cmd: "Get-FileHash .\\READY_TO_HOST_WEBSITE.zip -Algorithm SHA256", desc: "Windows-এ ফাইলের অফিশিয়াল SHA-256 চেকসাম যাচাই" },
    { name: "Tailscale (Private Mesh VPN)", cmd: "tailscale status", desc: "পাবলিক পোর্ট না খুলে প্রাইভেট এনক্রিপ্টেড নেটওয়ার্কে সার্ভার অ্যাক্সেস" },
    { name: "VS Code / Code-OSS CLI", cmd: "code --diff old_schema.sql new_schema.sql", desc: "দুটি SQL বা কোড ফাইলের পার্থক্য দ্রুত দেখা" }
  ];

  function renderSafeCliCards() {
    const box = $("forSafeCliList");
    if (!box) return;
    box.innerHTML = SAFE_CLI_CARDS.map(
      (c, i) =>
        `<div class="list-row" style="gap:8px;flex-wrap:wrap;">` +
        `<div style="flex:1;min-width:220px;"><strong>${esc(c.name)}</strong><div class="small muted">${esc(c.desc)}</div>` +
        `<code style="display:inline-block;margin-top:4px;font-size:11.5px;">${esc(c.cmd)}</code></div>` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniForensicsLab.copyCli(${i})">📋 কপি</button>` +
        `</div>`
    ).join("");
  }

  function copyCli(idx) {
    const c = SAFE_CLI_CARDS[idx];
    if (c) copy(c.cmd, c.name);
  }

  // ==================== INIT ====================
  function init() {
    document.querySelectorAll("[data-sql-subbtn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.getAttribute("data-sql-subbtn") === "forensics-lab") {
          renderHardeningChecklist();
          renderSafeCliCards();
          runDefensiveYaraCheck();
          runLogForensics();
        }
      });
    });

    $("forFileInput")?.addEventListener("change", inspectLocalFile);
    $("forExpectedHash")?.addEventListener("input", compareFileChecksum);
    $("forYaraRunBtn")?.addEventListener("click", runDefensiveYaraCheck);
    $("forLogRunBtn")?.addEventListener("click", runLogForensics);
    $("forExportHardeningBtn")?.addEventListener("click", exportHardeningReport);

    renderHardeningChecklist();
    renderSafeCliCards();
    runDefensiveYaraCheck();
    runLogForensics();
  }

  root.OmniForensicsLab = {
    init,
    inspectLocalFile,
    compareFileChecksum,
    loadYaraPreset,
    runDefensiveYaraCheck,
    runLogForensics,
    renderHardeningChecklist,
    exportHardeningReport,
    copyCli
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
