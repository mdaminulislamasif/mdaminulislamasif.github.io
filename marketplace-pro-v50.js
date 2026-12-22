/**
 * ============================================================================
 * OMNIWORK — PRO MARKETPLACE SUITE (v50.0)
 * 1. Escrow Order Milestones (Create, File Delivery, Request Revision, Approve)
 * 2. Digital Work Contracts (E-Signature) + Printable/Downloadable PDF Invoice
 * 3. Verified 3-Criteria 5-Star Reviews (Quality, Comms, Delivery) + Seller Reply
 * 4. Shareable Public Profile (?seller=username) & Gig Deep-Link (?gig=id)
 * 5. Referral & Invite Bonus System (?ref=CODE)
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
      .replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let proOrders = [];
  let proMilestones = [];
  let proContracts = [];
  let selectedOrderId = "";
  let pendingDeliveryFile = null;

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function copyText(txt, okMsg = "লিংক কপি হয়েছে!") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => toast(okMsg)).catch(() => toast(txt));
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(okMsg); } catch {}
      ta.remove();
    }
  }

  function starsHtml(n) {
    const k = Math.max(1, Math.min(5, Math.round(Number(n || 5))));
    return "★".repeat(k) + "☆".repeat(5 - k);
  }

  // ==========================================================================
  // 1. PRINTABLE / DOWNLOADABLE PDF INVOICE + DIGITAL CONTRACT GENERATOR
  // ==========================================================================
  function openPrintableInvoice(orderId) {
    const ord = proOrders.find((o) => o.id === orderId);
    if (!ord) return toast("অর্ডার তথ্য পাওয়া যায়নি।");
    const ctr = proContracts.find((c) => c.order_id === orderId) || null;
    const mls = proMilestones.filter((m) => m.order_id === orderId);
    const fx = Number(root.state?.fxRate || 120);
    const totalBdt = Math.round(ord.totalPaidUsd * fx);

    const mlsRows = mls.length
      ? mls.map((m, i) => `<tr><td>${i + 1}. ${esc(m.title)}</td><td>$${Number(m.amount_usd).toFixed(2)}</td><td>${esc(m.status)}</td><td>${esc(m.due_date || "-")}</td></tr>`).join("")
      : `<tr><td>1. ${esc(ord.title)}</td><td>$${ord.subtotalUsd.toFixed(2)}</td><td>${esc(ord.escrowStatus)}</td><td>-</td></tr>`;

    const html = `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<title>Invoice & Contract — ${esc(ord.id)} | OmniWork</title>
<style>
  body { font-family: "Segoe UI", "Hind Siliguri", Arial, sans-serif; color: #111827; background: #ffffff; margin: 0; padding: 32px; }
  .sheet { max-width: 780px; margin: 0 auto; border: 1px solid #d1d5db; border-radius: 10px; padding: 28px 32px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #059669; padding-bottom: 16px; margin-bottom: 20px; }
  h1 { margin: 0; font-size: 22px; color: #059669; }
  .meta { font-size: 13px; color: #4b5563; line-height: 1.6; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
  .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px; font-size: 13px; line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0 20px; font-size: 13px; }
  th, td { border: 1px solid #e5e7eb; padding: 9px 10px; text-align: left; }
  th { background: #f3f4f6; font-weight: 700; }
  .tot { text-align: right; font-size: 15px; font-weight: 700; margin-top: 8px; }
  .contract { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 14px; font-size: 13px; line-height: 1.65; margin-top: 16px; }
  .sig-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 22px; }
  .sig { border-top: 1px solid #9ca3af; padding-top: 8px; font-size: 12.5px; color: #374151; }
  .no-print { margin-top: 22px; display: flex; gap: 10px; }
  button { background: #059669; color: #fff; border: none; border-radius: 6px; padding: 10px 18px; font-weight: 700; cursor: pointer; }
  @media print { .no-print { display: none; } body { padding: 0; } .sheet { border: none; } }
</style>
</head>
<body>
<div class="sheet">
  <div class="top">
    <div>
      <h1>অমনিওয়ার্ক (OmniWork)</h1>
      <div class="meta">অফিশিয়াল এসক্রো ইনভয়েস ও ডিজিটাল কাজের চুক্তিপত্র</div>
    </div>
    <div class="meta" style="text-align:right;">
      <strong>ইনভয়েস নং:</strong> ${esc(ord.id)}<br/>
      <strong>তারিখ:</strong> ${esc((ord.createdAt || "").slice(0, 10))}<br/>
      <strong>স্ট্যাটাস:</strong> ${esc(ord.escrowStatus)}
    </div>
  </div>
  <div class="grid">
    <div class="box"><strong>বায়ার (ক্লায়েন্ট)</strong><br/>@${esc(ord.buyerUsername)}<br/>পেমেন্ট মাধ্যম: ${esc(ord.gateway)}</div>
    <div class="box"><strong>ফ্রিল্যান্সার (সেলার)</strong><br/>@${esc(ord.sellerUsername)}<br/>এসক্রো সুরক্ষা: সক্রিয়</div>
  </div>
  <table>
    <thead><tr><th>কাজের বিবরণ / মাইলস্টোন</th><th>মূল্য (USD)</th><th>স্ট্যাটাস</th><th>নির্ধারিত তারিখ</th></tr></thead>
    <tbody>${mlsRows}</tbody>
  </table>
  <div class="tot">সাব-টোটাল: $${ord.subtotalUsd.toFixed(2)} | মোট পরিশোধিত: $${ord.totalPaidUsd.toFixed(2)} (৳${totalBdt.toLocaleString()})</div>
  <div class="contract">
    <strong>ডিজিটাল কাজের চুক্তিপত্র (Work Agreement):</strong><br/>
    ১) কাজের পরিধি: ${esc(ctr?.scope_summary || ord.title)}<br/>
    ২) অনুমোদিত রিভিশন: ${ctr ? ctr.revisions_allowed : 2} বার • ডেলিভারি সময়: ${ctr ? ctr.delivery_days : 5} দিন।<br/>
    ৩) কাজ সম্পূর্ণ বুঝে না পাওয়া পর্যন্ত অর্থ অমনিওয়ার্ক এসক্রোতে সুরক্ষিত থাকবে। কোনো বিরোধ দেখা দিলে চ্যাট লগ ও এই চুক্তি অনুযায়ী মীমাংসা হবে।
  </div>
  <div class="sig-row">
    <div class="sig"><strong>বায়ার স্বাক্ষর:</strong> @${esc(ord.buyerUsername)}<br/>${ctr?.buyer_signed_at ? "ই-স্বাক্ষরিত: " + esc(ctr.buyer_signed_at.slice(0, 19).replace("T", " ")) : "অর্ডার কনফার্মেশনের মাধ্যমে স্বীকৃত"}</div>
    <div class="sig"><strong>ফ্রিল্যান্সার স্বাক্ষর:</strong> @${esc(ord.sellerUsername)}<br/>${ctr?.seller_signed_at ? "ই-স্বাক্ষরিত: " + esc(ctr.seller_signed_at.slice(0, 19).replace("T", " ")) : "পেন্ডিং / অ্যাক্টিভ"}</div>
  </div>
  <div class="no-print">
    <button onclick="window.print()">PDF হিসেবে সেভ / প্রিন্ট করুন</button>
    <button style="background:#374151;" onclick="window.close()">বন্ধ করুন</button>
  </div>
</div>
</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const win = root.open(blobUrl, "_blank", "width=860,height=780");
    if (!win) {
      URL.revokeObjectURL(blobUrl);
      return toast("পপআপ ব্লক করা আছে — অনুগ্রহ করে পপআপ অনুমতি দিন।");
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  }

  // ==========================================================================
  // 2. ESCROW MILESTONES, DIGITAL CONTRACT & VERIFIED REVIEWS STUDIO
  // ==========================================================================
  function ensureEscrowProPanel() {
    const wrap = $("escrowProV50Panel");
    if (!wrap || wrap.dataset.v50Ready === "1") return;
    wrap.dataset.v50Ready = "1";
    wrap.style.marginTop = "20px";
    wrap.innerHTML =
      `<div class="panel" style="margin-bottom:18px;">` +
      `<div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">` +
      `<div><h3 class="panel-title" style="margin:0;">মাইলস্টোন ডেলিভারি, ডিজিটাল চুক্তি ও PDF ইনভয়েস</h3><p class="panel-sub" style="margin:2px 0 0;">বড় প্রজেক্ট ধাপে ধাপে ভাগ করুন, ফাইল ডেলিভারি দিন, রিভিশন চান এবং প্রিন্টেবল PDF ইনভয়েস ডাউনলোড করুন।</p></div>` +
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
      `<select id="v50OrderSelect" style="min-width:220px;"><option value="">অর্ডার বাছাই করুন...</option></select>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.refreshEscrowPro()">রিফ্রেশ</button>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.printSelectedInvoice()">PDF ইনভয়েস ও চুক্তি</button>` +
      `</div></div>` +
      `<div id="v50ContractBox" style="margin-bottom:14px;"></div>` +
      `<div class="two-col" style="align-items:start;">` +
      `<div>` +
      `<strong style="display:block;margin-bottom:8px;">অর্ডারের মাইলস্টোন তালিকা</strong>` +
      `<div id="v50MilestonesList" class="stack-list"></div>` +
      `</div>` +
      `<div class="panel" style="padding:14px;background:var(--surface-2);">` +
      `<strong style="display:block;margin-bottom:8px;">+ নতুন মাইলস্টোন যুক্ত করুন</strong>` +
      `<div class="stack-list">` +
      `<label class="field">মাইলস্টোনের নাম<input id="v50MlsTitle" type="text" placeholder="যেমন: প্রথম ড্রাফট ও UI ডিজাইন" /></label>` +
      `<div class="field-grid-2">` +
      `<label class="field">বাজেট (USD)<input id="v50MlsAmount" type="number" min="1" value="25" /></label>` +
      `<label class="field">ডেলিভারি তারিখ<input id="v50MlsDue" type="date" /></label>` +
      `</div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.createMilestone()">মাইলস্টোন যোগ করুন</button>` +
      `</div></div>` +
      `</div></div>` +

      `<div class="panel">` +
      `<div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">` +
      `<div><h3 class="panel-title" style="margin:0;">ভেরিফায়েড ৫-স্টার রিভিউ ও সেলার রিপ্লাই</h3><p class="panel-sub" style="margin:2px 0 0;">কাজের মান, যোগাযোগ এবং সময়মতো ডেলিভারি—এই ৩টি সূচকে আসল রিভিউ দিন।</p></div>` +
      `</div>` +
      `<div class="two-col" style="align-items:start;">` +
      `<div class="stack-list">` +
      `<label class="field">ফ্রিল্যান্সার ইউজারনেম<input id="v50RevTarget" type="text" placeholder="যেমন: asif_dev" /></label>` +
      `<div class="field-grid">` +
      `<label class="field">কাজের মান (১-৫)<select id="v50RevQuality"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select></label>` +
      `<label class="field">যোগাযোগ (১-৫)<select id="v50RevComms"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select></label>` +
      `<label class="field">সময়ানুবর্তিতা (১-৫)<select id="v50RevDelivery"><option value="5">5 ★</option><option value="4">4 ★</option><option value="3">3 ★</option><option value="2">2 ★</option><option value="1">1 ★</option></select></label>` +
      `</div>` +
      `<label class="field">আপনার অভিজ্ঞতা লিখুন<textarea id="v50RevComment" rows="2" placeholder="কাজটি কেমন হয়েছে তা সংক্ষেপে লিখুন..."></textarea></label>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.submitDetailedReview()">ভেরিফায়েড রিভিউ প্রকাশ করুন</button>` +
      `</div>` +
      `<div><strong style="display:block;margin-bottom:8px;">সাম্প্রতিক ভেরিফায়েড রিভিউসমূহ</strong><div id="v50RecentReviewsList" class="stack-list" style="max-height:280px;overflow-y:auto;"></div></div>` +
      `</div></div>`;

    $("v50OrderSelect")?.addEventListener("change", (e) => {
      selectedOrderId = e.target.value;
      renderSelectedOrderPro();
    });
  }

  async function refreshEscrowPro() {
    ensureEscrowProPanel();
    try {
      const [pro, rev] = await Promise.all([
        api("/api/v1/orders/pro-details"),
        api("/api/v1/reviews/detailed")
      ]);
      proOrders = pro.orders || [];
      proMilestones = pro.milestones || [];
      proContracts = pro.contracts || [];

      const sel = $("v50OrderSelect");
      if (sel) {
        if (!selectedOrderId && proOrders.length) selectedOrderId = proOrders[0].id;
        sel.innerHTML = proOrders.length
          ? proOrders.map((o) => `<option value="${esc(o.id)}" ${o.id === selectedOrderId ? "selected" : ""}>${esc(o.id)} — ${esc(o.title.slice(0, 36))} ($${o.subtotalUsd})</option>`).join("")
          : `<option value="">কোনো অর্ডার পাওয়া যায়নি (লগইন করুন)</option>`;
      }
      renderSelectedOrderPro();
      renderRecentReviews(rev.reviews || []);
    } catch {}
  }

  function renderSelectedOrderPro() {
    const cBox = $("v50ContractBox");
    const mBox = $("v50MilestonesList");
    if (!cBox || !mBox) return;
    const ord = proOrders.find((o) => o.id === selectedOrderId);
    if (!ord) {
      cBox.innerHTML = `<div class="small muted">অর্ডার বাছাই করলে তার ডিজিটাল চুক্তিপত্র, মাইলস্টোন ও PDF ইনভয়েস এখানে দেখাবে।</div>`;
      mBox.innerHTML = `<div class="small muted">কোনো মাইলস্টোন নেই।</div>`;
      return;
    }
    const ctr = proContracts.find((c) => c.order_id === ord.id);
    cBox.innerHTML =
      `<div style="padding:12px 14px;border-radius:10px;background:var(--brand-soft);border:1px solid var(--brand);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">` +
      `<div>` +
      `<strong>ডিজিটাল চুক্তি (${esc(ord.id)}):</strong> বায়ার @${esc(ord.buyerUsername)} ↔ ফ্রিল্যান্সার @${esc(ord.sellerUsername)} • মূল্য $${ord.subtotalUsd}` +
      `<div class="small muted">বায়ার স্বাক্ষর: ${ctr?.buyer_signed_at ? "সম্পন্ন ✓" : "বাকি"} • ফ্রিল্যান্সার স্বাক্ষর: ${ctr?.seller_signed_at ? "সম্পন্ন ✓" : "বাকি"}</div>` +
      `</div>` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.signContract('${esc(ord.id)}')">ই-স্বাক্ষর করুন</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.openPublicProfile('${esc(ord.sellerUsername)}')">সেলার প্রোফাইল</button>` +
      `</div></div>`;

    const mls = proMilestones.filter((m) => m.order_id === ord.id);
    if (!mls.length) {
      mBox.innerHTML = `<div class="small muted" style="padding:10px;">এই অর্ডারে এখনো কোনো মাইলস্টোন যোগ করা হয়নি। ডান পাশ থেকে প্রথম মাইলস্টোন যোগ করুন।</div>`;
      return;
    }
    const me = (root.state?.user?.username || "").toLowerCase();
    const isBuyer = me && (me === ord.buyerUsername.toLowerCase() || root.state?.user?.role === "SUPER_ADMIN");
    const isSeller = me && (me === ord.sellerUsername.toLowerCase() || root.state?.user?.role === "SUPER_ADMIN");

    mBox.innerHTML = mls
      .map((m) => {
        const badgeCls = m.status === "APPROVED" ? "pill-green" : m.status === "DELIVERED" ? "pill-blue" : m.status === "REVISION_REQUESTED" ? "pill-warn" : "";
        const delivFile = m.delivery_file_url
          ? `<div class="small" style="margin-top:4px;"><a href="${esc(m.delivery_file_url)}" download="${esc(m.delivery_file_name || "delivery")}" class="btn btn-outline btn-sm">ডেলিভারি ফাইল ডাউনলোড (${esc(m.delivery_file_name || "file")})</a></div>`
          : "";
        return (
          `<div style="padding:11px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface);">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
          `<strong>${esc(m.title)} — $${Number(m.amount_usd).toFixed(2)}</strong>` +
          `<span class="pill ${badgeCls}">${esc(m.status)}</span>` +
          `</div>` +
          (m.due_date ? `<div class="small muted">নির্ধারিত তারিখ: ${esc(m.due_date)}</div>` : "") +
          (m.delivery_note ? `<div class="small" style="margin-top:4px;"><strong>ডেলিভারি নোট:</strong> ${esc(m.delivery_note)}</div>` : "") +
          delivFile +
          (m.revision_note ? `<div class="small" style="margin-top:4px;color:var(--warn-text);"><strong>রিভিশন নোট:</strong> ${esc(m.revision_note)}</div>` : "") +
          `<div class="row-actions" style="gap:6px;margin-top:8px;flex-wrap:wrap;">` +
          (isSeller && m.status !== "APPROVED" ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.deliverMilestone('${esc(m.id)}')">কাজ ডেলিভারি দিন</button>` : "") +
          (isBuyer && m.status === "DELIVERED" ? `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.milestoneAction('${esc(m.id)}','APPROVE')">অ্যাপ্রুভ ও রিলিজ</button><button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.requestRevision('${esc(m.id)}')">রিভিশন চান</button>` : "") +
          `</div></div>`
        );
      })
      .join("");
  }

  async function createMilestone() {
    if (!selectedOrderId) return toast("আগে একটি অর্ডার বাছাই করুন।");
    const title = ($("v50MlsTitle")?.value || "").trim();
    const amountUsd = Number($("v50MlsAmount")?.value || 0);
    const dueDate = ($("v50MlsDue")?.value || "").trim();
    if (!title || amountUsd <= 0) return toast("মাইলস্টোনের নাম ও সঠিক বাজেট দিন।");
    try {
      const r = await api("/api/v1/orders/milestones/create", {
        method: "POST",
        body: JSON.stringify({ orderId: selectedOrderId, title, amountUsd, dueDate })
      });
      if ($("v50MlsTitle")) $("v50MlsTitle").value = "";
      toast(r.message || "মাইলস্টোন যুক্ত হয়েছে।");
      await refreshEscrowPro();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  function deliverMilestone(id) {
    const note = root.prompt("ডেলিভারি নোট বা কাজের লিংক লিখুন:", "কাজ সম্পন্ন করে জমা দেওয়া হয়েছে।");
    if (note === null) return;
    // Allow optional file upload cleanly via a temporary file input
    const pick = root.confirm("এই ডেলিভারির সাথে কোনো ফাইল/ছবি (সর্বোচ্চ 450 KB) যুক্ত করতে চান?");
    if (pick) {
      const fi = document.createElement("input");
      fi.type = "file";
      fi.onchange = () => {
        const f = fi.files?.[0];
        if (!f) return milestoneAction(id, "DELIVER", note);
        if (f.size > 450 * 1024) {
          toast("ফাইল 450 KB-এর বেশি — ফাইল ছাড়াই নোট পাঠানো হচ্ছে।");
          return milestoneAction(id, "DELIVER", note);
        }
        const rd = new FileReader();
        rd.onload = () => milestoneAction(id, "DELIVER", note, f.name, String(rd.result || ""));
        rd.readAsDataURL(f);
      };
      fi.click();
    } else {
      milestoneAction(id, "DELIVER", note);
    }
  }

  function requestRevision(id) {
    const note = root.prompt("কী কী পরিবর্তন/সংশোধন চান তা লিখুন:", "অনুগ্রহ করে হেডার ও রঙ সামান্য পরিবর্তন করে দিন।");
    if (note === null) return;
    milestoneAction(id, "REVISION", note);
  }

  async function milestoneAction(id, action, note = "", fileName = "", fileUrl = "") {
    try {
      const r = await api("/api/v1/orders/milestones/action", {
        method: "POST",
        body: JSON.stringify({ id, action, note, fileName, fileUrl })
      });
      toast(r.message || "আপডেট সম্পন্ন।");
      await refreshEscrowPro();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function signContract(orderId) {
    try {
      const r = await api("/api/v1/orders/contract/sign", {
        method: "POST",
        body: JSON.stringify({ orderId })
      });
      toast(r.message || "ডিজিটাল চুক্তিপত্রে স্বাক্ষর সম্পন্ন।");
      await refreshEscrowPro();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  function renderRecentReviews(reviews) {
    const box = $("v50RecentReviewsList");
    if (!box) return;
    if (!reviews.length) {
      box.innerHTML = `<div class="small muted">এখনো কোনো ভেরিফায়েড রিভিউ নেই — প্রথম রিভিউটি দিন।</div>`;
      return;
    }
    const me = (root.state?.user?.username || "").toLowerCase();
    box.innerHTML = reviews
      .map((r) => {
        const canReply = me && (me === String(r.target_username || "").toLowerCase() || root.state?.user?.role === "SUPER_ADMIN") && !r.seller_reply;
        return (
          `<div style="padding:10px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface);">` +
          `<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">` +
          `<strong>@${esc(r.reviewer_username)} → @${esc(r.target_username)}</strong>` +
          `<span style="color:#d97706;font-weight:700;">${starsHtml(r.rating_overall)} (${r.rating_overall}.0)</span>` +
          `</div>` +
          `<div class="small muted">মান: ${r.rating_quality}★ • যোগাযোগ: ${r.rating_comms}★ • সময়: ${r.rating_delivery}★</div>` +
          `<div style="font-size:13px;margin-top:4px;">${esc(r.comment)}</div>` +
          (r.seller_reply ? `<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:6px;background:var(--surface-2);border-left:3px solid var(--brand);"><strong>সেলার রিপ্লাই:</strong> ${esc(r.seller_reply)}</div>` : "") +
          (canReply ? `<div style="margin-top:6px;"><button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.replyReview('${esc(r.id)}')">রিপ্লাই দিন</button></div>` : "") +
          `</div>`
        );
      })
      .join("");
  }

  async function submitDetailedReview() {
    if (!root.state?.user) {
      toast("রিভিউ দিতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const targetUsername = ($("v50RevTarget")?.value || "").trim().replace(/^@/, "");
    const comment = ($("v50RevComment")?.value || "").trim();
    if (!targetUsername || !comment) return toast("ফ্রিল্যান্সারের ইউজারনেম ও মন্তব্য লিখুন।");
    try {
      const r = await api("/api/v1/reviews/detailed", {
        method: "POST",
        body: JSON.stringify({
          targetUsername,
          orderId: selectedOrderId,
          ratingQuality: Number($("v50RevQuality")?.value || 5),
          ratingComms: Number($("v50RevComms")?.value || 5),
          ratingDelivery: Number($("v50RevDelivery")?.value || 5),
          comment
        })
      });
      if ($("v50RevComment")) $("v50RevComment").value = "";
      toast(r.message || "রিভিউ প্রকাশিত হয়েছে!");
      await refreshEscrowPro();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function replyReview(reviewId) {
    const reply = root.prompt("রিভিউয়ের উত্তরে আপনার রিপ্লাই লিখুন:");
    if (!reply || !reply.trim()) return;
    try {
      const r = await api("/api/v1/reviews/reply", {
        method: "POST",
        body: JSON.stringify({ reviewId, reply: reply.trim() })
      });
      toast(r.message || "রিপ্লাই যুক্ত হয়েছে।");
      await refreshEscrowPro();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  // ==========================================================================
  // 3. SHAREABLE PUBLIC FREELANCER PROFILE MODAL (?seller=username)
  // ==========================================================================
  function ensurePublicProfileModal() {
    const modal = $("omniPublicProfileModal");
    if (!modal || modal.dataset.v50Ready === "1") return;
    modal.dataset.v50Ready = "1";
    modal.innerHTML =
      `<div style="width:min(740px,100%);max-height:90vh;overflow-y:auto;background:var(--surface,#fff);color:var(--text,#111827);border:1px solid var(--border);border-radius:16px;padding:22px;box-shadow:0 24px 64px rgba(0,0,0,0.28);">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--border);padding-bottom:10px;">` +
      `<strong style="font-size:16px;">পাবলিক ফ্রিল্যান্সার প্রোফাইল</strong>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="document.getElementById('omniPublicProfileModal').classList.add('hidden')">বন্ধ করুন</button>` +
      `</div>` +
      `<div id="omniPublicProfileBody">লোড হচ্ছে...</div>` +
      `</div>`;
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
  }

  async function openPublicProfile(username) {
    const u = String(username || "").trim().replace(/^@/, "");
    if (!u) return;
    ensurePublicProfileModal();
    const modal = $("omniPublicProfileModal");
    const body = $("omniPublicProfileBody");
    modal.classList.remove("hidden");
    body.innerHTML = `<div class="small muted" style="padding:20px;text-align:center;">প্রোফাইল লোড হচ্ছে...</div>`;

    try {
      const data = await api(`/api/v1/public/profile?username=${encodeURIComponent(u)}`);
      const p = data.profile;
      const shareUrl = `${location.origin}${location.pathname}?seller=${encodeURIComponent(p.username)}`;
      const gigsHtml = (data.gigs || []).length
        ? data.gigs.map((g) => `<div style="padding:10px;border:1px solid var(--border);border-radius:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;"><div><strong>${esc(g.title)}</strong><div class="small muted">${esc(g.category)} • শুরু $${g.basic_usd}</div></div><button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.copyGigLink('${esc(g.id)}')">লিংক কপি</button></div>`).join("")
        : `<div class="small muted">এখনো কোনো পাবলিক গিগ প্রকাশিত হয়নি।</div>`;

      const revsHtml = (data.reviews || []).length
        ? data.reviews.slice(0, 6).map((r) => `<div style="padding:9px 11px;border:1px solid var(--border);border-radius:8px;"><strong>@${esc(r.reviewer_username)}</strong> <span style="color:#d97706;">${starsHtml(r.rating_overall)}</span><div class="small" style="margin-top:3px;">${esc(r.comment)}</div>${r.seller_reply ? `<div class="small muted" style="margin-top:4px;">রিপ্লাই: ${esc(r.seller_reply)}</div>` : ""}</div>`).join("")
        : `<div class="small muted">এখনো কোনো রিভিউ নেই।</div>`;

      body.innerHTML =
        `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:16px;">` +
        (p.avatarUrl
          ? `<img src="${esc(p.avatarUrl)}" alt="${esc(p.fullName)}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid var(--brand);" />`
          : `<div style="width:72px;height:72px;border-radius:50%;background:var(--brand);color:#fff;display:grid;place-items:center;font-size:26px;font-weight:800;">${esc(p.fullName.slice(0, 1).toUpperCase())}</div>`) +
        `<div style="flex:1;min-width:200px;">` +
        `<h2 style="margin:0 0 2px;font-size:20px;">${esc(p.fullName)} ${p.verified ? '<span class="pill pill-green" style="font-size:11px;">ভেরিফায়েড ✓</span>' : ""}</h2>` +
        `<div class="small muted">@${esc(p.username)} • ${esc(p.country)} • সম্পন্ন অর্ডার: ${p.completedOrders}</div>` +
        `<div style="font-size:13.5px;margin-top:4px;">${esc(p.headline)}</div>` +
        `</div>` +
        `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="document.getElementById('omniPublicProfileModal').classList.add('hidden');OmniMessaging.startChatWith('${esc(p.username)}','প্রজেক্ট ইনকোয়ারি')">মেসেজ পাঠান</button>` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.copyShareUrl('${esc(shareUrl)}')">প্রোফাইল লিংক কপি</button>` +
        `</div></div>` +
        `<p style="font-size:13.5px;line-height:1.6;margin:0 0 14px;">${esc(p.bio)}</p>` +
        `<div class="kpi-grid" style="margin-bottom:16px;">` +
        `<div class="kpi-card"><div class="kpi-label">গড় রেটিং</div><div class="kpi-value" style="font-size:1.1rem;color:#d97706;">★ ${p.ratings.overall} (${p.ratings.count})</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">কাজের মান</div><div class="kpi-value" style="font-size:1.1rem;">${p.ratings.quality} / 5</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">যোগাযোগ</div><div class="kpi-value" style="font-size:1.1rem;">${p.ratings.comms} / 5</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">সময়ানুবর্তিতা</div><div class="kpi-value" style="font-size:1.1rem;">${p.ratings.delivery} / 5</div></div>` +
        `</div>` +
        `<strong style="display:block;margin-bottom:8px;">প্রকাশিত সার্ভিসসমূহ</strong><div class="stack-list" style="margin-bottom:16px;">${gigsHtml}</div>` +
        `<strong style="display:block;margin-bottom:8px;">ভেরিফায়েড বায়ার রিভিউ</strong><div class="stack-list">${revsHtml}</div>`;
    } catch (e) {
      body.innerHTML = `<div class="small muted" style="padding:18px;">${esc(e.message)}</div>`;
    }
  }

  // ==========================================================================
  // 4. REFERRAL & INVITE BONUS PANEL (INJECTED IN PROFILE TAB)
  // ==========================================================================
  function ensureReferralPanel() {
    const card = $("v50ReferralPanel");
    if (!card || card.dataset.v50Ready === "1") return;
    card.dataset.v50Ready = "1";
    card.innerHTML =
      `<div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">` +
      `<div><h3 class="panel-title" style="margin:0;">রেফারাল ও ইনভাইট বোনাস প্রোগ্রাম</h3><p class="panel-sub" style="margin:2px 0 0;">আপনার রেফারাল লিংক শেয়ার করুন — প্রতিটি নতুন সদস্য যুক্ত হলেই ৳100 বোনাস ক্রেডিট পাবেন।</p></div>` +
      `<div class="row-actions" style="gap:6px;"><button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.openMyPublicProfile()">আমার পাবলিক প্রোফাইল দেখুন</button><button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.refreshReferrals()">রিফ্রেশ</button></div>` +
      `</div>` +
      `<div id="v50RefContent"><div class="small muted">লগইন করলে আপনার ব্যক্তিগত রেফারাল লিংক ও বোনাস হিসাব এখানে দেখাবে।</div></div>`;
  }

  async function refreshReferrals() {
    ensureReferralPanel();
    const box = $("v50RefContent");
    if (!box) return;
    if (!root.state?.user) {
      box.innerHTML = `<div class="small muted">আপনার রেফারাল লিংক ও বোনাস দেখতে লগইন করুন।</div>`;
      return;
    }
    try {
      const d = await api("/api/v1/referrals/me");
      const savedRef = localStorage.getItem("omniwork_pending_ref_code") || "";
      const listHtml = (d.invites || []).length
        ? d.invites.map((i) => `<div class="list-row"><span>@${esc(i.referred_username)} • ${esc((i.created_at || "").slice(0, 10))}</span><span class="pill pill-green">+৳${i.bonus_bdt}</span></div>`).join("")
        : `<div class="small muted">এখনো কেউ আপনার লিংক দিয়ে যুক্ত হননি।</div>`;

      box.innerHTML =
        `<div class="two-col" style="align-items:start;">` +
        `<div class="stack-list">` +
        `<div class="kpi-grid" style="grid-template-columns:1fr 1fr;">` +
        `<div class="kpi-card"><div class="kpi-label">আপনার কোড</div><div class="kpi-value" style="font-size:1.05rem;">${esc(d.referralCode)}</div></div>` +
        `<div class="kpi-card"><div class="kpi-label">মোট বোনাস আয়</div><div class="kpi-value" style="font-size:1.05rem;color:var(--brand);">৳${Number(d.totalBonusBdt || 0).toLocaleString()}</div></div>` +
        `</div>` +
        `<div style="display:flex;gap:8px;flex-wrap:wrap;">` +
        `<input id="v50RefShareInput" type="text" readonly value="${esc(d.shareUrl)}" style="flex:1;min-width:180px;" />` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMarketPro.copyShareUrl(document.getElementById('v50RefShareInput').value)">লিংক কপি</button>` +
        `</div>` +
        `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">` +
        `<input id="v50ApplyRefInput" type="text" value="${esc(savedRef)}" placeholder="কারো রেফারাল কোড থাকলে দিন (যেমন: OMNI-ASIF)" style="flex:1;min-width:180px;" />` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMarketPro.applyReferralCode()">কোড অ্যাপ্লাই</button>` +
        `</div>` +
        `</div>` +
        `<div><strong style="display:block;margin-bottom:8px;">আপনার ইনভাইটকৃত সদস্য (${(d.invites || []).length})</strong><div class="stack-list" style="max-height:190px;overflow-y:auto;">${listHtml}</div></div>` +
        `</div>`;
    } catch {}
  }

  async function applyReferralCode() {
    const code = ($("v50ApplyRefInput")?.value || "").trim();
    if (!code) return toast("রেফারাল কোড লিখুন।");
    try {
      const r = await api("/api/v1/referrals/register", {
        method: "POST",
        body: JSON.stringify({ referralCode: code })
      });
      localStorage.removeItem("omniwork_pending_ref_code");
      toast(r.message || "রেফারাল কোড যুক্ত হয়েছে!");
      await refreshReferrals();
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  function handleDeepLinks() {
    try {
      const params = new URLSearchParams(location.search || "");
      const ref = params.get("ref");
      if (ref) {
        localStorage.setItem("omniwork_pending_ref_code", ref.trim().toUpperCase());
        toast(`রেফারাল কোড (${ref.trim().toUpperCase()}) সংরক্ষিত হয়েছে — সাইন আপ করলেই বোনাস পাবেন।`);
      }
      const seller = params.get("seller");
      if (seller) {
        setTimeout(() => openPublicProfile(seller), 700);
      }
      const gig = params.get("gig");
      if (gig) {
        setTimeout(() => {
          if (typeof root.openGigModal === "function") root.openGigModal(gig);
        }, 900);
      }
    } catch {}
  }

  // ==========================================================================
  // 5. LIVE PASSWORD STRENGTH METER & CSPRNG STRONG PASSWORD GENERATOR (v51.0)
  // ==========================================================================
  function evaluatePasswordStrength(pw) {
    const s = String(pw || "");
    if (!s) return { score: 0, label: "", color: "var(--muted)" };
    let score = 0;
    if (s.length >= 8) score++;
    if (s.length >= 12) score++;
    if (/[A-Z]/.test(s) && /[a-z]/.test(s)) score++;
    if (/[0-9]/.test(s)) score++;
    if (/[^A-Za-z0-9]/.test(s)) score++;
    if (score <= 2) return { score, label: "দুর্বল পাসওয়ার্ড — বড়/ছোট হাতের অক্ষর, সংখ্যা ও চিহ্ন (@#!) যোগ করুন", color: "#dc2626" };
    if (score === 3) return { score, label: "মাঝারি — আরও একটু লম্বা ও চিহ্নযুক্ত করুন", color: "#d97706" };
    if (score === 4) return { score, label: "ভালো ও নিরাপদ পাসওয়ার্ড ✓", color: "#059669" };
    return { score, label: "অত্যন্ত শক্তিশালী (হ্যাক-প্রতিরোধী) পাসওয়ার্ড ✓", color: "#047857" };
  }

  function updateStrengthUi(inputId, barId) {
    const inp = $(inputId);
    const bar = $(barId);
    if (!inp || !bar) return;
    const res = evaluatePasswordStrength(inp.value);
    if (!res.label) { bar.innerHTML = ""; return; }
    const pct = Math.min(100, Math.round((res.score / 5) * 100));
    bar.innerHTML =
      `<div style="height:5px;border-radius:99px;background:var(--border);overflow:hidden;margin-bottom:4px;">` +
      `<div style="height:100%;width:${pct}%;background:${res.color};transition:width 0.2s;"></div></div>` +
      `<span style="color:${res.color};font-weight:600;">${esc(res.label)}</span>`;
  }

  function generateStrongPassword(inputId, barId) {
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghijkmnopqrstuvwxyz";
    const digits = "23456789";
    const syms = "@#$!%&*?+";
    const all = upper + lower + digits + syms;
    const pick = (pool) => {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return pool[a[0] % pool.length];
    };
    const chars = [pick(upper), pick(upper), pick(lower), pick(lower), pick(digits), pick(digits), pick(syms), pick(syms)];
    for (let i = 0; i < 8; i++) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      const j = a[0] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const pw = chars.join("");
    const inp = $(inputId);
    if (inp) {
      inp.value = pw;
      inp.type = "text";
      updateStrengthUi(inputId, barId);
    }
    copyText(pw, "১৬-অক্ষরের শক্তিশালী পাসওয়ার্ড তৈরি ও কপি হয়েছে! নিরাপদ জায়গায় সংরক্ষণ করুন।");
  }

  function init() {
    ensureEscrowProPanel();
    ensureReferralPanel();
    handleDeepLinks();

    $("regPass")?.addEventListener("input", () => updateStrengthUi("regPass", "regPassStrengthBar"));
    $("otpNewPassInput")?.addEventListener("input", () => updateStrengthUi("otpNewPassInput", "otpPassStrengthBar"));

    document.querySelectorAll('[data-tab="escrow"], [data-nav-tab="escrow"]').forEach((b) => {
      b.addEventListener("click", () => setTimeout(refreshEscrowPro, 160));
    });
    document.querySelectorAll('[data-tab="user-profile"], [data-nav-tab="user-profile"]').forEach((b) => {
      b.addEventListener("click", () => setTimeout(refreshReferrals, 160));
    });
    root.addEventListener("omni-tab-change", (e) => {
      const t = e.detail?.tab;
      if (t === "escrow") refreshEscrowPro();
      if (t === "user-profile") refreshReferrals();
    });
  }

  root.OmniMarketPro = {
    refreshEscrowPro,
    refreshReferrals,
    createMilestone,
    deliverMilestone,
    requestRevision,
    milestoneAction,
    signContract,
    printSelectedInvoice: () => openPrintableInvoice(selectedOrderId),
    openPrintableInvoice,
    submitDetailedReview,
    replyReview,
    openPublicProfile,
    openMyPublicProfile: () => {
      if (!root.state?.user) return toast("আগে লগইন করুন।");
      openPublicProfile(root.state.user.username);
    },
    copyShareUrl: (u) => copyText(u, "শেয়ারযোগ্য লিংক কপি হয়েছে!"),
    copyGigLink: (id) => copyText(`${location.origin}${location.pathname}?gig=${encodeURIComponent(id)}`, "গিগ লিংক কপি হয়েছে!"),
    applyReferralCode,
    generateStrongPassword,
    updateStrengthUi
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
