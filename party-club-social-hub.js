/**
 * ============================================================================
 * OMNIWORK v65.0 — GAMING, LIVE CHAT, PARTY ROOMS, FUN GAMES,
 * ALL GROUPS/CLUBS & SOCIAL MEDIA POWER HUB
 * 100% Real Cloudflare Workers + APAC D1 SQL Backend. Zero fake users/bots.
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
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";

  function authHeaders() {
    const tok = localStorage.getItem("omniwork_auth_token") || "";
    return tok ? { Authorization: `Bearer ${tok}` } : {};
  }

  async function api(url, opts = {}) {
    const fullUrl = /^https?:\/\//i.test(url) ? url : `${API_BASE}${url}`;
    const res = await fetch(fullUrl, {
      headers: { "Content-Type": "application/json", ...authHeaders(), ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function copyVal(txt, msg = "কপি হয়েছে!") {
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => toast(msg)).catch(() => toast(txt));
    }
  }

  function playChime() {
    try {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.26);
    } catch {}
  }

  const TRIVIA_BANK = [
    { q: "Free Fire-এ একটি ক্লাসিক স্কোয়াড টিমে সর্বোচ্চ কতজন থাকে?", opts: ["২ জন", "৩ জন", "৪ জন", "৫ জন"], a: 2 },
    { q: "PUBG Mobile-এর সবচেয়ে জনপ্রিয় প্রথম ম্যাপ কোনটি?", opts: ["Erangel", "Miramar", "Sanhok", "Livik"], a: 0 },
    { q: "বাংলাদেশের প্রথম আন্তর্জাতিক ফ্রিল্যান্সিং পেমেন্ট মেথডগুলোর মধ্যে কোনটি লোকাল MFS?", opts: ["PayPal", "bKash", "Stripe", "Wise"], a: 1 },
    { q: "HTTP 200 স্ট্যাটাস কোড কী বোঝায়?", opts: ["Not Found", "Server Error", "OK / সফল", "Unauthorized"], a: 2 },
    { q: "HTML-এ সবচেয়ে বড় হেডিং ট্যাগ কোনটি?", opts: ["<h6>", "<h1>", "<head>", "<big>"], a: 1 },
    { q: "Valorant কোন কোম্পানি তৈরি করেছে?", opts: ["Valve", "Krafton", "Riot Games", "Garena"], a: 2 },
    { q: "পৃথিবীর মাধ্যাকর্ষণ ত্বরণ (g) আনুমানিক কত m/s²?", opts: ["1.62", "3.72", "9.81", "12.4"], a: 2 },
    { q: "পানির রাসায়নিক সংকেত কী?", opts: ["CO2", "H2O", "NaCl", "O2"], a: 1 },
    { q: "Cloudflare D1 কী ধরনের ডাটাবেজ?", opts: ["SQLite-ভিত্তিক SQL", "XML ফাইল", "Redis Cache", "FTP"], a: 0 },
    { q: "SSL/TLS সাধারণত কোন পোর্ট ব্যবহার করে?", opts: ["80", "21", "443", "22"], a: 2 },
    { q: "CS2-এ একটি স্ট্যান্ডার্ড ম্যাচ জিততে কত রাউন্ড লাগে (MR12)?", opts: ["১০", "১৩", "১৬", "২০"], a: 1 },
    { q: "CSS-এ flexbox সেন্টার করতে কোন প্রপার্টি ব্যবহার হয়?", opts: ["justify-content", "text-float", "grid-gap", "font-align"], a: 0 },
    { q: "IPv4 অ্যাড্রেস কত বিটের হয়?", opts: ["16 bit", "32 bit", "64 bit", "128 bit"], a: 1 },
    { q: "ডাবল-এন্ট্রি লেজারের মূল সূত্র কী?", opts: ["Debit > Credit", "Credit > Debit", "Debit = Credit", "Balance = 0"], a: 2 },
    { q: "JavaScript-এ অবজেক্টকে JSON স্ট্রিং করতে কোন মেথড ব্যবহৃত হয়?", opts: ["JSON.parse()", "JSON.stringify()", "Object.toText()", "String.json()"], a: 1 }
  ];

  const WHEEL_ITEMS = [
    "🔥 পরের ম্যাচে ৫ কিল চ্যালেঞ্জ!",
    "🎤 রুমে সবার উদ্দেশ্যে একটি মজার জোক বলো",
    "👑 তোমার সেরা গেমিং টিপস শেয়ার করো",
    "🎲 ১ বার ডাইস রোল করে ৬ ফেলো",
    "💬 প্রিয় ফ্রিল্যান্সিং স্কিলের নাম বলো",
    "⚡ স্কোয়াড নিয়ে ১টি কাস্টম রুম ডাকো",
    "🎵 প্রিয় একটি গানের ১ লাইন লেখো",
    "🤝 ক্লাবে নতুন একজনকে হ্যালো বলো"
  ];

  const CLUB_CATS = ["ALL", "Free Fire", "PUBG", "Esports Clan", "Freelance Pro", "Fun & Meme", "Tech"];

  const STATE = {
    view: "party", // party | clubs | fun | social | backend
    partyRooms: [],
    activeParty: null,
    activePartyMembers: [],
    activePartyMsgs: [],
    activePartyMine: null,
    partyCat: "ALL",
    partySearch: "",
    pollTimer: null,

    clubs: [],
    activeClub: null,
    activeClubMembers: [],
    activeClubMsgs: [],
    activeClubMine: null,
    clubCat: "ALL",

    leaderboard: [],
    triviaIdx: 0,
    triviaScore: 0,
    triviaStreak: 0,
    triviaFeedback: "",
    wheelAngle: 0,
    wheelSpinning: false,
    wheelResult: "",
    rpsResult: "পাথর, কাগজ অথবা কাঁচি বেছে নিন!",
    diceVal: 6,

    socialOverview: null,
    healthInfo: null
  };

  function clearPolling() {
    if (STATE.pollTimer) { clearInterval(STATE.pollTimer); STATE.pollTimer = null; }
  }

  function startPartyPolling() {
    clearPolling();
    if (!STATE.activeParty?.id) return;
    STATE.pollTimer = setInterval(() => {
      if (STATE.view !== "party" || !STATE.activeParty?.id) return clearPolling();
      const tab = $("tab-party-club");
      if (!tab || !tab.classList.contains("active")) return clearPolling();
      refreshActiveParty(true);
    }, 6000);
  }

  async function loadPartyRooms(silent = false) {
    try {
      const d = await api(`/api/v1/party/rooms?category=${encodeURIComponent(STATE.partyCat)}&q=${encodeURIComponent(STATE.partySearch)}`);
      STATE.partyRooms = d.rooms || [];
      if (!silent) render();
    } catch (e) { if (!silent) toast(e.message); }
  }

  async function openParty(idOrCode, isCode = false) {
    try {
      const qs = isCode ? `code=${encodeURIComponent(idOrCode)}` : `id=${encodeURIComponent(idOrCode)}`;
      const d = await api(`/api/v1/party/detail?${qs}`);
      STATE.activeParty = d.room;
      STATE.activePartyMembers = d.members || [];
      STATE.activePartyMsgs = d.messages || [];
      STATE.activePartyMine = d.myMembership;
      STATE.view = "party";
      render();
      startPartyPolling();
    } catch (e) { toast(e.message); }
  }

  async function refreshActiveParty(silent = false) {
    if (!STATE.activeParty?.id) return;
    try {
      const d = await api(`/api/v1/party/detail?id=${encodeURIComponent(STATE.activeParty.id)}`);
      STATE.activeParty = d.room;
      STATE.activePartyMembers = d.members || [];
      STATE.activePartyMsgs = d.messages || [];
      STATE.activePartyMine = d.myMembership;
      const box = $("pcsPartyChatBox");
      if (silent && box) {
        box.innerHTML = renderPartyMsgsHtml();
        box.scrollTop = box.scrollHeight;
      } else {
        render();
      }
    } catch {}
  }

  async function createPartyRoom() {
    const title = ($("pcsNewPartyTitle")?.value || "").trim();
    const category = $("pcsNewPartyCat")?.value || "Gaming";
    const gameName = ($("pcsNewPartyGame")?.value || "Free Fire").trim();
    const maxMembers = Number($("pcsNewPartyMax")?.value || 16);
    if (title.length < 3) return toast("রুমের নাম কমপক্ষে ৩ অক্ষরের দিন।");
    try {
      const r = await api("/api/v1/party/rooms", {
        method: "POST",
        body: JSON.stringify({ title, category, gameName, maxMembers })
      });
      toast(r.message);
      playChime();
      await loadPartyRooms(true);
      await openParty(r.roomId, false);
    } catch (e) { toast(e.message); }
  }

  async function joinPartyByCode() {
    const code = ($("pcsJoinCodeInput")?.value || "").trim().toUpperCase();
    if (!code) return toast("পার্টি কোড লিখুন (যেমন PARTY-FFBD)।");
    try {
      const r = await api("/api/v1/party/join", { method: "POST", body: JSON.stringify({ roomCode: code }) });
      toast(r.message);
      playChime();
      await openParty(r.roomId, false);
    } catch {
      await openParty(code, true);
    }
  }

  async function joinActiveParty() {
    if (!STATE.activeParty?.id) return;
    try {
      const r = await api("/api/v1/party/join", { method: "POST", body: JSON.stringify({ roomId: STATE.activeParty.id }) });
      toast(r.message);
      playChime();
      await refreshActiveParty(false);
    } catch (e) { toast(e.message); }
  }

  async function togglePartyState(field, val) {
    if (!STATE.activeParty?.id) return;
    try {
      const payload = { roomId: STATE.activeParty.id };
      payload[field] = val;
      await api("/api/v1/party/state", { method: "POST", body: JSON.stringify(payload) });
      playChime();
      await refreshActiveParty(false);
    } catch (e) { toast(e.message); }
  }

  async function sendPartyMsg(presetText = "", msgType = "CHAT") {
    if (!STATE.activeParty?.id) return;
    const inp = $("pcsPartyMsgInput");
    const content = (presetText || inp?.value || "").trim();
    if (!content) return;
    try {
      await api("/api/v1/party/message", {
        method: "POST",
        body: JSON.stringify({ roomId: STATE.activeParty.id, content, msgType })
      });
      if (!presetText && inp) inp.value = "";
      await refreshActiveParty(true);
    } catch (e) { toast(e.message); }
  }

  // CLUBS
  async function loadClubs(silent = false) {
    try {
      const d = await api(`/api/v1/clubs/list?category=${encodeURIComponent(STATE.clubCat)}`);
      STATE.clubs = d.clubs || [];
      if (!silent) render();
    } catch (e) { if (!silent) toast(e.message); }
  }

  async function openClub(id) {
    try {
      const d = await api(`/api/v1/clubs/detail?id=${encodeURIComponent(id)}`);
      STATE.activeClub = d.club;
      STATE.activeClubMembers = d.members || [];
      STATE.activeClubMsgs = d.messages || [];
      STATE.activeClubMine = d.myMembership;
      STATE.view = "clubs";
      render();
    } catch (e) { toast(e.message); }
  }

  async function createClub() {
    const name = ($("pcsNewClubName")?.value || "").trim();
    const category = $("pcsNewClubCat")?.value || "Gaming";
    const description = ($("pcsNewClubDesc")?.value || "").trim();
    const bannerColor = $("pcsNewClubColor")?.value || "#ff2a6d";
    if (name.length < 3) return toast("ক্লাবের নাম কমপক্ষে ৩ অক্ষরের দিন।");
    try {
      const r = await api("/api/v1/clubs/create", {
        method: "POST",
        body: JSON.stringify({ name, category, description, bannerColor })
      });
      toast(r.message);
      await loadClubs(true);
      await openClub(r.clubId);
    } catch (e) { toast(e.message); }
  }

  async function toggleClubJoin(clubId, currentlyJoined) {
    try {
      const r = await api("/api/v1/clubs/join", {
        method: "POST",
        body: JSON.stringify({ clubId, action: currentlyJoined ? "LEAVE" : "JOIN" })
      });
      toast(r.message);
      await loadClubs(true);
      if (STATE.activeClub?.id === clubId) await openClub(clubId);
      else render();
    } catch (e) { toast(e.message); }
  }

  async function sendClubMsg() {
    if (!STATE.activeClub?.id) return;
    const inp = $("pcsClubMsgInput");
    const content = (inp?.value || "").trim();
    const msgType = $("pcsClubMsgType")?.value || "CHAT";
    if (!content) return;
    try {
      await api("/api/v1/clubs/message", {
        method: "POST",
        body: JSON.stringify({ clubId: STATE.activeClub.id, content, msgType })
      });
      if (inp) inp.value = "";
      await openClub(STATE.activeClub.id);
    } catch (e) { toast(e.message); }
  }

  // FUN GAMES
  async function loadLeaderboard(silent = false) {
    try {
      const d = await api("/api/v1/fun/leaderboard?game=ALL");
      STATE.leaderboard = d.leaderboard || [];
      if (!silent) render();
    } catch {}
  }

  function answerTrivia(optIdx) {
    const item = TRIVIA_BANK[STATE.triviaIdx % TRIVIA_BANK.length];
    if (optIdx === item.a) {
      STATE.triviaStreak++;
      const gain = 100 + STATE.triviaStreak * 20;
      STATE.triviaScore += gain;
      STATE.triviaFeedback = `সঠিক উত্তর! +${gain} পয়েন্ট (স্ট্রিক ×${STATE.triviaStreak})`;
      playChime();
    } else {
      STATE.triviaStreak = 0;
      STATE.triviaFeedback = `ভুল উত্তর! সঠিক উত্তর: ${item.opts[item.a]}`;
    }
    STATE.triviaIdx = (STATE.triviaIdx + 1) % TRIVIA_BANK.length;
    render();
  }

  async function saveFunScore(gameKey, score, streak = 0) {
    try {
      const r = await api("/api/v1/fun/score", {
        method: "POST",
        body: JSON.stringify({ gameKey, score, streak, partyRoomId: STATE.activeParty?.id || "" })
      });
      toast(r.message);
      await loadLeaderboard(false);
    } catch (e) { toast(e.message); }
  }

  function drawWheel(angle = STATE.wheelAngle) {
    const cv = $("pcsWheelCanvas");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const cx = cv.width / 2, cy = cv.height / 2, r = cx - 10;
    const colors = ["#ff2a6d", "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6", "#ef4444"];
    const slice = (Math.PI * 2) / WHEEL_ITEMS.length;
    ctx.clearRect(0, 0, cv.width, cv.height);
    WHEEL_ITEMS.forEach((label, i) => {
      const start = angle + i * slice;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + slice);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = "#09090d";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(label.slice(0, 14), r - 12, 4);
      ctx.restore();
    });
    // Pointer triangle at right/top
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx - 10, 4); ctx.lineTo(cx + 10, 4); ctx.lineTo(cx, 22);
    ctx.closePath(); ctx.fill();
  }

  function spinWheel() {
    if (STATE.wheelSpinning) return;
    STATE.wheelSpinning = true;
    const totalSpin = Math.PI * 6 + Math.random() * Math.PI * 4;
    const startAngle = STATE.wheelAngle;
    const duration = 2200;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      STATE.wheelAngle = startAngle + totalSpin * ease;
      drawWheel(STATE.wheelAngle);
      if (p < 1) requestAnimationFrame(step);
      else {
        STATE.wheelSpinning = false;
        const slice = (Math.PI * 2) / WHEEL_ITEMS.length;
        const pointer = (Math.PI * 1.5 - (STATE.wheelAngle % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2);
        const idx = Math.floor(pointer / slice) % WHEEL_ITEMS.length;
        STATE.wheelResult = WHEEL_ITEMS[idx];
        playChime();
        const el = $("pcsWheelOut");
        if (el) el.innerHTML = `<span class="pill pill-green">${esc(STATE.wheelResult)}</span>`;
      }
    }
    requestAnimationFrame(step);
  }

  function playRps(pick) {
    const names = { rock: "পাথর", paper: "কাগজ", scissors: "কাঁচি" };
    const keys = ["rock", "paper", "scissors"];
    const bot = keys[Math.floor(Math.random() * 3)];
    let verdict = "ড্র!";
    if (
      (pick === "rock" && bot === "scissors") ||
      (pick === "paper" && bot === "rock") ||
      (pick === "scissors" && bot === "paper")
    ) { verdict = "আপনি জিতেছেন! 🎉"; playChime(); }
    else if (pick !== bot) verdict = "আবার চেষ্টা করুন!";
    STATE.rpsResult = `আপনি: ${names[pick]} বনাম সিস্টেম: ${names[bot]} → ${verdict}`;
    const el = $("pcsRpsOut");
    if (el) el.textContent = STATE.rpsResult;
  }

  function rollDice() {
    STATE.diceVal = 1 + Math.floor(Math.random() * 6);
    playChime();
    const el = $("pcsDiceOut");
    if (el) el.innerHTML = `<strong style="font-size:28px;color:var(--brand);">${STATE.diceVal}</strong>`;
  }

  // SOCIAL POWER & BACKEND
  async function loadSocialOverview(silent = false) {
    try {
      const [ov, hl] = await Promise.all([
        api("/api/v1/social-power/overview"),
        api("/api/v1/health").catch(() => null)
      ]);
      STATE.socialOverview = ov;
      STATE.healthInfo = hl;
      if (!silent) render();
    } catch (e) { if (!silent) toast(e.message); }
  }

  async function toggleFollow(target) {
    try {
      const r = await api("/api/v1/social-power/follow", {
        method: "POST",
        body: JSON.stringify({ targetUsername: target })
      });
      toast(r.message);
      await loadSocialOverview(false);
    } catch (e) { toast(e.message); }
  }

  async function quickSocialPost() {
    const content = ($("pcsSocContent")?.value || "").trim();
    const mediaUrl = ($("pcsSocImg")?.value || "").trim();
    const videoUrl = ($("pcsSocVid")?.value || "").trim();
    const audioUrl = ($("pcsSocAud")?.value || "").trim();
    if (content.length < 2) return toast("পোস্টে কমপক্ষে ২ অক্ষর লিখুন।");
    const mediaType = videoUrl ? "VIDEO" : audioUrl ? "AUDIO" : mediaUrl ? "IMAGE" : "TEXT";
    try {
      const r = await api("/api/v1/social/posts", {
        method: "POST",
        body: JSON.stringify({ content, postType: "COMMUNITY", mediaType, mediaUrl, videoUrl, audioUrl, hashtags: "#OmniWork #PartyClub" })
      });
      toast(r.message || "পোস্ট প্রকাশিত হয়েছে!");
      if ($("pcsSocContent")) $("pcsSocContent").value = "";
      await loadSocialOverview(false);
    } catch (e) { toast(e.message); }
  }

  async function sharePostToClub(title, content) {
    const club = STATE.clubs[0];
    if (!club) return toast("আগে একটি ক্লাব লোড করুন।");
    try {
      const r = await api("/api/v1/social-power/share-to-club", {
        method: "POST",
        body: JSON.stringify({ clubId: club.id, title, content, link: "https://asifgk.pages.dev/?tab=party-club" })
      });
      toast(r.message);
    } catch (e) { toast(e.message); }
  }

  // ==========================================================================
  // RENDER HELPERS
  // ==========================================================================
  function renderPartyMsgsHtml() {
    if (!STATE.activePartyMsgs.length) return `<div class="small muted">এখনো কোনো বার্তা নেই — প্রথম বার্তা পাঠান!</div>`;
    return STATE.activePartyMsgs.map((m) => {
      const cls = m.msg_type === "ANNOUNCEMENT" || m.msg_type === "GAME_EVENT" ? "pcs-msg sys" : m.msg_type === "SYSTEM" ? "pcs-msg sys" : "pcs-msg";
      const time = (m.created_at || "").slice(11, 16);
      return `<div class="${cls}"><div style="display:flex;justify-content:space-between;gap:8px;font-size:11.5px;margin-bottom:2px;"><strong>@${esc(m.sender_username)}</strong><span class="muted">${esc(time)}</span></div><div>${esc(m.content)}</div></div>`;
    }).join("");
  }

  function renderSubNav() {
    const tab = (id, label) =>
      `<button class="btn ${STATE.view === id ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniPartyClub.setView('${id}')">${label}</button>`;
    return (
      `<div class="panel" style="padding:10px 12px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:8px;">` +
      `<div class="trn-subnav-scroll" style="flex:1;min-width:0;">` +
      tab("party", `🎉 পার্টি রুম (${STATE.partyRooms.length})`) +
      tab("clubs", `🏛️ সব গ্রুপ ও ক্লাব (${STATE.clubs.length})`) +
      tab("fun", "🎮 ফান গেমস") +
      tab("social", "📱 সোশ্যাল পাওয়ার") +
      tab("backend", "⚙️ সার্ভার লাইভ") +
      `</div>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.refreshAll()" title="রিফ্রেশ">↻</button>` +
      `</div>`
    );
  }

  function renderPartyView() {
    if (STATE.activeParty) {
      const r = STATE.activeParty;
      const inviteUrl = `${location.origin}${location.pathname}?tab=party-club&party=${encodeURIComponent(r.room_code)}`;
      const memChips = STATE.activePartyMembers.map((m) =>
        `<span class="pcs-member-chip">${m.role === "HOST" ? "👑" : "🎮"} @${esc(m.username)} • <span style="color:${m.ready_status === "READY" ? "#6ee7b7" : "#fcd34d"};">${esc(m.ready_status)}</span> • ${m.mic_status === "ON" ? "🎙️" : "🔇"}</span>`
      ).join("");
      return (
        `<div class="panel" style="padding:18px;margin-bottom:16px;">` +
        `<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">` +
        `<div><button class="btn btn-ghost btn-sm" type="button" onclick="OmniPartyClub.closeParty()" style="margin-bottom:6px;padding-left:0;">← সব পার্টি রুম</button>` +
        `<h2 style="margin:0;">${esc(r.title)}</h2>` +
        `<div class="small muted">${esc(r.game_name)} • কোড: <strong>${esc(r.room_code)}</strong> • এখন চলছে: ${esc(r.now_playing || "লাইভ আড্ডা")}</div></div>` +
        `<div class="row-actions" style="gap:6px;">` +
        `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.copyInvite('${esc(inviteUrl)}')">ইনভাইট কপি</button>` +
        (STATE.activePartyMine
          ? `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.togglePartyState('readyStatus','${STATE.activePartyMine.ready_status === "READY" ? "WAITING" : "READY"}')">${STATE.activePartyMine.ready_status === "READY" ? "Ready ✓" : "Ready দিন"}</button>` +
            `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.togglePartyState('micStatus','${STATE.activePartyMine.mic_status === "ON" ? "MUTED" : "ON"}')">${STATE.activePartyMine.mic_status === "ON" ? "🎙️ ON" : "🔇 Muted"}</button>`
          : `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.joinActiveParty()">পার্টিতে যুক্ত হোন</button>`) +
        `</div></div>` +
        `<div class="row-actions" style="gap:6px;margin-bottom:12px;">${memChips}</div>` +
        `<div id="pcsPartyChatBox" class="pcs-chat-box">${renderPartyMsgsHtml()}</div>` +
        `<div class="trn-chips-scroll" style="margin:10px 0 8px;">` +
        ["🔥", "🎉", "👑", "GG!", "😂", "স্কোয়াড রেডি?"].map((em) =>
          `<button class="filter-chip" type="button" onclick="OmniPartyClub.sendPartyMsg('${em}','REACTION')">${em}</button>`
        ).join("") +
        `</div>` +
        `<form onsubmit="event.preventDefault();OmniPartyClub.sendPartyMsg()" style="display:flex;gap:8px;">` +
        `<input id="pcsPartyMsgInput" type="text" placeholder="পার্টি চ্যাটে লিখুন..." style="flex:1;" />` +
        `<button class="btn btn-brand btn-sm" type="submit">পাঠান</button>` +
        `</form></div>`
      );
    }

    const cards = STATE.partyRooms.map((r) =>
      `<div class="panel lab-card" onclick="OmniPartyClub.openParty('${esc(r.id)}',false)">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
      `<span class="pill pill-blue">${esc(r.game_name)}</span>` +
      `<span class="pill pill-green">${esc(r.status)}</span>` +
      `</div>` +
      `<h3 style="margin:0 0 6px;font-size:16px;">${esc(r.title)}</h3>` +
      `<div class="small muted" style="margin-bottom:10px;">কোড: <strong>${esc(r.room_code)}</strong> • সদস্য: ${r.member_count || 1}/${r.max_members} • মেসেজ: ${r.message_count || 0}</div>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:auto;width:100%;">পার্টিতে ঢুকুন →</button>` +
      `</div>`
    ).join("");

    return (
      `<div class="panel" style="padding:14px 16px;margin-bottom:16px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">` +
      `<div style="display:flex;gap:8px;flex:1;min-width:220px;">` +
      `<input id="pcsJoinCodeInput" type="text" placeholder="কোড দিয়ে ঢুকুন (যেমন PARTY-FFBD)" style="flex:1;" />` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.joinPartyByCode()">জয়েন</button>` +
      `</div>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="document.getElementById('pcsCreatePartyBox')?.classList.toggle('hidden')">+ নতুন পার্টি রুম</button>` +
      `</div>` +
      `<div id="pcsCreatePartyBox" class="panel hidden" style="padding:16px;margin-bottom:16px;">` +
      `<h3 class="panel-title" style="margin:0 0 10px;">নতুন লাইভ পার্টি রুম তৈরি করুন</h3>` +
      `<div class="field-grid">` +
      `<label class="field">রুমের নাম<input id="pcsNewPartyTitle" type="text" placeholder="যেমন: রাতের Free Fire আড্ডা" /></label>` +
      `<label class="field">গেম / টপিক<input id="pcsNewPartyGame" type="text" value="Free Fire" /></label>` +
      `<label class="field">ক্যাটাগরি<select id="pcsNewPartyCat"><option>Gaming</option><option>Fun</option><option>Music</option><option>Tech</option></select></label>` +
      `</div>` +
      `<div class="row-actions" style="margin-top:10px;"><input id="pcsNewPartyMax" type="number" value="16" min="2" max="64" style="width:90px;" /><button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.createPartyRoom()">রুম চালু করুন</button></div>` +
      `</div>` +
      `<div class="labs-grid">${cards || `<div class="panel"><div class="small muted">কোনো পার্টি রুম নেই।</div></div>`}</div>`
    );
  }

  function renderClubsView() {
    if (STATE.activeClub) {
      const c = STATE.activeClub;
      const msgs = STATE.activeClubMsgs.map((m) =>
        `<div class="pcs-msg ${m.msg_type === "ANNOUNCEMENT" ? "sys" : ""}">` +
        `<div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:2px;"><strong>@${esc(m.author_username)}</strong><span class="muted">${esc((m.created_at || "").slice(0, 16).replace("T", " "))}</span></div>` +
        `<div>${esc(m.content)}</div></div>`
      ).join("");
      return (
        `<div class="panel" style="padding:18px;">` +
        `<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">` +
        `<div><button class="btn btn-ghost btn-sm" type="button" onclick="OmniPartyClub.closeClub()" style="padding-left:0;margin-bottom:4px;">← সব গ্রুপ ও ক্লাব</button>` +
        `<h2 style="margin:0;">${esc(c.name)} ${c.verified ? "✓" : ""}</h2>` +
        `<div class="small muted">${esc(c.category)} • সদস্য: ${c.members_count} • পোস্ট: ${c.posts_count} • ওনার: @${esc(c.owner_username)}</div>` +
        `<p class="small" style="margin:6px 0 0;">${esc(c.description)}</p></div>` +
        `<button class="btn ${STATE.activeClubMine ? "btn-outline" : "btn-brand"} btn-sm" type="button" onclick="OmniPartyClub.toggleClubJoin('${esc(c.id)}',${Boolean(STATE.activeClubMine)})">${STATE.activeClubMine ? "সদস্য ✓" : "গ্রুপে যোগ দিন"}</button>` +
        `</div>` +
        `<div class="pcs-chat-box" style="margin-bottom:10px;">${msgs || `<div class="small muted">এখনো কোনো পোস্ট নেই।</div>`}</div>` +
        `<form onsubmit="event.preventDefault();OmniPartyClub.sendClubMsg()" style="display:flex;gap:8px;flex-wrap:wrap;">` +
        `<select id="pcsClubMsgType" style="width:130px;"><option value="CHAT">চ্যাট</option><option value="POST">পোস্ট</option><option value="ANNOUNCEMENT">ঘোষণা</option></select>` +
        `<input id="pcsClubMsgInput" type="text" placeholder="গ্রুপে কিছু লিখুন..." style="flex:1;min-width:180px;" />` +
        `<button class="btn btn-brand btn-sm" type="submit">পোস্ট করুন</button>` +
        `</form></div>`
      );
    }

    const chips = CLUB_CATS.map((cat) =>
      `<button class="filter-chip ${STATE.clubCat === cat ? "active" : ""}" type="button" onclick="OmniPartyClub.setClubCat('${esc(cat)}')">${cat === "ALL" ? "সব গ্রুপ" : esc(cat)}</button>`
    ).join("");
    const cards = STATE.clubs.map((c) =>
      `<div class="panel lab-card" style="border-top:3px solid ${esc(c.banner_color || "#ff2a6d")} !important;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
      `<span class="pill">${esc(c.category)}</span>` +
      (c.verified ? `<span class="pill pill-green">Verified ✓</span>` : "") +
      `</div>` +
      `<h3 style="margin:0 0 6px;font-size:16px;">${esc(c.name)}</h3>` +
      `<p class="small muted" style="margin:0 0 12px;line-height:1.5;">${esc(c.description)}</p>` +
      `<div class="small muted" style="margin-bottom:10px;">সদস্য: <strong>${c.members_count}</strong> • পোস্ট: <strong>${c.posts_count}</strong></div>` +
      `<div style="display:flex;gap:6px;margin-top:auto;">` +
      `<button class="btn btn-brand btn-sm" type="button" style="flex:1;" onclick="OmniPartyClub.openClub('${esc(c.id)}')">গ্রুপে ঢুকুন →</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.toggleClubJoin('${esc(c.id)}',${Boolean(c.isJoined)})">${c.isJoined ? "✓" : "+"}</button>` +
      `</div></div>`
    ).join("");

    return (
      `<div class="panel" style="padding:12px 14px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">` +
      `<div class="trn-chips-scroll" style="flex:1;min-width:200px;">${chips}</div>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="document.getElementById('pcsCreateClubBox')?.classList.toggle('hidden')">+ নতুন ক্লাব খুলুন</button>` +
      `</div>` +
      `<div id="pcsCreateClubBox" class="panel hidden" style="padding:16px;margin-bottom:16px;">` +
      `<h3 class="panel-title" style="margin:0 0 10px;">নতুন গ্রুপ / ক্লাব তৈরি করুন</h3>` +
      `<div class="field-grid">` +
      `<label class="field">ক্লাবের নাম<input id="pcsNewClubName" type="text" placeholder="যেমন: BD Esports Legends" /></label>` +
      `<label class="field">ক্যাটাগরি<select id="pcsNewClubCat"><option>Free Fire</option><option>PUBG</option><option>Esports Clan</option><option>Freelance Pro</option><option>Fun & Meme</option><option>Tech</option></select></label>` +
      `<label class="field">ব্যানার রঙ<input id="pcsNewClubColor" type="color" value="#ff2a6d" style="width:100%;height:38px;" /></label>` +
      `</div>` +
      `<label class="field" style="margin-top:8px;">বিবরণ<input id="pcsNewClubDesc" type="text" placeholder="ক্লাবটি কী নিয়ে?" /></label>` +
      `<button class="btn btn-brand btn-sm" type="button" style="margin-top:10px;" onclick="OmniPartyClub.createClub()">ক্লাব তৈরি করুন</button>` +
      `</div>` +
      `<div class="labs-grid">${cards || `<div class="panel"><div class="small muted">কোনো ক্লাব নেই।</div></div>`}</div>`
    );
  }

  function renderFunView() {
    const q = TRIVIA_BANK[STATE.triviaIdx % TRIVIA_BANK.length];
    const lbRows = STATE.leaderboard.length
      ? STATE.leaderboard.slice(0, 10).map((s, i) =>
          `<div class="list-row" style="justify-content:space-between;padding:8px 10px;"><span><strong>#${i + 1}</strong> @${esc(s.username)} <span class="pill" style="font-size:10px;">${esc(s.game_key)}</span></span><strong style="color:var(--brand);">${s.score} pts</strong></div>`
        ).join("")
      : `<div class="small muted" style="padding:10px;">এখনো কোনো স্কোর সেভ হয়নি — প্রথম প্লেয়ার হোন!</div>`;

    return (
      `<div class="two-col" style="gap:16px;margin-bottom:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">` +
      `<h3 class="panel-title" style="margin:0;">🧠 ট্রিভিয়া ও কুইজ ব্যাটল</h3>` +
      `<span class="pill pill-green">স্কোর: ${STATE.triviaScore} • স্ট্রিক ×${STATE.triviaStreak}</span>` +
      `</div>` +
      `<p style="font-size:15px;font-weight:700;margin:8px 0 12px;">${esc(q.q)}</p>` +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">` +
      q.opts.map((opt, i) => `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.answerTrivia(${i})">${esc(opt)}</button>`).join("") +
      `</div>` +
      (STATE.triviaFeedback ? `<div class="small" style="color:var(--brand);margin-bottom:8px;">${esc(STATE.triviaFeedback)}</div>` : "") +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.saveFunScore('TRIVIA',${STATE.triviaScore},${STATE.triviaStreak})">লিডারবোর্ডে স্কোর সেভ করুন</button>` +
      `</div>` +
      `<div class="panel" style="padding:18px;text-align:center;">` +
      `<h3 class="panel-title" style="margin:0 0 8px;">🎡 পার্টি স্পিন হুইল</h3>` +
      `<div class="pcs-wheel-wrap"><canvas id="pcsWheelCanvas" width="230" height="230"></canvas></div>` +
      `<div id="pcsWheelOut" style="margin:10px 0;min-height:24px;">${STATE.wheelResult ? `<span class="pill pill-green">${esc(STATE.wheelResult)}</span>` : `<span class="small muted">চ্যালেঞ্জ পেতে ঘোরান!</span>`}</div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.spinWheel()">স্পিন করুন!</button>` +
      `</div></div>` +
      `<div class="two-col" style="gap:16px;">` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 8px;">✊✌️✋ পাথর-কাগজ-কাঁচি ও 🎲 ডাইস</h3>` +
      `<div class="row-actions" style="gap:6px;margin-bottom:8px;">` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.playRps('rock')">✊ পাথর</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.playRps('paper')">✋ কাগজ</button>` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.playRps('scissors')">✌️ কাঁচি</button>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.rollDice()">🎲 ডাইস রোল</button>` +
      `</div>` +
      `<div id="pcsRpsOut" class="small muted" style="margin-bottom:8px;">${esc(STATE.rpsResult)}</div>` +
      `<div id="pcsDiceOut" style="text-align:center;"><strong style="font-size:28px;color:var(--brand);">${STATE.diceVal}</strong></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 8px;">🏆 গ্লোবাল ফান লিডারবোর্ড (D1)</h3>` +
      `<div class="stack-list">${lbRows}</div>` +
      `</div></div>`
    );
  }

  function renderSocialView() {
    const ov = STATE.socialOverview || { posts: [], creators: [], myFollowing: [] };
    const flwSet = new Set(ov.myFollowing || []);
    const creatorsHtml = (ov.creators || []).map((c) =>
      `<div class="list-row" style="justify-content:space-between;padding:8px 10px;">` +
      `<div><strong>@${esc(c.username)}</strong> <span class="small muted">• ${c.followers_count || 0} ফলোয়ার</span></div>` +
      `<button class="btn ${flwSet.has(c.username) ? "btn-outline" : "btn-brand"} btn-sm" type="button" onclick="OmniPartyClub.toggleFollow('${esc(c.username)}')">${flwSet.has(c.username) ? "ফলোয়িং ✓" : "ফলো"}</button>` +
      `</div>`
    ).join("");
    const postsHtml = (ov.posts || []).length
      ? ov.posts.map((p) =>
          `<div class="panel" style="padding:14px;">` +
          `<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>@${esc(p.author_username)}</strong><span class="small muted">${esc((p.created_at || "").slice(0, 10))}</span></div>` +
          `<p class="small" style="margin:0 0 8px;line-height:1.55;">${esc(p.content)}</p>` +
          `<div class="row-actions" style="gap:6px;"><button class="btn btn-outline btn-sm" type="button" onclick="OmniPartyClub.sharePostToClub('সোশ্যাল পোস্ট', ${JSON.stringify(String(p.content || "").slice(0, 120))})">ক্লাবে শেয়ার করুন</button></div>` +
          `</div>`
        ).join("")
      : `<div class="panel"><div class="small muted">এখনো কোনো সোশ্যাল পোস্ট নেই — প্রথম পোস্ট দিন!</div></div>`;

    return (
      `<div class="two-col" style="gap:16px;align-items:start;">` +
      `<div class="stack-list">` +
      `<div class="panel" style="padding:18px;">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><h3 class="panel-title" style="margin:0;">📱 কুইক ৪-মিডিয়া সোশ্যাল পোস্ট</h3><button class="btn btn-ghost btn-sm" type="button" onclick="switchTab('social-power')">ফুল স্টুডিও →</button></div>` +
      `<textarea id="pcsSocContent" rows="3" placeholder="আজকের গেম জয়, আপডেট বা কাজের গল্প লিখুন..." style="width:100%;margin-bottom:8px;"></textarea>` +
      `<div class="field-grid" style="margin-bottom:8px;">` +
      `<input id="pcsSocImg" type="text" placeholder="Image URL (ঐচ্ছিক)" />` +
      `<input id="pcsSocAud" type="text" placeholder="Audio URL (ঐচ্ছিক)" />` +
      `<input id="pcsSocVid" type="text" placeholder="Video/YouTube URL" />` +
      `</div>` +
      `<button class="btn btn-brand btn-sm" type="button" onclick="OmniPartyClub.quickSocialPost()">পোস্ট প্রকাশ করুন</button>` +
      `</div>${postsHtml}</div>` +
      `<div class="panel" style="padding:18px;"><h3 class="panel-title" style="margin:0 0 10px;">👑 রিয়েল ক্রিয়েটরস ও ফলো</h3><div class="stack-list">${creatorsHtml || `<div class="small muted">লোড হচ্ছে...</div>`}</div></div>` +
      `</div>`
    );
  }

  function renderBackendView() {
    const st = STATE.socialOverview?.stats || { partyRooms: 0, clubs: 0, socialPosts: 0, funScores: 0, follows: 0, dbTables: 87 };
    const hl = STATE.healthInfo || {};
    return (
      `<div class="labs-grid" style="margin-bottom:16px;">` +
      `<div class="kpi-card"><div class="kpi-label">API ভার্সন</div><div class="kpi-value" style="color:var(--brand);">v${esc(hl.version || STATE.socialOverview?.version || "65.0.0")}</div><div class="kpi-foot">Cloudflare Workers Edge</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">D1 SQL টেবিল</div><div class="kpi-value">${st.dbTables}</div><div class="kpi-foot">APAC • ${esc(STATE.socialOverview?.edgeColo || "LIVE")}</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">পার্টি রুম / ক্লাব</div><div class="kpi-value">${st.partyRooms} / ${st.clubs}</div><div class="kpi-foot">লাইভ D1 সিঙ্ক</div></div>` +
      `<div class="kpi-card"><div class="kpi-label">পোস্ট / ফলো / স্কোর</div><div class="kpi-value">${st.socialPosts} / ${st.follows} / ${st.funScores}</div><div class="kpi-foot">রিয়েল ইউজার ডাটা</div></div>` +
      `</div>` +
      `<div class="panel" style="padding:18px;">` +
      `<h3 class="panel-title" style="margin:0 0 8px;">সক্রিয় ১৬টি ব্যাকএন্ড API রুট (v65.0)</h3>` +
      `<pre class="code-box">GET/POST /api/v1/party/rooms  | GET /api/v1/party/detail\nPOST /api/v1/party/join       | POST /api/v1/party/state | POST /api/v1/party/message\nGET /api/v1/clubs/list        | POST /api/v1/clubs/create | GET /api/v1/clubs/detail\nPOST /api/v1/clubs/join       | POST /api/v1/clubs/message\nGET /api/v1/fun/leaderboard   | POST /api/v1/fun/score\nGET /api/v1/social-power/overview | POST /api/v1/social-power/follow | POST /api/v1/social-power/share-to-club</pre>` +
      `</div>`
    );
  }

  function render() {
    const rootEl = $("partyClubHubRoot");
    if (!rootEl) return;
    let body = "";
    if (STATE.view === "clubs") body = renderClubsView();
    else if (STATE.view === "fun") body = renderFunView();
    else if (STATE.view === "social") body = renderSocialView();
    else if (STATE.view === "backend") body = renderBackendView();
    else body = renderPartyView();
    rootEl.innerHTML = renderSubNav() + body;
    if (STATE.view === "fun") drawWheel(STATE.wheelAngle);
  }

  async function refreshAll() {
    await Promise.all([loadPartyRooms(true), loadClubs(true), loadLeaderboard(true), loadSocialOverview(true)]);
    render();
    toast("পার্টি, ক্লাব ও সোশ্যাল ডাটা রিফ্রেশ হয়েছে ✓");
  }

  function setView(v) {
    STATE.view = v || "party";
    if (v !== "party") clearPolling();
    render();
    if (v === "clubs" && !STATE.clubs.length) loadClubs(false);
    if (v === "fun" && !STATE.leaderboard.length) loadLeaderboard(false);
    if ((v === "social" || v === "backend") && !STATE.socialOverview) loadSocialOverview(false);
  }

  function setClubCat(c) { STATE.clubCat = c; loadClubs(false); }
  function closeParty() { clearPolling(); STATE.activeParty = null; loadPartyRooms(false); }
  function closeClub() { STATE.activeClub = null; loadClubs(false); }
  function copyInvite(u) { copyVal(u, "পার্টি ইনভাইট লিংক কপি হয়েছে!"); }

  root.OmniPartyClub = {
    setView, refreshAll, openParty, closeParty, createPartyRoom, joinPartyByCode,
    joinActiveParty, togglePartyState, sendPartyMsg, copyInvite,
    openClub, closeClub, createClub, toggleClubJoin, sendClubMsg, setClubCat,
    answerTrivia, saveFunScore, spinWheel, playRps, rollDice,
    toggleFollow, quickSocialPost, sharePostToClub
  };

  root.addEventListener("omni-tab-change", (e) => {
    if (e.detail?.tab === "party-club") {
      render();
      refreshAll();
    } else {
      clearPolling();
    }
  });

  function initFromUrl() {
    try {
      const sp = new URLSearchParams(location.search);
      const tab = sp.get("tab");
      const code = sp.get("party");
      if (tab === "party-club" && typeof root.switchTab === "function") {
        setTimeout(() => {
          root.switchTab("party-club");
          if (code) openParty(code, true);
        }, 350);
      }
    } catch {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { render(); initFromUrl(); });
  } else {
    render();
    initFromUrl();
  }
})(window);
