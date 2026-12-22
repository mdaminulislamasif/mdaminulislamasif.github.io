/**
 * ============================================================================
 * OMNIWORK ARENA — JARVIS-AI FULL AUTOMATION ENGINE & MASTER POWER BOOK (v24.0)
 * Inspired by mdaminulislamasif/JARVIS-AI (Strictly Safe, Defensive & Real!)
 * Features:
 *  1. JARVIS Emotional Soul, Mood, Persistent Memory & Voice Command Bar
 *  2. Full AI Automation Script Runner (Cloudflare Edge + D1 API + Auto Scheduler)
 *  3. Standalone Downloadable Python Full-Automation Script (jarvis_omniwork_automation.py)
 *     + 1-Click Save Script to Cloudflare D1 Document Center
 *  4. 18-Category JARVIS Power Book (54+ Real 1-Click Executable Commands)
 *  5. World AI 10-Platform Launcher + Top 12 Free Google AI Tools Directory
 *  6. 23 Secret AI Image/Prompt Slash Commands Studio (/editorial .. /infographic)
 *  7. 25 Viral Content Hooks Generator (A + B + C = HOOK Formula)
 *  8. 30 AI Algorithms Interactive Playbook + 5 Master Skill Roadmaps (with progress save!)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const MEM_KEY = "omniwork_jarvis_memory_v24";
  const ROADMAP_KEY = "omniwork_jarvis_roadmap_v24";
  const SCHED_KEY = "omniwork_jarvis_scheduler_v24";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let autoLoopTimer = null;
  let activeSubView = "automation";
  let activePowerCat = "ALL";
  let activeAlgoCat = "ALL";
  let activeMood = "TURBO";
  let lastRunResult = null;

  // =========================================================================
  // 1. JARVIS 18-CATEGORY MASTER POWER BOOK (54 Real 1-Click Commands)
  // =========================================================================
  const POWER_BOOK_COMMANDS = [
    // 1. Core Systems
    { cat: "Core Systems", icon: "⚡", title: "Full Cloud Health Audit", desc: "D1 টেবিল + লেজার + DNS + OTP লাইভ অডিট", cmd: () => runPipeline("FULL_AUDIT") },
    { cat: "Core Systems", icon: "🔧", title: "Self-Repair & Cleanup", desc: "মেয়াদোত্তীর্ণ OTP ক্লিন ও D1 সেলফ-চেক", cmd: () => runPipeline("SELF_REPAIR") },
    { cat: "Core Systems", icon: "👑", title: "Owner Full Control", desc: "মালিকের সম্পূর্ণ অ্যাডমিন ও রেভিনিউ কন্ট্রোল", cmd: () => goTab("owner-control") },
    // 2. Network & DNS
    { cat: "Network & DNS", icon: "🌐", title: "1.1.1.1 Live DNS Lookup", desc: "যেকোনো ডোমেইনের A/AAAA/MX/TXT/NS রেকর্ড", cmd: () => goTab("dns") },
    { cat: "Network & DNS", icon: "🦈", title: "Wireshark Filter Lab", desc: "প্যাকেট ডিসপ্লে ফিল্টার ও লাইভ ফ্রেম ইন্সপেক্টর", cmd: () => goTab("sql-studio") },
    { cat: "Network & DNS", icon: "📡", title: "Edge API Latency Ping", desc: "Cloudflare Workers এন্ডপয়েন্ট রিয়েল-টাইম পিং", cmd: () => pingEdgeHealth() },
    // 3. Autonomous Learning
    { cat: "Autonomous Learning", icon: "🎓", title: "Skill Tree Academy", desc: "ফাইভার, আপওয়ার্ক ও ফুল-স্ট্যাক লার্নিং পাথ", cmd: () => goTab("academy") },
    { cat: "Autonomous Learning", icon: "🧠", title: "30 AI Algorithms Guide", desc: "ML/DL/RL/Transformer ৩০টি অ্যালগরিদম রেফারেন্স", cmd: () => setSubView("algorithms") },
    { cat: "Autonomous Learning", icon: "🗺️", title: "5 Master Tech Roadmaps", desc: "Web Design, Dev, Marketplace, Cyber & YouTube", cmd: () => setSubView("roadmaps") },
    // 4. Multi-Intelligence AI
    { cat: "Multi-Intelligence AI", icon: "🪽", title: "Hermes Multi-Agent AI", desc: "৬ স্পেশালিস্ট AI এজেন্ট ও Gemini/Groq রাউটার", cmd: () => goTab("hermes") },
    { cat: "Multi-Intelligence AI", icon: "🌍", title: "World AI 10-Platform Hub", desc: "Gemini, ChatGPT, Claude, Perplexity ১-ক্লিক লঞ্চ", cmd: () => setSubView("world-ai") },
    { cat: "Multi-Intelligence AI", icon: "✨", title: "Top 12 Free Google AI", desc: "Gemini Live, Veo 3, NotebookLM, AI Studio, Gems", cmd: () => setSubView("world-ai") },
    // 5. Content & Prompt Studio
    { cat: "Content & Prompts", icon: "🎨", title: "23 Secret Slash Commands", desc: "/editorial, /luxury, /ugc, /infographic বিল্ডার", cmd: () => setSubView("commands") },
    { cat: "Content & Prompts", icon: "🔥", title: "25 Viral Content Hooks", desc: "A+B+C=HOOK ফর্মুলায় ভাইরাল পোস্ট জেনারেটর", cmd: () => setSubView("hooks") },
    { cat: "Content & Prompts", icon: "📈", title: "AI Growth & Gig Pack", desc: "অটো ফাইভার গিগ + ৩ ভাইরাল হুক তৈরি করুন", cmd: () => runPipeline("GROWTH_PACK") },
    // 6. Multilingual Translator
    { cat: "Multilingual", icon: "🇧🇩", title: "Switch to বাংলা (BN)", desc: "পুরো সাইট বাংলা ভাষায় রূপান্তর", cmd: () => switchSiteLang("bn") },
    { cat: "Multilingual", icon: "🇺🇸", title: "Switch to English (EN)", desc: "Switch full platform UI to English", cmd: () => switchSiteLang("en") },
    { cat: "Multilingual", icon: "🇸🇦", title: "Switch to العربية (RTL)", desc: "স্বয়ংক্রিয় RTL আরবি ও ফন্ট পরিবর্তন", cmd: () => switchSiteLang("ar") },
    // 7. Full Automation
    { cat: "Full Automation", icon: "📧", title: "Auto Owner Email Brief", desc: "লাইভ D1 অডিট রিপোর্ট সরাসরি Gmail-এ পাঠান", cmd: () => runPipeline("DAILY_BRIEF_EMAIL") },
    { cat: "Full Automation", icon: "🐍", title: "Download Python Auto Script", desc: "জারভিস ফুল অটোমেশন Python স্ক্রিপ্ট ডাউনলোড", cmd: () => downloadPythonScript() },
    { cat: "Full Automation", icon: "⏱️", title: "Toggle Auto-Loop Monitor", desc: "প্রতি ৬০ সেকেন্ডে অটো হেলথ মনিটর চালু/বন্ধ", cmd: () => toggleAutoScheduler() },
    // 8. Marketplace & Finance
    { cat: "Marketplace Ops", icon: "🛍️", title: "Explore Live Gigs", desc: "সব লাইভ মার্কেটপ্লেস গিগ ও সার্ভিস", cmd: () => goTab("explore") },
    { cat: "Marketplace Ops", icon: "⚔️", title: "Open Jobs & Bids", desc: "ক্লায়েন্ট জব বোর্ড ও প্রপোজাল সাবমিশন", cmd: () => goTab("jobs") },
    { cat: "Marketplace Ops", icon: "💳", title: "Universal Card & bKash", desc: "Visa/MasterCard/Debit/Credit ও bKash চেকআউট", cmd: () => openCardPaySafe() },
    // 9. Cloud Documents & Uplink
    { cat: "Cloud Documents", icon: "📂", title: "D1 Document Vault", desc: "ক্লাউড ডকুমেন্ট আপলোড, প্রিভিউ ও ডাউনলোড", cmd: () => goTab("documents") },
    { cat: "Cloud Documents", icon: "☁️", title: "Save Script to D1 Cloud", desc: "জারভিস স্ক্রিপ্ট সরাসরি D1 ডাটাবেজে সেভ করুন", cmd: () => saveScriptToD1() },
    { cat: "Cloud Documents", icon: "💾", title: "Export Automation Report", desc: "সর্বশেষ রান রিপোর্ট Markdown হিসেবে ডাউনলোড", cmd: () => exportLastReport() },
    // 10. Messaging & Networking
    { cat: "Messaging & CRM", icon: "💬", title: "Buyer ↔ Seller Chat", desc: "রিয়েল-টাইম ডাইরেক্ট মেসেজিং ইনবক্স", cmd: () => goTab("messages") },
    { cat: "Messaging & CRM", icon: "🎛️", title: "Unified Hub (Sync)", desc: "বিকাশ + সেটিংস + অ্যাকাউন্ট বাইন্ডিং একত্রে", cmd: () => goTab("unified-hub") },
    { cat: "Messaging & CRM", icon: "🏢", title: "Agency & Teams Hub", desc: "এজেন্সি প্রোফাইল ও ফ্রিল্যান্সার টিম", cmd: () => goTab("portfolio") },
    // 11. Defensive Security
    { cat: "Defensive Security", icon: "🛡️", title: "Forensics & Hardening Lab", desc: "SHA-256, YARA ভ্যালিডেটর, SOC লগ, Lynis চেকলিস্ট", cmd: () => goTab("sql-studio") },
    { cat: "Defensive Security", icon: "🔒", title: "Escrow & Ledger Proof", desc: "ডাবল-এন্ট্রি DEBIT === CREDIT যাচাই", cmd: () => goTab("escrow") },
    { cat: "Defensive Security", icon: "🤖", title: "Anti-Bot AI Shield", desc: "৬-স্তরের বট সুরক্ষা ও অ্যাডমিন মনিটর", cmd: () => goTab("server") },
    // 12. Database & SQL
    { cat: "SQL & Database", icon: "🗄️", title: "SQL / MySQL 8.0 Studio", desc: "লাইভ SQL কোয়েরি, ER ম্যাপ ও .sql ডাম্প", cmd: () => goTab("sql-studio") },
    { cat: "SQL & Database", icon: "📊", title: "Live D1 Telemetry Refresh", desc: "সরাসরি Cloudflare D1 কাউন্ট রিফ্রেশ করুন", cmd: () => loadLiveStats() },
    { cat: "SQL & Database", icon: "📜", title: "Live Activity Timeline", desc: "স্লাইডিং রিয়েল-টাইম অ্যাক্টিভিটি ড্রয়ার (Alt+A)", cmd: () => openSlidingActivity() },
    // 13. Voice & Accessibility
    { cat: "Voice & TTS", icon: "🎙️", title: "Start Voice Command", desc: "মুখের কথায় JARVIS কমান্ড দিন (বাংলা/English)", cmd: () => startVoiceCommand() },
    { cat: "Voice & TTS", icon: "🔊", title: "Speak Status Briefing", desc: "JARVIS ভয়েসে সাইটের লাইভ স্ট্যাটাস শুনুন", cmd: () => speakStatusBrief() },
    { cat: "Voice & TTS", icon: "🎭", title: "Switch JARVIS Mood", desc: "Happy / Focused / Turbo মোড পরিবর্তন করুন", cmd: () => cycleMood() },
    // 14. All Hubs & DevOps
    { cat: "DevOps & Hubs", icon: "🧩", title: "28 Master Hubs Center", desc: "API টেস্টার, ইনভয়েস, GitHub DevOps সব হাব", cmd: () => goTab("all-hubs") },
    { cat: "DevOps & Hubs", icon: "👤", title: "Pro Profile & Content Studio", desc: "প্রোফাইল পিকচার, সেটিংস ও সব কনটেন্ট এডিটর", cmd: () => goTab("user-profile") },
    { cat: "DevOps & Hubs", icon: "🌐", title: "Built-in Web Browser", desc: "অ্যান্টি-ট্র্যাকার ও সেফ রিডার ওয়েব ব্রাউজার", cmd: () => goTab("browser") },
    // 15. Creator & YouTube Automation
    { cat: "Creator Automation", icon: "🎬", title: "Faceless YouTube Blueprint", desc: "৬ ধাপে ফেসলেস ইউটিউব চ্যানেল অটোমেশন", cmd: () => { setSubView("roadmaps"); } },
    { cat: "Creator Automation", icon: "📚", title: "Fiverr A-to-Z Catalog", desc: "ফাইভারের ১০টি সেরা সার্ভিস ক্যাটাগরি", cmd: () => goTab("fiverr-catalog") },
    { cat: "Creator Automation", icon: "💰", title: "Owner Profit Streams", desc: "মালিকের সব আয়, ফি ও প্রফিট ট্র্যাকার", cmd: () => goTab("revenue") },
    // 16. Clipboard & Productivity
    { cat: "Productivity", icon: "📋", title: "Copy Live Site URLs", desc: "asifgk.pages.dev + GitHub Pages লিংক কপি", cmd: () => copyText("Primary: https://asifgk.pages.dev\nMirror: https://mdaminulislamasif.github.io\nAPI: https://omniwork-arena-api.omniwork-arena-api.workers.dev/api/v1/health", "সব লাইভ URL কপি হয়েছে!") },
    { cat: "Productivity", icon: "📝", title: "Quick Memory Note", desc: "JARVIS মেমোরি ভল্টে নতুন নোট সেভ করুন", cmd: () => focusMemoryInput() },
    { cat: "Productivity", icon: "🎨", title: "Theme Ultra-Pro 2026", desc: "ক্লিন আল্ট্রা-প্রো ২০২৬ থিম চালু করুন", cmd: () => applyThemeSafe("ultra-pro-2026") }
  ];

  // =========================================================================
  // 2. WORLD AI 10-PLATFORM LAUNCHER + TOP 12 FREE GOOGLE AI TOOLS
  // =========================================================================
  const WORLD_AI_PLATFORMS = [
    { name: "Google Gemini", tag: "Best All-Round", url: "https://gemini.google.com", icon: "✨", desc: "Multimodal coding, research & real-time reasoning" },
    { name: "ChatGPT (OpenAI)", tag: "Conversational", url: "https://chat.openai.com", icon: "🤖", desc: "General assistant, writing, image & code workflows" },
    { name: "Claude (Anthropic)", tag: "Deep Writing/Code", url: "https://claude.ai", icon: "🧠", desc: "Long-context architecture, refactoring & analysis" },
    { name: "Perplexity AI", tag: "Live Web Search", url: "https://www.perplexity.ai", icon: "🔎", desc: "Cited real-time answers & deep web research" },
    { name: "Microsoft Copilot", tag: "Office & Web", url: "https://copilot.microsoft.com", icon: "🪟", desc: "Microsoft 365 & web-grounded productivity AI" },
    { name: "Meta AI", tag: "Fast Llama", url: "https://www.meta.ai", icon: "🦙", desc: "Fast open-weights Llama assistant & ideation" },
    { name: "HuggingChat", tag: "Open Source", url: "https://huggingface.co/chat", icon: "🤗", desc: "Free open-source models (Qwen, Llama, Mistral)" },
    { name: "You.com", tag: "Research Agent", url: "https://you.com", icon: "🌐", desc: "Multi-model search and developer agent" },
    { name: "Phind", tag: "Developer Search", url: "https://www.phind.com", icon: "💻", desc: "Instant technical answers for engineers" },
    { name: "Poe", tag: "Multi-Bot Hub", url: "https://poe.com", icon: "⚡", desc: "Access dozens of frontier & custom bots in one place" }
  ];

  const GOOGLE_12_FREE_TOOLS = [
    { num: "01", name: "Gemini Live (Stream)", desc: "Host live voice/video AI sessions with screen sharing", url: "https://gemini.google.com" },
    { num: "02", name: "Veo 3 (Video Gen)", desc: "Generate video clips & animations from text prompts", url: "https://labs.google" },
    { num: "03", name: "NotebookLM", desc: "Summarize PDFs/docs into mind maps, podcasts & quizzes", url: "https://notebooklm.google.com" },
    { num: "04", name: "Google AI Studio", desc: "Test Gemini models, free API keys & prompt tuning", url: "https://aistudio.google.com" },
    { num: "05", name: "Firebase Studio", desc: "AI-powered full-stack web & app IDE in the cloud", url: "https://firebase.studio" },
    { num: "06", name: "Gemini Ask on YouTube", desc: "Interactive video Q&A, timestamps & key insights", url: "https://www.youtube.com" },
    { num: "07", name: "Nano Banana (Image Edit)", desc: "Edit and refine AI visuals into creative variations", url: "https://aistudio.google.com" },
    { num: "08", name: "Google Cloud Vision API", desc: "Object/face detection, OCR & safe content moderation", url: "https://cloud.google.com/vision" },
    { num: "09", name: "Gemini in Google Sheets", desc: "Generate formulas, tables & insights in spreadsheets", url: "https://sheets.google.com" },
    { num: "10", name: "Imagen / Media Gen", desc: "Create high-resolution visuals from short prompts", url: "https://labs.google/fx/tools/image-fx" },
    { num: "11", name: "Google App Builder", desc: "Rapidly build apps from prompts & templates", url: "https://aistudio.google.com" },
    { num: "12", name: "Gems in Gemini", desc: "Build custom reusable AI assistants with files & rules", url: "https://gemini.google.com" }
  ];

  // =========================================================================
  // 3. 23 SECRET AI SLASH COMMANDS (Prompt Enhancer)
  // =========================================================================
  const SECRET_SLASH_COMMANDS = [
    { cmd: "/editorial", desc: "Makes the image look like a high-fashion magazine cover", expand: "magazine editorial photography, crisp studio lighting, Vogue aesthetic, 85mm lens, ultra sharp" },
    { cmd: "/luxury", desc: "Makes the image look refined, opulent and elegant", expand: "luxury premium aesthetic, warm gold and obsidian palette, silk textures, dramatic rim lighting" },
    { cmd: "/ugc", desc: "Authentic user-generated social media post look", expand: "candid user-generated content photo, handheld smartphone authenticity, natural daylight" },
    { cmd: "/selfie", desc: "Transforms into a natural front-camera selfie", expand: "authentic natural selfie perspective, soft daylight, clean background depth" },
    { cmd: "/headshot", desc: "Creates a crisp professional profile photo", expand: "executive LinkedIn studio headshot, softbox key light, shallow depth of field, neutral backdrop" },
    { cmd: "/rawphoto", desc: "Natural unedited DSLR photographic look", expand: "raw unretouched 35mm DSLR photograph, natural skin/material texture, realistic color science" },
    { cmd: "/macro", desc: "Extreme close-up detailed macro shot", expand: "100mm macro photography, extreme micro-detail texture, dreamy bokeh background" },
    { cmd: "/nightphoto", desc: "Cinematic night atmosphere photography", expand: "cinematic night street photography, neon reflections, low-light 50mm f/1.4 film grain" },
    { cmd: "/flash", desc: "Direct on-camera editorial flash aesthetic", expand: "direct on-camera flash photography, crisp high-contrast shadows, modern nightlife vibe" },
    { cmd: "/goldenhour", desc: "Warm sunset golden hour glow", expand: "golden hour warm sunset backlight, soft amber lens flare, serene cinematic tones" },
    { cmd: "/moody", desc: "Dramatic chiaroscuro moody lighting", expand: "moody dramatic lighting, deep shadows, cinematic teal-and-amber color grade" },
    { cmd: "/minimal", desc: "Clean minimalist composition with negative space", expand: "ultra-minimalist clean composition, generous negative space, soft diffused lighting" },
    { cmd: "/fashion", desc: "Stylish runway & lookbook fashion aesthetic", expand: "high-fashion lookbook photography, bold styling, crisp studio contrast" },
    { cmd: "/foodphoto", desc: "Appetizing commercial food photography", expand: "commercial gourmet food photography, fresh steam, appetizing macro lighting, rustic table" },
    { cmd: "/productpremium", desc: "Hero commercial product showcase render", expand: "commercial luxury product photography on matte podium, specular highlights, 8k studio render" },
    { cmd: "/flatlay", desc: "Top-down organized flat-lay shot", expand: "90-degree top-down flat-lay composition, neatly aligned props, even softbox lighting" },
    { cmd: "/workspace", desc: "Places object on a sleek modern creator desk", expand: "modern minimalist creator workspace desk setup, warm monitor glow, clean aesthetic" },
    { cmd: "/sketch", desc: "Hand-drawn architectural/pencil sketch", expand: "detailed graphite pencil sketch on textured sketchbook paper, fine crosshatching" },
    { cmd: "/watercolor", desc: "Artistic watercolor painting style", expand: "expressive handmade watercolor painting on cold-press paper, soft pigment bleeds" },
    { cmd: "/comic", desc: "Bold graphic novel comic book style", expand: "vibrant graphic novel comic illustration, crisp ink outlines, halftone shading" },
    { cmd: "/anime", desc: "High-budget modern anime key visual", expand: "cinematic modern anime art style, vibrant lighting, Makoto Shinkai sky detail" },
    { cmd: "/sticker", desc: "Die-cut vector sticker with white border", expand: "cute clean die-cut vinyl sticker illustration, bold white contour border, flat shadow" },
    { cmd: "/infographic", desc: "Clean structured visual infographic layout", expand: "high-clarity modern vector infographic design, clean icons, structured visual hierarchy" }
  ];

  // =========================================================================
  // 4. 25 VIRAL CONTENT HOOKS (A + B + C = HOOK)
  // =========================================================================
  const VIRAL_HOOKS = [
    { id: 1, name: "Shocking Statement", cat: "Shock", tpl: "You won't believe what happens when you automate {TOPIC}..." },
    { id: 2, name: "Bold Question", cat: "Curiosity", tpl: "Are you making this huge mistake in {TOPIC} without even knowing?" },
    { id: 3, name: "Powerful Benefit", cat: "Benefit", tpl: "Here's how I scaled {TOPIC} 3x faster in just 14 days." },
    { id: 4, name: "Curiosity Gap", cat: "Curiosity", tpl: "The secret about {TOPIC} that top agencies don't want you to know." },
    { id: 5, name: "Pain Reliever", cat: "Emotion", tpl: "If you've ever struggled with {TOPIC}, watch this till the end." },
    { id: 6, name: "Surprising Fact", cat: "Shock", tpl: "Did you know 87% of beginners fail at {TOPIC} for ONE fixable reason?" },
    { id: 7, name: "Before & After", cat: "Benefit", tpl: "From zero clients to consistent income in {TOPIC} — here's what changed." },
    { id: 8, name: "Numbered Teaser", cat: "Curiosity", tpl: "The 1 system in {TOPIC} that makes everything else effortless." },
    { id: 9, name: "Controversial Opinion", cat: "Shock", tpl: "Unpopular opinion: Everything you heard about {TOPIC} is outdated." },
    { id: 10, name: "Ultimate Guide", cat: "Benefit", tpl: "The complete 2026 blueprint to master {TOPIC} from scratch." },
    { id: 11, name: "Personal Story", cat: "Emotion", tpl: "I used to waste 10 hours/week on {TOPIC} until I built this script." },
    { id: 12, name: "The Truth About", cat: "Curiosity", tpl: "The brutal truth about {TOPIC} that nobody talks about." },
    { id: 13, name: "Mind Blowing", cat: "Shock", tpl: "This free AI workflow for {TOPIC} completely changed my business." },
    { id: 14, name: "Exclusive Insight", cat: "Curiosity", tpl: "What I learned from auditing 50+ {TOPIC} projects will surprise you." },
    { id: 15, name: "Limited Time Angle", cat: "Shock", tpl: "Do this in {TOPIC} right now before the market gets saturated." },
    { id: 16, name: "Common Mistake", cat: "Emotion", tpl: "Stop making this #1 mistake if you want real results in {TOPIC}." },
    { id: 17, name: "What Most Get Wrong", cat: "Curiosity", tpl: "Most people approach {TOPIC} backwards — and here is why." },
    { id: 18, name: "Game Changer", cat: "Benefit", tpl: "This simple 3-step {TOPIC} automation is a total game changer." },
    { id: 19, name: "Hidden Secret", cat: "Curiosity", tpl: "The hidden shortcut to achieve pro-level {TOPIC} in half the time." },
    { id: 20, name: "Results Driven", cat: "Benefit", tpl: "How I got measurable results in {TOPIC} using zero paid ads." },
    { id: 21, name: "Visual Teaser", cat: "Curiosity", tpl: "This single roadmap explains everything you need for {TOPIC}." },
    { id: 22, name: "Quick Win Hook", cat: "Benefit", tpl: "Do this 5-minute {TOPIC} upgrade for instant performance gains." },
    { id: 23, name: "Emotional Hook", cat: "Emotion", tpl: "This {TOPIC} message might be the exact turning point you needed today." },
    { id: 24, name: "Trending Topic", cat: "Shock", tpl: "Why every top creator is switching to AI-powered {TOPIC} right now." },
    { id: 25, name: "Challenge Hook", cat: "Emotion", tpl: "I challenged myself to build a full {TOPIC} system in 24 hours — wow." }
  ];

  // =========================================================================
  // 5. 30 AI ALGORITHMS PLAYBOOK
  // =========================================================================
  const AI_30_ALGORITHMS = [
    [1, "Linear Regression", "Supervised", "Predicts continuous numerical values (pricing, revenue forecast)."],
    [2, "Logistic Regression", "Supervised", "Predicts binary outcomes (spam vs ham, fraud vs safe)."],
    [3, "Decision Tree", "Supervised", "Splits data via transparent if-then decision rules."],
    [4, "Random Forest", "Supervised", "Ensemble of many decision trees for high accuracy & low variance."],
    [5, "Support Vector Machine (SVM)", "Supervised", "Finds optimal hyperplane separating high-dimensional classes."],
    [6, "k-Nearest Neighbors (K-NN)", "Supervised", "Classifies points based on closest labeled neighbors."],
    [7, "Naive Bayes", "Supervised", "Fast probabilistic classifier ideal for text & spam filtering."],
    [8, "Gradient Boosting", "Supervised", "Builds sequential weak learners correcting prior errors."],
    [9, "AdaBoost", "Supervised", "Adaptively re-weights hard-to-classify examples."],
    [10, "XGBoost", "Supervised", "Ultra-fast regularized gradient boosting champion for tabular data."],
    [11, "k-Means Clustering", "Unsupervised", "Groups unlabeled data into k distinct clusters."],
    [12, "Hierarchical Clustering", "Unsupervised", "Builds multi-level nested tree (dendrogram) of clusters."],
    [13, "DBSCAN", "Unsupervised", "Density-based clustering that discovers arbitrary shapes & noise."],
    [14, "t-SNE", "Unsupervised", "Visualizes high-dimensional embeddings in 2D/3D space."],
    [15, "Principal Component Analysis (PCA)", "Unsupervised", "Reduces dimensionality while preserving maximum variance."],
    [16, "Q-Learning", "Reinforcement", "Model-free RL learning optimal action-value policy."],
    [17, "SARSA", "Reinforcement", "On-policy State-Action-Reward-State-Action RL updates."],
    [18, "Deep Q-Network (DQN)", "Reinforcement", "Deep neural network approximating Q-values for complex games."],
    [19, "Policy Gradient", "Reinforcement", "Directly optimizes parameterized action policies."],
    [20, "Actor-Critic", "Reinforcement", "Combines value critic & policy actor for stable RL training."],
    [21, "Artificial Neural Network (ANN)", "Deep Learning", "Multi-layer perceptron for general nonlinear pattern recognition."],
    [22, "Convolutional Neural Network (CNN)", "Deep Learning", "Spatial filters excelling at image recognition & computer vision."],
    [23, "Recurrent Neural Network (RNN)", "Deep Learning", "Sequential memory network for time-series & text."],
    [24, "Long Short-Term Memory (LSTM)", "Deep Learning", "Gated RNN capturing long-range temporal dependencies."],
    [25, "Transformer", "Deep Learning", "Self-attention architecture powering Gemini, GPT & modern LLMs."],
    [26, "k-Means++", "Unsupervised", "Smart centroid initialization preventing poor k-Means convergence."],
    [27, "Autoencoders", "Deep Learning", "Compresses & reconstructs data for denoising & latent learning."],
    [28, "Isolation Forest", "Anomaly/Opt", "Fast tree-based anomaly & fraud detection for fintech/escrow."],
    [29, "Markov Decision Process (MDP)", "Reinforcement", "Mathematical framework for sequential decision making."],
    [30, "Genetic Algorithms", "Anomaly/Opt", "Evolutionary selection, crossover & mutation for optimization."]
  ];

  // =========================================================================
  // 6. 5 MASTER SKILL ROADMAPS (Interactive Progress Tracker)
  // =========================================================================
  const MASTER_ROADMAPS = [
    {
      id: "web-design",
      title: "🎨 Web Design Master Tree",
      badge: "UI/UX + Figma",
      steps: [
        "Design Fundamentals: Color Theory, Typography, Contrast, Grid Systems & Spacing",
        "Core Frontend: Semantic HTML5, CSS Flexbox/Grid, Responsive Media Queries",
        "Specializations: UI/UX Wireframing, Prototyping, Mobile-First & Brand Guidelines",
        "Tools: Figma, Tailwind CSS, Sass, Chrome DevTools & Lighthouse Accessibility",
        "Best Practices: Core Web Vitals, SEO Meta, WCAG Contrast & Security Headers"
      ]
    },
    {
      id: "web-dev",
      title: "💻 Full-Stack Web Dev Master Tree",
      badge: "Frontend + Backend + DevOps",
      steps: [
        "Frontend Stack: HTML5, CSS3, ES2025 JavaScript, TypeScript, React / Next.js / Vue",
        "State & Styling: Tailwind CSS, Zustand/Redux, GSAP Motion & Responsive Design",
        "Backend Stack: Node.js, Python (FastAPI/Django), REST APIs, Auth & WebSockets",
        "Databases: SQL (Cloudflare D1 / MySQL / PostgreSQL), MongoDB, Redis & Firebase",
        "DevOps & Ship: Git/GitHub, Docker, Cloudflare Pages/Workers, Vercel & CI/CD"
      ]
    },
    {
      id: "marketplace",
      title: "🛒 Multi-Vendor Marketplace 8-Step Blueprint",
      badge: "Commerce Engine",
      steps: [
        "1-2. Define Niche, Revenue Model (Commission/Subscription) & Core Escrow Features",
        "3-4. Choose Edge Architecture (Cloudflare D1 + Workers) & Seamless Buyer/Seller UX",
        "5. Integrate PCI-Safe Card Payments (Visa/MasterCard) + Local MFS (bKash/Nagad)",
        "6. Onboard & Verify Sellers (KYC, Documents Vault, Profiles & Clear Guidelines)",
        "7-8. Launch SEO/Social Viral Hooks, Track Live Analytics & Iterate Continuously"
      ]
    },
    {
      id: "cyber-defensive",
      title: "🛡️ Cyber Security Master Tree (10-Tier Blue Team)",
      badge: "100% Defensive",
      steps: [
        "Tier 1-2: Networking (TCP/IP, DNS, HTTPS, Firewalls) + Linux Permissions & Logs",
        "Tier 3-4: Web Security Defense (SQLi Prepared Queries, XSS Escaping, CSRF, JWT)",
        "Tier 5-6: Cloud & Zero-Trust Security (IAM, Secrets Management, TLS/HSTS, WAF)",
        "Tier 7-8: Detection & Cryptography (SIEM, Log Analysis, SHA-256, PKI, Certificates)",
        "Tier 9-10: SecOps & AI Defense (Incident Response, Audits & Self-Healing Automation)"
      ]
    },
    {
      id: "faceless-yt",
      title: "🎬 Faceless YouTube 6-Step Automation Blueprint",
      badge: "Creator Income",
      steps: [
        "Step 1: Pick High-RPM Niche (Tech Explainers, AI Tutorials, Top 10, Finance, Stories)",
        "Step 2: Script with AI + 25 Viral Hooks (A+B+C=HOOK) for High Retention",
        "Step 3: Voiceover & Visuals (AI Voice / TTS + Stock Clips from Pexels/Pixabay)",
        "Step 4-5: Edit Fast Pacing, Design High-CTR Thumbnail & Optimize SEO Title/Tags",
        "Step 6: Monetize via YouTube Ads, Affiliate Links, Sponsorships & Digital Products"
      ]
    }
  ];

  // =========================================================================
  // HELPERS
  // =========================================================================
  function getToken() {
    try {
      return localStorage.getItem("omniwork_cf_d1_jwt_v90") || "";
    } catch {
      return "";
    }
  }

  function goTab(tabName) {
    if (typeof root.switchTab === "function") {
      root.switchTab(tabName);
      logTerminal(`🧭 Switched to tab: #tab-${tabName}`, "info");
    }
  }

  function openCardPaySafe() {
    if (root.OmniCardPay && typeof root.OmniCardPay.open === "function") {
      root.OmniCardPay.open();
    } else if (typeof root.openBkashModal === "function") {
      root.openBkashModal("JARVIS Quick Payment", 499);
    }
  }

  function openSlidingActivity() {
    if (root.OmniSlidingActivity && typeof root.OmniSlidingActivity.openDrawer === "function") {
      root.OmniSlidingActivity.openDrawer();
    } else {
      goTab("activity");
    }
  }

  function applyThemeSafe(theme) {
    const sel = $("themeSelect");
    if (sel) {
      sel.value = theme;
      sel.dispatchEvent(new Event("change"));
    }
    toast(`🎨 থিম সেট হয়েছে: ${theme}`);
  }

  function switchSiteLang(lang) {
    if (root.OmniI18n && typeof root.OmniI18n.setLanguage === "function") {
      root.OmniI18n.setLanguage(lang);
      logTerminal(`🌐 Site language switched to: ${lang.toUpperCase()}`, "ok");
    } else {
      toast(`🌐 Language: ${lang}`);
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(`📋 ${successMsg || "কপি হয়েছে!"}`)).catch(() => {});
    } else {
      toast(`📋 ${successMsg || "কপি প্রস্তুত!"}`);
    }
  }

  function loadMemory() {
    try {
      const raw = JSON.parse(localStorage.getItem(MEM_KEY) || "null");
      if (Array.isArray(raw)) return raw;
    } catch {}
    return [
      { id: "m1", text: "Primary Live Site: https://asifgk.pages.dev (Cloudflare Pages + Edge D1)", ts: new Date().toLocaleTimeString() },
      { id: "m2", text: "Owner Gmail Bridge & Double-Entry Escrow Active (DEBIT === CREDIT)", ts: new Date().toLocaleTimeString() }
    ];
  }

  function saveMemory(arr) {
    try {
      localStorage.setItem(MEM_KEY, JSON.stringify(arr.slice(0, 30)));
    } catch {}
  }

  function loadRoadmapState() {
    try {
      return JSON.parse(localStorage.getItem(ROADMAP_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function saveRoadmapState(map) {
    try {
      localStorage.setItem(ROADMAP_KEY, JSON.stringify(map));
    } catch {}
  }

  function logTerminal(msg, level) {
    const box = $("jarvisTerminalOut");
    if (!box) return;
    const color = level === "ok" ? "#22c55e" : level === "warn" ? "#f59e0b" : level === "err" ? "#f87171" : "#38bdf8";
    const line = document.createElement("div");
    line.style.cssText = `color:${color};margin-bottom:4px;font-family:'JetBrains Mono',monospace;font-size:12px;line-height:1.5;`;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
  }

  // =========================================================================
  // REAL CLOUDFLARE EDGE AUTOMATION PIPELINE RUNNER
  // =========================================================================
  async function runPipeline(pipeline) {
    const p = String(pipeline || "FULL_AUDIT").toUpperCase();
    const nicheEl = $("jarvisNicheInput");
    const niche = nicheEl ? nicheEl.value.trim() || "Full-Stack Web & AI Automation" : "Full-Stack Web & AI Automation";
    const emailChk = $("jarvisEmailReportChk");
    const sendEmail = Boolean((emailChk && emailChk.checked) || p === "DAILY_BRIEF_EMAIL");

    setSubView("automation");
    logTerminal(`🚀 Launching JARVIS Edge Pipeline: ${p} (niche="${niche}", email=${sendEmail})...`, "info");

    try {
      const headers = { "Content-Type": "application/json" };
      const tok = getToken();
      if (tok) headers.Authorization = `Bearer ${tok}`;
      const res = await fetch(`${API_BASE}/api/v1/jarvis/automate`, {
        method: "POST",
        headers,
        body: JSON.stringify({ pipeline: p, niche, sendEmail })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        logTerminal(`❌ Edge error: ${data.error || res.status}`, "err");
        toast(`❌ ${data.error || "অটোমেশন রান ব্যর্থ হয়েছে"}`);
        return null;
      }
      lastRunResult = data;
      (data.steps || []).forEach((st) => {
        logTerminal(`  [Step ${st.step}] ${st.name}: ${st.status} — ${st.detail}`, st.status === "OK" ? "ok" : "warn");
      });
      logTerminal(`✅ Completed ${p} in ${data.elapsedMs}ms • Health Score: ${data.healthScore}/100`, "ok");

      if (data.telemetry) {
        updateStatCards(data.telemetry, data.healthScore);
      }
      if (data.growthPack) {
        logTerminal(`🛍️ Suggested Gig: ${data.growthPack.gigTitle}`, "info");
        (data.growthPack.viralHooks || []).forEach((h, i) => logTerminal(`   🔥 Hook ${i + 1}: ${h}`, "info"));
      }
      toast(`🤖 JARVIS ${p} সম্পন্ন (${data.elapsedMs}ms, স্কোর ${data.healthScore}/100)!`);
      return data;
    } catch (err) {
      logTerminal(`❌ Network error: ${err?.message || err}`, "err");
      toast("⚠️ ইন্টারনেট বা এজ API সংযোগ যাচাই করুন।");
      return null;
    }
  }

  async function pingEdgeHealth() {
    setSubView("automation");
    const t0 = performance.now();
    logTerminal("📡 Pinging Cloudflare Workers Edge /api/v1/health...", "info");
    try {
      const r = await fetch(`${API_BASE}/api/v1/health`);
      const d = await r.json();
      const ms = Math.round(performance.now() - t0);
      logTerminal(`✅ Edge ONLINE in ${ms}ms • DB: ${d.database || "D1"} • Status: ${d.status || "OK"}`, "ok");
      toast(`📡 Edge Online (${ms}ms)`);
    } catch (e) {
      logTerminal(`❌ Ping failed: ${e?.message || e}`, "err");
    }
  }

  async function loadLiveStats() {
    try {
      const r = await fetch(`${API_BASE}/api/v1/health`);
      const d = await r.json();
      const badge = $("jarvisEdgeStatusPill");
      if (badge) badge.textContent = r.ok ? `🟢 Edge Live (${d.version || "v24.0"})` : "🟡 Standby";
    } catch {}
  }

  function updateStatCards(t, score) {
    if ($("jvStatUsers")) $("jvStatUsers").textContent = String(t.users ?? 0);
    if ($("jvStatGigs")) $("jvStatGigs").textContent = String(t.gigs ?? 0);
    if ($("jvStatDocs")) $("jvStatDocs").textContent = String(t.documents ?? 0);
    if ($("jvStatHealth")) $("jvStatHealth").textContent = `${score ?? 100}%`;
  }

  // =========================================================================
  // STANDALONE PYTHON FULL-AUTOMATION SCRIPT GENERATOR
  // =========================================================================
  function buildPythonAutomationScript() {
    const niche = ($("jarvisNicheInput")?.value || "Full-Stack Web & AI Automation").replace(/"/g, "'");
    return `#!/usr/bin/env python3
"""
===============================================================================
JARVIS-AI FULL AUTOMATION SCRIPT — OMNIWORK ARENA (v24.0)
Author: mdaminulislamasif (Auto-generated by OmniWork JARVIS Power Book)
Zero External Dependencies — Uses Python 3 Standard Library Only (urllib/json)
Endpoints:
  - Primary Site: https://asifgk.pages.dev
  - Mirror Site : https://mdaminulislamasif.github.io
  - Edge API    : https://omniwork-arena-api.omniwork-arena-api.workers.dev
Usage:
  python jarvis_omniwork_automation.py --pipeline FULL_AUDIT
  python jarvis_omniwork_automation.py --pipeline DAILY_BRIEF_EMAIL --email
  python jarvis_omniwork_automation.py --watch 300
===============================================================================
"""
import argparse
import datetime
import json
import sys
import time
import urllib.request
import urllib.error

API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev"
DEFAULT_NICHE = "${niche}"


def call_json(method: str, path: str, payload: dict | None = None, token: str = "") -> dict:
    url = f"{API_BASE}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json", "User-Agent": "JARVIS-OmniWork-Auto/24.0"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        return {"ok": False, "status": e.code, "error": body}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def run_jarvis_pipeline(pipeline: str = "FULL_AUDIT", niche: str = DEFAULT_NICHE, send_email: bool = False) -> dict:
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"\\n[{ts}] 🤖 JARVIS-AI Launching Edge Pipeline: {pipeline}")
    res = call_json("POST", "/api/v1/jarvis/automate", {
        "pipeline": pipeline,
        "niche": niche,
        "sendEmail": send_email
    })
    if not res.get("ok"):
        print(f"  ❌ Failed: {res.get('error')}")
        return res

    for step in res.get("steps", []):
        icon = "✅" if step.get("status") == "OK" else "⚠️"
        print(f"  {icon} Step {step.get('step')}: {step.get('name')} -> {step.get('detail')}")

    t = res.get("telemetry", {})
    print(f"  📊 Telemetry: Users={t.get('users')} | Gigs={t.get('gigs')} | Jobs={t.get('jobs')} | Docs={t.get('documents')}")
    print(f"  🛡️ Health Score: {res.get('healthScore')}/100 | Elapsed: {res.get('elapsedMs')}ms")
    return res


def main():
    parser = argparse.ArgumentParser(description="JARVIS-AI Full Automation Script for OmniWork Arena")
    parser.add_argument("--pipeline", default="FULL_AUDIT", choices=["FULL_AUDIT", "GROWTH_PACK", "DAILY_BRIEF_EMAIL", "SELF_REPAIR"])
    parser.add_argument("--niche", default=DEFAULT_NICHE)
    parser.add_argument("--email", action="store_true", help="Send HTML report to Owner Gmail")
    parser.add_argument("--watch", type=int, default=0, help="Run continuously every N seconds (e.g. 300)")
    args = parser.parse_args()

    if args.watch > 0:
        print(f"⏱️ JARVIS Auto-Loop Enabled (every {args.watch}s). Press Ctrl+C to stop.")
        while True:
            run_jarvis_pipeline(args.pipeline, args.niche, args.email)
            time.sleep(max(30, args.watch))
    else:
        run_jarvis_pipeline(args.pipeline, args.niche, args.email)


if __name__ == "__main__":
    main()
`;
  }

  function downloadPythonScript() {
    const code = buildPythonAutomationScript();
    const blob = new Blob([code], { type: "text/x-python;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "jarvis_omniwork_automation.py";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 300);
    logTerminal("🐍 Downloaded standalone Python script: jarvis_omniwork_automation.py", "ok");
    toast("🐍 jarvis_omniwork_automation.py ডাউনলোড হয়েছে!");
  }

  async function saveScriptToD1() {
    const code = buildPythonAutomationScript();
    logTerminal("☁️ Uploading JARVIS automation script to Cloudflare D1 Document Vault...", "info");
    try {
      const headers = { "Content-Type": "application/json" };
      const tok = getToken();
      if (tok) headers.Authorization = `Bearer ${tok}`;
      const r = await fetch(`${API_BASE}/api/v1/documents/upload`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: `JARVIS-AI Full Automation Script (${new Date().toISOString().slice(0, 10)})`,
          category: "TECHNICAL_SPEC",
          filename: "jarvis_omniwork_automation.py",
          mimeType: "text/x-python",
          content: code
        })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        logTerminal(`✅ Saved permanently to D1 Document Vault (ID: ${d.id || "saved"})!`, "ok");
        toast("☁️ JARVIS স্ক্রিপ্ট Cloudflare D1 ডকুমেন্ট ভল্টে সেভ হয়েছে!");
      } else {
        logTerminal(`⚠️ Upload note: ${d.error || "Login as Owner/User first to upload to D1"}`, "warn");
        toast(d.error || "ডকুমেন্ট সেভ করতে আগে লগইন করুন।");
      }
    } catch (e) {
      logTerminal(`❌ Upload failed: ${e?.message || e}`, "err");
    }
  }

  function exportLastReport() {
    const data = lastRunResult || { note: "Run a pipeline first for live metrics.", ts: new Date().toISOString() };
    const md = `# JARVIS-AI Automation Report\nGenerated: ${new Date().toISOString()}\n\n\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\`\n`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `jarvis-report-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    toast("📥 অটোমেশন রিপোর্ট (.md) ডাউনলোড হয়েছে!");
  }

  function toggleAutoScheduler() {
    const btn = $("jarvisAutoLoopBtn");
    if (autoLoopTimer) {
      clearInterval(autoLoopTimer);
      autoLoopTimer = null;
      if (btn) btn.textContent = "⏱️ অটো-লুপ চালু করুন (৬০s)";
      logTerminal("⏹️ JARVIS Auto-Scheduler stopped.", "warn");
      toast("⏹️ অটো-লুপ বন্ধ করা হয়েছে।");
      try { localStorage.setItem(SCHED_KEY, "0"); } catch {}
    } else {
      runPipeline("FULL_AUDIT");
      autoLoopTimer = setInterval(() => runPipeline("FULL_AUDIT"), 60000);
      if (btn) btn.textContent = "🟢 অটো-লুপ চলছে (বন্ধ করুন)";
      logTerminal("⏱️ JARVIS Auto-Scheduler started (every 60s).", "ok");
      toast("🟢 প্রতি ৬০ সেকেন্ডে অটো হেলথ মনিটর চালু হয়েছে!");
      try { localStorage.setItem(SCHED_KEY, "1"); } catch {}
    }
  }

  // =========================================================================
  // VOICE, TTS & EMOTIONAL SOUL ENGINE (brain.py inspired)
  // =========================================================================
  function cycleMood() {
    const moods = ["TURBO", "FOCUSED", "HAPPY"];
    activeMood = moods[(moods.indexOf(activeMood) + 1) % moods.length];
    const badge = $("jarvisMoodBadge");
    const map = { TURBO: "⚡ মোড: TURBO অটোমেশন", FOCUSED: "🎯 মোড: FOCUSED আর্কিটেক্ট", HAPPY: "😊 মোড: HAPPY ক্রিয়েটর" };
    if (badge) badge.textContent = map[activeMood];
    toast(map[activeMood]);
  }

  function speakStatusBrief() {
    if (!("speechSynthesis" in root)) {
      toast("🔇 আপনার ব্রাউজারে TTS সাপোর্ট নেই।");
      return;
    }
    const u = $("jvStatUsers")?.textContent || "active";
    const g = $("jvStatGigs")?.textContent || "live";
    const msg = `Hello Boss! OmniWork JARVIS AI is online in ${activeMood} mode. Cloud Edge and D1 SQL are healthy with ${u} users and ${g} active gigs. All systems are ready.`;
    const utt = new SpeechSynthesisUtterance(msg);
    utt.lang = "en-US";
    utt.rate = 1.02;
    root.speechSynthesis.cancel();
    root.speechSynthesis.speak(utt);
    logTerminal("🔊 Speaking live JARVIS voice briefing...", "info");
  }

  function startVoiceCommand() {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) {
      toast("🎙️ Chrome/Edge-এ ভয়েস কমান্ড সাপোর্ট করে — নিচে কমান্ড টাইপ করুন।");
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onstart = () => {
      logTerminal("🎙️ Listening... Say: 'audit', 'growth', 'email', 'dns', 'python', 'hooks'...", "info");
      toast("🎙️ বলুন: audit / growth / email / dns / python...");
    };
    rec.onresult = (ev) => {
      const transcript = String(ev.results?.[0]?.[0]?.transcript || "").trim();
      logTerminal(`🗣️ Voice heard: "${transcript}"`, "ok");
      executeNaturalCommand(transcript);
    };
    rec.onerror = () => toast("⚠️ মাইক্রোফোন পারমিশন চেক করুন।");
    rec.start();
  }

  function executeNaturalCommand(raw) {
    const q = String(raw || "").trim().toLowerCase();
    if (!q) return;
    logTerminal(`> ${raw}`, "info");
    if (/audit|health|check|অডিট/.test(q)) return runPipeline("FULL_AUDIT");
    if (/repair|clean|fix|রিপেয়ার/.test(q)) return runPipeline("SELF_REPAIR");
    if (/email|mail|brief|মেইল/.test(q)) return runPipeline("DAILY_BRIEF_EMAIL");
    if (/growth|gig|market|গিগ/.test(q)) return runPipeline("GROWTH_PACK");
    if (/python|script|download|পাইথন/.test(q)) return downloadPythonScript();
    if (/dns|domain|ডিএনএস/.test(q)) return goTab("dns");
    if (/hook|viral|হুক/.test(q)) return setSubView("hooks");
    if (/command|slash|prompt|কমান্ড/.test(q)) return setSubView("commands");
    if (/algo|ml|অ্যালগরিদম/.test(q)) return setSubView("algorithms");
    if (/roadmap|tree|স্কিল/.test(q)) return setSubView("roadmaps");
    if (/world|google|gemini|chatgpt/.test(q)) return setSubView("world-ai");
    if (/speak|voice|বল/.test(q)) return speakStatusBrief();
    // Fallback: route to Hermes AI Studio
    logTerminal("🪽 Routing custom query to Hermes AI Studio...", "info");
    goTab("hermes");
    const inp = $("hermesPromptInput");
    if (inp) inp.value = raw;
  }

  function focusMemoryInput() {
    setSubView("automation");
    const inp = $("jarvisMemoryInput");
    if (inp) inp.focus();
  }

  // =========================================================================
  // UI SUB-VIEW RENDERER
  // =========================================================================
  function setSubView(view) {
    activeSubView = view;
    document.querySelectorAll("[data-jv-view]").forEach((b) => {
      b.classList.toggle("btn-brand", b.getAttribute("data-jv-view") === view);
      b.classList.toggle("btn-outline", b.getAttribute("data-jv-view") !== view);
    });
    renderSubViewBody();
  }

  function renderPowerBookList() {
    const grid = $("jarvisPowerBookGrid");
    if (!grid) return;
    const q = String($("jarvisPbSearch")?.value || "").trim().toLowerCase();
    const list = POWER_BOOK_COMMANDS.filter((c) => {
      const okCat = activePowerCat === "ALL" || c.cat === activePowerCat;
      const okQ = !q || c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q);
      return okCat && okQ;
    });
    if (!list.length) {
      grid.innerHTML = `<div class="muted small">কোনো কমান্ড পাওয়া যায়নি।</div>`;
      return;
    }
    grid.innerHTML = list
      .map((c, idx) => {
        const realIdx = POWER_BOOK_COMMANDS.indexOf(c);
        return `
        <div class="panel" style="padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
              <span style="font-size:18px;">${c.icon}</span>
              <span class="pill pill-outline" style="font-size:10px;">${esc(c.cat)}</span>
            </div>
            <strong style="font-size:13.5px;display:block;">${esc(c.title)}</strong>
            <p class="small muted" style="margin:4px 0 0;line-height:1.45;">${esc(c.desc)}</p>
          </div>
          <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.execCommand(${realIdx})" style="width:100%;">▶ রান করুন</button>
        </div>`;
      })
      .join("");
  }

  function renderMemoryList() {
    const box = $("jarvisMemoryList");
    if (!box) return;
    const items = loadMemory();
    box.innerHTML = items
      .map(
        (m, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);">
        <div class="small"><strong>#${i + 1}</strong> ${esc(m.text)} <span class="muted" style="font-size:11px;">(${esc(m.ts)})</span></div>
        <button class="btn btn-ghost btn-sm" type="button" onclick="OmniJarvisPowerBook.deleteMemory(${i})">✕</button>
      </div>`
      )
      .join("");
  }

  function renderSubViewBody() {
    const body = $("jarvisSubViewContainer");
    if (!body) return;

    if (activeSubView === "automation") {
      body.innerHTML = `
        <div class="two-col" style="margin-bottom:14px;">
          <div class="panel" style="border-color:var(--brand);">
            <h3 class="panel-title">🤖 ১-ক্লিক ফুল AI অটোমেশন পাইপলাইন (Cloudflare Edge + D1)</h3>
            <p class="panel-sub">বাস্তব Cloudflare Workers ও D1 SQL-এ সরাসরি চলে — প্রতিটি ধাপ লাইভ টার্মিনালে দেখুন:</p>
            <label class="field" style="margin-bottom:10px;">আপনার মার্কেট নিশ / প্রজেক্টের বিষয়
              <input id="jarvisNicheInput" type="text" value="Full-Stack Web & AI Automation" placeholder="যেমন: Web Design, Shopify, Python Bot, Video Editing..." />
            </label>
            <label class="toggle-chip" style="margin-bottom:10px;display:inline-flex;">
              <input id="jarvisEmailReportChk" type="checkbox" /> 📧 অটোমেশন শেষে Owner Gmail-এ রিপোর্ট পাঠাও
            </label>
            <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.runPipeline('FULL_AUDIT')">⚡ ১. ফুল সিস্টেম অডিট</button>
              <button class="btn btn-primary btn-sm" type="button" onclick="OmniJarvisPowerBook.runPipeline('GROWTH_PACK')">📈 ২. AI গ্রোথ ও গিগ প্যাক</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.runPipeline('DAILY_BRIEF_EMAIL')">📧 ৩. অটো Gmail ব্রিফিং</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.runPipeline('SELF_REPAIR')">🔧 ৪. সেলফ-রিপেয়ার ও ক্লিনআপ</button>
            </div>
            <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button id="jarvisAutoLoopBtn" class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.toggleAutoScheduler()">${autoLoopTimer ? "🟢 অটো-লুপ চলছে (বন্ধ করুন)" : "⏱️ অটো-লুপ চালু করুন (৬০s)"}</button>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.downloadPythonScript()">🐍 Python ফুল অটোমেশন স্ক্রিপ্ট (.py)</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.saveScriptToD1()">☁️ D1 ভল্টে সেভ</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.exportLastReport()">📥 রিপোর্ট (.md)</button>
            </div>
          </div>

          <div class="panel">
            <div class="row-actions" style="justify-content:space-between;margin-bottom:6px;">
              <h3 class="panel-title" style="margin:0;">💻 JARVIS লাইভ অটোমেশন কনসোল ও ভয়েস কমান্ড</h3>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.startVoiceCommand()">🎙️ ভয়েস</button>
            </div>
            <div id="jarvisTerminalOut" style="background:#070b14;border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:12px;height:185px;overflow-y:auto;margin-bottom:8px;">
              <div style="color:#22c55e;font-family:'JetBrains Mono',monospace;font-size:12px;">[JARVIS v24.0] System initialized. Cloudflare Edge & D1 SQL ready. Type or click any pipeline!</div>
            </div>
            <div class="row-actions" style="gap:6px;">
              <input id="jarvisCmdInput" type="text" placeholder="কমান্ড লিখুন: audit, growth, email, dns, python, hooks, roadmap..." style="flex:1;" onkeydown="if(event.key==='Enter')OmniJarvisPowerBook.submitCmd()" />
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.submitCmd()">▶ চালাও</button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="row-actions" style="justify-content:space-between;margin-bottom:8px;">
            <div>
              <h3 class="panel-title" style="margin:0;">🧠 JARVIS Soul & Persistent Memory Vault (brain.py স্টাইল)</h3>
              <p class="panel-sub" style="margin:2px 0 0;">আপনার জরুরি নোট, অটোমেশন টার্গেট ও প্রজেক্টের তথ্য মনে রাখুন:</p>
            </div>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.speakStatusBrief()">🔊 ভয়েস ব্রিফিং শুনুন</button>
          </div>
          <div class="row-actions" style="gap:6px;margin-bottom:10px;">
            <input id="jarvisMemoryInput" type="text" placeholder="নতুন মেমোরি বা টার্গেট লিখুন..." style="flex:1;" onkeydown="if(event.key==='Enter')OmniJarvisPowerBook.addMemory()" />
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.addMemory()">💾 মেমোরি সেভ</button>
          </div>
          <div id="jarvisMemoryList" class="stack-list"></div>
        </div>
      `;
      renderMemoryList();
      return;
    }

    if (activeSubView === "powerbook") {
      const cats = ["ALL", ...Array.from(new Set(POWER_BOOK_COMMANDS.map((c) => c.cat)))];
      body.innerHTML = `
        <div class="panel">
          <div class="row-actions" style="justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <div>
              <h3 class="panel-title" style="margin:0;">📖 JARVIS-AI মাস্টার পাওয়ার বুক (${POWER_BOOK_COMMANDS.length} রিয়েল ১-ক্লিক কমান্ড)</h3>
              <p class="panel-sub" style="margin:2px 0 0;">প্রতিটি বাটন সরাসরি সাইট বা Cloudflare Edge-এ বাস্তব অ্যাকশন এক্সিকিউট করে (১০০% নিরাপদ ও ডিফেন্সিভ):</p>
            </div>
            <input id="jarvisPbSearch" type="text" placeholder="🔍 পাওয়ার বুক সার্চ করুন..." style="min-width:240px;" oninput="OmniJarvisPowerBook.renderPowerBookList()" />
          </div>
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            ${cats
              .map(
                (c) =>
                  `<button class="filter-chip ${activePowerCat === c ? "active" : ""}" type="button" onclick="OmniJarvisPowerBook.filterPowerCat('${esc(c)}')">${esc(c)}</button>`
              )
              .join("")}
          </div>
          <div id="jarvisPowerBookGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:10px;"></div>
        </div>
      `;
      renderPowerBookList();
      return;
    }

    if (activeSubView === "world-ai") {
      body.innerHTML = `
        <div class="panel" style="margin-bottom:14px;">
          <h3 class="panel-title">🌍 World AI 10-Platform Quick Launcher (JARVIS AI_QUICK_REFERENCE)</h3>
          <p class="panel-sub">বিশ্বের সেরা ১০টি AI প্ল্যাটফর্ম ১ ক্লিকে ওপেন করুন:</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;">
            ${WORLD_AI_PLATFORMS.map(
              (p) => `
              <a href="${esc(p.url)}" target="_blank" rel="noopener" class="panel" style="padding:12px;text-decoration:none;color:inherit;display:block;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span style="font-size:20px;">${p.icon}</span>
                  <span class="pill pill-green" style="font-size:10px;">${esc(p.tag)}</span>
                </div>
                <strong style="font-size:14px;display:block;">${esc(p.name)}</strong>
                <div class="small muted" style="margin-top:4px;">${esc(p.desc)}</div>
              </a>`
            ).join("")}
          </div>
        </div>
        <div class="panel">
          <h3 class="panel-title">✨ Top 12 Free Google AI Tools (3x Faster Project Delivery)</h3>
          <p class="panel-sub">গুগলের ১২টি ফ্রি AI টুল—ভিডিও, কোডিং, অডিও ওভারভিউ, অ্যাপ বিল্ডার ও ইমেজ এডিটিং:</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;">
            ${GOOGLE_12_FREE_TOOLS.map(
              (g) => `
              <a href="${esc(g.url)}" target="_blank" rel="noopener" class="panel" style="padding:12px;text-decoration:none;color:inherit;display:block;">
                <span class="pill pill-blue" style="font-size:10.5px;">#${esc(g.num)} FREE GOOGLE AI</span>
                <strong style="display:block;margin-top:6px;font-size:13.5px;">${esc(g.name)}</strong>
                <div class="small muted" style="margin-top:4px;">${esc(g.desc)}</div>
              </a>`
            ).join("")}
          </div>
        </div>
      `;
      return;
    }

    if (activeSubView === "commands") {
      body.innerHTML = `
        <div class="panel">
          <h3 class="panel-title">🎨 ২৩টি সিক্রেট AI স্ল্যাশ কমান্ড প্রম্পট বিল্ডার (/editorial → /infographic)</h3>
          <p class="panel-sub">যেকোনো বিষয় লিখুন এবং নিচের কমান্ডে ক্লিক করলেই প্রফেশনাল AI প্রম্পট তৈরি হয়ে কপি হবে:</p>
          <div class="row-actions" style="gap:8px;margin-bottom:10px;">
            <input id="jvSlashSubject" type="text" value="Modern luxury SaaS freelance platform dashboard" placeholder="আপনার ইমেজ বা ডিজাইনের বিষয় লিখুন..." style="flex:1;" />
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.copyBuiltPrompt()">📋 প্রম্পট কপি</button>
          </div>
          <textarea id="jvSlashResult" rows="2" class="code-box" style="width:100%;margin-bottom:12px;font-size:12px;" readonly>নিচের যেকোনো স্ল্যাশ কমান্ডে ক্লিক করুন...</textarea>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px;">
            ${SECRET_SLASH_COMMANDS.map(
              (s, idx) => `
              <button class="panel" type="button" onclick="OmniJarvisPowerBook.buildSlashPrompt(${idx})" style="padding:10px;text-align:left;cursor:pointer;">
                <strong class="mono" style="color:var(--brand);font-size:13.5px;">${esc(s.cmd)}</strong>
                <div class="small muted" style="margin-top:3px;">${esc(s.desc)}</div>
              </button>`
            ).join("")}
          </div>
        </div>
      `;
      return;
    }

    if (activeSubView === "hooks") {
      body.innerHTML = `
        <div class="panel">
          <h3 class="panel-title">🔥 ২৫টি ভাইরাল কনটেন্ট হুক জেনারেটর (A + B + C = HOOK Formula)</h3>
          <p class="panel-sub"><strong>A</strong>ttention + <strong>B</strong>enefit + <strong>C</strong>uriosity — ইউটিউব, ব্লগ, ফাইভার গিগ, ইমেইল ও সোশ্যাল মিডিয়ার জন্য ১ ক্লিকে কপি করুন:</p>
          <div class="row-actions" style="gap:8px;margin-bottom:12px;">
            <input id="jvHookTopic" type="text" value="AI Freelancing & Web Automation" placeholder="আপনার টপিক লিখুন..." style="flex:1;" oninput="OmniJarvisPowerBook.renderSubViewBody()" />
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniJarvisPowerBook.copyAllHooks()">📋 ২৫টি হুক একসাথে কপি</button>
          </div>
          <div id="jvHooksGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;"></div>
        </div>
      `;
      renderHooksGrid();
      return;
    }

    if (activeSubView === "algorithms") {
      const cats = ["ALL", "Supervised", "Unsupervised", "Reinforcement", "Deep Learning", "Anomaly/Opt"];
      const filtered = AI_30_ALGORITHMS.filter((a) => activeAlgoCat === "ALL" || a[2] === activeAlgoCat);
      body.innerHTML = `
        <div class="panel">
          <h3 class="panel-title">🧠 ৩০টি মাস্টার AI ও মেশিন লার্নিং অ্যালগরিদম (Interactive Reference)</h3>
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            ${cats.map((c) => `<button class="filter-chip ${activeAlgoCat === c ? "active" : ""}" type="button" onclick="OmniJarvisPowerBook.filterAlgoCat('${esc(c)}')">${esc(c)}</button>`).join("")}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:8px;">
            ${filtered
              .map(
                (a) => `
              <div class="panel" style="padding:11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <span class="pill pill-blue" style="font-size:10.5px;">#${a[0]}</span>
                  <span class="pill pill-outline" style="font-size:10px;">${esc(a[2])}</span>
                </div>
                <strong style="font-size:13.5px;">${esc(a[1])}</strong>
                <div class="small muted" style="margin-top:4px;line-height:1.45;">${esc(a[3])}</div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      `;
      return;
    }

    if (activeSubView === "roadmaps") {
      const saved = loadRoadmapState();
      body.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;">
          ${MASTER_ROADMAPS.map((rm) => {
            const doneCount = rm.steps.filter((_, idx) => saved[`${rm.id}_${idx}`]).length;
            const pct = Math.round((doneCount / rm.steps.length) * 100);
            return `
            <div class="panel" style="padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                <strong style="font-size:14.5px;">${esc(rm.title)}</strong>
                <span class="pill pill-green" style="font-size:11px;">${pct}% সম্পন্ন</span>
              </div>
              <div style="height:6px;background:var(--surface-2);border-radius:99px;overflow:hidden;margin-bottom:10px;">
                <div style="width:${pct}%;height:100%;background:var(--brand);transition:width 0.25s;"></div>
              </div>
              <div class="stack-list" style="gap:6px;">
                ${rm.steps
                  .map((st, idx) => {
                    const key = `${rm.id}_${idx}`;
                    const chk = saved[key] ? "checked" : "";
                    return `
                    <label style="display:flex;align-items:flex-start;gap:8px;font-size:12.5px;cursor:pointer;line-height:1.45;">
                      <input type="checkbox" ${chk} onchange="OmniJarvisPowerBook.toggleRoadmapStep('${esc(key)}', this.checked)" style="margin-top:3px;" />
                      <span>${esc(st)}</span>
                    </label>`;
                  })
                  .join("")}
              </div>
            </div>`;
          }).join("")}
        </div>
      `;
    }
  }

  function renderHooksGrid() {
    const grid = $("jvHooksGrid");
    if (!grid) return;
    const topic = ($("jvHookTopic")?.value || "AI Freelancing & Web Automation").trim();
    grid.innerHTML = VIRAL_HOOKS.map((h) => {
      const text = h.tpl.replace(/\{TOPIC\}/g, topic);
      return `
        <div class="panel" style="padding:11px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
          <div>
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
              <span class="pill pill-green" style="font-size:10px;">#${h.id} ${esc(h.name)}</span>
              <span class="pill pill-outline" style="font-size:10px;">${esc(h.cat)}</span>
            </div>
            <div class="small" style="line-height:1.5;font-weight:600;">"${esc(text)}"</div>
          </div>
          <button class="btn btn-outline btn-sm" type="button" onclick="OmniJarvisPowerBook.copySingleHook(${h.id})">📋 কপি করুন</button>
        </div>`;
    }).join("");
  }

  function init() {
    const mount = $("jarvisPowerBookRoot");
    if (!mount) return;
    mount.innerHTML = `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="stat-label">⚡ JARVIS পাওয়ার কমান্ড</span><strong class="stat-value">${POWER_BOOK_COMMANDS.length}+</strong><span class="small muted">১৮ ক্যাটাগরি (১-ক্লিক রান)</span></div>
        <div class="stat-card"><span class="stat-label">👥 লাইভ D1 ইউজার</span><strong id="jvStatUsers" class="stat-value">—</strong><span class="small muted">Cloudflare D1 SQL</span></div>
        <div class="stat-card"><span class="stat-label">🛍️ লাইভ গিগ / ডক</span><strong class="stat-value"><span id="jvStatGigs">—</span> / <span id="jvStatDocs">—</span></strong><span class="small muted">মার্কেটপ্লেস + ভল্ট</span></div>
        <div class="stat-card"><span class="stat-label">🛡️ অটোমেশন হেলথ</span><strong id="jvStatHealth" class="stat-value">100%</strong><span id="jarvisMoodBadge" class="small" style="color:var(--brand);font-weight:700;">⚡ মোড: TURBO অটোমেশন</span></div>
      </div>

      <div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="btn btn-brand btn-sm" type="button" data-jv-view="automation" onclick="OmniJarvisPowerBook.setSubView('automation')">🤖 ফুল অটোমেশন ও স্ক্রিপ্ট</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="powerbook" onclick="OmniJarvisPowerBook.setSubView('powerbook')">📖 JARVIS পাওয়ার বুক (${POWER_BOOK_COMMANDS.length})</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="world-ai" onclick="OmniJarvisPowerBook.setSubView('world-ai')">🌍 World AI 10 + Google 12</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="commands" onclick="OmniJarvisPowerBook.setSubView('commands')">🎨 ২৩ স্ল্যাশ কমান্ড</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="hooks" onclick="OmniJarvisPowerBook.setSubView('hooks')">🔥 ২৫ ভাইরাল হুক</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="algorithms" onclick="OmniJarvisPowerBook.setSubView('algorithms')">🧠 ৩০ AI অ্যালগরিদম</button>
        <button class="btn btn-outline btn-sm" type="button" data-jv-view="roadmaps" onclick="OmniJarvisPowerBook.setSubView('roadmaps')">🗺️ ৫ মাস্টার রোডম্যাপ</button>
      </div>

      <div id="jarvisSubViewContainer"></div>
    `;
    renderSubViewBody();
    loadLiveStats();
  }

  root.OmniJarvisPowerBook = {
    init,
    setSubView,
    renderSubViewBody,
    renderPowerBookList,
    runPipeline,
    downloadPythonScript,
    saveScriptToD1,
    exportLastReport,
    toggleAutoScheduler,
    startVoiceCommand,
    speakStatusBrief,
    cycleMood,
    execCommand(idx) {
      const c = POWER_BOOK_COMMANDS[idx];
      if (c && typeof c.cmd === "function") c.cmd();
    },
    filterPowerCat(cat) {
      activePowerCat = cat;
      renderSubViewBody();
    },
    filterAlgoCat(cat) {
      activeAlgoCat = cat;
      renderSubViewBody();
    },
    submitCmd() {
      const inp = $("jarvisCmdInput");
      if (!inp) return;
      const val = inp.value.trim();
      inp.value = "";
      executeNaturalCommand(val);
    },
    addMemory() {
      const inp = $("jarvisMemoryInput");
      if (!inp || !inp.value.trim()) return;
      const list = loadMemory();
      list.unshift({ id: `m_${Date.now()}`, text: inp.value.trim(), ts: new Date().toLocaleTimeString() });
      saveMemory(list);
      inp.value = "";
      renderMemoryList();
      toast("🧠 JARVIS মেমোরি সেভ হয়েছে!");
    },
    deleteMemory(idx) {
      const list = loadMemory();
      list.splice(idx, 1);
      saveMemory(list);
      renderMemoryList();
    },
    buildSlashPrompt(idx) {
      const s = SECRET_SLASH_COMMANDS[idx];
      if (!s) return;
      const subj = ($("jvSlashSubject")?.value || "Modern creative showcase").trim();
      const out = `${s.cmd} ${subj} — ${s.expand}`;
      const ta = $("jvSlashResult");
      if (ta) ta.value = out;
      copyText(out, `${s.cmd} প্রম্পট তৈরি ও কপি হয়েছে!`);
    },
    copyBuiltPrompt() {
      const ta = $("jvSlashResult");
      if (ta && ta.value) copyText(ta.value, "প্রম্পট কপি হয়েছে!");
    },
    copySingleHook(id) {
      const h = VIRAL_HOOKS.find((x) => x.id === id);
      if (!h) return;
      const topic = ($("jvHookTopic")?.value || "AI Freelancing").trim();
      copyText(h.tpl.replace(/\{TOPIC\}/g, topic), `হুক #${id} কপি হয়েছে!`);
    },
    copyAllHooks() {
      const topic = ($("jvHookTopic")?.value || "AI Freelancing").trim();
      const all = VIRAL_HOOKS.map((h) => `${h.id}. [${h.name}] ${h.tpl.replace(/\{TOPIC\}/g, topic)}`).join("\n");
      copyText(all, "সব ২৫টি ভাইরাল হুক কপি হয়েছে!");
    },
    toggleRoadmapStep(key, checked) {
      const map = loadRoadmapState();
      map[key] = Boolean(checked);
      saveRoadmapState(map);
      renderSubViewBody();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
