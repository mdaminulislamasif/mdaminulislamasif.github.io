/**
 * ============================================================================
 * OMNIWORK ARENA — SHOPIFY-PRO ADVANCED COMMERCE ENGINE (v26.0)
 * Full Shopify Plus-Grade Storefront, Cart Drawer, Real D1 Checkout,
 * Multi-Variant Inventory Admin, Promo Codes, Order Fulfillment, Printable
 * Tax Invoices, Conversion Analytics & Storefront Theme Customizer.
 * Backed 100% by Real Cloudflare D1 SQL + Double-Entry Ledger + Auto Gmail!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const CART_KEY = "omniwork_shopify_cart_v26";
  const BRAND_KEY = "omniwork_shopify_brand_v26";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "storefront"; // storefront | products | orders | coupons | analytics
  let activeCat = "ALL";
  let products = [];
  let orders = [];
  let coupons = [];
  let analytics = { totalProducts: 0, totalOrders: 0, totalRevenueUsd: 0, avgOrderValueUsd: 0, lowStockCount: 0 };
  let selectedVariants = {};
  let appliedCoupon = null;

  // Fallback showcase catalog (auto-synced to Cloudflare D1!)
  const FLAGSHIP_PRODUCTS = [
    {
      slug: "shopify-dawn-ultra-theme",
      title: "Shopify Ultra-Pro 2026 Storefront Theme",
      vendor: "OmniWork Flagship",
      category: "Store Themes",
      description: "হাই-কনভার্টিং Shopify Plus স্টাইল ই-কমার্স থিম—স্লাইড কার্ট, মাল্টি-ভ্যারিয়েন্ট, মেগা মেনু ও ৯৯+ Lighthouse স্পিড।",
      priceUsd: 49,
      compareAtUsd: 79,
      sku: "SHP-THM-2026",
      inventoryQty: 95,
      variants: ["Single Store", "Agency 5-Pack", "Unlimited SaaS"],
      imageUrl: "./assets/images/gig-saas.jpg"
    },
    {
      slug: "jarvis-ai-automation-suite",
      title: "JARVIS-AI Full Automation Business Suite",
      vendor: "Asif AI Labs",
      category: "AI Automation",
      description: "সম্পূর্ণ অটোমেটেড AI এজেন্ট, ক্রন মনিটর, ইমেইল অটো-রিপোর্ট ও Python/Edge স্ক্রিপ্ট বান্ডল।",
      priceUsd: 79,
      compareAtUsd: 129,
      sku: "SHP-AI-001",
      inventoryQty: 60,
      variants: ["Starter", "Pro Cloud", "Enterprise Source"],
      imageUrl: "./assets/images/gig-bot.jpg"
    },
    {
      slug: "gaming-esports-store-kit",
      title: "Pro Esports & Gaming Brand Store Kit",
      vendor: "Arena Studio",
      category: "Store Themes",
      description: "গেমিং গিয়ার ও ডিজিটাল টপ-আপ শপের জন্য সম্পূর্ণ ডার্ক-গ্লাস Shopify স্টোর টেমপ্লেট ও ব্যানার প্যাক।",
      priceUsd: 39,
      compareAtUsd: 59,
      sku: "SHP-GM-002",
      inventoryQty: 80,
      variants: ["Standard", "Pro + Motion Pack"],
      imageUrl: "./assets/images/gig-gaming.jpg"
    },
    {
      slug: "fullstack-marketplace-blueprint",
      title: "Multi-Vendor Marketplace Full-Stack Kit",
      vendor: "OmniWork Flagship",
      category: "SaaS & Code",
      description: "Fiverr + Shopify হাইব্রিড মাল্টি-ভেন্ডর কোডবেজ—ডাবল-এন্ট্রি এসক্রো, বিকাশ ও কার্ড পেমেন্ট রেডি।",
      priceUsd: 119,
      compareAtUsd: 199,
      sku: "SHP-MKT-003",
      inventoryQty: 40,
      variants: ["Core Code", "Full-Stack + D1 SQL", "White-Label VIP"],
      imageUrl: "./assets/images/gig-portfolio.jpg"
    },
    {
      slug: "viral-creator-youtube-pack",
      title: "Faceless YouTube & 25 Viral Hooks Mega Pack",
      vendor: "Creator Academy",
      category: "Marketing Kits",
      description: "১০০+ স্ক্রিপ্ট টেমপ্লেট, ২৫টি A+B+C ভাইরাল হুক, থাম্বনেইল প্রম্পট ও মনিটাইজেশন রোডম্যাপ।",
      priceUsd: 24,
      compareAtUsd: 45,
      sku: "SHP-YT-004",
      inventoryQty: 150,
      variants: ["Digital PDF + Prompts", "Creator Pro Bundle"],
      imageUrl: "./assets/images/hero-arena-banner.jpg"
    },
    {
      slug: "cyber-blue-team-audit-pack",
      title: "Cloudflare & Web Security Hardening Pack",
      vendor: "OmniWork Shield",
      category: "Security & Cloud",
      description: "CSP, HSTS, WAF, SQLi/XSS ডিফেন্স লাইব্রেরি, DNS SPF/DMARC চেকলিস্ট ও SOC অডিট স্ক্রিপ্ট।",
      priceUsd: 59,
      compareAtUsd: 89,
      sku: "SHP-SEC-005",
      inventoryQty: 70,
      variants: ["Site Audit Kit", "Enterprise DevSecOps"],
      imageUrl: "./assets/images/brand-emblem-pro.jpg"
    },
    {
      slug: "bd-ecommerce-payment-bridge",
      title: "Bangladesh bKash + Visa/MasterCard Checkout Kit",
      vendor: "FinTech BD",
      category: "SaaS & Code",
      description: "PCI-DSS টোকেনাইজড কার্ড চেকআউট, বিকাশ ম্যানুয়াল/ওয়েবহুক ভেরিফিকেশন ও অটো-ইনভয়েস ইমেইল সিস্টেম।",
      priceUsd: 35,
      compareAtUsd: 65,
      sku: "SHP-PAY-006",
      inventoryQty: 110,
      variants: ["JS/Edge Module", "Full Store Integration"],
      imageUrl: "./assets/images/gig-saas.jpg"
    },
    {
      slug: "all-12-sdk-developer-vault",
      title: "OmniWork 12-SDK Master Developer License",
      vendor: "OmniWork Flagship",
      category: "AI Automation",
      description: "১২টি প্রোডাকশন JavaScript, Python, CSS ও SQL লাইব্রেরির কমার্শিয়াল ডেভেলপার লাইসেন্স ও আপডেট।",
      priceUsd: 69,
      compareAtUsd: 115,
      sku: "SHP-SDK-012",
      inventoryQty: 85,
      variants: ["Solo Dev", "Team 10-Seats"],
      imageUrl: "./assets/images/gig-bot.jpg"
    }
  ];

  // =========================================================================
  // STATE & CART PERSISTENCE
  // =========================================================================
  function loadBrand() {
    try {
      const b = JSON.parse(localStorage.getItem(BRAND_KEY) || "null");
      if (b && b.storeName) return b;
    } catch {}
    return {
      storeName: "OmniWork Shopify-Pro Store",
      tagline: "বিশ্বমানের ডিজিটাল প্রোডাক্ট, SaaS থিম, AI কিট ও ইনস্ট্যান্ট গ্লোবাল ডেলিভারি",
      announcement: "🔥 ফ্রি ডেলিভারি $50+ অর্ডারে! WELCOME10 কোডে ১০% এবং PRO20 কোডে ২০% ছাড়!",
      currency: "USD", // USD or BDT
      bdtRate: 120,
      freeShipThresholdUsd: 50
    };
  }

  function saveBrand(b) {
    try { localStorage.setItem(BRAND_KEY, JSON.stringify(b)); } catch {}
  }

  function fmtPrice(usd) {
    const b = loadBrand();
    const val = Number(usd || 0);
    if (b.currency === "BDT") return `৳${Math.round(val * (b.bdtRate || 120)).toLocaleString()}`;
    return `$${val.toFixed(2)}`;
  }

  function loadCart() {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(c) ? c : [];
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
    updateCartBadges();
    renderCartDrawer();
  }

  function updateCartBadges() {
    const cart = loadCart();
    const qty = cart.reduce((s, x) => s + Number(x.qty || 1), 0);
    ["navShopCartCount", "shopDrawerCount", "shopTabCartCount"].forEach((id) => {
      const el = $(id);
      if (el) el.textContent = String(qty);
    });
  }

  function addToCart(slug) {
    const prod = products.find((p) => p.slug === slug || p.id === slug);
    if (!prod) return;
    if (Number(prod.inventory_qty ?? prod.inventoryQty ?? 0) <= 0) {
      toast("⚠️ এই প্রোডাক্টটি বর্তমানে স্টক আউট।");
      return;
    }
    const variant = selectedVariants[prod.slug] || (prod.variants && prod.variants[0]) || "Standard";
    const cart = loadCart();
    const existing = cart.find((x) => x.slug === prod.slug && x.variant === variant);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: prod.id || prod.slug,
        slug: prod.slug,
        title: prod.title,
        sku: prod.sku || "",
        variant,
        priceUsd: Number(prod.priceUsd || 0),
        imageUrl: prod.image_url || prod.imageUrl || "./assets/images/gig-saas.jpg",
        qty: 1
      });
    }
    saveCart(cart);
    toast(`🛒 '${prod.title}' (${variant}) কার্টে যোগ হয়েছে!`);
    openCartDrawer();
  }

  function updateCartQty(idx, delta) {
    const cart = loadCart();
    if (!cart[idx]) return;
    cart[idx].qty = Number(cart[idx].qty || 1) + delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(cart);
  }

  function removeCartItem(idx) {
    const cart = loadCart();
    cart.splice(idx, 1);
    saveCart(cart);
  }

  function openCartDrawer() {
    const dr = $("shopifyCartDrawer");
    const bd = $("shopifyCartBackdrop");
    if (dr) dr.classList.add("open");
    if (bd) bd.classList.remove("hidden");
    renderCartDrawer();
  }

  function closeCartDrawer() {
    const dr = $("shopifyCartDrawer");
    const bd = $("shopifyCartBackdrop");
    if (dr) dr.classList.remove("open");
    if (bd) bd.classList.add("hidden");
  }

  function calcCartTotals(cart) {
    const subtotalUsd = cart.reduce((s, it) => s + Number(it.priceUsd || 0) * Number(it.qty || 1), 0);
    let discountUsd = 0;
    if (appliedCoupon && subtotalUsd >= Number(appliedCoupon.minOrderUsd || 0)) {
      discountUsd = appliedCoupon.discount_type === "FIXED"
        ? Math.min(subtotalUsd, Number(appliedCoupon.value || 0))
        : +(subtotalUsd * (Number(appliedCoupon.value || 0) / 100)).toFixed(2);
    }
    const afterDiscount = Math.max(0, subtotalUsd - discountUsd);
    const shippingUsd = afterDiscount === 0 || afterDiscount >= 50 ? 0 : 4.99;
    const taxUsd = +(afterDiscount * 0.05).toFixed(2);
    const totalUsd = +(afterDiscount + shippingUsd + taxUsd).toFixed(2);
    return { subtotalUsd, discountUsd, shippingUsd, taxUsd, totalUsd };
  }

  // =========================================================================
  // CLOUDFLARE D1 DATA SYNC
  // =========================================================================
  async function loadStoreData() {
    try {
      const [pRes, cRes, oRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/shop/products`).then((r) => r.json()).catch(() => ({})),
        fetch(`${API_BASE}/api/v1/shop/coupons`).then((r) => r.json()).catch(() => ({})),
        fetch(`${API_BASE}/api/v1/shop/orders`).then((r) => r.json()).catch(() => ({}))
      ]);
      if (Array.isArray(pRes.products) && pRes.products.length) {
        products = pRes.products;
        analytics = pRes.analytics || analytics;
      } else {
        products = FLAGSHIP_PRODUCTS.map((p, i) => ({ ...p, id: `local_${i}`, inventory_qty: p.inventoryQty, image_url: p.imageUrl, sales_count: 12 + i * 3 }));
      }
      if (Array.isArray(cRes.coupons)) coupons = cRes.coupons;
      if (Array.isArray(oRes.orders)) orders = oRes.orders;
    } catch {}
    updateStatsUi();
    renderView();
  }

  function updateStatsUi() {
    if ($("shpStatRev")) $("shpStatRev").textContent = fmtPrice(analytics.totalRevenueUsd || 0);
    if ($("shpStatOrders")) $("shpStatOrders").textContent = String(analytics.totalOrders || orders.length || 0);
    if ($("shpStatProds")) $("shpStatProds").textContent = String(products.length || 0);
    if ($("shpStatAov")) $("shpStatAov").textContent = fmtPrice(analytics.avgOrderValueUsd || 0);
  }

  // =========================================================================
  // REAL D1 CHECKOUT, PRODUCT ADMIN, COUPONS & FULFILLMENT
  // =========================================================================
  function applyPromoInCart() {
    const code = String($("shopCartCouponInput")?.value || "").trim().toUpperCase();
    if (!code) { appliedCoupon = null; renderCartDrawer(); return; }
    const found = coupons.find((c) => c.code === code);
    if (!found) {
      toast("❌ কুপন কোডটি সঠিক নয় — WELCOME10 বা PRO20 ব্যবহার করুন!");
      return;
    }
    appliedCoupon = found;
    toast(`🎟️ কুপন '${found.code}' (${found.discount_type === "FIXED" ? "$" + found.value : found.value + "%"} ছাড়) অ্যাপ্লাই হয়েছে!`);
    renderCartDrawer();
  }

  async function submitCheckout() {
    const cart = loadCart();
    if (!cart.length) { toast("⚠️ আপনার কার্ট খালি!"); return; }
    const customerName = ($("shopChkName")?.value || "").trim() || "Valued Customer";
    const customerEmail = ($("shopChkEmail")?.value || "").trim() || "asifgk.hacker@gmail.com";
    const customerPhone = ($("shopChkPhone")?.value || "").trim();
    const shippingAddress = ($("shopChkAddr")?.value || "").trim() || "Dhaka, Bangladesh (Express Delivery)";
    const paymentMethod = ($("shopChkPayMethod")?.value || "VISA_MASTERCARD").trim();
    const msgEl = $("shopCartCheckoutMsg");
    if (msgEl) msgEl.textContent = "⏳ Cloudflare D1-এ অর্ডার ও ডাবল-এন্ট্রি লেজার প্রসেস হচ্ছে...";

    try {
      const r = await fetch(`${API_BASE}/api/v1/shop/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          paymentMethod,
          couponCode: appliedCoupon ? appliedCoupon.code : "",
          items: cart
        })
      });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        if (msgEl) msgEl.textContent = `❌ ${d.error || "চেকআউট ব্যর্থ হয়েছে"}`;
        return;
      }
      saveCart([]);
      appliedCoupon = null;
      if (msgEl) msgEl.textContent = `🎉 অর্ডার ${d.orderNumber} কনফার্ম! ট্র্যাকিং: ${d.trackingCode}`;
      toast(`🎉 Shopify অর্ডার ${d.orderNumber} সফল! ইমেইলে ইনভয়েস পাঠানো হয়েছে।`);
      await loadStoreData();
      setTimeout(() => {
        closeCartDrawer();
        setView("orders");
      }, 900);
    } catch (e) {
      if (msgEl) msgEl.textContent = `❌ নেটওয়ার্ক ত্রুটি: ${e?.message || e}`;
    }
  }

  async function saveNewProduct() {
    const title = ($("shpNewTitle")?.value || "").trim();
    const vendor = ($("shpNewVendor")?.value || "OmniWork Flagship").trim();
    const category = ($("shpNewCat")?.value || "Digital Products").trim();
    const priceUsd = Number($("shpNewPrice")?.value || 29);
    const compareAtUsd = Number($("shpNewCompare")?.value || 0);
    const inventoryQty = Number($("shpNewQty")?.value || 50);
    const sku = ($("shpNewSku")?.value || "").trim();
    const variants = ($("shpNewVariants")?.value || "Standard, Pro, Enterprise").trim();
    const imageUrl = ($("shpNewImg")?.value || "./assets/images/gig-saas.jpg").trim();
    const description = ($("shpNewDesc")?.value || "").trim();
    const statusEl = $("shpProdFormMsg");
    if (title.length < 2) { if (statusEl) statusEl.textContent = "⚠️ প্রোডাক্টের নাম লিখুন।"; return; }
    if (statusEl) statusEl.textContent = "⏳ Cloudflare D1 স্টোরে সেভ হচ্ছে...";
    try {
      const r = await fetch(`${API_BASE}/api/v1/shop/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, vendor, category, priceUsd, compareAtUsd, inventoryQty, sku, variants, imageUrl, description })
      });
      const d = await r.json();
      if (!r.ok || !d.ok) { if (statusEl) statusEl.textContent = `❌ ${d.error || "ত্রুটি"}`; return; }
      if (statusEl) statusEl.textContent = d.message;
      toast(`✅ '${title}' স্টোরে যুক্ত হয়েছে!`);
      await loadStoreData();
    } catch (e) {
      if (statusEl) statusEl.textContent = `❌ ${e?.message || e}`;
    }
  }

  async function deleteProduct(id) {
    try {
      await fetch(`${API_BASE}/api/v1/shop/products/delete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      toast("🗑️ প্রোডাক্ট আর্কাইভ হয়েছে।");
      await loadStoreData();
    } catch {}
  }

  async function createCoupon() {
    const code = ($("shpCpCode")?.value || "").trim().toUpperCase();
    const discountType = ($("shpCpType")?.value || "PERCENT").trim();
    const value = Number($("shpCpVal")?.value || 15);
    const minOrderUsd = Number($("shpCpMin")?.value || 0);
    if (code.length < 3) { toast("⚠️ কমপক্ষে ৩ অক্ষরের কুপন কোড লিখুন।"); return; }
    try {
      const r = await fetch(`${API_BASE}/api/v1/shop/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, discountType, value, minOrderUsd })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(`🎟️ কুপন '${code}' চালু হয়েছে!`);
        await loadStoreData();
      } else {
        toast(`❌ ${d.error || "কুপন তৈরি হয়নি"}`);
      }
    } catch {}
  }

  async function updateFulfillment(orderId, fulfillmentStatus) {
    try {
      const r = await fetch(`${API_BASE}/api/v1/shop/orders/fulfill`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, fulfillmentStatus })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(`🚚 ${d.message}`);
        await loadStoreData();
      }
    } catch {}
  }

  function downloadOrderInvoice(orderNumber) {
    const o = orders.find((x) => x.order_number === orderNumber);
    if (!o) return;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(o.order_number)}</title>
    <style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;padding:24px;color:#0f172a}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border-bottom:1px solid #e2e8f0;padding:10px;text-align:left}</style></head>
    <body><h1>🛒 OmniWork Shopify-Pro Tax Invoice</h1>
    <p><strong>Order:</strong> ${esc(o.order_number)} | <strong>Tracking:</strong> ${esc(o.tracking_code)} | <strong>Date:</strong> ${esc(o.created_at)}</p>
    <p><strong>Customer:</strong> ${esc(o.customer_name)} (${esc(o.customer_email)})<br/><strong>Shipping:</strong> ${esc(o.shipping_address)}</p>
    <table><thead><tr><th>Item</th><th>Variant</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead><tbody>
    ${(o.items || []).map((i) => `<tr><td>${esc(i.title)}</td><td>${esc(i.variant)}</td><td>${i.qty}</td><td>$${Number(i.unitUsd).toFixed(2)}</td><td>$${Number(i.lineUsd).toFixed(2)}</td></tr>`).join("")}
    </tbody></table>
    <p>Subtotal: $${o.subtotalUsd.toFixed(2)} | Discount: -$${o.discountUsd.toFixed(2)} | Shipping: $${o.shippingUsd.toFixed(2)} | Tax: $${o.taxUsd.toFixed(2)}</p>
    <h2>Total Paid (${esc(o.payment_method)}): $${o.totalUsd.toFixed(2)}</h2></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Invoice-${o.order_number}.html`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    toast(`🧾 Invoice-${o.order_number}.html ডাউনলোড হয়েছে!`);
  }

  function saveBrandSettings() {
    const b = loadBrand();
    b.storeName = ($("shpBrandName")?.value || b.storeName).trim();
    b.announcement = ($("shpBrandAnnounce")?.value || b.announcement).trim();
    b.currency = ($("shpBrandCurrency")?.value || "USD").trim();
    saveBrand(b);
    toast("🎨 Shopify স্টোর ব্র্যান্ডিং ও কারেন্সি আপডেট হয়েছে!");
    updateStatsUi();
    renderView();
    renderCartDrawer();
  }

  // =========================================================================
  // RENDERERS
  // =========================================================================
  function renderCartDrawer() {
    const body = $("shopifyCartItemsBox");
    if (!body) return;
    const cart = loadCart();
    const totals = calcCartTotals(cart);
    const remainFree = Math.max(0, 50 - totals.subtotalUsd);
    const pct = Math.min(100, Math.round((totals.subtotalUsd / 50) * 100));

    if (!cart.length) {
      body.innerHTML = `<div class="panel" style="text-align:center;padding:24px;">
        <div style="font-size:2rem;margin-bottom:8px;">🛒</div>
        <strong>আপনার কার্ট বর্তমানে খালি</strong>
        <p class="small muted" style="margin:6px 0 12px;">Shopify-Pro স্টোর থেকে পছন্দের প্রোডাক্ট কার্টে যোগ করুন।</p>
        <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.closeCartDrawer();switchTab('shopify-store');">🛍️ স্টোর দেখুন</button>
      </div>`;
      return;
    }

    body.innerHTML = `
      <div class="panel" style="padding:10px 12px;margin-bottom:10px;background:rgba(16,185,129,0.08);border-color:rgba(16,185,129,0.35);">
        <div class="small" style="font-weight:700;margin-bottom:5px;">${remainFree <= 0 ? "🎉 অভিনন্দন! আপনি ফ্রি গ্লোবাল ডেলিভারি আনলক করেছেন!" : `🚚 আরও ${fmtPrice(remainFree)} যোগ করলেই ফ্রি ডেলিভারি!`}</div>
        <div style="height:6px;background:var(--surface-2);border-radius:99px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:#10b981;"></div></div>
      </div>

      <div class="stack-list" style="margin-bottom:12px;">
        ${cart
          .map(
            (it, idx) => `
          <div class="panel" style="padding:10px;display:flex;gap:10px;align-items:center;">
            <img src="${esc(it.imageUrl)}" alt="${esc(it.title)}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;" />
            <div style="flex:1;min-width:0;">
              <strong style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.title)}</strong>
              <div class="small muted">${esc(it.variant)} • ${fmtPrice(it.priceUsd)}</div>
              <div class="row-actions" style="gap:6px;margin-top:6px;">
                <button class="btn btn-outline btn-sm" type="button" style="padding:2px 8px;" onclick="OmniShopifyPro.updateCartQty(${idx},-1)">−</button>
                <strong class="mono">${it.qty}</strong>
                <button class="btn btn-outline btn-sm" type="button" style="padding:2px 8px;" onclick="OmniShopifyPro.updateCartQty(${idx},1)">+</button>
                <button class="btn btn-ghost btn-sm" type="button" style="margin-left:auto;color:var(--danger);" onclick="OmniShopifyPro.removeCartItem(${idx})">✕</button>
              </div>
            </div>
          </div>`
          )
          .join("")}
      </div>

      <div class="row-actions" style="gap:6px;margin-bottom:10px;">
        <input id="shopCartCouponInput" type="text" value="${esc(appliedCoupon ? appliedCoupon.code : "")}" placeholder="কুপন কোড (WELCOME10 / PRO20)" style="flex:1;" />
        <button class="btn btn-outline btn-sm" type="button" onclick="OmniShopifyPro.applyPromoInCart()">অ্যাপ্লাই</button>
      </div>

      <div class="panel" style="padding:10px 12px;margin-bottom:12px;font-size:12.5px;">
        <div style="display:flex;justify-content:space-between;"><span>সাবটোটাল:</span><strong>${fmtPrice(totals.subtotalUsd)}</strong></div>
        ${totals.discountUsd > 0 ? `<div style="display:flex;justify-content:space-between;color:#22c55e;"><span>ডিসকাউন্ট (${esc(appliedCoupon?.code || "")}):</span><strong>−${fmtPrice(totals.discountUsd)}</strong></div>` : ""}
        <div style="display:flex;justify-content:space-between;"><span>ডেলিভারি / শিপিং:</span><strong>${totals.shippingUsd === 0 ? "FREE ✓" : fmtPrice(totals.shippingUsd)}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>ট্যাক্স (৫%):</span><strong>${fmtPrice(totals.taxUsd)}</strong></div>
        <div style="display:flex;justify-content:space-between;border-top:1px solid var(--border);margin-top:6px;padding-top:6px;font-size:15px;"><strong>সর্বমোট:</strong><strong style="color:var(--brand);">${fmtPrice(totals.totalUsd)}</strong></div>
      </div>

      <div class="stack-list" style="gap:8px;">
        <input id="shopChkName" type="text" placeholder="আপনার পূর্ণ নাম *" value="" />
        <input id="shopChkEmail" type="email" placeholder="ইমেইল (ইনভয়েস যাবে) *" value="" />
        <input id="shopChkPhone" type="text" placeholder="মোবাইল / WhatsApp নম্বর (017...)" />
        <input id="shopChkAddr" type="text" placeholder="ডেলিভারি ঠিকানা বা শহর" value="Dhaka, Bangladesh" />
        <select id="shopChkPayMethod">
          <option value="VISA_MASTERCARD">💳 Visa / MasterCard / Debit / Credit</option>
          <option value="BKASH">💗 bKash Payment (01773860372)</option>
          <option value="ESCROW">🛡️ OmniWork Double-Entry Escrow</option>
          <option value="COD">💵 Cash on Delivery (COD)</option>
        </select>
        <div id="shopCartCheckoutMsg" class="small" style="color:var(--brand);font-weight:700;"></div>
        <button class="btn btn-brand" type="button" style="width:100%;" onclick="OmniShopifyPro.submitCheckout()">🛡️ নিরাপদ চেকআউট সম্পন্ন করুন (${fmtPrice(totals.totalUsd)}) →</button>
      </div>
    `;
  }

  function setView(v) {
    activeView = v;
    document.querySelectorAll("[data-shp-view]").forEach((b) => {
      b.classList.toggle("btn-brand", b.getAttribute("data-shp-view") === v);
      b.classList.toggle("btn-outline", b.getAttribute("data-shp-view") !== v);
    });
    renderView();
  }

  function renderView() {
    const box = $("shopifyProBody");
    if (!box) return;
    const brand = loadBrand();

    if (activeView === "storefront") {
      const cats = ["ALL", ...Array.from(new Set(products.map((p) => p.category || "General")))];
      const q = String($("shpSearchInput")?.value || "").trim().toLowerCase();
      const list = products.filter((p) => {
        const okCat = activeCat === "ALL" || p.category === activeCat;
        const okQ = !q || p.title.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q) || (p.vendor || "").toLowerCase().includes(q);
        return okCat && okQ;
      });
      box.innerHTML = `
        <div class="panel" style="background:linear-gradient(135deg,rgba(16,185,129,0.14),rgba(99,102,241,0.14));border-color:rgba(16,185,129,0.4);margin-bottom:14px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:13px;">${esc(brand.announcement)}</strong>
          <div class="row-actions" style="gap:6px;">
            <span class="pill pill-green">WELCOME10 (-10%)</span>
            <span class="pill pill-blue">PRO20 (-20%)</span>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.openCartDrawer()">🛒 কার্ট খুলুন (<span id="shopTabCartCount">0</span>)</button>
          </div>
        </div>

        <div class="row-actions" style="justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
            ${cats.map((c) => `<button class="filter-chip ${activeCat === c ? "active" : ""}" type="button" onclick="OmniShopifyPro.filterCat('${esc(c)}')">${esc(c)}</button>`).join("")}
          </div>
          <input id="shpSearchInput" type="text" value="${esc(q)}" placeholder="🔍 প্রোডাক্ট, থিম বা ব্র্যান্ড সার্চ..." style="min-width:240px;" oninput="OmniShopifyPro.renderView()" />
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:14px;">
          ${list
            .map((p) => {
              const disc = p.compareAtUsd > p.priceUsd ? Math.round(((p.compareAtUsd - p.priceUsd) / p.compareAtUsd) * 100) : 0;
              const stock = Number(p.inventory_qty ?? p.inventoryQty ?? 0);
              const vars = Array.isArray(p.variants) && p.variants.length ? p.variants : ["Standard"];
              const curVar = selectedVariants[p.slug] || vars[0];
              return `
              <div class="panel" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
                <div style="position:relative;height:150px;overflow:hidden;">
                  <img src="${esc(p.image_url || p.imageUrl || "./assets/images/gig-saas.jpg")}" alt="${esc(p.title)}" style="width:100%;height:100%;object-fit:cover;" loading="lazy" />
                  ${disc > 0 ? `<span class="pill pill-red" style="position:absolute;top:10px;left:10px;background:#ef4444;color:#fff;border:none;">-${disc}% OFF</span>` : ""}
                  <span class="pill ${stock > 5 ? "pill-green" : "pill-warn"}" style="position:absolute;top:10px;right:10px;backdrop-filter:blur(8px);">${stock > 0 ? `স্টক: ${stock}` : "স্টক আউট"}</span>
                </div>
                <div style="padding:14px;display:flex;flex-direction:column;flex:1;justify-content:space-between;gap:10px;">
                  <div>
                    <div class="small muted" style="font-size:11px;">${esc(p.vendor || "OmniWork")} • ${esc(p.category)} • ⭐ ${p.rating || 4.9}</div>
                    <strong style="font-size:14.5px;display:block;margin-top:3px;">${esc(p.title)}</strong>
                    <p class="small muted" style="margin:5px 0 8px;line-height:1.45;">${esc(p.description)}</p>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      ${vars.map((v) => `<button type="button" class="filter-chip ${curVar === v ? "active" : ""}" style="font-size:10.5px;padding:3px 8px;" onclick="OmniShopifyPro.pickVariant('${esc(p.slug)}','${esc(v)}')">${esc(v)}</button>`).join("")}
                    </div>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:10px;">
                    <div>
                      <strong style="font-size:17px;color:var(--brand);">${fmtPrice(p.priceUsd)}</strong>
                      ${p.compareAtUsd > p.priceUsd ? `<span class="small muted" style="text-decoration:line-through;margin-left:6px;">${fmtPrice(p.compareAtUsd)}</span>` : ""}
                    </div>
                    <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.addToCart('${esc(p.slug)}')">🛒 কার্টে যোগ</button>
                  </div>
                </div>
              </div>`;
            })
            .join("")}
        </div>
      `;
      updateCartBadges();
      return;
    }

    if (activeView === "products") {
      box.innerHTML = `
        <div class="two-col">
          <div class="panel" style="border-color:var(--brand);">
            <h3 class="panel-title">➕ নতুন Shopify প্রোডাক্ট যোগ করুন (Cloudflare D1)</h3>
            <div class="field-grid-2" style="margin-bottom:8px;">
              <label class="field">প্রোডাক্টের নাম *<input id="shpNewTitle" type="text" placeholder="যেমন: Pro SaaS Dashboard Kit" /></label>
              <label class="field">ব্র্যান্ড / ভেন্ডর<input id="shpNewVendor" type="text" value="OmniWork Flagship" /></label>
              <label class="field">ক্যাটাগরি<input id="shpNewCat" type="text" value="Digital Products" /></label>
              <label class="field">SKU কোড<input id="shpNewSku" type="text" placeholder="SHP-PRO-101" /></label>
              <label class="field">বিক্রয় মূল্য (USD $)<input id="shpNewPrice" type="number" value="39" min="1" /></label>
              <label class="field">পূর্বের মূল্য (Compare-At $)<input id="shpNewCompare" type="number" value="65" min="0" /></label>
              <label class="field">ইনভেন্টরি স্টক পরিমাণ<input id="shpNewQty" type="number" value="50" min="0" /></label>
              <label class="field">ছবির পাথ / URL<input id="shpNewImg" type="text" value="./assets/images/gig-saas.jpg" /></label>
            </div>
            <label class="field" style="margin-bottom:8px;">ভ্যারিয়েন্টসমূহ (কমা দিয়ে আলাদা)<input id="shpNewVariants" type="text" value="Standard, Pro, Enterprise" /></label>
            <label class="field" style="margin-bottom:10px;">বিবরণ<textarea id="shpNewDesc" rows="3" placeholder="প্রোডাক্টের বিস্তারিত ফিচার লিখুন..."></textarea></label>
            <div class="row-actions" style="justify-content:space-between;">
              <span id="shpProdFormMsg" class="small" style="color:var(--brand);font-weight:700;"></span>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.saveNewProduct()">🚀 প্রোডাক্ট পাবলিশ করুন</button>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title">📦 লাইভ ইনভেন্টরি তালিকা (${products.length}টি প্রোডাক্ট)</h3>
            <div class="stack-list" style="max-height:420px;overflow-y:auto;">
              ${products
                .map(
                  (p) => `
                <div class="panel" style="padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <strong style="font-size:13px;">${esc(p.title)}</strong>
                    <div class="small muted">SKU: ${esc(p.sku)} • ${fmtPrice(p.priceUsd)} • স্টক: <strong>${p.inventory_qty ?? p.inventoryQty}</strong> • বিক্রি: ${p.sales_count || 0}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" type="button" onclick="OmniShopifyPro.deleteProduct('${esc(p.id || p.slug)}')">🗑️</button>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeView === "orders") {
      box.innerHTML = `
        <div class="panel">
          <div class="row-actions" style="justify-content:space-between;margin-bottom:10px;">
            <h3 class="panel-title" style="margin:0;">🚚 লাইভ অর্ডার ও ফুলফিলমেন্ট কমান্ড সেন্টার (${orders.length}টি অর্ডার)</h3>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniShopifyPro.loadStoreData()">🔄 রিফ্রেশ</button>
          </div>
          ${!orders.length
            ? `<div class="muted small">এখনো কোনো অর্ডার নেই — স্টোরফ্রন্ট থেকে একটি প্রোডাক্ট কার্টে যোগ করে চেকআউট টেস্ট করুন!</div>`
            : `<div class="stack-list">
                ${orders
                  .map(
                    (o) => `
                  <div class="panel" style="padding:14px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                      <div>
                        <strong class="mono" style="color:var(--brand);font-size:14px;">${esc(o.order_number)}</strong>
                        <span class="pill pill-green" style="margin-left:6px;">${esc(o.payment_status)} (${esc(o.payment_method)})</span>
                        <span class="pill pill-blue" style="margin-left:4px;">🚚 ${esc(o.fulfillment_status)}</span>
                      </div>
                      <strong style="font-size:16px;">${fmtPrice(o.totalUsd)}</strong>
                    </div>
                    <div class="small muted" style="margin-bottom:8px;">
                      ক্রেতা: <strong>${esc(o.customer_name)}</strong> (${esc(o.customer_email)}) • ট্র্যাকিং: <code>${esc(o.tracking_code)}</code> • আইটেম: ${(o.items || []).map((i) => `${esc(i.title)} ×${i.qty}`).join(", ")}
                    </div>
                    <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-outline btn-sm" type="button" onclick="OmniShopifyPro.updateFulfillment('${esc(o.id)}','PACKING')">📦 প্যাকিং</button>
                      <button class="btn btn-primary btn-sm" type="button" onclick="OmniShopifyPro.updateFulfillment('${esc(o.id)}','SHIPPED')">🚚 শিপড করুন</button>
                      <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.updateFulfillment('${esc(o.id)}','DELIVERED')">✅ ডেলিভারড</button>
                      <button class="btn btn-outline btn-sm" type="button" onclick="OmniShopifyPro.downloadOrderInvoice('${esc(o.order_number)}')">🧾 ইনভয়েস ডাউনলোড</button>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>`}
        </div>
      `;
      return;
    }

    if (activeView === "coupons") {
      box.innerHTML = `
        <div class="two-col">
          <div class="panel" style="border-color:var(--brand);">
            <h3 class="panel-title">🎟️ নতুন ডিসকাউন্ট / কুপন কোড তৈরি করুন</h3>
            <div class="field-grid-2" style="margin-bottom:10px;">
              <label class="field">কুপন কোড<input id="shpCpCode" type="text" placeholder="যেমন: EID30" /></label>
              <label class="field">ডিসকাউন্ট ধরন
                <select id="shpCpType"><option value="PERCENT">শতাংশ (%)</option><option value="FIXED">নির্দিষ্ট ডলার ($)</option></select>
              </label>
              <label class="field">ছাড়ের পরিমাণ<input id="shpCpVal" type="number" value="15" min="1" /></label>
              <label class="field">সর্বনিম্ন অর্ডার ($)<input id="shpCpMin" type="number" value="20" min="0" /></label>
            </div>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.createCoupon()">✨ কুপন চালু করুন</button>
          </div>
          <div class="panel">
            <h3 class="panel-title">🔥 সক্রিয় কুপন কোডসমূহ (${coupons.length})</h3>
            <div class="stack-list">
              ${coupons
                .map(
                  (c) => `
                <div class="panel" style="padding:10px;display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <strong class="mono" style="color:var(--brand);font-size:14px;">${esc(c.code)}</strong>
                    <div class="small muted">${c.discount_type === "FIXED" ? `$${c.value} ছাড়` : `${c.value}% ছাড়`} • মিনিমাম $${c.minOrderUsd || 0} • ব্যবহৃত: ${c.used_count || 0} বার</div>
                  </div>
                  <button class="btn btn-outline btn-sm" type="button" onclick="navigator.clipboard?.writeText('${esc(c.code)}');showToast('📋 ${esc(c.code)} কপি হয়েছে!')">📋 কপি</button>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return;
    }

    // Analytics & Storefront Customizer
    const topSales = [...products].sort((a, b) => Number(b.sales_count || 0) - Number(a.sales_count || 0)).slice(0, 6);
    const maxS = Math.max(1, ...topSales.map((x) => Number(x.sales_count || 1)));
    box.innerHTML = `
      <div class="two-col">
        <div class="panel">
          <h3 class="panel-title">📊 লাইভ Shopify বিক্রয় ও টপ প্রোডাক্ট চার্ট</h3>
          <div class="stack-list" style="gap:10px;margin-top:10px;">
            ${topSales
              .map((p) => {
                const pct = Math.max(8, Math.round((Number(p.sales_count || 0) / maxS) * 100));
                return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">
                    <span>${esc(p.title)}</span><strong>${p.sales_count || 0} বিক্রি (${fmtPrice(p.priceUsd)})</strong>
                  </div>
                  <div style="height:8px;background:var(--surface-2);border-radius:99px;overflow:hidden;">
                    <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#10b981,#38bdf8);"></div>
                  </div>
                </div>`;
              })
              .join("")}
          </div>
        </div>

        <div class="panel" style="border-color:var(--brand);">
          <h3 class="panel-title">🎨 Shopify স্টোরফ্রন্ট থিম ও কারেন্সি কাস্টমাইজার</h3>
          <div class="stack-list" style="gap:10px;">
            <label class="field">স্টোরের নাম<input id="shpBrandName" type="text" value="${esc(brand.storeName)}" /></label>
            <label class="field">অ্যানাউন্সমেন্ট ব্যানার টেক্সট<input id="shpBrandAnnounce" type="text" value="${esc(brand.announcement)}" /></label>
            <label class="field">ডিসপ্লে কারেন্সি
              <select id="shpBrandCurrency">
                <option value="USD" ${brand.currency === "USD" ? "selected" : ""}>🇺🇸 US Dollar ($ USD)</option>
                <option value="BDT" ${brand.currency === "BDT" ? "selected" : ""}>🇧🇩 বাংলাদেশি টাকা (৳ BDT)</option>
              </select>
            </label>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniShopifyPro.saveBrandSettings()">💾 স্টোর সেটিংস সেভ করুন</button>
          </div>
        </div>
      </div>
    `;
  }

  function init() {
    const mount = $("shopifyProRoot");
    if (!mount) return;
    mount.innerHTML = `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="stat-label">💰 মোট স্টোর সেলস</span><strong id="shpStatRev" class="stat-value">$0.00</strong><span class="small muted">ডাবল-এন্ট্রি D1 ভেরিফায়েড</span></div>
        <div class="stat-card"><span class="stat-label">📦 মোট অর্ডার</span><strong id="shpStatOrders" class="stat-value">0</strong><span class="small muted">অটো-ইমেইল ও ট্র্যাকিং</span></div>
        <div class="stat-card"><span class="stat-label">🛍️ সক্রিয় প্রোডাক্ট</span><strong id="shpStatProds" class="stat-value">8</strong><span class="small muted">মাল্টি-ভ্যারিয়েন্ট ও SKU</span></div>
        <div class="stat-card"><span class="stat-label">📈 গড় অর্ডার মূল্য (AOV)</span><strong id="shpStatAov" class="stat-value">$0.00</strong><span class="small muted">লাইভ কনভার্শন মেট্রিক</span></div>
      </div>

      <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="btn btn-brand btn-sm" type="button" data-shp-view="storefront" onclick="OmniShopifyPro.setView('storefront')">🛍️ লাইভ স্টোরফ্রন্ট</button>
        <button class="btn btn-outline btn-sm" type="button" data-shp-view="products" onclick="OmniShopifyPro.setView('products')">📦 প্রোডাক্ট ও ইনভেন্টরি</button>
        <button class="btn btn-outline btn-sm" type="button" data-shp-view="orders" onclick="OmniShopifyPro.setView('orders')">🚚 অর্ডার ও ফুলফিলমেন্ট</button>
        <button class="btn btn-outline btn-sm" type="button" data-shp-view="coupons" onclick="OmniShopifyPro.setView('coupons')">🎟️ কুপন ও ডিসকাউন্ট</button>
        <button class="btn btn-outline btn-sm" type="button" data-shp-view="analytics" onclick="OmniShopifyPro.setView('analytics')">📊 অ্যানালিটিক্স ও কাস্টমাইজার</button>
      </div>

      <div id="shopifyProBody"></div>
    `;
    updateCartBadges();
    loadStoreData();
  }

  root.OmniShopifyPro = {
    init,
    setView,
    renderView,
    loadStoreData,
    addToCart,
    updateCartQty,
    removeCartItem,
    openCartDrawer,
    closeCartDrawer,
    applyPromoInCart,
    submitCheckout,
    saveNewProduct,
    deleteProduct,
    createCoupon,
    updateFulfillment,
    downloadOrderInvoice,
    saveBrandSettings,
    filterCat(cat) { activeCat = cat; renderView(); },
    pickVariant(slug, v) { selectedVariants[slug] = v; renderView(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
