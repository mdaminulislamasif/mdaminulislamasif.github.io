/**
 * ============================================================================
 * OMNIWORK — ALL-IN-ONE INTERACTIVE LABS HUB (v64.0.0)
 * 12 Built-in Real Interactive Labs + 4 Special Platform Lab Bridges = 16 Labs
 * STRICT SECURITY: ZERO eval(), ZERO new Function(), ZERO external CDN deps.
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
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  function copyText(txt, msg = "কপি হয়েছে!") {
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => toast(msg)).catch(() => toast("কপি করা যায়নি।"));
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(msg); } catch {}
      ta.remove();
    }
  }

  function downloadFile(name, content, mime = "text/plain;charset=utf-8") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  const LABS = [
    { id: "code", icon: "💻", cat: "ডেভেলপমেন্ট", name: "কোড ও ওয়েব স্যান্ডবক্স", desc: "লাইভ HTML/CSS/JS এডিটর, টেমপ্লেট, স্যান্ডবক্স প্রিভিউ ও .html ডাউনলোড।" },
    { id: "api", icon: "🔌", cat: "ডেভেলপমেন্ট", name: "API ও Webhook ল্যাব", desc: "GET/POST/PUT/DELETE রিয়েল REST ক্লায়েন্ট, ল্যাটেন্সি ও JSON রেসপন্স ভিউ।" },
    { id: "cyber", icon: "🛡️", cat: "সিকিউরিটি", name: "সাইবার ও ক্রিপ্টো ল্যাব", desc: "WebCrypto SHA-256/512, HMAC, JWT ডিকোডার, Base64/URL ও এনট্রপি পাসওয়ার্ড।" },
    { id: "network", icon: "🌐", cat: "নেটওয়ার্ক", name: "নেটওয়ার্ক, DNS ও সাবনেট", desc: "Cloudflare 1.1.1.1 DoH লাইভ লুকআপ, API পিং টেস্ট ও IPv4 CIDR ক্যালকুলেটর।" },
    { id: "ai", icon: "🤖", cat: "AI ও ডাটা", name: "AI প্রম্পট ও টোকেন ল্যাব", desc: "বাংলা/ইংরেজি টোকেন ও খরচ হিসাব, প্রম্পট আর্কিটেক্ট ও JSON ভ্যালিডেটর।" },
    { id: "data", icon: "📊", cat: "AI ও ডাটা", name: "ডাটা সায়েন্স ও চার্ট ল্যাব", desc: "গড়/মধ্যক/স্ট্যান্ডার্ড ডেভিয়েশন, লাইভ SVG বার চার্ট ও CSV↔JSON কনভার্টার।" },
    { id: "math", icon: "📐", cat: "বিজ্ঞান ও ম্যাথ", name: "ম্যাথ ও ফাংশন গ্রাফার", desc: "সেফ গ্রাফার (Zero-Eval), দ্বিঘাত সমীকরণ সলভার ও ইউনিট কনভার্টার।" },
    { id: "science", icon: "🧪", cat: "বিজ্ঞান ও ম্যাথ", name: "ফিজিক্স ও কেমিস্ট্রি ল্যাব", desc: "প্রজেক্টাইল সিমুলেটর, ওহমের সূত্র ও ৩৬+ মৌলের মোলার ভর ক্যালকুলেটর।" },
    { id: "design", icon: "🎨", cat: "ডিজাইন ও মিডিয়া", name: "UI/UX ও কালার ল্যাব", desc: "CSS গ্রেডিয়েন্ট বিল্ডার, WCAG 2.1 কন্ট্রাস্ট চেকার ও গ্লাস/শ্যাডো জেনারেটর।" },
    { id: "media", icon: "🎬", cat: "ডিজাইন ও মিডিয়া", name: "অডিও সিন্থ ও ইমেজ ল্যাব", desc: "Web Audio API সিন্থ/ওয়েভফর্ম ও ব্রাউজার ইমেজ কম্প্রেসার (WebP/JPEG)।" },
    { id: "devtools", icon: "🔍", cat: "ডেভেলপমেন্ট", name: "RegEx, JSON, Diff ও Cron", desc: "লাইভ RegEx হাইলাইটার, JSON ফরম্যাটার, টেক্সট ডিফ ও Cron শিডিউল পরিদর্শক।" },
    { id: "gaming", icon: "🎮", cat: "ই-স্পোর্টস", name: "গেমিং পারফরম্যান্স ল্যাব", desc: "রিঅ্যাকশন টাইম (ms), ৫ সেকেন্ড CPS টেস্ট ও Free Fire/PUBG eDPI কনভার্টার।" }
  ];

  const SPECIAL_LABS = [
    { tab: "sql-studio", icon: "🗄️", name: "SQL, MySQL 8.0 ও Wireshark ল্যাব", desc: "ডাটাবেজ স্কিমা, ER ম্যাপ, প্যাকেট অ্যানালাইসিস ও ডিজিটাল ফরেনসিক্স।" },
    { tab: "algorithms", icon: "⚡", name: "অ্যালগরিদম ও র‍্যাংকিং ল্যাব", desc: "গিগ র‍্যাংকিং, বিডিং অকশন ও এসক্রো হিসাব অ্যালগরিদম।" },
    { tab: "engineering-suite", icon: "⚙️", name: "ইঞ্জিনিয়ারিং ও পেমেন্ট ল্যাব", desc: "অ্যাকাউন্ট ভেরিফিকেশন, পেমেন্ট ও সিস্টেম ইঞ্জিনিয়ারিং।" },
    { tab: "dns", icon: "☁️", name: "Cloudflare 1.1.1.1 DNS সেন্টার", desc: "কাস্টম ডোমেইন CNAME, SPF, DKIM, DMARC জেনারেটর ও লাইভ চেক।" }
  ];

  const STATE = {
    activeLab: "overview",
    search: "",
    // Audio synth
    audioCtx: null,
    osc: null,
    gain: null,
    // Reaction game
    reactPhase: "idle", // idle | wait | go | result
    reactTimer: null,
    reactStart: 0,
    reactHistory: [],
    // CPS game
    cpsRunning: false,
    cpsCount: 0,
    cpsEnd: 0,
    cpsTimer: null,
    cpsBest: 0,
    // Code sandbox
    codeHtml: `<div class="card">\n  <span class="badge">LIVE LAB</span>\n  <h2>অমনিওয়ার্ক কোড স্যান্ডবক্স</h2>\n  <p>এখানে HTML, CSS ও JS লিখে সাথে সাথে আউটপুট দেখুন!</p>\n  <button id="btn">ক্লিক করুন: 0</button>\n</div>`,
    codeCss: `body { margin:0; min-height:100vh; display:grid; place-items:center; background:#09090d; color:#f8fafc; font-family:system-ui,sans-serif; }\n.card { max-width:340px; padding:24px; border-radius:16px; background:#12121b; border:1px solid rgba(255,42,109,.35); text-align:center; box-shadow:0 16px 40px rgba(0,0,0,.5); }\n.badge { display:inline-block; font-size:11px; font-weight:700; padding:3px 10px; border-radius:99px; background:rgba(255,42,109,.18); color:#ff7aa8; margin-bottom:10px; }\nbutton { margin-top:12px; padding:10px 18px; border:none; border-radius:10px; background:#ff2a6d; color:#fff; font-weight:700; cursor:pointer; }`,
    codeJs: `let n = 0;\nconst btn = document.getElementById('btn');\nbtn.addEventListener('click', () => { n++; btn.textContent = 'ক্লিক করুন: ' + n; });`,
    // Image compressor
    compressedUrl: "",
    compressedExt: "webp"
  };

  // ==========================================================================
  // SAFE RECURSIVE-DESCENT MATH PARSER (ZERO eval / ZERO new Function!)
  // Supports: + - * / ^ unary- () x pi e sin cos tan sqrt abs log ln exp
  // ==========================================================================
  function tokenizeMath(expr) {
    const s = String(expr || "").toLowerCase().replace(/\s+/g, "");
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if ((ch >= "0" && ch <= "9") || ch === ".") {
        let j = i;
        while (j < s.length && ((s[j] >= "0" && s[j] <= "9") || s[j] === ".")) j++;
        const num = Number(s.slice(i, j));
        if (!Number.isFinite(num)) throw new Error("Invalid number");
        tokens.push({ t: "num", v: num });
        i = j;
      } else if (ch >= "a" && ch <= "z") {
        let j = i;
        while (j < s.length && s[j] >= "a" && s[j] <= "z") j++;
        tokens.push({ t: "id", v: s.slice(i, j) });
        i = j;
      } else if ("+-*/^()".includes(ch)) {
        tokens.push({ t: "op", v: ch });
        i++;
      } else {
        throw new Error(`Unsupported char: ${ch}`);
      }
    }
    return tokens;
  }

  function compileSafeMath(expr) {
    const tokens = tokenizeMath(expr);
    const funcs = {
      sin: Math.sin, cos: Math.cos, tan: Math.tan,
      sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp,
      ln: Math.log, log: (v) => Math.log10(v)
    };
    return function evaluate(xVal) {
      let pos = 0;
      const peek = () => tokens[pos];
      const eat = () => tokens[pos++];

      function parseExpr() {
        let left = parseTerm();
        while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
          const op = eat().v;
          const right = parseTerm();
          left = op === "+" ? left + right : left - right;
        }
        return left;
      }
      function parseTerm() {
        let left = parsePower();
        while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/")) {
          const op = eat().v;
          const right = parsePower();
          left = op === "*" ? left * right : left / right;
        }
        return left;
      }
      function parsePower() {
        let base = parseUnary();
        if (peek() && peek().t === "op" && peek().v === "^") {
          eat();
          return Math.pow(base, parsePower());
        }
        return base;
      }
      function parseUnary() {
        if (peek() && peek().t === "op" && peek().v === "-") { eat(); return -parseUnary(); }
        if (peek() && peek().t === "op" && peek().v === "+") { eat(); return parseUnary(); }
        return parsePrimary();
      }
      function parsePrimary() {
        const tk = eat();
        if (!tk) throw new Error("Unexpected end");
        if (tk.t === "num") return tk.v;
        if (tk.t === "id") {
          if (tk.v === "x") return xVal;
          if (tk.v === "pi") return Math.PI;
          if (tk.v === "e") return Math.E;
          if (funcs[tk.v]) {
            if (!peek() || peek().t !== "op" || peek().v !== "(") throw new Error(`Expected '(' after ${tk.v}`);
            eat();
            const arg = parseExpr();
            if (!peek() || peek().t !== "op" || peek().v !== ")") throw new Error("Missing ')'");
            eat();
            return funcs[tk.v](arg);
          }
          throw new Error(`Unknown identifier: ${tk.v}`);
        }
        if (tk.t === "op" && tk.v === "(") {
          const val = parseExpr();
          if (!peek() || peek().t !== "op" || peek().v !== ")") throw new Error("Missing ')'");
          eat();
          return val;
        }
        throw new Error("Invalid syntax");
      }
      const res = parseExpr();
      if (pos !== tokens.length) throw new Error("Trailing tokens");
      return res;
    };
  }

  // ==========================================================================
  // IUPAC ATOMIC MASSES (36+ Common Elements) & FORMULA PARSER
  // ==========================================================================
  const ATOMIC_MASS = {
    H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999,
    F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06,
    Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078, Ti: 47.867, Cr: 51.996, Mn: 54.938, Fe: 55.845,
    Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.868, Sn: 118.71,
    I: 126.904, Ba: 137.327, Pt: 195.084, Au: 196.967, Hg: 200.592, Pb: 207.2
  };

  function parseChemicalFormula(raw) {
    const f = String(raw || "").trim();
    if (!f) throw new Error("ফর্মুলা লিখুন (যেমন H2O, Ca(OH)2)");
    const stack = [{}];
    let i = 0;
    while (i < f.length) {
      const ch = f[i];
      if (ch === "(" || ch === "[") {
        stack.push({});
        i++;
      } else if (ch === ")" || ch === "]") {
        i++;
        let numStr = "";
        while (i < f.length && /\d/.test(f[i])) { numStr += f[i++]; }
        const mult = numStr ? parseInt(numStr, 10) : 1;
        const top = stack.pop();
        if (!stack.length) throw new Error("বন্ধনী মেলেনি!");
        for (const el of Object.keys(top)) {
          stack[stack.length - 1][el] = (stack[stack.length - 1][el] || 0) + top[el] * mult;
        }
      } else if (/[A-Z]/.test(ch)) {
        let el = ch;
        i++;
        while (i < f.length && /[a-z]/.test(f[i])) { el += f[i++]; }
        if (!(el in ATOMIC_MASS)) throw new Error(`অজানা মৌল: ${el}`);
        let numStr = "";
        while (i < f.length && /\d/.test(f[i])) { numStr += f[i++]; }
        const cnt = numStr ? parseInt(numStr, 10) : 1;
        stack[stack.length - 1][el] = (stack[stack.length - 1][el] || 0) + cnt;
      } else if (ch === " ") {
        i++;
      } else {
        throw new Error(`অবৈধ চিহ্ন: ${ch}`);
      }
    }
    if (stack.length !== 1) throw new Error("বন্ধনী সঠিকভাবে বন্ধ করা হয়নি!");
    const counts = stack[0];
    let total = 0;
    const parts = [];
    for (const [el, cnt] of Object.entries(counts)) {
      const m = ATOMIC_MASS[el] * cnt;
      total += m;
      parts.push({ el, cnt, mass: m });
    }
    if (!parts.length) throw new Error("ফর্মুলা খালি!");
    return { total, parts };
  }

  // ==========================================================================
  // RENDER NAVIGATION & OVERVIEW
  // ==========================================================================
  function renderTopBar() {
    const q = STATE.search.trim().toLowerCase();
    const btns = LABS.map((l) =>
      `<button class="btn ${STATE.activeLab === l.id ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniAllLabs.open('${l.id}')">${l.icon} ${esc(l.name.split(" ")[0])}</button>`
    ).join("");
    return (
      `<div class="panel" style="padding:12px 14px;margin-bottom:16px;display:flex;flex-direction:column;gap:10px;">` +
      `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn ${STATE.activeLab === "overview" ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniAllLabs.open('overview')">সব ল্যাব (১৬)</button>` +
      `<span class="pill pill-green">১২টি লাইভ + ৪টি স্পেশাল</span>` +
      `</div>` +
      `<input id="labsSearchInput" type="text" placeholder="ল্যাব খুঁজুন (যেমন: কোড, AI, ম্যাথ, API, সাইবার...)" value="${esc(q)}" oninput="OmniAllLabs.setSearch(this.value)" style="width:min(300px,100%);height:34px;min-height:34px;font-size:12.5px;" />` +
      `</div>` +
      `<div class="trn-subnav-scroll">${btns}</div>` +
      `</div>`
    );
  }

  function renderOverview() {
    const q = STATE.search.trim().toLowerCase();
    const list = LABS.filter((l) => !q || `${l.name} ${l.desc} ${l.cat} ${l.id}`.toLowerCase().includes(q));
    const cards = list.length
      ? list.map((l) =>
          `<div class="panel lab-card" onclick="OmniAllLabs.open('${l.id}')">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">` +
          `<span class="lab-icon-badge">${l.icon}</span>` +
          `<span class="pill">${esc(l.cat)}</span>` +
          `</div>` +
          `<h3 style="margin:0 0 6px;font-size:16px;">${esc(l.name)}</h3>` +
          `<p class="small muted" style="margin:0 0 14px;line-height:1.55;">${esc(l.desc)}</p>` +
          `<button class="btn btn-outline btn-sm" type="button" style="margin-top:auto;width:100%;">ল্যাব খুলুন →</button>` +
          `</div>`
        ).join("")
      : `<div class="panel"><p class="muted small" style="margin:0;text-align:center;padding:18px;">কোনো ল্যাব পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</p></div>`;

    const specials = SPECIAL_LABS.map((s) =>
      `<div class="panel lab-card" onclick="switchTab('${s.tab}')">` +
      `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;"><span class="lab-icon-badge">${s.icon}</span><strong>${esc(s.name)}</strong></div>` +
      `<p class="small muted" style="margin:0 0 12px;line-height:1.5;">${esc(s.desc)}</p>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:auto;width:100%;">স্পেশাল ল্যাব খুলুন →</button>` +
      `</div>`
    ).join("");

    return (
      `<div class="labs-grid" style="margin-bottom:24px;">${cards}</div>` +
      `<div class="section-head" style="margin:24px 0 12px;"><div><h2 style="font-size:1.25rem;margin:0 0 4px;">প্ল্যাটফর্মের আরও ৪টি স্পেশাল ল্যাব</h2><p class="small muted" style="margin:0;">SQL/Wireshark, অ্যালগরিদম, ইঞ্জিনিয়ারিং ও লাইভ DNS সেন্টার</p></div></div>` +
      `<div class="labs-grid">${specials}</div>`
    );
  }

  // ==========================================================================
  // 1. CODE & WEB SANDBOX LAB
  // ==========================================================================
  function renderCodeLab() {
    return (
      `<div class="panel" style="padding:18px;">` +
      `<div class="row-actions" style="justify-content:space-between;margin-bottom:12px;">` +
      `<div><h2 style="margin:0;font-size:18px;">💻 কোড ও ওয়েব স্যান্ডবক্স ল্যাব</h2><p class="small muted" style="margin:2px 0 0;">নিরাপদ iframe স্যান্ডবক্সে সাথে সাথে HTML, CSS ও JS চালান।</p></div>` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.loadCodeTpl('card')">কার্ড টেমপ্লেট</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.loadCodeTpl('counter')">কাউন্টার</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.loadCodeTpl('clock')">ডিজিটাল ক্লক</button>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.runCode()">▶ রান করুন</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.downloadCode()">ডাউনলোড .html</button>` +
      `</div></div>` +
      `<div class="three-col" style="gap:10px;margin-bottom:12px;">` +
      `<label class="field">HTML<textarea id="labCodeHtml" rows="8" class="mono">${esc(STATE.codeHtml)}</textarea></label>` +
      `<label class="field">CSS<textarea id="labCodeCss" rows="8" class="mono">${esc(STATE.codeCss)}</textarea></label>` +
      `<label class="field">JavaScript<textarea id="labCodeJs" rows="8" class="mono">${esc(STATE.codeJs)}</textarea></label>` +
      `</div>` +
      `<iframe id="labCodeFrame" title="Live Code Sandbox Preview" sandbox="allow-scripts" style="width:100%;height:300px;border-radius:12px;border:1px solid rgba(255,255,255,0.12);background:#09090d;"></iframe>` +
      `</div>`
    );
  }

  function loadCodeTpl(kind) {
    if (kind === "counter") {
      STATE.codeHtml = `<div class="box"><h1>0</h1><div><button id="m">−</button><button id="r">রিসেট</button><button id="p">+</button></div></div>`;
      STATE.codeCss = `body{margin:0;height:100vh;display:grid;place-items:center;background:#09090d;color:#fff;font-family:system-ui}.box{text-align:center;padding:24px 36px;border-radius:16px;background:#12121b;border:1px solid #333}h1{font-size:48px;margin:0 0 14px;color:#ff2a6d}button{margin:0 5px;padding:10px 18px;border:none;border-radius:10px;background:#222230;color:#fff;font-size:16px;font-weight:700;cursor:pointer}`;
      STATE.codeJs = `let c=0;const h=document.querySelector('h1');document.getElementById('p').onclick=()=>h.textContent=++c;document.getElementById('m').onclick=()=>h.textContent=--c;document.getElementById('r').onclick=()=>h.textContent=(c=0);`;
    } else if (kind === "clock") {
      STATE.codeHtml = `<div class="clk"><div id="t">--:--:--</div><small id="d"></small></div>`;
      STATE.codeCss = `body{margin:0;height:100vh;display:grid;place-items:center;background:#09090d;color:#fff;font-family:monospace}.clk{text-align:center;padding:28px 40px;border-radius:18px;background:#12121b;border:1px solid rgba(255,42,109,.4)}#t{font-size:44px;font-weight:700;color:#ff7aa8;letter-spacing:2px}small{color:#94a3b8;font-size:14px}`;
      STATE.codeJs = `function u(){const d=new Date();document.getElementById('t').textContent=d.toLocaleTimeString();document.getElementById('d').textContent=d.toDateString();}u();setInterval(u,1000);`;
    } else {
      STATE.codeHtml = `<div class="card">\n  <span class="badge">LIVE LAB</span>\n  <h2>অমনিওয়ার্ক কোড স্যান্ডবক্স</h2>\n  <p>এখানে HTML, CSS ও JS লিখে সাথে সাথে আউটপুট দেখুন!</p>\n  <button id="btn">ক্লিক করুন: 0</button>\n</div>`;
      STATE.codeCss = `body { margin:0; min-height:100vh; display:grid; place-items:center; background:#09090d; color:#f8fafc; font-family:system-ui,sans-serif; }\n.card { max-width:340px; padding:24px; border-radius:16px; background:#12121b; border:1px solid rgba(255,42,109,.35); text-align:center; box-shadow:0 16px 40px rgba(0,0,0,.5); }\n.badge { display:inline-block; font-size:11px; font-weight:700; padding:3px 10px; border-radius:99px; background:rgba(255,42,109,.18); color:#ff7aa8; margin-bottom:10px; }\nbutton { margin-top:12px; padding:10px 18px; border:none; border-radius:10px; background:#ff2a6d; color:#fff; font-weight:700; cursor:pointer; }`;
      STATE.codeJs = `let n = 0;\nconst btn = document.getElementById('btn');\nbtn.addEventListener('click', () => { n++; btn.textContent = 'ক্লিক করুন: ' + n; });`;
    }
    if ($("labCodeHtml")) $("labCodeHtml").value = STATE.codeHtml;
    if ($("labCodeCss")) $("labCodeCss").value = STATE.codeCss;
    if ($("labCodeJs")) $("labCodeJs").value = STATE.codeJs;
    runCode();
  }

  function buildCodeDoc() {
    const h = $("labCodeHtml")?.value ?? STATE.codeHtml;
    const c = $("labCodeCss")?.value ?? STATE.codeCss;
    const j = $("labCodeJs")?.value ?? STATE.codeJs;
    STATE.codeHtml = h; STATE.codeCss = c; STATE.codeJs = j;
    const closeScript = "<" + "/script>";
    return `<!doctype html><html lang="bn"><head><meta charset="utf-8"><style>${c}</style></head><body>${h}<script>${j}${closeScript}</body></html>`;
  }

  function runCode() {
    const frame = $("labCodeFrame");
    if (!frame) return;
    frame.srcdoc = buildCodeDoc();
  }

  function downloadCode() {
    downloadFile("omniwork-sandbox.html", buildCodeDoc(), "text/html;charset=utf-8");
    toast("omniwork-sandbox.html ডাউনলোড হয়েছে!");
  }

  // ==========================================================================
  // 2. LIVE REST API & WEBHOOK LAB
  // ==========================================================================
  function renderApiLab() {
    const base = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
    return (
      `<div class="panel" style="padding:18px;">` +
      `<h2 style="margin:0 0 4px;font-size:18px;">🔌 লাইভ API ও Webhook টেস্ট ল্যাব</h2>` +
      `<p class="small muted" style="margin:0 0 12px;">সরাসরি লাইভ সার্ভার বা যেকোনো পাবলিক REST API-তে রিকোয়েস্ট পাঠিয়ে রেসপন্স ও ল্যাটেন্সি দেখুন।</p>` +
      `<div class="trn-chips-scroll" style="margin-bottom:10px;">` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setApiUrl('${base}/api/v1/health')">Health</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setApiUrl('${base}/api/v1/tournaments/list')">Tournaments</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setApiUrl('${base}/api/v1/gigs')">Gigs</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setApiUrl('${base}/api/v1/payment/rails')">Payment Rails</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setApiUrl('${base}/api/v1/openapi.json')">OpenAPI 3.1</button>` +
      `</div>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">` +
      `<select id="labApiMethod" style="width:110px;"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select>` +
      `<input id="labApiUrl" type="text" value="${base}/api/v1/health" style="flex:1;min-width:220px;" />` +
      `<button class="btn btn-brand" type="button" onclick="OmniAllLabs.sendApi()">রিকোয়েস্ট পাঠান</button>` +
      `</div>` +
      `<div class="two-col" style="gap:10px;margin-bottom:12px;">` +
      `<label class="field">Headers (JSON)<textarea id="labApiHeaders" rows="3" class="mono">{}</textarea></label>` +
      `<label class="field">Body (JSON — POST/PUT)<textarea id="labApiBody" rows="3" class="mono">{}</textarea></label>` +
      `</div>` +
      `<div id="labApiMeta" class="row-actions" style="margin-bottom:8px;gap:6px;"><span class="pill">প্রস্তুত</span></div>` +
      `<pre id="labApiOut" class="code-box" style="min-height:140px;">// রেসপন্স এখানে দেখাবে...</pre>` +
      `</div>`
    );
  }

  function setApiUrl(url) {
    if ($("labApiUrl")) $("labApiUrl").value = url;
    if ($("labApiMethod")) $("labApiMethod").value = "GET";
    sendApi();
  }

  async function sendApi() {
    const url = ($("labApiUrl")?.value || "").trim();
    const method = $("labApiMethod")?.value || "GET";
    const meta = $("labApiMeta");
    const out = $("labApiOut");
    if (!url || !out || !meta) return;
    meta.innerHTML = `<span class="pill pill-warn">পাঠানো হচ্ছে...</span>`;
    let headers = {};
    try { headers = JSON.parse($("labApiHeaders")?.value || "{}"); } catch { return toast("Headers সঠিক JSON নয়!"); }
    const opts = { method, headers };
    if (method === "POST" || method === "PUT") {
      opts.headers = { "Content-Type": "application/json", ...opts.headers };
      opts.body = $("labApiBody")?.value || "{}";
    }
    const t0 = performance.now();
    try {
      const res = await fetch(url, opts);
      const text = await res.text();
      const ms = Math.round(performance.now() - t0);
      const kb = (text.length / 1024).toFixed(2);
      meta.innerHTML =
        `<span class="pill ${res.ok ? "pill-green" : "pill-red"}">HTTP ${res.status} ${esc(res.statusText)}</span>` +
        `<span class="pill pill-blue">${ms} ms</span>` +
        `<span class="pill">${kb} KB</span>`;
      try { out.textContent = JSON.stringify(JSON.parse(text), null, 2); }
      catch { out.textContent = text; }
    } catch (err) {
      meta.innerHTML = `<span class="pill pill-red">নেটওয়ার্ক ত্রুটি</span>`;
      out.textContent = String(err.message || err);
    }
  }

  // ==========================================================================
  // 3. CYBERSECURITY & WEBCRYPTO LAB
  // ==========================================================================
  function renderCyberLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">WebCrypto হ্যাশ ও HMAC জেনারেটর</h3>` +
      `<label class="field" style="margin-bottom:8px;">ইনপুট টেক্সট<textarea id="labCryInput" rows="3" placeholder="যেমন: OmniWork Secure Data">OmniWork Secure v64</textarea></label>` +
      `<label class="field" style="margin-bottom:10px;">HMAC সিক্রেট কী (ঐচ্ছিক)<input id="labCryKey" type="text" placeholder="my-secret-key" /></label>` +
      `<div class="row-actions" style="gap:6px;margin-bottom:10px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.runHash('SHA-256')">SHA-256</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.runHash('SHA-384')">SHA-384</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.runHash('SHA-512')">SHA-512</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.runHmac()">HMAC-256</button>` +
      `</div>` +
      `<pre id="labCryOut" class="code-box" style="min-height:80px;">হ্যাশ আউটপুট...</pre>` +
      `<h3 class="panel-title" style="margin-top:16px;">Base64 ও URL কনভার্টার</h3>` +
      `<div class="row-actions" style="gap:6px;margin-top:8px;">` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.b64(true)">Base64 এনকোড</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.b64(false)">Base64 ডিকোড</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.urlEnc(true)">URL এনকোড</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.urlEnc(false)">URL ডিকোড</button>` +
      `</div></div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">JWT টোকেন ডিকোডার</h3>` +
      `<textarea id="labJwtIn" rows="3" class="mono" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."></textarea>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:8px;" onclick="OmniAllLabs.decodeJwt()">JWT ডিকোড করুন</button>` +
      `<pre id="labJwtOut" class="code-box" style="margin-top:8px;min-height:90px;">হেডার ও পেলোড এখানে দেখাবে...</pre>` +
      `<h3 class="panel-title" style="margin-top:16px;">পাসওয়ার্ড এনট্রপি ও CSPRNG জেনারেটর</h3>` +
      `<div style="display:flex;gap:8px;margin-bottom:8px;">` +
      `<input id="labPwIn" type="text" placeholder="পাসওয়ার্ড যাচাই করুন" oninput="OmniAllLabs.checkPw()" style="flex:1;" />` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.genPw()">তৈরি করুন</button>` +
      `</div>` +
      `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><span class="small muted">দৈর্ঘ্য:</span><input id="labPwLen" type="range" min="12" max="40" value="20" oninput="$('labPwLenVal').textContent=this.value" style="flex:1;" /><strong id="labPwLenVal">20</strong></div>` +
      `<div id="labPwStats" class="small muted">শক্তিশালী পাসওয়ার্ডের জন্য ১৬+ অক্ষর ব্যবহার করুন।</div>` +
      `</div></div>`
    );
  }

  function bufHex(buf) {
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function runHash(alg) {
    const text = $("labCryInput")?.value || "";
    const out = $("labCryOut");
    if (!out) return;
    const digest = await crypto.subtle.digest(alg, new TextEncoder().encode(text));
    out.textContent = `${alg}:\n${bufHex(digest)}`;
  }

  async function runHmac() {
    const text = $("labCryInput")?.value || "";
    const secret = $("labCryKey")?.value || "omniwork-hmac-key";
    const out = $("labCryOut");
    if (!out) return;
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode(text));
    out.textContent = `HMAC-SHA256:\n${bufHex(sig)}`;
  }

  function b64(encode) {
    const inp = $("labCryInput")?.value || "";
    const out = $("labCryOut");
    if (!out) return;
    try {
      if (encode) {
        const bytes = new TextEncoder().encode(inp);
        let bin = "";
        bytes.forEach((b) => { bin += String.fromCharCode(b); });
        out.textContent = `Base64 Encoded:\n${btoa(bin)}`;
      } else {
        const bin = atob(inp.trim());
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        out.textContent = `Base64 Decoded:\n${new TextDecoder().decode(bytes)}`;
      }
    } catch (e) { out.textContent = `Error: ${e.message}`; }
  }

  function urlEnc(encode) {
    const inp = $("labCryInput")?.value || "";
    const out = $("labCryOut");
    if (!out) return;
    try {
      out.textContent = encode ? encodeURIComponent(inp) : decodeURIComponent(inp);
    } catch (e) { out.textContent = `Error: ${e.message}`; }
  }

  function decodeJwt() {
    const tok = ($("labJwtIn")?.value || "").trim();
    const out = $("labJwtOut");
    if (!out) return;
    const parts = tok.split(".");
    if (parts.length < 2) { out.textContent = "সঠিক JWT ফরম্যাট নয় (header.payload.sig)।"; return; }
    const dec = (s) => {
      const b = s.replace(/-/g, "+").replace(/_/g, "/");
      const pad = b + "=".repeat((4 - (b.length % 4)) % 4);
      return JSON.parse(atob(pad));
    };
    try {
      const header = dec(parts[0]);
      const payload = dec(parts[1]);
      let expInfo = "";
      if (payload.exp) {
        const dt = new Date(payload.exp * 1000);
        expInfo = `\n\nExpiry: ${dt.toISOString()} (${dt.getTime() < Date.now() ? "মেয়াদ শেষ ❌" : "সক্রিয় ✓"})`;
      }
      out.textContent = `Header:\n${JSON.stringify(header, null, 2)}\n\nPayload:\n${JSON.stringify(payload, null, 2)}${expInfo}`;
    } catch (e) { out.textContent = `Decode Error: ${e.message}`; }
  }

  function checkPw() {
    const pw = $("labPwIn")?.value || "";
    const el = $("labPwStats");
    if (!el) return;
    if (!pw) { el.innerHTML = "শক্তিশালী পাসওয়ার্ডের জন্য ১৬+ অক্ষর ব্যবহার করুন।"; return; }
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/\d/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
    const bits = Math.round(pw.length * Math.log2(Math.max(1, pool)));
    const tier = bits >= 80 ? "অত্যন্ত শক্তিশালী ✓" : bits >= 60 ? "শক্তিশালী" : bits >= 40 ? "মাঝারি" : "দুর্বল ⚠️";
    const cls = bits >= 80 ? "pill-green" : bits >= 60 ? "pill-blue" : bits >= 40 ? "pill-warn" : "pill-red";
    el.innerHTML = `<span class="pill ${cls}">${tier}</span> <strong>${bits} bits</strong> এনট্রপি • দৈর্ঘ্য ${pw.length}`;
  }

  function genPw() {
    const len = Math.max(12, Math.min(40, parseInt($("labPwLen")?.value || "20", 10)));
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*-_+=";
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    const pw = [...arr].map((n) => chars[n % chars.length]).join("");
    if ($("labPwIn")) $("labPwIn").value = pw;
    checkPw();
    copyText(pw, "নতুন পাসওয়ার্ড তৈরি ও কপি হয়েছে!");
  }

  // ==========================================================================
  // 4. NETWORK, DNS & CIDR SUBNET LAB
  // ==========================================================================
  function renderNetworkLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">Cloudflare 1.1.1.1 DoH লাইভ DNS লুকআপ</h3>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">` +
      `<input id="labDnsDomain" type="text" value="asifgk.pages.dev" style="flex:1;min-width:160px;" />` +
      `<select id="labDnsType" style="width:92px;"><option>A</option><option>AAAA</option><option>CNAME</option><option>MX</option><option>TXT</option><option>NS</option></select>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.runDns()">চেক করুন</button>` +
      `</div>` +
      `<pre id="labDnsOut" class="code-box" style="min-height:110px;">ডোমেইন লিখে চেক করুন...</pre>` +
      `<div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;">` +
      `<strong>এজ API পিং ল্যাটেন্সি টেস্ট (৫ বার)</strong>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.runPing()">পিং টেস্ট শুরু</button>` +
      `</div>` +
      `<div id="labPingOut" class="small muted" style="margin-top:8px;">প্রস্তুত</div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">IPv4 CIDR ও সাবনেট ক্যালকুলেটর</h3>` +
      `<div style="display:flex;gap:8px;margin-bottom:12px;">` +
      `<input id="labCidrIn" type="text" value="192.168.1.0/24" style="flex:1;" />` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.calcCidr()">হিসাব করুন</button>` +
      `</div>` +
      `<div id="labCidrOut" class="small muted">CIDR লিখে হিসাব করুন (যেমন 10.0.0.0/16)।</div>` +
      `</div></div>`
    );
  }

  async function runDns() {
    const dom = ($("labDnsDomain")?.value || "").trim();
    const type = $("labDnsType")?.value || "A";
    const out = $("labDnsOut");
    if (!dom || !out) return;
    out.textContent = `Querying Cloudflare 1.1.1.1 for ${dom} (${type})...`;
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(dom)}&type=${encodeURIComponent(type)}`, {
        headers: { Accept: "application/dns-json" }
      });
      const data = await res.json();
      const ans = (data.Answer || []).map((a) => `${a.name}  TTL=${a.TTL}  ${a.data}`).join("\n");
      out.textContent = ans || `No ${type} records found (Status ${data.Status}).`;
    } catch (e) { out.textContent = `DNS Error: ${e.message}`; }
  }

  async function runPing() {
    const el = $("labPingOut");
    if (!el) return;
    el.textContent = "পিং চলছে...";
    const url = "https://omniwork-arena-api.omniwork-arena-api.workers.dev/api/v1/health";
    const times = [];
    for (let i = 0; i < 5; i++) {
      const t0 = performance.now();
      try {
        await fetch(url + "?p=" + Date.now() + "_" + i, { cache: "no-store" });
        times.push(Math.round(performance.now() - t0));
      } catch {}
    }
    if (!times.length) { el.textContent = "পিং ব্যর্থ হয়েছে।"; return; }
    const min = Math.min(...times);
    const max = Math.max(...times);
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    el.innerHTML = `<span class="pill pill-green">Avg: ${avg}ms</span> <span class="pill">Min: ${min}ms</span> <span class="pill">Max: ${max}ms</span> <span class="small muted">(${times.join(", ")} ms)</span>`;
  }

  function calcCidr() {
    const raw = ($("labCidrIn")?.value || "").trim();
    const out = $("labCidrOut");
    if (!out) return;
    const m = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
    if (!m) { out.innerHTML = `<span class="pill pill-red">সঠিক CIDR নয় (যেমন 192.168.1.0/24)</span>`; return; }
    const octs = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    const prefix = Number(m[5]);
    if (octs.some((o) => o > 255) || prefix < 0 || prefix > 32) {
      out.innerHTML = `<span class="pill pill-red">IP বা Prefix সীমার বাইরে!</span>`;
      return;
    }
    const ipInt = ((octs[0] << 24) | (octs[1] << 16) | (octs[2] << 8) | octs[3]) >>> 0;
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const wild = (~mask) >>> 0;
    const net = (ipInt & mask) >>> 0;
    const bcast = (net | wild) >>> 0;
    const toIp = (n) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const first = prefix >= 31 ? net : net + 1;
    const last = prefix >= 31 ? bcast : bcast - 1;
    out.innerHTML =
      `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Network</div><strong class="mono">${toIp(net)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Broadcast</div><strong class="mono">${toIp(bcast)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Subnet Mask</div><strong class="mono">${toIp(mask)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Wildcard</div><strong class="mono">${toIp(wild)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Usable Range</div><strong class="mono" style="font-size:12px;">${toIp(first)} – ${toIp(last)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Total / Usable</div><strong>${total.toLocaleString()} / ${usable.toLocaleString()}</strong></div>` +
      `</div>`;
  }

  // ==========================================================================
  // 5. AI PROMPT & TOKEN LAB
  // ==========================================================================
  function renderAiLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">টোকেন ও API খরচ হিসাব (বাংলা/ইংরেজি)</h3>` +
      `<textarea id="labAiText" rows="5" placeholder="এখানে আপনার প্রম্পট বা লেখা পেস্ট করুন..." oninput="OmniAllLabs.calcAiTokens()">বাংলাদেশের একটি আধুনিক ফ্রিল্যান্স মার্কেটপ্লেসের জন্য প্রফেশনাল মার্কেটিং প্ল্যান তৈরি করো।</textarea>` +
      `<div id="labAiStats" style="margin-top:10px;"></div>` +
      `<div class="row-actions" style="margin-top:12px;"><button class="btn btn-outline btn-sm" type="button" onclick="switchTab('hermes')">Hermes AI স্টুডিও খুলুন →</button></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">স্ট্রাকচার্ড প্রম্পট আর্কিটেক্ট</h3>` +
      `<div class="stack-list" style="gap:8px;">` +
      `<label class="field">রোল (Role)<input id="labPrRole" type="text" value="সিনিয়র ফুল-স্ট্যাক ইঞ্জিনিয়ার" /></label>` +
      `<label class="field">লক্ষ্য (Goal)<input id="labPrGoal" type="text" value="নিরাপদ REST API ডিজাইন করা" /></label>` +
      `<label class="field">দর্শক / শর্ত (Constraints)<input id="labPrRule" type="text" value="বাংলায়, সহজ ও সংক্ষিপ্ত বুলেট পয়েন্টে" /></label>` +
      `<label class="field">আউটপুট ফরম্যাট<select id="labPrFmt"><option>Markdown বুলেট</option><option>JSON অবজেক্ট</option><option>ক্লিন কোড + ব্যাখ্যা</option><option>চেকলিস্ট টেবিল</option></select></label>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.buildPrompt()">প্রম্পট তৈরি ও কপি করুন</button>` +
      `<pre id="labPrOut" class="code-box" style="min-height:90px;">প্রম্পট আউটপুট...</pre>` +
      `</div></div></div>`
    );
  }

  function calcAiTokens() {
    const txt = $("labAiText")?.value || "";
    const el = $("labAiStats");
    if (!el) return;
    const chars = txt.length;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const bnChars = (txt.match(/[\u0980-\u09FF]/g) || []).length;
    const asciiChars = chars - bnChars;
    const estTokens = Math.max(0, Math.ceil(asciiChars / 4 + bnChars / 2.1));
    const costFlashUsd = (estTokens / 1e6) * 0.10;
    const costProUsd = (estTokens / 1e6) * 1.25;
    const costGpt4oUsd = (estTokens / 1e6) * 2.50;
    const costClaudeUsd = (estTokens / 1e6) * 3.00;
    const fx = Number(root.state?.fxRate || 120);
    el.innerHTML =
      `<div class="row-actions" style="gap:6px;margin-bottom:8px;">` +
      `<span class="pill pill-blue">শব্দ: ${words}</span>` +
      `<span class="pill">অক্ষর: ${chars}</span>` +
      `<span class="pill pill-green">আনুমানিক টোকেন: ~${estTokens}</span>` +
      `</div>` +
      `<div class="small muted" style="line-height:1.7;">` +
      `• Gemini Flash: <strong>$${costFlashUsd.toFixed(6)}</strong> (৳${(costFlashUsd * fx).toFixed(4)})<br/>` +
      `• Gemini Pro: <strong>$${costProUsd.toFixed(6)}</strong> (৳${(costProUsd * fx).toFixed(4)})<br/>` +
      `• GPT-4o: <strong>$${costGpt4oUsd.toFixed(6)}</strong> (৳${(costGpt4oUsd * fx).toFixed(4)})<br/>` +
      `• Claude Sonnet: <strong>$${costClaudeUsd.toFixed(6)}</strong> (৳${(costClaudeUsd * fx).toFixed(4)})` +
      `</div>`;
  }

  function buildPrompt() {
    const role = $("labPrRole")?.value || "";
    const goal = $("labPrGoal")?.value || "";
    const rule = $("labPrRule")?.value || "";
    const fmt = $("labPrFmt")?.value || "Markdown";
    const res = `System: তুমি একজন ${role}।\n\nTask: ${goal}\n\nConstraints: ${rule}\n\nOutput Format: ${fmt}`;
    if ($("labPrOut")) $("labPrOut").textContent = res;
    if ($("labAiText")) { $("labAiText").value = res; calcAiTokens(); }
    copyText(res, "প্রম্পট তৈরি ও কপি হয়েছে!");
  }

  // ==========================================================================
  // 6. DATA SCIENCE & SVG CHART LAB
  // ==========================================================================
  function renderDataLab() {
    return (
      `<div class="panel" style="padding:18px;">` +
      `<div class="row-actions" style="justify-content:space-between;margin-bottom:10px;">` +
      `<div><h2 style="margin:0;font-size:18px;">📊 ডাটা সায়েন্স ও চার্ট ল্যাব</h2><p class="small muted" style="margin:2px 0 0;">সংখ্যা দিয়ে পরিসংখ্যান ও লাইভ SVG বার চার্ট, এবং CSV↔JSON কনভার্সন।</p></div>` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.loadDataSample('sales')">সেলস ডাটা</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.loadDataSample('kills')">টুর্নামেন্ট কিল</button>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.analyzeData()">বিশ্লেষণ করুন</button>` +
      `</div></div>` +
      `<textarea id="labDataIn" rows="3" placeholder="কমা বা স্পেস দিয়ে সংখ্যা লিখুন: 12, 18, 25, 40, 32, 28, 50">120, 185, 240, 160, 310, 275, 420</textarea>` +
      `<div id="labDataStats" style="margin:12px 0;"></div>` +
      `<div id="labDataChart" class="svg-chart-wrap" style="background:rgba(9,9,13,0.6);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px;margin-bottom:16px;"></div>` +
      `<h3 class="panel-title">CSV ↔ JSON কনভার্টার</h3>` +
      `<div class="two-col" style="gap:10px;margin-top:8px;">` +
      `<textarea id="labCsvBox" rows="5" class="mono">name,role,score\nAsif,Admin,98\nRina,Seller,92\nKamal,Buyer,85</textarea>` +
      `<textarea id="labJsonBox" rows="5" class="mono" placeholder="JSON এখানে দেখাবে..."></textarea>` +
      `</div>` +
      `<div class="row-actions" style="gap:6px;margin-top:8px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.csvToJson()">CSV → JSON</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.jsonToCsv()">JSON → CSV</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.downloadCsvData()">CSV ডাউনলোড</button>` +
      `</div></div>`
    );
  }

  function loadDataSample(kind) {
    if (!$("labDataIn")) return;
    $("labDataIn").value = kind === "kills" ? "4, 7, 2, 11, 6, 9, 5, 14, 8, 6" : "120, 185, 240, 160, 310, 275, 420";
    analyzeData();
  }

  function analyzeData() {
    const raw = $("labDataIn")?.value || "";
    const nums = raw.split(/[\s,;]+/).map(Number).filter((n) => Number.isFinite(n));
    const st = $("labDataStats");
    const ch = $("labDataChart");
    if (!st || !ch) return;
    if (!nums.length) { st.innerHTML = `<span class="pill pill-red">অন্তত একটি সংখ্যা লিখুন</span>`; ch.innerHTML = ""; return; }
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const variance = nums.reduce((s, n) => s + Math.pow(n - mean, 2), 0) / nums.length;
    const std = Math.sqrt(variance);
    const freq = {};
    let mode = sorted[0], maxF = 0;
    nums.forEach((n) => { freq[n] = (freq[n] || 0) + 1; if (freq[n] > maxF) { maxF = freq[n]; mode = n; } });
    const q1 = sorted[Math.floor((sorted.length - 1) * 0.25)];
    const q3 = sorted[Math.floor((sorted.length - 1) * 0.75)];
    st.innerHTML =
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;">` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Count / Sum</div><strong>${nums.length} / ${sum.toFixed(1)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Mean (গড়)</div><strong style="color:var(--brand);">${mean.toFixed(2)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Median (মধ্যক)</div><strong>${median.toFixed(2)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Mode / Range</div><strong>${mode} / ${(sorted[sorted.length - 1] - sorted[0]).toFixed(1)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Std Dev</div><strong>${std.toFixed(2)}</strong></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">Q1 / Q3</div><strong>${q1} / ${q3}</strong></div>` +
      `</div>`;
    const maxV = Math.max(...nums.map((v) => Math.abs(v)), 1);
    const w = 640, h = 190, pad = 28;
    const bw = Math.max(8, (w - pad * 2) / nums.length - 6);
    const bars = nums.map((v, i) => {
      const bh = Math.max(4, (Math.abs(v) / maxV) * (h - pad * 2));
      const x = pad + i * ((w - pad * 2) / nums.length) + 3;
      const y = h - pad - bh;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#ff2a6d" opacity="0.88"><title>#${i + 1}: ${v}</title></rect>` +
        `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="10" fill="#cbd5e1" text-anchor="middle">${v}</text>`;
    }).join("");
    ch.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">` +
      `<line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="rgba(255,255,255,0.2)"/>${bars}</svg>`;
  }

  function csvToJson() {
    const raw = ($("labCsvBox")?.value || "").trim();
    if (!raw || !$("labJsonBox")) return;
    const lines = raw.split(/\r?\n/).filter(Boolean);
    const headers = lines[0].split(",").map((s) => s.trim());
    const rows = lines.slice(1).map((ln) => {
      const vals = ln.split(",").map((s) => s.trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
      return obj;
    });
    $("labJsonBox").value = JSON.stringify(rows, null, 2);
  }

  function jsonToCsv() {
    if (!$("labJsonBox") || !$("labCsvBox")) return;
    try {
      const arr = JSON.parse($("labJsonBox").value || "[]");
      if (!Array.isArray(arr) || !arr.length) return toast("সঠিক JSON Array দিন।");
      const keys = Object.keys(arr[0]);
      const lines = [keys.join(",")];
      arr.forEach((row) => lines.push(keys.map((k) => String(row[k] ?? "")).join(",")));
      $("labCsvBox").value = lines.join("\n");
    } catch (e) { toast("JSON Error: " + e.message); }
  }

  function downloadCsvData() {
    downloadFile("omniwork-data.csv", $("labCsvBox")?.value || "", "text/csv;charset=utf-8");
  }

  // ==========================================================================
  // 7. MATH, SAFE GRAPHER & CONVERTER LAB
  // ==========================================================================
  function renderMathLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">ফাংশন গ্রাফার (Zero-Eval সেফ পার্সার)</h3>` +
      `<div class="trn-chips-scroll" style="margin-bottom:8px;">` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setMathFn('sin(x)*3')">sin(x)*3</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setMathFn('x^2 - 4')">x^2 - 4</button>` +
      `<button class="filter-chip" type="button" onclick="OmniAllLabs.setMathFn('cos(x) + 0.4*x')">cos(x)+0.4*x</button>` +
      `</div>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">` +
      `<input id="labMathExpr" type="text" value="sin(x)*3" style="flex:1;min-width:150px;" />` +
      `<select id="labMathRange" style="width:100px;" onchange="OmniAllLabs.plotMath()"><option value="5">-5..5</option><option value="10" selected>-10..10</option><option value="20">-20..20</option></select>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.plotMath()">গ্রাফ আঁকুন</button>` +
      `</div>` +
      `<canvas id="labMathCanvas" class="lab-canvas" width="520" height="270"></canvas>` +
      `<div id="labMathErr" class="small muted" style="margin-top:6px;">সাপোর্টেড: + - * / ^ ( ) x pi e sin cos tan sqrt abs log ln exp</div>` +
      `</div>` +
      `<div class="stack-list">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">দ্বিঘাত সমীকরণ সলভার (ax² + bx + c = 0)</h3>` +
      `<div class="field-grid" style="margin-bottom:8px;">` +
      `<label class="field">a<input id="labQa" type="number" value="1" /></label>` +
      `<label class="field">b<input id="labQb" type="number" value="-5" /></label>` +
      `<label class="field">c<input id="labQc" type="number" value="6" /></label>` +
      `</div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.solveQuad()">সমাধান করুন</button>` +
      `<div id="labQuadOut" class="small" style="margin-top:8px;"></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">ইউনিট কনভার্টার</h3>` +
      `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">` +
      `<input id="labUnitVal" type="number" value="100" style="width:110px;" oninput="OmniAllLabs.convertUnit()" />` +
      `<select id="labUnitKind" style="flex:1;" onchange="OmniAllLabs.convertUnit()">` +
      `<option value="temp">তাপমাত্রা (°C → °F ও K)</option>` +
      `<option value="len">দৈর্ঘ্য (km → mile ও m)</option>` +
      `<option value="mass">ভর (kg → lb ও g)</option>` +
      `<option value="data">ডাটা (GB → MB ও TB)</option>` +
      `</select></div>` +
      `<div id="labUnitOut" class="small"></div>` +
      `</div></div></div>`
    );
  }

  function setMathFn(expr) {
    if ($("labMathExpr")) $("labMathExpr").value = expr;
    plotMath();
  }

  function plotMath() {
    const cv = $("labMathCanvas");
    const errEl = $("labMathErr");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    const expr = $("labMathExpr")?.value || "sin(x)*3";
    const range = Number($("labMathRange")?.value || 10);
    ctx.fillStyle = "#09090d";
    ctx.fillRect(0, 0, w, h);
    // grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      ctx.beginPath(); ctx.moveTo((w / 10) * i, 0); ctx.lineTo((w / 10) * i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (h / 10) * i); ctx.lineTo(w, (h / 10) * i); ctx.stroke();
    }
    // axes
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();

    try {
      const fn = compileSafeMath(expr);
      ctx.strokeStyle = "#ff2a6d";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      const yRange = range * 0.6;
      for (let px = 0; px < w; px++) {
        const x = ((px / w) * 2 - 1) * range;
        const y = fn(x);
        if (!Number.isFinite(y) || Math.abs(y) > yRange * 4) { started = false; continue; }
        const py = h / 2 - (y / yRange) * (h / 2);
        if (!started) { ctx.moveTo(px, py); started = true; } else { ctx.lineTo(px, py); }
      }
      ctx.stroke();
      if (errEl) errEl.textContent = `y = ${expr} • X: [-${range}, ${range}]`;
    } catch (e) {
      if (errEl) errEl.textContent = `Syntax Error: ${e.message}`;
    }
  }

  function solveQuad() {
    const a = Number($("labQa")?.value || 0);
    const b = Number($("labQb")?.value || 0);
    const c = Number($("labQc")?.value || 0);
    const out = $("labQuadOut");
    if (!out) return;
    if (a === 0) { out.innerHTML = `<span class="pill pill-red">a শূন্য হতে পারে না!</span>`; return; }
    const d = b * b - 4 * a * c;
    if (d >= 0) {
      const x1 = (-b + Math.sqrt(d)) / (2 * a);
      const x2 = (-b - Math.sqrt(d)) / (2 * a);
      out.innerHTML = `<span class="pill pill-green">বাস্তব মূল</span> D = ${d.toFixed(2)} • <strong>x₁ = ${x1.toFixed(4)}</strong>, <strong>x₂ = ${x2.toFixed(4)}</strong>`;
    } else {
      const re = (-b / (2 * a)).toFixed(3);
      const im = (Math.sqrt(-d) / (2 * a)).toFixed(3);
      out.innerHTML = `<span class="pill pill-warn">জটিল মূল</span> D = ${d.toFixed(2)} • <strong>x = ${re} ± ${im}i</strong>`;
    }
  }

  function convertUnit() {
    const v = Number($("labUnitVal")?.value || 0);
    const k = $("labUnitKind")?.value || "temp";
    const out = $("labUnitOut");
    if (!out) return;
    if (k === "temp") out.innerHTML = `<strong>${v}°C</strong> = <strong>${(v * 9 / 5 + 32).toFixed(2)}°F</strong> = <strong>${(v + 273.15).toFixed(2)} K</strong>`;
    else if (k === "len") out.innerHTML = `<strong>${v} km</strong> = <strong>${(v * 0.621371).toFixed(3)} miles</strong> = <strong>${(v * 1000).toLocaleString()} m</strong>`;
    else if (k === "mass") out.innerHTML = `<strong>${v} kg</strong> = <strong>${(v * 2.20462).toFixed(3)} lb</strong> = <strong>${(v * 1000).toLocaleString()} g</strong>`;
    else out.innerHTML = `<strong>${v} GB</strong> = <strong>${(v * 1024).toLocaleString()} MB</strong> = <strong>${(v / 1024).toFixed(4)} TB</strong>`;
  }

  // ==========================================================================
  // 8. PHYSICS & CHEMISTRY LAB
  // ==========================================================================
  function renderScienceLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">প্রজেক্টাইল মোশন ফিজিক্স সিমুলেটর</h3>` +
      `<div class="field-grid" style="margin-bottom:8px;">` +
      `<label class="field">বেগ v₀ (m/s)<input id="labPhV" type="number" value="35" min="1" max="200" /></label>` +
      `<label class="field">কোণ θ (°)<input id="labPhA" type="number" value="45" min="1" max="89" /></label>` +
      `<label class="field">মাধ্যাকর্ষণ<select id="labPhG"><option value="9.81">পৃথিবী (9.81)</option><option value="1.62">চাঁদ (1.62)</option><option value="3.72">মঙ্গল (3.72)</option></select></label>` +
      `</div>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-bottom:10px;" onclick="OmniAllLabs.runProjectile()">ট্র্যাজেক্টরি আঁকুন</button>` +
      `<canvas id="labPhysCanvas" class="lab-canvas" width="520" height="230"></canvas>` +
      `<div id="labPhOut" class="small" style="margin-top:8px;"></div>` +
      `</div>` +
      `<div class="stack-list">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">কেমিস্ট্রি মোলার ভর ক্যালকুলেটর</h3>` +
      `<div style="display:flex;gap:8px;margin-bottom:8px;">` +
      `<input id="labChemIn" type="text" value="H2O" placeholder="যেমন: H2O, H2SO4, Ca(OH)2" style="flex:1;" />` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.calcMolar()">হিসাব করুন</button>` +
      `</div>` +
      `<div class="trn-chips-scroll" style="margin-bottom:8px;">` +
      `<button class="filter-chip" type="button" onclick="$('labChemIn').value='H2O';OmniAllLabs.calcMolar()">H2O</button>` +
      `<button class="filter-chip" type="button" onclick="$('labChemIn').value='H2SO4';OmniAllLabs.calcMolar()">H2SO4</button>` +
      `<button class="filter-chip" type="button" onclick="$('labChemIn').value='C6H12O6';OmniAllLabs.calcMolar()">C6H12O6</button>` +
      `<button class="filter-chip" type="button" onclick="$('labChemIn').value='Ca(OH)2';OmniAllLabs.calcMolar()">Ca(OH)2</button>` +
      `</div>` +
      `<div id="labChemOut" class="small"></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">ওহমের সূত্র ও পাওয়ার (V = I × R)</h3>` +
      `<div class="field-grid-2" style="margin-bottom:8px;">` +
      `<label class="field">কারেন্ট I (Amp)<input id="labOhmI" type="number" step="0.1" value="2" /></label>` +
      `<label class="field">রেজিস্ট্যান্স R (Ω)<input id="labOhmR" type="number" step="0.1" value="12" /></label>` +
      `</div>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.calcOhm()">V ও P বের করুন</button>` +
      `<div id="labOhmOut" class="small" style="margin-top:8px;"></div>` +
      `</div></div></div>`
    );
  }

  function runProjectile() {
    const cv = $("labPhysCanvas");
    const out = $("labPhOut");
    if (!cv || !out) return;
    const v0 = Math.max(1, Number($("labPhV")?.value || 35));
    const deg = Math.max(1, Math.min(89, Number($("labPhA")?.value || 45)));
    const g = Number($("labPhG")?.value || 9.81);
    const rad = (deg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const vy = v0 * Math.sin(rad);
    const tof = (2 * vy) / g;
    const maxH = (vy * vy) / (2 * g);
    const range = vx * tof;

    const ctx = cv.getContext("2d");
    const w = cv.width, h = cv.height, pad = 26;
    ctx.fillStyle = "#09090d";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.moveTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad, h - pad); ctx.lineTo(pad, pad); ctx.stroke();

    const sx = (w - pad * 2) / Math.max(1, range);
    const sy = (h - pad * 2) / Math.max(1, maxH * 1.15);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = (tof * i) / 80;
      const x = vx * t;
      const y = vy * t - 0.5 * g * t * t;
      const px = pad + x * sx;
      const py = h - pad - Math.max(0, y) * sy;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    out.innerHTML = `<span class="pill pill-blue">Range: ${range.toFixed(2)} m</span> <span class="pill pill-green">Max Height: ${maxH.toFixed(2)} m</span> <span class="pill">Time: ${tof.toFixed(2)} s</span>`;
  }

  function calcMolar() {
    const out = $("labChemOut");
    if (!out) return;
    try {
      const res = parseChemicalFormula($("labChemIn")?.value || "H2O");
      const breakdown = res.parts
        .map((p) => `${p.el}×${p.cnt}: ${p.mass.toFixed(3)} (${((p.mass / res.total) * 100).toFixed(1)}%)`)
        .join(" • ");
      out.innerHTML = `<span class="pill pill-green">মোলার ভর: ${res.total.toFixed(3)} g/mol</span><div class="small muted" style="margin-top:6px;">${breakdown}</div>`;
    } catch (e) { out.innerHTML = `<span class="pill pill-red">${esc(e.message)}</span>`; }
  }

  function calcOhm() {
    const i = Number($("labOhmI")?.value || 0);
    const r = Number($("labOhmR")?.value || 0);
    const v = i * r;
    const p = v * i;
    if ($("labOhmOut")) $("labOhmOut").innerHTML = `ভোল্টেজ <strong>V = ${v.toFixed(2)} V</strong> • পাওয়ার <strong>P = ${p.toFixed(2)} W</strong>`;
  }

  // ==========================================================================
  // 9. UI/UX DESIGN & WCAG COLOR LAB
  // ==========================================================================
  function renderDesignLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">CSS গ্রেডিয়েন্ট ও গ্লাস কার্ড বিল্ডার</h3>` +
      `<div class="field-grid-2" style="margin-bottom:8px;">` +
      `<label class="field">রঙ ১<input id="labGr1" type="color" value="#ff2a6d" oninput="OmniAllLabs.updateDesign()" style="width:100%;height:38px;" /></label>` +
      `<label class="field">রঙ ২<input id="labGr2" type="color" value="#6366f1" oninput="OmniAllLabs.updateDesign()" style="width:100%;height:38px;" /></label>` +
      `</div>` +
      `<label class="field" style="margin-bottom:10px;">অ্যাঙ্গেল: <span id="labGrAngV">135°</span><input id="labGrAng" type="range" min="0" max="360" value="135" oninput="OmniAllLabs.updateDesign()" /></label>` +
      `<div id="labGrPrev" style="height:110px;border-radius:14px;border:1px solid rgba(255,255,255,0.14);margin-bottom:10px;"></div>` +
      `<pre id="labGrCss" class="code-box"></pre>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:8px;" onclick="OmniAllLabs.copyCssGrad()">CSS কপি করুন</button>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">WCAG 2.1 কালার কন্ট্রাস্ট চেকার</h3>` +
      `<div class="field-grid-2" style="margin-bottom:10px;">` +
      `<label class="field">টেক্সট রঙ<input id="labWcFg" type="color" value="#f8fafc" oninput="OmniAllLabs.updateContrast()" style="width:100%;height:38px;" /></label>` +
      `<label class="field">ব্যাকগ্রাউন্ড রঙ<input id="labWcBg" type="color" value="#12121b" oninput="OmniAllLabs.updateContrast()" style="width:100%;height:38px;" /></label>` +
      `</div>` +
      `<div id="labWcPrev" style="padding:18px;border-radius:12px;border:1px solid rgba(255,255,255,0.12);font-weight:700;font-size:17px;margin-bottom:10px;">অমনিওয়ার্ক — কন্ট্রাস্ট প্রিভিউ Aa 123</div>` +
      `<div id="labWcOut" class="row-actions" style="gap:6px;"></div>` +
      `</div></div>`
    );
  }

  function updateDesign() {
    const c1 = $("labGr1")?.value || "#ff2a6d";
    const c2 = $("labGr2")?.value || "#6366f1";
    const ang = $("labGrAng")?.value || "135";
    const css = `background: linear-gradient(${ang}deg, ${c1}, ${c2});\nbox-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);`;
    if ($("labGrAngV")) $("labGrAngV").textContent = `${ang}°`;
    if ($("labGrPrev")) $("labGrPrev").style.background = `linear-gradient(${ang}deg, ${c1}, ${c2})`;
    if ($("labGrCss")) $("labGrCss").textContent = css;
  }

  function copyCssGrad() { copyText($("labGrCss")?.textContent || "", "CSS কপি হয়েছে!"); }

  function hexLum(hex) {
    const h = hex.replace("#", "");
    const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) =>
      v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    );
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  }

  function updateContrast() {
    const fg = $("labWcFg")?.value || "#f8fafc";
    const bg = $("labWcBg")?.value || "#12121b";
    const l1 = hexLum(fg), l2 = hexLum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const prev = $("labWcPrev");
    if (prev) { prev.style.color = fg; prev.style.background = bg; }
    const aaNorm = ratio >= 4.5, aaaNorm = ratio >= 7.0, aaLarge = ratio >= 3.0;
    if ($("labWcOut")) {
      $("labWcOut").innerHTML =
        `<span class="pill pill-blue">Ratio: ${ratio.toFixed(2)}:1</span>` +
        `<span class="pill ${aaLarge ? "pill-green" : "pill-red"}">AA Large: ${aaLarge ? "PASS" : "FAIL"}</span>` +
        `<span class="pill ${aaNorm ? "pill-green" : "pill-red"}">AA Normal: ${aaNorm ? "PASS" : "FAIL"}</span>` +
        `<span class="pill ${aaaNorm ? "pill-green" : "pill-warn"}">AAA Normal: ${aaaNorm ? "PASS" : "FAIL"}</span>`;
    }
  }

  // ==========================================================================
  // 10. MEDIA, AUDIO SYNTH & IMAGE COMPRESSOR LAB
  // ==========================================================================
  function renderMediaLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">Web Audio সিন্থ ও ওয়েভফর্ম ল্যাব</h3>` +
      `<div class="field-grid-2" style="margin-bottom:8px;">` +
      `<label class="field">ওয়েভফর্ম<select id="labAudWave" onchange="OmniAllLabs.drawWave()"><option value="sine">Sine</option><option value="square">Square</option><option value="triangle">Triangle</option><option value="sawtooth">Sawtooth</option></select></label>` +
      `<label class="field">ফ্রিকোয়েন্সি: <span id="labAudFreqV">440 Hz</span><input id="labAudFreq" type="range" min="110" max="1760" value="440" oninput="$('labAudFreqV').textContent=this.value+' Hz';OmniAllLabs.updateTone()" /></label>` +
      `</div>` +
      `<div class="trn-chips-scroll" style="margin-bottom:10px;">` +
      [[261.6, "C4"], [293.7, "D4"], [329.6, "E4"], [392, "G4"], [440, "A4"], [523.3, "C5"]].map(([f, n]) =>
        `<button class="filter-chip" type="button" onclick="OmniAllLabs.setNote(${f})">${n}</button>`
      ).join("") +
      `</div>` +
      `<canvas id="labAudioCanvas" class="lab-canvas" width="480" height="120" style="margin-bottom:10px;"></canvas>` +
      `<div class="row-actions" style="gap:8px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.playTone()">▶ সাউন্ড চালান</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.stopTone()">■ বন্ধ করুন</button>` +
      `</div></div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">ইমেজ কম্প্রেসার ও রিসাইজার (অফলাইন)</h3>` +
      `<div class="stack-list" style="gap:8px;">` +
      `<label class="field">ছবি সিলেক্ট করুন<input id="labImgFile" type="file" accept="image/*" onchange="OmniAllLabs.compressImage()" /></label>` +
      `<div class="field-grid-2">` +
      `<label class="field">সর্বোচ্চ প্রস্থ (px)<input id="labImgW" type="number" value="1280" min="120" max="4096" /></label>` +
      `<label class="field">কোয়ালিটি (0.1–1.0)<input id="labImgQ" type="number" value="0.78" step="0.05" min="0.1" max="1" /></label>` +
      `</div>` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.compressImage()">কম্প্রেস করুন</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.downloadCompressed()">ডাউনলোড করুন</button>` +
      `</div>` +
      `<div id="labImgOut" class="small muted">যেকোনো PNG/JPG ছবি আপলোড করলে WebP-তে সাইজ কমানো যাবে।</div>` +
      `</div></div></div>`
    );
  }

  function drawWave() {
    const cv = $("labAudioCanvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    const wave = $("labAudWave")?.value || "sine";
    const freq = Number($("labAudFreq")?.value || 440);
    const cycles = Math.max(2, Math.min(12, freq / 90));
    ctx.fillStyle = "#09090d";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ff2a6d";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const p = (x / w) * cycles;
      const frac = p - Math.floor(p);
      let yv = 0;
      if (wave === "sine") yv = Math.sin(p * Math.PI * 2);
      else if (wave === "square") yv = frac < 0.5 ? 1 : -1;
      else if (wave === "sawtooth") yv = 2 * frac - 1;
      else yv = 1 - 4 * Math.abs(frac - 0.5);
      const y = h / 2 - yv * (h * 0.36);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function setNote(f) {
    if ($("labAudFreq")) $("labAudFreq").value = Math.round(f);
    if ($("labAudFreqV")) $("labAudFreqV").textContent = `${Math.round(f)} Hz`;
    updateTone();
  }

  function updateTone() {
    drawWave();
    if (STATE.osc && STATE.audioCtx) {
      STATE.osc.frequency.setValueAtTime(Number($("labAudFreq")?.value || 440), STATE.audioCtx.currentTime);
      STATE.osc.type = $("labAudWave")?.value || "sine";
    }
  }

  function playTone() {
    stopTone();
    const AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (!AudioCtx) return toast("ব্রাউজার Web Audio সাপোর্ট করে না।");
    STATE.audioCtx = STATE.audioCtx || new AudioCtx();
    const osc = STATE.audioCtx.createOscillator();
    const g = STATE.audioCtx.createGain();
    osc.type = $("labAudWave")?.value || "sine";
    osc.frequency.setValueAtTime(Number($("labAudFreq")?.value || 440), STATE.audioCtx.currentTime);
    g.gain.setValueAtTime(0.12, STATE.audioCtx.currentTime);
    osc.connect(g); g.connect(STATE.audioCtx.destination);
    osc.start();
    STATE.osc = osc; STATE.gain = g;
  }

  function stopTone() {
    if (STATE.osc) {
      try { STATE.osc.stop(); STATE.osc.disconnect(); } catch {}
      STATE.osc = null;
    }
  }

  function compressImage() {
    const file = $("labImgFile")?.files?.[0];
    const out = $("labImgOut");
    if (!file || !out) return;
    const maxW = Math.max(120, Number($("labImgW")?.value || 1280));
    const q = Math.max(0.1, Math.min(1, Number($("labImgQ")?.value || 0.78)));
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const cw = Math.round(img.width * scale);
        const ch = Math.round(img.height * scale);
        const cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(img, 0, 0, cw, ch);
        const dataUrl = cv.toDataURL("image/webp", q);
        STATE.compressedUrl = dataUrl;
        STATE.compressedExt = "webp";
        const newBytes = Math.round((dataUrl.length - 23) * 0.75);
        const saved = Math.max(0, Math.round((1 - newBytes / file.size) * 100));
        out.innerHTML = `<span class="pill pill-green">${saved}% সাইজ কমেছে!</span> আগে: ${(file.size / 1024).toFixed(1)} KB → পরে: <strong>${(newBytes / 1024).toFixed(1)} KB</strong> (${cw}×${ch})`;
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function downloadCompressed() {
    if (!STATE.compressedUrl) return toast("আগে একটি ছবি কম্প্রেস করুন।");
    const a = document.createElement("a");
    a.href = STATE.compressedUrl;
    a.download = `omniwork-compressed.${STATE.compressedExt}`;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ==========================================================================
  // 11. REGEX, JSON, DIFF & CRON DEVTOOLS LAB
  // ==========================================================================
  function renderDevtoolsLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">RegEx লাইভ টেস্টার</h3>` +
      `<div style="display:flex;gap:8px;margin-bottom:8px;">` +
      `<input id="labRxPat" type="text" value="\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b" oninput="OmniAllLabs.runRegex()" style="flex:1;" />` +
      `<input id="labRxFlg" type="text" value="gi" style="width:58px;" oninput="OmniAllLabs.runRegex()" />` +
      `</div>` +
      `<textarea id="labRxTxt" rows="3" oninput="OmniAllLabs.runRegex()">যোগাযোগ: hello@omniwork.dev এবং support@example.com</textarea>` +
      `<div id="labRxOut" class="code-box" style="margin-top:8px;white-space:pre-wrap;"></div>` +
      `<h3 class="panel-title" style="margin-top:16px;">JSON ফরম্যাটার ও ভ্যালিডেটর</h3>` +
      `<textarea id="labJsonToolIn" rows="4" class="mono">{"platform":"OmniWork","version":"64.0.0","labs":16}</textarea>` +
      `<div class="row-actions" style="gap:6px;margin-top:8px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.fmtJson(2)">Pretty</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.fmtJson(0)">Minify</button>` +
      `</div></div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">লাইন-বাই-লাইন টেক্সট ডিফ (Diff)</h3>` +
      `<div class="two-col" style="gap:8px;margin-bottom:8px;">` +
      `<textarea id="labDiffA" rows="4" class="mono">line one\nversion 63\nhello world</textarea>` +
      `<textarea id="labDiffB" rows="4" class="mono">line one\nversion 64\nhello omniwork</textarea>` +
      `</div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniAllLabs.runDiff()">তুলনা করুন</button>` +
      `<div id="labDiffOut" class="code-box" style="margin-top:8px;min-height:80px;"></div>` +
      `<h3 class="panel-title" style="margin-top:16px;">Cron এক্সপ্রেশন পরিদর্শক</h3>` +
      `<div style="display:flex;gap:8px;margin-bottom:8px;">` +
      `<input id="labCronIn" type="text" value="*/15 * * * *" style="flex:1;" />` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniAllLabs.inspectCron()">ব্যাখ্যা দেখুন</button>` +
      `</div>` +
      `<div id="labCronOut" class="small muted"></div>` +
      `</div></div>`
    );
  }

  function runRegex() {
    const pat = $("labRxPat")?.value || "";
    const flg = $("labRxFlg")?.value || "g";
    const txt = $("labRxTxt")?.value || "";
    const out = $("labRxOut");
    if (!out) return;
    try {
      const re = new RegExp(pat, flg);
      const safeFlg = flg.includes("g") ? flg : flg + "g";
      const matchRe = new RegExp(pat, safeFlg);
      let count = 0;
      const html = esc(txt).replace(matchRe, (m) => { count++; return `<mark class="lab-match-hl">${m}</mark>`; });
      out.innerHTML = `<div style="margin-bottom:6px;"><span class="pill pill-green">${count}টি ম্যাচ</span></div><div>${html}</div>`;
      void re;
    } catch (e) { out.textContent = `RegEx Error: ${e.message}`; }
  }

  function fmtJson(spaces) {
    const el = $("labJsonToolIn");
    if (!el) return;
    try {
      const obj = JSON.parse(el.value);
      el.value = JSON.stringify(obj, null, spaces);
      toast(spaces ? "JSON সুন্দর করে সাজানো হয়েছে ✓" : "JSON মিনিফাই হয়েছে ✓");
    } catch (e) { toast("JSON ত্রুটি: " + e.message); }
  }

  function runDiff() {
    const a = ($("labDiffA")?.value || "").split("\n");
    const b = ($("labDiffB")?.value || "").split("\n");
    const out = $("labDiffOut");
    if (!out) return;
    const maxLen = Math.max(a.length, b.length);
    const rows = [];
    for (let i = 0; i < maxLen; i++) {
      if (a[i] === b[i]) rows.push(`<div>  ${esc(a[i] ?? "")}</div>`);
      else {
        if (a[i] !== undefined) rows.push(`<div class="lab-diff-del">- ${esc(a[i])}</div>`);
        if (b[i] !== undefined) rows.push(`<div class="lab-diff-add">+ ${esc(b[i])}</div>`);
      }
    }
    out.innerHTML = rows.join("");
  }

  function inspectCron() {
    const raw = ($("labCronIn")?.value || "").trim();
    const out = $("labCronOut");
    if (!out) return;
    const parts = raw.split(/\s+/);
    if (parts.length !== 5) { out.innerHTML = `<span class="pill pill-red">৫টি ফিল্ড দিন (min hour dom mon dow)</span>`; return; }
    const [mn, hr, dom, mon, dow] = parts;
    const desc = `মিনিট: <strong>${esc(mn)}</strong> • ঘণ্টা: <strong>${esc(hr)}</strong> • দিন: <strong>${esc(dom)}</strong> • মাস: <strong>${esc(mon)}</strong> • সপ্তাহের দিন: <strong>${esc(dow)}</strong>`;
    let runs = "";
    if (/^\*\/(\d+)$/.test(mn) && hr === "*") {
      const step = Math.max(1, parseInt(mn.slice(2), 10));
      const now = new Date();
      const next = [];
      let t = new Date(now.getTime());
      t.setSeconds(0, 0);
      t.setMinutes(Math.ceil((t.getMinutes() + 1) / step) * step);
      for (let i = 0; i < 5; i++) { next.push(t.toLocaleTimeString()); t = new Date(t.getTime() + step * 60000); }
      runs = `<div style="margin-top:4px;">পরবর্তী ৫ রান: ${next.join(" • ")}</div>`;
    }
    out.innerHTML = desc + runs;
  }

  // ==========================================================================
  // 12. GAMING & ESPORTS PERFORMANCE LAB
  // ==========================================================================
  function renderGamingLab() {
    return (
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">রিঅ্যাকশন টাইম টেস্ট (মিলিসেকেন্ড)</h3>` +
      `<div id="labReactBox" class="lab-react-box" onclick="OmniAllLabs.clickReact()">শুরু করতে এখানে ক্লিক করুন</div>` +
      `<div id="labReactStats" class="small muted" style="margin-top:10px;">সবুজ হলে যত দ্রুত সম্ভব ক্লিক করুন!</div>` +
      `<h3 class="panel-title" style="margin-top:18px;">৫ সেকেন্ড CPS টেস্ট (Clicks Per Second)</h3>` +
      `<button id="labCpsBtn" class="btn btn-outline" type="button" style="width:100%;height:56px;font-size:16px;" onclick="OmniAllLabs.clickCps()">ক্লিক করে CPS শুরু করুন</button>` +
      `<div id="labCpsStats" class="small muted" style="margin-top:8px;">সেরা স্কোর: ${STATE.cpsBest.toFixed(1)} CPS</div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title">eDPI ও সেন্সিটিভিটি কনভার্টার</h3>` +
      `<div class="field-grid-2" style="margin-bottom:8px;">` +
      `<label class="field">মাউস DPI<input id="labDpi" type="number" value="800" min="100" max="32000" oninput="OmniAllLabs.calcEdpi()" /></label>` +
      `<label class="field">গেম সেন্সিটিভিটি<input id="labSens" type="number" step="0.05" value="0.45" oninput="OmniAllLabs.calcEdpi()" /></label>` +
      `</div>` +
      `<label class="field" style="margin-bottom:10px;">গেম নির্বাচন<select id="labGameSel" onchange="OmniAllLabs.calcEdpi()"><option>Valorant</option><option>CS2</option><option>Free Fire</option><option>PUBG Mobile</option><option>COD Mobile</option></select></label>` +
      `<div id="labEdpiOut" class="small"></div>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:14px;" onclick="switchTab('tournaments')">গেম টুর্নামেন্টে খেলুন →</button>` +
      `</div></div>`
    );
  }

  function clickReact() {
    const box = $("labReactBox");
    if (!box) return;
    if (STATE.reactPhase === "idle" || STATE.reactPhase === "result") {
      STATE.reactPhase = "wait";
      box.style.background = "#7f1d1d";
      box.textContent = "অপেক্ষা করুন... সবুজ হলে ক্লিক করবেন!";
      clearTimeout(STATE.reactTimer);
      STATE.reactTimer = setTimeout(() => {
        STATE.reactPhase = "go";
        STATE.reactStart = performance.now();
        box.style.background = "#059669";
        box.textContent = "এখন ক্লিক করুন!";
      }, 1500 + Math.random() * 2000);
    } else if (STATE.reactPhase === "wait") {
      clearTimeout(STATE.reactTimer);
      STATE.reactPhase = "idle";
      box.style.background = "#191924";
      box.textContent = "বেশি তাড়াহুড়ো! আবার ক্লিক করে শুরু করুন।";
    } else if (STATE.reactPhase === "go") {
      const ms = Math.round(performance.now() - STATE.reactStart);
      STATE.reactHistory.unshift(ms);
      STATE.reactHistory = STATE.reactHistory.slice(0, 5);
      STATE.reactPhase = "result";
      const avg = Math.round(STATE.reactHistory.reduce((a, b) => a + b, 0) / STATE.reactHistory.length);
      const best = Math.min(...STATE.reactHistory);
      const tier = avg < 200 ? "Pro Esports" : avg < 250 ? "Diamond" : avg < 320 ? "Gold" : "Practice More";
      box.style.background = "#191924";
      box.textContent = `${ms} ms! আবার খেলতে ক্লিক করুন`;
      if ($("labReactStats")) {
        $("labReactStats").innerHTML = `<span class="pill pill-green">${tier}</span> গড়: <strong>${avg} ms</strong> • সেরা: <strong>${best} ms</strong> (${STATE.reactHistory.join(", ")} ms)`;
      }
    }
  }

  function clickCps() {
    const btn = $("labCpsBtn");
    const st = $("labCpsStats");
    if (!btn || !st) return;
    if (!STATE.cpsRunning) {
      STATE.cpsRunning = true;
      STATE.cpsCount = 1;
      STATE.cpsEnd = Date.now() + 5000;
      btn.textContent = "দ্রুত ক্লিক করুন! (1)";
      clearInterval(STATE.cpsTimer);
      STATE.cpsTimer = setInterval(() => {
        const left = Math.max(0, (STATE.cpsEnd - Date.now()) / 1000);
        if (left <= 0) {
          clearInterval(STATE.cpsTimer);
          STATE.cpsRunning = false;
          const cps = STATE.cpsCount / 5;
          if (cps > STATE.cpsBest) STATE.cpsBest = cps;
          btn.textContent = `শেষ! ${cps.toFixed(1)} CPS — আবার খেলুন`;
          st.innerHTML = `মোট ক্লিক: <strong>${STATE.cpsCount}</strong> • গতি: <strong>${cps.toFixed(1)} CPS</strong> • সেরা: <strong>${STATE.cpsBest.toFixed(1)} CPS</strong>`;
        } else {
          st.textContent = `সময় বাকি: ${left.toFixed(1)}s • ক্লিক: ${STATE.cpsCount}`;
        }
      }, 100);
    } else {
      STATE.cpsCount++;
      btn.textContent = `দ্রুত ক্লিক করুন! (${STATE.cpsCount})`;
    }
  }

  function calcEdpi() {
    const dpi = Number($("labDpi")?.value || 800);
    const sens = Number($("labSens")?.value || 0.45);
    const game = $("labGameSel")?.value || "Valorant";
    const edpi = dpi * sens;
    const cm360 = edpi > 0 ? (game === "CS2" ? 41563 / edpi : 13097 / edpi) : 0;
    if ($("labEdpiOut")) {
      $("labEdpiOut").innerHTML =
        `<div class="kpi-card" style="padding:12px;">` +
        `<div class="kpi-label">${esc(game)} eDPI</div>` +
        `<div class="kpi-value" style="color:var(--brand);font-size:1.6rem;">${edpi.toFixed(1)}</div>` +
        `<div class="small muted">আনুমানিক 360° টার্ন: <strong>${cm360.toFixed(1)} cm</strong></div>` +
        `</div>`;
    }
  }

  // ==========================================================================
  // RENDER ROOT & POST-MOUNT INITIALIZATION
  // ==========================================================================
  function renderRoot() {
    const rootEl = $("allLabsHubRoot");
    if (!rootEl) return;
    stopTone();
    let body = "";
    switch (STATE.activeLab) {
      case "code": body = renderCodeLab(); break;
      case "api": body = renderApiLab(); break;
      case "cyber": body = renderCyberLab(); break;
      case "network": body = renderNetworkLab(); break;
      case "ai": body = renderAiLab(); break;
      case "data": body = renderDataLab(); break;
      case "math": body = renderMathLab(); break;
      case "science": body = renderScienceLab(); break;
      case "design": body = renderDesignLab(); break;
      case "media": body = renderMediaLab(); break;
      case "devtools": body = renderDevtoolsLab(); break;
      case "gaming": body = renderGamingLab(); break;
      default: body = renderOverview(); break;
    }
    rootEl.innerHTML = renderTopBar() + body;

    if (STATE.activeLab === "code") runCode();
    if (STATE.activeLab === "ai") calcAiTokens();
    if (STATE.activeLab === "data") analyzeData();
    if (STATE.activeLab === "math") { plotMath(); solveQuad(); convertUnit(); }
    if (STATE.activeLab === "science") { runProjectile(); calcMolar(); calcOhm(); }
    if (STATE.activeLab === "design") { updateDesign(); updateContrast(); }
    if (STATE.activeLab === "media") drawWave();
    if (STATE.activeLab === "devtools") { runRegex(); runDiff(); inspectCron(); }
    if (STATE.activeLab === "network") calcCidr();
    if (STATE.activeLab === "gaming") calcEdpi();
  }

  function open(labId) {
    STATE.activeLab = labId || "overview";
    if (typeof root.switchTab === "function") {
      const panel = $("tab-all-labs");
      if (panel && !panel.classList.contains("active")) {
        root.switchTab("all-labs");
        return;
      }
    }
    renderRoot();
  }

  function setSearch(val) {
    STATE.search = val || "";
    if (STATE.activeLab !== "overview") STATE.activeLab = "overview";
    renderRoot();
    const inp = $("labsSearchInput");
    if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
  }

  root.OmniAllLabs = {
    open, setSearch, render: renderRoot,
    loadCodeTpl, runCode, downloadCode,
    setApiUrl, sendApi,
    runHash, runHmac, b64, urlEnc, decodeJwt, checkPw, genPw,
    runDns, runPing, calcCidr,
    calcAiTokens, buildPrompt,
    loadDataSample, analyzeData, csvToJson, jsonToCsv, downloadCsvData,
    setMathFn, plotMath, solveQuad, convertUnit,
    runProjectile, calcMolar, calcOhm,
    updateDesign, copyCssGrad, updateContrast,
    drawWave, setNote, updateTone, playTone, stopTone, compressImage, downloadCompressed,
    runRegex, fmtJson, runDiff, inspectCron,
    clickReact, clickCps, calcEdpi
  };

  root.addEventListener("omni-tab-change", (e) => {
    if (e.detail?.tab === "all-labs") renderRoot();
    else stopTone();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderRoot);
  } else {
    renderRoot();
  }
})(window);
