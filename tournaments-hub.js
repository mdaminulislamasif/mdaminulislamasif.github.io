/**
 * ============================================================================
 * OMNIWORK — PLAY-TO-EARN PER-KILL CASH & ONLINE GAME TOURNAMENT HUB (v56.0)
 * Supports ALL Online Games + Dedicated Free Fire × PUBG Mobile Linking:
 *  - Per-Kill Cash (৳/Kill) + Booyah/WWCD Bonus + Live Interactive Calculator
 *  - Scoreboard Screenshot Proof Upload -> Organizer 1-Click Approve ->
 *    Atomic Real Double-Entry Wallet Credit (bKash / Nagad / Rocket / Bank Withdraw!)
 *  - Permanent Free Fire UID + PUBG Mobile Character ID Account Linking + 1-Click Auto-Fill & Launch
 *  - Anti-Snipe Locked Custom Room ID & Password + Check-In + Knockout Bracket + Points Table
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
  const hasAuthSession = () => Boolean(root.state?.user || localStorage.getItem("omniwork_auth_token"));

  const SUPPORTED_GAMES = [
    "ALL", "Free Fire + PUBG", "Free Fire", "PUBG Mobile", "Valorant", "COD Mobile",
    "eFootball", "Mobile Legends", "CS2", "Chess", "Clash Royale", "Fortnite", "Dota 2"
  ];

  const LINKABLE_GAMES = [
    { key: "free_fire", label: "Free Fire (Garena)", uidHint: "যেমন: 2489104521 (১০ ডিজিট UID)", pkg: "com.dts.freefireth", store: "https://play.google.com/store/apps/details?id=com.dts.freefireth", accent: "#ff5500" },
    { key: "pubg_mobile", label: "PUBG Mobile (Krafton)", uidHint: "যেমন: 51482930412 (Character ID)", pkg: "com.tencent.ig", store: "https://play.google.com/store/apps/details?id=com.tencent.ig", accent: "#eab308" },
    { key: "cod_mobile", label: "Call of Duty Mobile", uidHint: "যেমন: 6849201849201849", pkg: "com.activision.callofduty.shooter", store: "https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter", accent: "#22c55e" },
    { key: "valorant", label: "Valorant (Riot ID)", uidHint: "যেমন: ASIF#BD01", pkg: "", store: "https://playvalorant.com/", accent: "#ff4655" },
    { key: "efootball", label: "eFootball / FC Mobile", uidHint: "যেমন: ASIF-992-841-209", pkg: "jp.konami.pesam", store: "https://play.google.com/store/apps/details?id=jp.konami.pesam", accent: "#3b82f6" },
    { key: "mlbb", label: "Mobile Legends (MLBB)", uidHint: "যেমন: 128492014 (2411)", pkg: "com.mobile.legends", store: "https://play.google.com/store/apps/details?id=com.mobile.legends", accent: "#a855f7" }
  ];

  let viewMode = "lobby"; // lobby | room | bracket | leaderboard | gamelinks | earnings | create
  let tournaments = [];
  let activeGameFilter = "ALL";
  let activeFormatFilter = "ALL";
  let activeEntryFilter = "ALL"; // ALL | FREE | PAID
  let activeDetail = null;
  let activeTournamentId = "";
  let myGameLinks = [];
  let myEarnings = null;
  let automationStatus = null;
  let automationMeta = null;
  let pendingProofDataUrl = "";

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function copyVal(text, msg = "কপি হয়েছে!") {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => toast(text));
    }
  }

  function launchGameApp(gameKey, roomId = "", roomPass = "") {
    const g = LINKABLE_GAMES.find((x) => x.key === gameKey) || LINKABLE_GAMES[0];
    if (roomId) {
      copyVal(`Room ID: ${roomId}${roomPass ? ` | Pass: ${roomPass}` : ""}`, `${g.label}-এর রুম আইডি ও পাসওয়ার্ড কপি হয়েছে! গেম ওপেন হচ্ছে...`);
    } else {
      toast(`${g.label} ওপেন হচ্ছে...`);
    }
    const isAndroid = /Android/i.test(navigator.userAgent || "");
    if (isAndroid && g.pkg) {
      window.location.href = `intent://#Intent;package=${g.pkg};S.browser_fallback_url=${encodeURIComponent(g.store)};end`;
    } else {
      window.open(g.store, "_blank", "noopener");
    }
  }

  function statusBadge(st) {
    const s = String(st || "OPEN").toUpperCase();
    if (s === "OPEN") return `<span class="pill pill-green">রেজিস্ট্রেশন চালু</span>`;
    if (s === "ONGOING") return `<span class="pill pill-blue">লাইভ চলছে</span>`;
    if (s === "COMPLETED") return `<span class="pill">সম্পন্ন</span>`;
    return `<span class="pill pill-red">${esc(s)}</span>`;
  }

  function claimBadge(st) {
    const s = String(st || "PENDING").toUpperCase();
    if (s === "PAID") return `<span class="pill pill-green">ওয়ালেটে জমা ✓</span>`;
    if (s === "REJECTED") return `<span class="pill pill-red">বাতিল</span>`;
    return `<span class="pill pill-warn">যাচাই পেন্ডিং</span>`;
  }

  function setView(mode) {
    viewMode = mode;
    if (mode === "gamelinks") {
      loadGameLinks().then(renderRoot);
      return;
    }
    if (mode === "earnings") {
      loadMyEarnings().then(renderRoot);
      return;
    }
    if (mode === "automation") {
      loadAutomationStatus().then(renderRoot);
      return;
    }
    renderRoot();
  }

  async function loadAutomationStatus() {
    try {
      const [st, models, tasks] = await Promise.all([
        api("/api/v1/automation/status"),
        api("/api/v1/db/schema-models").catch(() => null),
        api("/api/v1/automation/tasks").catch(() => ({ tasks: [] }))
      ]);
      automationStatus = st;
      automationMeta = { models, tasks: tasks?.tasks || [] };
    } catch {
      automationStatus = null;
      automationMeta = null;
    }
  }

  async function loadGameLinks() {
    try {
      const d = await api("/api/v1/tournaments/game-links");
      myGameLinks = d.links || [];
    } catch {
      myGameLinks = [];
    }
  }

  async function loadMyEarnings() {
    try {
      myEarnings = await api("/api/v1/tournaments/my-earnings");
      if (Array.isArray(myEarnings?.links)) myGameLinks = myEarnings.links;
    } catch {
      myEarnings = null;
    }
  }

  async function loadTournaments(silent = false) {
    try {
      const [d] = await Promise.all([api("/api/v1/tournaments/list"), loadGameLinks()]);
      tournaments = d.tournaments || [];
      if (!activeTournamentId && tournaments.length) activeTournamentId = tournaments[0].id;
      const pill = $("navTournamentsPill");
      if (pill) pill.textContent = String(tournaments.length);
      renderRoot();
    } catch (e) {
      if (!silent) toast(`${e.message}`);
    }
  }

  async function openTournament(id, targetView = "room") {
    if (!id) return;
    activeTournamentId = id;
    viewMode = targetView;
    pendingProofDataUrl = "";
    const rootEl = $("tournamentsHubRoot");
    if (rootEl) rootEl.innerHTML = `<div class="panel"><div class="small muted" style="padding:20px;text-align:center;">টুর্নামেন্ট রুম ও কিল-ক্যাশ ডাটা লোড হচ্ছে...</div></div>`;
    try {
      activeDetail = await api(`/api/v1/tournaments/detail?id=${encodeURIComponent(id)}`);
      if (Array.isArray(activeDetail.myGameLinks)) myGameLinks = activeDetail.myGameLinks;
      renderRoot();
    } catch (e) {
      toast(`${e.message}`);
      viewMode = "lobby";
      renderRoot();
    }
  }

  function findBestGameLink(gameName = "") {
    const gn = String(gameName || "").toLowerCase();
    if (gn.includes("pubg") && !gn.includes("free fire")) {
      return myGameLinks.find((l) => l.game_key === "pubg_mobile") || myGameLinks[0] || null;
    }
    if (gn.includes("free fire")) {
      return myGameLinks.find((l) => l.game_key === "free_fire") || myGameLinks.find((l) => l.game_key === "pubg_mobile") || null;
    }
    if (gn.includes("cod")) return myGameLinks.find((l) => l.game_key === "cod_mobile") || null;
    if (gn.includes("valorant")) return myGameLinks.find((l) => l.game_key === "valorant") || null;
    if (gn.includes("football")) return myGameLinks.find((l) => l.game_key === "efootball") || null;
    return myGameLinks[0] || null;
  }

  function renderSubNav() {
    const hasActive = Boolean(activeDetail && activeDetail.tournament);
    const btn = (id, label, disabled = false) =>
      `<button class="btn ${viewMode === id ? "btn-brand" : "btn-outline"} btn-sm" type="button" ${disabled ? "disabled" : ""} onclick="OmniTournaments.setView('${id}')">${label}</button>`;
    return (
      `<div class="panel" style="padding:12px 14px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
      btn("lobby", `সব টুর্নামেন্ট (${tournaments.length})`) +
      btn("room", "ম্যাচ রুম ও কিল ক্যাশ", !hasActive) +
      btn("gamelinks", `Free Fire + PUBG কানেক্ট (${myGameLinks.length})`) +
      btn("earnings", "আমার কিল আয় ও উইথড্র") +
      btn("automation", "২৪/৭ অটোমেশন") +
      btn("bracket", "নকআউট ব্র্যাকেট", !hasActive) +
      btn("leaderboard", "লিডারবোর্ড", !hasActive) +
      btn("create", "+ নতুন টুর্নামেন্ট") +
      `</div>` +
      `<div class="row-actions" style="gap:6px;">` +
      (hasActive ? `<span class="small muted">সিলেক্টেড: <strong>${esc(activeDetail.tournament.title.slice(0, 30))}</strong></span>` : "") +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.refresh()">রিফ্রেশ</button>` +
      `</div></div>`
    );
  }

  function renderLobby() {
    const filtered = tournaments.filter((t) => {
      if (activeGameFilter !== "ALL") {
        const gf = activeGameFilter.toLowerCase();
        const matchGame = t.game_name.toLowerCase() === gf || String(t.linked_games || "").toLowerCase().includes(gf);
        if (!matchGame) return false;
      }
      if (activeFormatFilter !== "ALL" && t.format.toUpperCase() !== activeFormatFilter.toUpperCase()) return false;
      if (activeEntryFilter === "FREE" && Number(t.entry_fee_bdt) > 0) return false;
      if (activeEntryFilter === "PAID" && Number(t.entry_fee_bdt) === 0) return false;
      return true;
    });

    const totalPrize = tournaments.reduce((s, t) => s + Number(t.prize_pool_bdt || 0), 0);
    const openCount = tournaments.filter((t) => t.status === "OPEN").length;
    const maxPerKill = tournaments.reduce((m, t) => Math.max(m, Number(t.per_kill_bdt || 0)), 0);

    const gameChips = SUPPORTED_GAMES.map((g) =>
      `<button class="filter-chip ${activeGameFilter === g ? "active" : ""}" type="button" onclick="OmniTournaments.setGameFilter('${esc(g)}')">${g === "ALL" ? "সব গেম" : esc(g)}</button>`
    ).join("");

    const cards = filtered.length
      ? filtered.map((t) => {
          const pct = Math.min(100, Math.round((Number(t.filled_slots || 0) / Math.max(1, Number(t.max_slots || 32))) * 100));
          const entryLabel = Number(t.entry_fee_bdt) === 0 ? `<span class="pill pill-green">ফ্রি এন্ট্রি</span>` : `<span class="pill pill-warn">এন্ট্রি ৳${Number(t.entry_fee_bdt).toLocaleString()}</span>`;
          const perKill = Number(t.per_kill_bdt || 0);
          const booyah = Number(t.booyah_bonus_bdt || 0);
          return (
            `<div class="panel" style="padding:16px;display:flex;flex-direction:column;gap:10px;">` +
            `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">` +
            `<div class="row-actions" style="gap:6px;flex-wrap:wrap;"><span class="pill pill-blue">${esc(t.game_name)}</span><span class="pill">${esc(t.format)} • ${esc(t.region)}</span>${entryLabel}</div>` +
            statusBadge(t.status) +
            `</div>` +
            `<h3 style="margin:0;font-size:17px;line-height:1.35;">${esc(t.title)}</h3>` +
            `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">` +
            `<div><div class="small muted">প্রতি কিল ক্যাশ</div><strong style="font-size:16px;color:var(--brand);">${perKill > 0 ? `৳${perKill}/কিল` : "র‍্যাংক ক্যাশ"}</strong></div>` +
            `<div><div class="small muted">১ম/বুইয়াহ বোনাস</div><strong style="font-size:16px;">৳${booyah.toLocaleString()}</strong></div>` +
            `<div><div class="small muted">মোট প্রাইজ পুল</div><strong style="font-size:15px;">৳${Number(t.prize_pool_bdt || 0).toLocaleString()}</strong></div>` +
            `</div>` +
            `<div class="small muted">শুরুর সময়: <strong>${esc(t.start_time)}</strong> • পেআউট: <strong>রিয়েল ওয়ালেট → বিকাশ / নগদ</strong></div>` +
            `<div>` +
            `<div style="display:flex;justify-content:space-between;" class="small muted"><span>স্লট পূর্ণ: <strong>${t.filled_slots} / ${t.max_slots}</strong></span><span>${pct}%</span></div>` +
            `<div style="height:7px;border-radius:99px;background:var(--border);overflow:hidden;margin-top:4px;"><div style="height:100%;width:${pct}%;background:var(--brand);"></div></div>` +
            `</div>` +
            `<div class="row-actions" style="gap:6px;margin-top:auto;flex-wrap:wrap;">` +
            `<button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniTournaments.open('${esc(t.id)}','room')">খেলুন ও কিল ক্যাশ নিন</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.open('${esc(t.id)}','bracket')">ব্র্যাকেট</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.open('${esc(t.id)}','leaderboard')">পয়েন্টস</button>` +
            `<button class="btn btn-outline btn-sm" type="button" title="ফেসবুক/হোয়াটসঅ্যাপে শেয়ার করুন" onclick="OmniTournaments.shareTournament('${esc(t.id)}')">📢 শেয়ার</button>` +
            `</div></div>`
          );
        }).join("")
      : `<div class="panel"><div class="small muted" style="padding:20px;text-align:center;">এই ফিল্টারে কোনো টুর্নামেন্ট নেই — নতুন টুর্নামেন্ট তৈরি করুন!</div></div>`;

    return (
      `<div class="panel" style="padding:16px 18px;margin-bottom:16px;border-color:var(--brand);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">` +
      `<div>` +
      `<div class="row-actions" style="gap:6px;margin-bottom:4px;"><span class="pill pill-green">Play-to-Earn লাইভ</span><span class="pill pill-blue">Free Fire × PUBG Mobile কানেক্টেড</span></div>` +
      `<h3 style="margin:0;font-size:18px;">প্রতি কিলে নগদ ৳১০–৳২৫ + বুইয়াহ/চিকেন ডিনারে ৳১,৫০০ সরাসরি ওয়ালেটে!</h3>` +
      `<div class="small muted" style="margin-top:3px;">ম্যাচ খেলে স্কোরবোর্ড স্ক্রিনশট দিন → অর্গানাইজার অ্যাপ্রুভ করলেই টাকা আপনার ওয়ালেটে জমা হয়ে বিকাশ / নগদ / রকেটে তোলা যাবে।</div>` +
      `</div>` +
      `<div class="row-actions" style="gap:8px;flex-wrap:wrap;">` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.setView('gamelinks')">Free Fire + PUBG আইডি কানেক্ট করুন</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.setView('earnings')">আমার কিল আয় ও উইথড্র</button>` +
      `</div></div>` +
      `<div class="kpi-grid" style="margin-bottom:16px;">` +
      `<div class="kpi-card"><div class="kpi-label">সক্রিয় টুর্নামেন্ট</div><div class="kpi-value">${openCount}</div><div class="kpi-foot">মোট ${tournaments.length}টি লাইভ অ্যারেনা</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">সর্বোচ্চ প্রতি কিল ক্যাশ</div><div class="kpi-value" style="color:var(--brand);">৳${maxPerKill}/কিল</div><div class="kpi-foot">+ ৳১,৫০০ জয় বোনাস</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">মোট প্রাইজ পুল</div><div class="kpi-value">৳${totalPrize.toLocaleString()}</div><div class="kpi-foot">রিয়েল ওয়ালেট → বিকাশ/নগদ</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">কানেক্টেড গেম আইডি</div><div class="kpi-value">${myGameLinks.length}টি</div><div class="kpi-foot">Free Fire + PUBG রেডি</div></div>` +
      `</div>` +
      `<div class="panel" style="padding:14px;margin-bottom:16px;">` +
      `<div class="filter-bar" style="margin:0 0 10px;">${gameChips}</div>` +
      `<div class="row-actions" style="gap:8px;flex-wrap:wrap;">` +
      `<select id="trnFormatFilterSel" onchange="OmniTournaments.setFormatFilter(this.value)">` +
      `<option value="ALL" ${activeFormatFilter === "ALL" ? "selected" : ""}>সব ফরম্যাট (Solo/Duo/Squad/5v5/1v1)</option>` +
      `<option value="SOLO" ${activeFormatFilter === "SOLO" ? "selected" : ""}>SOLO</option>` +
      `<option value="DUO" ${activeFormatFilter === "DUO" ? "selected" : ""}>DUO</option>` +
      `<option value="SQUAD" ${activeFormatFilter === "SQUAD" ? "selected" : ""}>SQUAD</option>` +
      `<option value="5V5" ${activeFormatFilter === "5V5" ? "selected" : ""}>5V5</option>` +
      `<option value="1V1" ${activeFormatFilter === "1V1" ? "selected" : ""}>1V1</option>` +
      `</select>` +
      `<select id="trnEntryFilterSel" onchange="OmniTournaments.setEntryFilter(this.value)">` +
      `<option value="ALL" ${activeEntryFilter === "ALL" ? "selected" : ""}>সব এন্ট্রি (ফ্রি + পেইড)</option>` +
      `<option value="FREE" ${activeEntryFilter === "FREE" ? "selected" : ""}>শুধু ফ্রি টুর্নামেন্ট</option>` +
      `<option value="PAID" ${activeEntryFilter === "PAID" ? "selected" : ""}>পেইড টুর্নামেন্ট</option>` +
      `</select>` +
      `</div></div>` +
      `<div class="card-grid">${cards}</div>`
    );
  }

  function renderRoomView() {
    if (!activeDetail?.tournament) return renderLobby();
    const t = activeDetail.tournament;
    const regs = activeDetail.registrations || [];
    const myReg = activeDetail.myRegistration;
    const isOrg = Boolean(activeDetail.isOrganizer);
    const disputes = activeDetail.disputes || [];
    const claims = activeDetail.killClaims || [];
    const cr = activeDetail.cashRule || { per_kill_bdt: t.per_kill_bdt || 15, booyah_bonus_bdt: t.booyah_bonus_bdt || 500, runner_up_bdt: t.runner_up_bdt || 250, third_place_bdt: t.third_place_bdt || 100 };
    const perKill = Number(cr.per_kill_bdt || 0);
    const booyahBonus = Number(cr.booyah_bonus_bdt || 0);
    const runnerUp = Number(cr.runner_up_bdt || 0);
    const thirdPlace = Number(cr.third_place_bdt || 0);

    const bestLink = findBestGameLink(t.game_name);
    const preIgn = myReg?.in_game_name || bestLink?.in_game_name || "";
    const preUid = myReg?.game_uid || bestLink?.game_uid || "";
    const ffLink = myGameLinks.find((l) => l.game_key === "free_fire");
    const pubgLink = myGameLinks.find((l) => l.game_key === "pubg_mobile");
    const isFfOrPubg = /free fire|pubg/i.test(`${t.game_name} ${t.linked_games || ""}`);

    const roomBox = t.roomLocked
      ? `<div style="padding:14px;border-radius:12px;background:var(--surface-2);border:1px dashed var(--border-strong);">` +
        `<strong>কাস্টম রুম ID ও পাসওয়ার্ড লক করা আছে</strong>` +
        `<div class="small muted" style="margin-top:4px;">অ্যান্টি-স্ট্রিম-স্নাইপ নিরাপত্তার জন্য শুধু ভেরিফায়েড রেজিস্টার্ড প্লেয়ার ও অর্গানাইজার রুম আইডি দেখতে পারবেন।</div></div>`
      : `<div style="padding:14px;border-radius:12px;background:var(--brand-soft);border:1px solid var(--brand);">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
        `<div><strong>কাস্টম ম্যাচ রুম আনলক হয়েছে</strong><div class="small muted">রুম আইডি কপি করে নিচের বাটনে চাপলেই সরাসরি গেম ওপেন হবে!</div></div>` +
        `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.copy('${esc(t.room_id)}','রুম আইডি কপি হয়েছে!')">Room ID: ${esc(t.room_id || "অর্গানাইজার দেবেন")}</button>` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.copy('${esc(t.room_pass)}','রুম পাসওয়ার্ড কপি হয়েছে!')">Pass: ${esc(t.room_pass || "—")}</button>` +
        (isFfOrPubg
          ? `<button class="btn btn-primary btn-sm" type="button" onclick="OmniTournaments.launchGame('free_fire','${esc(t.room_id || "")}','${esc(t.room_pass || "")}')">Free Fire ওপেন করুন</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.launchGame('pubg_mobile','${esc(t.room_id || "")}','${esc(t.room_pass || "")}')">PUBG Mobile ওপেন করুন</button>`
          : "") +
        `</div></div></div>`;

    const quickFillChips = (ffLink || pubgLink)
      ? `<div class="row-actions" style="gap:6px;margin-bottom:8px;flex-wrap:wrap;">` +
        `<span class="small muted">১-ক্লিক অটো-ফিল:</span>` +
        (ffLink ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.fillGameId('free_fire')">Free Fire (${esc(ffLink.in_game_name)})</button>` : "") +
        (pubgLink ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.fillGameId('pubg_mobile')">PUBG Mobile (${esc(pubgLink.in_game_name)})</button>` : "") +
        `</div>`
      : `<div class="small muted" style="margin-bottom:8px;">টিপস: <a href="javascript:void(0)" onclick="OmniTournaments.setView('gamelinks')" style="color:var(--brand);font-weight:700;">Free Fire + PUBG আইডি কানেক্ট</a> করে রাখলে প্রতিবার অটো-ফিল হবে!</div>`;

    const regCard = myReg
      ? `<div class="panel" style="padding:16px;border-color:var(--brand);">` +
        `<h3 class="panel-title" style="margin:0 0 6px;">আপনার রেজিস্ট্রেশন কনফার্মড (স্লট #${myReg.seed_no})</h3>` +
        `<div class="small muted">টিম: <strong>${esc(myReg.team_name)}</strong> • IGN: <strong>${esc(myReg.in_game_name)}</strong> • UID: <strong>${esc(myReg.game_uid)}</strong></div>` +
        `<div class="row-actions" style="gap:8px;margin-top:10px;flex-wrap:wrap;">` +
        `<span class="pill ${myReg.payment_status === "REJECTED" ? "pill-red" : "pill-green"}">পেমেন্ট: ${esc(myReg.payment_status)}</span>` +
        (myReg.checked_in
          ? `<span class="pill pill-green">চেক-ইন সম্পন্ন ✓</span>`
          : `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.checkIn()">ম্যাচ চেক-ইন করুন</button>`) +
        `</div></div>`
      : `<div class="panel" style="padding:16px;">` +
        `<h3 class="panel-title" style="margin:0 0 6px;">এই টুর্নামেন্টে রেজিস্টার করুন</h3>` +
        `<p class="panel-sub" style="margin:0 0 8px;">${Number(t.entry_fee_bdt) > 0 ? `এন্ট্রি ফি: ৳${t.entry_fee_bdt} (বিকাশ/নগদ সেন্ড মানি করে TrxID দিন)` : "সম্পূর্ণ ফ্রি এন্ট্রি — ১ ক্লিকে স্লট বুক করুন!"}</p>` +
        quickFillChips +
        `<div class="stack-list">` +
        `<div class="field-grid-2">` +
        `<label class="field">টিম / স্কোয়াডের নাম<input id="trnRegTeam" type="text" value="${esc(preIgn)}" placeholder="যেমন: Team Alpha BD" /></label>` +
        `<label class="field">ইন-গেম নাম (IGN)<input id="trnRegIgn" type="text" value="${esc(preIgn)}" placeholder="যেমন: ASIF_PRO" /></label>` +
        `</div>` +
        `<div class="field-grid-2">` +
        `<label class="field">গেম UID / PUBG ID<input id="trnRegUid" type="text" value="${esc(preUid)}" placeholder="যেমন: 2489104521" /></label>` +
        `<label class="field">স্কোয়াড মেম্বার (কমা দিয়ে, ঐচ্ছিক)<input id="trnRegRoster" type="text" placeholder="Player2, Player3, Player4" /></label>` +
        `</div>` +
        (Number(t.entry_fee_bdt) > 0
          ? `<div class="field-grid-2"><label class="field">পেমেন্ট মাধ্যম<select id="trnRegPayMethod"><option value="bKash">বিকাশ (bKash)</option><option value="Nagad">নগদ (Nagad)</option><option value="Rocket">রকেট</option></select></label><label class="field">Transaction ID (TrxID)<input id="trnRegTrx" type="text" placeholder="যেমন: BK9X4T2M1P" /></label></div>`
          : "") +
        `<button class="btn btn-brand" type="button" onclick="OmniTournaments.registerPlayer()">রেজিস্ট্রেশন কনফার্ম করুন</button>` +
        `</div></div>`;

    const initKills = 5;
    const initTotal = initKills * perKill + booyahBonus;
    const killClaimCard =
      `<div class="panel" style="padding:16px;margin-top:16px;border-color:var(--brand);">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">` +
      `<div><h3 class="panel-title" style="margin:0;">কিল ক্যাশ ক্যালকুলেটর ও টাকা ক্লেইম করুন</h3>` +
      `<p class="panel-sub" style="margin:2px 0 0;">প্রতি কিল <strong>৳${perKill}</strong> + ১ম হলে <strong>৳${booyahBonus.toLocaleString()}</strong> (২য় ৳${runnerUp}, ৩য় ৳${thirdPlace}) — অ্যাপ্রুভ হলেই টাকা রিয়েল ওয়ালেটে!</p></div>` +
      `<span class="pill pill-green" id="trnCalcLiveBadge" style="font-size:13px;">মোট আয়: ৳${initTotal.toLocaleString()}</span>` +
      `</div>` +
      `<div class="stack-list">` +
      `<div class="field-grid">` +
      `<label class="field">কোন গেমে খেলেছেন?<select id="trnClaimGame"><option value="Free Fire" ${/free fire/i.test(t.game_name) ? "selected" : ""}>Free Fire</option><option value="PUBG Mobile" ${/pubg/i.test(t.game_name) && !/free fire/i.test(t.game_name) ? "selected" : ""}>PUBG Mobile</option><option value="${esc(t.game_name)}">${esc(t.game_name)}</option></select></label>` +
      `<label class="field">আপনার মোট কিল (Kills)<input id="trnClaimKills" type="number" min="0" max="60" value="${initKills}" oninput="OmniTournaments.recalcKillCash()" /></label>` +
      `<label class="field">ম্যাচে আপনার র‍্যাংক<select id="trnClaimRank" onchange="OmniTournaments.recalcKillCash()"><option value="1">১ম স্থান (Booyah / WWCD +৳${booyahBonus})</option><option value="2">২য় স্থান (+৳${runnerUp})</option><option value="3">৩য় স্থান (+৳${thirdPlace})</option><option value="4">৪র্থ বা তার নিচে (শুধু কিল ক্যাশ)</option></select></label>` +
      `</div>` +
      `<div class="field-grid-2">` +
      `<label class="field">ইন-গেম নাম (IGN)<input id="trnClaimIgn" type="text" value="${esc(preIgn)}" placeholder="যেমন: ASIF_PRO" /></label>` +
      `<label class="field">গেম UID / Character ID<input id="trnClaimUid" type="text" value="${esc(preUid)}" placeholder="যেমন: 2489104521" /></label>` +
      `</div>` +
      `<div class="field-grid-2">` +
      `<label class="field">স্কোরবোর্ড স্ক্রিনশট আপলোড (ঐচ্ছিক, দ্রুত ভেরিফাই হবে)<input id="trnClaimShot" type="file" accept="image/*" onchange="OmniTournaments.handleShotFile(this)" /></label>` +
      `<label class="field">ম্যাচ নোট (ম্যাপ/সময়)<input id="trnClaimNote" type="text" placeholder="যেমন: Bermuda / Erangel Match #1" /></label>` +
      `</div>` +
      `<div id="trnShotPreviewBox" class="small muted"></div>` +
      `<button class="btn btn-brand" type="button" onclick="OmniTournaments.submitKillClaim()">কিল ক্যাশ ক্লেইম জমা দিন (ওয়ালেটে টাকা নিন)</button>` +
      `</div></div>`;

    const claimsRows = claims.length
      ? claims.map((c) =>
          `<div class="list-row" style="flex-direction:column;align-items:stretch;gap:6px;">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">` +
          `<div><strong>@${esc(c.username)}</strong> (${esc(c.game_name)} • ${esc(c.in_game_name)} • UID: ${esc(c.game_uid)})</div>` +
          `<div class="row-actions" style="gap:6px;"><strong style="color:var(--brand);">৳${Number(c.total_payout_bdt).toLocaleString()}</strong>${claimBadge(c.status)}</div>` +
          `</div>` +
          `<div class="small muted">${c.kills_claimed} কিল × ৳${c.per_kill_bdt} + র‍্যাংক #${c.placement_rank || "-"} বোনাস ৳${c.win_bonus_bdt}${c.proof_note ? " • " + esc(c.proof_note) : ""}${c.ledger_tx_id ? " • Tx: " + esc(c.ledger_tx_id) : ""}</div>` +
          (c.proof_image_url ? `<div><img src="${esc(c.proof_image_url)}" alt="Scoreboard" style="max-height:110px;border-radius:8px;border:1px solid var(--border);cursor:pointer;" onclick="window.open(this.src,'_blank')" /></div>` : "") +
          (isOrg && c.status === "PENDING"
            ? `<div class="row-actions" style="gap:6px;margin-top:2px;">` +
              `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.approveKillClaim('${esc(c.id)}','APPROVE')">অ্যাপ্রুভ ও ওয়ালেটে ৳${Number(c.total_payout_bdt).toLocaleString()} জমা দিন</button>` +
              `<button class="btn btn-danger btn-sm" type="button" onclick="OmniTournaments.approveKillClaim('${esc(c.id)}','REJECT')">বাতিল</button>` +
              `</div>`
            : "") +
          `</div>`
        ).join("")
      : `<div class="small muted" style="padding:10px;">এখনো কোনো কিল ক্যাশ ক্লেইম জমা পড়েনি — ম্যাচ খেলে প্রথম ক্লেইম করুন!</div>`;

    const orgPanel = isOrg
      ? `<div class="panel" style="padding:16px;margin-top:16px;border-color:var(--primary);">` +
        `<h3 class="panel-title" style="margin:0 0 8px;">অর্গানাইজার কন্ট্রোল প্যানেল</h3>` +
        `<div class="field-grid">` +
        `<label class="field">কাস্টম রুম ID<input id="trnOrgRoomId" type="text" value="${esc(t.room_id || "")}" placeholder="যেমন: 8845120" /></label>` +
        `<label class="field">রুম পাসওয়ার্ড<input id="trnOrgRoomPass" type="text" value="${esc(t.room_pass || "")}" placeholder="যেমন: 4455" /></label>` +
        `<label class="field">স্ট্যাটাস<select id="trnOrgStatus"><option value="OPEN" ${t.status === "OPEN" ? "selected" : ""}>OPEN</option><option value="ONGOING" ${t.status === "ONGOING" ? "selected" : ""}>ONGOING</option><option value="COMPLETED" ${t.status === "COMPLETED" ? "selected" : ""}>COMPLETED</option><option value="CANCELLED" ${t.status === "CANCELLED" ? "selected" : ""}>CANCELLED</option></select></label>` +
        `</div>` +
        `<label class="field" style="margin-top:8px;">লাইভ স্ট্রিম লিংক (YouTube / Facebook Live, ঐচ্ছিক)<input id="trnOrgStream" type="text" value="${esc(t.stream_url || "")}" placeholder="https://youtube.com/live/..." /></label>` +
        `<div class="row-actions" style="gap:8px;margin-top:10px;flex-wrap:wrap;">` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.saveRoomSettings()">রুম ও স্ট্যাটাস সেভ করুন</button>` +
        `<button class="btn btn-primary btn-sm" type="button" onclick="OmniTournaments.generateBracket()">অটো নকআউট ব্র্যাকেট তৈরি করুন</button>` +
        `</div></div>`
      : "";

    const regRows = regs.length
      ? regs.map((r) =>
          `<div class="list-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;">` +
          `<div><strong>#${r.seed_no} ${esc(r.team_name)}</strong> (${esc(r.in_game_name)} • UID: ${esc(r.game_uid)}) ` +
          `${r.checked_in ? '<span class="pill pill-green" style="font-size:10px;">Checked-In ✓</span>' : ""}` +
          `<div class="small muted">@${esc(r.username)} • ${esc(r.payment_method)} ${r.payment_trx_id ? "• Trx: " + esc(r.payment_trx_id) : ""}</div></div>` +
          `<div class="row-actions" style="gap:6px;">` +
          `<span class="pill ${r.payment_status === "REJECTED" ? "pill-red" : r.payment_status === "PENDING_VERIFY" ? "pill-warn" : "pill-green"}">${esc(r.payment_status)}</span>` +
          (isOrg && r.payment_status === "PENDING_VERIFY"
            ? `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.reviewReg('${esc(r.id)}','APPROVE')">অ্যাপ্রুভ</button><button class="btn btn-danger btn-sm" type="button" onclick="OmniTournaments.reviewReg('${esc(r.id)}','REJECT')">বাতিল</button>`
            : "") +
          `</div></div>`
        ).join("")
      : `<div class="small muted" style="padding:12px;">এখনো কেউ রেজিস্টার করেনি — প্রথম টিম হিসেবে যুক্ত হোন!</div>`;

    const dispRows = disputes.length
      ? disputes.map((d) =>
          `<div class="list-row" style="flex-direction:column;align-items:flex-start;gap:4px;">` +
          `<div style="display:flex;justify-content:space-between;width:100%;"><strong>@${esc(d.reporter_username)}: ${esc(d.reason)}</strong><span class="pill ${d.status === "RESOLVED" ? "pill-green" : "pill-warn"}">${esc(d.status)}</span></div>` +
          (d.evidence_note ? `<div class="small muted">${esc(d.evidence_note)}</div>` : "") +
          (d.resolution ? `<div class="small" style="color:var(--brand);">সমাধান: ${esc(d.resolution)}</div>` : "") +
          (isOrg && d.status === "OPEN" ? `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.resolveDispute('${esc(d.id)}')">সমাধান লিখুন</button>` : "") +
          `</div>`
        ).join("")
      : `<div class="small muted">কোনো অ্যান্টি-চিট বা ম্যাচ ডিসপিউট নেই।</div>`;

    return (
      `<div class="panel" style="padding:18px;margin-bottom:16px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">` +
      `<div><div class="row-actions" style="gap:6px;margin-bottom:6px;"><span class="pill pill-blue">${esc(t.game_name)}</span><span class="pill">${esc(t.format)} • ${esc(t.region)}</span>${statusBadge(t.status)}</div>` +
      `<h2 style="margin:0;">${esc(t.title)}</h2>` +
      `<div class="small muted">অর্গানাইজার: @${esc(t.organizer_username)} • সময়: ${esc(t.start_time)} • স্লট: ${t.filled_slots}/${t.max_slots}</div></div>` +
      `<div class="row-actions" style="gap:8px;flex-wrap:wrap;">` +
      `<div style="text-align:right;"><div class="small muted">মোট প্রাইজ পুল</div><strong style="font-size:22px;color:var(--brand);">৳${Number(t.prize_pool_bdt || 0).toLocaleString()}</strong></div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.shareTournament('${esc(t.id)}')">📢 ফেসবুক / হোয়াটসঅ্যাপে শেয়ার করুন</button>` +
      (t.stream_url ? `<a class="btn btn-danger btn-sm" href="${esc(t.stream_url)}" target="_blank" rel="noopener">লাইভ স্ট্রিম দেখুন</a>` : "") +
      `</div></div>` +
      roomBox +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px;">` +
      `<div class="kpi-card" style="padding:10px;border-color:var(--brand);"><div class="kpi-label">প্রতি কিল ক্যাশ</div><div class="kpi-value" style="font-size:1.1rem;color:var(--brand);">৳${perKill} / কিল</div></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">১ম / বুইয়াহ বোনাস</div><div class="kpi-value" style="font-size:1.05rem;">৳${booyahBonus.toLocaleString()}</div></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">২য় স্থান বোনাস</div><div class="kpi-value" style="font-size:1.05rem;">৳${runnerUp.toLocaleString()}</div></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">৩য় স্থান বোনাস</div><div class="kpi-value" style="font-size:1.05rem;">৳${thirdPlace.toLocaleString()}</div></div>` +
      `</div>` +
      `<div class="small" style="margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);"><strong>টুর্নামেন্টের নিয়মাবলি:</strong> ${esc(t.rules)}</div>` +
      `</div>` +
      `<div class="two-col" style="align-items:start;">` +
      `<div>${regCard}${killClaimCard}${orgPanel}</div>` +
      `<div class="stack-list">` +
      `<div class="panel" style="padding:16px;"><h3 class="panel-title" style="margin:0 0 8px;">কিল ক্যাশ ক্লেইম ও পেআউট তালিকা (${claims.length})</h3><div class="stack-list" style="max-height:360px;overflow-y:auto;">${claimsRows}</div></div>` +
      `<div class="panel" style="padding:16px;"><h3 class="panel-title" style="margin:0 0 8px;">রেজিস্টার্ড টিম ও প্লেয়ার (${regs.length}/${t.max_slots})</h3><div class="stack-list" style="max-height:280px;overflow-y:auto;">${regRows}</div></div>` +
      `<div class="panel" style="padding:16px;"><div class="row-actions" style="justify-content:space-between;margin-bottom:8px;"><h3 class="panel-title" style="margin:0;">অ্যান্টি-চিট ও ম্যাচ ডিসপিউট</h3><button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.fileDispute()">রিপোর্ট করুন</button></div><div class="stack-list">${dispRows}</div></div>` +
      `</div></div>`
    );
  }

  function renderGameLinksView() {
    const linkMap = {};
    for (const l of myGameLinks) linkMap[l.game_key] = l;
    const isLoggedIn = hasAuthSession();

    const cards = LINKABLE_GAMES.map((g) => {
      const saved = linkMap[g.key];
      return (
        `<div class="panel" style="padding:16px;border-left:4px solid ${g.accent};">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">` +
        `<div><h3 style="margin:0;font-size:16px;">${esc(g.label)}</h3>` +
        `<div class="small muted">${saved ? `কানেক্টেড: <strong>${esc(saved.in_game_name)}</strong> • UID: <strong>${esc(saved.game_uid)}</strong> (${esc(saved.server_region)})` : "এখনো কানেক্ট করা হয়নি"}</div></div>` +
        (saved ? `<span class="pill pill-green">কানেক্টেড ✓</span>` : `<span class="pill">নট লিংকড</span>`) +
        `</div>` +
        `<div class="field-grid-2">` +
        `<label class="field">ইন-গেম নাম (IGN)<input id="glk_ign_${g.key}" type="text" value="${esc(saved?.in_game_name || "")}" placeholder="যেমন: ASIF_PRO" /></label>` +
        `<label class="field">গেম UID / Character ID<input id="glk_uid_${g.key}" type="text" value="${esc(saved?.game_uid || "")}" placeholder="${esc(g.uidHint)}" /></label>` +
        `</div>` +
        `<div class="field-grid-2" style="margin-top:8px;">` +
        `<label class="field">সার্ভার<select id="glk_srv_${g.key}"><option value="BD" ${(saved?.server_region || "BD") === "BD" ? "selected" : ""}>Bangladesh (BD)</option><option value="ASIA" ${saved?.server_region === "ASIA" ? "selected" : ""}>Asia</option><option value="INDIA" ${saved?.server_region === "INDIA" ? "selected" : ""}>India</option><option value="GLOBAL" ${saved?.server_region === "GLOBAL" ? "selected" : ""}>Global</option></select></label>` +
        `<label class="field">র‍্যাংক / টিয়ার (ঐচ্ছিক)<input id="glk_tier_${g.key}" type="text" value="${esc(saved?.tier_rank || "")}" placeholder="যেমন: Heroic / Ace / Conqueror" /></label>` +
        `</div>` +
        `<div class="row-actions" style="gap:8px;margin-top:10px;flex-wrap:wrap;">` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.saveGameLink('${g.key}')">${saved ? "আপডেট করুন" : "আইডি কানেক্ট করুন"}</button>` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.launchGame('${g.key}')">গেম ওপেন করুন</button>` +
        `</div></div>`
      );
    }).join("");

    return (
      `<div class="panel" style="padding:18px;margin-bottom:16px;">` +
      `<h3 class="panel-title" style="margin:0 0 6px;">Free Fire × PUBG Mobile গেম অ্যাকাউন্ট কানেক্ট হাব</h3>` +
      `<p class="panel-sub" style="margin:0 0 8px;">কোনো মামা-চাচা বা পেইড পার্টনারশিপ ছাড়াই আসল ই-স্পোর্টস টুর্নামেন্ট প্ল্যাটফর্মের মতো নিজের Free Fire UID ও PUBG Mobile Character ID একবার সেভ করে রাখুন।</p>` +
      `<div class="small" style="padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">` +
      `<strong>কীভাবে কাজ করে?</strong> Garena (Free Fire) বা Krafton (PUBG) কোনো থার্ড-পার্টি ওয়েবসাইটকে পাবলিক অটো-রুম API দেয় না। তাই এখানে একবার আপনার গেম UID কানেক্ট করলে: (১) যেকোনো Free Fire বা PUBG টুর্নামেন্টে ১ ক্লিকে অটো-ফিল হবে, (২) কাস্টম রুম ID/Password কপি করে ১ ক্লিকে সরাসরি গেম ওপেন করা যাবে, (৩) ম্যাচের কিল স্ক্রিনশট জমা দিলেই টাকা আপনার রিয়েল ওয়ালেটে জমা হবে!</div>` +
      (!isLoggedIn ? `<div style="margin-top:10px;"><button class="btn btn-brand btn-sm" type="button" onclick="if(typeof openAuthModal==='function')openAuthModal('login')">কানেক্ট করতে আগে লগইন করুন</button></div>` : "") +
      `</div>` +
      `<div class="card-grid">${cards}</div>`
    );
  }

  function renderEarningsView() {
    const e = myEarnings;
    if (!hasAuthSession() || !e?.authenticated) {
      return (
        `<div class="panel" style="padding:24px;text-align:center;">` +
        `<h3 class="panel-title" style="margin:0 0 8px;">আপনার টুর্নামেন্ট কিল আয় ও ওয়ালেট দেখতে লগইন করুন</h3>` +
        `<p class="panel-sub" style="margin:0 0 14px;">প্রতিটি ভেরিফায়েড কিল ও বুইয়াহ বোনাস আপনার রিয়েল OmniWork ওয়ালেটে জমা হয় এবং বিকাশ/নগদ/ব্যাংকে তোলা যায়।</p>` +
        `<button class="btn btn-brand" type="button" onclick="if(typeof openAuthModal==='function')openAuthModal('login')">লগইন করুন</button>` +
        `</div>`
      );
    }
    const claims = e.claims || [];
    const rows = claims.length
      ? claims.map((c) =>
          `<tr>` +
          `<td><strong>${esc(c.tournament_title || c.tournament_id)}</strong><div class="small muted">${esc(c.game_name)} • ${esc(c.in_game_name)}</div></td>` +
          `<td>${c.kills_claimed} কিল</td>` +
          `<td>#${c.placement_rank || "—"}</td>` +
          `<td><strong style="color:var(--brand);">৳${Number(c.total_payout_bdt).toLocaleString()}</strong></td>` +
          `<td>${claimBadge(c.status)}</td>` +
          `<td class="small muted">${esc(c.ledger_tx_id || "পেন্ডিং")}</td>` +
          `</tr>`
        ).join("")
      : `<tr><td colspan="6" class="muted" style="text-align:center;padding:18px;">এখনো কোনো কিল ক্যাশ ক্লেইম করেননি — যেকোনো টুর্নামেন্ট রুমে গিয়ে কিল ক্লেইম করুন!</td></tr>`;

    return (
      `<div class="kpi-grid" style="margin-bottom:16px;">` +
      `<div class="kpi-card"><div class="kpi-label">ভেরিফায়েড মোট কিল</div><div class="kpi-value">${e.totalKills || 0}</div><div class="kpi-foot">সব টুর্নামেন্ট মিলিয়ে</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">মোট টুর্নামেন্ট আয়</div><div class="kpi-value" style="color:var(--brand);">৳${Number(e.totalPaidBdt || 0).toLocaleString()}</div><div class="kpi-foot">সরাসরি ওয়ালেটে জমা হয়েছে</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">পেন্ডিং ভেরিফিকেশন</div><div class="kpi-value">৳${Number(e.totalPendingBdt || 0).toLocaleString()}</div><div class="kpi-foot">অর্গানাইজার অ্যাপ্রুভের অপেক্ষায়</div></div>` +
      `<div class="kpi-card" style="border-color:var(--brand);"><div class="kpi-label">রিয়েল ওয়ালেট ব্যালেন্স</div><div class="kpi-value" style="color:var(--brand);">৳${Number(e.walletBalanceBdt || 0).toLocaleString()}</div><div class="kpi-foot"><button class="btn btn-brand btn-sm" style="margin-top:6px;width:100%;" type="button" onclick="if(typeof switchTab==='function')switchTab('payment-account')">বিকাশ / নগদে তুলুন</button></div></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">` +
      `<div><h3 class="panel-title" style="margin:0;">আমার কিল ক্যাশ ও পেআউট ইতিহাস</h3><p class="panel-sub" style="margin:2px 0 0;">প্রতিটি অ্যাপ্রুভড পেআউট ডাবল-এন্ট্রি লেজারে স্থায়ীভাবে রেকর্ড থাকে।</p></div>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.setView('lobby')">নতুন ম্যাচ খেলুন</button>` +
      `</div>` +
      `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>টুর্নামেন্ট</th><th>কিল</th><th>র‍্যাংক</th><th>টাকা (৳)</th><th>স্ট্যাটাস</th><th>লেজার Tx</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      `</div>`
    );
  }

  function renderBracketView() {
    if (!activeDetail?.tournament) return renderLobby();
    const matches = activeDetail.matches || [];
    const isOrg = Boolean(activeDetail.isOrganizer);
    const byRound = {};
    for (const m of matches) {
      const r = Number(m.round_no || 1);
      if (!byRound[r]) byRound[r] = [];
      byRound[r].push(m);
    }
    const rounds = Object.keys(byRound).map(Number).sort((a, b) => a - b);

    const colsHtml = rounds.length
      ? `<div style="display:grid;grid-template-columns:repeat(${rounds.length}, minmax(240px, 1fr));gap:14px;overflow-x:auto;padding-bottom:8px;">` +
        rounds.map((r, idx) => {
          const rLabel = idx === rounds.length - 1 ? "গ্র্যান্ড ফাইনাল" : idx === rounds.length - 2 ? "সেমি-ফাইনাল" : `রাউন্ড ${r}`;
          const items = byRound[r].map((m) =>
            `<div style="padding:12px;border-radius:12px;background:var(--surface);border:1px solid ${m.status === "COMPLETED" ? "var(--brand)" : "var(--border)"};box-shadow:var(--shadow-xs);">` +
            `<div style="display:flex;justify-content:space-between;margin-bottom:6px;" class="small muted"><span>ম্যাচ #${m.match_no}</span><span>${esc(m.status)}</span></div>` +
            `<div style="display:flex;justify-content:space-between;padding:5px 8px;border-radius:6px;background:${m.winner && m.winner === m.player_a ? "var(--brand-soft)" : "var(--surface-2)"};margin-bottom:4px;"><strong>${esc(m.player_a)}</strong><strong>${m.score_a}</strong></div>` +
            `<div style="display:flex;justify-content:space-between;padding:5px 8px;border-radius:6px;background:${m.winner && m.winner === m.player_b ? "var(--brand-soft)" : "var(--surface-2)"};"><strong>${esc(m.player_b)}</strong><strong>${m.score_b}</strong></div>` +
            (m.winner ? `<div class="small" style="margin-top:6px;color:var(--brand);font-weight:700;">বিজয়ী: ${esc(m.winner)}</div>` : "") +
            (isOrg && m.player_a !== "TBD" && m.player_b !== "TBD" && m.player_a !== "BYE" && m.player_b !== "BYE"
              ? `<button class="btn btn-outline btn-sm" style="width:100%;margin-top:8px;" type="button" onclick="OmniTournaments.reportMatch('${esc(m.id)}','${esc(m.player_a)}','${esc(m.player_b)}')">ফলাফল আপডেট করুন</button>`
              : "") +
            `</div>`
          ).join("");
          return `<div class="stack-list"><strong style="padding:6px 10px;border-radius:8px;background:var(--surface-2);text-align:center;">${rLabel}</strong>${items}</div>`;
        }).join("") +
        `</div>`
      : `<div class="small muted" style="padding:24px;text-align:center;">এখনো নকআউট ব্র্যাকেট তৈরি করা হয়নি। কমপক্ষে ২টি টিম রেজিস্টার হলে অর্গানাইজার ১ ক্লিকে ব্র্যাকেট তৈরি করতে পারবেন।</div>`;

    return (
      `<div class="panel" style="padding:18px;">` +
      `<div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">` +
      `<div><h3 class="panel-title" style="margin:0;">অটো নকআউট ব্র্যাকেট — ${esc(activeDetail.tournament.title)}</h3><p class="panel-sub" style="margin:2px 0 0;">বিজয়ী আপডেট করলেই অটোমেটিক পরবর্তী রাউন্ডে চলে যাবে।</p></div>` +
      (isOrg ? `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.generateBracket()">অটো ব্র্যাকেট জেনারেট করুন</button>` : "") +
      `</div>${colsHtml}</div>`
    );
  }

  function renderLeaderboardView() {
    if (!activeDetail?.tournament) return renderLobby();
    const lb = activeDetail.leaderboard || [];
    const isOrg = Boolean(activeDetail.isOrganizer);
    const rows = lb.length
      ? lb.map((r, i) =>
          `<tr><td><strong>#${i + 1}</strong></td><td><strong>${esc(r.team_or_player)}</strong></td><td>${r.matches_played}</td><td>${r.booyah_wins}</td><td>${r.kills}</td><td>${r.placement_pts}</td><td><strong style="color:var(--brand);">${r.total_pts}</strong></td><td>${r.prize_won_bdt > 0 ? `<span class="pill pill-green">৳${Number(r.prize_won_bdt).toLocaleString()}</span>` : "—"}</td></tr>`
        ).join("")
      : `<tr><td colspan="8" class="muted" style="text-align:center;padding:18px;">এখনো কোনো ম্যাচ পয়েন্টস যোগ করা হয়নি।</td></tr>`;

    const orgEditor = isOrg
      ? `<div class="panel" style="padding:16px;margin-top:16px;">` +
        `<h3 class="panel-title" style="margin:0 0 8px;">ব্যাটল রয়্যাল পয়েন্টস ও প্রাইজ পেআউট আপডেট</h3>` +
        `<div class="field-grid">` +
        `<label class="field">টিম / প্লেয়ারের নাম<input id="trnLbTeam" type="text" placeholder="Team Alpha BD" /></label>` +
        `<label class="field">মোট কিল (Kills)<input id="trnLbKills" type="number" min="0" value="8" /></label>` +
        `<label class="field">প্লেসমেন্ট পয়েন্ট<input id="trnLbPlace" type="number" min="0" value="12" /></label>` +
        `</div>` +
        `<div class="field-grid" style="margin-top:8px;">` +
        `<label class="field">বুইয়াহ / WWCD জয়<input id="trnLbWins" type="number" min="0" value="1" /></label>` +
        `<label class="field">ম্যাচ সংখ্যা<input id="trnLbMatches" type="number" min="1" value="1" /></label>` +
        `<label class="field">প্রতি কিল পয়েন্ট<input id="trnLbKillVal" type="number" min="1" max="5" value="2" /></label>` +
        `</div>` +
        `<div class="row-actions" style="gap:8px;margin-top:10px;flex-wrap:wrap;">` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.updateLeaderboard()">পয়েন্টস সেভ করুন</button>` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.payoutPrize()">বিজয়ী প্রাইজ পেআউট মার্ক করুন</button>` +
        `</div></div>`
      : "";

    return (
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 4px;">লাইভ পয়েন্টস টেবিল ও লিডারবোর্ড — ${esc(activeDetail.tournament.title)}</h3>` +
      `<p class="panel-sub" style="margin:0 0 12px;">Free Fire, PUBG Mobile, CODM ও সব মাল্টি-ম্যাচ টুর্নামেন্টের অটো-সর্টেড র‍্যাংকিং।</p>` +
      `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>র‍্যাংক</th><th>টিম / প্লেয়ার</th><th>ম্যাচ</th><th>জয় (Booyah)</th><th>কিলস</th><th>প্লেসমেন্ট</th><th>মোট পয়েন্ট</th><th>আয় (৳)</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      `</div>${orgEditor}`
    );
  }

  function renderCreateView() {
    const gameOpts = SUPPORTED_GAMES.filter((g) => g !== "ALL").map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join("") + `<option value="Other Online Game">অন্য যেকোনো অনলাইন গেম</option>`;
    return (
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 4px;">নতুন Play-to-Earn টুর্নামেন্ট তৈরি করুন</h3>` +
      `<p class="panel-sub" style="margin:0 0 14px;">প্রতি কিল ক্যাশ (৳), বুইয়াহ/চিকেন ডিনার বোনাস, Free Fire + PUBG কম্বো ও প্রাইজ পুল সেট করুন।</p>` +
      `<div class="stack-list">` +
      `<div class="field-grid-2">` +
      `<label class="field">টুর্নামেন্টের নাম<input id="trnNewTitle" type="text" placeholder="যেমন: Free Fire × PUBG Night Kill Cash Cup" /></label>` +
      `<label class="field">গেম বাছাই করুন<select id="trnNewGame">${gameOpts}</select></label>` +
      `</div>` +
      `<div class="field-grid">` +
      `<label class="field">ফরম্যাট<select id="trnNewFormat"><option value="SOLO">SOLO</option><option value="SQUAD">SQUAD (4v4)</option><option value="DUO">DUO (2v2)</option><option value="5V5">5V5</option><option value="1V1">1V1</option><option value="CUSTOM">CUSTOM</option></select></label>` +
      `<label class="field">রিজিয়ন<select id="trnNewRegion"><option value="BD">Bangladesh (BD)</option><option value="ASIA">Asia</option><option value="GLOBAL">Global</option></select></label>` +
      `<label class="field">সর্বোচ্চ স্লট / টিম<input id="trnNewSlots" type="number" min="2" max="256" value="48" oninput="OmniTournaments.recalcCreateProfit()" /></label>` +
      `</div>` +
      `<div class="field-grid">` +
      `<label class="field">প্রতি কিল ক্যাশ (৳)<input id="trnNewPerKill" type="number" min="0" value="15" oninput="OmniTournaments.recalcCreateProfit()" /></label>` +
      `<label class="field">১ম / বুইয়াহ বোনাস (৳)<input id="trnNewBooyah" type="number" min="0" value="220" oninput="OmniTournaments.recalcCreateProfit()" /></label>` +
      `<label class="field">২য় / ৩য় বোনাস (৳, কমা দিয়ে)<input id="trnNewPlaceBonuses" type="text" value="100, 55" oninput="OmniTournaments.recalcCreateProfit()" /></label>` +
      `</div>` +
      `<div class="field-grid">` +
      `<label class="field">এন্ট্রি ফি (৳, ফ্রি হলে 0 দিন)<input id="trnNewFee" type="number" min="0" value="30" oninput="OmniTournaments.recalcCreateProfit()" /></label>` +
      `<label class="field">মোট প্রাইজ পুল (৳, অটো হিসাব)<input id="trnNewPrize" type="number" min="0" value="1080" /></label>` +
      `<label class="field">শুরুর তারিখ ও সময়<input id="trnNewStart" type="datetime-local" /></label>` +
      `</div>` +
      `<div id="trnCreateProfitBox" style="padding:12px 14px;border-radius:10px;background:var(--surface-2);border:1px solid var(--brand);font-size:13px;">` +
      `<strong>অর্গানাইজার লাইভ লাভ-লস হিসাব (ফুল ৪৮ স্লটে):</strong> মোট এন্ট্রি আয় <strong>৳1,440</strong> − সর্বোচ্চ প্রাইজ খরচ <strong>৳1,080</strong> (৪৭ কিল ৳705 + ১ম/২য়/৩য় ৳375) = <strong style="color:var(--brand);">আপনার নিশ্চিত নিট লাভ +৳360 (25%) ✓</strong>` +
      `</div>` +
      `<label class="field">লাইভ স্ট্রিম URL (ঐচ্ছিক)<input id="trnNewStream" type="text" placeholder="https://youtube.com/live/..." /></label>` +
      `<label class="field">টুর্নামেন্টের নিয়মাবলি<textarea id="trnNewRules" rows="3" placeholder="১) প্রতিটি ভেরিফায়েড কিলে নগদ টাকা সরাসরি ওয়ালেটে। ২) ম্যাচ শেষে স্কোরবোর্ড স্ক্রিনশট আপলোড করুন।"></textarea></label>` +
      `<div class="row-actions" style="justify-content:flex-end;"><button class="btn btn-outline" type="button" onclick="OmniTournaments.setView('lobby')">ফিরে যান</button><button class="btn btn-brand" type="button" onclick="OmniTournaments.createTournament()">টুর্নামেন্ট প্রকাশ করুন</button></div>` +
      `</div></div>`
    );
  }

  function renderAutomationView() {
    const a = automationStatus;
    if (!a) {
      return `<div class="panel" style="padding:22px;text-align:center;"><div class="small muted">২৪/৭ ক্লাউড অটোমেশন স্ট্যাটাস লোড হচ্ছে...</div></div>`;
    }
    const m = a.modules || {};
    const st = a.stats || {};
    const toggleRow = (key, title, desc, val, locked = false) =>
      `<div class="list-row" style="justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">` +
      `<div style="flex:1;min-width:220px;"><strong>${title}</strong><div class="small muted">${desc}</div></div>` +
      `<div class="row-actions" style="gap:8px;">` +
      `<span class="pill ${val ? "pill-green" : "pill-warn"}">${val ? "চালু (ON) ✓" : "বন্ধ (OFF)"}</span>` +
      (locked
        ? `<span class="small muted">সর্বদা সক্রিয়</span>`
        : `<button class="btn ${val ? "btn-outline" : "btn-brand"} btn-sm" type="button" onclick="OmniTournaments.toggleAutomation('${key}', ${!val})">${val ? "বন্ধ করুন" : "চালু করুন"}</button>`) +
      `</div></div>`;

    const logRows = (a.recentLogs || []).slice(0, 10).map((l) =>
      `<div class="list-row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;">` +
      `<div><strong>${esc(l.title || l.action || "")}</strong><div class="small muted">${esc(l.detail || "")}</div></div>` +
      `<span class="small muted">${esc(String(l.created_at || "").slice(0, 19).replace("T", " "))}</span>` +
      `</div>`
    ).join("") || `<div class="small muted">এখনো কোনো অটোমেশন লগ নেই।</div>`;

    const tasks = automationMeta?.tasks || [];
    const models = automationMeta?.models || null;
    const taskRows = tasks.length
      ? tasks.map((tk) =>
          `<div class="list-row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;">` +
          `<div><strong>${esc(tk.name)}</strong> <span class="pill pill-blue" style="font-size:10px;">${esc(tk.task_type)}</span>` +
          `<div class="small muted">ইন্টারভাল: প্রতি ${tk.schedule_interval_mins} মিনিট • রান: ${tk.run_count || 0} বার${tk.last_result ? " • ফলাফল: " + esc(tk.last_result) : ""}</div></div>` +
          `<span class="pill ${tk.enabled ? "pill-green" : "pill-warn"}">${tk.enabled ? "সক্রিয় ✓" : "বন্ধ"}</span>` +
          `</div>`
        ).join("")
      : `<div class="small muted">কোনো কাস্টম শিডিউল্ড টাস্ক নেই।</div>`;

    const pnlRows = (models?.tournamentProfitOverview || []).slice(0, 8).map((p) =>
      `<tr><td><strong>${esc(p.title.slice(0, 36))}</strong></td><td><span class="pill">${esc(p.status)}</span></td><td>৳${Number(p.projected_gross_bdt || 0).toLocaleString()}</td><td>৳${Number(p.prize_pool_bdt || 0).toLocaleString()}</td><td><strong style="color:${Number(p.projected_net_profit_bdt || 0) >= 0 ? "var(--brand)" : "#ef4444"};">+৳${Number(p.projected_net_profit_bdt || 0).toLocaleString()}</strong></td><td>${p.verified_players || 0}</td></tr>`
    ).join("");

    return (
      `<div class="panel" style="padding:18px;margin-bottom:16px;border-color:var(--brand);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">` +
      `<div>` +
      `<div class="row-actions" style="gap:6px;margin-bottom:4px;"><span class="pill pill-green">২৪/৭ ক্লাউড ক্রন সচল ✓</span><span class="pill pill-blue">${a.ledgerBalanced ? "লেজার ১০০% ব্যালেন্সড ✓" : "লেজার অ্যালার্ট"}</span>${models ? `<span class="pill">${models.tablesCount} টেবিল • ${models.indexesCount} ইনডেক্স • ${(models.views || []).length} SQL ভিউ</span>` : ""}</div>` +
      `<h3 class="panel-title" style="margin:0;">ব্যাকএন্ড ডাটাবেজ মডেল ও ২৪/৭ অটোমেশন সেন্টার (v58.0)</h3>` +
      `<div class="small muted" style="margin-top:3px;">${esc(a.cronSchedule || "")}</div>` +
      `</div>` +
      `<button class="btn btn-brand" type="button" onclick="OmniTournaments.runAutomationNow()">এখনই সব অটোমেশন ও টাস্ক চালান ▶</button>` +
      `</div>` +
      `<div class="kpi-grid" style="margin-bottom:16px;">` +
      `<div class="kpi-card"><div class="kpi-label">সক্রিয় টুর্নামেন্ট</div><div class="kpi-value">${st.openTournaments || 0}</div><div class="kpi-foot">লাইভ চলছে: ${st.liveTournaments || 0}টি</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">পেন্ডিং কিল-ক্যাশ</div><div class="kpi-value" style="color:var(--brand);">${st.pendingKillClaims || 0}</div><div class="kpi-foot">অ্যাপ্রুভের অপেক্ষায়</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">পেন্ডিং বিকাশ/এসক্রো</div><div class="kpi-value">${(st.pendingBkashPayments || 0) + (st.pendingEscrowDeliveries || 0)}</div><div class="kpi-foot">বিকাশ: ${st.pendingBkashPayments || 0} • এসক্রো: ${st.pendingEscrowDeliveries || 0}</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">মোট রিয়েল ইউজার</div><div class="kpi-value">${st.totalUsers || 0}</div><div class="kpi-foot">অটো প্রোটেক্টেড ✓</div></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;margin-bottom:16px;">` +
      `<h3 class="panel-title" style="margin:0 0 10px;">১২টি অটোমেটেড মডিউল (পিসি বন্ধ থাকলেও Cloudflare Edge-এ চলে)</h3>` +
      `<div class="stack-list">` +
      toggleRow("auto_daily_tournaments", "১) অটো ডেইলি Free Fire ও PUBG ম্যাচ শিডিউলার", "প্রতিদিন অটোমেটিক নিশ্চিত-লাভের নতুন Free Fire (৳30) ও PUBG (৳50) টুর্নামেন্ট তৈরি করে।", m.auto_daily_tournaments) +
      toggleRow("auto_tournament_lifecycle", "২) অটো টুর্নামেন্ট লাইভ ও সম্পন্ন আপডেট", "সময় হলেই OPEN → ONGOING (লাইভ) এবং ৪ ঘণ্টা পর অটো COMPLETED করে।", m.auto_tournament_lifecycle) +
      toggleRow("auto_match_reminders", "৩) অটো ম্যাচ শুরুর ৩০-মিনিট রিমাইন্ডার", "ম্যাচ শুরুর ৩০ মিনিট আগে লাইভ অ্যাক্টিভিটিতে রিমাইন্ডার অ্যালার্ট পাঠায়।", m.auto_match_reminders) +
      toggleRow("strict_admin_payout_guard", "৪) ওয়ালেট সিকিউরিটি গার্ড (শুধু অ্যাডমিন পেআউট)", "চালু থাকলে শুধু আপনি (SUPER_ADMIN) আসল ওয়ালেটে কিল ক্যাশ জমা অ্যাপ্রুভ করতে পারবেন — কেউ ভুয়া টাকা বানাতে পারবে না!", m.strict_admin_payout_guard) +
      toggleRow("auto_escrow_release", "৫) ৭২-ঘণ্টা অটো এসক্রো রিলিজ (Fiverr স্টাইল)", "সেলার ডেলিভারি দেওয়ার ৭২ ঘণ্টা পর ডিসপিউট না থাকলে অটোমেটিক ৯০% সেলার ও ১০% ওনার কমিশন রিলিজ হয়।", m.auto_escrow_release) +
      toggleRow("auto_owner_daily_email", "৬) ডেইলি ওনার বিজনেস রিপোর্ট ইমেইল", "প্রতি ২৪ ঘণ্টায় একবার আপনার জিমেইলে (asifgk.hacker@gmail.com) মোট ইউজার, টুর্নামেন্ট, পেন্ডিং পেমেন্ট ও লেজার রিপোর্ট পাঠায়।", m.auto_owner_daily_email) +
      toggleRow("auto_delete_unverified_users", "৭) ইনঅ্যাক্টিভ/আনভেরিফায়েড স্প্যাম ইউজার অটো-ডিলিট", `${m.auto_delete_unverified_days || 7} দিনের পুরোনো ভেরিফাই না করা স্প্যাম অ্যাকাউন্ট অটো ক্লিন করে (আপনার ও ভেরিফায়েড অ্যাকাউন্ট ১০০% সুরক্ষিত)।`, m.auto_delete_unverified_users) +
      toggleRow("auto_ephemeral_cleanup", "৮–১২) অটো OTP/স্টোরি/QR/WebRTC ক্লিন + FTS5 সার্চ + SQLite অপ্টিমাইজ + লেজার অডিট + সাইনড ওয়েবহুক", "প্রতি ১৫ মিনিটে ক্লিনআপ, ডেইলি ব্যাকআপ স্ন্যাপশট, HMAC-SHA256 ওয়েবহুক ও লেজার DEBIT==CREDIT যাচাই করে।", true, true) +
      `</div></div>` +
      (pnlRows
        ? `<div class="panel" style="padding:18px;margin-bottom:16px;"><h3 class="panel-title" style="margin:0 0 8px;">লাইভ SQL ভিউ: টুর্নামেন্ট লাভ-লস হিসাব (v_tournament_profit_overview)</h3><div class="data-table-wrap"><table class="data-table"><thead><tr><th>টুর্নামেন্ট</th><th>স্ট্যাটাস</th><th>মোট আয়</th><th>প্রাইজ পুল</th><th>নিট লাভ</th><th>প্লেয়ার</th></tr></thead><tbody>${pnlRows}</tbody></table></div></div>`
        : "") +
      `<div class="panel" style="padding:18px;margin-bottom:16px;"><h3 class="panel-title" style="margin:0 0 8px;">শিডিউল্ড অটোমেশন টাস্কসমূহ (${tasks.length})</h3><div class="stack-list">${taskRows}</div></div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 10px;">সাম্প্রতিক অটোমেশন এক্সিকিউশন লগ</h3>` +
      `<div class="stack-list">${logRows}</div></div>`
    );
  }

  function renderRoot() {
    const el = $("tournamentsHubRoot");
    if (!el) return;
    let body = "";
    if (viewMode === "room") body = renderRoomView();
    else if (viewMode === "gamelinks") body = renderGameLinksView();
    else if (viewMode === "earnings") body = renderEarningsView();
    else if (viewMode === "automation") body = renderAutomationView();
    else if (viewMode === "bracket") body = renderBracketView();
    else if (viewMode === "leaderboard") body = renderLeaderboardView();
    else if (viewMode === "create") body = renderCreateView();
    else body = renderLobby();
    el.innerHTML = renderSubNav() + body;
  }

  function fillGameId(gameKey) {
    const l = myGameLinks.find((x) => x.game_key === gameKey);
    if (!l) return toast("এই গেমের আইডি এখনো কানেক্ট করা নেই।");
    if ($("trnRegIgn")) $("trnRegIgn").value = l.in_game_name;
    if ($("trnRegUid")) $("trnRegUid").value = l.game_uid;
    if ($("trnRegTeam") && !$("trnRegTeam").value.trim()) $("trnRegTeam").value = l.in_game_name;
    if ($("trnClaimIgn")) $("trnClaimIgn").value = l.in_game_name;
    if ($("trnClaimUid")) $("trnClaimUid").value = l.game_uid;
    toast(`${l.game_label} আইডি (${l.in_game_name}) অটো-ফিল হয়েছে!`);
  }

  function recalcCreateProfit() {
    const slots = Math.max(2, Math.min(256, Number($("trnNewSlots")?.value || 48)));
    const fee = Math.max(0, Number($("trnNewFee")?.value || 0));
    const perKill = Math.max(0, Number($("trnNewPerKill")?.value || 0));
    const booyah = Math.max(0, Number($("trnNewBooyah")?.value || 0));
    const pbParts = String($("trnNewPlaceBonuses")?.value || "0,0").split(",").map((x) => Math.max(0, Number(x.trim()) || 0));
    const r2 = pbParts[0] || 0;
    const r3 = pbParts[1] || 0;
    const maxKills = Math.max(0, slots - 1) * perKill;
    const winBonuses = booyah + r2 + r3;
    const maxPayout = maxKills + winBonuses;
    const grossRev = fee * slots;
    const netProfit = grossRev - maxPayout;
    const pct = grossRev > 0 ? Math.round((netProfit / grossRev) * 100) : 0;
    if ($("trnNewPrize")) $("trnNewPrize").value = String(maxPayout);
    const box = $("trnCreateProfitBox");
    if (!box) return;
    if (netProfit >= 0) {
      box.style.borderColor = "var(--brand)";
      box.innerHTML = `<strong>অর্গানাইজার লাইভ লাভ-লস হিসাব (ফুল ${slots} স্লটে):</strong> মোট এন্ট্রি আয় <strong>৳${grossRev.toLocaleString()}</strong> − সর্বোচ্চ প্রাইজ খরচ <strong>৳${maxPayout.toLocaleString()}</strong> (কিল ৳${maxKills.toLocaleString()} + র‍্যাংক বোনাস ৳${winBonuses.toLocaleString()}) = <strong style="color:var(--brand);">আপনার নিশ্চিত নিট লাভ +৳${netProfit.toLocaleString()} (${pct}%) ✓</strong>`;
    } else {
      box.style.borderColor = "#ef4444";
      box.innerHTML = `<strong style="color:#ef4444;">সতর্কতা — এই হিসাবে লস হবে!</strong> মোট এন্ট্রি আয় <strong>৳${grossRev.toLocaleString()}</strong> − সর্বোচ্চ খরচ <strong>৳${maxPayout.toLocaleString()}</strong> = <strong style="color:#ef4444;">লস -৳${Math.abs(netProfit).toLocaleString()}</strong>। এন্ট্রি ফি বাড়ান অথবা প্রতি কিল/বোনাস কমান!`;
    }
  }

  function recalcKillCash() {
    const cr = activeDetail?.cashRule || { per_kill_bdt: 15, booyah_bonus_bdt: 500, runner_up_bdt: 250, third_place_bdt: 100, kill_cap_bdt: 5000 };
    const kills = Math.max(0, Math.min(60, Number($("trnClaimKills")?.value || 0)));
    const rank = Number($("trnClaimRank")?.value || 4);
    const killCash = Math.min(Number(cr.kill_cap_bdt || 5000), kills * Number(cr.per_kill_bdt || 0));
    const winBonus = rank === 1 ? Number(cr.booyah_bonus_bdt || 0) : rank === 2 ? Number(cr.runner_up_bdt || 0) : rank === 3 ? Number(cr.third_place_bdt || 0) : 0;
    const badge = $("trnCalcLiveBadge");
    if (badge) badge.textContent = `মোট আয়: ৳${(killCash + winBonus).toLocaleString()} (কিল ৳${killCash} + বোনাস ৳${winBonus})`;
  }

  function handleShotFile(input) {
    const file = input?.files?.[0];
    if (!file) { pendingProofDataUrl = ""; return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / Math.max(1, img.width));
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        pendingProofDataUrl = cv.toDataURL("image/jpeg", 0.72);
        const box = $("trnShotPreviewBox");
        if (box) box.innerHTML = `<span style="color:var(--brand);font-weight:700;">স্ক্রিনশট প্রস্তুত ✓ (${Math.round(pendingProofDataUrl.length / 1024)} KB)</span>`;
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  async function saveGameLink(gameKey) {
    if (!hasAuthSession()) {
      toast("গেম আইডি কানেক্ট করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const inGameName = ($(`glk_ign_${gameKey}`)?.value || "").trim();
    const gameUid = ($(`glk_uid_${gameKey}`)?.value || "").trim();
    const serverRegion = $(`glk_srv_${gameKey}`)?.value || "BD";
    const tierRank = ($(`glk_tier_${gameKey}`)?.value || "").trim();
    if (!inGameName || gameUid.length < 4) return toast("সঠিক ইন-গেম নাম (IGN) ও গেম UID লিখুন।");
    try {
      const r = await api("/api/v1/tournaments/link-game-id", {
        method: "POST",
        body: JSON.stringify({ gameKey, inGameName, gameUid, serverRegion, tierRank })
      });
      toast(r.message || "গেম আইডি কানেক্ট হয়েছে!");
      await loadGameLinks();
      renderRoot();
    } catch (e) { toast(`${e.message}`); }
  }

  async function submitKillClaim() {
    if (!hasAuthSession()) {
      toast("কিল ক্যাশ ক্লেইম করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const inGameName = ($("trnClaimIgn")?.value || "").trim();
    const gameUid = ($("trnClaimUid")?.value || "").trim();
    if (!inGameName || !gameUid) return toast("ইন-গেম নাম (IGN) এবং গেম UID দিন।");
    try {
      const r = await api("/api/v1/tournaments/submit-kills", {
        method: "POST",
        body: JSON.stringify({
          tournamentId: activeTournamentId,
          gameName: $("trnClaimGame")?.value || activeDetail?.tournament?.game_name || "Free Fire",
          inGameName,
          gameUid,
          killsClaimed: Number($("trnClaimKills")?.value || 0),
          placementRank: Number($("trnClaimRank")?.value || 4),
          proofNote: ($("trnClaimNote")?.value || "").trim(),
          proofImageUrl: pendingProofDataUrl
        })
      });
      pendingProofDataUrl = "";
      toast(r.message || "কিল ক্যাশ ক্লেইম জমা হয়েছে!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function approveKillClaim(claimId, decision) {
    try {
      const r = await api("/api/v1/tournaments/approve-kill-payout", {
        method: "POST",
        body: JSON.stringify({ claimId, decision })
      });
      toast(r.message || "আপডেট সম্পন্ন!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function createTournament() {
    if (!hasAuthSession()) {
      toast("টুর্নামেন্ট তৈরি করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const title = ($("trnNewTitle")?.value || "").trim();
    if (!title) return toast("টুর্নামেন্টের নাম লিখুন।");
    const pbParts = String($("trnNewPlaceBonuses")?.value || "500,250").split(",").map((x) => Number(x.trim()) || 0);
    const gameName = $("trnNewGame")?.value || "Free Fire";
    try {
      const r = await api("/api/v1/tournaments/create", {
        method: "POST",
        body: JSON.stringify({
          title,
          gameName,
          linkedGames: gameName === "Free Fire + PUBG" ? "Free Fire + PUBG Mobile" : gameName,
          format: $("trnNewFormat")?.value || "SQUAD",
          region: $("trnNewRegion")?.value || "BD",
          maxSlots: Number($("trnNewSlots")?.value || 48),
          perKillBdt: Number($("trnNewPerKill")?.value || 20),
          booyahBonusBdt: Number($("trnNewBooyah")?.value || 1000),
          runnerUpBdt: pbParts[0] || 500,
          thirdPlaceBdt: pbParts[1] || 250,
          entryFeeBdt: Number($("trnNewFee")?.value || 0),
          prizePoolBdt: Number($("trnNewPrize")?.value || 10000),
          startTime: ($("trnNewStart")?.value || "").replace("T", " "),
          streamUrl: ($("trnNewStream")?.value || "").trim(),
          rules: ($("trnNewRules")?.value || "").trim()
        })
      });
      toast(r.message || "টুর্নামেন্ট প্রকাশিত হয়েছে!");
      await loadTournaments(true);
      await openTournament(r.id, "room");
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function registerPlayer() {
    if (!hasAuthSession()) {
      toast("রেজিস্ট্রেশন করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const teamName = ($("trnRegTeam")?.value || "").trim();
    const inGameName = ($("trnRegIgn")?.value || "").trim();
    const gameUid = ($("trnRegUid")?.value || "").trim();
    const rosterRaw = ($("trnRegRoster")?.value || "").trim();
    if (!inGameName || !gameUid) return toast("আপনার ইন-গেম নাম (IGN) এবং গেম UID লিখুন।");
    try {
      const r = await api("/api/v1/tournaments/register", {
        method: "POST",
        body: JSON.stringify({
          tournamentId: activeTournamentId,
          teamName: teamName || inGameName,
          inGameName,
          gameUid,
          roster: rosterRaw ? rosterRaw.split(",").map((s) => s.trim()).filter(Boolean) : [],
          paymentMethod: $("trnRegPayMethod")?.value || "FREE",
          paymentTrxId: ($("trnRegTrx")?.value || "").trim()
        })
      });
      toast(r.message || "রেজিস্ট্রেশন সফল!");
      await openTournament(activeTournamentId, "room");
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function checkIn() {
    try {
      const r = await api("/api/v1/tournaments/checkin", { method: "POST", body: JSON.stringify({ tournamentId: activeTournamentId }) });
      toast(r.message || "চেক-ইন সম্পন্ন!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function saveRoomSettings() {
    try {
      const r = await api("/api/v1/tournaments/room-update", {
        method: "POST",
        body: JSON.stringify({
          tournamentId: activeTournamentId,
          roomId: ($("trnOrgRoomId")?.value || "").trim(),
          roomPass: ($("trnOrgRoomPass")?.value || "").trim(),
          status: $("trnOrgStatus")?.value || "OPEN",
          streamUrl: ($("trnOrgStream")?.value || "").trim()
        })
      });
      toast(r.message || "রুম আপডেট সম্পন্ন!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function reviewReg(regId, decision) {
    try {
      const r = await api("/api/v1/tournaments/room-update", {
        method: "POST",
        body: JSON.stringify({ tournamentId: activeTournamentId, approveRegId: regId, regDecision: decision })
      });
      toast(r.message || "আপডেট সম্পন্ন!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function generateBracket() {
    try {
      const r = await api("/api/v1/tournaments/bracket/generate", { method: "POST", body: JSON.stringify({ tournamentId: activeTournamentId }) });
      toast(r.message || "ব্র্যাকেট তৈরি হয়েছে!");
      await openTournament(activeTournamentId, "bracket");
    } catch (e) { toast(`${e.message}`); }
  }

  async function reportMatch(matchId, pA, pB) {
    const sA = root.prompt(`${pA}-এর স্কোর কত?`, "1");
    if (sA === null) return;
    const sB = root.prompt(`${pB}-এর স্কোর কত?`, "0");
    if (sB === null) return;
    const winner = Number(sA) >= Number(sB) ? pA : pB;
    try {
      const r = await api("/api/v1/tournaments/match/result", {
        method: "POST",
        body: JSON.stringify({ matchId, scoreA: Number(sA), scoreB: Number(sB), winner })
      });
      toast(r.message || "ফলাফল সেভ হয়েছে!");
      await openTournament(activeTournamentId, "bracket");
    } catch (e) { toast(`${e.message}`); }
  }

  async function updateLeaderboard() {
    const teamOrPlayer = ($("trnLbTeam")?.value || "").trim();
    if (!teamOrPlayer) return toast("টিম বা প্লেয়ারের নাম লিখুন।");
    try {
      const r = await api("/api/v1/tournaments/leaderboard/update", {
        method: "POST",
        body: JSON.stringify({
          tournamentId: activeTournamentId,
          teamOrPlayer,
          kills: Number($("trnLbKills")?.value || 0),
          placementPts: Number($("trnLbPlace")?.value || 0),
          booyahWins: Number($("trnLbWins")?.value || 0),
          matchesPlayed: Number($("trnLbMatches")?.value || 1),
          killPointValue: Number($("trnLbKillVal")?.value || 2)
        })
      });
      toast(r.message || "লিডারবোর্ড আপডেট হয়েছে!");
      await openTournament(activeTournamentId, "leaderboard");
    } catch (e) { toast(`${e.message}`); }
  }

  async function payoutPrize() {
    const team = root.prompt("বিজয়ী টিম বা প্লেয়ারের নাম লিখুন:");
    if (!team) return;
    const amt = root.prompt("প্রাইজ পরিমাণ (৳):", "2500");
    if (!amt) return;
    try {
      const r = await api("/api/v1/tournaments/payout-prize", {
        method: "POST",
        body: JSON.stringify({ tournamentId: activeTournamentId, teamOrPlayer: team.trim(), amountBdt: Number(amt) })
      });
      toast(r.message || "পেআউট রেকর্ড হয়েছে!");
      await openTournament(activeTournamentId, "leaderboard");
    } catch (e) { toast(`${e.message}`); }
  }

  async function fileDispute() {
    if (!hasAuthSession()) return toast("রিপোর্ট করতে আগে লগইন করুন।");
    const reason = root.prompt("অভিযোগ / অ্যান্টি-চিট কারণ লিখুন:");
    if (!reason || !reason.trim()) return;
    const evidence = root.prompt("প্রমাণ / ম্যাচ বিবরণ (ঐচ্ছিক):", "");
    try {
      const r = await api("/api/v1/tournaments/dispute", {
        method: "POST",
        body: JSON.stringify({ tournamentId: activeTournamentId, reason: reason.trim(), evidenceNote: evidence || "" })
      });
      toast(r.message || "রিপোর্ট জমা হয়েছে।");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  async function resolveDispute(disputeId) {
    const resTxt = root.prompt("অর্গানাইজার সিদ্ধান্ত লিখুন:", "তদন্ত করে ন্যায্য সিদ্ধান্ত নেওয়া হয়েছে।");
    if (!resTxt) return;
    try {
      const r = await api("/api/v1/tournaments/dispute", {
        method: "POST",
        body: JSON.stringify({ tournamentId: activeTournamentId, disputeId, resolution: resTxt.trim() })
      });
      toast(r.message || "সমাধান সম্পন্ন!");
      await openTournament(activeTournamentId, "room");
    } catch (e) { toast(`${e.message}`); }
  }

  function shareTournament(id) {
    const t = tournaments.find((x) => x.id === id) || (activeDetail?.tournament?.id === id ? activeDetail.tournament : null);
    if (!t) return toast("টুর্নামেন্টের তথ্য পাওয়া যায়নি।");
    const link = `https://asifgk.pages.dev/?tab=tournaments&trn=${encodeURIComponent(t.id)}`;
    const feeTxt = Number(t.entry_fee_bdt || 0) === 0 ? "ফ্রি এন্ট্রি" : `৳${Number(t.entry_fee_bdt).toLocaleString()}`;
    const killTxt = Number(t.per_kill_bdt || 0) > 0 ? ` • প্রতি কিল ৳${t.per_kill_bdt}` : "";
    const booyahTxt = Number(t.booyah_bonus_bdt || 0) > 0 ? ` • ১ম/বুইয়াহ ৳${Number(t.booyah_bonus_bdt).toLocaleString()}` : "";
    const promoText =
      `🔥 ${t.title}\n` +
      `🎮 গেম: ${t.game_name} (${t.format}) | এন্ট্রি: ${feeTxt}${killTxt}${booyahTxt}\n` +
      `💰 মোট প্রাইজ পুল: ৳${Number(t.prize_pool_bdt || 0).toLocaleString()} | সময়: ${t.start_time}\n` +
      `📲 বিকাশ: 01773860372\n` +
      `👉 সরাসরি স্লট বুক করুন: ${link}`;

    copyVal(promoText, "প্রোমো পোস্ট ও লিংক কপি হয়েছে!");

    const existing = $("omniTrnShareModal");
    if (existing) existing.remove();

    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(promoText)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(promoText)}`;

    const modal = document.createElement("div");
    modal.id = "omniTrnShareModal";
    modal.className = "modal";
    modal.style.cssText = "position:fixed;inset:0;z-index:9900;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML =
      `<div class="modal-card" style="max-width:480px;width:100%;padding:20px;border-radius:16px;border:1.5px solid var(--brand);background:var(--surface);">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">` +
      `<h3 style="margin:0;font-size:17px;">📢 টুর্নামেন্ট শেয়ার করুন</h3>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="document.getElementById('omniTrnShareModal')?.remove()">✕</button>` +
      `</div>` +
      `<textarea readonly rows="5" style="width:100%;font-size:12.5px;margin-bottom:10px;">${esc(promoText)}</textarea>` +
      `<div class="row-actions" style="gap:8px;flex-wrap:wrap;">` +
      `<a class="btn btn-brand btn-sm" href="${esc(fbUrl)}" target="_blank" rel="noopener" style="flex:1;text-align:center;">Facebook শেয়ার</a>` +
      `<a class="btn btn-primary btn-sm" href="${esc(waUrl)}" target="_blank" rel="noopener" style="flex:1;text-align:center;">WhatsApp শেয়ার</a>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.copy('${esc(link)}','ডাইরেক্ট লিংক কপি হয়েছে!')">লিংক কপি</button>` +
      `</div></div>`;
    modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.remove(); });
    document.body.appendChild(modal);

    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent || "")) {
      navigator.share({ title: t.title, text: promoText, url: link }).catch(() => {});
    }
  }

  function init() {
    document.querySelectorAll('[data-tab="tournaments"], [data-nav-tab="tournaments"]').forEach((b) => {
      b.addEventListener("click", () => setTimeout(() => loadTournaments(false), 120));
    });
    root.addEventListener("omni-tab-change", (e) => {
      if (e.detail?.tab === "tournaments") loadTournaments(false);
    });
    try {
      const p = new URLSearchParams(location.search || "");
      const deepTrn = (p.get("trn") || "").trim();
      if (p.get("tab") === "tournaments" || location.hash === "#tournaments" || deepTrn) {
        setTimeout(() => {
          if (typeof root.switchTab === "function") root.switchTab("tournaments");
          if (deepTrn) {
            loadTournaments(true).then(() => openTournament(deepTrn, "room"));
          } else {
            loadTournaments(false);
          }
        }, 250);
      }
    } catch {}
    setTimeout(() => loadTournaments(true), 1400);
  }

  async function toggleAutomation(key, nextVal) {
    try {
      const payload = {};
      payload[key] = Boolean(nextVal);
      const r = await api("/api/v1/automation/config", { method: "POST", body: JSON.stringify(payload) });
      toast(r.message || "অটোমেশন আপডেট হয়েছে!");
      await loadAutomationStatus();
      renderRoot();
    } catch (e) { toast(`${e.message}`); }
  }

  async function runAutomationNow() {
    toast("১২টি ক্লাউড অটোমেশন এখন চলছে...");
    try {
      const r = await api("/api/v1/automation/run", { method: "POST", body: JSON.stringify({}) });
      toast(r.message || "সব অটোমেশন সফলভাবে সম্পন্ন হয়েছে!");
      await Promise.all([loadAutomationStatus(), loadTournaments(true)]);
      renderRoot();
    } catch (e) { toast(`${e.message}`); }
  }

  root.OmniTournaments = {
    refresh: () => (viewMode === "lobby" || viewMode === "create" ? loadTournaments(false) : viewMode === "gamelinks" ? loadGameLinks().then(renderRoot) : viewMode === "earnings" ? loadMyEarnings().then(renderRoot) : viewMode === "automation" ? loadAutomationStatus().then(renderRoot) : openTournament(activeTournamentId, viewMode)),
    setView,
    toggleAutomation,
    runAutomationNow,
    open: openTournament,
    setGameFilter: (g) => { activeGameFilter = g; renderRoot(); },
    setFormatFilter: (f) => { activeFormatFilter = f; renderRoot(); },
    setEntryFilter: (e) => { activeEntryFilter = e; renderRoot(); },
    fillGameId,
    recalcCreateProfit,
    recalcKillCash,
    handleShotFile,
    saveGameLink,
    launchGame: launchGameApp,
    submitKillClaim,
    approveKillClaim,
    createTournament,
    registerPlayer,
    checkIn,
    saveRoomSettings,
    reviewReg,
    generateBracket,
    reportMatch,
    updateLeaderboard,
    payoutPrize,
    fileDispute,
    resolveDispute,
    shareTournament,
    copy: copyVal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
