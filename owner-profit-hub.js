/**
 * ============================================================================
 * OMNIWORK ARENA — OWNER PROFIT & FIVERR/UPWORK MONETIZATION HUB (v5.1)
 * Controls the 6 Owner Revenue Streams, 1-Click Business Model Presets,
 * Live Monthly/Yearly Profit Simulator, Promoted Gigs, Connects Store,
 * Pro VIP Subscriptions & Optional Supabase Global Cloud Sync.
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let lastSummary = null;

  function fmt(usd, fx = 120) {
    const u = Number(usd) || 0;
    const bdt = Math.round(u * fx).toLocaleString();
    return `৳${bdt} ($${u.toFixed(2)})`;
  }

  function fmtShort(usd, fx = 120) {
    const u = Number(usd) || 0;
    return `৳${Math.round(u * fx).toLocaleString()}`;
  }

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function updateProfitSimulator() {
    if (!$("simOrders")) return;
    const fx = Number(lastSummary?.fxUsdToBdt || 120);
    const sellerPct = Number(lastSummary?.commissionConfig?.tier1Pct ?? 10);
    const buyerPct = Number(lastSummary?.commissionConfig?.buyerFeePct ?? 5.5);
    const vipPrice = Number(lastSummary?.monetizationConfig?.proVipMonthlyUsd ?? 19);
    const wdPct = Number(lastSummary?.monetizationConfig?.withdrawalFeePct ?? 2);

    const orders = Math.max(0, Number($("simOrders").value) || 0);
    const avgUsd = Math.max(0, Number($("simAvgUsd").value) || 0);
    const promoCount = Math.max(0, Number($("simPromos").value) || 0);
    const vipCount = Math.max(0, Number($("simVips").value) || 0);
    const connCount = Math.max(0, Number($("simConnects").value) || 0);

    const gmv = orders * avgUsd;
    const sellerComm = gmv * (sellerPct / 100);
    const buyerFee = gmv * (buyerPct / 100);
    const promoRev = promoCount * 12;
    const vipRev = vipCount * vipPrice;
    const connRev = connCount * 9;
    const wdRev = (gmv - sellerComm) * (wdPct / 100);
    const monthlyUsd = sellerComm + buyerFee + promoRev + vipRev + connRev + wdRev;
    const yearlyUsd = monthlyUsd * 12;

    if ($("simMonthlyOut")) $("simMonthlyOut").textContent = fmt(monthlyUsd, fx);
    if ($("simYearlyOut")) $("simYearlyOut").textContent = fmt(yearlyUsd, fx);
    if ($("simBreakdownOut")) {
      $("simBreakdownOut").innerHTML =
        `সেলার কমিশন (${sellerPct}%): <strong>${fmtShort(sellerComm, fx)}</strong> • ` +
        `বায়ার ফি (${buyerPct}%): <strong>${fmtShort(buyerFee, fx)}</strong> • ` +
        `প্রোমোটেড অ্যাড: <strong>${fmtShort(promoRev, fx)}</strong> • ` +
        `VIP মেম্বার: <strong>${fmtShort(vipRev, fx)}</strong> • ` +
        `এনার্জি প্যাক: <strong>${fmtShort(connRev, fx)}</strong> • ` +
        `উইথড্র ফি (${wdPct}%): <strong>${fmtShort(wdRev, fx)}</strong>`;
    }
  }

  async function refreshOwnerProfitHub() {
    if (!$("tab-revenue")) return;
    try {
      const data = await api("/api/v1/monetize/summary");
      lastSummary = data;
      const fx = Number(data.fxUsdToBdt || 120);

      if ($("revTotalProfitVal")) $("revTotalProfitVal").textContent = fmtShort(data.totalOwnerProfitUsd, fx);
      if ($("revTotalProfitSub")) $("revTotalProfitSub").textContent = `$${Number(data.totalOwnerProfitUsd).toFixed(2)} USD • ১০০% মালিকের নেট আয়`;
      if ($("revTotalGmvVal")) $("revTotalGmvVal").textContent = fmtShort(data.totalGmvUsd, fx);
      if ($("revTotalGmvSub")) $("revTotalGmvSub").textContent = `$${Number(data.totalGmvUsd).toFixed(2)} মোট লেনদেন (GMV)`;
      if ($("revPromoVipVal")) $("revPromoVipVal").textContent = `${data.promotedGigsCount} অ্যাড • ${data.proVipMembersCount} VIP`;
      if ($("revLedgerVal")) $("revLedgerVal").textContent = data.ledgerBalanced ? "১০০% সঠিক ✓" : "চেক করুন";
      if ($("navRevenuePill")) $("navRevenuePill").textContent = fmtShort(data.totalOwnerProfitUsd, fx);

      // 6 Owner Revenue Streams Chart
      const s = data.streamsUsd || {};
      const streamMeta = [
        { key: "SELLER_COMMISSION", label: `১. সেলার কমিশন (${data.commissionConfig?.tier1Pct ?? 10}% স্লাইডিং)` },
        { key: "BUYER_FEE", label: `২. বায়ার প্রটেকশন ফি (${data.commissionConfig?.buyerFeePct ?? 5.5}%)` },
        { key: "PROMOTED_GIGS", label: "৩. ⚡ প্রোমোটেড গিগ অ্যাডস (১০০% মালিকের)" },
        { key: "PRO_SUBSCRIPTIONS", label: "৪. 👑 সেলার প্লাস / প্রো VIP সাবস্ক্রিপশন" },
        { key: "CONNECTS_SALES", label: "৫. 🔋 এনার্জি / কানেক্টস প্যাক বিক্রি" },
        { key: "WITHDRAWAL_FEE", label: `৬. 💸 উইথড্রয়াল প্রসেসিং ফি (${data.monetizationConfig?.withdrawalFeePct ?? 2}%)` }
      ];
      const total = Math.max(0.01, Number(data.totalOwnerProfitUsd || 0));
      if ($("ownerStreamsChart")) {
        $("ownerStreamsChart").innerHTML = streamMeta.map((m) => {
          const val = Number(s[m.key] || 0);
          const pct = Math.round((val / total) * 100);
          return `
            <div class="analytics-bar-row">
              <div class="analytics-bar-head">
                <span>${esc(m.label)}</span>
                <span><strong>${fmt(val, fx)}</strong> (${pct}%)</span>
              </div>
              <div class="analytics-track"><div class="analytics-fill" style="width:${Math.max(val > 0 ? 5 : 2, pct)}%;"></div></div>
            </div>
          `;
        }).join("");
      }

      // Populate Gig Dropdown for Promote Gig
      if ($("promoteGigSelect")) {
        const gRes = await api("/api/v1/gigs");
        const gigs = gRes.gigs || [];
        const prev = $("promoteGigSelect").value;
        $("promoteGigSelect").innerHTML = gigs.map((g) =>
          `<option value="${esc(g.id)}">${g.promoted ? "⚡ [প্রোমোটেড] " : ""}${esc(g.title.slice(0, 52))} (@${esc(g.sellerUsername)})</option>`
        ).join("");
        if (prev && gigs.some((g) => g.id === prev)) $("promoteGigSelect").value = prev;
      }

      // Recent Owner Revenue Ledger Feed
      if ($("ownerRevenueFeed")) {
        const evs = data.recentEvents || [];
        $("ownerRevenueFeed").innerHTML = evs.length
          ? evs.map((e) => `
              <div class="item-row">
                <div>
                  <span class="pill pill-green">+${fmt((Number(e.amountCents || 0) / 100), fx)}</span>
                  <strong style="margin-left:6px;">${esc(e.detail)}</strong><br/>
                  <span class="muted small">উৎস: ${esc(e.stream)} • ইউজার: @${esc(e.actor)}</span>
                </div>
              </div>
            `).join("")
          : `<p class="muted small" style="margin:0;">যেকোনো অর্ডার, প্রোমোট, VIP বা এনার্জি কেনা হলেই মালিকের আয় এখানে লাইভ যোগ হবে!</p>`;
      }

      // Active Preset Highlight
      const activePreset = data.monetizationConfig?.preset || "UPWORK_SMART";
      document.querySelectorAll("[data-rev-preset]").forEach((btn) => {
        btn.classList.toggle("btn-brand", btn.dataset.revPreset === activePreset);
        btn.classList.toggle("btn-outline", btn.dataset.revPreset !== activePreset);
      });

      updateProfitSimulator();
    } catch (e) {
      console.warn("OwnerProfitHub refresh error:", e);
    }
  }

  root.promoteGigDirect = async function (gigId, plan = "days15") {
    try {
      const gw = $("gatewaySelect")?.value || "bKash";
      const res = await api("/api/v1/monetize/promote-gig", {
        method: "POST",
        body: JSON.stringify({ gigId, plan, gateway: gw })
      });
      toast(`⚡ গিগ প্রোমোট সফল! এখন #১ স্পনসর্ড স্লটে দেখাবে (মালিকের আয় +$${res.chargedUsd})!`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      await refreshOwnerProfitHub();
    } catch (e) {
      toast(e.message);
      if (e.message.toLowerCase().includes("log in")) $("openAuthBtn")?.click();
    }
  };

  root.buyConnectsPack = async function (packId) {
    try {
      const gw = $("gatewaySelect")?.value || "bKash";
      const res = await api("/api/v1/monetize/buy-connects", {
        method: "POST",
        body: JSON.stringify({ packId, gateway: gw })
      });
      toast(`🔋 এনার্জি (Connects) যোগ হয়েছে! মোট এনার্জি: ${res.connects} (মালিকের আয় +$${res.chargedUsd})`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      await refreshOwnerProfitHub();
    } catch (e) {
      toast(e.message);
      if (e.message.toLowerCase().includes("log in")) $("openAuthBtn")?.click();
    }
  };

  root.buyProVipMembership = async function () {
    try {
      const gw = $("gatewaySelect")?.value || "bKash";
      const res = await api("/api/v1/monetize/buy-pro-vip", {
        method: "POST",
        body: JSON.stringify({ gateway: gw })
      });
      toast(`👑 অভিনন্দন! প্রো VIP মেম্বারশিপ চালু হয়েছে (+৪০ এনার্জি ও ৫-দিন ফাস্ট ক্লিয়ারেন্স)! মালিকের আয় +$${res.chargedUsd}`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      await refreshOwnerProfitHub();
    } catch (e) {
      toast(e.message);
      if (e.message.toLowerCase().includes("log in")) $("openAuthBtn")?.click();
    }
  };

  async function applyOwnerPreset(preset) {
    try {
      await api("/api/v1/monetize/preset", { method: "POST", body: JSON.stringify({ preset }) });
      const names = {
        FIVERR_PRO: "🟢 ফাইভার প্রো মডেল (সেলার ২০% + বায়ার ৫.৫%)",
        UPWORK_SMART: "🔵 আপওয়ার্ক স্মার্ট মডেল (সেলার ১০% + বায়ার ৫%)",
        GROWTH: "🟡 লো-ফি গ্রোথ মডেল (সেলার ৭.৫% + বায়ার ৩.৫%)"
      };
      toast(`✅ মালিকের আয়ের মডেল চালু: ${names[preset] || preset}`);
      if (typeof root.refreshAllOmniViews === "function") await root.refreshAllOmniViews();
      await refreshOwnerProfitHub();
    } catch (e) {
      toast(e.message);
    }
  }

  function bindEvents() {
    document.querySelectorAll("[data-rev-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyOwnerPreset(btn.dataset.revPreset));
    });

    if ($("btnPromoteSelectedGig")) {
      $("btnPromoteSelectedGig").addEventListener("click", () => {
        const gid = $("promoteGigSelect")?.value;
        const plan = $("promotePlanSelect")?.value || "days15";
        if (gid) root.promoteGigDirect(gid, plan);
      });
    }

    ["simOrders", "simAvgUsd", "simPromos", "simVips", "simConnects"].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("input", updateProfitSimulator);
    });

    // Optional Supabase Cloud Bridge settings in Hosting tab
    if ($("saveSupabaseBtn")) {
      api("/api/v1/cloud/supabase").then((r) => {
        if (r.config?.url && $("supaUrlInput")) $("supaUrlInput").value = r.config.url;
        if (r.config?.anonKey && $("supaKeyInput")) $("supaKeyInput").value = r.config.anonKey;
        if ($("supaStatusMsg") && r.config?.url) $("supaStatusMsg").textContent = "✅ Supabase ক্লাউড ডাটাবেস যুক্ত আছে!";
      }).catch(() => {});

      $("saveSupabaseBtn").addEventListener("click", async () => {
        try {
          const url = ($("supaUrlInput")?.value || "").trim();
          const anonKey = ($("supaKeyInput")?.value || "").trim();
          const res = await api("/api/v1/cloud/supabase", { method: "POST", body: JSON.stringify({ url, anonKey }) });
          if ($("supaStatusMsg")) {
            $("supaStatusMsg").textContent = res.connected
              ? "✅ Supabase ক্লাউড সিঙ্ক চালু হয়েছে! নতুন ইউজার ও ডাটা ক্লাউডে সিঙ্ক হবে।"
              : "ℹ️ লোকাল GitHub.io মোডে চলছে (যেকোনো সময় Supabase URL বসাতে পারবেন)।";
          }
          toast(res.connected ? "☁️ Supabase ক্লাউড কানেক্ট হয়েছে!" : "Supabase কনফিগ আপডেট হয়েছে।");
        } catch (e) {
          toast(e.message);
        }
      });
    }
  }

  root.refreshOwnerProfitHub = refreshOwnerProfitHub;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { bindEvents(); setTimeout(refreshOwnerProfitHub, 350); });
  } else {
    bindEvents();
    setTimeout(refreshOwnerProfitHub, 350);
  }
})(window);
