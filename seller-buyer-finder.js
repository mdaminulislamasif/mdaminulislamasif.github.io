/**
 * ============================================================================
 * OMNIWORK ARENA — SMART SELLER FINDING & BUYER FINDING SYSTEM (v33.0)
 * Two-Way AI-Scored Talent & Client Discovery Engine backed by Cloudflare D1:
 *  1. Seller Finder (for Buyers): Search verified freelancers by Skill, Category,
 *     Max Budget & Match Score % + 1-Click Invite (D1 + Gmail) + Direct Chat
 *  2. Buyer & Hot Leads Finder (for Sellers): Discover open paying buyer jobs,
 *     Low-Competition leads, Buyer Spend history + 1-Click Quick Pitch (D1 + Gmail)
 *  3. Saved Shortlist (localStorage) + Live D1 Instant Modal Pitch/Invite Composer
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const SAVE_KEY = "omniwork_finder_saved_v33";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let mode = "SELLERS"; // SELLERS | BUYERS | SAVED
  let activeCategory = "ALL";
  let lowCompOnly = false;
  let sellersList = [];
  let buyerLeads = [];
  let activeBuyersList = [];
  let inviteCtx = null;

  function loadSaved() {
    try {
      const a = JSON.parse(localStorage.getItem(SAVE_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch { return []; }
  }

  function saveItem(item) {
    const list = loadSaved();
    const exists = list.findIndex((x) => x.key === item.key);
    if (exists >= 0) {
      list.splice(exists, 1);
      toast("🗑️ শর্টলিস্ট থেকে সরানো হয়েছে।");
    } else {
      list.unshift(item);
      toast(`⭐ '${item.title}' শর্টলিস্টে সেভ হয়েছে!`);
    }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(list.slice(0, 40))); } catch {}
    renderResults();
  }

  async function runFinder() {
    const q = String($("finderSearchInput")?.value || "").trim();
    const budget = Number($("finderBudgetInput")?.value || 0);
    const body = $("finderResultsBody");
    if (body && mode !== "SAVED") {
      body.innerHTML = `<div class="panel" style="padding:18px;text-align:center;"><span class="pill pill-blue">🎯 Cloudflare D1 স্মার্ট ম্যাচিং চলছে...</span></div>`;
    }
    if (mode === "SAVED") {
      renderResults();
      return;
    }

    try {
      const params = new URLSearchParams({ mode, category: activeCategory });
      if (q) params.set("q", q);
      if (mode === "SELLERS" && budget > 0) params.set("maxBudget", String(budget));
      if (mode === "BUYERS" && budget > 0) params.set("minBudget", String(budget));
      const r = await fetch(`${API_BASE}/api/v1/finder/match?${params.toString()}`);
      const d = await r.json();
      if (r.ok && d.ok) {
        if (mode === "SELLERS") {
          sellersList = d.sellers || [];
        } else {
          buyerLeads = d.leads || [];
          activeBuyersList = d.buyers || [];
        }
      }
    } catch {}
    updateStats();
    renderResults();
  }

  function updateStats() {
    if ($("fndStatSellers")) $("fndStatSellers").textContent = String(sellersList.length || "Live");
    if ($("fndStatLeads")) $("fndStatLeads").textContent = String(buyerLeads.length || "Live");
    if ($("fndStatSaved")) $("fndStatSaved").textContent = String(loadSaved().length);
  }

  function openInviteModal(direction, targetUsername, defaultSubject, defaultBudget) {
    inviteCtx = { direction, targetUsername };
    const modal = $("finderInviteModal");
    if (!modal) return;
    if ($("fndInvTitle")) {
      $("fndInvTitle").textContent = direction === "PITCH_BUYER"
        ? `💼 বায়ার @${targetUsername}-কে কুইক পিচ / প্রপোজাল পাঠান`
        : `📩 সেলার @${targetUsername}-কে জব ইনভাইট পাঠান`;
    }
    if ($("fndInvSubject")) $("fndInvSubject").value = defaultSubject || "Project Collaboration";
    if ($("fndInvBudget")) $("fndInvBudget").value = String(defaultBudget || 50);
    if ($("fndInvMessage")) {
      $("fndInvMessage").value = direction === "PITCH_BUYER"
        ? `হ্যালো @${targetUsername}, আপনার প্রজেক্টটি দেখেছি। আমি ১০০% এসক্রো সুরক্ষায় দ্রুত ও প্রফেশনাল ডেলিভারি দিতে প্রস্তুত!`
        : `হ্যালো @${targetUsername}, আপনার স্কিল আমাদের প্রজেক্টের সাথে দারুণ মিলেছে। কাজটি নিয়ে কথা বলতে চাইলে রিপ্লাই দিন!`;
    }
    if ($("fndInvStatus")) $("fndInvStatus").textContent = "";
    modal.classList.remove("hidden");
  }

  function closeInviteModal() {
    const m = $("finderInviteModal");
    if (m) m.classList.add("hidden");
  }

  async function sendInviteNow() {
    if (!inviteCtx) return;
    const senderName = ($("fndInvSender")?.value || "OmniWork Pro").trim();
    const subject = ($("fndInvSubject")?.value || "").trim();
    const budgetUsd = Number($("fndInvBudget")?.value || 50);
    const message = ($("fndInvMessage")?.value || "").trim();
    const st = $("fndInvStatus");
    if (message.length < 3) { if (st) st.textContent = "⚠️ মেসেজ লিখুন।"; return; }
    if (st) st.textContent = "⏳ Cloudflare D1 ও Gmail নোটিফিকেশন পাঠানো হচ্ছে...";
    try {
      const r = await fetch(`${API_BASE}/api/v1/finder/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUsername: inviteCtx.targetUsername,
          senderName,
          direction: inviteCtx.direction,
          subject,
          budgetUsd,
          message
        })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        if (st) st.textContent = d.message;
        toast(d.message);
        setTimeout(closeInviteModal, 900);
      } else if (st) {
        st.textContent = `❌ ${d.error || "পাঠানো যায়নি"}`;
      }
    } catch (e) {
      if (st) st.textContent = `❌ ${e?.message || e}`;
    }
  }

  function contactUserSafe(username, topic) {
    if (typeof root.contactMarketplaceUser === "function") {
      root.contactMarketplaceUser(username, topic || "Finder Match");
    } else if (typeof root.switchTab === "function") {
      root.switchTab("messages");
    }
  }

  function setMode(newMode) {
    mode = newMode;
    document.querySelectorAll("[data-fnd-mode]").forEach((b) => {
      b.classList.toggle("btn-brand", b.getAttribute("data-fnd-mode") === mode);
      b.classList.toggle("btn-outline", b.getAttribute("data-fnd-mode") !== mode);
    });
    const budgetLbl = $("finderBudgetLabel");
    if (budgetLbl) {
      budgetLbl.textContent = mode === "BUYERS" ? "মিনিমাম বাজেট ($)" : "সর্বোচ্চ বাজেট ($)";
    }
    runFinder();
  }

  function renderResults() {
    const box = $("finderResultsBody");
    if (!box) return;
    const savedKeys = new Set(loadSaved().map((x) => x.key));

    if (mode === "SAVED") {
      const saved = loadSaved();
      if (!saved.length) {
        box.innerHTML = `<div class="panel" style="padding:22px;text-align:center;">⭐ এখনো কোনো সেলার বা বায়ার লিড সেভ করা হয়নি।</div>`;
        return;
      }
      box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;">
        ${saved.map((it) => `
          <div class="panel" style="padding:14px;">
            <span class="pill ${it.type === "BUYER" ? "pill-green" : "pill-blue"}" style="font-size:10px;">${it.type === "BUYER" ? "🧲 SAVED BUYER LEAD" : "🔍 SAVED SELLER"}</span>
            <strong style="display:block;margin-top:6px;">${esc(it.title)}</strong>
            <div class="small muted" style="margin:4px 0 10px;">@${esc(it.username)} • $${it.budgetUsd}</div>
            <div class="row-actions" style="gap:6px;">
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniFinder.openInviteModal('${it.type === "BUYER" ? "PITCH_BUYER" : "INVITE_SELLER"}','${esc(it.username)}','${esc(it.title)}',${Number(it.budgetUsd || 50)})">📩 যোগাযোগ</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniFinder.toggleSave('${esc(it.key)}','${esc(it.type)}','${esc(it.username)}','${esc(it.title)}',${Number(it.budgetUsd || 50)})">✕ সরাও</button>
            </div>
          </div>`).join("")}
      </div>`;
      return;
    }

    if (mode === "SELLERS") {
      if (!sellersList.length) {
        box.innerHTML = `<div class="panel" style="padding:20px;text-align:center;">কোনো সেলার পাওয়া যায়নি — সার্চ বা বাজেট ফিল্টার পরিবর্তন করে আবার খুঁজুন।</div>`;
        return;
      }
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(295px,1fr));gap:14px;">
          ${sellersList
            .map((s) => {
              const skey = `seller_${s.username}`;
              const isSaved = savedKeys.has(skey);
              return `
              <div class="panel" style="padding:15px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;border-color:rgba(66,133,244,0.38);">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <div class="avatar" style="width:42px;height:42px;font-size:17px;">${esc((s.fullName || "S").slice(0, 1).toUpperCase())}</div>
                      <div>
                        <strong style="font-size:14.5px;display:block;">${esc(s.fullName)} ${s.verified ? "✓" : ""}</strong>
                        <div class="small muted">@${esc(s.username)} • ⭐ ${s.rating} • ${s.gigsCount} গিগ</div>
                      </div>
                    </div>
                    <span class="pill pill-green" style="font-size:11px;">🎯 ${s.matchScore}% Match</span>
                  </div>
                  <p class="small muted" style="margin:0 0 8px;line-height:1.5;">${esc(s.bio)}</p>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
                    ${String(s.skills || "").split(",").slice(0, 4).map((sk) => `<span class="pill pill-outline" style="font-size:10px;">${esc(sk.trim())}</span>`).join("")}
                  </div>
                  <div class="small" style="font-weight:700;color:var(--brand);">শুরু মাত্র $${s.startingUsd} (৳${Math.round(s.startingUsd * 120).toLocaleString()}) থেকে</div>
                </div>
                <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
                  <button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniFinder.openInviteModal('INVITE_SELLER','${esc(s.username)}','Project Invitation for @${esc(s.username)}',${s.startingUsd})">📩 জবে ইনভাইট</button>
                  <button class="btn btn-outline btn-sm" type="button" onclick="OmniFinder.contactUserSafe('${esc(s.username)}','Seller Finder Inquiry')">💬 চ্যাট</button>
                  <button class="btn btn-outline btn-sm" type="button" onclick="OmniFinder.toggleSave('${esc(skey)}','SELLER','${esc(s.username)}','${esc(s.fullName)}',${s.startingUsd})">${isSaved ? "⭐" : "☆"}</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>
      `;
      return;
    }

    // BUYERS Finding Mode
    const leads = lowCompOnly ? buyerLeads.filter((l) => l.competition === "LOW") : buyerLeads;
    box.innerHTML = `
      <div class="row-actions" style="justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
        <label class="toggle-chip" style="display:inline-flex;"><input type="checkbox" ${lowCompOnly ? "checked" : ""} onchange="OmniFinder.toggleLowComp(this.checked)" /> 🟢 শুধু Low-Competition হট বায়ার লিড দেখাও</label>
        <span class="small muted">মোট সক্রিয় বায়ার লিড: <strong>${leads.length}</strong> • ভেরিফায়েড ক্লায়েন্ট: <strong>${activeBuyersList.length}</strong></span>
      </div>
      ${!leads.length
        ? `<div class="panel" style="padding:20px;text-align:center;">কোনো বায়ার লিড পাওয়া যায়নি — ফিল্টার রিসেট করুন অথবা জব বোর্ড দেখুন।</div>`
        : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;">
            ${leads
              .map((l) => {
                const bkey = `buyer_${l.leadId}`;
                const isSaved = savedKeys.has(bkey);
                const compColor = l.competition === "LOW" ? "pill-green" : l.competition === "MEDIUM" ? "pill-warn" : "pill-red";
                return `
                <div class="panel" style="padding:15px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;border-color:rgba(16,185,129,0.42);">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                      <span class="pill pill-green" style="font-size:10.5px;">🎯 ${l.matchScore}% Match</span>
                      <span class="pill ${compColor}" style="font-size:10px;">${l.competition} Comp (${l.proposalsCount} বিড)</span>
                    </div>
                    <strong style="font-size:14.5px;display:block;">${esc(l.title)}</strong>
                    <div class="small muted" style="margin:4px 0 6px;">বায়ার: <strong>@${esc(l.buyerUsername)}</strong> ✓ পেমেন্ট ভেরিফায়েড • ${esc(l.category)}</div>
                    <p class="small muted" style="margin:0 0 8px;line-height:1.5;">${esc(l.description.slice(0, 140))}</p>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
                      <strong style="color:var(--brand);">💰 বাজেট: $${l.budgetUsd} (৳${Math.round(l.budgetUsd * 120).toLocaleString()})</strong>
                      <span class="small muted">খরচ: $${l.buyerSpentUsd}</span>
                    </div>
                  </div>
                  <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniFinder.openInviteModal('PITCH_BUYER','${esc(l.buyerUsername)}','Proposal: ${esc(l.title)}',${l.budgetUsd})">💼 কুইক পিচ পাঠান</button>
                    <button class="btn btn-outline btn-sm" type="button" onclick="OmniFinder.contactUserSafe('${esc(l.buyerUsername)}','${esc(l.title)}')">💬 চ্যাট</button>
                    <button class="btn btn-outline btn-sm" type="button" onclick="OmniFinder.toggleSave('${esc(bkey)}','BUYER','${esc(l.buyerUsername)}','${esc(l.title)}',${l.budgetUsd})">${isSaved ? "⭐" : "☆"}</button>
                  </div>
                </div>`;
              })
              .join("")}
          </div>`}
    `;
  }

  function init() {
    const mount = $("sellerBuyerFinderRoot");
    if (!mount) return;
    const cats = ["ALL", "Web Development", "AI & Automation", "Graphic Design", "Digital Marketing", "Video Editing", "Cyber Security"];
    mount.innerHTML = `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="stat-label">🔍 ভেরিফায়েড সেলার</span><strong id="fndStatSellers" class="stat-value">Live</strong><span class="small muted">AI ম্যাচ স্কোরসহ</span></div>
        <div class="stat-card"><span class="stat-label">🧲 সক্রিয় বায়ার লিড</span><strong id="fndStatLeads" class="stat-value">Live</strong><span class="small muted">পেমেন্ট-ভেরিফায়েড ক্লায়েন্ট</span></div>
        <div class="stat-card"><span class="stat-label">⭐ সেভড শর্টলিস্ট</span><strong id="fndStatSaved" class="stat-value">0</strong><span class="small muted">সেলার + বায়ার লিড</span></div>
        <div class="stat-card"><span class="stat-label">📧 ১-ক্লিক আউটরিচ</span><strong class="stat-value">D1 + Gmail</strong><span class="small muted">অটো ইনভাইট ও পিচ</span></div>
      </div>

      <div class="panel" style="margin-bottom:14px;border-color:var(--brand);">
        <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button class="btn btn-brand" type="button" data-fnd-mode="SELLERS" onclick="OmniFinder.setMode('SELLERS')">🔍 সেলার খুঁজুন (Find Sellers)</button>
          <button class="btn btn-outline" type="button" data-fnd-mode="BUYERS" onclick="OmniFinder.setMode('BUYERS')">🧲 বায়ার ও লিড খুঁজুন (Find Buyers)</button>
          <button class="btn btn-outline" type="button" data-fnd-mode="SAVED" onclick="OmniFinder.setMode('SAVED')">⭐ সেভড শর্টলিস্ট</button>
        </div>

        <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:flex-end;">
          <label class="field" style="flex:2;min-width:220px;">স্কিল, প্রজেক্ট বা ইউজারনেম দিয়ে খুঁজুন
            <input id="finderSearchInput" type="text" placeholder="যেমন: Shopify, React, Python, AI, Logo, SEO..." onkeydown="if(event.key==='Enter')OmniFinder.runFinder()" />
          </label>
          <label class="field" style="max-width:160px;"><span id="finderBudgetLabel">সর্বোচ্চ বাজেট ($)</span>
            <input id="finderBudgetInput" type="number" min="0" placeholder="যেমন: 100" />
          </label>
          <button class="btn btn-brand" type="button" onclick="OmniFinder.runFinder()">🎯 স্মার্ট ম্যাচ খুঁজুন</button>
        </div>

        <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
          ${cats.map((c) => `<button class="filter-chip ${activeCategory === c ? "active" : ""}" type="button" onclick="OmniFinder.setCat('${esc(c)}')">${esc(c)}</button>`).join("")}
        </div>
      </div>

      <div id="finderResultsBody"></div>
    `;
    runFinder();
  }

  root.OmniFinder = {
    init,
    setMode,
    runFinder,
    openInviteModal,
    closeInviteModal,
    sendInviteNow,
    contactUserSafe,
    setCat(c) { activeCategory = c; runFinder(); },
    toggleLowComp(on) { lowCompOnly = Boolean(on); renderResults(); },
    toggleSave(key, type, username, title, budgetUsd) {
      saveItem({ key, type, username, title, budgetUsd });
      updateStats();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
