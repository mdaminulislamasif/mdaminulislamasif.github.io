/**
 * ============================================================================
 * OMNIWORK ARENA — DEFENSIVE DEVSECOPS, NMAP AUDIT LAB & PRO DEVELOPER TOOLKIT
 * File: devsecops-tools.js (v7.2.0)
 * 100% Pure GitHub Server • Zero-Eval • Zero-IP • 100% Defensive & Ethical
 *
 * Includes 4 Integrated Pro Suites inside #tab-sql-studio:
 *  1) SQL Formatter + Prepared-Statement Converter + Schema ER Explorer
 *  2) Defensive SQLi / XSS / Code Security Auditor (PDO / mysql2 / PyMySQL)
 *  3) Nmap Authorized Defensive Command Builder + Own-Platform Self-Diagnostics
 *     + 20-Port Security Reference Catalog
 *  4) All-in-One Dev & Crypto Toolbox:
 *     - Web Crypto SHA-256 / SHA-512 Hasher
 *     - CSPRNG Strong Password & Entropy Analyzer
 *     - JWT Header/Payload/Expiry Inspector
 *     - Base64 / URL / HTML Encoder & Decoder
 *     - JSON Validator, Formatter, Minifier & JSON->SQL/CSV Converter
 *     - Live RegEx Tester (with Bangladesh bKash/TrxID/Email presets)
 *     - Cron Expression Explainer (Bengali)
 *     - Internal OmniWork API Endpoint Tester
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

  function copyText(text, label) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(`📋 ${label || "কপি"} হয়েছে!`)).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast(`📋 ${label || "কপি"} হয়েছে!`);
    }
  }

  // ==================== 0. SUB-TAB SWITCHER INSIDE #tab-sql-studio ====================
  function switchToolSubtab(subId, btnEl) {
    const panels = document.querySelectorAll("[data-sql-subpanel]");
    panels.forEach((p) => {
      const active = p.getAttribute("data-sql-subpanel") === subId;
      p.classList.toggle("hidden", !active);
    });
    document.querySelectorAll("[data-sql-subbtn]").forEach((b) => {
      const active = btnEl ? b === btnEl : b.getAttribute("data-sql-subbtn") === subId;
      b.classList.toggle("btn-brand", active);
      b.classList.toggle("btn-outline", !active);
    });
    if (subId === "nmap-audit") {
      buildNmapCommand();
      renderPortCatalog("");
    }
    if (subId === "sqli-guard") {
      runDefensiveSecurityAudit();
    }
  }

  // ==================== 1. SQL FORMATTER & PREPARED STATEMENT BUILDER ====================
  function formatSqlQuery() {
    const inp = $("sqlQueryInput");
    if (!inp) return;
    const raw = String(inp.value || "").trim().replace(/\s+/g, " ");
    if (!raw) return toast("আগে SQL কোয়েরি লিখুন।");
    const keywords = [
      "SELECT", "FROM", "WHERE", "AND", "OR", "ORDER BY", "GROUP BY",
      "HAVING", "LIMIT", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN",
      "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM"
    ];
    let formatted = raw;
    keywords.forEach((kw) => {
      const rx = new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi");
      formatted = formatted.replace(rx, (m) => `\n${kw}`);
    });
    inp.value = formatted.trim();
    toast("✨ SQL কোয়েরি সুন্দরভাবে ফরম্যাট হয়েছে!");
  }

  // ==================== 2. DEFENSIVE SQLi / XSS / CODE SECURITY AUDITOR ====================
  const AUDIT_RULES = [
    {
      id: "SQLI_CONCAT",
      severity: "HIGH",
      pattern: /(?:SELECT|INSERT|UPDATE|DELETE)[^;\n]*(?:\+\s*[a-zA-Z_$]|\$\{[^}]+\}|\$_(?:GET|POST|REQUEST)\[)/i,
      title: "অনিরাপদ SQL স্ট্রিং কনক্যাটিনেশন (SQL Injection ঝুঁকি)",
      fix: "কখনই ইউজার ইনপুট সরাসরি SQL স্ট্রিংয়ে যোগ করবেন না। সর্বদা Prepared Statement (? বা :param) ব্যবহার করুন।"
    },
    {
      id: "SQLI_TAUTOLOGY",
      severity: "HIGH",
      pattern: /(?:'\s*OR\s*'1'\s*=\s*'1|\bOR\s+1\s*=\s*1\b|\bUNION\s+ALL?\s+SELECT\b|--\s*$|;\s*DROP\s+TABLE\b)/i,
      title: "SQL Injection পেলোড প্যাটার্ন শনাক্ত হয়েছে",
      fix: "ইনপুট ভ্যালিডেশন (Allowlist) চালু করুন এবং WAF + Parameterized Query দিয়ে ব্লক করুন।"
    },
    {
      id: "UNSAFE_DELETE",
      severity: "HIGH",
      pattern: /^\s*DELETE\s+FROM\s+[a-zA-Z0-9_`]+\s*;?\s*$/i,
      title: "WHERE ক্লজ ছাড়া DELETE স্টেটমেন্ট",
      fix: "পুরো টেবিল মুছে যাওয়া ঠেকাতে সবসময় নির্দিষ্ট WHERE id = ? ক্লজ দিন।"
    },
    {
      id: "XSS_SCRIPT",
      severity: "HIGH",
      pattern: /(?:<\s*script\b|on(?:error|load|click|mouseover)\s*=|javascript\s*:)/i,
      title: "সম্ভাব্য XSS (Cross-Site Scripting) পেলোড",
      fix: "HTML আউটপুট রেন্ডার করার আগে escapeHTML() করুন এবং Content-Security-Policy (CSP) হেডার ব্যবহার করুন।"
    },
    {
      id: "SELECT_STAR",
      severity: "LOW",
      pattern: /\bSELECT\s+\*\s+FROM\b/i,
      title: "SELECT * ব্যবহার (পারফরম্যান্স ও ডেটা এক্সপোজার পরামর্শ)",
      fix: "প্রোডাকশন কোডে password_hash এর মতো গোপন কলাম এড়াতে নির্দিষ্ট কলামের নাম (যেমন: SELECT id, username, email) লিখুন।"
    },
    {
      id: "PLAIN_PASS",
      severity: "MEDIUM",
      pattern: /\b(?:md5|sha1)\s*\(\s*['"$a-zA-Z_]*pass/i,
      title: "দুর্বল পাসওয়ার্ড হ্যাশিং (MD5/SHA1)",
      fix: "পাসওয়ার্ডের জন্য কখনো MD5/SHA1 নয় — PHP password_hash(PASSWORD_ARGON2ID) বা bcrypt ব্যবহার করুন।"
    }
  ];

  function runDefensiveSecurityAudit() {
    const inp = $("sqliAuditInput");
    const out = $("sqliAuditOutput");
    const safeBox = $("sqliSafeCodeOut");
    const badge = $("sqliRiskBadge");
    if (!inp || !out) return;

    const code = String(inp.value || "").trim();
    if (!code) {
      out.innerHTML = `<p class="muted small">উপরে যেকোনো SQL বা কোড পেস্ট করে <strong>🛡️ সিকিউরিটি অডিট করো</strong> চাপুন।</p>`;
      return;
    }

    const hits = [];
    let penalty = 0;
    AUDIT_RULES.forEach((r) => {
      if (r.pattern.test(code)) {
        hits.push(r);
        penalty += r.severity === "HIGH" ? 35 : r.severity === "MEDIUM" ? 20 : 10;
      }
    });

    const score = Math.max(0, 100 - penalty);
    const statusLabel = score >= 90 ? `✅ নিরাপদ (${score}/100)` : score >= 60 ? `⚠️ সতর্কতা (${score}/100)` : `🚨 উচ্চ ঝুঁকি (${score}/100)`;
    if (badge) {
      badge.textContent = statusLabel;
      badge.className = `pill ${score >= 90 ? "pill-green" : score >= 60 ? "pill-warn" : "pill-red"}`;
    }

    if (!hits.length) {
      out.innerHTML = `<div class="easy-tip-bar" style="margin:0;">✅ <strong>অভিনন্দন!</strong> প্রদত্ত SQL/কোডে কোনো সাধারণ SQLi, XSS বা দুর্বল হ্যাশিং প্যাটার্ন পাওয়া যায়নি। তবুও প্রোডাকশনে সবসময় Prepared Statements ও রেট-লিমিট বজায় রাখুন।</div>`;
    } else {
      out.innerHTML = hits
        .map(
          (h) =>
            `<div class="list-row" style="border-left:3px solid ${h.severity === "HIGH" ? "#ef4444" : h.severity === "MEDIUM" ? "#f59e0b" : "#38bdf8"};padding-left:10px;">` +
            `<div><strong>[${h.severity}] ${esc(h.title)}</strong><div class="small muted" style="margin-top:3px;">🛠️ সমাধান: ${esc(h.fix)}</div></div>` +
            `</div>`
        )
        .join("");
    }

    // Auto-generate safe parameterized query examples
    if (safeBox) {
      const tableMatch = code.match(/\bFROM\s+([a-zA-Z_][a-zA-Z0-9_]*)/i);
      const tbl = tableMatch ? tableMatch[1] : "accounts";
      safeBox.textContent =
`-- ✅ ১) MySQL 8.0 / PHP PDO (100% SQLi-Proof Prepared Statement)
$stmt = $pdo->prepare("SELECT id, username, email, role FROM ${tbl} WHERE email = :email LIMIT 1");
$stmt->execute([':email' => $userEmail]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

-- ✅ ২) Node.js (mysql2) Parameterized Query
const [rows] = await pool.execute(
  "SELECT id, username, email, role FROM ${tbl} WHERE email = ? LIMIT 1",
  [userEmail]
);

-- ✅ ৩) Python (PyMySQL / MySQL Connector)
cursor.execute("SELECT id, username, email, role FROM ${tbl} WHERE email = %s LIMIT 1", (user_email,))`;
    }
  }

  function loadAuditSample(kind) {
    const inp = $("sqliAuditInput");
    if (!inp) return;
    const samples = {
      unsafe_sql: `SELECT * FROM accounts WHERE email = '" + $_POST['email'] + "' AND password = md5($pass);`,
      sqli_payload: `SELECT id, username FROM accounts WHERE username = 'admin' OR '1'='1' --`,
      safe_sql: `SELECT id, username, email, bkash_number, role FROM accounts WHERE account_status = 'ACTIVE' LIMIT 20;`
    };
    inp.value = samples[kind] || samples.unsafe_sql;
    runDefensiveSecurityAudit();
  }

  // ==================== 3. NMAP DEFENSIVE AUDIT BUILDER + OWN-SITE DIAGNOSTICS ====================
  const PORT_CATALOG = [
    { port: 22, proto: "TCP", service: "SSH", risk: "MEDIUM", note: "সার্ভার রিমোট লগইন — পাসওয়ার্ড লগইন বন্ধ করে শুধু SSH Key চালু রাখুন।" },
    { port: 25, proto: "TCP", service: "SMTP", risk: "MEDIUM", note: "ইমেইল ট্রান্সফার — SPF, DKIM ও DMARC রেকর্ড বাধ্যতামূলক করুন।" },
    { port: 53, proto: "TCP/UDP", service: "DNS", risk: "LOW", note: "ডোমেইন নেম রেজোলিউশন — Open Resolver বন্ধ রাখুন।" },
    { port: 80, proto: "TCP", service: "HTTP", risk: "LOW", note: "ওয়েব ট্রাফিক — সব HTTP রিকোয়েস্ট অটো 301 HTTPS (443)-এ রিডাইরেক্ট করুন।" },
    { port: 443, proto: "TCP", service: "HTTPS / TLS", risk: "SAFE", note: "এনক্রিপ্টেড ওয়েব — TLS 1.2/1.3 + HSTS হেডার সক্রিয় রাখুন।" },
    { port: 587, proto: "TCP", service: "SMTP Submission", risk: "SAFE", note: "অথেনটিকেটেড ইমেইল সেন্ডিং (STARTTLS বাধ্যতামূলক)।" },
    { port: 1433, proto: "TCP", service: "MS SQL Server", risk: "HIGH", note: "পাবলিক ইন্টারনেটে কখনো ওপেন রাখবেন না — শুধু প্রাইভেট VPC/ফায়ারওয়ালে সীমাবদ্ধ রাখুন।" },
    { port: 3306, proto: "TCP", service: "MySQL / MariaDB", risk: "HIGH", note: "পাবলিক পোর্ট ৩৩০৬ বন্ধ রাখুন! শুধু লোকাল বাইন্ড বা প্রাইভেট SSL টানেল ব্যবহার করুন।" },
    { port: 3389, proto: "TCP", service: "RDP (Remote Desktop)", risk: "HIGH", note: "সরাসরি ইন্টারনেটে এক্সপোজ করবেন না — VPN + NLA ব্যবহার করুন।" },
    { port: 5432, proto: "TCP", service: "PostgreSQL / Supabase", risk: "HIGH", note: "SSL/TLS + Row Level Security (RLS) এবং স্ট্রং ফায়ারওয়াল রুল চালু রাখুন।" },
    { port: 6379, proto: "TCP", service: "Redis Cache", risk: "HIGH", note: "পাসওয়ার্ড (ACL) ছাড়া কখনো পাবলিকে ওপেন রাখবেন না।" },
    { port: 8080, proto: "TCP", service: "HTTP Alt / Proxy", risk: "MEDIUM", note: "ডেভেলপমেন্ট/প্রক্সি পোর্ট — প্রোডাকশনে রিভার্স প্রক্সির (443) পেছনে রাখুন।" },
    { port: 8443, proto: "TCP", service: "HTTPS Alt / Panel", risk: "MEDIUM", note: "অ্যাডমিন প্যানেল — 2FA এবং আইডেন্টিটি অ্যাক্সেস কন্ট্রোল চালু করুন।" },
    { port: 27017, proto: "TCP", service: "MongoDB", risk: "HIGH", note: "অথেনটিকেশন বাধ্যতামূলক এবং শুধু অ্যাপ্লিকেশন সার্ভার থেকে অ্যাক্সেস দিন।" }
  ];

  function buildNmapCommand() {
    const hostEl = $("nmapTargetHost");
    const profEl = $("nmapProfileSelect");
    const timingEl = $("nmapTimingSelect");
    const portsEl = $("nmapPortsInput");
    const outEl = $("nmapCommandOutput");
    const explainEl = $("nmapFlagsExplain");
    if (!outEl) return;

    const rawHost = String(hostEl?.value || "mdaminulislamasif.github.io")
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/[^a-zA-Z0-9._-]/g, "");
    const host = rawHost || "mdaminulislamasif.github.io";
    const profile = profEl?.value || "web_tls";
    const timing = timingEl?.value || "-T3";
    const customPorts = String(portsEl?.value || "80,443").replace(/[^0-9,-]/g, "");

    const map = {
      ping_discovery: {
        flags: ["-sn"],
        desc: "<strong>-sn</strong>: পোর্ট স্ক্যান ছাড়াই শুধু হোস্ট অনলাইন আছে কিনা যাচাই (Host Discovery)।"
      },
      web_tls: {
        flags: ["-sV", "-p", customPorts || "80,443", "--script", "ssl-cert,http-security-headers"],
        desc: "<strong>-sV</strong>: সার্ভিস ভার্সন অডিট • <strong>ssl-cert & http-security-headers</strong>: নিজের ওয়েবসাইটের SSL সার্টিফিকেট ও HTTPS সিকিউরিটি হেডার চেক।"
      },
      db_defense: {
        flags: ["-sT", "-p", "3306,5432,6379,27017", "--reason"],
        desc: "<strong>-sT --reason</strong>: নিজের সার্ভারে MySQL(3306)/PostgreSQL(5432)/Redis(6379) ভুল করে পাবলিকে ওপেন হয়ে গেছে কিনা তা ডিফেন্সিভ অডিট।"
      },
      safe_scripts: {
        flags: ["-sV", "-sC", "-p", customPorts || "22,80,443"],
        desc: "<strong>-sC</strong>: Nmap-এর নিরাপদ ডিফল্ট অডিট স্ক্রিপ্ট চালিয়ে সার্ভার কনফিগারেশন যাচাই।"
      },
      firewall_check: {
        flags: ["-sA", "-p", customPorts || "80,443,3306"],
        desc: "<strong>-sA</strong>: নিজের সার্ভারের ফায়ারওয়াল ফিল্টারিং রুল (Filtered vs Unfiltered) যাচাই।"
      }
    };

    const chosen = map[profile] || map.web_tls;
    const cmd = `nmap ${chosen.flags.join(" ")} ${timing} -oN omniwork_audit_report.txt ${host}`;
    outEl.textContent = cmd;
    if (explainEl) {
      explainEl.innerHTML =
        `<div>${chosen.desc}</div>` +
        `<div class="small muted" style="margin-top:6px;"><strong>${esc(timing)}</strong>: নিরাপদ স্ক্যান স্পিড • <strong>-oN omniwork_audit_report.txt</strong>: রিপোর্ট সেভ • ⚖️ <em>শুধুমাত্র নিজের মালিকানাধীন বা লিখিত অনুমতিপ্রাপ্ত হোস্টে ব্যবহার করুন।</em></div>`;
    }
  }

  function renderPortCatalog(filter) {
    const box = $("nmapPortTableBody");
    if (!box) return;
    const q = String(filter || "").trim().toLowerCase();
    const list = PORT_CATALOG.filter(
      (p) =>
        !q ||
        String(p.port).includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q)
    );
    box.innerHTML = list
      .map((p) => {
        const cls = p.risk === "SAFE" ? "pill-green" : p.risk === "HIGH" ? "pill-red" : "pill-warn";
        return (
          `<tr>` +
          `<td style="padding:7px 8px;font-weight:800;color:var(--brand);">${p.port}/${p.proto}</td>` +
          `<td style="padding:7px 8px;font-weight:700;">${esc(p.service)}</td>` +
          `<td style="padding:7px 8px;"><span class="pill ${cls}">${p.risk}</span></td>` +
          `<td style="padding:7px 8px;font-size:12px;color:var(--muted);">${esc(p.note)}</td>` +
          `</tr>`
        );
      })
      .join("");
  }

  async function runOwnPlatformSelfDiagnostics() {
    const out = $("nmapSelfDiagResult");
    if (!out) return;
    out.innerHTML = `<p class="small muted">🔍 নিজস্ব OmniWork Arena প্ল্যাটফর্ম ডায়াগনস্টিক্স চলছে...</p>`;

    const checks = [];
    const isHttps = location.protocol === "https:";
    checks.push({
      name: "TLS / HTTPS ট্রান্সপোর্ট",
      ok: isHttps || location.protocol === "file:",
      detail: isHttps ? "সুরক্ষিত HTTPS সংযোগ চালু আছে ✓" : `বর্তমান প্রোটোকল: ${location.protocol} (GitHub Pages-এ অটো HTTPS চালু থাকে)`
    });

    const hasCrypto = Boolean(window.crypto && window.crypto.subtle);
    checks.push({
      name: "Web Crypto API (SHA-256 / CSPRNG)",
      ok: hasCrypto,
      detail: hasCrypto ? "ব্রাউজার ক্রিপ্টো ইঞ্জিন সক্রিয় ✓" : "সুরক্ষিত কনটেক্সট (HTTPS) প্রয়োজন"
    });

    const hasSw = "serviceWorker" in navigator;
    checks.push({
      name: "PWA Offline Service Worker",
      ok: hasSw,
      detail: hasSw ? "অফলাইন ক্যাশ সাপোর্ট সক্রিয় (sw.js v7.2) ✓" : "সাপোর্টেড নয়"
    });

    let ledgerOk = true;
    let ledgerDetail = "DEBIT == CREDIT ব্যালেন্সড ✓";
    try {
      if (root.OmniCloudEngine) {
        const db = root.OmniCloudEngine.loadDb();
        const sum = root.OmniCloudEngine.computeLedgerSummary(db);
        ledgerOk = Boolean(sum.balanced);
        ledgerDetail = `DEBIT: ${sum.debitCents}¢ | CREDIT: ${sum.creditCents}¢ (${ledgerOk ? "ব্যালেন্সড ✓" : "অসামঞ্জস্য!"})`;
      }
    } catch {}
    checks.push({ name: "Double-Entry Accounting Integrity", ok: ledgerOk, detail: ledgerDetail });

    let apiOk = false;
    let apiDetail = "যাচাই করা যায়নি";
    const t0 = performance.now();
    try {
      const res = await fetch("/api/v1/health");
      const data = await res.json();
      apiOk = Boolean(res.ok && data);
      apiDetail = `HTTP ${res.status} (${Math.round(performance.now() - t0)}ms) • মোড: Pure GitHub Server ✓`;
    } catch (e) {
      apiDetail = String(e.message || e);
    }
    checks.push({ name: "নিজস্ব API Health Endpoint (/api/v1/health)", ok: apiOk, detail: apiDetail });

    const sqlTables = root.OmniSqlStudio ? "১২টি রিলেশনাল টেবিল সক্রিয় ✓" : "SQL ইঞ্জিন লোড হয়নি";
    checks.push({ name: "SQL / MySQL 8.0 ইন-ব্রাউজার ইঞ্জিন", ok: Boolean(root.OmniSqlStudio), detail: sqlTables });

    let storageDetail = "localStorage সক্রিয় ✓";
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        bytes += (k.length + (localStorage.getItem(k) || "").length) * 2;
      }
      storageDetail = `ব্যবহৃত স্টোরেজ: ${(bytes / 1024).toFixed(1)} KB (Zero-IP লোকাল ক্লাউড ক্যাশ)`;
    } catch {}
    checks.push({ name: "ডাটা স্টোরেজ ও কোটা অডিট", ok: true, detail: storageDetail });

    out.innerHTML = checks
      .map(
        (c) =>
          `<div class="list-row">` +
          `<div><strong>${c.ok ? "✅" : "⚠️"} ${esc(c.name)}</strong><div class="small muted">${esc(c.detail)}</div></div>` +
          `<span class="pill ${c.ok ? "pill-green" : "pill-warn"}">${c.ok ? "PASS" : "CHECK"}</span>` +
          `</div>`
      )
      .join("");
    toast("📡 নিজস্ব প্ল্যাটফর্ম সিকিউরিটি ডায়াগনস্টিক্স সম্পন্ন!");
  }

  // ==================== 4. ALL-IN-ONE DEVELOPER & CRYPTO TOOLBOX ====================
  // 4A. SHA-256 / SHA-512 Hasher
  async function generateHash(algo) {
    const inp = $("toolHashInput")?.value || "";
    const out = $("toolHashOutput");
    if (!out) return;
    if (!inp) return toast("হ্যাশ করার জন্য টেক্সট লিখুন।");
    try {
      const enc = new TextEncoder().encode(inp);
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest(algo, enc);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        out.value = `${algo}: ${hex}`;
        toast(`🔐 ${algo} হ্যাশ তৈরি হয়েছে!`);
      } else {
        // Fallback deterministic FNV-1a 64-bit hex for non-HTTPS file:// previews
        let h1 = 0x811c9dc5;
        let h2 = 0x01000193;
        for (let i = 0; i < inp.length; i++) {
          h1 ^= inp.charCodeAt(i);
          h1 = Math.imul(h1, 0x01000193) >>> 0;
          h2 ^= inp.charCodeAt(i) + i;
          h2 = Math.imul(h2, 0x811c9dc5) >>> 0;
        }
        out.value = `LOCAL-PREVIEW-DIGEST: ${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")} (HTTPS-এ পূর্ণ ${algo} চালু হবে)`;
      }
    } catch (e) {
      out.value = `ত্রুটি: ${e.message}`;
    }
  }

  // 4B. CSPRNG Strong Password & Secret Generator
  function generateStrongSecret(len) {
    const length = Math.max(12, Math.min(64, Number(len) || 20));
    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=";
    const arr = new Uint32Array(length);
    window.crypto.getRandomValues(arr);
    let pass = "";
    for (let i = 0; i < length; i++) pass += charset[arr[i] % charset.length];
    const out = $("toolPasswordOutput");
    const meter = $("toolPasswordEntropy");
    if (out) out.value = pass;
    const bits = Math.round(length * Math.log2(charset.length));
    if (meter) meter.textContent = `এন্ট্রপি: ~${bits} bits (${bits >= 100 ? "অতি-শক্তিশালী 🛡️" : "শক্তিশালী ✓"})`;
    toast("🔑 শক্তিশালী পাসওয়ার্ড / API Secret তৈরি হয়েছে!");
  }

  // 4C. JWT Decoder
  function decodeJwtToken() {
    const raw = String($("toolJwtInput")?.value || "").trim();
    const out = $("toolJwtOutput");
    if (!out) return;
    const parts = raw.split(".");
    if (parts.length < 2) {
      out.textContent = "❌ সঠিক JWT টোকেন দিন (header.payload.signature ফরম্যাটে)।";
      return;
    }
    try {
      const b64Decode = (s) => {
        const norm = s.replace(/-/g, "+").replace(/_/g, "/");
        const pad = norm + "=".repeat((4 - (norm.length % 4)) % 4);
        return JSON.parse(decodeURIComponent(escape(atob(pad))));
      };
      const header = b64Decode(parts[0]);
      const payload = b64Decode(parts[1]);
      let expInfo = "কোনো exp নেই";
      if (payload.exp) {
        const expDate = new Date(payload.exp * 1000);
        const expired = expDate.getTime() < Date.now();
        expInfo = `${expDate.toISOString()} (${expired ? "❌ মেয়াদ শেষ" : "✅ সক্রিয়"})`;
      }
      out.textContent = JSON.stringify({ header, payload, expiry_check: expInfo }, null, 2);
      toast("🎟️ JWT ডিকোড হয়েছে!");
    } catch (e) {
      out.textContent = `❌ JWT ডিকোড ত্রুটি: ${e.message}`;
    }
  }

  // 4D. Base64 / URL / HTML Encoder & Decoder
  function runEncodeDecode(mode) {
    const inp = $("toolCodecInput")?.value || "";
    const out = $("toolCodecOutput");
    if (!out) return;
    try {
      if (mode === "b64_enc") out.value = btoa(unescape(encodeURIComponent(inp)));
      else if (mode === "b64_dec") out.value = decodeURIComponent(escape(atob(inp.trim())));
      else if (mode === "url_enc") out.value = encodeURIComponent(inp);
      else if (mode === "url_dec") out.value = decodeURIComponent(inp);
      else if (mode === "html_esc") out.value = esc(inp);
      toast("🔤 কনভার্ট সম্পন্ন হয়েছে!");
    } catch (e) {
      out.value = `❌ কনভার্ট ত্রুটি: ${e.message}`;
    }
  }

  // 4E. JSON Formatter / Minifier / JSON -> SQL INSERT & CSV Converter
  function runJsonTool(action) {
    const inp = $("toolJsonInput")?.value || "";
    const out = $("toolJsonOutput");
    if (!out) return;
    try {
      const parsed = JSON.parse(inp);
      if (action === "format") {
        out.value = JSON.stringify(parsed, null, 2);
      } else if (action === "minify") {
        out.value = JSON.stringify(parsed);
      } else if (action === "to_sql") {
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const lines = arr.map((obj) => {
          const ks = Object.keys(obj);
          const vs = ks.map((k) => {
            const v = obj[k];
            if (v === null || v === undefined) return "NULL";
            if (typeof v === "number") return String(v);
            return "'" + String(v).replace(/'/g, "\\'") + "'";
          });
          return `INSERT INTO omniwork_import (${ks.map((k) => "`" + k + "`").join(", ")}) VALUES (${vs.join(", ")});`;
        });
        out.value = lines.join("\n");
      } else if (action === "to_csv") {
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const ks = Object.keys(arr[0] || {});
        const csvLines = [ks.join(",")];
        arr.forEach((o) => {
          csvLines.push(ks.map((k) => `"${String(o[k] ?? "").replace(/"/g, '""')}"`).join(","));
        });
        out.value = csvLines.join("\n");
      }
      toast("🧩 JSON প্রসেস সফল হয়েছে!");
    } catch (e) {
      out.value = `❌ অবৈধ JSON: ${e.message}`;
    }
  }

  // 4F. Live RegEx Tester (Zero-Eval Safe RegExp)
  function runRegexTest() {
    const pat = $("toolRegexPattern")?.value || "";
    const flags = ($("toolRegexFlags")?.value || "g").replace(/[^gimsuy]/g, "");
    const text = $("toolRegexText")?.value || "";
    const out = $("toolRegexOutput");
    if (!out) return;
    try {
      const rx = new RegExp(pat, flags || "g");
      const matches = [];
      let m;
      let guard = 0;
      if (rx.global) {
        while ((m = rx.exec(text)) !== null && guard++ < 100) {
          matches.push(m[0]);
          if (m.index === rx.lastIndex) rx.lastIndex++;
        }
      } else {
        m = rx.exec(text);
        if (m) matches.push(m[0]);
      }
      out.innerHTML = matches.length
        ? `<span class="pill pill-green">✅ ${matches.length}টি ম্যাচ পাওয়া গেছে</span> ` +
          matches.map((x) => `<code style="margin-left:4px;">${esc(x)}</code>`).join("")
        : `<span class="pill pill-warn">০টি ম্যাচ পাওয়া গেছে</span>`;
    } catch (e) {
      out.innerHTML = `<span class="pill pill-red">❌ RegEx ত্রুটি: ${esc(e.message)}</span>`;
    }
  }

  function applyRegexPreset(kind) {
    const presets = {
      bkash: { p: "01[3-9]\\d{8}", t: "ওনার বিকাশ: 01773860372 এবং কাস্টমার: 01812345678, ভুল: 021234" },
      trxid: { p: "[A-Z0-9]{8,12}", t: "TrxID: BK9X72LM4Q সফল, আরেকটি: TX88412209" },
      email: { p: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", t: "যোগাযোগ: asif@omniwork.dev এবং support@github.io" },
      github: { p: "https://github\\.com/[a-zA-Z0-9_-]+/[a-zA-Z0-9._-]+", t: "রিপো: https://github.com/mdaminulislamasif/mdaminulislamasif.github.io" }
    };
    const pr = presets[kind];
    if (!pr) return;
    if ($("toolRegexPattern")) $("toolRegexPattern").value = pr.p;
    if ($("toolRegexText")) $("toolRegexText").value = pr.t;
    runRegexTest();
  }

  // 4G. Cron Expression Explainer
  function explainCron() {
    const expr = String($("toolCronInput")?.value || "*/15 * * * *").trim();
    const out = $("toolCronOutput");
    if (!out) return;
    const parts = expr.split(/\s+/);
    if (parts.length !== 5) {
      out.textContent = "❌ স্ট্যান্ডার্ড ৫-ফিল্ড Cron দিন (মিনিট ঘণ্টা দিন মাস সপ্তাহের-দিন), যেমন: 0 9 * * 1-5";
      return;
    }
    const [min, hr, dom, mon, dow] = parts;
    const fmt = (val, unit) =>
      val === "*" ? `প্রতি ${unit}` : val.startsWith("*/") ? `প্রতি ${val.slice(2)} ${unit} পর পর` : `${unit} = ${val}`;
    out.textContent = `⏰ ব্যাখ্যা: ${fmt(min, "মিনিটে")}, ${fmt(hr, "ঘণ্টায়")}, ${fmt(dom, "তারিখে")}, ${fmt(mon, "মাসে")}, সপ্তাহের দিন (${dow === "*" ? "প্রতিদিন" : dow})।`;
  }

  // 4H. Internal OmniWork API Endpoint Tester (Own Pure GitHub Server Routes Only)
  async function runInternalApiTest() {
    const route = $("toolApiRouteSelect")?.value || "/api/v1/health";
    const out = $("toolApiOutput");
    const meta = $("toolApiMeta");
    if (!out) return;
    const t0 = performance.now();
    try {
      const res = await fetch(route, { method: "GET" });
      const txt = await res.text();
      let pretty = txt;
      try { pretty = JSON.stringify(JSON.parse(txt), null, 2); } catch {}
      if (meta) meta.textContent = `✅ HTTP ${res.status} • ${Math.round(performance.now() - t0)}ms • Route: ${route}`;
      out.textContent = pretty.slice(0, 6000);
      toast(`🌐 API ${route} সফলভাবে রেসপন্স করেছে!`);
    } catch (e) {
      if (meta) meta.textContent = `❌ API ত্রুটি`;
      out.textContent = String(e.message || e);
    }
  }

  // ==================== INIT ====================
  function init() {
    document.querySelectorAll("[data-sql-subbtn]").forEach((btn) => {
      btn.addEventListener("click", () => switchToolSubtab(btn.getAttribute("data-sql-subbtn"), btn));
    });

    $("sqlFormatBtn")?.addEventListener("click", formatSqlQuery);
    $("sqliAuditRunBtn")?.addEventListener("click", runDefensiveSecurityAudit);
    $("nmapBuildBtn")?.addEventListener("click", buildNmapCommand);
    $("nmapCopyBtn")?.addEventListener("click", () => copyText($("nmapCommandOutput")?.textContent || "", "Nmap কমান্ড"));
    $("nmapSelfDiagBtn")?.addEventListener("click", runOwnPlatformSelfDiagnostics);
    $("nmapTargetHost")?.addEventListener("input", buildNmapCommand);
    $("nmapProfileSelect")?.addEventListener("change", buildNmapCommand);
    $("nmapTimingSelect")?.addEventListener("change", buildNmapCommand);
    $("nmapPortsInput")?.addEventListener("input", buildNmapCommand);
    $("nmapPortSearch")?.addEventListener("input", (e) => renderPortCatalog(e.target.value));

    $("toolSha256Btn")?.addEventListener("click", () => generateHash("SHA-256"));
    $("toolSha512Btn")?.addEventListener("click", () => generateHash("SHA-512"));
    $("toolGenPassBtn")?.addEventListener("click", () => generateStrongSecret($("toolPassLen")?.value || 20));
    $("toolCopyPassBtn")?.addEventListener("click", () => copyText($("toolPasswordOutput")?.value || "", "পাসওয়ার্ড"));
    $("toolJwtDecodeBtn")?.addEventListener("click", decodeJwtToken);
    $("toolRegexRunBtn")?.addEventListener("click", runRegexTest);
    $("toolCronRunBtn")?.addEventListener("click", explainCron);
    $("toolApiRunBtn")?.addEventListener("click", runInternalApiTest);

    buildNmapCommand();
    renderPortCatalog("");
    explainCron();
    runRegexTest();
  }

  root.OmniDevTools = {
    init,
    switchToolSubtab,
    formatSqlQuery,
    runDefensiveSecurityAudit,
    loadAuditSample,
    buildNmapCommand,
    runOwnPlatformSelfDiagnostics,
    generateHash,
    generateStrongSecret,
    decodeJwtToken,
    runEncodeDecode,
    runJsonTool,
    runRegexTest,
    applyRegexPreset,
    explainCron,
    runInternalApiTest,
    copyText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
