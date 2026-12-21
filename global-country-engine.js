/**
 * ============================================================================
 * OMNIWORK GLOBAL MARKETPLACE — AUTO-COUNTRY, MULTI-CURRENCY, GLOBAL PHONE &
 *                               PER-COUNTRY PAYMENT ENGINE (v16.0.0)
 * Auto-detects visitor country via Cloudflare Edge (/api/v1/geo/config),
 * adapts Currency, FX Rate, Local Payment Gateways, and Phone Formatting
 * for 20 Countries + Global International mode — controllable from anywhere!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const COUNTRY_PREF_KEY = "omniwork_global_country_override_v16";

  const COUNTRIES = {
    BD: { code: "BD", name: "Bangladesh", nativeName: "বাংলাদেশ", flag: "🇧🇩", dialCode: "+880", currency: "BDT", symbol: "৳", fxPerUsd: 120, phoneHint: "017XXXXXXXX বা +88017XXXXXXXX", gateways: ["bKash", "Nagad", "SSLCommerz", "LocalBankEFT", "Payoneer", "Wise"] },
    US: { code: "US", name: "United States", nativeName: "USA", flag: "🇺🇸", dialCode: "+1", currency: "USD", symbol: "$", fxPerUsd: 1, phoneHint: "+14155552671", gateways: ["Stripe", "PayPal", "Wise", "ACH Bank", "Payoneer"] },
    GB: { code: "GB", name: "United Kingdom", nativeName: "UK", flag: "🇬🇧", dialCode: "+44", currency: "GBP", symbol: "£", fxPerUsd: 0.79, phoneHint: "+447911123456", gateways: ["Stripe", "Faster Payments UK", "Wise", "PayPal", "Payoneer"] },
    IN: { code: "IN", name: "India", nativeName: "ভারত (India)", flag: "🇮🇳", dialCode: "+91", currency: "INR", symbol: "₹", fxPerUsd: 84, phoneHint: "+919876543210", gateways: ["UPI", "Razorpay", "Payoneer", "Wise", "Stripe"] },
    PK: { code: "PK", name: "Pakistan", nativeName: "পাকিস্তান", flag: "🇵🇰", dialCode: "+92", currency: "PKR", symbol: "Rs", fxPerUsd: 278, phoneHint: "+923001234567", gateways: ["JazzCash", "Easypaisa", "Payoneer", "Wise", "Bank Wire"] },
    AE: { code: "AE", name: "UAE", nativeName: "UAE (দুবাই)", flag: "🇦🇪", dialCode: "+971", currency: "AED", symbol: "AED ", fxPerUsd: 3.67, phoneHint: "+971501234567", gateways: ["Apple Pay", "Stripe", "UAE Bank Transfer", "Wise", "PayPal"] },
    SA: { code: "SA", name: "Saudi Arabia", nativeName: "সৌদি আরব", flag: "🇸🇦", dialCode: "+966", currency: "SAR", symbol: "SAR ", fxPerUsd: 3.75, phoneHint: "+966501234567", gateways: ["STC Pay", "Mada / Stripe", "Wise", "Payoneer", "Bank Wire"] },
    MY: { code: "MY", name: "Malaysia", nativeName: "মালয়েশিয়া", flag: "🇲🇾", dialCode: "+60", currency: "MYR", symbol: "RM", fxPerUsd: 4.45, phoneHint: "+60123456789", gateways: ["GrabPay", "FPX Online Banking", "Wise", "Stripe", "PayPal"] },
    SG: { code: "SG", name: "Singapore", nativeName: "সিঙ্গাপুর", flag: "🇸🇬", dialCode: "+65", currency: "SGD", symbol: "S$", fxPerUsd: 1.34, phoneHint: "+6591234567", gateways: ["PayNow", "GrabPay", "Stripe", "Wise", "PayPal"] },
    CA: { code: "CA", name: "Canada", nativeName: "Canada", flag: "🇨🇦", dialCode: "+1", currency: "CAD", symbol: "C$", fxPerUsd: 1.39, phoneHint: "+14165550199", gateways: ["Interac e-Transfer", "Stripe", "PayPal", "Wise"] },
    AU: { code: "AU", name: "Australia", nativeName: "Australia", flag: "🇦🇺", dialCode: "+61", currency: "AUD", symbol: "A$", fxPerUsd: 1.54, phoneHint: "+61412345678", gateways: ["PayID / OSKO", "Stripe", "Wise", "PayPal"] },
    DE: { code: "DE", name: "Germany", nativeName: "Deutschland", flag: "🇩🇪", dialCode: "+49", currency: "EUR", symbol: "€", fxPerUsd: 0.92, phoneHint: "+4915123456789", gateways: ["SEPA Instant", "Stripe", "PayPal", "Wise"] },
    FR: { code: "FR", name: "France", nativeName: "France", flag: "🇫🇷", dialCode: "+33", currency: "EUR", symbol: "€", fxPerUsd: 0.92, phoneHint: "+33612345678", gateways: ["SEPA Instant", "Stripe", "PayPal", "Wise"] },
    IT: { code: "IT", name: "Italy", nativeName: "Italia", flag: "🇮🇹", dialCode: "+39", currency: "EUR", symbol: "€", fxPerUsd: 0.92, phoneHint: "+393471234567", gateways: ["SEPA Instant", "Stripe", "PayPal", "Wise"] },
    JP: { code: "JP", name: "Japan", nativeName: "Japan", flag: "🇯🇵", dialCode: "+81", currency: "JPY", symbol: "¥", fxPerUsd: 152, phoneHint: "+819012345678", gateways: ["Stripe Japan", "PayPay", "Wise", "PayPal"] },
    TR: { code: "TR", name: "Turkey", nativeName: "Türkiye", flag: "🇹🇷", dialCode: "+90", currency: "TRY", symbol: "₺", fxPerUsd: 34.5, phoneHint: "+905321234567", gateways: ["Papara", "Iyzico / Stripe", "Wise", "Payoneer"] },
    ID: { code: "ID", name: "Indonesia", nativeName: "Indonesia", flag: "🇮🇩", dialCode: "+62", currency: "IDR", symbol: "Rp", fxPerUsd: 15800, phoneHint: "+628123456789", gateways: ["GoPay", "OVO / Dana", "Wise", "Payoneer"] },
    NG: { code: "NG", name: "Nigeria", nativeName: "Nigeria", flag: "🇳🇬", dialCode: "+234", currency: "NGN", symbol: "₦", fxPerUsd: 1620, phoneHint: "+2348012345678", gateways: ["Paystack", "Flutterwave", "Payoneer", "Wise"] },
    BR: { code: "BR", name: "Brazil", nativeName: "Brasil", flag: "🇧🇷", dialCode: "+55", currency: "BRL", symbol: "R$", fxPerUsd: 5.8, phoneHint: "+5511998765432", gateways: ["PIX", "Stripe", "Wise", "Payoneer"] },
    GLOBAL: { code: "GLOBAL", name: "Global (USD)", nativeName: "আন্তর্জাতিক (Global)", flag: "🌐", dialCode: "+", currency: "USD", symbol: "$", fxPerUsd: 1, phoneHint: "+[CountryCode][Phone]", gateways: ["Stripe", "PayPal", "Wise", "Payoneer", "SWIFT Bank Wire", "bKash"] }
  };

  let activeCountry = COUNTRIES.BD;
  let detectedCountryCode = "BD";
  let detectedEdgeColo = "DAC";
  let resendLive = true;

  function formatMoneyGlobal(usd) {
    const num = Number(usd) || 0;
    const c = activeCountry || COUNTRIES.BD;
    const converted = num * Number(c.fxPerUsd || 1);
    if (c.fxPerUsd >= 20) {
      return `${c.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${c.symbol}${converted.toFixed(2)}`;
  }

  function populateSelectGateways(selectId, gateways) {
    const sel = $(selectId);
    if (!sel || !Array.isArray(gateways) || !gateways.length) return;
    const prev = sel.value;
    sel.innerHTML = gateways
      .map((g) => `<option value="${esc(g)}">${g === "bKash" ? "💗 bKash (01773860372)" : esc(g)}</option>`)
      .join("");
    if (prev && gateways.includes(prev)) sel.value = prev;
  }

  function applyCountryToUI(countryObj, silent = false) {
    activeCountry = COUNTRIES[countryObj?.code] || countryObj || COUNTRIES.GLOBAL;
    if (root.state) {
      root.state.countryCode = activeCountry.code;
      root.state.countryProfile = activeCountry;
      root.state.currency = activeCountry.currency;
      root.state.currencySymbol = activeCountry.symbol;
      root.state.fxRate = activeCountry.fxPerUsd;
    }

    // Update global header selector
    const hdrSel = $("globalCountrySelect");
    if (hdrSel && hdrSel.value !== activeCountry.code) hdrSel.value = activeCountry.code;

    // Update FX KPI display
    if ($("kpiFx")) {
      $("kpiFx").textContent = `${activeCountry.symbol}${activeCountry.fxPerUsd}`;
    }

    // Unlock maxlength & update placeholders on ALL phone/wallet inputs so ANY country phone works!
    ["loginBkash", "otpLoginBkash", "regBkash", "inlineRegBkash", "uhBindBkash"].forEach((id) => {
      const inp = $(id);
      if (inp) {
        inp.setAttribute("maxlength", "18");
        inp.placeholder = `${activeCountry.flag} ${activeCountry.phoneHint}`;
      }
    });

    // Update payment gateway dropdowns with per-country local + global rails
    ["gatewaySelect", "mvCartGateway", "regPayoutMethod", "inlineRegPayout", "wdMethod", "uhBindPayout"].forEach((id) => {
      populateSelectGateways(id, activeCountry.gateways);
    });

    // Update Trust Strip with active country rails
    const strip = $("trustStrip");
    if (strip) {
      strip.innerHTML =
        `<span class="muted small" style="font-weight:700;">${activeCountry.flag} ${esc(activeCountry.nativeName)} (${esc(activeCountry.currency)} • ${esc(activeCountry.dialCode)}) পেমেন্ট ও সুরক্ষা:</span>` +
        activeCountry.gateways.map((g) => `<span class="pill pill-green">${esc(g)}</span>`).join("") +
        `<span class="pill pill-blue">📧 Resend Global OTP ✓</span>` +
        `<span class="pill pill-blue">🛡️ Double-Entry Escrow</span>`;
    }

    renderGlobalControlPanel();

    // Re-render prices across marketplace & dashboards
    if (typeof root.refreshAllOmniViews === "function" && !silent) {
      root.refreshAllOmniViews();
    } else if (typeof root.renderGigs === "function") {
      try { root.renderGigs(); } catch {}
    }

    if (!silent) {
      toast(`${activeCountry.flag} ${activeCountry.nativeName} মোড চালু — কারেন্সি: ${activeCountry.currency} (${activeCountry.symbol.trim()}) • ফোন: ${activeCountry.dialCode} • পেমেন্ট: ${activeCountry.gateways.slice(0, 3).join(", ")}`);
    }
  }

  function renderGlobalControlPanel() {
    const box = $("globalCountryControlBox");
    if (!box) return;
    box.innerHTML =
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:10px;">` +
      `<span class="pill pill-green">🌍 অটো-ডিটেক্টেড দেশ: ${esc(detectedCountryCode)} (Edge: ${esc(detectedEdgeColo)})</span>` +
      `<span class="pill pill-blue">🎯 সক্রিয় দেশ: ${activeCountry.flag} ${esc(activeCountry.name)} (${esc(activeCountry.currency)} • ${esc(activeCountry.dialCode)})</span>` +
      `<span class="pill ${resendLive ? "pill-green" : "pill-warn"}">📧 ইমেইল ইঞ্জিন: ${resendLive ? "Resend Global API সক্রিয় ✓" : "Cloud OTP Inbox"}</span>` +
      `</div>` +
      `<div class="small muted" style="margin-bottom:8px;">যেকোনো দেশের সিস্টেম (কারেন্সি, ফোন কোড ও লোকাল পেমেন্ট গেটওয়ে) ১ ক্লিকে টেস্ট ও কন্ট্রোল করুন:</div>` +
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
      Object.values(COUNTRIES)
        .map((c) => `<button type="button" class="btn ${c.code === activeCountry.code ? "btn-brand" : "btn-outline"} btn-sm" onclick="OmniGlobal.selectCountry('${esc(c.code)}')">${c.flag} ${esc(c.code)} (${esc(c.currency)})</button>`)
        .join("") +
      `</div>`;
  }

  function selectCountry(code, savePref = true) {
    const c = COUNTRIES[String(code || "").toUpperCase()] || COUNTRIES.GLOBAL;
    if (savePref) {
      try { localStorage.setItem(COUNTRY_PREF_KEY, c.code); } catch {}
    }
    applyCountryToUI(c, false);
  }

  function populateHeaderCountryDropdown() {
    const sel = $("globalCountrySelect");
    if (!sel) return;
    sel.innerHTML = Object.values(COUNTRIES)
      .map((c) => `<option value="${esc(c.code)}">${c.flag} ${esc(c.code)} • ${esc(c.currency)}</option>`)
      .join("");
    sel.addEventListener("change", (e) => selectCountry(e.target.value, true));
  }

  async function autoDetectCountry() {
    populateHeaderCountryDropdown();
    const saved = localStorage.getItem(COUNTRY_PREF_KEY);
    try {
      const r = await fetch("/api/v1/geo/config");
      const d = await r.json();
      if (r.ok && d.ok) {
        detectedCountryCode = d.detectedCountryCode || "BD";
        detectedEdgeColo = d.edgeColo || "GLOBAL";
        resendLive = d.realEmailProvider === "RESEND_LIVE";
        const chosen = saved && COUNTRIES[saved]
          ? COUNTRIES[saved]
          : (COUNTRIES[d.activeCountry?.code] || COUNTRIES[detectedCountryCode] || COUNTRIES.GLOBAL);
        applyCountryToUI(chosen, true);
        return;
      }
    } catch {}
    applyCountryToUI(saved && COUNTRIES[saved] ? COUNTRIES[saved] : COUNTRIES.BD, true);
  }

  root.OmniGlobal = {
    COUNTRIES,
    getActiveCountry: () => activeCountry,
    selectCountry,
    formatMoney: formatMoneyGlobal,
    autoDetectCountry,
    renderControlPanel: renderGlobalControlPanel
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoDetectCountry);
  } else {
    autoDetectCountry();
  }
})(window);
