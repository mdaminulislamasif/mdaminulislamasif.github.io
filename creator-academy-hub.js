/**
 * ============================================================================
 * OMNIWORK MARKETPLACE — MULTI-VENDOR CART, CREATOR/AI PROMPT STUDIO &
 *                        INTERACTIVE MASTER SKILL TREE ACADEMY (v15.0.0)
 * Powered by 9 Master Blueprints:
 *   1) 23 Image Style Slash Commands   2) 30 AI Algorithms Reference
 *   3) Top 12 Free Google AI Tools     4) Web Design Master Tree
 *   5) Web Dev Skills Roadmap          6) Multi-Vendor Marketplace Cart & 8 Steps
 *   7) Cyber Security 10-Level Tree    8) Faceless YouTube Creator Studio
 *   9) 25 Viral Content Hooks (A+B+C)
 * Zero-Eval • XSS-Safe • Mobile-First • Accessible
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

  const CART_KEY = "omniwork_multivendor_cart_v15";
  const PROGRESS_KEY = "omniwork_academy_mastery_v15";

  // ==================== 1. MULTI-VENDOR SHOPPING CART (PHOTO 6) ====================
  function loadCart() {
    try {
      const a = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {}
    renderCartBadge();
    renderCartModal();
  }

  function renderCartBadge() {
    const items = loadCart();
    const pill = $("cartCountPill");
    if (pill) {
      pill.textContent = String(items.length);
      pill.classList.toggle("hidden", items.length === 0);
    }
  }

  function addToCart(item) {
    if (!item || !item.id) return;
    const items = loadCart();
    const key = `${item.id}_${item.tier || "basicUsd"}`;
    if (items.some((x) => x.key === key)) {
      toast("🛒 এই সার্ভিসটি আগেই আপনার মাল্টি-ভেন্ডর কার্টে আছে!");
      return openCartModal();
    }
    items.push({
      key,
      id: item.id,
      type: item.type || "GIG",
      title: String(item.title || "সার্ভিস"),
      sellerUsername: String(item.sellerUsername || "asif_dev"),
      tier: item.tier || "basicUsd",
      priceUsd: Math.max(5, Number(item.priceUsd || 50)),
      addedAt: new Date().toISOString()
    });
    saveCart(items);
    toast(`🛒 "${String(item.title || "").slice(0, 32)}..." মাল্টি-ভেন্ডর কার্টে যোগ হয়েছে (${items.length})!`);
  }

  function removeFromCart(key) {
    saveCart(loadCart().filter((x) => x.key !== key));
    toast("🗑️ কার্ট থেকে আইটেম সরানো হয়েছে।");
  }

  function clearCart() {
    saveCart([]);
    toast("🧹 মাল্টি-ভেন্ডর কার্ট পরিষ্কার করা হয়েছে।");
  }

  function openCartModal() {
    renderCartModal();
    $("multiVendorCartModal")?.classList.remove("hidden");
  }

  function renderCartModal() {
    const listBox = $("mvCartItemsList");
    const sumBox = $("mvCartSummaryBox");
    if (!listBox || !sumBox) return;
    const items = loadCart();
    const fx = Number(root.state?.fxRate || 120);
    const promo = ($("mvCartPromoInput")?.value || "").trim().toUpperCase();
    const discPct = promo === "GAMER15" ? 15 : promo === "OMNI10" ? 10 : 0;

    if (!items.length) {
      listBox.innerHTML = `<div class="easy-tip-bar" style="margin:0;">🛒 আপনার মাল্টি-ভেন্ডর কার্ট খালি! মার্কেটপ্লেস থেকে একাধিক সেলারের গিগ বা ডিজিটাল প্রোডাক্ট <strong>'🛒 কার্টে'</strong> চাপলেই এখানে জমা হবে।</div>`;
      sumBox.innerHTML = "";
      return;
    }

    const vendors = new Set(items.map((i) => i.sellerUsername));
    const subUsd = items.reduce((s, i) => s + Number(i.priceUsd || 0), 0);
    const discUsd = Number(((subUsd * discPct) / 100).toFixed(2));
    const afterDisc = Math.max(5, Number((subUsd - discUsd).toFixed(2)));
    const buyerFeeUsd = Number((afterDisc * 0.055).toFixed(2));
    const grandUsd = Number((afterDisc + buyerFeeUsd).toFixed(2));
    const grandBdt = Math.round(grandUsd * fx);

    listBox.innerHTML = items
      .map(
        (it) =>
          `<div class="cart-item-row">` +
          `<div style="flex:1;min-width:180px;">` +
          `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">` +
          `<span class="pill pill-blue">${esc(it.type)}</span>` +
          `<strong>${esc(it.title)}</strong></div>` +
          `<div class="small muted" style="margin-top:3px;">ভেন্ডর/সেলার: <strong>@${esc(it.sellerUsername)}</strong> • প্যাকেজ: ${esc(it.tier)}</div>` +
          `</div>` +
          `<div style="display:flex;align-items:center;gap:8px;">` +
          `<strong style="color:var(--brand);">$${Number(it.priceUsd).toFixed(2)} (৳${Math.round(it.priceUsd * fx).toLocaleString()})</strong>` +
          `<button class="btn btn-danger btn-sm" type="button" onclick="OmniCart.remove('${esc(it.key)}')">✕</button>` +
          `</div></div>`
      )
      .join("");

    sumBox.innerHTML =
      `<div class="item-row"><span>মোট আইটেম ও ভেন্ডর</span><strong>${items.length} আইটেম • ${vendors.size} ভেন্ডর</strong></div>` +
      `<div class="item-row"><span>সাবটোটাল</span><strong>$${subUsd.toFixed(2)} (৳${Math.round(subUsd * fx).toLocaleString()})</strong></div>` +
      (discUsd > 0 ? `<div class="item-row"><span>প্রোমো ছাড় (${esc(promo)} -${discPct}%)</span><strong style="color:var(--brand);">-$${discUsd.toFixed(2)}</strong></div>` : "") +
      `<div class="item-row"><span>এসক্রো প্রটেকশন ফি (৫.৫%)</span><strong>+$${buyerFeeUsd.toFixed(2)}</strong></div>` +
      `<div class="item-row" style="border-color:var(--brand);background:var(--brand-soft);"><span><strong>🛡️ মোট নিরাপদ এসক্রো চেকআউট</strong></span><strong style="color:var(--brand);font-size:15px;">$${grandUsd.toFixed(2)} / ৳${grandBdt.toLocaleString()}</strong></div>`;
  }

  async function checkoutCartAll() {
    const items = loadCart();
    if (!items.length) return toast("⚠️ আগে কার্টে অন্তত ১টি সার্ভিস যোগ করুন।");
    if (!root.state?.user) {
      $("multiVendorCartModal")?.classList.add("hidden");
      if (typeof root.openAuthModal === "function") root.openAuthModal("login");
      return toast("🔐 এসক্রো চেকআউট করতে আগে লগইন করুন।");
    }
    const gw = $("mvCartGateway")?.value || "bKash";
    const promo = ($("mvCartPromoInput")?.value || "").trim().toUpperCase();
    const btn = $("mvCartCheckoutBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1 এসক্রো অর্ডার তৈরি হচ্ছে..."; }
    let created = 0;
    try {
      for (const it of items) {
        const res = await fetch("/api/v1/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gigId: it.type === "GIG" ? it.id : "",
            title: it.title,
            sellerUsername: it.sellerUsername,
            tier: it.tier || "basicUsd",
            subtotalUsd: it.priceUsd,
            gateway: gw,
            promoCode: promo,
            requirements: `মাল্টি-ভেন্ডর কার্ট চেকআউট (${gw})`
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "অর্ডার তৈরি ব্যর্থ হয়েছে।");
        created++;
      }
      saveCart([]);
      $("multiVendorCartModal")?.classList.add("hidden");
      toast(`✅ অভিনন্দন! ${created}টি মাল্টি-ভেন্ডর অর্ডার রিয়েল Cloudflare D1 এসক্রোতে ফান্ড হয়েছে!`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      if (typeof root.switchTab === "function") root.switchTab("escrow");
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🛡️ সব অর্ডার এসক্রো চেকআউট করো →"; }
    }
  }

  // ==================== 2. CREATOR & AI PROMPT STUDIO (PHOTOS 1, 3, 8, 9) ====================
  const IMAGE_SLASH_COMMANDS = [
    { cmd: "/editorial", bn: "ম্যাগাজিন স্টাইল", prompt: "high-fashion glossy magazine editorial photography, sharp studio lighting, Vogue aesthetic, 85mm lens" },
    { cmd: "/luxury", bn: "প্রিমিয়াম/অভিজাত লুক", prompt: "ultra-luxury opulent aesthetic, warm gold accents, marble textures, refined high-end commercial lighting" },
    { cmd: "/ugc", bn: "UGC সোশ্যাল পোস্ট", prompt: "authentic smartphone user-generated content photo, candid natural lighting, real-world setting, relatable social post" },
    { cmd: "/selfie", bn: "সেলফি স্টাইল", prompt: "natural handheld front-camera selfie, soft daylight, genuine expression, slight depth of field" },
    { cmd: "/headshot", bn: "প্রফেশনাল প্রোফাইল ফটো", prompt: "corporate executive studio headshot, clean neutral backdrop, crisp catchlights in eyes, LinkedIn pro portrait" },
    { cmd: "/rawphoto", bn: "ন্যাচারাল রিয়েল ফটো", prompt: "unedited candid raw documentary photograph, 35mm film grain, realistic skin texture, natural ambient light" },
    { cmd: "/macro", bn: "ক্লোজ-আপ ডিটেইল শট", prompt: "extreme macro close-up photography, 100mm macro lens, razor-sharp micro textures, creamy bokeh background" },
    { cmd: "/nightphoto", bn: "রাতের ছবির লুক", prompt: "atmospheric night photography, glowing neon city reflections, low-light cinema color grade, crisp shadows" },
    { cmd: "/flash", bn: "ক্যামেরা ফ্ল্যাশ লুক", prompt: "direct on-camera 90s flash photography, punchy highlights, crisp hard shadow behind subject, vibrant colors" },
    { cmd: "/goldenhour", bn: "সূর্যাস্তের সোনালী আলো", prompt: "warm golden hour sunset backlighting, dreamy lens flare, rich amber glow, cinematic outdoor atmosphere" },
    { cmd: "/moody", bn: "ড্রামাটিক/মুডি টোন", prompt: "cinematic moody chiaroscuro lighting, deep shadows, desaturated teal-and-amber palette, dramatic contrast" },
    { cmd: "/minimal", bn: "সিম্পল ও ক্লিন ডিজাইন", prompt: "ultra-minimalist Scandinavian composition, generous negative space, soft diffused light, clean geometric lines" },
    { cmd: "/fashion", bn: "স্টাইলিশ ফ্যাশন লুক", prompt: "streetwear & runway fashion lookbook photography, bold styling, dynamic pose, editorial color grading" },
    { cmd: "/foodphoto", bn: "ফুড ফটোগ্রাফি", prompt: "mouth-watering gourmet food photography, fresh steam, shallow depth of field, appetizing warm sidelighting" },
    { cmd: "/productpremium", bn: "প্রিমিয়াম প্রোডাক্ট শট", prompt: "hero commercial product photography on dark reflective podium, rim lighting, studio splash accents, 8K crisp" },
    { cmd: "/flatlay", bn: "টপ-ডাউন ফ্ল্যাট-লে", prompt: "perfectly aligned 90-degree top-down flat lay composition, balanced props, soft even overhead studio light" },
    { cmd: "/workspace", bn: "ওয়ার্কস্পেস ডেস্ক ভিউ", prompt: "modern minimalist developer & creator desk setup, dual monitor glow, clean wooden desk, cozy ambient lamp" },
    { cmd: "/sketch", bn: "স্কেচ / ড্রয়িং", prompt: "detailed architectural graphite pencil sketch on textured cream sketchbook paper, expressive cross-hatching" },
    { cmd: "/watercolor", bn: "জলরঙের পেইন্টিং", prompt: "delicate hand-painted watercolor illustration, soft pigment bleeds, wet-on-wet washes on cold-press cotton paper" },
    { cmd: "/comic", bn: "কমিক বুক স্টাইল", prompt: "bold graphic novel comic book art, crisp black ink outlines, halftone dot shading, dynamic action framing" },
    { cmd: "/anime", bn: "অ্যানিমে স্টাইল", prompt: "high-budget Japanese anime key visual, cel-shaded vibrant lighting, expressive cinematic sky and details" },
    { cmd: "/sticker", bn: "কাটআউট স্টিকার", prompt: "die-cut vinyl sticker design, thick clean white border, bold vector colors, isolated on clean dark background" },
    { cmd: "/infographic", bn: "ইনফোগ্রাফিক ফরম্যাট", prompt: "clean modern visual infographic poster, structured icons, clear typographic hierarchy, high-contrast layout" }
  ];

  const VIRAL_HOOKS = [
    { id: 1, cat: "CURIOSITY", name: "Shocking Statement", tmpl: "You won't believe what happens next when you apply {topic}..." },
    { id: 2, cat: "EMOTION", name: "Bold Question", tmpl: "Are you making this huge {topic} mistake without even knowing?" },
    { id: 3, cat: "BENEFIT", name: "Powerful Benefit", tmpl: "Here's how I mastered {topic} and got real results in just 30 days." },
    { id: 4, cat: "CURIOSITY", name: "Curiosity Gap", tmpl: "The {topic} secret that top experts don't want beginners to know." },
    { id: 5, cat: "EMOTION", name: "Relatable Struggle", tmpl: "If you've ever struggled with {topic}, stop scrolling and watch this." },
    { id: 6, cat: "CURIOSITY", name: "Surprising Fact", tmpl: "Did you know this 1 surprising fact about {topic}?" },
    { id: 7, cat: "BENEFIT", name: "Before & After", tmpl: "From zero to pro in {topic} — here's the exact shift that changed everything." },
    { id: 8, cat: "CURIOSITY", name: "Numbered Teaser", tmpl: "The 1 {topic} rule that makes every other strategy actually work." },
    { id: 9, cat: "CURIOSITY", name: "Controversial Opinion", tmpl: "Here's why the most popular advice about {topic} is completely wrong." },
    { id: 10, cat: "BENEFIT", name: "Ultimate Guide", tmpl: "The ultimate step-by-step guide to winning with {topic} in 2026." },
    { id: 11, cat: "EMOTION", name: "Personal Story", tmpl: "I used to fail at {topic} every week until I discovered this framework." },
    { id: 12, cat: "CURIOSITY", name: "The Truth About...", tmpl: "The unfiltered truth about {topic} that nobody talks about." },
    { id: 13, cat: "BENEFIT", name: "Mind Blowing", tmpl: "This simple {topic} strategy completely transformed my workflow." },
    { id: 14, cat: "CURIOSITY", name: "Exclusive Insight", tmpl: "What I learned from top {topic} pros will genuinely surprise you." },
    { id: 15, cat: "EMOTION", name: "Limited Time Angle", tmpl: "Start fixing your {topic} setup today before your competitors pass you." },
    { id: 16, cat: "BENEFIT", name: "Common Mistake", tmpl: "Stop making this #1 {topic} mistake if you want faster results." },
    { id: 17, cat: "CURIOSITY", name: "What Most Get Wrong", tmpl: "90% of people get {topic} completely wrong (and here's why)." },
    { id: 18, cat: "BENEFIT", name: "Game Changer", tmpl: "This 1 free {topic} tool is an absolute game changer." },
    { id: 19, cat: "CURIOSITY", name: "Hidden Secret", tmpl: "The hidden secret to scaling {topic} 3x faster with less effort." },
    { id: 20, cat: "BENEFIT", name: "Results Driven", tmpl: "How I achieved consistent {topic} results using this exact 3-step method." },
    { id: 21, cat: "CURIOSITY", name: "Visual Teaser", tmpl: "This single {topic} breakdown explains everything in 10 seconds." },
    { id: 22, cat: "BENEFIT", name: "Quick Win Hook", tmpl: "Try this 5-minute {topic} hack for instant visible improvements." },
    { id: 23, cat: "EMOTION", name: "Emotional Hook", tmpl: "If you're thinking of quitting {topic}, this message is for you today." },
    { id: 24, cat: "CURIOSITY", name: "Trending Topic", tmpl: "Why everyone in the industry is suddenly talking about {topic} right now." },
    { id: 25, cat: "EMOTION", name: "Challenge Hook", tmpl: "I challenged myself to build {topic} for 7 days straight — here's what happened..." }
  ];

  const GOOGLE_AI_TOOLS = [
    { n: "01", name: "Gemini Live (Stream)", desc: "স্ক্রিন শেয়ার ও ভয়েস দিয়ে লাইভ AI মিটিং ও রিয়েল-টাইম সমস্যা সমাধান।", url: "https://gemini.google.com" },
    { n: "02", name: "Veo 3 (Video Gen)", desc: "সাধারণ টেক্সট প্রম্পট থেকেই সিনেমাটিক ভিডিও ক্লিপ ও অ্যানিমেশন তৈরি।", url: "https://deepmind.google/technologies/veo/" },
    { n: "03", name: "NotebookLM", desc: "PDF/ডকুমেন্ট থেকে সারাংশ, মাইন্ড ম্যাপ, অডিও পডকাস্ট ও কুইজ তৈরি।", url: "https://notebooklm.google.com" },
    { n: "04", name: "Google AI Studio", desc: "Gemini মডেল টেস্ট, প্রম্পট টিউনিং, ফ্রি API Key ও রেজাল্ট কম্পেয়ার।", url: "https://aistudio.google.com" },
    { n: "05", name: "Firebase Studio", desc: "AI দিয়ে দ্রুত ফুল-স্ট্যাক ওয়েব অ্যাপ তৈরি, প্রিভিউ ও ডিপ্লয়।", url: "https://firebase.studio" },
    { n: "06", name: "Gemini Ask on YouTube", desc: "ইউটিউব ভিডিও দেখার সময়ই ভিডিওর মূল পয়েন্ট ও প্রশ্নোত্তর জানা।", url: "https://www.youtube.com" },
    { n: "07", name: "Nano Banana (Image Edit)", desc: "AI ছবি এডিট করে নতুন স্টাইল, ব্যাকগ্রাউন্ড ও ক্রিয়েটিভ ভ্যারিয়েশন তৈরি।", url: "https://gemini.google.com" },
    { n: "08", name: "Google Cloud Vision API", desc: "ছবির অবজেক্ট ও ফেস ডিটেকশন, OCR টেক্সট এক্সট্র্যাকশন ও মডারেশন।", url: "https://cloud.google.com/vision" },
    { n: "09", name: "Gemini in Google Sheets", desc: "স্প্রেডশিটে অটো ফর্মুলা, টেবিল তৈরি ও ডাটা ইনসাইট বিশ্লেষণ।", url: "https://workspace.google.com" },
    { n: "10", name: "Media Generation (Imagen)", desc: "ছোট প্রম্পট থেকেই প্রো-কোয়ালিটি ভিজ্যুয়াল ও গিগ থাম্বনেইল তৈরি।", url: "https://aistudio.google.com" },
    { n: "11", name: "Google App Builder", desc: "কোডিং ছাড়াই প্রম্পট ও টেমপ্লেট দিয়ে দ্রুত বিজনেস অ্যাপ তৈরি।", url: "https://aistudio.google.com" },
    { n: "12", name: "Gems in Gemini", desc: "নিজের ফাইল, ডাটা ও নিয়ম দিয়ে কাস্টম পার্সোনাল AI অ্যাসিস্ট্যান্ট তৈরি।", url: "https://gemini.google.com" }
  ];

  // ==================== 3. MASTER SKILL TREE ACADEMY DATA (PHOTOS 2, 4, 5, 6, 7) ====================
  const ACADEMY_TRACKS = {
    "web-design": {
      title: "🎨 Web Design Master Tree",
      subtitle: "ডিজাইনের মূল ভিত্তি, HTML/CSS/JS, UI/UX, ব্র্যান্ডিং এবং প্রোডাকশন Best Practices",
      groups: [
        { name: "1. Design Fundamentals", items: ["Color Theory & Color Schemes", "Contrast & Psychology of Colors", "Typography & Font Pairing", "Visual Hierarchy & Readability", "Layout, Grid Systems, Spacing & Balance"] },
        { name: "2. Development Skills", items: ["Semantic HTML5 & Forms/Inputs", "Media Elements (Video/Audio/SVG)", "CSS Selectors, Properties & Variables", "CSS Flexbox & CSS Grid Layout", "JavaScript DOM Manipulation, Events & Interactivity"] },
        { name: "3. Design Specializations", items: ["UI/UX Design & User Research", "Wireframing & Interactive Prototyping", "Responsive Design & Media Queries", "Mobile-First & Cross-Browser Compatibility", "Branding, Logo Design & Visual Identity Guidelines"] },
        { name: "4. Design Tools & CSS Ecosystem", items: ["Figma", "Adobe XD & Sketch", "Webflow", "Tailwind CSS & Bootstrap", "Sass / Modern CSS"] },
        { name: "5. Production Stack & Best Practices", items: ["VS Code, Git, Chrome DevTools & Postman", "GitHub Pages, Cloudflare, Netlify, Vercel & Firebase", "Core Web Vitals & Performance Optimization", "Technical SEO & Semantic Metadata", "Web Accessibility (WCAG/ARIA) & Frontend Security"] }
      ]
    },
    "web-dev": {
      title: "💻 Web Development Full-Stack Skills Tree",
      subtitle: "ফ্রন্টএন্ড, ব্যাকএন্ড, ডাটাবেজ, ডেভঅপস এবং সফট স্কিলস — জিরো থেকে প্রো রোডম্যাপ",
      groups: [
        { name: "1. Front End Languages & Frameworks", items: ["HTML5 & CSS3", "Modern JavaScript (ES2024)", "TypeScript", "React & Next.js", "Vue, Nuxt.js & Angular"] },
        { name: "2. Front End Libraries & State", items: ["Tailwind CSS & Bootstrap", "GSAP Animations & jQuery", "Redux Toolkit", "Zustand", "Pinia"] },
        { name: "3. Back End Languages & Frameworks", items: ["Node.js & Express.js", "Python, Django & FastAPI", "PHP & Laravel", "Java & Spring Boot", "Go & Ruby on Rails"] },
        { name: "4. Databases, APIs & Protocols", items: ["MySQL & PostgreSQL / Cloudflare D1 SQL", "MongoDB & Redis Caching", "Firebase & Serverless Edge", "REST API & GraphQL Design", "WebSockets & Real-Time Messaging"] },
        { name: "5. DevOps, Build Tools & Foundations", items: ["Git, GitHub & GitLab", "Docker, AWS, Cloudflare, Vercel & Netlify", "CI/CD Pipelines (GitHub Actions)", "npm, yarn, pnpm, Vite & Webpack", "Auth/Security, HTTP/HTTPS, DSA & Debugging"] }
      ]
    },
    "ai-algorithms": {
      title: "🤖 30 AI & Machine Learning Algorithms",
      subtitle: "সুপারভাইজড, আনসুপারভাইজড, রিইনফোর্সমেন্ট লার্নিং, ডিপ লার্নিং ও অপ্টিমাইজেশন — ৩০টি মূল অ্যালগরিদম",
      groups: [
        { name: "1. Supervised Learning (1–10)", items: ["01. Linear Regression (ধারাবাহিক মান অনুমান)", "02. Logistic Regression (বাইনারি ক্লাসিফিকেশন)", "03. Decision Tree (নিয়মভিত্তিক সিদ্ধান্ত)", "04. Random Forest (মাল্টি-ট্রি অ্যাকুরেসি)", "05. Support Vector Machine — SVM (অপ্টিমাল হাইপারপ্লেন)", "06. k-Nearest Neighbors — K-NN (কাছের পয়েন্ট ক্লাসিফায়ার)", "07. Naive Bayes (সম্ভাব্যতা-ভিত্তিক ক্লাসিফায়ার)", "08. Gradient Boosting (ধাপে ধাপে বুস্টিং)", "09. AdaBoost (অ্যাডাপ্টিভ বুস্টিং)", "10. XGBoost (হাই-পারফরম্যান্স অপ্টিমাইজড বুস্টিং)"] },
        { name: "2. Unsupervised Learning (11–15)", items: ["11. k-Means Clustering (k গ্রুপে বিভাজন)", "12. Hierarchical Clustering (ধাপভিত্তিক ক্লাস্টার)", "13. DBSCAN (ঘনত্ব-ভিত্তিক ক্লাস্টারিং)", "14. Principal Component Analysis — PCA (ডাইমেনশন কমানো)", "15. t-SNE (উচ্চ-মাত্রার ডাটা ভিজ্যুয়ালাইজেশন)"] },
        { name: "3. Reinforcement Learning (16–20)", items: ["16. Q-Learning (রিওয়ার্ড/রিস্ক ব্যালেন্স)", "17. SARSA (State-Action-Reward-State-Action)", "18. Deep Q-Network — DQN (ডিপ লার্নিং Q-ভ্যালু)", "19. Policy Gradient (সরাসরি পলিসি অপ্টিমাইজেশন)", "20. Actor-Critic (ভ্যালু + পলিসি হাইব্রিড RL)"] },
        { name: "4. Deep Learning & Neural Networks (21–25)", items: ["21. Artificial Neural Network — ANN (প্যাটার্ন রিকগনিশন)", "22. Convolutional Neural Network — CNN (ছবি ও ভিশন)", "23. Recurrent Neural Network — RNN (সিকোয়েন্স মডেলিং)", "24. Long Short-Term Memory — LSTM (দীর্ঘ মেমোরি RNN)", "25. Transformer (Attention-ভিত্তিক আধুনিক LLM আর্কিটেকচার)"] },
        { name: "5. Anomaly, Compression & Optimization (26–30)", items: ["26. k-Means++ (স্মার্ট ইনিশিয়াল ক্লাস্টারিং)", "27. Autoencoders (ডাটা কম্প্রেশন ও রিকনস্ট্রাকশন)", "28. Isolation Forest (ফ্রড ও অ্যানোমালি ডিটেকশন)", "29. Markov Decision Process — MDP (ধারাবাহিক সিদ্ধান্ত মডেল)", "30. Genetic Algorithms (বিবর্তন-ভিত্তিক অপ্টিমাইজেশন)"] }
      ]
    },
    "cyber-security": {
      title: "🛡️ Cyber Security — 10-Level Master Tree (Defensive & Ethical)",
      subtitle: "নেটওয়ার্কিং থেকে ক্লাউড সিকিউরিটি, SOC/SIEM, ক্রিপ্টোগ্রাফি ও AI সিকিউরিটি — ১০ ধাপের পূর্ণাঙ্গ ডিফেন্সিভ গাইড",
      groups: [
        { name: "Levels 01–02: Networking & Linux Foundations", items: ["01. Networking: TCP/IP, DNS, HTTP/HTTPS, Firewalls, VPNs & Proxies", "02. Linux & Systems: CLI Commands, File Permissions, Processes, SSH, System Logs & User Mgmt"] },
        { name: "Levels 03–04: Web Security & Authorized Testing Concepts", items: ["03. Web Security Defense: SQLi Prevention, XSS/CSRF/SSRF Mitigation, Auth & Session Security", "04. Authorized Methodology: Scoping, Reconnaissance, Scanning, Enumeration & Risk Reporting"] },
        { name: "Levels 05–06: Defensive Tools & Cloud Security", items: ["05. Industry Tools Overview: Nmap, Wireshark, Burp Suite, Nessus & Hardened Linux Labs", "06. Cloud Security: AWS/Cloudflare Security, IAM, Secrets Mgmt, Monitoring, Zero Trust & K8s"] },
        { name: "Levels 07–08: SOC Detection & Cryptography", items: ["07. Detection & Monitoring: SIEM, SOC, Threat Intelligence, Log Analysis, Incident & Malware Analysis", "08. Cryptography: Encryption, PBKDF2/SHA-256 Hashing, SSL/TLSv1.3, PKI, Digital Signatures & Certs"] },
        { name: "Levels 09–10: SecOps & Future of Security", items: ["09. Security Operations: Incident Response, Disaster Recovery, Risk Assessment, Compliance & Audits", "10. Future of Security: AI Security, Quantum Cryptography, Autonomous Defense & Self-Healing Infra"] }
      ]
    },
    "marketplace-blueprint": {
      title: "🏪 Multi-Vendor Marketplace 8-Step Blueprint",
      subtitle: "স্কেলেবল মাল্টি-ভেন্ডর মার্কেটপ্লেস গড়ার ৮টি ধাপ ও ৪টি মূল সুবিধা — OmniWork-এ লাইভ বাস্তবায়িত",
      groups: [
        { name: "Steps 1–4: Strategy, Features, Tech & UX", items: ["Step 1: Define Niche, Target Audience & Revenue Model (Commission + VIP + Promoted Ads)", "Step 2: Multi-Vendor Registration, Gig/Product Listings, Order Room & Seller Dashboard", "Step 3: Scalable Serverless Tech (GitHub Pages CDN + Cloudflare Workers Edge + APAC D1 SQL)", "Step 4: Seamless Buyer/Seller UX — Multi-Vendor Cart, Search Filters & Instant Checkout"] },
        { name: "Steps 5–8: Secure Payments, Vendor Onboarding, Marketing & Growth", items: ["Step 5: Secure Double-Entry Escrow Ledger (DEBIT==CREDIT) + bKash (01773860372) & Automated Payouts", "Step 6: Clear Seller Guidelines, Skill Tree Academy & Real-Time Direct Messaging Support", "Step 7: SEO, Viral Content Hooks (25 Templates), Social Campaigns & Faceless Video Marketing", "Step 8: Real-Time Analytics, Ratings/Reviews, Disputes Arbitration & Continuous Optimization"] }
      ]
    }
  };

  function loadMastery() {
    try {
      return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }
  function saveMastery(map) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(map)); } catch {}
  }

  let activeTrack = "web-design";
  let activeCreatorTab = "slash";
  let activeHookCat = "ALL";

  function renderAcademy() {
    const body = $("academyTreeBody");
    const progBar = $("academyMasteryBar");
    const progTxt = $("academyMasteryText");
    if (!body) return;
    const mastery = loadMastery();
    const q = ($("academySearchInput")?.value || "").trim().toLowerCase();

    // Calculate global mastery progress across all tracks
    let totalItems = 0;
    let doneItems = 0;
    for (const [tk, tr] of Object.entries(ACADEMY_TRACKS)) {
      tr.groups.forEach((g, gi) => {
        g.items.forEach((_, ii) => {
          totalItems++;
          if (mastery[`${tk}:${gi}:${ii}`]) doneItems++;
        });
      });
    }
    const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
    if (progBar) progBar.style.width = `${pct}%`;
    if (progTxt) progTxt.textContent = `মোট অগ্রগতি: ${doneItems}/${totalItems} টপিক সম্পন্ন (${pct}%)`;

    const track = ACADEMY_TRACKS[activeTrack] || ACADEMY_TRACKS["web-design"];
    const groupsHtml = track.groups
      .map((g, gi) => {
        const rows = g.items
          .map((label, ii) => ({ label, key: `${activeTrack}:${gi}:${ii}` }))
          .filter((r) => !q || r.label.toLowerCase().includes(q) || g.name.toLowerCase().includes(q));
        if (!rows.length) return "";
        return (
          `<div class="skill-node-card">` +
          `<div class="skill-node-head"><strong>${esc(g.name)}</strong><span class="pill pill-blue">${rows.length}</span></div>` +
          `<div class="skill-chip-list">` +
          rows
            .map((r) => {
              const checked = Boolean(mastery[r.key]);
              return (
                `<button type="button" class="skill-chip-check ${checked ? "done" : ""}" onclick="OmniSkillAcademy.toggle('${esc(r.key)}')">` +
                `<span>${checked ? "✅" : "⬜"}</span><span>${esc(r.label)}</span></button>`
              );
            })
            .join("") +
          `</div></div>`
        );
      })
      .filter(Boolean)
      .join("");

    body.innerHTML =
      `<div style="margin-bottom:12px;"><h3 class="panel-title" style="margin:0 0 4px;">${esc(track.title)}</h3>` +
      `<p class="panel-sub" style="margin:0;">${esc(track.subtitle)}</p></div>` +
      `<div class="skill-tree-grid">${groupsHtml || `<p class="muted small">খোঁজা শব্দে কোনো টপিক মেলেনি।</p>`}</div>`;
  }

  function toggleMastery(key) {
    const m = loadMastery();
    m[key] = !m[key];
    saveMastery(m);
    renderAcademy();
  }

  function switchAcademyTrack(trackId, btnEl) {
    activeTrack = ACADEMY_TRACKS[trackId] ? trackId : "web-design";
    document.querySelectorAll("[data-academy-track]").forEach((b) => {
      const on = b.getAttribute("data-academy-track") === activeTrack;
      b.classList.toggle("btn-brand", on);
      b.classList.toggle("btn-outline", !on);
    });
    if (btnEl) btnEl.classList.add("btn-brand");
    renderAcademy();
  }

  // ==================== 4. RENDER CREATOR & AI SUPER HUB INSIDE #tab-hermes ====================
  function copyText(txt, msg) {
    navigator.clipboard?.writeText(txt).catch(() => {});
    toast(msg || "📋 ক্লিপবোর্ডে কপি হয়েছে!");
  }

  function sendPromptToHermes(promptText) {
    const chatInp = $("hsPromptInput") || $("hermesPromptInput");
    if (chatInp) {
      chatInp.value = promptText;
      chatInp.focus();
    }
    copyText(promptText, "✨ প্রম্পট কপি হয়েছে এবং হারমাস AI ইনপুটে বসানো হয়েছে!");
  }

  function renderCreatorHub() {
    const host = $("creatorAiSuperHub");
    if (!host) return;

    if (activeCreatorTab === "slash") {
      const subj = ($("crImgSubject")?.value || "Modern Bangladeshi Freelance Studio & Tech Product").trim();
      host.innerHTML =
        `<div class="row-actions" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;">` +
        `<input id="crImgSubject" type="text" value="${esc(subj)}" placeholder="ছবির বিষয় লিখুন (যেমন: Luxury Coffee Cup, Gaming Setup, Portrait)..." style="flex:1;min-width:220px;" oninput="OmniCreatorStudio.render()" />` +
        `<span class="pill pill-green">২৩টি প্রো স্টাইল স্ল্যাশ কমান্ড ✓</span></div>` +
        `<div class="slash-cmd-grid">` +
        IMAGE_SLASH_COMMANDS.map((c) => {
          const fullPrompt = `${c.cmd} — ${subj}, ${c.prompt}`;
          return (
            `<div class="skill-node-card" style="padding:10px;">` +
            `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">` +
            `<code style="color:var(--brand);font-weight:800;">${esc(c.cmd)}</code>` +
            `<span class="small muted">${esc(c.bn)}</span></div>` +
            `<div class="small muted" style="margin:6px 0 8px;line-height:1.45;">${esc(c.prompt)}</div>` +
            `<button class="btn btn-outline btn-sm" type="button" style="width:100%;" onclick="OmniCreatorStudio.usePrompt('${esc(fullPrompt)}')">📋 প্রম্পট কপি ও AI-তে পাঠাও</button>` +
            `</div>`
          );
        }).join("") +
        `</div>`;
      return;
    }

    if (activeCreatorTab === "hooks") {
      const topic = ($("crHookTopic")?.value || "Freelancing & Web Development").trim();
      const list = VIRAL_HOOKS.filter((h) => activeHookCat === "ALL" || h.cat === activeHookCat);
      host.innerHTML =
        `<div class="easy-tip-bar" style="margin:0 0 10px;"><strong>📐 The Hook Formula (A + B + C = HOOK):</strong> <strong>A</strong> Attention (মনোযোগ) + <strong>B</strong> Benefit (উপকার) + <strong>C</strong> Curiosity (কৌতূহল) • পারফরম্যান্স: Curiosity 35% • Benefit 28% • Emotion 20%</div>` +
        `<div class="row-actions" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;">` +
        `<input id="crHookTopic" type="text" value="${esc(topic)}" placeholder="আপনার নিশ/টপিক লিখুন (যেমন: YouTube Growth, Next.js, bKash SaaS)..." style="flex:1;min-width:220px;" oninput="OmniCreatorStudio.render()" />` +
        `</div>` +
        `<div class="row-actions" style="gap:6px;margin-bottom:10px;">` +
        ["ALL", "CURIOSITY", "BENEFIT", "EMOTION"].map((cat) =>
          `<button type="button" class="btn ${activeHookCat === cat ? "btn-brand" : "btn-outline"} btn-sm" onclick="OmniCreatorStudio.setHookCat('${cat}')">${cat === "ALL" ? "সব ২৫টি" : cat}</button>`
        ).join("") +
        `</div>` +
        `<div class="slash-cmd-grid">` +
        list.map((h) => {
          const text = h.tmpl.replace(/\{topic\}/g, topic);
          return (
            `<div class="skill-node-card" style="padding:10px;">` +
            `<div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:5px;">` +
            `<strong style="font-size:13px;">#${h.id} ${esc(h.name)}</strong>` +
            `<span class="pill pill-blue" style="font-size:10px;">${esc(h.cat)}</span></div>` +
            `<div class="small" style="margin-bottom:8px;line-height:1.5;">"${esc(text)}"</div>` +
            `<button class="btn btn-outline btn-sm" type="button" style="width:100%;" onclick="OmniCreatorStudio.usePrompt('${esc(text)}')">📋 কপি হুক</button>` +
            `</div>`
          );
        }).join("") +
        `</div>`;
      return;
    }

    if (activeCreatorTab === "youtube") {
      const niche = ($("crYtNiche")?.value || "Tech Explainers").trim();
      const scriptPrompt = `Write a high-retention 60-second Faceless YouTube Shorts & 8-minute video script for the niche "${niche}". Include: (1) A+B+C viral hook in first 3 seconds, (2) 5 visual B-roll stock clip cues for Pexels/Mixkit, (3) ElevenLabs voiceover pacing notes, (4) SEO title, tags & thumbnail text.`;
      host.innerHTML =
        `<div class="two-col" style="gap:12px;">` +
        `<div class="skill-node-card"><div class="skill-node-head"><strong>🎬 ৬-ধাপে Faceless YouTube চ্যানেল</strong><span class="pill pill-green">Earn Forever</span></div>` +
        `<ol class="small" style="margin:8px 0 0;padding-left:18px;line-height:1.8;">` +
        `<li><strong>Choose a Niche:</strong> Motivation, Top 10 Facts, Stories, Education, Tech, Gaming, Relaxing, Finance</li>` +
        `<li><strong>Write a Script:</strong> AI দিয়ে সহজ ও আকর্ষণীয় হুকসহ স্ক্রিপ্ট লিখুন</li>` +
        `<li><strong>Add Voiceover:</strong> নিজের ভয়েস বা ElevenLabs AI ভয়েস যোগ করুন</li>` +
        `<li><strong>Edit the Video:</strong> CapCut + Pexels / Pixabay / Mixkit স্টক ক্লিপ ও মিউজিক</li>` +
        `<li><strong>Upload & Optimize:</strong> Canva থাম্বনেইল + TubeBuddy SEO টাইটেল ও ট্যাগ</li>` +
        `<li><strong>Grow & Earn (৬ আয়ের উৎস):</strong> YouTube Ads, Affiliate, Sponsorships, Products, Digital Downloads, Memberships</li>` +
        `</ol></div>` +
        `<div class="skill-node-card"><div class="skill-node-head"><strong>⚡ ১-ক্লিক Faceless স্ক্রিপ্ট প্রম্পট জেনারেটর</strong></div>` +
        `<label class="field" style="margin-top:8px;">আপনার চ্যানেল নিশ বাছাই করুন` +
        `<select id="crYtNiche" onchange="OmniCreatorStudio.render()">` +
        ["Tech Explainers", "Motivation Videos", "Top 10 Facts", "Story Videos", "Educational Content", "Gaming Content", "Relaxing / Calming", "Finance & Investing"]
          .map((n) => `<option value="${esc(n)}" ${n === niche ? "selected" : ""}>${esc(n)}</option>`).join("") +
        `</select></label>` +
        `<div class="small muted" style="margin:8px 0;padding:8px;background:var(--surface-2);border-radius:8px;">${esc(scriptPrompt)}</div>` +
        `<button class="btn btn-brand btn-sm" type="button" style="width:100%;" onclick="OmniCreatorStudio.usePrompt('${esc(scriptPrompt)}')">🚀 স্ক্রিপ্ট প্রম্পট কপি ও হারমাস AI-তে পাঠাও</button>` +
        `<div class="row-actions" style="margin-top:10px;gap:6px;flex-wrap:wrap;">` +
        `<a class="pill pill-blue" href="https://www.pexels.com/videos/" target="_blank" rel="noopener">Pexels ↗</a>` +
        `<a class="pill pill-blue" href="https://pixabay.com/videos/" target="_blank" rel="noopener">Pixabay ↗</a>` +
        `<a class="pill pill-blue" href="https://mixkit.co" target="_blank" rel="noopener">Mixkit ↗</a>` +
        `<a class="pill pill-blue" href="https://unsplash.com" target="_blank" rel="noopener">Unsplash ↗</a>` +
        `<a class="pill pill-green" href="https://www.canva.com" target="_blank" rel="noopener">Canva ↗</a>` +
        `</div></div></div>`;
      return;
    }

    // Tab 4: Top 12 Free Google AI Tools (Photo 3)
    host.innerHTML =
      `<div class="slash-cmd-grid">` +
      GOOGLE_AI_TOOLS.map((t) =>
        `<div class="skill-node-card" style="padding:10px;">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">` +
        `<strong>${esc(t.n)}. ${esc(t.name)}</strong><span class="pill pill-green" style="font-size:10px;">FREE</span></div>` +
        `<div class="small muted" style="margin-bottom:8px;line-height:1.45;">${esc(t.desc)}</div>` +
        `<a class="btn btn-outline btn-sm" style="width:100%;text-align:center;" href="${esc(t.url)}" target="_blank" rel="noopener">🌐 টুলটি খোলো ↗</a>` +
        `</div>`
      ).join("") +
      `</div>`;
  }

  function switchCreatorTab(tab) {
    activeCreatorTab = tab;
    document.querySelectorAll("[data-creator-tab]").forEach((b) => {
      const on = b.getAttribute("data-creator-tab") === tab;
      b.classList.toggle("btn-brand", on);
      b.classList.toggle("btn-outline", !on);
    });
    renderCreatorHub();
  }

  function init() {
    $("openCartBtn")?.addEventListener("click", openCartModal);
    $("mvCartClearBtn")?.addEventListener("click", clearCart);
    $("mvCartCheckoutBtn")?.addEventListener("click", checkoutCartAll);
    $("mvCartPromoInput")?.addEventListener("input", renderCartModal);
    $("academySearchInput")?.addEventListener("input", renderAcademy);
    renderCartBadge();
    renderAcademy();
    renderCreatorHub();
  }

  root.OmniCart = {
    add: addToCart,
    remove: removeFromCart,
    clear: clearCart,
    open: openCartModal,
    checkoutAll: checkoutCartAll
  };

  root.OmniCreatorStudio = {
    switchTab: switchCreatorTab,
    setHookCat(cat) { activeHookCat = cat; renderCreatorHub(); },
    usePrompt: sendPromptToHermes,
    render: renderCreatorHub
  };

  root.OmniSkillAcademy = {
    switchTrack: switchAcademyTrack,
    toggle: toggleMastery,
    render: renderAcademy
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
