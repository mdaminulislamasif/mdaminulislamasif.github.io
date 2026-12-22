/**
 * ============================================================================
 * OMNIWORK — GLOBAL LANGUAGE & DYNAMIC FONT SWITCHER ENGINE (v23.0)
 * - 6 Full Languages: বাংলা (bn), English (en), العربية (ar + auto RTL),
 *                     हिन्दी (hi), Español (es), Français (fr)
 * - Dynamic Script-Matched Google Fonts Loader + 6 Live Font Family Presets
 * - Reversible TreeWalker + Keyed DOM Translator (100% lossless back to Bengali!)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const LANG_KEY = "omniwork_lang_v23";
  const FONT_KEY = "omniwork_font_v23";
  const $ = (id) => document.getElementById(id);
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const LANG_CONFIG = {
    bn: {
      name: "🇧🇩 বাংলা",
      dir: "ltr",
      speech: "bn-BD",
      fontUrl: "",
      uiFont: '"Plus Jakarta Sans", "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif',
      displayFont: '"Space Grotesk", "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif'
    },
    en: {
      name: "🇬🇧 English",
      dir: "ltr",
      speech: "en-US",
      fontUrl: "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800&display=swap",
      uiFont: '"Inter", "Plus Jakarta Sans", system-ui, sans-serif',
      displayFont: '"Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif'
    },
    ar: {
      name: "🇸🇦 العربية",
      dir: "rtl",
      speech: "ar-SA",
      fontUrl: "https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Tajawal:wght@500;700&display=swap",
      uiFont: '"Cairo", "Tajawal", system-ui, sans-serif',
      displayFont: '"Cairo", "Space Grotesk", system-ui, sans-serif'
    },
    hi: {
      name: "🇮🇳 हिन्दी",
      dir: "ltr",
      speech: "hi-IN",
      fontUrl: "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@500;600;700;800&family=Poppins:wght@500;600;700&display=swap",
      uiFont: '"Noto Sans Devanagari", "Poppins", system-ui, sans-serif',
      displayFont: '"Poppins", "Noto Sans Devanagari", system-ui, sans-serif'
    },
    es: {
      name: "🇪🇸 Español",
      dir: "ltr",
      speech: "es-ES",
      fontUrl: "https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&display=swap",
      uiFont: '"Outfit", "Plus Jakarta Sans", system-ui, sans-serif',
      displayFont: '"Space Grotesk", "Outfit", system-ui, sans-serif'
    },
    fr: {
      name: "🇫🇷 Français",
      dir: "ltr",
      speech: "fr-FR",
      fontUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700&display=swap",
      uiFont: '"DM Sans", "Plus Jakarta Sans", system-ui, sans-serif',
      displayFont: '"Space Grotesk", "DM Sans", system-ui, sans-serif'
    }
  };

  const FONT_PRESETS = {
    auto: { label: "🔤 অটো (ল্যাঙ্গুয়েজ অনুযায়ী)", url: "", ui: "", display: "" },
    space_modern: {
      label: "⚡ Space Grotesk + Jakarta",
      url: "",
      ui: '"Plus Jakarta Sans", "Hind Siliguri", system-ui, sans-serif',
      display: '"Space Grotesk", "Hind Siliguri", system-ui, sans-serif'
    },
    poppins_clean: {
      label: "✨ Poppins Modern",
      url: "https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&display=swap",
      ui: '"Poppins", "Hind Siliguri", "Noto Sans Bengali", system-ui, sans-serif',
      display: '"Poppins", "Hind Siliguri", system-ui, sans-serif'
    },
    outfit_pro: {
      label: "🎯 Outfit Geometric",
      url: "https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&display=swap",
      ui: '"Outfit", "Hind Siliguri", system-ui, sans-serif',
      display: '"Outfit", "Hind Siliguri", system-ui, sans-serif'
    },
    cairo_bold: {
      label: "🌙 Cairo Bold (Arabic/Global)",
      url: "https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&display=swap",
      ui: '"Cairo", "Hind Siliguri", system-ui, sans-serif',
      display: '"Cairo", "Hind Siliguri", system-ui, sans-serif'
    },
    editorial_serif: {
      label: "📖 Playfair Editorial",
      url: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap",
      ui: '"Plus Jakarta Sans", "Hind Siliguri", system-ui, sans-serif',
      display: '"Playfair Display", "Noto Sans Bengali", Georgia, serif'
    },
    tech_mono: {
      label: "💻 JetBrains Tech Mono",
      url: "",
      ui: '"JetBrains Mono", "Hind Siliguri", monospace',
      display: '"JetBrains Mono", "Hind Siliguri", monospace'
    }
  };

  // Core UI Phrase Dictionary (Bengali source -> en / ar / hi / es / fr)
  const DICT = {
    "মার্কেটপ্লেস": { en: "Marketplace", ar: "السوق", hi: "मार्केटप्लेस", es: "Mercado", fr: "Marché" },
    "জব বোর্ড": { en: "Job Board", ar: "الوظائف", hi: "जॉब बोर्ड", es: "Empleos", fr: "Missions" },
    "অর্ডার ও এসক্রো": { en: "Orders & Escrow", ar: "الطلبات والضمان", hi: "ऑर्डर और एस्क्रो", es: "Pedidos y Escrow", fr: "Commandes" },
    "📄 ডকুমেন্ট": { en: "📄 Documents", ar: "📄 المستندات", hi: "📄 दस्तावेज़", es: "📄 Documentos", fr: "📄 Documents" },
    "🏛️ সব হাব": { en: "🏛️ All Hubs", ar: "🏛️ كل المراكز", hi: "🏛️ सभी हब", es: "🏛️ Todos los Hubs", fr: "🏛️ Tous les Hubs" },
    "💳 কার্ড পে": { en: "💳 Card Pay", ar: "💳 بطاقة دفع", hi: "💳 कार्ड पे", es: "💳 Tarjeta", fr: "💳 Carte" },
    "💗 বিকাশ পে": { en: "💗 bKash Pay", ar: "💗 دفع bKash", hi: "💗 bKash पे", es: "💗 bKash", fr: "💗 bKash" },
    "লগইন / জয়েন": { en: "Sign In / Join", ar: "دخول / تسجيل", hi: "लॉगिन / जॉइन", es: "Entrar / Unirse", fr: "Connexion" },
    "লগআউট": { en: "Sign Out", ar: "خروج", hi: "लॉगआउट", es: "Salir", fr: "Déconnexion" },
    "খুঁজুন": { en: "Search", ar: "بحث", hi: "खोजें", es: "Buscar", fr: "Rechercher" },
    "🛍️ সার্ভিস দেখুন": { en: "🛍️ Browse Services", ar: "🛍️ تصفح الخدمات", hi: "🛍️ सेवाएं देखें", es: "🛍️ Ver Servicios", fr: "🛍️ Services" },
    "➕ গিগ পাবলিশ করুন": { en: "➕ Publish a Gig", ar: "➕ انشر خدمة", hi: "➕ गिग पब्लिश करें", es: "➕ Publicar Gig", fr: "➕ Publier un Gig" },
    "📝 জব পোস্ট করুন": { en: "📝 Post a Job", ar: "📝 انشر وظيفة", hi: "📝 जॉब पोस्ट करें", es: "📝 Publicar Trabajo", fr: "📝 Publier une Offre" },
    "💬 বায়ার↔সেলার মেসেজ": { en: "💬 Buyer↔Seller Chat", ar: "💬 محادثة مباشرة", hi: "💬 बायर↔सेलर चैट", es: "💬 Mensajes", fr: "💬 Messages" },
    "💼 ফ্রিল্যান্সার জয়েন": { en: "💼 Join as Freelancer", ar: "💼 انضم كمستقل", hi: "💼 फ्रीलांसर बनें", es: "💼 Únete Freelancer", fr: "💼 Devenir Freelance" },
    "জনপ্রিয় সার্ভিস ও গিগস": { en: "Featured Services & Gigs", ar: "الخدمات والعروض المميزة", hi: "लोकप्रिय सेवाएं और गिग्स", es: "Servicios y Gigs Destacados", fr: "Services & Gigs Populaires" },
    "+ নতুন সার্ভিস যোগ করুন": { en: "+ Publish New Service", ar: "+ أضف خدمة جديدة", hi: "+ नई सेवा जोड़ें", es: "+ Nuevo Servicio", fr: "+ Nouveau Service" },
    "জনপ্রিয় ক্যাটাগরি": { en: "Popular Categories", ar: "الفئات الشائعة", hi: "लोकप्रिय श्रेणियाँ", es: "Categorías Populares", fr: "Catégories Populaires" },
    "📈 লাইভ মার্কেটপ্লেস গ্রোথ ও রেভিনিউ গ্রাফ": { en: "📈 Live Marketplace Growth & Revenue Graph", ar: "📈 رسم بياني مباشر لنمو السوق والإيرادات", hi: "📈 लाइव मार्केटप्लेस ग्रोथ और रेवेन्यू ग्राफ", es: "📈 Gráfico de Crecimiento e Ingresos", fr: "📈 Croissance & Revenus en Direct" },
    "🍩 রিয়েল-টাইম ডিস্ট্রিবিউশন চার্ট": { en: "🍩 Real-Time Distribution Chart", ar: "🍩 مخطط التوزيع المباشر", hi: "🍩 रियल-टाइम डिस्ट्रीब्यूशन चार्ट", es: "🍩 Gráfico de Distribución", fr: "🍩 Répartition en Temps Réel" },
    "📄 অফিশিয়াল ডকুমেন্ট ও ফাইল আপলোড সেন্টার": { en: "📄 Official Document & File Upload Center", ar: "📄 مركز رفع المستندات والملفات الرسمي", hi: "📄 ऑफिशियल डॉक्यूमेंट और फाइल अपलोड सेंटर", es: "📄 Centro Oficial de Documentos", fr: "📄 Centre Officiel de Documents" },
    "🏛️ সব হাব সেন্টার (২৮টি প্রফেশনাল হাব)": { en: "🏛️ All Hubs Super Center (28 Pro Hubs)", ar: "🏛️ مركز كل المراكز (٢٨ مركزاً احترافياً)", hi: "🏛️ ऑल हब्स सुपर सेंटर (28 प्रो हब्स)", es: "🏛️ Centro de Todos los Hubs (28)", fr: "🏛️ Centre Tous les Hubs (28)" },
    "🌐 লাইভ DNS (1.1.1.1 DoH) ও কাস্টম ডোমেইন সেন্টার": { en: "🌐 Live DNS (1.1.1.1 DoH) & Custom Domain Center", ar: "🌐 مركز DNS المباشر والنطاقات المخصصة", hi: "🌐 लाइव DNS (1.1.1.1 DoH) और डोमेन सेंटर", es: "🌐 Centro DNS 1.1.1.1 y Dominios", fr: "🌐 Centre DNS 1.1.1.1 & Domaines" },
    "🏠 হোম ও মার্কেটপ্লেস": { en: "🏠 Home & Marketplace", ar: "🏠 الرئيسية والسوق", hi: "🏠 होम और मार्केटप्लेस", es: "🏠 Inicio y Mercado", fr: "🏠 Accueil & Marché" },
    "🏛️ সব হাব (২৮টি মাস্টার হাব)": { en: "🏛️ All Hubs (28 Master Hubs)", ar: "🏛️ جميع المراكز (٢٨)", hi: "🏛️ सभी हब्स (28 मास्टर हब्स)", es: "🏛️ Todos los Hubs (28)", fr: "🏛️ Tous les Hubs (28)" },
    "📄 ডকুমেন্ট ও ফাইল সেন্টার": { en: "📄 Documents & Files Center", ar: "📄 مركز المستندات", hi: "📄 डॉक्यूमेंट सेंटर", es: "📄 Centro de Documentos", fr: "📄 Centre Documents" },
    "🌐 লাইভ DNS ও ডোমেইন": { en: "🌐 Live DNS & Domains", ar: "🌐 DNS والنطاقات", hi: "🌐 लाइव DNS और डोमेन", es: "🌐 DNS y Dominios", fr: "🌐 DNS & Domaines" },
    "🪽 হারমাস AI স্টুডিও": { en: "🪽 Hermes AI Studio", ar: "🪽 استوديو هيرميس AI", hi: "🪽 हर्मेस AI स्टूडियो", es: "🪽 Estudio Hermes AI", fr: "🪽 Studio Hermes AI" },
    "👑 ওনার ফুল কন্ট্রোল": { en: "👑 Owner Full Control", ar: "👑 تحكم المالك الكامل", hi: "👑 ओनर फुल कंट्रोल", es: "👑 Control Total Dueño", fr: "👑 Contrôle Propriétaire" },
    "যেকোনো কাজের জন্য সেরা ভেরিফায়েড ফ্রিল্যান্সার খুঁজে নিন": {
      en: "Hire Verified Top Freelancers for Any Digital Project",
      ar: "وظّف أفضل المستقلين المعتمدين لأي مشروع رقمي بأمان تام",
      hi: "किसी भी डिजिटल प्रोजेक्ट के लिए वेरिफाइड टॉप फ्रीलांसर हायर करें",
      es: "Contrata a los Mejores Freelancers Verificados para tu Proyecto",
      fr: "Recrutez les Meilleurs Freelances Vérifiés en Toute Sécurité"
    },
    "পছন্দের সার্ভিস অর্ডার করুন অথবা জব পোস্ট করুন — আপনার টাকা নিরাপদ ডাবল-এন্ট্রি এসক্রোতে সুরক্ষিত থাকবে; কাজ বুঝে পেলেই বিকাশ, নগদ বা ব্যাংকে পেমেন্ট।": {
      en: "Order services or post jobs with 100% Double-Entry Escrow protection — release payment via Visa, MasterCard, bKash, Stripe or Bank only when you approve the delivery.",
      ar: "اطلب الخدمات أو انشر المشاريع مع حماية ضمان مزدوجة ١٠٠٪ — يتم تحرير الدفع عبر Visa أو MasterCard أو bKash أو البنك فقط عند استلام العمل.",
      hi: "100% डबल-एंट्री एस्क्रो सुरक्षा के साथ सर्विस ऑर्डर करें या जॉब पोस्ट करें — काम पूरा होने पर ही Visa, MasterCard, bKash या बैंक से पेमेंट रिलीज़ करें।",
      es: "Ordena servicios o publica proyectos con protección Escrow de doble entrada al 100% — paga con Visa, MasterCard, Stripe o bKash solo al aprobar la entrega.",
      fr: "Commandez des services ou publiez des missions avec protection Escrow 100% sécurisée — libérez le paiement par Visa, MasterCard, Stripe ou Banque uniquement après validation."
    }
  };

  const PLACEHOLDER_DICT = {
    "globalSearch": {
      bn: "সার্ভিস বা জব খুঁজুন...",
      en: "Search services, jobs, DNS or hubs...",
      ar: "ابحث عن خدمات أو وظائف أو DNS...",
      hi: "सर्विस, जॉब, DNS या हब खोजें...",
      es: "Buscar servicios, empleos o DNS...",
      fr: "Rechercher services, missions ou DNS..."
    },
    "heroSearchInput": {
      bn: "কী সার্ভিস খুঁজছেন? যেমন: ওয়েব ডেভেলপমেন্ট, লোগো ডিজাইন, ভিডিও এডিটিং, বিকাশ API...",
      en: "What service are you looking for? e.g. Web Development, Logo Design, Video Editing, DNS...",
      ar: "ما الخدمة التي تبحث عنها؟ مثل: تطوير المواقع، تصميم الشعار، مونتاج الفيديو...",
      hi: "आप कौन सी सर्विस खोज रहे हैं? जैसे: वेब डेवलपमेंट, लोगो डिज़ाइन, वीडियो एडिटिंग...",
      es: "¿Qué servicio buscas? Ej: Desarrollo Web, Diseño de Logo, Edición de Video...",
      fr: "Quel service cherchez-vous ? Ex : Développement Web, Design de Logo, Montage Vidéo..."
    }
  };

  const loadedFontUrls = new Set();
  const originalTextMap = new WeakMap();

  function loadFontStylesheet(url) {
    if (!url || loadedFontUrls.has(url)) return;
    loadedFontUrls.add(url);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
  }

  function applyTypography(lang, fontPreset) {
    const lcfg = LANG_CONFIG[lang] || LANG_CONFIG.bn;
    const fcfg = FONT_PRESETS[fontPreset] || FONT_PRESETS.auto;
    if (lcfg.fontUrl) loadFontStylesheet(lcfg.fontUrl);
    if (fcfg.url) loadFontStylesheet(fcfg.url);

    const uiFont = fontPreset && fontPreset !== "auto" && fcfg.ui ? fcfg.ui : lcfg.uiFont;
    const displayFont = fontPreset && fontPreset !== "auto" && fcfg.display ? fcfg.display : lcfg.displayFont;
    document.documentElement.style.setProperty("--font-ui", uiFont);
    document.documentElement.style.setProperty("--font-display", displayFont);
    document.body.style.fontFamily = uiFont;
  }

  function translateDom(lang) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const parentTag = node.parentElement ? node.parentElement.tagName : "";
      if (parentTag === "SCRIPT" || parentTag === "STYLE" || parentTag === "TEXTAREA" || parentTag === "CODE") continue;
      const cur = node.nodeValue || "";
      const trimmed = cur.trim();
      if (!trimmed) continue;

      if (!originalTextMap.has(node)) {
        if (DICT[trimmed]) originalTextMap.set(node, { raw: cur, key: trimmed });
      }
      const saved = originalTextMap.get(node);
      if (!saved) continue;

      if (lang === "bn") {
        node.nodeValue = saved.raw;
      } else {
        const tr = DICT[saved.key]?.[lang];
        if (tr) {
          const lead = saved.raw.match(/^\s*/)?.[0] || "";
          const trail = saved.raw.match(/\s*$/)?.[0] || "";
          node.nodeValue = `${lead}${tr}${trail}`;
        }
      }
    }

    // Placeholders
    Object.entries(PLACEHOLDER_DICT).forEach(([id, map]) => {
      const el = $(id);
      if (el && map[lang]) el.placeholder = map[lang];
    });
  }

  function setLanguage(lang, silent = false) {
    const code = LANG_CONFIG[lang] ? lang : "bn";
    const cfg = LANG_CONFIG[code];
    document.documentElement.lang = code;
    document.documentElement.dir = cfg.dir;
    try { localStorage.setItem(LANG_KEY, code); } catch {}

    const fontPreset = localStorage.getItem(FONT_KEY) || "auto";
    applyTypography(code, fontPreset);
    translateDom(code);

    window.dispatchEvent(new CustomEvent("omni-language-changed", { detail: { lang: code, dir: cfg.dir, speech: cfg.speech } }));
    if (!silent) toast(`🌍 Language & Fonts switched: ${cfg.name}`);
  }

  function setFontPreset(preset, silent = false) {
    const key = FONT_PRESETS[preset] ? preset : "auto";
    try { localStorage.setItem(FONT_KEY, key); } catch {}
    if ($("globalFontSelect")) $("globalFontSelect").value = key;
    if ($("qsFontFamilySelect")) $("qsFontFamilySelect").value = key;
    const lang = localStorage.getItem(LANG_KEY) || "bn";
    applyTypography(lang, key);
    if (!silent) toast(`🔤 ফন্ট পরিবর্তিত হয়েছে: ${FONT_PRESETS[key].label}`);
  }

  function getLang() {
    return localStorage.getItem(LANG_KEY) || "bn";
  }

  function positionHeaderNavBox() {
    const menu = $("headerNavBoxMenu");
    const btn = $("headerNavBoxBtn");
    if (!menu || !btn || menu.classList.contains("hidden")) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const menuW = Math.min(380, vw - 20);
    const left = Math.max(10, Math.min(rect.left, vw - menuW - 10));
    const top = Math.max(10, Math.min(rect.bottom + 8, vh - 180));
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
  }

  function openHeaderNavBox() {
    const menu = $("headerNavBoxMenu");
    const btn = $("headerNavBoxBtn");
    if (!menu) return;
    menu.classList.remove("hidden");
    if (btn) btn.setAttribute("aria-expanded", "true");
    positionHeaderNavBox();
  }

  function toggleHeaderNavBox(ev) {
    if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
    const menu = $("headerNavBoxMenu");
    const btn = $("headerNavBoxBtn");
    if (!menu) return;
    const willOpen = menu.classList.contains("hidden");
    if (willOpen) {
      openHeaderNavBox();
    } else {
      closeHeaderNavBox();
    }
    if (btn) btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  }

  function closeHeaderNavBox() {
    const menu = $("headerNavBoxMenu");
    const btn = $("headerNavBoxBtn");
    if (menu) menu.classList.add("hidden");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  root.openHeaderNavBox = openHeaderNavBox;
  root.toggleHeaderNavBox = toggleHeaderNavBox;
  root.closeHeaderNavBox = closeHeaderNavBox;

  function init() {
    const savedFont = localStorage.getItem(FONT_KEY) || "auto";

    $("globalFontSelect")?.addEventListener("change", (e) => setFontPreset(e.target.value));
    $("qsFontFamilySelect")?.addEventListener("change", (e) => setFontPreset(e.target.value));

    document.addEventListener("click", (e) => {
      const menu = $("headerNavBoxMenu");
      const btn = $("headerNavBoxBtn");
      if (!menu || menu.classList.contains("hidden")) return;
      if (!menu.contains(e.target) && (!btn || !btn.contains(e.target))) {
        closeHeaderNavBox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeHeaderNavBox();
    });

    window.addEventListener("resize", positionHeaderNavBox, { passive: true });
    window.addEventListener("scroll", positionHeaderNavBox, { passive: true });

    setFontPreset(savedFont, true);
    setLanguage("bn", true);
  }

  root.OmniI18n = {
    setLanguage,
    setFontPreset,
    getLang,
    getSpeechLocale: () => (LANG_CONFIG[getLang()] || LANG_CONFIG.bn).speech,
    LANG_CONFIG,
    FONT_PRESETS
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
