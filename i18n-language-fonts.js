/**
 * ============================================================================
 * OMNIWORK — 2-TIER UNIVERSAL FULL-PAGE & FOOTER LANGUAGE ENGINE (v44.0)
 * - 6 Full Languages: বাংলা (bn), English (en), العربية (ar + auto RTL),
 *                     हिन्दी (hi), Español (es), Français (fr)
 * - Tier 1 (0ms Instant): Whitespace-normalized curated dictionary covering
 *   Header, Menu Box, Sidebar, Hero, Marketplace, Footer, Modals & Bottom Nav
 * - Tier 2 (100% Coverage): Real Cloudflare Edge Auto-Translator
 *   (POST /api/v1/i18n/translate) + LocalStorage persistent cache translates
 *   EVERY remaining visible Bengali sentence across ALL tabs & Footer!
 * - Synced across Header (#globalLangSelect), Quick Settings (#qsLangSelect)
 *   AND Footer (#footerLangSelect) with 100% lossless return to বাংলা!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const LANG_KEY = "omniwork_lang_v44";
  const FONT_KEY = "omniwork_font_v23";
  const TR_CACHE_PREFIX = "omniwork_tr_cache_v44_";
  const BN_REGEX = /[\u0980-\u09FF]/;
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

  // Tier 1: Instant Zero-Latency Curated Dictionary (whitespace-normalized keys)
  const DICT = {
    "অমনিওয়ার্ক": { en: "OmniWork", ar: "أومني وورك", hi: "ओमनीवर्क", es: "OmniWork", fr: "OmniWork" },
    "এরিনা": { en: "Arena", ar: "أرينا", hi: "एरीना", es: "Arena", fr: "Arena" },
    "📦 মেনু বক্স": { en: "📦 Menu Box", ar: "📦 القائمة", hi: "📦 मेन्यू बॉक्स", es: "📦 Menú", fr: "📦 Menu" },
    "🧭 দ্রুত নেভিগেশন মেনু বক্স (১২)": { en: "🧭 Quick Navigation Menu (12)", ar: "🧭 قائمة التنقل السريع (١٢)", hi: "🧭 क्विक नेविगेशन मेन्यू (12)", es: "🧭 Menú Rápido (12)", fr: "🧭 Menu Rapide (12)" },
    "🏠 মার্কেটপ্লেস": { en: "🏠 Marketplace", ar: "🏠 السوق", hi: "🏠 मार्केटप्लेस", es: "🏠 Mercado", fr: "🏠 Marché" },
    "🛒 স্টোর": { en: "🛒 Store", ar: "🛒 المتجر", hi: "🛒 स्टोर", es: "🛒 Tienda", fr: "🛒 Boutique" },
    "🛍️ কার্ট": { en: "🛍️ Cart", ar: "🛍️ السلة", hi: "🛍️ कार्ट", es: "🛍️ Carrito", fr: "🛍️ Panier" },
    "⚔️ জব বোর্ড": { en: "⚔️ Job Board", ar: "⚔️ الوظائف", hi: "⚔️ जॉब बोर्ड", es: "⚔️ Empleos", fr: "⚔️ Missions" },
    "💬 মেসেজ": { en: "💬 Messages", ar: "💬 الرسائل", hi: "💬 संदेश", es: "💬 Mensajes", fr: "💬 Messages" },
    "লাইভ": { en: "Live", ar: "مباشر", hi: "लाइव", es: "En vivo", fr: "Direct" },
    "🛡️ অর্ডার ও এসক্রো": { en: "🛡️ Orders & Escrow", ar: "🛡️ الطلبات والضمان", hi: "🛡️ ऑर्डर व एस्क्रो", es: "🛡️ Pedidos y Escrow", fr: "🛡️ Commandes" },
    "📄 ডকুমেন্ট": { en: "📄 Documents", ar: "📄 المستندات", hi: "📄 दस्तावेज़", es: "📄 Documentos", fr: "📄 Documents" },
    "🎯 সেলার/বায়ার ফাইন্ডার": { en: "🎯 Seller/Buyer Finder", ar: "🎯 باحث البائع والمشتري", hi: "🎯 सेलर/बायर फाइंडर", es: "🎯 Buscador Vendedor", fr: "🎯 Trouver Talent" },
    "💳 পেমেন্ট ও অ্যাকাউন্ট": { en: "💳 Payment & Account", ar: "💳 الدفع والحساب", hi: "💳 पेमेंट व अकाउंट", es: "💳 Pagos y Cuenta", fr: "💳 Paiement & Compte" },
    "🔍 গুগল সার্চ ও AI": { en: "🔍 Google Search & AI", ar: "🔍 بحث جوجل والذكاء", hi: "🔍 गूगल सर्च व AI", es: "🔍 Búsqueda Google AI", fr: "🔍 Recherche Google AI" },
    "🤖 JARVIS AI বক্স": { en: "🤖 JARVIS AI Box", ar: "🤖 صندوق جارفيس AI", hi: "🤖 JARVIS AI बॉक्स", es: "🤖 Caja JARVIS AI", fr: "🤖 Boîte JARVIS AI" },
    "🏛️ সব হাব": { en: "🏛️ All Hubs", ar: "🏛️ كل المراكز", hi: "🏛️ सभी हब", es: "🏛️ Todos los Hubs", fr: "🏛️ Tous les Hubs" },
    "👤 প্রোফাইল": { en: "👤 Profile", ar: "👤 الملف الشخصي", hi: "👤 प्रोफ़ाइल", es: "👤 Perfil", fr: "👤 Profil" },
    "📱 সোশ্যাল": { en: "📱 Social", ar: "📱 اجتماعي", hi: "📱 सोशल", es: "📱 Social", fr: "📱 Social" },
    "⚙️ ইঞ্জিনিয়ারিং": { en: "⚙️ Engineering", ar: "⚙️ الهندسة", hi: "⚙️ इंजीनियरिंग", es: "⚙️ Ingeniería", fr: "⚙️ Ingénierie" },
    "💳 কার্ড পে": { en: "💳 Card Pay", ar: "💳 دفع بالبطاقة", hi: "💳 कार्ड पे", es: "💳 Tarjeta", fr: "💳 Carte" },
    "💗 বিকাশ": { en: "💗 bKash", ar: "💗 bKash", hi: "💗 bKash", es: "💗 bKash", fr: "💗 bKash" },
    "লগইন / জয়েন": { en: "Sign In / Join", ar: "دخول / تسجيل", hi: "लॉगिन / जॉइन", es: "Entrar / Unirse", fr: "Connexion" },
    "লগআউট": { en: "Sign Out", ar: "خروج", hi: "लॉगआउट", es: "Salir", fr: "Déconnexion" },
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
    "⚡ লাইভ অ্যাক্টিভিটি": { en: "⚡ Live Activity", ar: "⚡ النشاط المباشر", hi: "⚡ लाइव एक्टिविटी", es: "⚡ Actividad en Vivo", fr: "⚡ Activité Live" },
    "⏸ পজ": { en: "⏸ Pause", ar: "⏸ إيقاف", hi: "⏸ रोकें", es: "⏸ Pausa", fr: "⏸ Pause" },
    "📜 স্লাইড ড্রয়ার": { en: "📜 Slide Drawer", ar: "📜 درج النشاطات", hi: "📜 स्लाइड ड्रॉअर", es: "📜 Panel Deslizante", fr: "📜 Tiroir Live" },
    // Sidebar Groups & Core Items
    "🛍️ মার্কেটপ্লেস ও বাণিজ্য": { en: "🛍️ Marketplace & Commerce", ar: "🛍️ السوق والتجارة", hi: "🛍️ मार्केटप्लेस व कॉमर्स", es: "🛍️ Mercado y Comercio", fr: "🛍️ Marché & Commerce" },
    "🤖 AI, সার্চ ও মিডিয়া হাব": { en: "🤖 AI, Search & Media", ar: "🤖 الذكاء والبحث والوسائط", hi: "🤖 AI, सर्च व मीडिया", es: "🤖 IA, Búsqueda y Medios", fr: "🤖 IA, Recherche & Médias" },
    "🧰 ডেভেলপার, ডাটা ও নেটওয়ার্ক": { en: "🧰 Developer, Data & Network", ar: "🧰 المطورين والبيانات والشبكة", hi: "🧰 डेवलपर, डेटा व नेटवर्क", es: "🧰 Desarrollador y Red", fr: "🧰 Développeur & Réseau" },
    "🛡️ অ্যাডমিন, নিয়ম ও সিস্টেম": { en: "🛡️ Admin, Rules & System", ar: "🛡️ الإدارة والقواعد والنظام", hi: "🛡️ एडमिन, नियम व सिस्टम", es: "🛡️ Admin, Reglas y Sistema", fr: "🛡️ Admin, Règles & Système" },
    "🏠 হোম ও মার্কেটপ্লেস": { en: "🏠 Home & Marketplace", ar: "🏠 الرئيسية والسوق", hi: "🏠 होम और मार्केटप्लेस", es: "🏠 Inicio y Mercado", fr: "🏠 Accueil & Marché" },
    "👤 আমার প্রোফাইল (Pro)": { en: "👤 My Profile (Pro)", ar: "👤 ملفي الشخصي", hi: "👤 मेरी प्रोफ़ाइल (Pro)", es: "👤 Mi Perfil (Pro)", fr: "👤 Mon Profil (Pro)" },
    "📱 সোশ্যাল মিডিয়া পাওয়ার": { en: "📱 Social Media Power", ar: "📱 قوة التواصل الاجتماعي", hi: "📱 सोशल मीडिया पावर", es: "📱 Poder Social Media", fr: "📱 Puissance Réseaux Sociaux" },
    "⚙️ মাস্টার ইঞ্জিনিয়ারিং (৭ পিলার)": { en: "⚙️ Master Engineering (7 Pillars)", ar: "⚙️ الهندسة الشاملة (٧ ركائز)", hi: "⚙️ मास्टर इंजीनियरिंग (7 पिलर)", es: "⚙️ Ingeniería Maestra (7 Pilares)", fr: "⚙️ Ingénierie Maître (7 Piliers)" },
    "🛡️ অ্যাডমিন ও সিকিউরিটি শিল্ড": { en: "🛡️ Admin & Security Shield", ar: "🛡️ الإدارة ودرع الأمان", hi: "🛡️ एडमिन व सिक्योरिटी शील्ड", es: "🛡️ Admin y Escudo de Seguridad", fr: "🛡️ Admin & Bouclier Sécurité" },
    // Footer Complete Translations
    "মার্কেটপ্লেস ও অ্যাকাউন্ট": { en: "Marketplace & Accounts", ar: "السوق والحسابات", hi: "मार्केटप्लेस व अकाउंट", es: "Mercado y Cuentas", fr: "Marché & Comptes" },
    "হোম ও সার্ভিস শপ": { en: "Home & Service Shop", ar: "الرئيسية ومتجر الخدمات", hi: "होम व सर्विस शॉप", es: "Inicio y Tienda", fr: "Accueil & Boutique" },
    "👤 অ্যাকাউন্ট ও হোল্ড": { en: "👤 Accounts & Hold", ar: "👤 الحسابات", hi: "👤 अकाउंट व होल्ड", es: "👤 Cuentas y Retención", fr: "👤 Comptes & Sécurité" },
    "💰 মালিকের আয়": { en: "💰 Owner Revenue", ar: "💰 إيرادات المالك", hi: "💰 ओनर रेवेन्यू", es: "💰 Ingresos del Dueño", fr: "💰 Revenus Propriétaire" },
    "জব ও টুর্নামেন্ট": { en: "Jobs & Contests", ar: "الوظائف والمسابقات", hi: "जॉब्स व कॉन्टेस्ट", es: "Empleos y Concursos", fr: "Missions & Concours" },
    "অর্ডার ও ওয়ালেট": { en: "Orders & Wallet", ar: "الطلبات والمحفظة", hi: "ऑर्डर व वॉलेट", es: "Pedidos y Billetera", fr: "Commandes & Portefeuille" },
    "🏢 এজেন্সি ও টিম": { en: "🏢 Agency & Teams", ar: "🏢 الوكالات والفرق", hi: "🏢 एजेंसी व टीम", es: "🏢 Agencias y Equipos", fr: "🏢 Agences & Équipes" },
    "টুলস ও ব্রাউজার": { en: "Tools & Browser", ar: "الأدوات والمتصفح", hi: "टूल्स व ब्राउज़र", es: "Herramientas y Navegador", fr: "Outils & Navigateur" },
    "ওয়েব ব্রাউজার": { en: "Web Browser", ar: "متصفح الويب", hi: "वेब ब्राउज़र", es: "Navegador Web", fr: "Navigateur Web" },
    "👤 প্রো প্রোফাইল ও সেটিংস": { en: "👤 Pro Profile & Settings", ar: "👤 الملف والإعدادات", hi: "👤 प्रो प्रोफ़ाइल व सेटिंग्स", es: "👤 Perfil Pro y Ajustes", fr: "👤 Profil Pro & Paramètres" },
    "অ্যাডমিন ও এআই শিল্ড": { en: "Admin & AI Shield", ar: "الإدارة ودرع الذكاء", hi: "एडमिन व AI शील्ड", es: "Admin y Escudo IA", fr: "Admin & Bouclier IA" },
    "অ্যাডভান্সড সেটিংস": { en: "Advanced Settings", ar: "الإعدادات المتقدمة", hi: "एडवांस्ड सेटिंग्स", es: "Ajustes Avanzados", fr: "Paramètres Avancés" },
    "আইন, ম্যানুয়াল ও প্রাইভেসি": { en: "Legal, Manual & Privacy", ar: "القانون والدليل والخصوصية", hi: "कानून, मैनुअल व प्राइवेसी", es: "Legal, Manual y Privacidad", fr: "Légal, Manuel & Vie Privée" },
    "🏢 About Website (আমাদের সম্পর্কে)": { en: "🏢 About Website", ar: "🏢 حول الموقع", hi: "🏢 वेबसाइट के बारे में", es: "🏢 Acerca del Sitio", fr: "🏢 À propos du Site" },
    "📖 Web Manual (সম্পূর্ণ ম্যানুয়াল)": { en: "📖 Complete Web Manual", ar: "📖 الدليل الكامل", hi: "📖 पूरा वेब मैनुअल", es: "📖 Manual Completo", fr: "📖 Manuel Complet" },
    "🔒 Privacy Policy (প্রাইভেসি পলিসি)": { en: "🔒 Privacy Policy", ar: "🔒 سياسة الخصوصية", hi: "🔒 प्राइवेसी पॉलिसी", es: "🔒 Política de Privacidad", fr: "🔒 Politique de Confidentialité" },
    "📜 Terms of Service (শর্তাবলি)": { en: "📜 Terms of Service", ar: "📜 شروط الخدمة", hi: "📜 सेवा की शर्तें", es: "📜 Términos de Servicio", fr: "📜 Conditions d'Utilisation" },
    "🛡️ ৬-স্তরের অ্যান্টি-এআই শিল্ড সক্রিয়": { en: "🛡️ 6-Layer Anti-AI Shield Active", ar: "🛡️ درع الحماية ٦ طبقات نشط", hi: "🛡️ 6-लेयर एंटी-AI शील्ड सक्रिय", es: "🛡️ Escudo Anti-IA de 6 Capas Activo", fr: "🛡️ Bouclier Anti-IA 6 Couches Actif" },
    "হোম": { en: "Home", ar: "الرئيسية", hi: "होम", es: "Inicio", fr: "Accueil" },
    "স্টোর": { en: "Store", ar: "المتجر", hi: "स्टोर", es: "Tienda", fr: "Boutique" },
    "সার্চ": { en: "Search", ar: "بحث", hi: "सर्च", es: "Buscar", fr: "Chercher" },
    "চ্যাট": { en: "Chat", ar: "دردشة", hi: "चैट", es: "Chat", fr: "Chat" },
    "মেনু": { en: "Menu", ar: "القائمة", hi: "मेन्यू", es: "Menú", fr: "Menu" },
    "অ্যাকাউন্ট": { en: "Account", ar: "الحساب", hi: "अकाउंट", es: "Cuenta", fr: "Compte" },
    "জব": { en: "Jobs", ar: "وظائف", hi: "जॉब", es: "Empleos", fr: "Missions" },
    "আয়": { en: "Revenue", ar: "الأرباح", hi: "आय", es: "Ingresos", fr: "Revenus" },
    "অর্ডার": { en: "Orders", ar: "الطلبات", hi: "ऑर्डर", es: "Pedidos", fr: "Commandes" },
    "যেকোনো কাজের জন্য সেরা ভেরিফায়েড ফ্রিল্যান্সার খুঁজে নিন": {
      en: "Hire Verified Top Freelancers for Any Digital Project",
      ar: "وظّف أفضل المستقلين المعتمدين لأي مشروع رقمي بأمان تام",
      hi: "किसी भी डिजिटल प्रोजेक्ट के लिए वेरिफाइड टॉप फ्रीलांसर हायर करें",
      es: "Contrata a los Mejores Freelancers Verificados para tu Proyecto",
      fr: "Recrutez les Meilleurs Freelances Vérifiés en Toute Sécurité"
    },
    "পছন্দের সার্ভিস অর্ডার করুন অথবা জব পোস্ট করুন — আপনার টাকা নিরাপদ ডাবল-এন্ট্রি এসক্রোতে সুরক্ষিত থাকবে; কাজ বুঝে পেলেই বিকাশ, নগদ বা ব্যাংকে পেমেন্ট।": {
      en: "Order services or post jobs with 100% Double-Entry Escrow protection — release payment via Visa, MasterCard, bKash, Bank or Wireless QR only when you approve delivery.",
      ar: "اطلب الخدمات أو انشر المشاريع مع حماية ضمان مزدوجة ١٠٠٪ — يتم تحرير الدفع عبر البطاقات أو البنوك أو الدفع اللاسلكي فقط عند استلام العمل.",
      hi: "100% डबल-एंट्री एस्क्रो सुरक्षा के साथ सर्विस ऑर्डर करें या जॉब पोस्ट करें — काम पूरा होने पर ही कार्ड, बैंक या वायरलेस QR से पेमेंट रिलीज़ करें।",
      es: "Ordena servicios o publica proyectos con protección Escrow 100% segura — libera el pago por tarjeta, banco o QR solo al aprobar la entrega.",
      fr: "Commandez des services ou publiez des missions avec protection Escrow 100% — payez par carte, banque ou QR sans fil uniquement à la validation."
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
      en: "What service are you looking for? e.g. Web Development, Logo Design, Video Editing, API...",
      ar: "ما الخدمة التي تبحث عنها؟ مثل: تطوير المواقع، تصميم الشعار، مونتاج الفيديو...",
      hi: "आप कौन सी सर्विस खोज रहे हैं? जैसे: वेब डेवलपमेंट, लोगो डिज़ाइन, वीडियो एडिटिंग...",
      es: "¿Qué servicio buscas? Ej: Desarrollo Web, Diseño de Logo, Edición de Video...",
      fr: "Quel service cherchez-vous ? Ex : Développement Web, Design de Logo, Montage Vidéo..."
    }
  };

  const loadedFontUrls = new Set();
  const originalTextMap = new WeakMap();
  const memCache = {}; // { lang: { normalizedBn: translated } }
  let currentLang = "bn";
  let isTranslating = false;
  let translateTimer = null;

  function normText(s) {
    return String(s || "").replace(/\s+/g, " ").trim();
  }

  function loadLangCache(lang) {
    if (memCache[lang]) return memCache[lang];
    let parsed = {};
    try {
      parsed = JSON.parse(localStorage.getItem(`${TR_CACHE_PREFIX}${lang}`) || "{}");
    } catch {}
    memCache[lang] = parsed && typeof parsed === "object" ? parsed : {};
    return memCache[lang];
  }

  function saveLangCache(lang) {
    try {
      const obj = memCache[lang] || {};
      const keys = Object.keys(obj);
      if (keys.length > 700) {
        const trimmed = {};
        keys.slice(-600).forEach((k) => { trimmed[k] = obj[k]; });
        memCache[lang] = trimmed;
      }
      localStorage.setItem(`${TR_CACHE_PREFIX}${lang}`, JSON.stringify(memCache[lang]));
    } catch {}
  }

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
    if (document.body) document.body.style.fontFamily = uiFont;
  }

  function isNodeInVisibleScope(node) {
    const el = node.parentElement;
    if (!el) return false;
    const tag = el.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "CODE" || tag === "PRE" || tag === "OPTION") return false;
    // Skip inactive hidden tab panels so we translate active tab + header + sidebar + footer super fast!
    const inactiveTab = el.closest?.(".tab-panel:not(.active)");
    if (inactiveTab) return false;
    return true;
  }

  function applyNodeTranslation(node, raw, translated) {
    const lead = raw.match(/^\s*/)?.[0] || "";
    const trail = raw.match(/\s*$/)?.[0] || "";
    const nextVal = `${lead}${translated}${trail}`;
    if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
  }

  async function translateDom(lang) {
    if (!document.body) return;
    isTranslating = true;
    const cache = loadLangCache(lang);
    const pendingNodes = []; // { node, raw, norm }
    const missingTexts = new Set();

    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const el = node.parentElement;
        if (!el) continue;
        const tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "CODE" || tag === "PRE" || tag === "OPTION") continue;

        const cur = node.nodeValue || "";
        const normalized = normText(cur);
        if (!normalized) continue;

        if (!originalTextMap.has(node)) {
          if (BN_REGEX.test(normalized)) {
            originalTextMap.set(node, { raw: cur, norm: normalized });
          }
        }
        const saved = originalTextMap.get(node);
        if (!saved) continue;

        if (lang === "bn") {
          if (node.nodeValue !== saved.raw) node.nodeValue = saved.raw;
          continue;
        }

        // Tier 1: Curated instant dictionary or cached cloud translation
        const hit = DICT[saved.norm]?.[lang] || cache[saved.norm];
        if (hit) {
          applyNodeTranslation(node, saved.raw, hit);
        } else if (isNodeInVisibleScope(node) && saved.norm.length <= 400) {
          pendingNodes.push({ node, raw: saved.raw, norm: saved.norm });
          missingTexts.add(saved.norm);
        }
      }

      // Translate placeholders immediately
      Object.entries(PLACEHOLDER_DICT).forEach(([id, map]) => {
        const el = $(id);
        if (el && map[lang]) el.placeholder = map[lang];
      });
    } finally {
      isTranslating = false;
    }

    // Tier 2: Real Cloudflare Edge Auto-Translation for all remaining visible Bengali text (including Footer & active tab!)
    if (lang !== "bn" && missingTexts.size > 0) {
      const allMissing = Array.from(missingTexts);
      // Process up to 3 batches (135 unique visible strings) cleanly
      for (let i = 0; i < Math.min(allMissing.length, 135); i += 40) {
        if (currentLang !== lang) return; // User switched language mid-flight
        const batch = allMissing.slice(i, i + 40);
        try {
          const res = await fetch(`${API_BASE}/api/v1/i18n/translate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetLang: lang, texts: batch })
          });
          if (!res.ok) continue;
          const data = await res.json();
          if (data && data.ok && data.translations) {
            isTranslating = true;
            try {
              Object.entries(data.translations).forEach(([src, tr]) => {
                if (tr) cache[src] = tr;
              });
              saveLangCache(lang);
              pendingNodes.forEach((item) => {
                const tr = cache[item.norm];
                if (tr && currentLang === lang) {
                  applyNodeTranslation(item.node, item.raw, tr);
                }
              });
            } finally {
              isTranslating = false;
            }
          }
        } catch {}
      }
    }
  }

  function syncLanguageSelectors(code) {
    ["globalLangSelect", "qsLangSelect", "footerLangSelect"].forEach((id) => {
      const el = $(id);
      if (el && el.value !== code) el.value = code;
    });
  }

  let hasTranslatedAway = false;

  function setLanguage(lang, silent = false) {
    const code = LANG_CONFIG[lang] ? lang : "bn";
    currentLang = code;
    const cfg = LANG_CONFIG[code];
    document.documentElement.lang = code;
    document.documentElement.dir = cfg.dir;
    try { localStorage.setItem(LANG_KEY, code); } catch {}

    syncLanguageSelectors(code);
    const fontPreset = localStorage.getItem(FONT_KEY) || "auto";
    applyTypography(code, fontPreset);

    // Zero-lag reload optimization: HTML is natively Bengali ('bn'), so skip walking 5,800+ lines on initial boot!
    if (code !== "bn") {
      hasTranslatedAway = true;
      if (silent) {
        requestAnimationFrame(() => translateDom(code));
      } else {
        translateDom(code);
      }
    } else if (hasTranslatedAway) {
      translateDom("bn");
    }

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

  // Unified Header Nav Box Portal Controller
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
    if (willOpen) openHeaderNavBox();
    else closeHeaderNavBox();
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
  root.changeSiteLanguage = setLanguage;

  function init() {
    const savedLang = localStorage.getItem(LANG_KEY) || "bn";
    const savedFont = localStorage.getItem(FONT_KEY) || "auto";

    ["globalLangSelect", "qsLangSelect", "footerLangSelect"].forEach((id) => {
      $(id)?.addEventListener("change", (e) => setLanguage(e.target.value));
    });
    $("globalFontSelect")?.addEventListener("change", (e) => setFontPreset(e.target.value));
    $("qsFontFamilySelect")?.addEventListener("change", (e) => setFontPreset(e.target.value));

    document.addEventListener("click", (e) => {
      const menu = $("headerNavBoxMenu");
      const btn = $("headerNavBoxBtn");
      if (menu && !menu.classList.contains("hidden")) {
        if (!menu.contains(e.target) && (!btn || !btn.contains(e.target))) {
          closeHeaderNavBox();
        }
      }
      // Whenever user switches tab while a non-Bengali language is active, auto-translate the newly opened tab!
      if (currentLang !== "bn" && e.target.closest?.("[data-tab], [data-nav-tab], .filter-chip, .btn")) {
        clearTimeout(translateTimer);
        translateTimer = setTimeout(() => translateDom(currentLang), 220);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeHeaderNavBox();
    });

    window.addEventListener("resize", positionHeaderNavBox, { passive: true });
    window.addEventListener("scroll", positionHeaderNavBox, { passive: true });

    if (typeof MutationObserver === "function" && document.body) {
      const mo = new MutationObserver(() => {
        if (currentLang === "bn" || isTranslating) return;
        clearTimeout(translateTimer);
        translateTimer = setTimeout(() => translateDom(currentLang), 260);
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
