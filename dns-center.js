/**
 * ============================================================================
 * OMNIWORK — REAL CLOUDFLARE 1.1.1.1 DNS CENTER & CUSTOM DOMAIN BINDER (v18.1)
 * - Live DNS-over-HTTPS (DoH) Lookup for ANY Domain (A, AAAA, CNAME, MX, TXT, NS, CAA)
 * - Automatic GitHub Pages + Cloudflare Worker API + SPF/DMARC DNS Record Generator
 * - 1-Click Zone File Copy & Live Propagation Verification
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

  let lastZoneText = "";

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function runDnsLookup(presetDomain) {
    const domain = (presetDomain || $("dnsLookupDomainInput")?.value || "mdaminulislamasif.github.io").trim();
    const type = $("dnsLookupTypeSelect")?.value || "ALL";
    const out = $("dnsLookupResultBox");
    if (presetDomain && $("dnsLookupDomainInput")) $("dnsLookupDomainInput").value = presetDomain;
    if (!out) return;
    out.innerHTML = `<p class="small muted">🔍 Cloudflare 1.1.1.1 DoH দিয়ে <strong>${esc(domain)}</strong>-এর লাইভ DNS চেক করা হচ্ছে...</p>`;
    try {
      const d = await api(`/api/v1/dns/lookup?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`);
      const s = d.summary || {};
      const rows = (d.records || [])
        .map(
          (r) =>
            `<tr><td><span class="pill pill-blue">${esc(r.type)}</span></td>` +
            `<td class="mono">${esc(r.name)}</td>` +
            `<td class="mono" style="word-break:break-all;">${esc(r.data)}</td>` +
            `<td>${Number(r.ttl || 0)}s</td></tr>`
        )
        .join("");
      out.innerHTML =
        `<div class="row-actions" style="gap:6px;flex-wrap:wrap;margin-bottom:10px;">` +
        `<span class="pill pill-green">⚡ ${esc(d.resolver)} (${d.queryMs}ms)</span>` +
        `<span class="pill ${s.hasA || s.hasCname ? "pill-green" : "pill-warn"}">Web DNS: ${s.hasA || s.hasCname ? "সক্রিয় ✓" : "পাওয়া যায়নি"}</span>` +
        `<span class="pill ${s.pointsToGitHub ? "pill-green" : "pill-outline"}">GitHub Pages: ${s.pointsToGitHub ? "বাউন্ড ✓" : "কাস্টম/অন্য"}</span>` +
        `<span class="pill ${s.hasMx ? "pill-green" : "pill-outline"}">MX ইমেইল: ${s.hasMx ? "আছে ✓" : "নেই"}</span>` +
        `<span class="pill ${s.hasSpf ? "pill-green" : "pill-outline"}">SPF: ${s.hasSpf ? "আছে ✓" : "নেই"}</span>` +
        `<span class="pill ${d.dnssecValidated ? "pill-green" : "pill-outline"}">DNSSEC: ${d.dnssecValidated ? "Valid ✓" : "Standard"}</span>` +
        `</div>` +
        (rows
          ? `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr><th>Type</th><th>Host</th><th>Value / Target</th><th>TTL</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<p class="small muted">এই রেকর্ড টাইপে কোনো DNS এন্ট্রি পাওয়া যায়নি।</p>`);
      toast(`✅ ${d.domain}-এর ${s.totalRecords || 0}টি লাইভ DNS রেকর্ড পাওয়া গেছে!`);
    } catch (e) {
      out.innerHTML = `<p class="small" style="color:var(--danger);">⚠️ ${esc(e.message)}</p>`;
      toast(`⚠️ ${e.message}`);
    }
  }

  async function generateDomainPlan(saveToD1 = false) {
    const domain = ($("dnsCustomDomainInput")?.value || "").trim();
    const out = $("dnsPlanResultBox");
    if (!domain) return toast("⚠️ আপনার কাস্টম ডোমেইন লিখুন (যেমন: omniworkbd.com)।");
    if (!out) return;
    out.innerHTML = `<p class="small muted">⚙️ DNS রেকর্ড প্ল্যান তৈরি হচ্ছে...</p>`;
    try {
      const d = await api("/api/v1/dns/domain-plan", {
        method: "POST",
        body: JSON.stringify({ domain, saveToD1 })
      });
      const recs = d.recommendedRecords || [];
      lastZoneText = recs.map((r) => `${r.host}\tIN\t${r.type}\t${r.value} ; ${r.purpose}`).join("\n");
      const rows = recs
        .map(
          (r) =>
            `<tr><td><strong>${esc(r.purpose)}</strong></td>` +
            `<td><span class="pill pill-blue">${esc(r.type)}</span></td>` +
            `<td class="mono">${esc(r.host)}</td>` +
            `<td class="mono" style="word-break:break-all;">${esc(r.value)}</td></tr>`
        )
        .join("");
      out.innerHTML =
        `<div class="easy-tip-bar" style="margin:0 0 10px;">${esc(d.message)}</div>` +
        `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;"><thead><tr><th>কাজ</th><th>Type</th><th>Name / Host</th><th>Target / Value</th></tr></thead><tbody>${rows}</tbody></table></div>` +
        `<div class="row-actions" style="margin-top:10px;gap:8px;flex-wrap:wrap;">` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniDnsCenter.copyZone()">📋 সব DNS রেকর্ড কপি</button>` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniDnsCenter.lookup('${esc(d.domain)}')">🔍 লাইভ প্রোপাগেশন চেক করো</button>` +
        `</div>`;
      toast(d.message);
    } catch (e) {
      out.innerHTML = `<p class="small" style="color:var(--danger);">⚠️ ${esc(e.message)}</p>`;
      toast(`⚠️ ${e.message}`);
    }
  }

  function copyZone() {
    if (!lastZoneText) return toast("আগে একটি ডোমেইনের DNS প্ল্যান তৈরি করুন।");
    navigator.clipboard?.writeText(lastZoneText).catch(() => {});
    toast("📋 সম্পূর্ণ DNS জোন রেকর্ড ক্লিপবোর্ডে কপি হয়েছে!");
  }

  function init() {
    $("dnsLookupBtn")?.addEventListener("click", () => runDnsLookup());
    $("dnsLookupDomainInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); runDnsLookup(); }
    });
    $("dnsGenPlanBtn")?.addEventListener("click", () => generateDomainPlan(false));
    $("dnsSaveDomainBtn")?.addEventListener("click", () => generateDomainPlan(true));
  }

  root.OmniDnsCenter = {
    lookup: runDnsLookup,
    generatePlan: generateDomainPlan,
    copyZone
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
