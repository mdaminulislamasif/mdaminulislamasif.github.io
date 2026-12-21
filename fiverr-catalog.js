/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE FIVERR A-TO-Z SERVICES ENCYCLOPEDIA (v5.6)
 * All 10 Official Fiverr Master Categories & 80+ Sub-Services in Clear Bengali:
 *  - Full description, exact deliverables, required tools/skills,
 *    realistic USD & BDT (৳) 3-tier pricing, demand level, learning time,
 *    live search/filter, and 1-Click "Create Gig in this Category" launcher!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const FIVERR_CATEGORIES = [
    {
      id: "cat_prog",
      icon: "💻",
      title: "১. প্রোগ্রামিং ও টেকনোলজি (Programming & Tech)",
      gigCategory: "Web Development",
      demand: "🔥 সর্বোচ্চ আয় (High Ticket)",
      avgUsd: [50, 1500],
      learnTime: "২–৬ মাস",
      summary: "ওয়েবসাইট, মোবাইল অ্যাপ, ই-কমার্স স্টোর, বাগ ফিক্সিং, API/পেমেন্ট গেটওয়ে ও SaaS সফটওয়্যার তৈরি — ফাইভারে সবচেয়ে বেশি টাকার কাজ।",
      tools: ["HTML/CSS/JS", "React / Next.js", "WordPress / Shopify", "PHP / Laravel", "Python / Node.js", "Flutter", "MySQL / PostgreSQL"],
      services: [
        { name: "WordPress ওয়েবসাইট ও WooCommerce স্টোর", detail: "বিজনেস, ব্লগ, নিউজ ও ই-কমার্স সাইট ডিজাইন + স্পিড অপটিমাইজেশন।", price: "$50 – $500 (৳৬,০০০ – ৳৬০,০০০)" },
        { name: "Shopify ড্রপশিপিং ও ই-কমার্স স্টোর", detail: "প্রোডাক্ট রিসার্চ, প্রিমিয়াম থিম কাস্টমাইজেশন ও পেমেন্ট গেটওয়ে সেটআপ।", price: "$80 – $600 (৳৯,৬০০ – ৳৭২,০০০)" },
        { name: "ফুল-স্ট্যাক ওয়েব অ্যাপ / SaaS (React, Next.js, PHP)", detail: "কাস্টম ড্যাশবোর্ড, লগইন সিস্টেম, ডাটাবেজ ও অ্যাডমিন প্যানেল।", price: "$150 – $2,500+ (৳১৮,০০০ – ৳৩,০০,০০০+)" },
        { name: "মোবাইল অ্যাপ ডেভেলপমেন্ট (Android / iOS)", detail: "Flutter বা React Native দিয়ে ই-কমার্স, বুকিং বা ডেলিভারি অ্যাপ।", price: "$200 – $3,000+ (৳২৪,০০০ – ৳৩,৬০,০০০+)" },
        { name: "বিকাশ, নগদ, Stripe, PayPal পেমেন্ট ও API ইন্টিগ্রেশন", detail: "অটো চেকআউট, ওয়েবহুক, এসক্রো ও ইনভয়েস সিস্টেম যুক্ত করা।", price: "$60 – $600 (৳৭,২০০ – ৳৭২,০০০)" },
        { name: "ওয়েবসাইট বাগ ফিক্স, ম্যালওয়্যার রিমুভ ও স্পিড বুস্ট", detail: "স্লো সাইট ফাস্ট করা, হ্যাকড সাইট রিকভার ও সিকিউরিটি সেটআপ।", price: "$25 – $180 (৳৩,০০০ – ৳২১,৬০০)" },
        { name: "পাইথন অটোমেশন, ওয়েব স্ক্র্যাপিং ও টেলিগ্রাম/ডিসকর্ড বট", detail: "ডাটা কালেকশন, অটো পোস্টিং, নোটিফিকেশন ও কাস্টম চ্যাটবট।", price: "$40 – $400 (৳৪,৮০০ – ৳৪৮,০০০)" },
        { name: "ডেভঅপ্স, cPanel, VPS, Cloudflare DNS ও GitHub ডিপ্লয়মেন্ট", detail: "সার্ভার সেটআপ, SSL HTTPS, কাস্টম ডোমেইন DNS (A/CNAME/MX/SPF/DMARC) ও অটো ব্যাকআপ।", price: "$30 – $300 (৳৩,৬০০ – ৳৩৬,০০০)" },
        { name: "ক্লাউডফ্লেয়ার DNS, কাস্টম ডোমেইন বাইন্ডিং ও ইমেইল অথেনটিকেশন (SPF/DKIM/DMARC)", detail: "Cloudflare 1.1.1.1 DNS কনফিগারেশন, GitHub Pages কাস্টম ডোমেইন, SSL ও ইনবক্স ডেলিভারি ফিক্স।", price: "$20 – $150 (৳২,৪০০ – ৳১৮,০০০)" }
      ]
    },
    {
      id: "cat_design",
      icon: "🎨",
      title: "২. গ্রাফিক্স ও ডিজাইন (Graphics & Design)",
      gigCategory: "Portfolio & UI/UX",
      demand: "⚡ সবচেয়ে বেশি অর্ডার (Fast Orders)",
      avgUsd: [15, 450],
      learnTime: "১–৩ মাস",
      summary: "লোগো, ব্র্যান্ডিং, ইউটিউব থাম্বনেইল, সোশ্যাল মিডিয়া পোস্ট, ওয়েবসাইট UI/UX, টি-শার্ট ও প্রোডাক্ট প্যাকেজিং ডিজাইন।",
      tools: ["Adobe Photoshop", "Adobe Illustrator", "Figma", "Canva Pro", "Blender 3D", "InDesign"],
      services: [
        { name: "মিনিমালিস্ট, ৩ডি ও বিজনেস লোগো ডিজাইন", detail: "যেকোনো কোম্পানি, গেমিং টিম বা ব্র্যান্ডের জন্য ইউনিক ভেক্টর লোগো + ব্র্যান্ড গাইড।", price: "$20 – $250 (৳২,৪০০ – ৳৩০,০০০)" },
        { name: "ওয়েবসাইট ও মোবাইল অ্যাপ UI/UX (Figma)", detail: "মডার্ন ল্যান্ডিং পেজ, ড্যাশবোর্ড ও ক্লিকেবল অ্যাপ প্রোটোটাইপ ডিজাইন।", price: "$60 – $800 (৳৭,২০০ – ৳৯৬,০০০)" },
        { name: "ইউটিউব থাম্বনেইল ও সোশ্যাল মিডিয়া পোস্টার", detail: "হাই-CTR ইউটিউব থাম্বনেইল, ফেসবুক/ইনস্টাগ্রাম ব্যানার ও ক্যারোসেল।", price: "$10 – $80 (৳১,২০০ – ৳৯,৬০০)" },
        { name: "টি-শার্ট, মার্চেন্ডাইজ ও প্রিন্ট-অন-ডিমান্ড ডিজাইন", detail: "Merch by Amazon, Teespring ও ব্র্যান্ডের জন্য ট্রেন্ডি টি-শার্ট আর্ট।", price: "$15 – $120 (৳১,৮০০ – ৳১৪,৪০০)" },
        { name: "বুক কভার, ফ্লায়ার, ব্রোশিউর ও বিজনেস কার্ড", detail: "Amazon KDP বুক কভার, মেনু কার্ড, ব্যানার ও প্রিন্ট-রেডি ফাইল।", price: "$20 – $150 (৳২,৪০০ – ৳১৮,০০০)" },
        { name: "ফটো এডিটিং, ব্যাকগ্রাউন্ড রিমুভ ও প্রোডাক্ট রিটাচিং", detail: "ই-কমার্স প্রোডাক্ট ফটো ক্লিনিং, কালার কারেকশন ও মডেল রিটাচ।", price: "$10 – $100 (৳১,২০০ – ৳১২,০০০)" },
        { name: "৩ডি প্রোডাক্ট মডেলিং ও আর্কিটেকচার রেন্ডারিং", detail: "Blender / AutoCAD দিয়ে বাস্তবসম্মত ৩ডি প্রোডাক্ট ও ইন্টেরিয়র ডিজাইন।", price: "$50 – $600 (৳৬,০০০ – ৳৭২,০০০)" }
      ]
    },
    {
      id: "cat_marketing",
      icon: "📈",
      title: "৩. ডিজিটাল মার্কেটিং ও SEO (Digital Marketing)",
      gigCategory: "Web Development",
      demand: "🔥 মাসিক রিকারিং ক্লায়েন্ট",
      avgUsd: [40, 800],
      learnTime: "১–৩ মাস",
      summary: "গুগলে সাইট র‍্যাংক করানো (SEO), ফেসবুক/গুগল অ্যাডস, ইউটিউব চ্যানেল গ্রোথ, ইমেইল মার্কেটিং ও লিড জেনারেশন।",
      tools: ["Google Ads", "Meta Business Suite", "Ahrefs / SEMrush", "Google Analytics 4", "Mailchimp / Klaviyo", "Tag Manager"],
      services: [
        { name: "কমপ্লিট ওয়েবসাইট SEO (On-Page, Off-Page, Technical)", detail: "কীওয়ার্ড রিসার্চ, ব্যাকলিংক, স্কিমা ও গুগল ফার্স্ট পেজে র‍্যাংকিং।", price: "$50 – $600/মাস (৳৬,০০০ – ৳৭২,০০০)" },
        { name: "Facebook, Instagram ও TikTok পেইড অ্যাডস", detail: "পিক্সেল ও CAPI সেটআপ, টার্গেটেড সেলস ক্যাম্পেইন ও ROAS বাড়ানো।", price: "$60 – $500 (৳৭,২০০ – ৳৬০,০০০)" },
        { name: "Google Ads (Search, Shopping & YouTube PPC)", detail: "হাই-কনভার্টিং সার্চ অ্যাডস, কনভার্সন ট্র্যাকিং ও ওয়েস্টেড স্পেন্ড কমানো।", price: "$70 – $600 (৳৮,৪০০ – ৳৭২,০০০)" },
        { name: "ইউটিউব চ্যানেল SEO ও অর্গানিক গ্রোথ", detail: "টাইটেল, ট্যাগ, ডেসক্রিপশন অপটিমাইজেশন ও চ্যানেল অডিট।", price: "$25 – $200 (৳৩,০০০ – ৳২৪,০০০)" },
        { name: "সোশ্যাল মিডিয়া ম্যানেজমেন্ট (মাসিক কন্ট্রাক্ট)", detail: "প্রতিদিন কনটেন্ট শিডিউল, হ্যাশট্যাগ ও পেজ গ্রোথ পরিচালনা।", price: "$100 – $800/মাস (৳১২,০০০ – ৳৯৬,০০০)" },
        { name: "ইমেইল মার্কেটিং ও অটোমেশন ফানেল (Klaviyo / Mailchimp)", detail: "অ্যাবান্ডন কার্ট, ওয়েলকাম সিরিজ ও নিউজলেটার ডিজাইন।", price: "$50 – $400 (৳৬,০০০ – ৳৪৮,০০০)" },
        { name: "B2B লিড জেনারেশন (LinkedIn ও ভেরিফায়েড ইমেইল লিস্ট)", detail: "টার্গেটেড কোম্পানির সিইও/ম্যানেজারদের ভেরিফায়েড ইমেইল ও ডাটা।", price: "$20 – $200 (৳২,৪০০ – ৳২৪,০০০)" }
      ]
    },
    {
      id: "cat_video",
      icon: "🎬",
      title: "৪. ভিডিও এডিটিং ও অ্যানিমেশন (Video & Animation)",
      gigCategory: "Video & Design",
      demand: "🔥 ২০২৬-এ সুপার ট্রেন্ডিং",
      avgUsd: [25, 600],
      learnTime: "১–৩ মাস",
      summary: "ইউটিউব ভিডিও, রিলস/শর্টস/টিকটক এডিটিং, মোশন গ্রাফিক্স, লোগো ইন্ট্রো, সাবটাইটেল ও প্রোমো ভিডিও বিজ্ঞাপন।",
      tools: ["Adobe Premiere Pro", "After Effects", "DaVinci Resolve", "CapCut Pro", "Blender"],
      services: [
        { name: "ইউটিউব লং ভিডিও এডিটিং (ভ্লগ, গেমিং, ডকুমেন্টারি)", detail: "কাট, কালার গ্রেডিং, সাউন্ড ডিজাইন, B-Roll ও এঙ্গেজিং এডিট।", price: "$30 – $250 (৳৩,৬০০ – ৳৩০,০০০)" },
        { name: "Reels, TikTok ও YouTube Shorts (ক্যাপশনসহ)", detail: "Alex Hormozi স্টাইল অ্যানিমেটেড ক্যাপশন, ইমোজি ও ফাস্ট পেসিং এডিট।", price: "$15 – $150 (৳১,৮০০ – ৳১৮,০০০)" },
        { name: "প্রোমোশনাল অ্যাডস ও প্রোডাক্ট ভিডিও বিজ্ঞাপন", detail: "ড্রপশিপিং, অ্যাপ বা ব্র্যান্ডের জন্য হাই-কনভার্টিং শর্ট ভিডিও অ্যাড।", price: "$35 – $350 (৳৪,২০০ – ৳৪২,০০০)" },
        { name: "২ডি এক্সপ্লেইনার, হোয়াইটবোর্ড ও লোগো অ্যানিমেশন", detail: "বিজনেস স্টোরি অ্যানিমেশন, ইন্ট্রো/আউট্রো ও মোশন গ্রাফিক্স।", price: "$25 – $400 (৳৩,০০০ – ৳৪৮,০০০)" },
        { name: "সাবটাইটেল, বাংলা/ইংরেজি ক্যাপশন ও SRT ফাইল তৈরি", detail: "যেকোনো ভিডিওতে নিখুঁত টাইমকোডসহ সাবটাইটেল বসানো।", price: "$10 – $60 (৳১,২০০ – ৳৭,২০০)" }
      ]
    },
    {
      id: "cat_ai",
      icon: "🤖",
      title: "৫. এআই সার্ভিস ও অটোমেশন (AI Services)",
      gigCategory: "AI & Automation",
      demand: "🚀 দ্রুত বর্ধনশীল হাই-রেট",
      avgUsd: [50, 1500],
      learnTime: "১–৪ মাস",
      summary: "কাস্টম AI চ্যাটবট, AI এজেন্ট, n8n/Make ওয়ার্কফ্লো অটোমেশন, AI ভিডিও/ইমেজ প্রোডাকশন এবং AI অ্যাপ ডেভেলপমেন্ট।",
      tools: ["Python", "OpenAI / Gemini / Claude API", "n8n / Make / Zapier", "LangChain", "Midjourney / Kling / Runway"],
      services: [
        { name: "কাস্টম AI চ্যাটবট ও কাস্টমার সাপোর্ট এজেন্ট", detail: "ওয়েবসাইট, হোয়াটসঅ্যাপ ও ফেসবুক পেজের জন্য ২৪/৭ অটো রিপ্লাই AI বট।", price: "$80 – $1,000 (৳৯,৬০০ – ৳১,২০,০০০)" },
        { name: "n8n / Make / Zapier বিজনেস ওয়ার্কফ্লো অটোমেশন", detail: "CRM, ইমেইল, Google Sheets ও পেমেন্টের কাজ ১০০% অটোমেটিক করা।", price: "$60 – $800 (৳৭,২০০ – ৳৯৬,০০০)" },
        { name: "AI আর্ট, প্রোডাক্ট ফটোশুট ও AI প্রোমো ভিডিও", detail: "ব্র্যান্ডের জন্য রিয়েলিস্টিক AI মডেল ফটো, পোস্টার ও কমার্শিয়াল ভিডিও।", price: "$25 – $300 (৳৩,০০০ – ৳৩৬,০০০)" },
        { name: "AI কনটেন্ট এডিটিং, হিউম্যানাইজিং ও ফ্যাক্ট-চেকিং", detail: "AI লেখা ন্যাচারাল মানুষের মতো পালিশ ও SEO-ফ্রেন্ডলি করা।", price: "$20 – $150 (৳২,৪০০ – ৳১৮,০০০)" },
        { name: "লোকাল অফলাইন LLM / RAG নলেজবেস সেটআপ", detail: "নিজস্ব PDF/ডাটার ওপর প্রাইভেট অফলাইন AI অ্যাসিস্ট্যান্ট (Hermes / Llama)।", price: "$150 – $1,500 (৳১৮,০০০ – ৳১,৮০,০০০)" }
      ]
    },
    {
      id: "cat_writing",
      icon: "✍️",
      title: "৬. রাইটিং ও ট্রান্সলেশন (Writing & Translation)",
      gigCategory: "Portfolio & UI/UX",
      demand: "✅ সহজ শুরু (Beginner Friendly)",
      avgUsd: [15, 300],
      learnTime: "২ সপ্তাহ – ২ মাস",
      summary: "SEO আর্টিকেল, ইউটিউব স্ক্রিপ্ট, সেলস কপি, প্রফেশনাল সিভি/রিজিউমে, ই-বুক এবং বাংলা↔ইংরেজি/আরবি অনুবাদ।",
      tools: ["Google Docs", "Grammarly", "SurferSEO", "Notion"],
      services: [
        { name: "SEO ব্লগ পোস্ট ও ওয়েবসাইট কনটেন্ট রাইটিং", detail: "গুগলে র‍্যাংক করার উপযোগী রিসার্চড আর্টিকেল ও ল্যান্ডিং পেজ লেখা।", price: "$15 – $150 (৳১,৮০০ – ৳১৮,০০০)" },
        { name: "কপিরাইটিং (সেলস পেজ, অ্যাডস কপি ও ইমেইল)", detail: "বিক্রি বাড়ানোর মতো আকর্ষণীয় বিজ্ঞাপন ও প্রোডাক্ট ডেসক্রিপশন।", price: "$30 – $300 (৳৩,৬০০ – ৳৩৬,০০০)" },
        { name: "ATS-ফ্রেন্ডলি সিভি, রিজিউমে ও কভার লেটার", detail: "চাকরিপ্রার্থীদের জন্য ইন্টারন্যাশনাল স্ট্যান্ডার্ড CV ও LinkedIn প্রোফাইল।", price: "$25 – $150 (৳৩,০০০ – ৳১৮,০০০)" },
        { name: "ইউটিউব ভিডিও স্ক্রিপ্ট ও ই-বুক ঘোস্টরাইটিং", detail: "ফেসলেস ইউটিউব চ্যানেলের স্ক্রিপ্ট ও Amazon KDP বই লেখা।", price: "$20 – $500 (৳২,৪০০ – ৳৬০,০০০)" },
        { name: "বাংলা ↔ ইংরেজি / আরবি / হিন্দি অনুবাদ ও প্রুফরিডিং", detail: "ডকুমেন্ট, অ্যাপ, ওয়েবসাইট ও ভিডিও সাবটাইটেলের নিখুঁত অনুবাদ।", price: "$10 – $120 (৳১,২০০ – ৳১৪,৪০০)" }
      ]
    },
    {
      id: "cat_gaming",
      icon: "🎮",
      title: "৭. গেমিং, ইস্পোর্টস ও ডিসকর্ড (Gaming & Esports)",
      gigCategory: "Gaming & Esports",
      demand: "🔥 গেমারদের জন্য সেরা",
      avgUsd: [20, 400],
      learnTime: "২ সপ্তাহ – ২ মাস",
      summary: "স্ট্রিম ওভারলে, প্রো ডিসকর্ড সার্ভার, গেম ডেভেলপমেন্ট (Unity/Unreal/Roblox), গেমিং কোচিং ও মন্টাজ এডিটিং।",
      tools: ["OBS Studio", "Discord Bots", "Unity / Unreal / Roblox Studio", "Photoshop / After Effects"],
      services: [
        { name: "Twitch / YouTube অ্যানিমেটেড স্ট্রিম ওভারলে ও অ্যালার্ট", detail: "ফেসক্যাম ফ্রেম, ডোনেশন অ্যালার্ট, ব্র্যান্ড লোগো ও স্টার্টিং সিন।", price: "$25 – $220 (৳৩,০০০ – ৳২৬,৪০০)" },
        { name: "প্রফেশনাল ডিসকর্ড সার্ভার ও কাস্টম বট সেটআপ", detail: "রোলস, অটো মডারেশন, ভেরিফিকেশন, টিকেট সিস্টেম ও টুর্নামেন্ট বট।", price: "$20 – $200 (৳২,৪০০ – ৳২৪,০০০)" },
        { name: "২ডি/৩ডি গেম ডেভেলপমেন্ট (Unity / Roblox / HTML5)", detail: "মোবাইল বা ওয়েব গেম তৈরি, ক্যারেক্টার স্ক্রিপ্টিং ও বাগ ফিক্স।", price: "$100 – $1,500+ (৳১২,০০০ – ৳১,৮০,০০০+)" },
        { name: "গেমিং মন্টাজ এডিটিং ও প্রো গেম কোচিং", detail: "Valorant, PUBG, Free Fire, Minecraft মন্টাজ ভিডিও ও লাইভ কোচিং।", price: "$15 – $120 (৳১,৮০০ – ৳১৪,৪০০)" }
      ]
    },
    {
      id: "cat_data",
      icon: "📊",
      title: "৮. ডাটা, এক্সেল ও অ্যানালিটিক্স (Data & Analytics)",
      gigCategory: "Web Development",
      demand: "⚡ নিয়মিত অফিস ও বিজনেস কাজ",
      avgUsd: [20, 500],
      learnTime: "৩ সপ্তাহ – ৩ মাস",
      summary: "ডাটা এন্ট্রি, ওয়েব রিসার্চ, অ্যাডভান্সড এক্সেল/গুগল শিট ফর্মুলা, Power BI ড্যাশবোর্ড এবং ডাটা সায়েন্স।",
      tools: ["Microsoft Excel", "Google Sheets", "Power BI / Looker Studio", "SQL", "Python Pandas"],
      services: [
        { name: "ডাটা এন্ট্রি, কপি-পেস্ট ও PDF থেকে Excel/Word কনভার্সন", detail: "দ্রুত ও ১০০% নির্ভুলভাবে অফিস ডাটা, প্রোডাক্ট লিস্টিং ও ইনভয়েস এন্ট্রি।", price: "$10 – $100 (৳১,২০০ – ৳১২,০০০)" },
        { name: "অ্যাডভান্সড Excel / Google Sheets ড্যাশবোর্ড ও ম্যাক্রো", detail: "অটোমেটেড হিসাব-নিকাশ, ইনভেন্টরি, VBA ম্যাক্রো ও Apps Script।", price: "$30 – $300 (৳৩,৬০০ – ৳৩৬,০০০)" },
        { name: "Power BI / Looker Studio বিজনেস রিপোর্ট", detail: "বিক্রি, লাভ-ক্ষতি ও মার্কেটিং ডাটার ইন্টারেক্টিভ ভিজ্যুয়াল ড্যাশবোর্ড।", price: "$50 – $500 (৳৬,০০০ – ৳৬০,০০০)" },
        { name: "মেশিন লার্নিং ও ডাটা সায়েন্স মডেল (Python)", detail: "ডাটা ক্লিনিং, প্রেডিকশন মডেল ও অ্যানালাইসিস রিপোর্ট।", price: "$80 – $800 (৳৯,৬০০ – ৳৯৬,০০০)" }
      ]
    },
    {
      id: "cat_audio",
      icon: "🎙️",
      title: "৯. মিউজিক ও অডিও (Music & Audio)",
      gigCategory: "Video & Design",
      demand: "🎵 নিশ ও ক্রিয়েটিভ কাজ",
      avgUsd: [15, 300],
      learnTime: "১–২ মাস",
      summary: "ভয়েস ওভার (বাংলা/ইংরেজি), পডকাস্ট এডিটিং, নয়েজ রিমুভাল, বিট মেকিং ও অডিও মিক্সিং-মাস্টারিং।",
      tools: ["Audacity", "Adobe Audition", "FL Studio", "Ableton Live"],
      services: [
        { name: "বাংলা ও ইংরেজি প্রফেশনাল ভয়েস ওভার", detail: "ইউটিউব ভিডিও, বিজ্ঞাপন, অডিওবুক ও ডকুমেন্টারির জন্য পরিষ্কার কণ্ঠ।", price: "$15 – $150 (৳১,৮০০ – ৳১৮,০০০)" },
        { name: "পডকাস্ট এডিটিং ও অডিও নয়েজ রিমুভাল", detail: "ব্যাকগ্রাউন্ড নয়েজ বাদ দেওয়া, ভয়েস ক্লিয়ার করা ও ইন্ট্রো মিউজিক যোগ।", price: "$20 – $120 (৳২,৪০০ – ৳১৪,৪০০)" },
        { name: "মিউজিক প্রোডাকশন, বিটস ও মিক্সিং-মাস্টারিং", detail: "কপিরাইট-ফ্রি ব্যাকগ্রাউন্ড মিউজিক, লো-ফাই বিট ও গান মাস্টারিং।", price: "$30 – $300 (৳৩,৬০০ – ৳৩৬,০০০)" }
      ]
    },
    {
      id: "cat_business",
      icon: "💼",
      title: "১০. বিজনেস, ভার্চুয়াল অ্যাসিস্ট্যান্ট ও ফিন্যান্স (Business)",
      gigCategory: "Payments & FinTech",
      demand: "💼 দীর্ঘমেয়াদী পার্ট-টাইম/ফুল-টাইম",
      avgUsd: [25, 600],
      learnTime: "২ সপ্তাহ – ২ মাস",
      summary: "ভার্চুয়াল অ্যাসিস্ট্যান্ট, ই-কমার্স স্টোর ম্যানেজার, বুককিপিং (QuickBooks/Xero), বিজনেস প্ল্যান ও কাস্টমার সাপোর্ট।",
      tools: ["QuickBooks / Xero", "Notion / ClickUp / Trello", "Shopify / Amazon Seller", "Zendesk / Intercom"],
      services: [
        { name: "ভার্চুয়াল অ্যাসিস্ট্যান্ট (VA) ও অ্যাডমিন সাপোর্ট", detail: "ইমেইল হ্যান্ডলিং, মিটিং শিডিউল, রিসার্চ ও দৈনন্দিন অফিস সাপোর্ট।", price: "$20 – $400/মাস (৳২,৪০০ – ৳৪৮,০০০)" },
        { name: "Amazon / Shopify / eBay স্টোর ম্যানেজমেন্ট", detail: "প্রোডাক্ট আপলোড, অর্ডার ফুলফিলমেন্ট ও কাস্টমার মেসেজ রিপ্লাই।", price: "$50 – $500 (৳৬,০০০ – ৳৬০,০০০)" },
        { name: "অ্যাকাউন্টিং, বুককিপিং (QuickBooks / Xero) ও ট্যাক্স রিপোর্ট", detail: "মাসিক ব্যালেন্স শিট, ইনভয়েস ও ব্যাংক রিকনসিলিয়েশন।", price: "$40 – $450 (৳৪,৮০০ – ৳৫৪,০০০)" },
        { name: "বিজনেস প্ল্যান, মার্কেট রিসার্চ ও পিচ ডেক (PowerPoint)", detail: "স্টার্টআপ ও ইনভেস্টরদের জন্য প্রফেশনাল প্রেজেন্টেশন ও ফিন্যান্সিয়াল প্ল্যান।", price: "$50 – $500 (৳৬,০০০ – ৳৬০,০০০)" }
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  let activeCatFilter = "ALL";
  let searchTerm = "";

  root.createGigFromFiverrIdea = function (catTitle, serviceName, minUsd) {
    const basic = Math.max(10, Number(minUsd) || 30);
    if ($("newGigTitle")) $("newGigTitle").value = `আমি প্রফেশনাল ${serviceName} করে দেব (ফাস্ট ডেলিভারি ও এসক্রো)`;
    if ($("newGigDesc")) $("newGigDesc").value = `${serviceName} — ১০০% প্রফেশনাল মান, রিভিশন এবং নিরাপদ এসক্রো ডেলিভারি।`;
    if ($("newGigCat")) $("newGigCat").value = catTitle;
    if ($("newGigBasic")) $("newGigBasic").value = String(basic);
    if ($("newGigStd")) $("newGigStd").value = String(Math.round(basic * 2.2));
    if ($("newGigPro")) $("newGigPro").value = String(Math.round(basic * 4.5));
    const modal = $("gigModal");
    if (modal) {
      if (!root.state?.user) {
        if (typeof root.showToast === "function") root.showToast("✨ গিগ টেমপ্লেট রেডি হয়েছে! আগে ফ্রি লগইন করে পাবলিশ করুন।");
        $("openAuthBtn")?.click();
      } else {
        modal.classList.remove("hidden");
        if (typeof root.showToast === "function") root.showToast(`✨ "${serviceName}" এর ৩-প্যাকেজ গিগ ফর্ম রেডি!`);
      }
    }
  };

  function renderFiverrCatalog() {
    const grid = $("fiverrCatalogGrid");
    const chipBar = $("fiverrCatChips");
    if (!grid) return;

    if (chipBar && !chipBar.dataset.built) {
      chipBar.dataset.built = "1";
      chipBar.innerHTML =
        `<button class="filter-chip active" type="button" data-fc="ALL">সব ১০ ক্যাটাগরি (৫৫+ কাজ)</button>` +
        FIVERR_CATEGORIES.map((c) =>
          `<button class="filter-chip" type="button" data-fc="${esc(c.id)}">${c.icon} ${esc(c.title.split("(")[0].replace(/^[০-৯]+\.\s*/, "").trim())}</button>`
        ).join("");
      chipBar.querySelectorAll("[data-fc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCatFilter = btn.dataset.fc;
          chipBar.querySelectorAll("[data-fc]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderFiverrCatalog();
        });
      });
    }

    const q = searchTerm.trim().toLowerCase();
    const list = FIVERR_CATEGORIES.filter((c) => {
      if (activeCatFilter !== "ALL" && c.id !== activeCatFilter) return false;
      if (!q) return true;
      const hay = [c.title, c.summary, ...c.tools, ...c.services.flatMap((s) => [s.name, s.detail])].join(" ").toLowerCase();
      return hay.includes(q);
    });

    grid.innerHTML = list.length
      ? list.map((c) => `
          <div class="panel" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <h3 style="margin:0 0 4px;font-size:17px;">${c.icon} ${esc(c.title)}</h3>
                <p class="small muted" style="margin:0;">${esc(c.summary)}</p>
              </div>
              <div class="row-actions" style="gap:6px;">
                <span class="pill pill-green">${esc(c.demand)}</span>
                <span class="pill pill-blue">⏱️ শেখার সময়: ${esc(c.learnTime)}</span>
                <span class="pill">💰 $${c.avgUsd[0]} – $${c.avgUsd[1]}</span>
              </div>
            </div>

            <div class="row-actions" style="gap:6px;">
              <span class="small muted" style="font-weight:700;">🛠️ প্রয়োজনীয় টুলস:</span>
              ${c.tools.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}
            </div>

            <div class="stack-list">
              ${c.services.map((s) => `
                <div class="item-row" style="flex-wrap:wrap;gap:8px;">
                  <div style="flex:1;min-width:220px;">
                    <strong>▸ ${esc(s.name)}</strong>
                    <div class="small muted" style="margin-top:2px;">${esc(s.detail)}</div>
                  </div>
                  <div class="row-actions" style="gap:8px;">
                    <span class="pill pill-green">${esc(s.price)}</span>
                    <button class="btn btn-brand btn-sm" type="button" onclick="createGigFromFiverrIdea('${esc(c.gigCategory)}','${esc(s.name)}',${c.avgUsd[0]})">+ গিগ বানাও</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `).join("")
      : `<div class="panel"><p class="muted small" style="margin:0;">এই নামে কোনো ফাইভার সার্ভিস পাওয়া যায়নি। অন্য শব্দ লিখে খুঁজুন।</p></div>`;
  }

  function init() {
    if ($("fiverrCatalogSearch")) {
      $("fiverrCatalogSearch").addEventListener("input", (e) => {
        searchTerm = e.target.value || "";
        renderFiverrCatalog();
      });
    }
    renderFiverrCatalog();
  }

  root.OmniFiverrCatalog = { categories: FIVERR_CATEGORIES, render: renderFiverrCatalog };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
