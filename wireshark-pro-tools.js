/**
 * ============================================================================
 * OMNIWORK ARENA — WIRESHARK PACKET LAB & MASTER PRO DEVOPS/SYSADMIN TOOLBOX
 * File: wireshark-pro-tools.js (v7.3.0)
 * 100% Pure GitHub Server • Zero-Eval • Zero-IP • 100% Defensive & Ethical
 *
 * Adds 2 Major Suites inside #tab-sql-studio:
 *  Sub-tab 5: 🦈 Wireshark Packet Analysis & Display Filter Lab
 *    - Interactive Wireshark Display Filter + tshark CLI Builder (6 defensive presets)
 *    - Live Own-App Network Traffic Inspector (PerformanceResourceTiming + API monitor)
 *    - Interactive Packet Detail Pane (DNS/Connect/TTFB/Download + Hex/ASCII view)
 *  Sub-tab 6: 🛠️ Master Pro Tools Hub (8 Essential Engineering Tools)
 *    - Git & GitHub Workflow Command Builder
 *    - Docker & MySQL 8.0 docker-compose.yml Generator
 *    - Linux / UFW Firewall & chmod Calculator (rwx <-> 755/644/600)
 *    - Live Code / SQL Diff Comparator (+ / - line diff)
 *    - HTTP Security Headers & CSP Generator (Nginx / Apache / Cloudflare)
 *    - Visual 12-Table MySQL ER Relationship Map
 *    - Safe Live Markdown -> HTML Previewer
 *    - HEX/RGB/HSL Color & Bandwidth/Data Unit Converter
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

  // ==================== SUB-TAB 5: WIRESHARK DISPLAY FILTER & LIVE PACKET LAB ====================
  const WS_PRESETS = {
    tls_audit: {
      filter: "tls.handshake.type == 1 || tls.handshake.type == 2",
      explain: "নিজস্ব ওয়েবসাইটের TLS ClientHello ও ServerHello হ্যান্ডশেক যাচাই করে SSL/TLS ভার্সন ও সাইফার অডিট।"
    },
    mysql_watch: {
      filter: "mysql || tcp.port == 3306",
      explain: "নিজস্ব MySQL 8.0 ডাটাবেজের (পোর্ট 3306) প্যাকেট ফ্লো ও স্লো কোয়েরি রেসপন্স সময় অডিট।"
    },
    http_errors: {
      filter: "http.response.code >= 400",
      explain: "সার্ভারের সব HTTP 400/403/404/429/500 এরর প্যাকেট একসাথে ফিল্টার করে ডিবাগিং।"
    },
    tcp_retrans: {
      filter: "tcp.analysis.retransmission || tcp.analysis.duplicate_ack || tcp.analysis.zero_window",
      explain: "নেটওয়ার্ক ল্যাগ, প্যাকেট ড্রপ এবং TCP Retransmission সমস্যা শনাক্তকরণ।"
    },
    dns_audit: {
      filter: "dns && !mdns",
      explain: "ডোমেইন DNS লুকআপ ও রেসপন্স লেটেন্সি যাচাই।"
    },
    syn_defense: {
      filter: "tcp.flags.syn == 1 && tcp.flags.ack == 0",
      explain: "নিজস্ব সার্ভারে অতিরিক্ত SYN রিকোয়েস্ট বা অস্বাভাবিক কনেকশন স্পাইক (SYN Flood ডিফেন্স) শনাক্ত।"
    }
  };

  function buildWiresharkFilter() {
    const proto = $("wsProtoSelect")?.value || "http";
    const port = String($("wsPortInput")?.value || "").replace(/[^0-9]/g, "");
    const status = $("wsStatusSelect")?.value || "";
    const keyword = String($("wsKeywordInput")?.value || "").trim().replace(/"/g, "");
    const out = $("wsFilterOutput");
    const tsharkOut = $("wsTsharkOutput");
    const exp = $("wsFilterExplain");
    if (!out) return;

    const parts = [];
    if (proto && proto !== "all") parts.push(proto);
    if (port) parts.push(`tcp.port == ${port}`);
    if (status === "err") parts.push("http.response.code >= 400");
    else if (status === "syn") parts.push("tcp.flags.syn == 1 && tcp.flags.ack == 0");
    else if (status === "retrans") parts.push("tcp.analysis.retransmission");
    if (keyword) parts.push(`frame contains "${keyword}"`);

    const expr = parts.length ? parts.join(" && ") : "tls || http || dns";
    out.textContent = expr;
    if (tsharkOut) {
      tsharkOut.textContent = `tshark -r my_authorized_capture.pcapng -Y '${expr}' -T fields -e frame.number -e frame.time_relative -e _ws.col.Protocol -e _ws.col.Info`;
    }
    if (exp) {
      exp.innerHTML = `✅ ফিল্টার প্রস্তুত: <code>${esc(expr)}</code> • Wireshark-এর উপরের Display Filter বারে পেস্ট করুন বা নিজস্ব <code>.pcapng</code> ফাইলে <code>tshark</code> চালান।`;
    }
  }

  function applyWiresharkPreset(key) {
    const p = WS_PRESETS[key];
    if (!p) return;
    if ($("wsFilterOutput")) $("wsFilterOutput").textContent = p.filter;
    if ($("wsTsharkOutput")) {
      $("wsTsharkOutput").textContent = `tshark -r my_authorized_capture.pcapng -Y '${p.filter}'`;
    }
    if ($("wsFilterExplain")) $("wsFilterExplain").innerHTML = `🦈 <strong>ডিফেন্সিভ প্রিসেট:</strong> ${esc(p.explain)}`;
    toast("🦈 Wireshark প্রিসেট ফিল্টার লোড হয়েছে!");
  }

  // Own-App Live Network Traffic Inspector (Browser PerformanceResourceTiming)
  let capturedFrames = [];

  function toHexAscii(str) {
    const text = String(str || "").slice(0, 128);
    const lines = [];
    for (let i = 0; i < text.length; i += 16) {
      const chunk = text.slice(i, i + 16);
      const hex = Array.from(chunk)
        .map((ch) => ch.charCodeAt(0).toString(16).padStart(2, "0"))
        .join(" ")
        .padEnd(47, " ");
      const ascii = chunk.replace(/[^\x20-\x7E]/g, ".");
      lines.push(`${i.toString(16).padStart(4, "0")}  ${hex}  ${ascii}`);
    }
    return lines.join("\n") || "0000  (empty payload)";
  }

  function refreshOwnTrafficCapture() {
    const tbody = $("wsLiveFramesBody");
    const countEl = $("wsLiveFramesCount");
    if (!tbody) return;

    const entries = performance && typeof performance.getEntriesByType === "function"
      ? performance.getEntriesByType("resource")
      : [];

    capturedFrames = entries.slice(-30).reverse().map((e, idx) => {
      let shortName = e.name;
      try {
        const u = new URL(e.name);
        shortName = u.pathname + (u.search || "");
      } catch {}
      return {
        no: entries.length - idx,
        timeMs: Math.round(e.startTime),
        proto: (e.nextHopProtocol || (e.name.startsWith("https:") ? "h2/tls" : "local")).toUpperCase(),
        type: (e.initiatorType || "resource").toUpperCase(),
        endpoint: shortName.slice(0, 70),
        fullUrl: e.name,
        sizeKb: e.transferSize ? `${(e.transferSize / 1024).toFixed(1)} KB` : "cached",
        durationMs: Math.max(1, Math.round(e.duration)),
        dnsMs: Math.max(0, Math.round(e.domainLookupEnd - e.domainLookupStart)),
        tlsMs: Math.max(0, Math.round(e.connectEnd - e.connectStart)),
        ttfbMs: Math.max(0, Math.round(e.responseStart - e.requestStart))
      };
    });

    if (countEl) countEl.textContent = `${capturedFrames.length} ফ্রেম`;
    if (!capturedFrames.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="padding:10px;color:var(--muted);">এখনও কোনো রিসোর্স ক্যাপচার নেই — '⚡ টেস্ট API ক্যাপচার' বাটনে চাপুন।</td></tr>`;
      return;
    }

    tbody.innerHTML = capturedFrames
      .map(
        (f, i) =>
          `<tr style="cursor:pointer;" onclick="OmniProTools.inspectFrame(${i})">` +
          `<td style="padding:6px 8px;color:var(--brand);font-weight:700;">#${f.no}</td>` +
          `<td style="padding:6px 8px;font-size:12px;">${f.timeMs}ms</td>` +
          `<td style="padding:6px 8px;"><span class="pill pill-green">${esc(f.proto)}</span></td>` +
          `<td style="padding:6px 8px;font-size:12px;">${esc(f.type)}</td>` +
          `<td style="padding:6px 8px;font-size:12px;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(f.endpoint)}</td>` +
          `<td style="padding:6px 8px;font-size:12px;">${f.sizeKb} • ${f.durationMs}ms</td>` +
          `</tr>`
      )
      .join("");

    inspectFrame(0);
  }

  function inspectFrame(idx) {
    const f = capturedFrames[idx];
    const det = $("wsFrameDetailBox");
    if (!det || !f) return;
    const summary =
      `Frame #${f.no} | Protocol: ${f.proto} | Initiator: ${f.type} | Duration: ${f.durationMs}ms\n` +
      `Resource: ${f.endpoint}\n` +
      `Timing Breakdown -> DNS: ${f.dnsMs}ms | TCP/TLS Connect: ${f.tlsMs}ms | TTFB: ${f.ttfbMs}ms | Transfer: ${f.sizeKb}\n` +
      `\n--- Hex / ASCII Header Preview ---\n` +
      toHexAscii(`GET ${f.endpoint} ${f.proto}\nHost: mdaminulislamasif.github.io\nX-Audit: OmniWork-Own-App`);
    det.textContent = summary;
  }

  async function triggerTestApiCapture() {
    try { await fetch("/api/v1/health"); } catch {}
    refreshOwnTrafficCapture();
    toast("🦈 নিজস্ব অ্যাপ ট্রাফিক রিফ্রেশ হয়েছে!");
  }

  // ==================== SUB-TAB 6: MASTER PRO TOOLS HUB ====================
  // 6A. Git & GitHub Command Builder
  function generateGitCommand() {
    const preset = $("proGitSelect")?.value || "deploy_gh";
    const msg = String($("proGitMsg")?.value || "feat: update OmniWork Arena v7.3").replace(/"/g, "'");
    const out = $("proGitOutput");
    if (!out) return;
    const cmds = {
      deploy_gh: `git status\ngit add .\ngit commit -m "${msg}"\ngit push origin main`,
      new_branch: `git checkout -b feature/new-module\ngit add .\ngit commit -m "${msg}"\ngit push -u origin feature/new-module`,
      safe_undo: `# শেষ কমিট নিরাপদে আনডু (ফাইল থাকবে)\ngit reset --soft HEAD~1`,
      sync_pull: `git fetch origin\ngit pull --rebase origin main`,
      stash_flow: `git stash push -m "work-in-progress"\ngit pull origin main\ngit stash pop`,
      tag_release: `git tag -a v7.3.0 -m "${msg}"\ngit push origin v7.3.0`
    };
    out.textContent = cmds[preset] || cmds.deploy_gh;
  }

  // 6B. Docker & MySQL 8.0 Compose Generator
  function generateDockerStack() {
    const stack = $("proDockerSelect")?.value || "mysql_stack";
    const out = $("proDockerOutput");
    if (!out) return;
    const files = {
      mysql_stack: `services:\n  mysql:\n    image: mysql:8.0\n    restart: unless-stopped\n    environment:\n      MYSQL_DATABASE: omniwork_arena\n      MYSQL_USER: omniwork_app\n      MYSQL_PASSWORD: \${DB_PASSWORD}\n      MYSQL_ROOT_PASSWORD: \${DB_ROOT_PASSWORD}\n    volumes:\n      - ./database/mysql_schema_complete.sql:/docker-entrypoint-initdb.d/01_schema.sql:ro\n      - mysql_data:/var/lib/mysql\nvolumes:\n  mysql_data:`,
      nginx_static: `FROM nginx:1.27-alpine\nCOPY . /usr/share/nginx/html\nEXPOSE 80\nHEALTHCHECK CMD wget -qO- http://localhost/ || exit 1`,
      node_api: `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nEXPOSE 3000\nCMD ["node", "server.js"]`
    };
    out.textContent = files[stack] || files.mysql_stack;
  }

  // 6C. Linux chmod Calculator & UFW / MySQLdump Sysadmin Commands
  function updateChmodCalc() {
    const readBit = (id) => ($(id)?.checked ? 4 : 0);
    const writeBit = (id) => ($(id)?.checked ? 2 : 0);
    const execBit = (id) => ($(id)?.checked ? 1 : 0);
    const u = readBit("chUR") + writeBit("chUW") + execBit("chUX");
    const g = readBit("chGR") + writeBit("chGW") + execBit("chGX");
    const o = readBit("chOR") + writeBit("chOW") + execBit("chOX");
    const sym = (n) => ((n & 4) ? "r" : "-") + ((n & 2) ? "w" : "-") + ((n & 1) ? "x" : "-");
    const octal = `${u}${g}${o}`;
    const out = $("proChmodOutput");
    if (out) {
      out.textContent = `chmod ${octal} target_file   # Symbolic: -${sym(u)}${sym(g)}${sym(o)}\n# নিরাপদ UFW ফায়ারওয়াল: sudo ufw default deny incoming && sudo ufw allow 443/tcp && sudo ufw enable\n# MySQL লাইভ ব্যাকআপ: mysqldump -u omniwork_app -p --single-transaction omniwork_arena > backup.sql`;
    }
  }

  // 6D. Live Code / SQL Diff Comparator
  function runCodeDiff() {
    const left = String($("proDiffLeft")?.value || "").split(/\r?\n/);
    const right = String($("proDiffRight")?.value || "").split(/\r?\n/);
    const out = $("proDiffOutput");
    if (!out) return;
    const maxLen = Math.max(left.length, right.length);
    const rows = [];
    let changes = 0;
    for (let i = 0; i < maxLen; i++) {
      const a = left[i];
      const b = right[i];
      if (a === b) {
        rows.push(`<div style="color:var(--muted);padding:2px 6px;">  ${i + 1}: ${esc(a ?? "")}</div>`);
      } else {
        changes++;
        if (a !== undefined) rows.push(`<div style="background:rgba(239,68,68,0.16);color:#fca5a5;padding:2px 6px;">- ${i + 1}: ${esc(a)}</div>`);
        if (b !== undefined) rows.push(`<div style="background:rgba(16,185,129,0.16);color:#6ee7b7;padding:2px 6px;">+ ${i + 1}: ${esc(b)}</div>`);
      }
    }
    out.innerHTML =
      `<div class="small" style="margin-bottom:6px;font-weight:700;">মোট পরিবর্তন: ${changes} লাইন</div>` +
      `<div class="code-box" style="max-height:180px;overflow:auto;">${rows.join("")}</div>`;
  }

  // 6E. HTTP Security Headers & CSP Builder
  function generateSecurityHeaders() {
    const srv = $("proSecHeaderTarget")?.value || "nginx";
    const out = $("proSecHeaderOutput");
    if (!out) return;
    if (srv === "nginx") {
      out.textContent =
`add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline';" always;`;
    } else if (srv === "apache") {
      out.textContent =
`Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Content-Security-Policy "default-src 'self'; img-src 'self' data: https:;"`;
    } else {
      out.textContent =
`/* Cloudflare Pages _headers */
/*
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()`;
    }
  }

  // 6F. Visual 12-Table MySQL ER Relationship Map
  function renderMySqlErMap() {
    const out = $("proSqlErMap");
    if (!out) return;
    const relations = [
      ["accounts (PK: id)", "1 ──► N", "account_bindings (FK: user_id)", "Google / Apple / Microsoft / GitHub / bKash বাইন্ডিং"],
      ["accounts (PK: username)", "1 ──► N", "gigs (FK: seller_username)", "সেলার গিগ ক্যাটালগ ও ৩ প্যাকেজ"],
      ["accounts (PK: username)", "1 ──► N", "jobs (FK: buyer_username)", "বায়ার জব বোর্ড ও কানেক্টস"],
      ["jobs (PK: id)", "1 ──► N", "proposals (FK: job_id)", "ফ্রিল্যান্সার বিড ও প্রপোজাল"],
      ["accounts + gigs", "1 ──► N", "orders_escrow (FK: buyer/seller)", "এসক্রো ফান্ড লক ও ডেলিভারি"],
      ["orders_escrow (PK: id)", "1 ──► N", "double_entry_ledger (TX)", "অপরিবর্তনীয় DEBIT == CREDIT লেজার"],
      ["accounts", "1 ──► N", "bkash_payments (UNI: trx_id)", "বিকাশ (01773860372) ভেরিফিকেশন ও অ্যান্টি-ডুপ্লিকেট"],
      ["accounts", "1 ──► N", "payouts + reviews + activity_logs", "উত্তোলন, রিভিউ ও অডিট ট্রেইল"]
    ];
    out.innerHTML = relations
      .map(
        ([a, rel, b, desc]) =>
          `<div class="list-row" style="gap:8px;flex-wrap:wrap;">` +
          `<div><code>${esc(a)}</code> <strong style="color:var(--brand);margin:0 6px;">${rel}</strong> <code>${esc(b)}</code>` +
          `<div class="small muted">${esc(desc)}</div></div>` +
          `</div>`
      )
      .join("");
  }

  // 6G. Safe Live Markdown -> HTML Previewer (Escaped first — 100% XSS-Safe!)
  function renderMarkdownPreview() {
    const src = $("proMdInput")?.value || "";
    const out = $("proMdPreview");
    if (!out) return;
    let html = esc(src);
    html = html
      .replace(/^### (.+)$/gm, "<h4 style='margin:6px 0;'>$1</h4>")
      .replace(/^## (.+)$/gm, "<h3 style='margin:8px 0;color:var(--brand);'>$1</h3>")
      .replace(/^# (.+)$/gm, "<h2 style='margin:8px 0;color:var(--brand);'>$1</h2>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code style='padding:1px 5px;border-radius:4px;background:rgba(255,255,255,0.08);'>$1</code>")
      .replace(/^- (.+)$/gm, "<div style='padding-left:10px;'>• $1</div>")
      .replace(/\n/g, "<br>");
    out.innerHTML = html;
  }

  // 6H. Color & Data-Rate Unit Converter
  function updateColorAndUnitTool() {
    const hex = String($("proColorPicker")?.value || "#22c55e");
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    if ($("proColorOut")) $("proColorOut").textContent = `HEX: ${hex.toUpperCase()} | RGB: rgb(${r}, ${g}, ${b}) | CSS: rgba(${r}, ${g}, ${b}, 0.25)`;

    const mb = Number($("proUnitMbInput")?.value || 100);
    if ($("proUnitOut")) {
      $("proUnitOut").textContent = `${mb} MB = ${(mb * 1024).toFixed(0)} KB = ${(mb / 1024).toFixed(3)} GB | নেটওয়ার্ক ট্রান্সফার @ 100 Mbps ≈ ${((mb * 8) / 100).toFixed(1)} সেকেন্ড`;
    }
  }

  // ==================== INIT ====================
  function init() {
    // Hook into sub-tab clicks to auto-refresh live panels
    document.querySelectorAll("[data-sql-subbtn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sub = btn.getAttribute("data-sql-subbtn");
        if (sub === "wireshark-lab") {
          buildWiresharkFilter();
          refreshOwnTrafficCapture();
        }
        if (sub === "master-tools") {
          generateGitCommand();
          generateDockerStack();
          updateChmodCalc();
          runCodeDiff();
          generateSecurityHeaders();
          renderMySqlErMap();
          renderMarkdownPreview();
          updateColorAndUnitTool();
        }
      });
    });

    $("wsBuildBtn")?.addEventListener("click", buildWiresharkFilter);
    $("wsCopyFilterBtn")?.addEventListener("click", () => copy($("wsFilterOutput")?.textContent || "", "Wireshark ফিল্টার"));
    $("wsCopyTsharkBtn")?.addEventListener("click", () => copy($("wsTsharkOutput")?.textContent || "", "tshark কমান্ড"));
    $("wsProtoSelect")?.addEventListener("change", buildWiresharkFilter);
    $("wsPortInput")?.addEventListener("input", buildWiresharkFilter);
    $("wsStatusSelect")?.addEventListener("change", buildWiresharkFilter);
    $("wsKeywordInput")?.addEventListener("input", buildWiresharkFilter);
    $("wsRefreshCaptureBtn")?.addEventListener("click", refreshOwnTrafficCapture);
    $("wsTestApiCaptureBtn")?.addEventListener("click", triggerTestApiCapture);

    $("proGitSelect")?.addEventListener("change", generateGitCommand);
    $("proGitMsg")?.addEventListener("input", generateGitCommand);
    $("proGitCopyBtn")?.addEventListener("click", () => copy($("proGitOutput")?.textContent || "", "Git কমান্ড"));
    $("proDockerSelect")?.addEventListener("change", generateDockerStack);
    $("proDockerCopyBtn")?.addEventListener("click", () => copy($("proDockerOutput")?.textContent || "", "Docker কনফিগ"));
    ["chUR", "chUW", "chUX", "chGR", "chGW", "chGX", "chOR", "chOW", "chOX"].forEach((id) => {
      $(id)?.addEventListener("change", updateChmodCalc);
    });
    $("proDiffRunBtn")?.addEventListener("click", runCodeDiff);
    $("proSecHeaderTarget")?.addEventListener("change", generateSecurityHeaders);
    $("proSecHeaderCopyBtn")?.addEventListener("click", () => copy($("proSecHeaderOutput")?.textContent || "", "Security Headers"));
    $("proMdInput")?.addEventListener("input", renderMarkdownPreview);
    $("proColorPicker")?.addEventListener("input", updateColorAndUnitTool);
    $("proUnitMbInput")?.addEventListener("input", updateColorAndUnitTool);

    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1100));
    idle(() => {
      buildWiresharkFilter();
      renderMySqlErMap();
      generateGitCommand();
      generateDockerStack();
      updateChmodCalc();
      generateSecurityHeaders();
      renderMarkdownPreview();
      updateColorAndUnitTool();
    });
  }

  root.OmniProTools = {
    init,
    buildWiresharkFilter,
    applyWiresharkPreset,
    refreshOwnTrafficCapture,
    inspectFrame,
    triggerTestApiCapture,
    generateGitCommand,
    generateDockerStack,
    updateChmodCalc,
    runCodeDiff,
    generateSecurityHeaders,
    renderMySqlErMap,
    renderMarkdownPreview,
    updateColorAndUnitTool
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
