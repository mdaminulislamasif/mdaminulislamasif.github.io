/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE PRO USER PROFILE STUDIO (v41.0)
 * 100% Live Cloudflare D1 SQL (41 Tables • 145 Edge Routes):
 *  1. 360° Public Verified Profile Card (Cover Banner, Avatar, Blue/Gold Badge,
 *     Availability, Hourly Rate, Bio, Skills, Social Links, Portfolio, Active Gigs,
 *     Follow, Tip, Message, Shareable URL ?profile=username, 1-Click CV/Resume Export)
 *  2. Full Live Profile Editor (saves directly to Cloudflare D1 user_profiles)
 *  3. Portfolio & Case Studies Manager (Add / Remove Projects in D1)
 *  4. Verified Profiles Directory (Search & Inspect Any Creator/Freelancer)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "view";
  let viewingUsername = "";
  let profileData = null;
  let directoryList = [];
  let dirQuery = "";

  const COVER_GRADIENTS = {
    emerald: "linear-gradient(135deg, #065f46 0%, #0f766e 50%, #0284c7 100%)",
    blue: "linear-gradient(135deg, #1d4ed8 0%, #4f46e5 55%, #06b6d4 100%)",
    violet: "linear-gradient(135deg, #6d28d9 0%, #a21caf 55%, #ec4899 100%)",
    gold: "linear-gradient(135deg, #92400e 0%, #d97706 55%, #f59e0b 100%)",
    crimson: "linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #ea580c 100%)"
  };

  const PRESET_AVATARS = [
    { label: "🏆 Brand Pro", url: "./assets/images/brand-emblem-pro.jpg" },
    { label: "💻 SaaS Dev", url: "./assets/images/gig-saas.jpg" },
    { label: "🤖 AI Bot", url: "./assets/images/gig-bot.jpg" },
    { label: "🎮 Gaming", url: "./assets/images/gig-gaming.jpg" },
    { label: "🎨 Creative", url: "./assets/images/gig-portfolio.jpg" }
  ];

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function badgeChip(badge) {
    if (badge === "GOLD_PRO") return `<span class="pill" style="background:rgba(250,204,21,0.22);color:#fde047;border:1px solid rgba(250,204,21,0.55);">👑 GOLD PRO VERIFIED ✓</span>`;
    if (badge === "BLUE_VERIFIED") return `<span class="pill pill-blue">🔵 VERIFIED ✓</span>`;
    return `<span class="pill">👤 MEMBER</span>`;
  }

  function availChip(av) {
    if (av === "AVAILABLE") return `<span class="pill pill-green">🟢 কাজের জন্য ফ্রি (Available)</span>`;
    if (av === "BUSY") return `<span class="pill pill-warn">🟠 ব্যস্ত (Busy)</span>`;
    return `<span class="pill pill-blue">🔵 অফারের জন্য ওপেন</span>`;
  }

  async function loadProfile(username, silent = false) {
    try {
      const target = (username !== undefined ? username : viewingUsername) || root.state?.user?.username || "asif_dev";
      viewingUsername = target;
      const [pRes, dRes] = await Promise.all([
        api(`/api/v1/profile/get?username=${encodeURIComponent(target)}`),
        api(`/api/v1/profile/directory?q=${encodeURIComponent(dirQuery)}`).catch(() => ({ profiles: [] }))
      ]);
      profileData = pRes.profile;
      directoryList = dRes.profiles || [];
      render();
      if (!silent) toast(`👤 @${profileData.username}-এর লাইভ প্রোফাইল লোড হয়েছে!`);
    } catch (e) {
      if (!silent) toast(`⚠️ ${e.message}`);
    }
  }

  function openUserProfile(username) {
    activeView = "view";
    if (typeof root.switchTab === "function") root.switchTab("user-profile");
    loadProfile(username || root.state?.user?.username || "asif_dev", true);
  }

  function setView(v) {
    activeView = v || "view";
    render();
    if (!profileData) loadProfile(viewingUsername, true);
  }

  async function saveProfileEdits() {
    const payload = {
      displayName: ($("profEditName")?.value || "").trim(),
      headline: ($("profEditHeadline")?.value || "").trim(),
      bio: ($("profEditBio")?.value || "").trim(),
      avatarUrl: ($("profEditAvatar")?.value || "").trim(),
      coverTheme: $("profEditCover")?.value || "emerald",
      location: ($("profEditLocation")?.value || "").trim(),
      hourlyRateUsd: Number($("profEditRate")?.value || 25),
      availability: $("profEditAvail")?.value || "AVAILABLE",
      skillsCsv: ($("profEditSkills")?.value || "").trim(),
      languagesCsv: ($("profEditLangs")?.value || "").trim(),
      education: ($("profEditEdu")?.value || "").trim(),
      experienceYears: Number($("profEditExp")?.value || 2)
    };
    try {
      const r = await api("/api/v1/profile/save", { method: "POST", body: JSON.stringify(payload) });
      toast(r.message);
      activeView = "view";
      await loadProfile(r.username, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function addPortfolioItem() {
    const title = ($("profPfTitle")?.value || "").trim();
    const url = ($("profPfUrl")?.value || "").trim();
    const stack = ($("profPfStack")?.value || "").trim();
    const result = ($("profPfResult")?.value || "").trim();
    try {
      const r = await api("/api/v1/profile/portfolio", {
        method: "POST",
        body: JSON.stringify({ action: "ADD", title, url, stack, result })
      });
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function removePortfolioItem(projectId) {
    try {
      const r = await api("/api/v1/profile/portfolio", {
        method: "POST",
        body: JSON.stringify({ action: "REMOVE", projectId })
      });
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function followCurrent() {
    if (!profileData) return;
    try {
      const r = await api("/api/v1/profile/follow", {
        method: "POST",
        body: JSON.stringify({ username: profileData.username })
      });
      toast(r.message);
      await loadProfile(profileData.username, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function copyProfileLink() {
    const u = profileData?.username || "asif_dev";
    const shareUrl = `${root.location.origin}/?profile=${encodeURIComponent(u)}`;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(shareUrl).catch(() => {});
    toast(`🔗 প্রোফাইল লিংক কপি হয়েছে: ${shareUrl}`);
  }

  function downloadProfileResume() {
    const p = profileData;
    if (!p) return;
    const lines = [
      "============================================================",
      `OMNIWORK ARENA — VERIFIED PRO PROFILE & RESUME`,
      "============================================================",
      `Name         : ${p.displayName} (@${p.username})`,
      `Headline     : ${p.headline}`,
      `Badge / KYC  : ${p.badge} | KYC Tier ${p.kycTier} (${p.kycStatus})`,
      `Location     : ${p.location} | Mode: ${p.activeMode}`,
      `Hourly Rate  : $${p.hourlyRateUsd}/hr | Experience: ${p.experienceYears} yrs`,
      `Availability : ${p.availability}`,
      `Education    : ${p.education || "N/A"}`,
      `Languages    : ${(p.languages || []).join(", ")}`,
      `Skills       : ${(p.skills || []).join(", ")}`,
      "",
      "BIO:",
      p.bio || "",
      "",
      "PORTFOLIO CASE STUDIES:",
      ...(p.portfolio || []).map((pf, i) => `${i + 1}. ${pf.title} [${pf.stack}] — ${pf.result} (${pf.url || "N/A"})`),
      "",
      `Live Verified Profile: https://asifgk.pages.dev/?profile=${p.username}`,
      "============================================================"
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `OmniWork-Profile-${p.username}.txt`;
    a.click();
    toast("📄 ভেরিফায়েড প্রোফাইল CV/Resume ডাউনলোড হয়েছে!");
  }

  function searchDirectory(val) {
    dirQuery = String(val || "").trim();
    loadProfile(viewingUsername, true);
  }

  function renderProfileView() {
    const p = profileData;
    if (!p) return `<div class="panel"><p class="muted">⏳ Cloudflare D1 থেকে লাইভ প্রোফাইল লোড হচ্ছে...</p></div>`;
    const grad = COVER_GRADIENTS[p.coverTheme] || COVER_GRADIENTS.emerald;
    return `
      <!-- Pro Profile Hero Cover Card -->
      <div class="panel" style="padding:0;overflow:hidden;margin-bottom:14px;">
        <div style="height:126px;background:${grad};position:relative;padding:14px;display:flex;justify-content:flex-end;align-items:flex-start;gap:6px;">
          ${availChip(p.availability)}
          ${badgeChip(p.badge)}
        </div>
        <div style="padding:0 18px 18px;margin-top:-42px;position:relative;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;">
            <div style="display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;">
              <img src="${esc(p.avatarUrl)}" alt="${esc(p.displayName)}" style="width:86px;height:86px;border-radius:20px;object-fit:cover;border:3px solid var(--surface,#0f172a);box-shadow:0 10px 28px rgba(0,0,0,0.45);" />
              <div style="padding-top:46px;">
                <h2 style="margin:0;font-size:1.35rem;">${esc(p.displayName)} <span class="muted small">@${esc(p.username)}</span></h2>
                <div class="small" style="color:var(--brand);font-weight:700;margin-top:2px;">${esc(p.headline)}</div>
                <div class="small muted" style="margin-top:3px;">📍 ${esc(p.location)} • 💼 মোড: <strong>${esc(p.activeMode)}</strong> • ⏱️ ${p.experienceYears} বছর অভিজ্ঞতা • 💰 <strong>$${p.hourlyRateUsd}/ঘণ্টা</strong></div>
              </div>
            </div>
            <div class="row-actions" style="gap:6px;">
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.followCurrent()">➕ ফলো (${p.followersCount})</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('messages')">💬 মেসেজ</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower?.tipCreator('','${esc(p.username)}',5)">💸 $5 টিপ</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.copyProfileLink()">🔗 লিংক কপি</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.downloadProfileResume()">📄 CV ডাউনলোড</button>
              ${p.isOwner ? `<button class="btn btn-primary btn-sm" type="button" onclick="OmniProfileHub.setView('edit')">✏️ এডিট প্রোফাইল</button>` : ""}
            </div>
          </div>

          <div class="stats-grid" style="margin-top:14px;">
            <div class="stat-card"><span class="muted small">👁️ প্রোফাইল ভিউ</span><strong>${p.profileViews}</strong><span class="small muted">লাইভ D1 কাউন্ট</span></div>
            <div class="stat-card"><span class="muted small">👥 ফলোয়ার</span><strong>${p.followersCount}</strong><span class="small muted">কমিউনিটি নেটওয়ার্ক</span></div>
            <div class="stat-card"><span class="muted small">🪪 KYC ও ভেরিফিকেশন</span><strong>Tier ${p.kycTier}</strong><span class="small" style="color:var(--brand);">${p.emailVerified ? "Email ✓" : "Email Pending"} • ${esc(p.kycStatus)}</span></div>
            <div class="stat-card"><span class="muted small">🛍️ সার্ভিস ও অর্ডার</span><strong>${(p.gigs || []).length} গিগ</strong><span class="small muted">${p.ordersCount} অর্ডার ${p.walletUsd !== null ? `• ওয়ালেট $${p.walletUsd}` : ""}</span></div>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="stack-list" style="gap:12px;">
          <div class="panel">
            <h3>📝 আমার সম্পর্কে (About & Bio)</h3>
            <p style="line-height:1.65;margin:6px 0;">${esc(p.bio)}</p>
            ${p.education ? `<div class="small muted" style="margin-top:6px;">🎓 শিক্ষা: <strong>${esc(p.education)}</strong></div>` : ""}
            <div class="small muted" style="margin-top:4px;">🗣️ ভাষা: <strong>${esc((p.languages || []).join(" • "))}</strong></div>
          </div>

          <div class="panel">
            <h3>🛠️ দক্ষতা ও স্কিলস (${(p.skills || []).length})</h3>
            <div class="row-actions" style="gap:6px;margin-top:8px;">
              ${(p.skills || []).map((sk) => `<span class="pill pill-blue">${esc(sk)}</span>`).join("")}
            </div>
          </div>

          <div class="panel">
            <h3>🔗 কানেক্টেড সোশ্যাল মিডিয়া (${(p.socialLinks || []).length})</h3>
            ${(p.socialLinks || []).length ? (p.socialLinks || []).map((lk) => `
              <div class="item-row" style="justify-content:space-between;margin-top:6px;">
                <span class="small"><strong>${esc(lk.platform.toUpperCase())}</strong> • ${esc(lk.handle)} ✓</span>
                <a class="btn btn-outline btn-sm" href="${esc(lk.profile_url)}" target="_blank" rel="noopener noreferrer">ভিজিট ↗</a>
              </div>
            `).join("") : `<p class="small muted">কোনো সোশ্যাল লিংক যুক্ত নেই। <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('social-power');setTimeout(()=>OmniSocialPower?.setView('verify'),60)">🔗 লিংক যোগ করুন</button></p>`}
          </div>
        </div>

        <div class="stack-list" style="gap:12px;">
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin:0;">💼 পোর্টফোলিও ও কেস স্টাডি (${(p.portfolio || []).length})</h3>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('portfolio')">➕ ম্যানেজ</button>
            </div>
            ${(p.portfolio || []).map((pf) => `
              <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:4px;margin-top:8px;">
                <div style="display:flex;justify-content:space-between;width:100%;gap:6px;">
                  <strong>${esc(pf.title)}</strong>
                  ${pf.url ? `<a class="btn btn-outline btn-sm" href="${esc(pf.url)}" target="_blank" rel="noopener noreferrer">লাইভ ↗</a>` : ""}
                </div>
                <div class="small muted">Stack: ${esc(pf.stack)}</div>
                <div class="small" style="color:var(--brand);">🏆 ফলাফল: ${esc(pf.result)}</div>
              </div>
            `).join("") || `<p class="small muted" style="margin-top:6px;">এখনো কোনো প্রজেক্ট যুক্ত হয়নি।</p>`}
          </div>

          <div class="panel">
            <h3>🛍️ সক্রিয় সার্ভিস / গিগস (${(p.gigs || []).length})</h3>
            ${(p.gigs || []).map((g) => `
              <div class="item-row" style="justify-content:space-between;margin-top:6px;">
                <div><strong>${esc(g.title)}</strong><div class="small muted">${esc(g.category)} • ★ ${Number(g.rating_avg || 5).toFixed(1)} (${g.reviews_count || 0})</div></div>
                <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('explore')">$${g.price_usd} দেখুন</button>
              </div>
            `).join("") || `<p class="small muted">কোনো সার্ভিস পাওয়া যায়নি।</p>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderEditView() {
    const p = profileData || {};
    return `
      <div class="panel">
        <h3>✏️ আপনার প্রোফাইল সম্পূর্ণ কাস্টমাইজ ও সেভ করুন (Cloudflare D1)</h3>
        <p class="muted small">সব পরিবর্তন সাথে সাথেই আপনার পাবলিক প্রোফাইল, মার্কেটপ্লেস ও সোশ্যাল কার্ডে আপডেট হবে।</p>
        <div class="field-grid-2" style="margin-top:10px;">
          <label class="field">পূর্ণ নাম (Display Name)<input id="profEditName" type="text" value="${esc(p.displayName || "")}" /></label>
          <label class="field">পেশাগত শিরোনাম (Headline)<input id="profEditHeadline" type="text" value="${esc(p.headline || "")}" /></label>
          <label class="field">অবস্থান (Location)<input id="profEditLocation" type="text" value="${esc(p.location || "Dhaka, Bangladesh")}" /></label>
          <label class="field">ঘণ্টা প্রতি রেট ($ USD)<input id="profEditRate" type="number" value="${Number(p.hourlyRateUsd || 25)}" min="1" /></label>
          <label class="field">কাজের প্রাপ্যতা (Availability)
            <select id="profEditAvail">
              <option value="AVAILABLE" ${p.availability === "AVAILABLE" ? "selected" : ""}>🟢 কাজের জন্য ফ্রি (Available)</option>
              <option value="OPEN_TO_OFFERS" ${p.availability === "OPEN_TO_OFFERS" ? "selected" : ""}>🔵 অফারের জন্য ওপেন</option>
              <option value="BUSY" ${p.availability === "BUSY" ? "selected" : ""}>🟠 ব্যস্ত (Busy)</option>
            </select>
          </label>
          <label class="field">কভার ব্যানার থিম
            <select id="profEditCover">
              <option value="emerald" ${p.coverTheme === "emerald" ? "selected" : ""}>🟢 Emerald Cyber</option>
              <option value="blue" ${p.coverTheme === "blue" ? "selected" : ""}>🔵 Royal Indigo</option>
              <option value="violet" ${p.coverTheme === "violet" ? "selected" : ""}>🟣 Neon Violet</option>
              <option value="gold" ${p.coverTheme === "gold" ? "selected" : ""}>🟡 Luxury Gold</option>
              <option value="crimson" ${p.coverTheme === "crimson" ? "selected" : ""}>🔴 ROG Crimson</option>
            </select>
          </label>
          <label class="field">অ্যাভাটার ছবি URL<input id="profEditAvatar" type="text" value="${esc(p.avatarUrl || "./assets/images/brand-emblem-pro.jpg")}" /></label>
          <label class="field">অভিজ্ঞতা (বছর)<input id="profEditExp" type="number" value="${Number(p.experienceYears || 2)}" min="0" max="50" /></label>
          <label class="field">দক্ষতা / স্কিলস (কমা দিয়ে)<input id="profEditSkills" type="text" value="${esc((p.skills || []).join(", "))}" /></label>
          <label class="field">ভাষা (কমা দিয়ে)<input id="profEditLangs" type="text" value="${esc((p.languages || ["বাংলা", "English"]).join(", "))}" /></label>
        </div>
        <div class="row-actions" style="margin:8px 0;gap:6px;">
          <span class="small muted">দ্রুত অ্যাভাটার প্রিসেট:</span>
          ${PRESET_AVATARS.map((a) => `<button class="btn btn-outline btn-sm" type="button" onclick="document.getElementById('profEditAvatar').value='${a.url}'">${a.label}</button>`).join("")}
        </div>
        <label class="field" style="margin-top:8px;">শিক্ষাগত যোগ্যতা (Education)<input id="profEditEdu" type="text" value="${esc(p.education || "")}" /></label>
        <label class="field" style="margin-top:8px;">বিস্তারিত বায়ো (Bio)<textarea id="profEditBio" rows="3">${esc(p.bio || "")}</textarea></label>
        <div class="row-actions" style="margin-top:12px;">
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.saveProfileEdits()">💾 Cloudflare D1-এ সেভ করুন</button>
          <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('view')">বাতিল</button>
        </div>
      </div>
    `;
  }

  function renderPortfolioView() {
    const items = profileData?.portfolio || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>➕ নতুন পোর্টফোলিও প্রজেক্ট যোগ করুন</h3>
          <div class="stack-list" style="gap:8px;margin-top:8px;">
            <label class="field">প্রজেক্টের শিরোনাম<input id="profPfTitle" type="text" placeholder="যেমন: Full-Stack E-Commerce Platform" /></label>
            <label class="field">লাইভ ডেমো / GitHub লিংক<input id="profPfUrl" type="text" placeholder="https://..." /></label>
            <label class="field">ব্যবহৃত টেকনোলজি (Tech Stack)<input id="profPfStack" type="text" placeholder="যেমন: React, Cloudflare D1, bKash API" /></label>
            <label class="field">ক্লায়েন্ট ফলাফল (Measurable Result)<input id="profPfResult" type="text" placeholder="যেমন: ৩x সেলস বৃদ্ধি ও ৯৯.৯% আপটাইম" /></label>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.addPortfolioItem()">🚀 প্রোফাইলে যুক্ত করুন</button>
          </div>
        </div>
        <div class="panel">
          <h3>📂 সংরক্ষিত প্রজেক্ট তালিকা (${items.length})</h3>
          ${items.map((pf) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:8px;">
              <div><strong>${esc(pf.title)}</strong><div class="small muted">${esc(pf.stack)} • ${esc(pf.result)}</div></div>
              <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.removePortfolioItem('${esc(pf.id)}')">🗑️ রিমুভ</button>
            </div>
          `).join("") || `<p class="small muted">কোনো পোর্টফোলিও প্রজেক্ট নেই।</p>`}
        </div>
      </div>
    `;
  }

  function renderDirectoryView() {
    return `
      <div class="panel">
        <div class="section-head">
          <div>
            <h3>🌐 ভেরিফায়েড প্রোফাইল ডিরেক্টরি (${directoryList.length})</h3>
            <p class="muted small">যেকোনো ফ্রিল্যান্সার, ক্রিয়েটর বা ক্লায়েন্টের পূর্ণ প্রোফাইল ১ ক্লিকে দেখুন।</p>
          </div>
          <input type="text" value="${esc(dirQuery)}" placeholder="নাম, স্কিল বা শহর খুঁজুন..." oninput="OmniProfileHub.searchDirectory(this.value)" style="min-width:210px;" />
        </div>
        <div class="two-col" style="margin-top:10px;">
          ${directoryList.map((pr) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <img src="${esc(pr.avatarUrl)}" alt="${esc(pr.displayName)}" style="width:48px;height:48px;border-radius:12px;object-fit:cover;" />
                <div>
                  <strong>${esc(pr.displayName)}</strong> <span class="muted small">@${esc(pr.username)}</span>
                  <div class="small muted">${esc(pr.headline)}</div>
                  <div class="small" style="color:var(--brand);">$${pr.hourlyRateUsd}/hr • 👥 ${pr.followersCount} • 👁️ ${pr.profileViews}</div>
                </div>
              </div>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.openUserProfile('${esc(pr.username)}')">প্রোফাইল দেখুন →</button>
            </div>
          `).join("") || `<p class="small muted">কোনো প্রোফাইল পাওয়া যায়নি।</p>`}
        </div>
      </div>
    `;
  }

  function render() {
    const rootEl = $("userProfileRoot");
    if (!rootEl) return;
    const tabs = [
      ["view", "👤 প্রোফাইল ভিউ"],
      ["edit", "✏️ প্রোফাইল এডিট"],
      ["portfolio", "💼 পোর্টফোলিও ম্যানেজার"],
      ["directory", `🌐 সব প্রোফাইল (${directoryList.length})`]
    ];
    let body = "";
    if (activeView === "edit") body = renderEditView();
    else if (activeView === "portfolio") body = renderPortfolioView();
    else if (activeView === "directory") body = renderDirectoryView();
    else body = renderProfileView();

    rootEl.innerHTML = `
      <div class="row-actions" style="margin-bottom:14px;gap:6px;">
        ${tabs.map(([k, lbl]) => `<button class="btn ${activeView === k ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniProfileHub.setView('${k}')">${lbl}</button>`).join("")}
        <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.loadProfile(window.state?.user?.username || 'asif_dev')">🏠 আমার প্রোফাইল</button>
      </div>
      ${body}
    `;
  }

  function init() {
    render();
    // Support shareable ?profile=username deep link
    try {
      const sp = new URLSearchParams(root.location.search);
      const deepUser = sp.get("profile");
      if (deepUser) {
        setTimeout(() => openUserProfile(deepUser), 180);
      }
    } catch {}

    // Clicking the logged-in user pill in top header opens their Pro Profile directly
    const pill = $("userPill");
    if (pill) {
      pill.style.cursor = "pointer";
      pill.title = "আপনার প্রোফাইল খুলুন";
      pill.addEventListener("click", () => openUserProfile(root.state?.user?.username || "asif_dev"));
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-tab='user-profile'], [data-nav-tab='user-profile']");
      if (btn) loadProfile(root.state?.user?.username || viewingUsername || "asif_dev", true);
    });
  }

  root.OmniProfileHub = {
    init,
    loadProfile,
    openUserProfile,
    setView,
    saveProfileEdits,
    addPortfolioItem,
    removePortfolioItem,
    followCurrent,
    copyProfileLink,
    downloadProfileResume,
    searchDirectory
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
