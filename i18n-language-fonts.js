/**
 * ============================================================================
 * OMNIWORK — GLOBAL LANGUAGE & DYNAMIC FONT SWITCHER ENGINE (v38.0)
 * - 6 Full Languages: বাংলা (bn), English (en), العربية (ar + auto RTL),
 *                     हिन्दी (hi), Español (es), Français (fr)
 * - Header (#globalLangSelect) + Quick Settings (#qsLangSelect) synced live
 * - 135+ UI Phrase Dictionary + Debounced MutationObserver for dynamic tabs
 * - Dynamic Script-Matched Google Fonts + 6 Live Font Family Presets
 * - Reversible TreeWalker Translator (100% lossless back to Bengali!)
 * - Unified Header Navigation Box Portal Controller (zero clipping 0px -> ∞)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const LANG_KEY = "omniwork_lang_v38";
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
      displayFont: '"Space Grotesk", "Inter", system-ui, sans-serif'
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

  // Comprehensive UI Phrase Dictionary (Bengali source -> en / ar / hi / es / fr)
  const DICT = {
    // Header & Menu Box
    "📦 মেনু বক্স": { en: "📦 Menu Box", ar: "📦 القائمة", hi: "📦 मेन्यू बॉक्स", es: "📦 Menú", fr: "📦 Menu" },
    "🧭 দ্রুত নেভিগেশন মেনু বক্স (১২)": { en: "🧭 Quick Navigation Menu (12)", ar: "🧭 قائمة التنقل السريع (١٢)", hi: "🧭 क्विक नेविगेशन मेन्यू (12)", es: "🧭 Menú Rápido (12)", fr: "🧭 Menu Rapide (12)" },
    "🏠 মার্কেটপ্লেস": { en: "🏠 Marketplace", ar: "🏠 السوق", hi: "🏠 मार्केटप्लेस", es: "🏠 Mercado", fr: "🏠 Marché" },
    "🛒 স্টোর": { en: "🛒 Store", ar: "🛒 المتجر", hi: "🛒 स्टोर", es: "🛒 Tienda", fr: "🛒 Boutique" },
    "🛍️ কার্ট": { en: "🛍️ Cart", ar: "🛍️ السلة", hi: "🛍️ कार्ट", es: "🛍️ Carrito", fr: "🛍️ Panier" },
    "⚔️ জব বোর্ড": { en: "⚔️ Job Board", ar: "⚔️ الوظائف", hi: "⚔️ जॉब बोर्ड", es: "⚔️ Empleos", fr: "⚔️ Missions" },
    "💬 মেসেজ": { en: "💬 Messages", ar: "💬 الرسائل", hi: "💬 संदेश", es: "💬 Mensajes", fr: "💬 Messages" },
    "🛡️ অর্ডার ও এসক্রো": { en: "🛡️ Orders & Escrow", ar: "🛡️ الطلبات والضمان", hi: "🛡️ ऑर्डर व एस्क्रो", es: "🛡️ Pedidos y Escrow", fr: "🛡️ Commandes" },
    "📄 ডকুমেন্ট": { en: "📄 Documents", ar: "📄 المستندات", hi: "📄 दस्तावेज़", es: "📄 Documentos", fr: "📄 Documents" },
    "🎯 সেলার/বায়ার ফাইন্ডার": { en: "🎯 Seller/Buyer Finder", ar: "🎯 باحث البائع والمشتري", hi: "🎯 सेलर/बायर फाइंडर", es: "🎯 Buscador Vendedor", fr: "🎯 Trouver Talent" },
    "💳 পেমেন্ট ও অ্যাকাউন্ট": { en: "💳 Payment & Account", ar: "💳 الدفع والحساب", hi: "💳 पेमेंट व अकाउंट", es: "💳 Pagos y Cuenta", fr: "💳 Paiement & Compte" },
    "🔍 গুগল সার্চ ও AI": { en: "🔍 Google Search & AI", ar: "🔍 بحث جوجل والذكاء", hi: "🔍 गूगल सर्च व AI", es: "🔍 Búsqueda Google AI", fr: "🔍 Recherche Google AI" },
    "🤖 JARVIS AI বক্স": { en: "🤖 JARVIS AI Box", ar: "🤖 صندوق جارفيس AI", hi: "🤖 JARVIS AI बॉक्स", es: "🤖 Caja JARVIS AI", fr: "🤖 Boîte JARVIS AI" },
    "🏛️ সব হাব": { en: "🏛️ All Hubs", ar: "🏛️ كل المراكز", hi: "🏛️ सभी हब", es: "🏛️ Todos los Hubs", fr: "🏛️ Tous les Hubs" },
    "ℹ️ অ্যাবাউট ও ম্যানুয়াল": { en: "ℹ️ About & Manual", ar: "ℹ️ حول والدليل", hi: "ℹ️ अबाउट व मैनुअल", es: "ℹ️ Acerca y Manual", fr: "ℹ️ À propos & Manuel" },
    "🧩 ওয়ার্কস্পেস অ্যাপস": { en: "🧩 Workspace Apps", ar: "🧩 تطبيقات مساحة العمل", hi: "🧩 वर्कस्पेस ऐप्स", es: "🧩 Apps Workspace", fr: "🧩 Apps Workspace" },
    "💳 কার্ড পে": { en: "💳 Card Pay", ar: "💳 دفع بالبطاقة", hi: "💳 कार्ड पे", es: "💳 Tarjeta", fr: "💳 Carte" },
    "💗 বিকাশ": { en: "💗 bKash", ar: "💗 bKash", hi: "💗 bKash", es: "💗 bKash", fr: "💗 bKash" },
    "💗 বিকাশ পে": { en: "💗 bKash Pay", ar: "💗 دفع bKash", hi: "💗 bKash पे", es: "💗 bKash", fr: "💗 bKash" },
    "লগইন / জয়েন": { en: "Sign In / Join", ar: "دخول / تسجيل", hi: "लॉगिन / जॉइन", es: "Entrar / Unirse", fr: "Connexion" },
    "লগআউট": { en: "Sign Out", ar: "خروج", hi: "लॉगआउट", es: "Salir", fr: "Déconnexion" },
    "মার্কেটপ্লেস": { en: "Marketplace", ar: "السوق", hi: "मार्केटप्लेस", es: "Mercado", fr: "Marché" },
    "জব বোর্ড": { en: "Job Board", ar: "الوظائف", hi: "जॉब बोर्ड", es: "Empleos", fr: "Missions" },
    "অর্ডার ও এসক্রো": { en: "Orders & Escrow", ar: "الطلبات والضمان", hi: "ऑर्डर और एस्क्रो", es: "Pedidos y Escrow", fr: "Commandes" },

    // Sidebar Groups (5 Clean Categories)
    "🛍️ মার্কেটপ্লেস ও বাণিজ্য": { en: "🛍️ Marketplace & Commerce", ar: "🛍️ السوق والتجارة", hi: "🛍️ मार्केटप्लेस व कॉमर्स", es: "🛍️ Mercado y Comercio", fr: "🛍️ Marché & Commerce" },
    "💳 পেমেন্ট ও অ্যাকাউন্ট": { en: "💳 Payments & Accounts", ar: "💳 المدفوعات والحسابات", hi: "💳 पेमेंट व अकाउंट्स", es: "💳 Pagos y Cuentas", fr: "💳 Paiements & Comptes" },
    "🤖 AI, সার্চ ও মিডিয়া হাব": { en: "🤖 AI, Search & Media", ar: "🤖 الذكاء والبحث والوسائط", hi: "🤖 AI, सर्च व मीडिया", es: "🤖 IA, Búsqueda y Medios", fr: "🤖 IA, Recherche & Médias" },
    "🧰 ডেভেলপার, ডাটা ও নেটওয়ার্ক": { en: "🧰 Developer, Data & Network", ar: "🧰 المطورين والبيانات والشبكة", hi: "🧰 डेवलपर, डेटा व नेटवर्क", es: "🧰 Desarrollador y Red", fr: "🧰 Développeur & Réseau" },
    "🛡️ অ্যাডমিন, নিয়ম ও সিস্টেম": { en: "🛡️ Admin, Rules & System", ar: "🛡️ الإدارة والقواعد والنظام", hi: "🛡️ एडमिन, नियम व सिस्टम", es: "🛡️ Admin, Reglas y Sistema", fr: "🛡️ Admin, Règles & Système" },

    // Sidebar Tab Labels
    "🇧🇩 প্রফেশনাল ফ্রিল্যান্স মার্কেটপ্লেস": { en: "🌍 Global Pro Freelance Marketplace", ar: "🌍 سوق العمل الحر الاحترافي العالمي", hi: "🌍 ग्लोबल प्रो फ्रीलांस मार्केटप्लेस", es: "🌍 Mercado Freelance Profesional", fr: "🌍 Place de Marché Freelance Pro" },
    "🏠 হোম ও মার্কেটপ্লেস": { en: "🏠 Home & Marketplace", ar: "🏠 الرئيسية والسوق", hi: "🏠 होम और मार्केटप्लेस", es: "🏠 Inicio y Mercado", fr: "🏠 Accueil & Marché" },
    "🎯 সেলার ও বায়ার ফাইন্ডার": { en: "🎯 Seller & Buyer Finder", ar: "🎯 مكتشف البائع والمشتري", hi: "🎯 सेलर व बायर फाइंडर", es: "🎯 Buscador Vendedor/Comprador", fr: "🎯 Recherche Vendeur/Acheteur" },
    "🛒 Shopify প্রো স্টোর": { en: "🛒 Shopify Pro Store", ar: "🛒 متجر شوبيفاي الاحترافي", hi: "🛒 शॉपिफाई प्रो स्टोर", es: "🛒 Tienda Shopify Pro", fr: "🛒 Boutique Shopify Pro" },
    "⚔️ জব বোর্ড ও প্রজেক্ট": { en: "⚔️ Job Board & Projects", ar: "⚔️ الوظائف والمشاريع", hi: "⚔️ जॉब बोर्ड व प्रोजेक्ट्स", es: "⚔️ Empleos y Proyectos", fr: "⚔️ Missions & Projets" },
    "📚 ফাইভারের সব কাজ (A-to-Z)": { en: "📚 Fiverr Services (A-to-Z)", ar: "📚 خدمات فايفر الشاملة", hi: "📚 फाइवर की सभी सेवाएं", es: "📚 Servicios Fiverr A-Z", fr: "📚 Services Fiverr A-Z" },
    "🛡️ অর্ডার রুম ও এসক্রো": { en: "🛡️ Order Room & Escrow", ar: "🛡️ غرفة الطلبات والضمان", hi: "🛡️ ऑर्डर रूम व एस्क्रो", es: "🛡️ Sala de Pedidos y Escrow", fr: "🛡️ Commandes & Escrow" },
    "💬 মেসেজ ও কন্টাক্ট": { en: "💬 Messages & Contacts", ar: "💬 الرسائل وجهات الاتصال", hi: "💬 संदेश व संपर्क", es: "💬 Mensajes y Contactos", fr: "💬 Messages & Contacts" },
    "💳 পেমেন্ট ও অ্যাকাউন্ট সিস্টেম": { en: "💳 Payment & Account System", ar: "💳 نظام الدفع والحسابات", hi: "💳 पेमेंट व अकाउंट सिस्टम", es: "💳 Sistema de Pagos y Cuenta", fr: "💳 Paiement & Comptes" },
    "👤 অ্যাকাউন্ট ও হোল্ড সেন্টার": { en: "👤 Accounts & Verification", ar: "👤 الحسابات والتحقق", hi: "👤 अकाउंट व वेरिफिकेशन", es: "👤 Cuentas y Verificación", fr: "👤 Comptes & Vérification" },
    "💰 মালিকের আয় ও প্রফিট": { en: "💰 Owner Revenue & Profit", ar: "💰 إيرادات وأرباح المالك", hi: "💰 ओनर रेवेन्यू व प्रॉफिट", es: "💰 Ingresos y Ganancias", fr: "💰 Revenus & Profits" },
    "🎛️ ইউনিফায়েড হাব": { en: "🎛️ Unified Control Hub", ar: "🎛️ المركز الموحد", hi: "🎛️ यूनिफाइड हब", es: "🎛️ Hub Unificado", fr: "🎛️ Hub Unifié" },
    "🔍 গুগল-পাওয়ার সার্চ ও AI": { en: "🔍 Google-Power Search & AI", ar: "🔍 بحث بقوة جوجل و AI", hi: "🔍 गूगल-पावर सर्च व AI", es: "🔍 Búsqueda Google-Power AI", fr: "🔍 Recherche Google-Power AI" },
    "▶️ YouTube-DB ও স্টুডিও": { en: "▶️ YouTube-DB & Studio", ar: "▶️ قاعدة يوتيوب والاستوديو", hi: "▶️ यूट्यूब-DB व स्टूडियो", es: "▶️ YouTube-DB y Estudio", fr: "▶️ YouTube-DB & Studio" },
    "🧩 অ্যাপ মার্কেটপ্লেস (OGB)": { en: "🧩 App Marketplace (OGB)", ar: "🧩 متجر التطبيقات (OGB)", hi: "🧩 ऐप मार्केटप्लेस (OGB)", es: "🧩 Mercado de Apps (OGB)", fr: "🧩 Marché d'Apps (OGB)" },
    "🪽 হারমাস AI স্টুডিও": { en: "🪽 Hermes AI Studio", ar: "🪽 استوديو هيرميس AI", hi: "🪽 हर्मेस AI स्टूडियो", es: "🪽 Estudio Hermes AI", fr: "🪽 Studio Hermes AI" },
    "🤖 JARVIS পাওয়ার বুক": { en: "🤖 JARVIS Power Book", ar: "🤖 كتاب جارفيس للأتمتة", hi: "🤖 JARVIS पावर बुक", es: "🤖 Libro JARVIS AI", fr: "🤖 Livre JARVIS AI" },
    "🏛️ সব হাব (২৮টি মাস্টার হাব)": { en: "🏛️ All Hubs (28 Master Hubs)", ar: "🏛️ كل المراكز (٢٨ مركزاً)", hi: "🏛️ सभी हब्स (28 मास्टर हब)", es: "🏛️ Todos los Hubs (28)", fr: "🏛️ Tous les Hubs (28)" },
    "👤 আমার প্রোফাইল (Pro)": { en: "👤 My Profile (Pro)", ar: "👤 ملفي الشخصي", hi: "👤 मेरी प्रोफ़ाइल (Pro)", es: "👤 Mi Perfil (Pro)", fr: "👤 Mon Profil (Pro)" },
    "👤 প্রোফাইল": { en: "👤 Profile", ar: "👤 الملف الشخصي", hi: "👤 प्रोफ़ाइल", es: "👤 Perfil", fr: "👤 Profil" },
    "📱 সোশ্যাল মিডিয়া পাওয়ার": { en: "📱 Social Media Power", ar: "📱 قوة التواصل الاجتماعي", hi: "📱 सोशल मीडिया पावर", es: "📱 Poder Social Media", fr: "📱 Puissance Réseaux Sociaux" },
    "📱 সোশ্যাল": { en: "📱 Social", ar: "📱 اجتماعي", hi: "📱 सोशल", es: "📱 Social", fr: "📱 Social" },
    "⚙️ মাস্টার ইঞ্জিনিয়ারিং (৭ পিলার)": { en: "⚙️ Master Engineering (7 Pillars)", ar: "⚙️ الهندسة الشاملة (٧ ركائز)", hi: "⚙️ मास्टर इंजीनियरिंग (7 पिलर)", es: "⚙️ Ingeniería Maestra (7 Pilares)", fr: "⚙️ Ingénierie Maître (7 Piliers)" },
    "⚙️ ইঞ্জিনিয়ারিং": { en: "⚙️ Engineering", ar: "⚙️ الهندسة", hi: "⚙️ इंजीनियरिंग", es: "⚙️ Ingeniería", fr: "⚙️ Ingénierie" },
    "📚 লাইব্রেরি ফ্যাক্টরি (SDK)": { en: "📚 Library Factory (SDK)", ar: "📚 مصنع المكتبات (SDK)", hi: "📚 लाइब्रेरी फैक्टरी (SDK)", es: "📚 Fábrica de Librerías", fr: "📚 Usine de Bibliothèques" },
    "🌐 লাইভ DNS ও ডোমেইন": { en: "🌐 Live DNS & Domains", ar: "🌐 DNS المباشر والنطاقات", hi: "🌐 लाइव DNS व डोमेन", es: "🌐 DNS en Vivo y Dominios", fr: "🌐 DNS Live & Domaines" },
    "📄 ডকুমেন্ট ও ফাইল সেন্টার": { en: "📄 Documents & File Center", ar: "📄 مركز المستندات والملفات", hi: "📄 डॉक्यूमेंट व फाइल सेंटर", es: "📄 Centro de Documentos", fr: "📄 Centre de Documents" },
    "🌐 ওয়েব ব্রাউজার": { en: "🌐 Web Browser", ar: "🌐 متصفح الويب", hi: "🌐 वेब ब्राउज़र", es: "🌐 Navegador Web", fr: "🌐 Navigateur Web" },
    "🦈 SQL, Wireshark ও ফরেনসিকস": { en: "🦈 SQL, Wireshark & Forensics", ar: "🦈 SQL وتحليل الشبكة والأدلة", hi: "🦈 SQL, वायरशार्क व फोरेंसिक्स", es: "🦈 SQL, Wireshark y Forense", fr: "🦈 SQL, Wireshark & Forensique" },
    "🎓 স্কিল ট্রি একাডেমি": { en: "🎓 Skill Tree Academy", ar: "🎓 أكاديمية المهارات", hi: "🎓 स्किल ट्री एकेडमी", es: "🎓 Academia Skill Tree", fr: "🎓 Académie Skill Tree" },
    "🏢 এজেন্সি ও ফ্রিল্যান্সার টিম": { en: "🏢 Agency & Freelancer Team", ar: "🏢 الوكالة وفريق المستقلين", hi: "🏢 एजेंसी व फ्रीलांसर टीम", es: "🏢 Agencia y Equipo", fr: "🏢 Agence & Équipe" },
    "👑 ওনার ফুল কন্ট্রোল": { en: "👑 Owner Full Control", ar: "👑 تحكم المالك الكامل", hi: "👑 ओनर फुल कंट्रोल", es: "👑 Control Total Dueño", fr: "👑 Contrôle Propriétaire" },
    "🤖 অ্যাডমিন, শিল্ড ও বট": { en: "🤖 Admin, Shield & Bots", ar: "🤖 الإدارة والدرع والروبوتات", hi: "🤖 एडमिन, शील्ड व बॉट", es: "🤖 Admin, Escudo y Bots", fr: "🤖 Admin, Bouclier & Bots" },
    "🐍 পাইথন বট হাব": { en: "🐍 Python Bot Hub", ar: "🐍 مركز روبوتات بايثون", hi: "🐍 पायथन बॉट हब", es: "🐍 Hub de Bots Python", fr: "🐍 Hub Bots Python" },
    "🚀 ইউজার হোস্টিং ও বাটন": { en: "🚀 User Hosting & Buttons", ar: "🚀 استضافة المستخدمين", hi: "🚀 यूज़र होस्टिंग व बटन", es: "🚀 Hosting de Usuarios", fr: "🚀 Hébergement Utilisateur" },
    "👑 সুপার হোস্টিং (ওনার)": { en: "👑 Super Hosting (Owner)", ar: "👑 الاستضافة الفائقة (المالك)", hi: "👑 सुपर होस्टिंग (ओनर)", es: "👑 Súper Hosting (Dueño)", fr: "👑 Super Hébergement" },
    "📜 অ্যাক্টিভিটি সেন্টার": { en: "📜 Activity Center", ar: "📜 مركز النشاطات", hi: "📜 एक्टिविटी सेंटर", es: "📜 Centro de Actividad", fr: "📜 Centre d'Activité" },
    "📘 নিয়ম ও শেখার গাইড": { en: "📘 Rules & Learning Guide", ar: "📘 القواعد ودليل التعلم", hi: "📘 नियम व लर्निंग गाइड", es: "📘 Reglas y Guía", fr: "📘 Règles & Guide" },
    "📜 অ্যাবাউট, ম্যানুয়াল ও প্রাইভেসি": { en: "📜 About, Manual & Privacy", ar: "📜 حول والدليل والخصوصية", hi: "📜 अबाउट, मैनुअल व प्राइवेसी", es: "📜 Acerca, Manual y Privacidad", fr: "📜 À propos, Manuel & Vie Privée" },
    "⚡ অ্যালগরিদম ল্যাব (প্রো)": { en: "⚡ Algorithm Lab (Pro)", ar: "⚡ مختبر الخوارزميات", hi: "⚡ एल्गोरिथम लैब (प्रो)", es: "⚡ Lab de Algoritmos", fr: "⚡ Lab Algorithmes" },
    "⚡ প্রো টুলস দেখাও": { en: "⚡ Show Pro Tools", ar: "⚡ إظهار أدوات المحترفين", hi: "⚡ प्रो टूल्स दिखाएं", es: "⚡ Mostrar Herramientas Pro", fr: "⚡ Afficher Outils Pro" },

    // Hero, Search & Marketplace Sections
    "খুঁজুন": { en: "Search", ar: "بحث", hi: "खोजें", es: "Buscar", fr: "Rechercher" },
    "🛍️ সার্ভিস দেখুন": { en: "🛍️ Browse Services", ar: "🛍️ تصفح الخدمات", hi: "🛍️ सेवाएं देखें", es: "🛍️ Ver Servicios", fr: "🛍️ Voir Services" },
    "➕ গিগ পাবলিশ করুন": { en: "➕ Publish a Gig", ar: "➕ انشر خدمة", hi: "➕ गिग पब्लिश करें", es: "➕ Publicar Gig", fr: "➕ Publier un Gig" },
    "📝 জব পোস্ট করুন": { en: "📝 Post a Job", ar: "📝 انشر وظيفة", hi: "📝 जॉब पोस्ट करें", es: "📝 Publicar Trabajo", fr: "📝 Publier Offre" },
    "💬 বায়ার↔সেলার মেসেজ": { en: "💬 Buyer↔Seller Chat", ar: "💬 محادثة مباشرة", hi: "💬 बायर↔सेलर चैट", es: "💬 Chat Directo", fr: "💬 Chat Direct" },
    "💼 ফ্রিল্যান্সার জয়েন": { en: "💼 Join as Freelancer", ar: "💼 انضم كمستقل", hi: "💼 फ्रीलांसर बनें", es: "💼 Únete Freelancer", fr: "💼 Devenir Freelance" },
    "🎥 ভিডিও: চালু": { en: "🎥 Video: ON", ar: "🎥 الفيديو: يعمل", hi: "🎥 वीडियो: चालू", es: "🎥 Video: ON", fr: "🎥 Vidéo: ON" },
    "জনপ্রিয় সার্ভিস ও গিগস": { en: "Featured Services & Gigs", ar: "الخدمات والعروض المميزة", hi: "लोकप्रिय सेवाएं और गिग्स", es: "Servicios y Gigs Destacados", fr: "Services & Gigs Populaires" },
    "+ নতুন সার্ভিস যোগ করুন": { en: "+ Publish New Service", ar: "+ أضف خدمة جديدة", hi: "+ नई सेवा जोड़ें", es: "+ Nuevo Servicio", fr: "+ Nouveau Service" },
    "জনপ্রিয় ক্যাটাগরি": { en: "Popular Categories", ar: "الفئات الشائعة", hi: "लोकप्रिय श्रेणियाँ", es: "Categorías Populares", fr: "Catégories Populaires" },
    "📈 লাইভ মার্কেটপ্লেস গ্রোথ ও রেভিনিউ গ্রাফ": { en: "📈 Live Marketplace Growth & Revenue Graph", ar: "📈 رسم بياني لنمو السوق والإيرادات", hi: "📈 लाइव मार्केटप्लेस ग्रोथ व रेवेन्यू ग्राफ", es: "📈 Gráfico de Crecimiento e Ingresos", fr: "📈 Croissance & Revenus en Direct" },
    "🍩 রিয়েল-টাইম ডিস্ট্রিবিউশন চার্ট": { en: "🍩 Real-Time Distribution Chart", ar: "🍩 مخطط التوزيع المباشر", hi: "🍩 रियल-टाइम डिस्ट्रीब्यूशन चार्ट", es: "🍩 Gráfico de Distribución", fr: "🍩 Répartition en Temps Réel" },
    "📄 অফিশিয়াল ডকুমেন্ট ও ফাইল আপলোড সেন্টার": { en: "📄 Official Document & File Upload Center", ar: "📄 مركز رفع المستندات والملفات الرسمي", hi: "📄 ऑफिशियल डॉक्यूमेंट व फाइल अपलोड सेंटर", es: "📄 Centro Oficial de Documentos", fr: "📄 Centre Officiel de Documents" },
    "🏛️ সব হাব সেন্টার (২৮টি প্রফেশনাল হাব)": { en: "🏛️ All Hubs Super Center (28 Pro Hubs)", ar: "🏛️ مركز كل المراكز (٢٨ مركزاً احترافياً)", hi: "🏛️ ऑल हब्स सुपर सेंटर (28 प्रो हब्स)", es: "🏛️ Centro de Todos los Hubs (28)", fr: "🏛️ Centre Tous les Hubs (28)" },
    "🌐 লাইভ DNS (1.1.1.1 DoH) ও কাস্টম ডোমেইন সেন্টার": { en: "🌐 Live DNS (1.1.1.1 DoH) & Custom Domain Center", ar: "🌐 مركز DNS المباشر والنطاقات المخصصة", hi: "🌐 लाइव DNS (1.1.1.1 DoH) व डोमेन सेंटर", es: "🌐 Centro DNS 1.1.1.1 y Dominios", fr: "🌐 Centre DNS 1.1.1.1 & Domaines" },
    "⚡ লাইভ অ্যাক্টিভিটি": { en: "⚡ Live Activity", ar: "⚡ النشاط المباشر", hi: "⚡ लाइव एक्टिविटी", es: "⚡ Actividad en Vivo", fr: "⚡ Activité Live" },
    "⏸ পজ": { en: "⏸ Pause", ar: "⏸ إيقاف", hi: "⏸ रोकें", es: "⏸ Pausa", fr: "⏸ Pause" },
    "📜 স্লাইড ড্রয়ার": { en: "📜 Slide Drawer", ar: "📜 درج النشاطات", hi: "📜 स्लाइड ड्रॉअर", es: "📜 Panel Deslizante", fr: "📜 Tiroir Live" },
    "⚙️ কুইক সেটিংস (তাৎক্ষণিক কন্ট্রোল)": { en: "⚙️ Quick Settings & Tools", ar: "⚙️ الإعدادات والأدوات السريعة", hi: "⚙️ क्विक सेटिंग्स व टूल्स", es: "⚙️ Ajustes Rápidos y Herramientas", fr: "⚙️ Paramètres & Outils Rapides" },
    "সম্পন্ন ✓": { en: "Done ✓", ar: "تم ✓", hi: "पूर्ण ✓", es: "Listo ✓", fr: "Terminé ✓" },
    "🔊 সাউন্ড": { en: "🔊 Sound", ar: "🔊 الصوت", hi: "🔊 साउंड", es: "🔊 Sonido", fr: "🔊 Son" },
    "✉️ কুইক মেইল": { en: "✉️ Quick Mail", ar: "✉️ بريد سريع", hi: "✉️ क्विक मेल", es: "✉️ Correo Rápido", fr: "✉️ Mail Rapide" },
    "💬 ডায়ালগ": { en: "💬 Dialog", ar: "💬 حوار سريع", hi: "💬 डायलॉग", es: "💬 Diálogo", fr: "💬 Dialogue" },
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
    },
    "মার্কেটপ্লেস ও অ্যাকাউন্ট": { en: "Marketplace & Accounts", ar: "السوق والحسابات", hi: "मार्केटप्लेस व अकाउंट", es: "Mercado y Cuentas", fr: "Marché & Comptes" },
    "হোম": { en: "Home", ar: "الرئيسية", hi: "होम", es: "Inicio", fr: "Accueil" },
    "স্টোর": { en: "Store", ar: "المتجر", hi: "स्टोर", es: "Tienda", fr: "Boutique" },
    "সার্চ": { en: "Search", ar: "بحث", hi: "सर्च", es: "Buscar", fr: "Chercher" },
    "চ্যাট": { en: "Chat", ar: "دردشة", hi: "चैट", es: "Chat", fr: "Chat" },
    "মেনু": { en: "Menu", ar: "القائمة", hi: "मेन्यू", es: "Menú", fr: "Menu" }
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
      en: "What service are you looking for? e.g. Web Development, Logo Design, Video Editing, API...",
      ar: "ما الخدمة التي تبحث عنها؟ مثل: تطوير المواقع، تصميم الشعار، مونتاج الفيديو...",
      hi: "आप कौन सी सर्विस खोज रहे हैं? जैसे: वेब डेवलपमेंट, लोगो डिज़ाइन, वीडियो एडिटिंग...",
      es: "¿Qué servicio buscas? Ej: Desarrollo Web, Diseño de Logo, Edición de Video...",
      fr: "Quel service cherchez-vous ? Ex : Développement Web, Design de Logo, Montage Vidéo..."
    }
  };

  const loadedFontUrls = new Set();
  const originalTextMap = new WeakMap();
  let currentLang = "bn";
  let translateTimer = null;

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
      if (parentTag === "SCRIPT" || parentTag === "STYLE" || parentTag === "TEXTAREA" || parentTag === "CODE" || parentTag === "OPTION") continue;
      const cur = node.nodeValue || "";
      const trimmed = cur.trim();
      if (!trimmed) continue;

      if (!originalTextMap.has(node)) {
        if (DICT[trimmed]) originalTextMap.set(node, { raw: cur, key: trimmed });
      }
      const saved = originalTextMap.get(node);
      if (!saved) continue;

      if (lang === "bn") {
        if (node.nodeValue !== saved.raw) node.nodeValue = saved.raw;
      } else {
        const tr = DICT[saved.key]?.[lang];
        if (tr) {
          const lead = saved.raw.match(/^\s*/)?.[0] || "";
          const trail = saved.raw.match(/\s*$/)?.[0] || "";
          const nextVal = `${lead}${tr}${trail}`;
          if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
        }
      }
    }

    Object.entries(PLACEHOLDER_DICT).forEach(([id, map]) => {
      const el = $(id);
      if (el && map[lang]) el.placeholder = map[lang];
    });
  }

  function setLanguage(lang, silent = false) {
    const code = LANG_CONFIG[lang] ? lang : "bn";
    currentLang = code;
    const cfg = LANG_CONFIG[code];
    document.documentElement.lang = code;
    document.documentElement.dir = cfg.dir;
    try { localStorage.setItem(LANG_KEY, code); } catch {}

    if ($("globalLangSelect")) $("globalLangSelect").value = code;
    if ($("qsLangSelect")) $("qsLangSelect").value = code;

    const fontPreset = localStorage.getItem(FONT_KEY) || "auto";
    applyTypography(code, fontPreset);
    translateDom(code);

    window.dispatchEvent(new CustomEvent("omni-language-changed", { detail: { lang: code, dir: cfg.dir, speech: cfg.speech } }));
    if (!silent) toast(`🌐 ভাষা পরিবর্তিত হয়েছে: ${cfg.name}`);
  }

  function setFontPreset(preset, silent = false) {
    const key = FONT_PRESETS[preset] ? preset : "auto";
    try { localStorage.setItem(FONT_KEY, key); } catch {}
    if ($("globalFontSelect")) $("globalFontSelect").value = key;
    if ($("qsFontFamilySelect")) $("qsFontFamilySelect").value = key;
    applyTypography(currentLang, key);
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
    const savedLang = localStorage.getItem(LANG_KEY) || "bn";
    const savedFont = localStorage.getItem(FONT_KEY) || "auto";

    $("globalLangSelect")?.addEventListener("change", (e) => setLanguage(e.target.value));
    $("qsLangSelect")?.addEventListener("change", (e) => setLanguage(e.target.value));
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

    // Auto-translate newly rendered dynamic tabs whenever non-Bengali is active
    if (typeof MutationObserver === "function" && document.body) {
      const mo = new MutationObserver(() => {
        if (currentLang === "bn") return;
        clearTimeout(translateTimer);
        translateTimer = setTimeout(() => translateDom(currentLang), 120);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    setFontPreset(savedFont, true);
    setLanguage(savedLang, true);
  }

  root.OmniI18n = {
    setLanguage,
    setFontPreset,
    getLang,
    translateNow: () => translateDom(currentLang),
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
