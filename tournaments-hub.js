/**
 * ============================================================================
 * OMNIWORK — COMPLETE ONLINE GAME TOURNAMENT HUB (v53.0)
 * Supports ALL Online Games: Free Fire, PUBG Mobile, Valorant, COD Mobile,
 * eFootball, Mobile Legends, CS2, Chess, Clash Royale, Fortnite, Dota 2 & Custom.
 * Features:
 *  - Multi-Game Tournament Lobby + Live Filters (Game, Format, Free/Paid)
 *  - Team / Solo Registration (IGN, UID, Squad Roster, Free / bKash / Nagad TrxID)
 *  - Anti-Snipe Locked Custom Room ID & Password + 1-Click Copy + Check-In
 *  - Auto Single-Elimination Knockout Bracket Generator + Score & Auto-Advance
 *  - Battle Royale Points Table (Kills + Placement + Booyah/WWCD + Prize Payout)
 *  - Organizer Control Panel + Anti-Cheat Dispute Desk + Live Stream Link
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

  const SUPPORTED_GAMES = [
    "ALL", "Free Fire", "PUBG Mobile", "Valorant", "COD Mobile",
    "eFootball", "Mobile Legends", "CS2", "Chess", "Clash Royale", "Fortnite", "Dota 2"
  ];

  let viewMode = "lobby"; // lobby | room | bracket | leaderboard | create
  let tournaments = [];
  let activeGameFilter = "ALL";
  let activeFormatFilter = "ALL";
  let activeEntryFilter = "ALL"; // ALL | FREE | PAID
  let activeDetail = null;
  let activeTournamentId = "";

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

  function statusBadge(st) {
    const s = String(st || "OPEN").toUpperCase();
    if (s === "OPEN") return `<span class="pill pill-green">রেজিস্ট্রেশন চালু</span>`;
    if (s === "ONGOING") return `<span class="pill pill-blue">লাইভ চলছে</span>`;
    if (s === "COMPLETED") return `<span class="pill">সম্পন্ন</span>`;
    return `<span class="pill pill-red">${esc(s)}</span>`;
  }

  function setView(mode) {
    viewMode = mode;
    renderRoot();
  }

  async function loadTournaments(silent = false) {
    try {
      const d = await api("/api/v1/tournaments/list");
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
    const rootEl = $("tournamentsHubRoot");
    if (rootEl) rootEl.innerHTML = `<div class="panel"><div class="small muted" style="padding:20px;text-align:center;">টুর্নামেন্ট রুম লোড হচ্ছে...</div></div>`;
    try {
      activeDetail = await api(`/api/v1/tournaments/detail?id=${encodeURIComponent(id)}`);
      renderRoot();
    } catch (e) {
      toast(`${e.message}`);
      viewMode = "lobby";
      renderRoot();
    }
  }

  function renderSubNav() {
    const hasActive = Boolean(activeDetail && activeDetail.tournament);
    const btn = (id, label, disabled = false) =>
      `<button class="btn ${viewMode === id ? "btn-brand" : "btn-outline"} btn-sm" type="button" ${disabled ? "disabled" : ""} onclick="OmniTournaments.setView('${id}')">${label}</button>`;
    return (
      `<div class="panel" style="padding:12px 14px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
      btn("lobby", `সব টুর্নামেন্ট (${tournaments.length})`) +
      btn("room", "ম্যাচ রুম ও চেক-ইন", !hasActive) +
      btn("bracket", "নকআউট ব্র্যাকেট", !hasActive) +
      btn("leaderboard", "পয়েন্টস লিডারবোর্ড", !hasActive) +
      btn("create", "+ নতুন টুর্নামেন্ট তৈরি") +
      `</div>` +
      `<div class="row-actions" style="gap:6px;">` +
      (hasActive ? `<span class="small muted">সিলেক্টেড: <strong>${esc(activeDetail.tournament.title.slice(0, 34))}</strong></span>` : "") +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.refresh()">রিফ্রেশ</button>` +
      `</div></div>`
    );
  }

  function renderLobby() {
    const filtered = tournaments.filter((t) => {
      if (activeGameFilter !== "ALL" && t.game_name.toLowerCase() !== activeGameFilter.toLowerCase()) return false;
      if (activeFormatFilter !== "ALL" && t.format.toUpperCase() !== activeFormatFilter.toUpperCase()) return false;
      if (activeEntryFilter === "FREE" && Number(t.entry_fee_bdt) > 0) return false;
      if (activeEntryFilter === "PAID" && Number(t.entry_fee_bdt) === 0) return false;
      return true;
    });

    const totalPrize = tournaments.reduce((s, t) => s + Number(t.prize_pool_bdt || 0), 0);
    const openCount = tournaments.filter((t) => t.status === "OPEN").length;
    const totalTeams = tournaments.reduce((s, t) => s + Number(t.filled_slots || 0), 0);

    const gameChips = SUPPORTED_GAMES.map((g) =>
      `<button class="filter-chip ${activeGameFilter === g ? "active" : ""}" type="button" onclick="OmniTournaments.setGameFilter('${esc(g)}')">${g === "ALL" ? "সব গেম" : esc(g)}</button>`
    ).join("");

    const cards = filtered.length
      ? filtered.map((t) => {
          const pct = Math.min(100, Math.round((Number(t.filled_slots || 0) / Math.max(1, Number(t.max_slots || 32))) * 100));
          const entryLabel = Number(t.entry_fee_bdt) === 0 ? `<span class="pill pill-green">ফ্রি এন্ট্রি</span>` : `<span class="pill pill-warn">এন্ট্রি ৳${Number(t.entry_fee_bdt).toLocaleString()}</span>`;
          return (
            `<div class="panel" style="padding:16px;display:flex;flex-direction:column;gap:10px;">` +
            `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">` +
            `<div class="row-actions" style="gap:6px;flex-wrap:wrap;"><span class="pill pill-blue">${esc(t.game_name)}</span><span class="pill">${esc(t.format)} • ${esc(t.region)}</span>${entryLabel}</div>` +
            statusBadge(t.status) +
            `</div>` +
            `<h3 style="margin:0;font-size:17px;line-height:1.35;">${esc(t.title)}</h3>` +
            `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">` +
            `<div><div class="small muted">প্রাইজ পুল</div><strong style="font-size:17px;color:var(--brand);">৳${Number(t.prize_pool_bdt || 0).toLocaleString()}</strong></div>` +
            `<div><div class="small muted">শুরুর সময়</div><strong style="font-size:13px;">${esc(t.start_time)}</strong></div>` +
            `</div>` +
            `<div>` +
            `<div style="display:flex;justify-content:space-between;" class="small muted"><span>স্লট পূর্ণ: <strong>${t.filled_slots} / ${t.max_slots}</strong></span><span>${pct}%</span></div>` +
            `<div style="height:7px;border-radius:99px;background:var(--border);overflow:hidden;margin-top:4px;"><div style="height:100%;width:${pct}%;background:var(--brand);"></div></div>` +
            `</div>` +
            `<div class="row-actions" style="gap:8px;margin-top:auto;">` +
            `<button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniTournaments.open('${esc(t.id)}','room')">রুম ও রেজিস্ট্রেশন</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.open('${esc(t.id)}','bracket')">ব্র্যাকেট</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.open('${esc(t.id)}','leaderboard')">পয়েন্টস</button>` +
            `</div></div>`
          );
        }).join("")
      : `<div class="panel"><div class="small muted" style="padding:20px;text-align:center;">এই ফিল্টারে কোনো টুর্নামেন্ট নেই — নতুন টুর্নামেন্ট তৈরি করুন!</div></div>`;

    return (
      `<div class="kpi-grid" style="margin-bottom:16px;">` +
      `<div class="kpi-card"><div class="kpi-label">সক্রিয় টুর্নামেন্ট</div><div class="kpi-value">${openCount}</div><div class="kpi-foot">মোট ${tournaments.length}টি টুর্নামেন্ট</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">মোট প্রাইজ পুল</div><div class="kpi-value" style="color:var(--brand);">৳${totalPrize.toLocaleString()}</div><div class="kpi-foot">বিকাশ / নগদ / ওয়ালেট পেআউট</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">রেজিস্টার্ড টিম/প্লেয়ার</div><div class="kpi-value">${totalTeams}</div><div class="kpi-foot">লাইভ ভেরিফায়েড স্লট</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">সাপোর্টেড গেম</div><div class="kpi-value">১২+ গেম</div><div class="kpi-foot">BR + 5v5 + 1v1 + Custom</div></div>` +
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
    const pb = t.prizeBreakdown || {};

    const roomBox = t.roomLocked
      ? `<div style="padding:14px;border-radius:12px;background:var(--surface-2);border:1px dashed var(--border-strong);">` +
        `<strong>কাস্টম রুম ID ও পাসওয়ার্ড লক করা আছে</strong>` +
        `<div class="small muted" style="margin-top:4px;">অ্যান্টি-স্ট্রিম-স্নাইপ নিরাপত্তার জন্য শুধু ভেরিফায়েড রেজিস্টার্ড প্লেয়ার ও অর্গানাইজার রুম আইডি দেখতে পারবেন।</div></div>`
      : `<div style="padding:14px;border-radius:12px;background:var(--brand-soft);border:1px solid var(--brand);">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
        `<div><strong>কাস্টম ম্যাচ রুম আনলক হয়েছে</strong><div class="small muted">ম্যাচ শুরুর আগে সঠিক স্লটে জয়েন করুন</div></div>` +
        `<div class="row-actions" style="gap:6px;">` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.copy('${esc(t.room_id)}','রুম আইডি কপি হয়েছে!')">Room ID: ${esc(t.room_id || "অর্গানাইজার দেবেন")}</button>` +
        `<button class="btn btn-brand btn-sm" type="button" onclick="OmniTournaments.copy('${esc(t.room_pass)}','রুম পাসওয়ার্ড কপি হয়েছে!')">Pass: ${esc(t.room_pass || "—")}</button>` +
        `</div></div></div>`;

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
        `<p class="panel-sub" style="margin:0 0 10px;">${Number(t.entry_fee_bdt) > 0 ? `এন্ট্রি ফি: ৳${t.entry_fee_bdt} (বিকাশ/নগদ সেন্ড মানি করে TrxID দিন)` : "সম্পূর্ণ ফ্রি এন্ট্রি — ১ ক্লিকে স্লট বুক করুন!"}</p>` +
        `<div class="stack-list">` +
        `<div class="field-grid-2">` +
        `<label class="field">টিম / স্কোয়াডের নাম<input id="trnRegTeam" type="text" placeholder="যেমন: Team Alpha BD" /></label>` +
        `<label class="field">ইন-গেম নাম (IGN)<input id="trnRegIgn" type="text" placeholder="যেমন: ASIF_PRO" /></label>` +
        `</div>` +
        `<div class="field-grid-2">` +
        `<label class="field">গেম UID / Riot ID<input id="trnRegUid" type="text" placeholder="যেমন: 2489104521" /></label>` +
        `<label class="field">স্কোয়াড মেম্বার (কমা দিয়ে, ঐচ্ছিক)<input id="trnRegRoster" type="text" placeholder="Player2, Player3, Player4" /></label>` +
        `</div>` +
        (Number(t.entry_fee_bdt) > 0
          ? `<div class="field-grid-2"><label class="field">পেমেন্ট মাধ্যম<select id="trnRegPayMethod"><option value="bKash">বিকাশ (bKash)</option><option value="Nagad">নগদ (Nagad)</option><option value="Rocket">রকেট</option></select></label><label class="field">Transaction ID (TrxID)<input id="trnRegTrx" type="text" placeholder="যেমন: BK9X4T2M1P" /></label></div>`
          : "") +
        `<button class="btn btn-brand" type="button" onclick="OmniTournaments.registerPlayer()">রেজিস্ট্রেশন কনফার্ম করুন</button>` +
        `</div></div>`;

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
      `<div class="row-actions" style="gap:8px;">` +
      `<div style="text-align:right;"><div class="small muted">মোট প্রাইজ পুল</div><strong style="font-size:22px;color:var(--brand);">৳${Number(t.prize_pool_bdt || 0).toLocaleString()}</strong></div>` +
      (t.stream_url ? `<a class="btn btn-danger btn-sm" href="${esc(t.stream_url)}" target="_blank" rel="noopener">লাইভ স্ট্রিম দেখুন</a>` : "") +
      `</div></div>` +
      roomBox +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px;">` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">১ম পুরস্কার</div><div class="kpi-value" style="font-size:1rem;">${pb.first || 55}% (৳${Math.round(t.prize_pool_bdt * (pb.first || 55) / 100).toLocaleString()})</div></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">২য় পুরস্কার</div><div class="kpi-value" style="font-size:1rem;">${pb.second || 25}% (৳${Math.round(t.prize_pool_bdt * (pb.second || 25) / 100).toLocaleString()})</div></div>` +
      `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">৩য় পুরস্কার</div><div class="kpi-value" style="font-size:1rem;">${pb.third || 15}% (৳${Math.round(t.prize_pool_bdt * (pb.third || 15) / 100).toLocaleString()})</div></div>` +
      (pb.mvp ? `<div class="kpi-card" style="padding:10px;"><div class="kpi-label">MVP বোনাস</div><div class="kpi-value" style="font-size:1rem;">${pb.mvp}% (৳${Math.round(t.prize_pool_bdt * pb.mvp / 100).toLocaleString()})</div></div>` : "") +
      `</div>` +
      `<div class="small" style="margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);"><strong>টুর্নামেন্টের নিয়মাবলি:</strong> ${esc(t.rules)}</div>` +
      `</div>` +
      `<div class="two-col" style="align-items:start;">` +
      `<div>${regCard}${orgPanel}</div>` +
      `<div class="stack-list">` +
      `<div class="panel" style="padding:16px;"><h3 class="panel-title" style="margin:0 0 8px;">রেজিস্টার্ড টিম ও প্লেয়ার (${regs.length}/${t.max_slots})</h3><div class="stack-list" style="max-height:310px;overflow-y:auto;">${regRows}</div></div>` +
      `<div class="panel" style="padding:16px;"><div class="row-actions" style="justify-content:space-between;margin-bottom:8px;"><h3 class="panel-title" style="margin:0;">অ্যান্টি-চিট ও ম্যাচ ডিসপিউট</h3><button class="btn btn-outline btn-sm" type="button" onclick="OmniTournaments.fileDispute()">রিপোর্ট করুন</button></div><div class="stack-list">${dispRows}</div></div>` +
      `</div></div>`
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
      `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>র‍্যাংক</th><th>টিম / প্লেয়ার</th><th>ম্যাচ</th><th>জয় (Booyah)</th><th>কিলস</th><th>প্লেসমেন্ট</th><th>মোট পয়েন্ট</th><th>প্রাইজ</th></tr></thead><tbody>${rows}</tbody></table></div>` +
      `</div>${orgEditor}`
    );
  }

  function renderCreateView() {
    const gameOpts = SUPPORTED_GAMES.filter((g) => g !== "ALL").map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join("") + `<option value="Other Online Game">অন্য যেকোনো অনলাইন গেম</option>`;
    return (
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 4px;">নতুন অনলাইন গেম টুর্নামেন্ট তৈরি করুন</h3>` +
      `<p class="panel-sub" style="margin:0 0 14px;">যেকোনো গেমের ফ্রি বা পেইড টুর্নামেন্ট চালু করুন — রুম আইডি, ব্র্যাকেট, পয়েন্টস টেবিল ও প্রাইজ ব্রেকডাউনসহ।</p>` +
      `<div class="stack-list">` +
      `<div class="field-grid-2">` +
      `<label class="field">টুর্নামেন্টের নাম<input id="trnNewTitle" type="text" placeholder="যেমন: Free Fire Dhaka Squad Cup 2026" /></label>` +
      `<label class="field">গেম বাছাই করুন<select id="trnNewGame">${gameOpts}</select></label>` +
      `</div>` +
      `<div class="field-grid">` +
      `<label class="field">ফরম্যাট<select id="trnNewFormat"><option value="SQUAD">SQUAD (4v4)</option><option value="DUO">DUO (2v2)</option><option value="SOLO">SOLO</option><option value="5V5">5V5</option><option value="1V1">1V1</option><option value="CUSTOM">CUSTOM</option></select></label>` +
      `<label class="field">রিজিয়ন<select id="trnNewRegion"><option value="BD">Bangladesh (BD)</option><option value="ASIA">Asia</option><option value="GLOBAL">Global</option></select></label>` +
      `<label class="field">সর্বোচ্চ স্লট / টিম<input id="trnNewSlots" type="number" min="2" max="256" value="16" /></label>` +
      `</div>` +
      `<div class="field-grid">` +
      `<label class="field">এন্ট্রি ফি (৳, ফ্রি হলে 0 দিন)<input id="trnNewFee" type="number" min="0" value="0" /></label>` +
      `<label class="field">মোট প্রাইজ পুল (৳)<input id="trnNewPrize" type="number" min="0" value="5000" /></label>` +
      `<label class="field">শুরুর তারিখ ও সময়<input id="trnNewStart" type="datetime-local" /></label>` +
      `</div>` +
      `<label class="field">লাইভ স্ট্রিম URL (ঐচ্ছিক)<input id="trnNewStream" type="text" placeholder="https://youtube.com/live/..." /></label>` +
      `<label class="field">টুর্নামেন্টের নিয়মাবলি<textarea id="trnNewRules" rows="3" placeholder="১) ফেয়ার প্লে বাধ্যতামূলক। ২) ম্যাচ শুরুর ১৫ মিনিট আগে চেক-ইন করুন।"></textarea></label>` +
      `<div class="row-actions" style="justify-content:flex-end;"><button class="btn btn-outline" type="button" onclick="OmniTournaments.setView('lobby')">ফিরে যান</button><button class="btn btn-brand" type="button" onclick="OmniTournaments.createTournament()">টুর্নামেন্ট প্রকাশ করুন</button></div>` +
      `</div></div>`
    );
  }

  function renderRoot() {
    const el = $("tournamentsHubRoot");
    if (!el) return;
    let body = "";
    if (viewMode === "room") body = renderRoomView();
    else if (viewMode === "bracket") body = renderBracketView();
    else if (viewMode === "leaderboard") body = renderLeaderboardView();
    else if (viewMode === "create") body = renderCreateView();
    else body = renderLobby();
    el.innerHTML = renderSubNav() + body;
  }

  async function createTournament() {
    if (!root.state?.user) {
      toast("টুর্নামেন্ট তৈরি করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    const title = ($("trnNewTitle")?.value || "").trim();
    if (!title) return toast("টুর্নামেন্টের নাম লিখুন।");
    try {
      const r = await api("/api/v1/tournaments/create", {
        method: "POST",
        body: JSON.stringify({
          title,
          gameName: $("trnNewGame")?.value || "Free Fire",
          format: $("trnNewFormat")?.value || "SQUAD",
          region: $("trnNewRegion")?.value || "BD",
          maxSlots: Number($("trnNewSlots")?.value || 16),
          entryFeeBdt: Number($("trnNewFee")?.value || 0),
          prizePoolBdt: Number($("trnNewPrize")?.value || 5000),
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
    if (!root.state?.user) {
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
    if (!root.state?.user) return toast("রিপোর্ট করতে আগে লগইন করুন।");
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

  function init() {
    document.querySelectorAll('[data-tab="tournaments"], [data-nav-tab="tournaments"]').forEach((b) => {
      b.addEventListener("click", () => setTimeout(() => loadTournaments(false), 120));
    });
    root.addEventListener("omni-tab-change", (e) => {
      if (e.detail?.tab === "tournaments") loadTournaments(false);
    });
    // Support direct URL deep-link (?tab=tournaments or #tournaments)
    try {
      const p = new URLSearchParams(location.search || "");
      if (p.get("tab") === "tournaments" || location.hash === "#tournaments") {
        setTimeout(() => {
          if (typeof root.switchTab === "function") root.switchTab("tournaments");
          loadTournaments(false);
        }, 250);
      }
    } catch {}
    setTimeout(() => loadTournaments(true), 1400);
  }

  root.OmniTournaments = {
    refresh: () => (viewMode === "lobby" || viewMode === "create" ? loadTournaments(false) : openTournament(activeTournamentId, viewMode)),
    setView,
    open: openTournament,
    setGameFilter: (g) => { activeGameFilter = g; renderRoot(); },
    setFormatFilter: (f) => { activeFormatFilter = f; renderRoot(); },
    setEntryFilter: (e) => { activeEntryFilter = e; renderRoot(); },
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
    copy: copyVal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
