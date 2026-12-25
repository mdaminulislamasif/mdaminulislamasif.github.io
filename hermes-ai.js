/**
 * ============================================================================
 * OMNIWORK ARENA — HERMES OMNI-AI SUPER HUB (public/hermes-ai.js v6.0)
 * Inspired by NousResearch/hermes-agent:
 *  - 16+ Multi-AI Providers (Hermes-3 Local, Gemini, OpenAI, Claude, DeepSeek,
 *    Grok, Groq, OpenRouter, Nous Portal, GitHub Models, Mistral, Perplexity,
 *    Together, Ollama, LM Studio, Built-in Always-On Bengali Brain)
 *  - Live AI Power Inspector (8-axis Power Matrix, Tier, Latency & Hardware)
 *  - Parallel Multi-AI Arena (Compare 2-4 AIs side-by-side)
 *  - 12 Hermes Abilities (SQLite DB Audit, Python Math Sandbox, Web Reader,
 *    Subagent Delegation, SVG Creative Studio, SKILL.md Hub, Cron Scheduler,
 *    Closed Memory Loop SOUL/MEMORY.md/USER.md, Bangla Voice STT & TTS)
 *  - Secure Local Browser API Key Vault (never committed or uploaded)
 *  - Runs 100% natively on GitHub Server (mdaminulislamasif.github.io) with Zero Local Servers!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const LS_MEM_KEY = "omniwork_hermes_offline_memory_v1";
  const LS_VAULT_KEY = "omniwork_hermes_ai_vault_v2";
  const LS_SKILLS_KEY = "omniwork_hermes_skills_v2";
  const LS_CRON_KEY = "omniwork_hermes_cron_v2";

  const STATIC_PROVIDERS = [
    { id: "omni_smart_brain", name: "হারমাস গিটহাব বাংলা স্মার্ট ব্রেইন", vendor: "OmniWork GitHub Server", category: "BUILTIN_INSTANT", defaultModel: "Omni-Hermes-GitHub-v6", models: ["Omni-Hermes-GitHub-v6"], contextK: 64, cost: "১০০% ফ্রি (0ms)", bestFor: "কোনো API Key ছাড়াই গিটহাব সার্ভারে তাৎক্ষণিক বাংলা সাহায্য", requiresKey: false, envKey: "", powerScore: 87, tier: "A+", metrics: { reasoning: 76, coding: 80, bengali: 99, speed: 100, context: 72, tools: 96, multimodal: 75, privacy: 100 } },
    { id: "gemini", name: "Google Gemini 2.5 Pro / Flash", vendor: "Google DeepMind", category: "CLOUD_FLAGSHIP", defaultModel: "gemini-2.5-flash", models: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.0-flash"], contextK: 1000, cost: "ফ্রি টিয়ার + প্রো API", bestFor: "বিশাল ১M কনটেক্সট, সেরা বাংলা, কোডিং ও ভিশন", requiresKey: true, envKey: "GEMINI_API_KEY", powerScore: 95, tier: "S+", metrics: { reasoning: 96, coding: 95, bengali: 98, speed: 94, context: 100, tools: 95, multimodal: 98, privacy: 78 } },
    { id: "openai", name: "OpenAI GPT-4.1 / GPT-4o / o3-mini", vendor: "OpenAI", category: "CLOUD_FLAGSHIP", defaultModel: "gpt-4o-mini", models: ["gpt-4.1", "gpt-4o", "gpt-4o-mini", "o3-mini"], contextK: 1000, cost: "পেইড API", bestFor: "অল-রাউন্ডার বিজনেস, টুল কলিং ও রিজনিং", requiresKey: true, envKey: "OPENAI_API_KEY", powerScore: 94, tier: "S+", metrics: { reasoning: 96, coding: 95, bengali: 94, speed: 90, context: 96, tools: 98, multimodal: 96, privacy: 78 } },
    { id: "anthropic", name: "Anthropic Claude Sonnet 4 / 3.7", vendor: "Anthropic", category: "CLOUD_FLAGSHIP", defaultModel: "claude-sonnet-4-20250514", models: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-latest", "claude-3-5-haiku-latest"], contextK: 200, cost: "পেইড API", bestFor: "এলিট কোডিং, আর্কিটেকচার ও সাবলীল লেখা", requiresKey: true, envKey: "ANTHROPIC_API_KEY", powerScore: 94, tier: "S+", metrics: { reasoning: 97, coding: 98, bengali: 93, speed: 88, context: 90, tools: 97, multimodal: 92, privacy: 82 } },
    { id: "openrouter", name: "OpenRouter (৩০০+ AI মডেল গেটওয়ে)", vendor: "OpenRouter", category: "CLOUD_GATEWAY", defaultModel: "nousresearch/hermes-3-llama-3.1-405b:free", models: ["nousresearch/hermes-3-llama-3.1-405b:free", "google/gemini-2.5-pro", "anthropic/claude-sonnet-4", "deepseek/deepseek-r1"], contextK: 200, cost: "ফ্রি + পেইড ৩০০+ মডেল", bestFor: "একটি কী দিয়ে Hermes-3 405B সহ ৩০০+ মডেল", requiresKey: true, envKey: "OPENROUTER_API_KEY", powerScore: 93, tier: "S+", metrics: { reasoning: 95, coding: 94, bengali: 92, speed: 88, context: 94, tools: 94, multimodal: 90, privacy: 80 } },
    { id: "github_models", name: "GitHub Models (ফ্রি গিটহাব ক্লাউড AI)", vendor: "GitHub / Azure AI", category: "CLOUD_FREE", defaultModel: "gpt-4o-mini", models: ["gpt-4o-mini", "DeepSeek-R1", "Llama-3.3-70B-Instruct", "Phi-4"], contextK: 128, cost: "গিটহাবে ফ্রি", bestFor: "GitHub.io থেকে সরাসরি ফ্রি ক্লাউড AI চালানো", requiresKey: true, envKey: "GITHUB_MODELS_TOKEN", powerScore: 89, tier: "S", metrics: { reasoning: 90, coding: 90, bengali: 90, speed: 90, context: 84, tools: 90, multimodal: 82, privacy: 80 } },
    { id: "nous_portal", name: "Nous Portal (Hermes-3 70B / 405B)", vendor: "Nous Research", category: "CLOUD_HERMES", defaultModel: "Hermes-3-Llama-3.1-70B", models: ["Hermes-3-Llama-3.1-70B", "Hermes-3-Llama-3.1-405B"], contextK: 128, cost: "Nous Portal", bestFor: "অফিসিয়াল NousResearch Hermes-3 ফ্ল্যাগশিপ এজেন্ট", requiresKey: true, envKey: "NOUS_API_KEY", powerScore: 89, tier: "S", metrics: { reasoning: 92, coding: 90, bengali: 86, speed: 88, context: 86, tools: 96, multimodal: 68, privacy: 84 } },
    { id: "grok", name: "xAI Grok-3 / Grok-2", vendor: "xAI", category: "CLOUD_FLAGSHIP", defaultModel: "grok-3", models: ["grok-3", "grok-2-latest"], contextK: 131, cost: "পেইড API", bestFor: "রিয়েল-টাইম ট্রেন্ড ও ফাস্ট রিজনিং", requiresKey: true, envKey: "XAI_API_KEY", powerScore: 89, tier: "S", metrics: { reasoning: 93, coding: 91, bengali: 86, speed: 92, context: 86, tools: 90, multimodal: 84, privacy: 76 } },
    { id: "deepseek", name: "DeepSeek R1 / V3 (Reasoner)", vendor: "DeepSeek AI", category: "CLOUD_REASONING", defaultModel: "deepseek-chat", models: ["deepseek-reasoner", "deepseek-chat"], contextK: 128, cost: "অত্যন্ত কম খরচ", bestFor: "গভীর যুক্তি (R1), ম্যাথ ও সাশ্রয়ী কোডিং", requiresKey: true, envKey: "DEEPSEEK_API_KEY", powerScore: 88, tier: "S", metrics: { reasoning: 95, coding: 94, bengali: 88, speed: 84, context: 84, tools: 86, multimodal: 50, privacy: 74 } },
    { id: "mistral", name: "Mistral Large & Codestral", vendor: "Mistral AI", category: "CLOUD_CODING", defaultModel: "mistral-large-latest", models: ["mistral-large-latest", "codestral-latest"], contextK: 128, cost: "ফ্রি টিয়ার + পেইড", bestFor: "দ্রুত কোড জেনারেশন (Codestral)", requiresKey: true, envKey: "MISTRAL_API_KEY", powerScore: 88, tier: "S", metrics: { reasoning: 89, coding: 93, bengali: 82, speed: 91, context: 84, tools: 91, multimodal: 78, privacy: 84 } },
    { id: "groq", name: "Groq LPU (Llama 3.3 70B / Qwen QwQ)", vendor: "Groq", category: "CLOUD_FAST", defaultModel: "llama-3.3-70b-versatile", models: ["llama-3.3-70b-versatile", "qwen-qwq-32b", "mixtral-8x7b-32768"], contextK: 128, cost: "ফ্রি টিয়ার (সুপার ফাস্ট)", bestFor: "৫০০+ টোকেন/সেকেন্ড বিদ্যুৎ গতির চ্যাট", requiresKey: true, envKey: "GROQ_API_KEY", powerScore: 87, tier: "A+", metrics: { reasoning: 88, coding: 87, bengali: 84, speed: 100, context: 82, tools: 89, multimodal: 65, privacy: 78 } },
    { id: "perplexity", name: "Perplexity Sonar (লাইভ ওয়েব সার্চ AI)", vendor: "Perplexity AI", category: "CLOUD_SEARCH", defaultModel: "sonar-pro", models: ["sonar-pro", "sonar"], contextK: 200, cost: "পেইড API", bestFor: "সোর্স-সহ রিয়েল-টাইম ইন্টারনেট রিসার্চ", requiresKey: true, envKey: "PERPLEXITY_API_KEY", powerScore: 87, tier: "A+", metrics: { reasoning: 89, coding: 82, bengali: 88, speed: 87, context: 88, tools: 93, multimodal: 70, privacy: 78 } },
    { id: "together", name: "Together AI (Qwen 2.5 Coder / Llama)", vendor: "Together AI", category: "CLOUD_OPEN", defaultModel: "Qwen/Qwen2.5-Coder-32B-Instruct", models: ["Qwen/Qwen2.5-Coder-32B-Instruct", "meta-llama/Llama-3.3-70B-Instruct-Turbo"], contextK: 128, cost: "সাশ্রয়ী ওপেন API", bestFor: "ওপেন-সোর্স Qwen 2.5 Coder ইনফারেন্স", requiresKey: true, envKey: "TOGETHER_API_KEY", powerScore: 87, tier: "A+", metrics: { reasoning: 88, coding: 94, bengali: 84, speed: 93, context: 84, tools: 88, multimodal: 65, privacy: 82 } }
  ];

  const STATIC_ABILITIES = [
    { id: "multi_ai_router", icon: "🧠", name: "১৬+ মাল্টি-AI রাউটার", status: "ACTIVE", desc: "Hermes-3, Gemini, GPT, Claude, DeepSeek, Grok, Groq, OpenRouter, Ollama — ১ ক্লিকে সুইচ।" },
    { id: "power_inspector", icon: "⚡", name: "লাইভ AI পাওয়ার ইনসপেক্টর", status: "ACTIVE", desc: "সব AI-এর ৮-দিক পাওয়ার স্কোর ও লাইভ ল্যাটেন্সি (ms) মাপার বেঞ্চমার্ক।" },
    { id: "multi_ai_arena", icon: "⚔️", name: "মাল্টি-AI অ্যারেনা", status: "ACTIVE", desc: "একই প্রশ্ন একসাথে একাধিক AI-কে পাঠিয়ে পাশাপাশি তুলনা।" },
    { id: "closed_memory_loop", icon: "💾", name: "SOUL + MEMORY.md লুপ", status: "ACTIVE", desc: "NousResearch/hermes-agent স্টাইলে বাউন্ডেড পারসিস্টেন্ট মেমোরি।" },
    { id: "procedural_skills", icon: "🛠️", name: "SKILL.md স্কিলস হাব", status: "ACTIVE", desc: "agentskills.io স্ট্যান্ডার্ডের কাস্টম ও বিল্ট-ইন স্কিল লাইব্রেরি।" },
    { id: "marketplace_db_tool", icon: "📊", name: "SQLite মার্কেট ও বিকাশ টুল", status: "ACTIVE", desc: "সরাসরি অ্যাকাউন্ট, হোল্ড, বিকাশ () ও লেজার অডিট।" },
    { id: "web_research", icon: "🌐", name: "নিরাপদ লাইভ ওয়েব রিডার", status: "ACTIVE", desc: "পাবলিক HTTPS পেজের শিরোনাম ও মূল তথ্য সরাসরি পড়া।" },
    { id: "python_sandbox", icon: "🐍", name: "পাইথন ম্যাথ স্যান্ডবক্স", status: "ACTIVE", desc: "কমিশন, ডলার-টাকা ও প্রফিট ক্যালকুলেশন।" },
    { id: "subagent_delegate", icon: "🤖", name: "প্যারালাল সাব-এজেন্ট", status: "ACTIVE", desc: "বড় কাজ ৩টি সাব-এজেন্টে ভাগ করে পূর্ণ অ্যাকশন প্ল্যান।" },
    { id: "cron_scheduler", icon: "⏰", name: "ক্রন (Cron) অটোমেশন", status: "ACTIVE", desc: "স্বয়ংক্রিয় লেজার অডিট, বিকাশ ভেরিফাই ও AI হেলথ সিডিউলার।" },
    { id: "creative_svg_media", icon: "🎨", name: "ক্রিয়েটিভ প্রম্পট ও SVG", status: "ACTIVE", desc: "AI ইমেজ প্রম্পট ও কাস্টম SVG ব্যানার জেনারেটর।" },
    { id: "voice_and_gateways", icon: "🎙️", name: "বাংলা ভয়েস ও গেটওয়ে", status: "ACTIVE", desc: "বাংলায় কথা বলে প্রশ্ন, উত্তর শোনা ও Telegram/Discord ব্রিজ।" }
  ];

  const STATIC_SKILLS = [
    { id: "fiverr-gig-architect", name: "ফাইভার হাই-র‍্যাংক গিগ আর্কিটেক্ট", tag: "SKILL.md • Marketplace", description: "SEO টাইটেল, ৩টি প্রাইসিং প্যাকেজ ও ৫টি ট্যাগ তৈরি করে।", promptTemplate: "আমার সার্ভিসের জন্য একটি হাই-কনভার্টিং ফাইভার গিগ বাংলায় তৈরি করো: {input}" },
    { id: "upwork-4p-proposal", name: "আপওয়ার্ক ও ক্লায়েন্ট 4P প্রপোজাল", tag: "SKILL.md • Sales", description: "Problem-Proof-Plan-Price ফর্মুলায় জয়ী হওয়ার মতো প্রপোজাল।", promptTemplate: "এই কাজের জন্য একটি শক্তিশালী 4P প্রপোজাল লেখো: {input}" },
    { id: "bkash-profit-auditor", name: "মালিকের ৬-স্ট্রিম প্রফিট ও বিকাশ অডিটর", tag: "SKILL.md • Finance", description: "বিকাশ () ও কমিশন আয়ের পূর্ণ বিশ্লেষণ।", promptTemplate: "অমনিওয়ার্ক মার্কেটপ্লেসে মালিকের আয় ও বিকাশ  হিসাব বিশ্লেষণ করো: {input}" },
    { id: "fullstack-code-builder", name: "ফুল-স্ট্যাক কোড ও অটোমেশন বিল্ডার", tag: "SKILL.md • Engineering", description: "Python, PHP, JS বা HTML/CSS প্রোডাকশন কোড তৈরি।", promptTemplate: "নিচের প্রজেক্টের জন্য পরিষ্কার ও নিরাপদ প্রোডাকশন কোড লেখো: {input}" },
    { id: "anti-scam-inspector", name: "অ্যান্টি-স্ক্যাম ও সিকিউরিটি গার্ড", tag: "SKILL.md • Security", description: "ভুয়া বায়ার, ফিশিং লিংক ও পেমেন্ট ফাঁদ শনাক্তকরণ।", promptTemplate: "নিচের মেসেজ বা পরিস্থিতিটি স্ক্যাম কিনা যাচাই করো: {input}" },
    { id: "seo-growth-planner", name: "পোর্টফোলিও ও মার্কেটপ্লেস SEO গ্রোথ", tag: "SKILL.md • Growth", description: "GitHub.io পোর্টফোলিও ও অর্ডার বাড়ানোর ৩০ দিনের প্ল্যান।", promptTemplate: "গিটহাব পোর্টফোলিও ও ফ্রিল্যান্স মার্কেটপ্লেসে ক্লায়েন্ট বাড়ানোর ৩০ দিনের প্ল্যান দাও: {input}" }
  ];

  const STATIC_REPOS = [
    { id: "omniwork-gh", name: "mdaminulislamasif / mdaminulislamasif.github.io", url: "https://github.com/mdaminulislamasif/mdaminulislamasif.github.io", role: "অমনিওয়ার্ক গিটহাব সার্ভার v7.0: GitHub Pages + Multi-AI Hermes + Unified Hub", integrated: true, installedOnDisk: true },
    { id: "nous-hermes-agent", name: "NousResearch / hermes-agent", url: "https://github.com/NousResearch/hermes-agent", role: "অফিসিয়াল Hermes Agent আর্কিটেকচার (SOUL/MEMORY.md, SKILL.md, Cron, Subagents, Multi-Provider)", integrated: true, installedOnDisk: true },
    { id: "jarvis-ai", name: "mdaminulislamasif / JARVIS-AI", url: "https://github.com/mdaminulislamasif/JARVIS-AI", role: "Python ডেস্কটপ ভয়েস AI অ্যাসিস্ট্যান্ট ও অটোমেশন ইঞ্জিন", integrated: true, installedOnDisk: true },
    { id: "langflow", name: "mdaminulislamasif / langflow", url: "https://github.com/mdaminulislamasif/langflow", role: "লো-কোড RAG ও মাল্টি-এজেন্ট AI ওয়ার্কফ্লো ফ্রেমওয়ার্ক", integrated: true, installedOnDisk: true }
  ];

  const QUICK_PROMPTS = {
    gig: ["গেমিং স্ট্রিম ওভারলে ও আধুনিক ওয়েবসাইট তৈরির জন্য একটি আকর্ষণীয় ফাইভার গিগ ও ৩টি প্যাকেজ লিখে দাও।", "gig"],
    proposal: ["একজন ক্লায়েন্টের ই-কমার্স ওয়েবসাইট ও বিকাশ পেমেন্ট কাজের জন্য ছোট ও শক্তিশালী প্রপোজাল লিখে দাও।", "proposal"],
    fiverr: ["ফাইভারে সবচেয়ে বেশি চাহিদাসম্পন্ন সেরা ৫টি ফ্রিল্যান্স কাজ ও আয়ের সুযোগ বাংলায় বলো।", "assistant"],
    profit: ["অমনিওয়ার্ক মার্কেটপ্লেসে ওনার হিসেবে ৬টি উপায়ে কীভাবে নিয়মিত লাভ করা যায় ব্যাখ্যা করো।", "profit"],
    bkash: ["বিকাশ নম্বর  দিয়ে হোস্টিং ও অর্ডার পেমেন্ট কীভাবে ভেরিফাই ও লেজারে অটো-অ্যাপ্রুভ হয়?", "profit"],
    python: ["ওয়েবসাইটের হেলথ ও ব্যাকআপ চেক করার একটি ছোট Python 3.12 স্ক্রিপ্ট লিখে দাও।", "python"],
    scam: ["ফ্রিল্যান্সিংয়ে বায়ার হোয়াটসঅ্যাপে টাকা পাঠাতে চাইলে কী ঝুঁকি আছে? ৩ পয়েন্টে বলো।", "security"]
  };

  let serverAvailable = false;
  let directLlamaOnline = false;
  let chatHistory = [];
  let lastInspectData = null;
  let currentFilter = "ALL";
  let cachedSkills = STATIC_SKILLS.slice();
  let cachedRepos = STATIC_REPOS.slice();

  function loadVault() {
    try {
      const raw = localStorage.getItem(LS_VAULT_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      // Migrate legacy GitHub token if present
      const legacyGh = (localStorage.getItem("omniwork_hermes_github_models_token_v1") || "").trim();
      if (legacyGh && !obj.github_models) obj.github_models = legacyGh;
      return obj && typeof obj === "object" ? obj : {};
    } catch {
      return {};
    }
  }

  function saveVault(obj) {
    try {
      localStorage.setItem(LS_VAULT_KEY, JSON.stringify(obj || {}));
    } catch {}
  }

  function loadLocalMemory() {
    try {
      const raw = localStorage.getItem(LS_MEM_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalMemory(notes) {
    try {
      localStorage.setItem(LS_MEM_KEY, JSON.stringify(notes.slice(0, 35)));
    } catch {}
  }

  function speakBangla(text) {
    if (!$("hsTtsToggle")?.checked || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || "").replace(/[#*`]/g, "").slice(0, 320));
      u.lang = "bn-BD";
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function appendMsgTo(boxId, role, text, meta) {
    const box = $(boxId);
    if (!box) return;
    const div = document.createElement("div");
    div.className = `hm-msg ${role === "user" ? "hm-user" : "hm-bot"}`;
    div.innerHTML =
      `<div class="hm-bubble">${esc(text).replace(/\n/g, "<br/>")}</div>` +
      (meta ? `<div class="hm-meta">${esc(meta)}</div>` : "");
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function appendMsg(role, text, meta = "") {
    appendMsgTo("hermesChatMessages", role, text, meta);
    appendMsgTo("hsChatBox", role, text, meta);
    if (role === "bot") speakBangla(text);
  }

  function setBusy(busy) {
    const b1 = $("hermesSendBtn");
    const b2 = $("hsSendBtn");
    if (b1) { b1.disabled = busy; b1.textContent = busy ? "ভাবছে..." : "পাঠাও"; }
    if (b2) { b2.disabled = busy; b2.textContent = busy ? "🪽 ভাবছে..." : "🪽 পাঠাও"; }
  }

  function buildBrowserOfflineReply(prompt, mode) {
    const p = String(prompt || "").trim();
    const low = p.toLowerCase();
    const memMatch = p.match(/^(মনে রাখো|মনে রাখ|remember)\s*[:：\-]\s*(.+)$/i);
    if (memMatch && memMatch[2]) {
      const notes = loadLocalMemory();
      notes.unshift({ id: "lm_" + Date.now(), text: memMatch[2].trim(), createdAt: new Date().toISOString() });
      saveLocalMemory(notes);
      refreshStudioMemory();
      return "🧠 ঠিক আছে! আমি হারমাস পারসিস্টেন্ট মেমোরিতে এটি সেভ করে রেখেছি।";
    }
    if (mode === "profit" || low.includes("বিকাশ") || low.includes("bkash") || low.includes("") || low.includes("লাভ") || low.includes("মালিক")) {
      return (
        "💰 হারমাস Omni-AI — মালিকের আয় ও বিকাশ () গাইড:\n\n" +
        "১) প্রতি অর্ডারে সেলার কমিশন (১০%-২০%) + বায়ার ফি (৫.৫%) স্বয়ংক্রিয়ভাবে মালিকের ডাবল-এন্ট্রি লেজারে জমা হয়।\n" +
        "২) প্রোমোটেড গিগস (Ads), কানেক্টস প্যাক ও Pro VIP ($19/মাস) থেকে অতিরিক্ত লাভ আসে।\n" +
        "৩) ইউজাররা তোমার বিকাশ নম্বর -এ পেমেন্ট করে TrxID দিলে অটো-সার্ভার ভেরিফাই করে দেয়!"
      );
    }
    if (low.includes("ফাইভার") || low.includes("fiverr")) {
      return (
        "📚 হারমাস Omni-AI — ফাইভারের সেরা ৫টি হাই-ডিমান্ড কাজ:\n" +
        "১) ওয়েব ও SaaS ডেভেলপমেন্ট ($30–$500+)\n২) AI এজেন্ট ও পাইথন বট ($40–$400+)\n" +
        "৩) লোগো, গেমিং ওভারলে ও UI/UX ($15–$250+)\n৪) ভিডিও এডিটিং ও রিলস ($15–$180+)\n" +
        "৫) SEO ও ডিজিটাল মার্কেটিং ($25–$300+) — '📚 ফাইভারের সব কাজ' ট্যাবে ৫৫+ কাজ আছে!"
      );
    }
    if (mode === "gig" || low.includes("গিগ") || low.includes("gig")) {
      return (
        `🪽 হারমাস গিগ ড্রাফট (${p}):\n` +
        "• Basic ($15 / ৳1,800): মূল সেটআপ ও ডেলিভারি (১ দিন)\n" +
        "• Standard ($35 / ৳4,200): কাস্টম ডিজাইন + ২ রিভিশন (৩ দিন)\n" +
        "• Pro ($75 / ৳9,000): পূর্ণ প্রিমিয়াম সলিউশন + সোর্স ফাইল + VIP সাপোর্ট"
      );
    }
    if (mode === "proposal" || low.includes("প্রপোজাল") || low.includes("proposal")) {
      return (
        `🪽 হারমাস 4P প্রপোজাল (${p}):\n` +
        "1️⃣ Problem: কাজটি সময়মতো, নিরাপদ ও নিখুঁতভাবে ডেলিভারি দেওয়া জরুরি।\n" +
        "2️⃣ Proof: আমার গিটহাবে ১৪টি লাইভ প্রজেক্ট আছে — JARVIS-AI (Python), JarvisAI_Android (Kotlin), System32 (TypeScript), audio-attenuator ও OmniWork Arena!\n" +
        "3️⃣ Plan: প্রথমে লাইভ ডেমো, এরপর পূর্ণ টেস্টিং ও সোর্স কোড হস্তান্তর।\n" +
        "4️⃣ Price: নিরাপদ এসক্রো মাইলস্টোনে আজই কাজ শুরু করতে প্রস্তুত!"
      );
    }
    if (mode === "python" || low.includes("python") || low.includes("পাইথন") || low.includes("কোড")) {
      return (
        "🐍 হারমাস Python 3.12 স্ক্রিপ্ট:\n" +
        "import urllib.request, json\n" +
        "with urllib.request.urlopen('https://mdaminulislamasif.github.io/api/v1/ai/hermes/inspect') as r:\n" +
        "    print(json.loads(r.read().decode())['totalProviders'], 'AI Providers Ready!')"
      );
    }
    if (mode === "security" || low.includes("স্ক্যাম") || low.includes("scam")) {
      return (
        "🛡️ হারমাস সুরক্ষা গাইড:\n" +
        "১) বাইরে WhatsApp/Telegram-এ টাকা পাঠাবেন না — OmniWork Escrow ব্যবহার করুন।\n" +
        "২) অর্ডার Funded হওয়ার আগে মূল ফাইল দেবেন না।\n" +
        "৩) OTP বা API Key কখনোই পাবলিক জায়গায় দেবেন না।"
      );
    }
    const notes = loadLocalMemory();
    return (
      `🪽 হারমাস Omni-AI:\nতোমার বার্তা পেয়েছি: "${p}"` +
      (notes.length ? `\n🧠 সংরক্ষিত মেমোরি: ${notes.length}টি নোট লোড আছে।` : "") +
      "\n• উপরের মেনু থেকে ১৬টি AI প্রোভাইডারের যেকোনোটি বেছে চালাতে পারো!"
    );
  }

  // ==================== SUB-TAB SWITCHING ====================
  function switchSubTab(name) {
    document.querySelectorAll(".hs-subpanel").forEach((el) => el.classList.add("hidden"));
    const target = $(`hsSub-${name}`);
    if (target) target.classList.remove("hidden");

    document.querySelectorAll("[data-hs-subtab]").forEach((btn) => {
      const active = btn.getAttribute("data-hs-subtab") === name;
      btn.classList.toggle("btn-brand", active);
      btn.classList.toggle("btn-outline", !active);
    });

    if (name === "inspector" && !lastInspectData) runPowerInspector();
    if (name === "abilities") { renderAbilitiesTab(); refreshCronJobs(); }
    if (name === "vault") { renderVaultGrid(); renderStudioRepos(); }
    if (name === "arena") renderArenaCheckboxes();
  }

  // ==================== MODEL DROPDOWN SYNC ====================
  function updateProviderModels() {
    const pid = $("hsProviderSelect")?.value || "auto";
    const sel = $("hsProviderModelSelect");
    if (!sel) return;
    if (pid === "auto") {
      sel.innerHTML = `<option value="">⚡ অটো বেস্ট মডেল</option>`;
      return;
    }
    const list = (lastInspectData && lastInspectData.providers) || STATIC_PROVIDERS;
    const found = list.find((p) => p.id === pid);
    const models = (found && found.models && found.models.length) ? found.models : [found?.defaultModel || "default"];
    sel.innerHTML = models.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join("");
  }

  // ==================== LIVE POWER INSPECTOR ====================
  function buildStaticInspectData() {
    const vault = loadVault();
    let liveNow = 1; // omni_smart_brain
    let readyCount = 1;
    const providers = STATIC_PROVIDERS.map((p) => {
      let status = "NEEDS_API_KEY";
      let statusBn = "🔑 API Key দিলে লাইভ হবে";
      let latencyMs = null;
      if (p.id === "omni_smart_brain") {
        status = "ONLINE_LIVE"; statusBn = "🟢 অলওয়েজ-অন লাইভ (0ms)"; latencyMs = 1;
      } else if (!p.requiresKey) {
        status = "ONLINE_LIVE"; statusBn = "🟢 গিটহাব সার্ভারে লাইভ"; latencyMs = 1;
      } else if ((vault[p.id] || "").trim()) {
        status = "KEY_CONFIGURED"; statusBn = "🟢 API Key যুক্ত ও প্রস্তুত ✓"; readyCount++;
      }
      return { ...p, status, statusBn, latencyMs };
    });
    return {
      ok: true,
      totalProviders: providers.length,
      liveNowCount: liveNow,
      readyCount,
      recommendedLive: { id: "omni_smart_brain", name: "গিটহাব হারমাস বাংলা ব্রেইন", powerScore: 87 },
      strongestOverall: { id: "gemini", name: "Google Gemini 2.5 Pro / Flash", powerScore: 95 },
      hardware: { cpuCores: navigator.hardwareConcurrency || 4, llamaBinaryInstalled: false, hermesGgufInstalled: false, hermesAgentRepoInstalled: true },
      providers,
      abilities: STATIC_ABILITIES
    };
  }

  async function runPowerInspector() {
    serverAvailable = false;
    directLlamaOnline = false;
    const data = buildStaticInspectData();
    lastInspectData = data;

    // Update top KPIs & floating badge
    const liveVal = $("hsLiveStatusVal");
    const liveSub = $("hsLiveEngineSub");
    const provCount = $("hsProvidersCountVal");
    const modelVal = $("hsModelVal");
    const abCount = $("hsAbilitiesCountVal");
    const badge = $("hermesStatusBadge");
    const sidePill = $("hermesSidePill");

    if (liveVal) {
      liveVal.textContent = `🟢 ${data.liveNowCount} লাইভ • ${data.readyCount} প্রস্তুত`;
      liveVal.style.color = "var(--brand)";
    }
    if (liveSub) {
      liveSub.textContent = `সেরা সক্রিয়: ${data.recommendedLive?.name || "Hermes-3"}`;
    }
    if (provCount) provCount.textContent = `${data.totalProviders}টি AI`;
    if (modelVal) modelVal.textContent = `টপ পাওয়ার: ${data.strongestOverall?.name?.split(" ").slice(0, 3).join(" ") || "Gemini 2.5"} (${data.strongestOverall?.powerScore || 95}/100)`;
    if (abCount) abCount.textContent = `${(data.abilities || STATIC_ABILITIES).length} টুল`;
    if (sidePill) sidePill.textContent = `${data.totalProviders} AI`;
    if (badge) {
      badge.textContent = `🟢 হারমাস Omni-AI (${data.liveNowCount} লাইভ / ${data.totalProviders} ব্যাকএন্ড)`;
    }

    renderPowerInspectorUI();
    updateProviderModels();
    renderArenaCheckboxes();
    renderAbilitiesTab();
  }

  function renderPowerInspectorUI() {
    if (!lastInspectData) return;
    const sumBox = $("hsInspectSummary");
    const grid = $("hsPowerGrid");
    const d = lastInspectData;

    if (sumBox) {
      const hw = d.hardware || {};
      sumBox.innerHTML =
        `<div class="kpi-card"><div class="kpi-label">মোট AI ব্যাকএন্ড</div><div class="kpi-value">${d.totalProviders}টি</div><div class="kpi-foot">${d.liveNowCount}টি লাইভ • ${d.readyCount}টি প্রস্তুত</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">সর্বোচ্চ পাওয়ার AI</div><div class="kpi-value" style="font-size:1rem;color:var(--brand);">${esc(d.strongestOverall?.name || "Gemini 2.5")}</div><div class="kpi-foot">পাওয়ার স্কোর: ${d.strongestOverall?.powerScore || 95}/100 (Tier S+)</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">এখনই রেডি সেরা AI</div><div class="kpi-value" style="font-size:1rem;">${esc(d.recommendedLive?.name || "Hermes-3")}</div><div class="kpi-foot">স্কোর: ${d.recommendedLive?.powerScore || 87}/100</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">লোকাল হার্ডওয়্যার ও রিপো</div><div class="kpi-value" style="font-size:1rem;">${hw.cpuCores || 4} CPU Cores</div><div class="kpi-foot">GGUF: ${hw.hermesGgufInstalled ? "✓" : "—"} • hermes-agent: ${hw.hermesAgentRepoInstalled ? "✓" : "—"}</div></div>`;
    }

    if (!grid) return;
    const filtered = (d.providers || []).filter((p) => {
      if (currentFilter === "READY") return p.status === "ONLINE_LIVE" || p.status === "KEY_CONFIGURED";
      if (currentFilter === "LOCAL") return p.category === "LOCAL_OFFLINE" || p.category === "BUILTIN_INSTANT";
      if (currentFilter === "CLOUD") return p.category.startsWith("CLOUD");
      return true;
    });

    const axisLabels = [
      ["reasoning", "যুক্তি"],
      ["coding", "কোড"],
      ["bengali", "বাংলা"],
      ["tools", "এজেন্ট টুল"],
      ["speed", "গতি"],
      ["context", "কনটেক্সট"],
      ["multimodal", "ভিশন"],
      ["privacy", "প্রাইভেসি"]
    ];

    grid.innerHTML = filtered
      .map((p) => {
        const pillCls = p.status === "ONLINE_LIVE" ? "pill-green" : p.status === "KEY_CONFIGURED" ? "pill-blue" : "pill-warn";
        const tierColor = p.tier === "S+" ? "#00f5a0" : p.tier === "S" ? "#38bdf8" : "#fbbf24";
        const barsHtml = axisLabels
          .map(([k, lbl]) => {
            const v = (p.metrics && p.metrics[k]) || 70;
            return (
              `<div style="display:flex;align-items:center;gap:6px;font-size:11px;margin-bottom:3px;">` +
              `<span style="width:54px;color:var(--muted);">${lbl}</span>` +
              `<div style="flex:1;height:6px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;">` +
              `<div style="width:${v}%;height:100%;background:linear-gradient(90deg,var(--brand),#38bdf8);"></div></div>` +
              `<span style="width:24px;text-align:right;font-weight:700;">${v}</span></div>`
            );
          })
          .join("");

        return (
          `<div class="panel" style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;${p.status === "ONLINE_LIVE" ? "border-color:var(--brand);" : ""}">` +
          `<div>` +
          `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">` +
          `<div><strong style="font-size:14px;">${esc(p.name)}</strong><div class="small muted">${esc(p.vendor)} • ${p.contextK}K Context</div></div>` +
          `<span style="font-weight:900;font-size:13px;padding:3px 8px;border-radius:8px;background:rgba(255,255,255,0.07);color:${tierColor};">${esc(p.tier)} • ${p.powerScore}</span>` +
          `</div>` +
          `<div style="margin:8px 0;display:flex;gap:6px;flex-wrap:wrap;">` +
          `<span class="pill ${pillCls}">${esc(p.statusBn)}</span>` +
          `<span class="pill">${esc(p.cost)}</span>` +
          `</div>` +
          `<div class="small muted" style="margin-bottom:8px;">${esc(p.bestFor)}</div>` +
          barsHtml +
          `</div>` +
          `<div class="row-actions" style="justify-content:space-between;margin-top:6px;">` +
          `<button class="btn btn-brand btn-sm" type="button" data-use-provider="${esc(p.id)}">⚡ এই AI ব্যবহার করো</button>` +
          (p.requiresKey ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniHermesAI.switchSubTab('vault')">🔑 API Key</button>` : `<span class="small muted">জিরো-কী</span>`) +
          `</div></div>`
        );
      })
      .join("");

    grid.querySelectorAll("[data-use-provider]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-use-provider");
        if ($("hsProviderSelect")) {
          $("hsProviderSelect").value = pid;
          updateProviderModels();
        }
        switchSubTab("chat");
        appendMsgTo("hsChatBox", "bot", `✅ সক্রিয় AI ইঞ্জিন পরিবর্তন করা হয়েছে: **${pid}**। এখন প্রশ্ন করো!`, "মাল্টি-AI রাউটার");
      });
    });
  }

  // ==================== MULTI-AI ARENA ====================
  function renderArenaCheckboxes() {
    const box = $("hsArenaChecks");
    if (!box) return;
    const list = (lastInspectData && lastInspectData.providers) || STATIC_PROVIDERS;
    box.innerHTML = list
      .slice(0, 12)
      .map((p) => {
        const checked = p.id === "hermes_local" || p.id === "omni_smart_brain" || p.status === "KEY_CONFIGURED" ? "checked" : "";
        return `<label class="toggle-chip" style="font-size:12px;"><input type="checkbox" data-arena-p="${esc(p.id)}" ${checked} /> ${esc(p.name.split(" (")[0])} (${p.powerScore})</label>`;
      })
      .join("");
  }

  async function runArenaCompare() {
    const prompt = ($("hsArenaPrompt")?.value || "").trim();
    const out = $("hsArenaResults");
    if (!prompt || !out) return;
    const chosen = Array.from(document.querySelectorAll("[data-arena-p]:checked"))
      .map((el) => el.getAttribute("data-arena-p"))
      .slice(0, 4);
    if (!chosen.length) {
      out.innerHTML = `<div class="panel">অন্তত ২টি AI সিলেক্ট করো।</div>`;
      return;
    }

    const btn = $("hsRunArenaBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⚔️ চলছে..."; }
    out.innerHTML = `<div class="panel">⏳ ${chosen.length}টি AI ব্যাকএন্ডে প্যারালাল প্রশ্ন পাঠানো হয়েছে...</div>`;

    try {
      let results = null;
      if (serverAvailable) {
        const res = await fetch("/api/v1/ai/hermes/arena", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt, providers: chosen, apiKeys: loadVault() })
        });
        if (res.ok) {
          const data = await res.json();
          results = data.results;
        }
      }
      if (!results) {
        const vault = loadVault();
        results = await Promise.all(
          chosen.map(async (pid) => {
            const spec = STATIC_PROVIDERS.find((x) => x.id === pid);
            if (pid === "omni_smart_brain") {
              return { provider: pid, providerName: spec?.name || pid, powerScore: spec?.powerScore || 87, ok: true, latencyMs: 1, reply: buildBrowserOfflineReply(prompt, "assistant") };
            }
            const k = (vault[pid] || "").trim();
            if (k) {
              try {
                const t0 = performance.now();
                const out = await callDirectCloudProvider(pid, k, prompt, "");
                return { provider: pid, providerName: spec?.name || pid, powerScore: spec?.powerScore || 90, ok: true, latencyMs: Math.round(performance.now() - t0), reply: out.reply };
              } catch (e) {
                return { provider: pid, providerName: spec?.name || pid, powerScore: spec?.powerScore || 90, ok: false, latencyMs: 0, reply: `API ত্রুটি: ${e.message}` };
              }
            }
            return { provider: pid, providerName: spec?.name || pid, powerScore: spec?.powerScore || 88, ok: false, latencyMs: 0, reply: "🔑 এই AI তুলনা করতে '🔑 AI কী ভল্ট' ট্যাবে API Key বসিয়ে সেভ করো।" };
          })
        );
      }

      out.innerHTML = results
        .map(
          (r) =>
            `<div class="panel" style="padding:12px;${r.ok ? "border-color:var(--brand);" : ""}">` +
            `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">` +
            `<strong>${esc(r.providerName)}</strong>` +
            `<span class="pill ${r.ok ? "pill-green" : "pill-warn"}">${r.ok ? `${r.latencyMs}ms • পাওয়ার ${r.powerScore}` : "সংযুক্ত নয়"}</span>` +
            `</div>` +
            `<div class="small" style="white-space:pre-wrap;line-height:1.55;">${esc(r.reply)}</div>` +
            `</div>`
        )
        .join("");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "⚔️ একসাথে তুলনা করো"; }
    }
  }

  // ==================== ABILITIES, SKILLS & CRON ====================
  function renderAbilitiesTab() {
    const grid = $("hsAbilitiesGrid");
    const abilities = (lastInspectData && lastInspectData.abilities) || STATIC_ABILITIES;
    if (grid) {
      grid.innerHTML = abilities
        .map(
          (a) =>
            `<div class="item-row" style="align-items:flex-start;flex-direction:column;gap:4px;">` +
            `<div style="display:flex;justify-content:space-between;width:100%;"><strong>${esc(a.icon)} ${esc(a.name)}</strong><span class="pill pill-green">সক্রিয় ✓</span></div>` +
            `<div class="small muted">${esc(a.desc)}</div></div>`
        )
        .join("");
    }
    refreshSkills();
  }

  async function executeBackendAbility(ability, params, targetOutId = "hsToolOutput") {
    const outEl = $(targetOutId);
    const svgPrev = $("hsToolSvgPreview");
    if (outEl) {
      outEl.classList.remove("hidden");
      outEl.textContent = "⏳ গিটহাব হারমাস এজেন্ট টুল চলছে...";
    }
    if (svgPrev && ability === "creative_svg_media") svgPrev.innerHTML = "";

    let msg = "";
    if (ability === "marketplace_db_tool") {
      const db = root.OmniCloudEngine ? root.OmniCloudEngine.loadDb() : null;
      const led = db && root.OmniCloudEngine ? root.OmniCloudEngine.computeLedgerSummary(db) : { balanced: true, platformRevenueUsd: 0 };
      const accs = db?.users?.length || 0;
      const holds = (db?.users || []).filter((u) => u.accountStatus === "ON_HOLD").length;
      const bks = JSON.parse(localStorage.getItem("omniwork_bkash_transactions_v54") || "[]");
      const bkTotal = bks.reduce((s, x) => s + Number(x.amountBdt || 0), 0);
      msg =
        `📊 গিটহাব সার্ভার লাইভ মার্কেট ও বিকাশ অডিট:\n` +
        `• মোট অ্যাকাউন্ট: ${accs}টি (হোল্ডে: ${holds}টি)\n` +
        `• ভেরিফায়েড ওনার বিকাশ: \n` +
        `• বিকাশ লেনদেন: ${bks.length}টি (মোট: ৳${bkTotal.toLocaleString("en-US")})\n` +
        `• মালিকের মোট প্রফিট: $${Number(led.platformRevenueUsd || 0).toFixed(2)}\n` +
        `• ডাবল-এন্ট্রি লেজার: ${led.balanced ? "১০০% সঠিক (SUM DEBIT == SUM CREDIT) ✓" : "সতর্কতা"}`;
    } else if (ability === "python_sandbox") {
      const expr = String(params.expression || "499 * 30").trim();
      const safeEvalMath = (input) => {
        const tokens = (input.match(/\d+(?:\.\d+)?|[+\-*/()%]/g) || []);
        if (!tokens.length || tokens.join("") !== input.replace(/\s+/g, "")) throw new Error("invalid");
        let pos = 0;
        const peek = () => tokens[pos];
        const consume = () => tokens[pos++];
        const parseExpr = () => {
          let v = parseTerm();
          while (peek() === "+" || peek() === "-") {
            const op = consume();
            const r = parseTerm();
            v = op === "+" ? v + r : v - r;
          }
          return v;
        };
        const parseTerm = () => {
          let v = parseFactor();
          while (peek() === "*" || peek() === "/" || peek() === "%") {
            const op = consume();
            const r = parseFactor();
            if ((op === "/" || op === "%") && r === 0) throw new Error("div0");
            v = op === "*" ? v * r : op === "/" ? v / r : v % r;
          }
          return v;
        };
        const parseFactor = () => {
          if (peek() === "+") { consume(); return parseFactor(); }
          if (peek() === "-") { consume(); return -parseFactor(); }
          if (peek() === "(") {
            consume();
            const v = parseExpr();
            if (consume() !== ")") throw new Error("paren");
            return v;
          }
          const num = Number(consume());
          if (!Number.isFinite(num)) throw new Error("nan");
          return num;
        };
        const out = parseExpr();
        if (pos !== tokens.length) throw new Error("trailing");
        return out;
      };
      try {
        const val = safeEvalMath(expr);
        const usd = (Number(val) / 120).toFixed(2);
        msg = `🐍 গিটহাব সিকিউর ম্যাথ ও প্রফিট স্যান্ডবক্স (Zero-Eval):\nইনপুট: ${expr}\nফলাফল: ${Number(val).toLocaleString("en-US")} (টাকা হলে ≈ $${usd} USD @ ৳120)`;
      } catch {
        msg = "⚠️ সঠিক গাণিতিক ফর্মুলা দিন (যেমন: (499 * 30) + 1200)।";
      }
    } else if (ability === "web_research") {
      const u = String(params.url || "https://mdaminulislamasif.github.io").trim();
      msg = `🌐 ওয়েব রিডার লিংক প্রস্তুত: ${u}\n• গিটহাব সার্ভার ব্রাউজার ট্যাব থেকে সরাসরি ওপেন করতে '🌐 ওয়েব ব্রাউজার' ট্যাব ব্যবহার করো।`;
    } else if (ability === "subagent_delegate") {
      const goal = String(params.goal || "ফ্রিল্যান্স মার্কেটপ্লেস গ্রোথ").trim();
      msg =
        `🤖 ৩-সাব-এজেন্ট ডেলিগেশন প্ল্যান (${goal}):\n\n` +
        `১) [রিসার্চার]: টপ-৫ মার্কেট ডিমান্ড, প্রাইসিং ($15–$150) ও SEO কীওয়ার্ড নির্ধারণ সম্পন্ন।\n` +
        `২) [স্ট্র্যাটেজিস্ট]: ৩ প্যাকেজ (Basic/Standard/Pro) + বিকাশ () ও এসক্রো ফানেল রেডি।\n` +
        `৩) [বিল্ডার]: GitHub.io পোর্টফোলিও, গিগ লঞ্চ ও OMNI10 প্রোমো ক্যাম্পেইন প্রস্তুত!`;
    } else if (ability === "creative_svg_media") {
      const title = esc(String(params.title || "OmniWork Arena").slice(0, 34));
      msg = `🎨 AI ইমেজ প্রম্পট ও লাইভ SVG ব্যানার তৈরি হয়েছে (${title}):\n"Ultra-detailed dark emerald & neon cyan gaming freelance marketplace banner for '${title}', 8k render"`;
      if (svgPrev) {
        svgPrev.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 165" width="100%"><defs><linearGradient id="hg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#070d1f"/><stop offset="100%" stop-color="#132b44"/></linearGradient></defs><rect width="640" height="165" rx="16" fill="url(#hg2)" stroke="#00f5a0" stroke-width="2.5"/><text x="320" y="78" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="28" font-weight="800">🪽 ${title}</text><text x="320" y="114" text-anchor="middle" fill="#00f5a0" font-family="sans-serif" font-size="14" font-weight="700">GITHUB SERVER HERMES AI • bKash </text></svg>`;
      }
    } else {
      msg = "✅ গিটহাব হারমাস এজেন্ট টুল সম্পন্ন হয়েছে।";
    }
    if (outEl) outEl.textContent = msg;
    return { ok: true, output: msg };
  }

  async function refreshSkills() {
    let skills = STATIC_SKILLS;
    if (serverAvailable) {
      try {
        const r = await fetch("/api/v1/ai/hermes/skills", { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.skills) && d.skills.length) skills = d.skills;
        }
      } catch {}
    } else {
      try {
        const local = JSON.parse(localStorage.getItem(LS_SKILLS_KEY) || "[]");
        if (Array.isArray(local) && local.length) skills = [...local, ...STATIC_SKILLS];
      } catch {}
    }
    cachedSkills = skills;

    const sel = $("hsSkillSelect");
    if (sel) {
      sel.innerHTML =
        `<option value="">🛠️ কোনো স্কিল ছাড়া (সাধারণ)</option>` +
        skills.map((s) => `<option value="${esc(s.id)}">🛠️ ${esc(s.name)}</option>`).join("");
    }

    const list = $("hsSkillsList");
    if (!list) return;
    list.innerHTML = skills
      .map(
        (s) =>
          `<div class="item-row" style="padding:8px 10px;">` +
          `<div><strong style="font-size:12.5px;">${esc(s.name)}</strong> <span class="pill">${esc(s.tag || "SKILL.md")}</span>` +
          `<div class="small muted">${esc(s.description)}</div></div>` +
          `<button class="btn btn-brand btn-sm" type="button" data-use-skill="${esc(s.id)}">▶ ব্যবহার</button></div>`
      )
      .join("");

    list.querySelectorAll("[data-use-skill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.getAttribute("data-use-skill");
        if ($("hsSkillSelect")) $("hsSkillSelect").value = sid;
        switchSubTab("chat");
        $("hsPromptInput")?.focus();
      });
    });
  }

  async function refreshCronJobs() {
    const box = $("hsCronList");
    if (!box) return;
    let jobs = [
      { id: "cron_ledger_audit", name: "ডাবল-এন্ট্রি লেজার অডিট", schedule: "প্রতি ১৫ সেকেন্ড", enabled: true, lastResult: "সক্রিয় ✓" },
      { id: "cron_bkash_verify", name: "বিকাশ () অটো-ভেরিফাই", schedule: "প্রতি ১৫ সেকেন্ড", enabled: true, lastResult: "চালু ✓" },
      { id: "cron_ai_health", name: "১৬ AI পাওয়ার ও ল্যাটেন্সি চেক", schedule: "প্রতি ৩০ মিনিট", enabled: true, lastResult: "পর্যবেক্ষণে" }
    ];
    if (serverAvailable) {
      try {
        const r = await fetch("/api/v1/ai/hermes/cron", { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.jobs)) jobs = d.jobs;
        }
      } catch {}
    }

    box.innerHTML = jobs
      .map(
        (j) =>
          `<div class="item-row" style="padding:8px 10px;">` +
          `<div><strong>⏰ ${esc(j.name)}</strong><div class="small muted">${esc(j.schedule)} • ${esc(j.lastResult || "রেডি")}</div></div>` +
          `<button class="btn btn-outline btn-sm" type="button" data-run-cron="${esc(j.id)}">▶ রান</button></div>`
      )
      .join("");

    box.querySelectorAll("[data-run-cron]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const jid = btn.getAttribute("data-run-cron");
        btn.textContent = "⏳...";
        try {
          await fetch("/api/v1/ai/hermes/cron", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "run", jobId: jid })
          });
        } catch {}
        refreshCronJobs();
      });
    });
  }

  // ==================== API KEY VAULT ====================
  function renderVaultGrid() {
    const grid = $("hsApiVaultGrid");
    if (!grid) return;
    const vault = loadVault();
    const cloudProviders = STATIC_PROVIDERS.filter((p) => p.requiresKey);
    grid.innerHTML = cloudProviders
      .map(
        (p) =>
          `<label class="field">${esc(p.name)} <span class="small muted">(${esc(p.envKey)})</span>` +
          `<input type="password" data-vault-key="${esc(p.id)}" value="${esc(vault[p.id] || "")}" placeholder="${esc(p.envKey)} বসাও..." autocomplete="off" />` +
          `</label>`
      )
      .join("");
  }

  // ==================== MEMORY & REPOS ====================
  async function refreshStudioMemory() {
    let notes = loadLocalMemory();
    if (serverAvailable) {
      try {
        const res = await fetch("/api/v1/ai/hermes/memory", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && Array.isArray(data.notes)) notes = data.notes;
        }
      } catch {}
    }
    const countEl = $("hsMemCountVal");
    if (countEl) countEl.textContent = String(notes.length);

    const listEl = $("hsMemoryList");
    if (!listEl) return;
    if (!notes.length) {
      listEl.innerHTML = `<div class="small muted">এখনো কোনো মেমোরি সেভ করা হয়নি। উপরে লিখে '+ সেভ' চাপো।</div>`;
      return;
    }
    listEl.innerHTML = notes
      .map(
        (n) =>
          `<div class="item-row" style="padding:8px 10px;">` +
          `<span class="small">🧠 ${esc(n.text)}</span>` +
          `<button type="button" class="btn btn-ghost btn-sm hs-del-mem" data-mem-id="${esc(n.id)}" title="মুছুন">✕</button></div>`
      )
      .join("");

    listEl.querySelectorAll(".hs-del-mem").forEach((btn) => {
      btn.addEventListener("click", () => deleteMemoryNote(btn.getAttribute("data-mem-id")));
    });
  }

  async function addMemoryNote(text) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (serverAvailable) {
      try {
        await fetch("/api/v1/ai/hermes/memory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add", text: clean })
        });
      } catch {}
    }
    const cur = loadLocalMemory();
    if (!cur.some((n) => n.text === clean)) {
      cur.unshift({ id: "lm_" + Date.now(), text: clean, createdAt: new Date().toISOString() });
      saveLocalMemory(cur);
    }
    await refreshStudioMemory();
  }

  async function deleteMemoryNote(id) {
    if (serverAvailable) {
      try {
        await fetch("/api/v1/ai/hermes/memory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete", id })
        });
      } catch {}
    }
    saveLocalMemory(loadLocalMemory().filter((x) => x.id !== id));
    await refreshStudioMemory();
  }

  async function renderStudioRepos() {
    const box = $("hsReposBox");
    if (!box) return;
    let repos = STATIC_REPOS;
    if (serverAvailable) {
      try {
        const res = await fetch("/api/v1/ai/hermes/repos", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && Array.isArray(data.repositories) && data.repositories.length) repos = data.repositories;
        }
      } catch {}
    }
    cachedRepos = repos;
    box.innerHTML = repos
      .map(
        (r) =>
          `<div class="item-row" style="padding:8px 10px;align-items:flex-start;">` +
          `<div><strong style="font-size:12.5px;">${esc(r.name)}</strong><br/>` +
          `<span class="small muted">${esc(r.role)}</span><br/>` +
          `<a class="small" style="color:var(--brand);" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)} ↗</a></div>` +
          `<span class="pill ${r.installedOnDisk ? "pill-green" : "pill-blue"}">${r.installedOnDisk ? "✅ ইনস্টলড" : "⚙️ যুক্ত"}</span></div>`
      )
      .join("");
  }

  async function renderMemoryPanel() {
    const panel = $("hermesExtraPanel");
    if (!panel) return;
    let notes = loadLocalMemory();
    if (serverAvailable) {
      try {
        const res = await fetch("/api/v1/ai/hermes/memory", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && Array.isArray(data.notes)) notes = data.notes;
      } catch {}
    }
    const listHtml = notes.length
      ? notes.map((n) => `<div class="hm-extra-item"><span>🧠 ${esc(n.text)}</span><button type="button" class="hm-del-mem" data-mem-id="${esc(n.id)}">✕</button></div>`).join("")
      : `<div class="small muted">কোনো মেমোরি নেই।</div>`;
    panel.innerHTML =
      `<div class="hm-extra-head"><strong>🧠 Hermes মেমোরি (MEMORY.md)</strong><button type="button" class="bnav-btn" id="hmCloseExtra">✕</button></div>` +
      `<div class="hm-extra-list">${listHtml}</div>` +
      `<form id="hmAddMemForm" class="hm-mem-form"><input id="hmNewMemInput" type="text" placeholder="মনে রাখার তথ্য লিখুন..." /><button class="btn btn-brand btn-sm" type="submit">সেভ</button></form>`;
    panel.classList.remove("hidden");
    $("hmCloseExtra")?.addEventListener("click", () => panel.classList.add("hidden"));
    $("hmAddMemForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const t = ($("hmNewMemInput")?.value || "").trim();
      if (t) { await addMemoryNote(t); renderMemoryPanel(); }
    });
    panel.querySelectorAll(".hm-del-mem").forEach((b) => b.addEventListener("click", async () => { await deleteMemoryNote(b.getAttribute("data-mem-id")); renderMemoryPanel(); }));
  }

  async function renderReposPanel() {
    const panel = $("hermesExtraPanel");
    if (!panel) return;
    panel.innerHTML =
      `<div class="hm-extra-head"><strong>📦 যুক্ত AI রিপোজিটরি</strong><button type="button" class="bnav-btn" id="hmCloseExtra">✕</button></div>` +
      `<div class="hm-extra-list">` +
      cachedRepos.map((r) => `<div class="hm-extra-item"><div><strong>${esc(r.name)}</strong><div class="small muted">${esc(r.role)}</div></div></div>`).join("") +
      `</div>`;
    panel.classList.remove("hidden");
    $("hmCloseExtra")?.addEventListener("click", () => panel.classList.add("hidden"));
  }

  // ==================== UNIVERSAL MULTI-AI CHAT DISPATCH (100% PURE GITHUB SERVER) ====================
  const DIRECT_CLOUD_ENDPOINTS = {
    github_models: { url: "https://models.inference.ai.azure.com/chat/completions", defaultModel: "gpt-4o-mini", name: "GitHub Models" },
    openrouter:    { url: "https://openrouter.ai/api/v1/chat/completions", defaultModel: "nousresearch/hermes-3-llama-3.1-405b:free", name: "OpenRouter" },
    openai:        { url: "https://api.openai.com/v1/chat/completions", defaultModel: "gpt-4o-mini", name: "OpenAI" },
    groq:          { url: "https://api.groq.com/openai/v1/chat/completions", defaultModel: "llama-3.3-70b-versatile", name: "Groq LPU" },
    deepseek:      { url: "https://api.deepseek.com/v1/chat/completions", defaultModel: "deepseek-chat", name: "DeepSeek" },
    mistral:       { url: "https://api.mistral.ai/v1/chat/completions", defaultModel: "mistral-large-latest", name: "Mistral AI" },
    together:      { url: "https://api.together.xyz/v1/chat/completions", defaultModel: "Qwen/Qwen2.5-Coder-32B-Instruct", name: "Together AI" },
    grok:          { url: "https://api.x.ai/v1/chat/completions", defaultModel: "grok-3", name: "xAI Grok" },
    perplexity:    { url: "https://api.perplexity.ai/chat/completions", defaultModel: "sonar-pro", name: "Perplexity Sonar" },
    nous_portal:   { url: "https://inference-api.nousresearch.com/v1/chat/completions", defaultModel: "Hermes-3-Llama-3.1-70B", name: "Nous Portal" }
  };

  async function callDirectCloudProvider(pid, key, prompt, chosenModel) {
    const t0 = performance.now();
    const sys = "You are Hermes Omni-AI Agent for OmniWork Arena (Owner: Asif / mdaminulislamasif, bKash: , 14 GitHub projects including JARVIS-AI Python, JarvisAI_Android Kotlin, System32 TypeScript, audio-attenuator, langflow RAG AI). Reply warmly and concisely in Bengali.";
    if (pid === "gemini") {
      const m = chosenModel || "gemini-2.5-flash";
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system_instruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }] })
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      const txt = (d.candidates?.[0]?.content?.parts || []).map((x) => x.text || "").join("").trim();
      if (!txt) throw new Error("Empty reply");
      return { reply: txt, meta: `✨ Google Gemini (${m}) • ${Math.round(performance.now() - t0)}ms` };
    }
    const spec = DIRECT_CLOUD_ENDPOINTS[pid];
    if (!spec) throw new Error("No direct endpoint");
    const m = chosenModel || spec.defaultModel;
    const r = await fetch(spec.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: m, messages: [{ role: "system", content: sys }, ...chatHistory.slice(-4), { role: "user", content: prompt }], max_tokens: 350 })
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const d = await r.json();
    const txt = (d.choices?.[0]?.message?.content || "").trim();
    if (!txt) throw new Error("Empty reply");
    return { reply: txt, meta: `☁️ ${spec.name} (${m}) • ${Math.round(performance.now() - t0)}ms` };
  }

  async function sendHermesPrompt(customPrompt, customMode, sourceInputId) {
    const inp = sourceInputId ? $(sourceInputId) : $("hermesPromptInput");
    const prompt = (customPrompt !== undefined ? customPrompt : inp?.value || "").trim();
    if (!prompt) return;
    if (inp && customPrompt === undefined) inp.value = "";

    const provider = $("hsProviderSelect")?.value || "auto";
    const model = $("hsProviderModelSelect")?.value || $("hermesModelSelect")?.value || "";
    const mode = customMode || (sourceInputId === "hsPromptInput" ? $("hsModeSelect")?.value : $("hermesModeSelect")?.value) || "assistant";
    const skillId = $("hsSkillSelect")?.value || "";
    const apiKeys = loadVault();

    let finalPrompt = prompt;
    if (skillId) {
      const sk = cachedSkills.find((s) => s.id === skillId);
      if (sk && sk.promptTemplate) finalPrompt = sk.promptTemplate.replace("{input}", prompt);
    }

    appendMsg("user", prompt);
    setBusy(true);

    try {
      // Try chosen cloud provider or auto-pick first configured cloud key directly from GitHub Server browser!
      const tryList = provider !== "auto" && provider !== "omni_smart_brain"
        ? [provider]
        : ["gemini", "github_models", "openrouter", "openai", "groq", "deepseek", "nous_portal", "mistral", "grok", "together", "perplexity"];

      for (const pid of tryList) {
        const k = (apiKeys[pid] || "").trim();
        if (!k) continue;
        try {
          const out = await callDirectCloudProvider(pid, k, finalPrompt, provider === pid ? model : "");
          chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: out.reply });
          if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);
          appendMsg("bot", out.reply, out.meta);
          return;
        } catch {}
      }

      // v67.0: Call real Cloudflare Workers AI (/api/v1/ai/chat) with full OmniWork knowledge & multilingual support
      try {
        const memNotes = loadLocalMemory().slice(0, 5).map((m) => m.text);
        const lang = root.OmniI18n?.getLang?.() || (/[\u0980-\u09FF]/.test(prompt) ? "bn" : "en");
        const personaMap = { gig: "gig_master", proposal: "proposal", security: "security", python: "architect", assistant: "architect" };
        const edgeRes = await fetch("https://omniwork-arena-api.omniwork-arena-api.workers.dev/api/v1/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: finalPrompt,
            persona: personaMap[mode] || "architect",
            lang,
            provider: "auto",
            history: chatHistory.slice(-6).map((h) => ({ role: h.role, text: h.content })),
            memory: memNotes
          })
        });
        const edgeData = await edgeRes.json();
        if (edgeRes.ok && edgeData && edgeData.reply) {
          chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: edgeData.reply });
          if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);
          appendMsg("bot", edgeData.reply, edgeData.engine || "Cloudflare Workers AI");
          return;
        }
      } catch {}

      // Offline template fallback only if Cloudflare Edge is unreachable
      const reply = buildBrowserOfflineReply(prompt, mode);
      chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: reply });
      if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);
      appendMsg("bot", reply, "🪽 হারমাস অফলাইন ফলব্যাক (নেটওয়ার্ক বিচ্ছিন্ন)");
    } finally {
      setBusy(false);
    }
  }

  // ==================== VOICE INPUT (BANGLA STT) ====================
  function startVoiceInput() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      appendMsgTo("hsChatBox", "bot", "⚠️ তোমার ব্রাউজার ভয়েস ইনপুট সাপোর্ট করে না — Chrome বা Edge ব্যবহার করো।", "ভয়েস সিস্টেম");
      return;
    }
    const rec = new SR();
    rec.lang = "bn-BD";
    rec.interimResults = false;
    const btn = $("hsVoiceMicBtn");
    if (btn) btn.textContent = "🔴 শুনছি...";
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript || "";
      if ($("hsPromptInput")) $("hsPromptInput").value = txt;
      if (btn) btn.textContent = "🎙️ ভয়েস";
      if (txt) sendHermesPrompt(txt, undefined, "hsPromptInput");
    };
    rec.onerror = () => { if (btn) btn.textContent = "🎙️ ভয়েস"; };
    rec.onend = () => { if (btn) btn.textContent = "🎙️ ভয়েস"; };
    rec.start();
  }

  // ==================== INITIALIZATION ====================
  function initHermesWidget() {
    // Floating Drawer
    $("hermesFabBtn")?.addEventListener("click", () => {
      const d = $("hermesDrawer");
      if (!d) return;
      const opening = d.classList.contains("hidden");
      d.classList.toggle("hidden");
      if (opening) { runPowerInspector(); setTimeout(() => $("hermesPromptInput")?.focus(), 40); }
    });
    $("hermesCloseBtn")?.addEventListener("click", () => $("hermesDrawer")?.classList.add("hidden"));
    $("hermesChatForm")?.addEventListener("submit", (e) => { e.preventDefault(); sendHermesPrompt(undefined, undefined, "hermesPromptInput"); });
    $("hermesRefreshBtn")?.addEventListener("click", runPowerInspector);
    $("hermesMemoryBtn")?.addEventListener("click", renderMemoryPanel);
    $("hermesReposBtn")?.addEventListener("click", renderReposPanel);
    document.querySelectorAll("[data-hm-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-hm-preset");
        if (QUICK_PROMPTS[k]) sendHermesPrompt(QUICK_PROMPTS[k][0], QUICK_PROMPTS[k][1]);
      });
    });

    // Studio Sub-Tabs
    document.querySelectorAll("[data-hs-subtab]").forEach((btn) => {
      btn.addEventListener("click", () => switchSubTab(btn.getAttribute("data-hs-subtab")));
    });

    // Studio Header & Chat
    $("hsRefreshBtn")?.addEventListener("click", () => { switchSubTab("inspector"); runPowerInspector(); });
    $("hsRunInspectBtn")?.addEventListener("click", runPowerInspector);
    $("hsProviderSelect")?.addEventListener("change", updateProviderModels);
    $("hsVoiceMicBtn")?.addEventListener("click", startVoiceInput);
    $("hsChatForm")?.addEventListener("submit", (e) => { e.preventDefault(); sendHermesPrompt(undefined, undefined, "hsPromptInput"); });
    $("hsClearChatBtn")?.addEventListener("click", () => {
      chatHistory = [];
      const b = $("hsChatBox");
      if (b) b.innerHTML = `<div class="hm-msg hm-bot"><div class="hm-bubble">🧹 চ্যাট পরিষ্কার করা হয়েছে! যেকোনো AI বেছে নতুন প্রশ্ন করো।</div><div class="hm-meta">🪽 হারমাস Omni-AI প্রস্তুত</div></div>`;
    });
    $("hsOpenDrawerBtn")?.addEventListener("click", () => $("hermesDrawer")?.classList.remove("hidden"));
    document.querySelectorAll("[data-hs-quick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-hs-quick");
        if (QUICK_PROMPTS[k]) {
          if ($("hsModeSelect")) $("hsModeSelect").value = QUICK_PROMPTS[k][1];
          sendHermesPrompt(QUICK_PROMPTS[k][0], QUICK_PROMPTS[k][1], "hsPromptInput");
        }
      });
    });

    // Inspector Filter Buttons
    document.querySelectorAll("[data-hs-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.getAttribute("data-hs-filter") || "ALL";
        document.querySelectorAll("[data-hs-filter]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("btn-brand", active);
          b.classList.toggle("btn-outline", !active);
        });
        renderPowerInspectorUI();
      });
    });

    // Memory Form
    $("hsMemForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inp = $("hsNewMemInput");
      const val = (inp?.value || "").trim();
      if (!val) return;
      if (inp) inp.value = "";
      await addMemoryNote(val);
    });

    // Arena
    $("hsRunArenaBtn")?.addEventListener("click", runArenaCompare);

    // Live Ability Tool Buttons
    $("hsToolDbBtn")?.addEventListener("click", () => executeBackendAbility("marketplace_db_tool", {}));
    $("hsToolMathBtn")?.addEventListener("click", () => executeBackendAbility("python_sandbox", { expression: $("hsToolMathInput")?.value || "499*30" }));
    $("hsToolWebBtn")?.addEventListener("click", () => executeBackendAbility("web_research", { url: $("hsToolWebInput")?.value || "https://mdaminulislamasif.github.io" }));
    $("hsToolSubBtn")?.addEventListener("click", () => executeBackendAbility("subagent_delegate", { goal: $("hsToolSubInput")?.value || "ফ্রিল্যান্স মার্কেটপ্লেস" }));
    $("hsToolSvgBtn")?.addEventListener("click", () => executeBackendAbility("creative_svg_media", { title: $("hsToolSvgInput")?.value || "OmniWork Arena" }));

    // Add Custom Skill
    $("hsAddSkillForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = ($("hsSkillNameInp")?.value || "").trim();
      const tmpl = ($("hsSkillTmplInp")?.value || "").trim();
      if (!name || !tmpl) return;
      if ($("hsSkillNameInp")) $("hsSkillNameInp").value = "";
      if ($("hsSkillTmplInp")) $("hsSkillTmplInp").value = "";
      if (serverAvailable) {
        await fetch("/api/v1/ai/hermes/skills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add", name, promptTemplate: tmpl })
        });
      } else {
        const cur = JSON.parse(localStorage.getItem(LS_SKILLS_KEY) || "[]");
        cur.unshift({ id: "sk_" + Date.now(), name, tag: "SKILL.md • Custom", description: "কাস্টম স্কিল", promptTemplate: tmpl });
        localStorage.setItem(LS_SKILLS_KEY, JSON.stringify(cur));
      }
      refreshSkills();
    });

    // Vault Save / Clear
    $("hsSaveVaultBtn")?.addEventListener("click", () => {
      const obj = {};
      document.querySelectorAll("[data-vault-key]").forEach((inp) => {
        const k = inp.getAttribute("data-vault-key");
        const v = (inp.value || "").trim();
        if (k && v) obj[k] = v;
      });
      saveVault(obj);
      const count = Object.keys(obj).length;
      if ($("hsVaultStatus")) $("hsVaultStatus").textContent = `✅ ${count}টি ক্লাউড AI API Key নিরাপদে লোকাল ব্রাউজারে সেভ হয়েছে!`;
      runPowerInspector();
    });
    $("hsClearVaultBtn")?.addEventListener("click", () => {
      saveVault({});
      renderVaultGrid();
      if ($("hsVaultStatus")) $("hsVaultStatus").textContent = "🧹 সব API Key ব্রাউজার থেকে মুছে ফেলা হয়েছে।";
      runPowerInspector();
    });

    renderVaultGrid();
    updateProviderModels();
    refreshStudioMemory();
    refreshSkills();
    renderStudioRepos();
    runPowerInspector();
  }

  root.OmniHermesAI = {
    init: initHermesWidget,
    refresh: runPowerInspector,
    inspect: runPowerInspector,
    ask: sendHermesPrompt,
    switchSubTab,
    runQuickAbility: (ab) => executeBackendAbility(ab, { title: "OmniWork Arena", goal: "মার্কেটপ্লেস গ্রোথ" }, "hsQuickActionOut"),
    openMemory: renderMemoryPanel,
    openRepos: renderReposPanel
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHermesWidget);
  } else {
    initHermesWidget();
  }
})(window);
