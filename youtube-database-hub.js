/**
 * ============================================================================
 * OMNIWORK ARENA — YOUTUBE-SCALE RELATIONAL DATABASE & CREATOR STUDIO (v29.0)
 * 5 Real Cloudflare D1 SQL Tables:
 *   1. yt_channels      (Creator channels, handles, verified badges, subs)
 *   2. yt_videos        (Videos & Shorts, real views/likes/dislikes/comments)
 *   3. yt_comments      (Threaded viewer comments linked by video_id FK)
 *   4. yt_subscriptions (Unique subscriber_key + channel_id junction table)
 *   5. yt_playlists     (Curated video queues & collections)
 * Includes Live Video Watch Player, Shorts Feed, Creator Uploader, Playlists
 * & Interactive SQL ER Architecture Explorer with 1-Click .sql Schema Export!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const SUB_KEY = "omniwork_yt_viewer_key_v29";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "feed"; // feed | watch | shorts | studio | playlists | schema
  let activeCat = "ALL";
  let videos = [];
  let channels = [];
  let playlists = [];
  let stats = { totalVideos: 0, totalViews: 0, totalLikes: 0, totalComments: 0, totalChannels: 0, totalSubscribers: 0, totalPlaylists: 0 };
  let activeVideo = null;
  let activeComments = [];

  function getViewerKey() {
    try {
      let k = localStorage.getItem(SUB_KEY);
      if (!k) {
        k = "viewer_" + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(SUB_KEY, k);
      }
      return k;
    } catch {
      return "viewer_guest";
    }
  }

  function fmtDur(sec) {
    const s = Math.max(0, Number(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function fmtNum(n) {
    const v = Number(n || 0);
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
    return String(v);
  }

  // =========================================================================
  // CLOUDFLARE D1 REAL API CALLS
  // =========================================================================
  async function loadFeed() {
    try {
      const q = String($("ytSearchInput")?.value || "").trim();
      const params = new URLSearchParams();
      if (activeCat && activeCat !== "ALL") params.set("category", activeCat);
      if (q) params.set("q", q);
      const r = await fetch(`${API_BASE}/api/v1/tube/feed?${params.toString()}`);
      const d = await r.json();
      if (r.ok && d.ok) {
        videos = d.videos || [];
        channels = d.channels || [];
        playlists = d.playlists || [];
        stats = d.stats || stats;
      }
    } catch {}
    updateStatsUi();
    renderView();
  }

  async function watchVideo(videoId) {
    activeView = "watch";
    updateTabButtons();
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/watch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        activeVideo = d.video;
        activeComments = d.comments || [];
        renderView();
        return;
      }
    } catch {}
    activeVideo = videos.find((v) => v.id === videoId) || videos[0] || null;
    renderView();
  }

  async function reactVideo(videoId, reaction) {
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, reaction })
      });
      const d = await r.json();
      if (r.ok && d.ok && d.video) {
        if (activeVideo && activeVideo.id === videoId) {
          activeVideo.likes_count = d.video.likes_count;
          activeVideo.dislikes_count = d.video.dislikes_count;
        }
        toast(reaction === "LIKE" ? "👍 লাইক YouTube D1-এ সেভ হয়েছে!" : "👎 ফিডব্যাক সেভ হয়েছে।");
        renderView();
      }
    } catch {}
  }

  async function postComment() {
    if (!activeVideo) return;
    const authorName = ($("ytCmtAuthor")?.value || "@viewer").trim();
    const body = ($("ytCmtBody")?.value || "").trim();
    if (!body) { toast("⚠️ কমেন্ট লিখুন।"); return; }
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: activeVideo.id, authorName, body })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        activeComments.unshift({ id: d.id, author_name: d.authorName, body: d.body, likes_count: 0, created_at: d.createdAt });
        activeVideo.comments_count = Number(activeVideo.comments_count || 0) + 1;
        toast("💬 কমেন্ট Cloudflare D1-এ পোস্ট হয়েছে!");
        renderView();
      }
    } catch {}
  }

  async function toggleSubscribe(channelId) {
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId, subscriberKey: getViewerKey() })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(d.subscribed ? `🔔 ${d.channel?.name || "Channel"} সাবস্ক্রাইব করা হয়েছে!` : `🔕 সাবস্ক্রিপশন সরানো হয়েছে।`);
        await loadFeed();
      }
    } catch {}
  }

  async function publishVideo() {
    const title = ($("ytUpTitle")?.value || "").trim();
    const channelId = ($("ytUpChannel")?.value || "ch_asif").trim();
    const category = ($("ytUpCat")?.value || "Tech & AI").trim();
    const videoUrl = ($("ytUpUrl")?.value || "./assets/videos/omniwork-promo-showcase.mp4").trim();
    const thumbnailUrl = ($("ytUpThumb")?.value || "./assets/images/hero-arena-banner.jpg").trim();
    const durationSec = Number($("ytUpDur")?.value || 90);
    const isShort = Boolean($("ytUpIsShort")?.checked);
    const tags = ($("ytUpTags")?.value || "omniwork,video").trim();
    const description = ($("ytUpDesc")?.value || "").trim();
    const status = $("ytUpStatus");
    if (title.length < 3) { if (status) status.textContent = "⚠️ ভিডিওর শিরোনাম লিখুন।"; return; }
    if (status) status.textContent = "⏳ Cloudflare D1 YouTube ডাটাবেজে পাবলিশ হচ্ছে...";
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/videos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, channelId, category, videoUrl, thumbnailUrl, durationSec, isShort, tags, description })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        if (status) status.textContent = d.message;
        toast(`🎬 '${title}' লাইভ পাবলিশ হয়েছে!`);
        await loadFeed();
        watchVideo(d.id);
      } else if (status) {
        status.textContent = `❌ ${d.error || "ত্রুটি"}`;
      }
    } catch (e) {
      if (status) status.textContent = `❌ ${e?.message || e}`;
    }
  }

  async function createPlaylist() {
    const title = ($("ytPlTitle")?.value || "").trim();
    const description = ($("ytPlDesc")?.value || "").trim();
    if (title.length < 2) { toast("⚠️ প্লেলিস্টের নাম লিখুন।"); return; }
    const videoIds = videos.slice(0, 3).map((v) => v.id);
    try {
      const r = await fetch(`${API_BASE}/api/v1/tube/playlists`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, videoIds })
      });
      const d = await r.json();
      if (r.ok && d.ok) {
        toast(`📑 প্লেলিস্ট '${title}' তৈরি হয়েছে!`);
        await loadFeed();
      }
    } catch {}
  }

  function exportYoutubeSqlSchema() {
    const sql = `-- ============================================================================
-- YOUTUBE-SCALE RELATIONAL DATABASE SCHEMA (Cloudflare D1 / MySQL 8.0 / Vitess)
-- Generated by OmniWork TubeDB (v29.0)
-- ============================================================================
CREATE TABLE yt_channels (
  id TEXT PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar TEXT DEFAULT '🎬',
  description TEXT DEFAULT '',
  subscribers_count INTEGER DEFAULT 0,
  verified INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE yt_videos (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL REFERENCES yt_channels(id),
  channel_handle TEXT NOT NULL,
  channel_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT DEFAULT 'Tech & AI',
  video_url TEXT NOT NULL,
  thumbnail_url TEXT DEFAULT '',
  duration_sec INTEGER DEFAULT 120,
  is_short INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  dislikes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  tags TEXT DEFAULT '',
  visibility TEXT DEFAULT 'PUBLIC',
  created_at TEXT NOT NULL
);
CREATE INDEX idx_yt_videos_channel ON yt_videos(channel_id);
CREATE INDEX idx_yt_videos_category ON yt_videos(category, views_count DESC);

CREATE TABLE yt_comments (
  id TEXT PRIMARY KEY,
  video_id TEXT NOT NULL REFERENCES yt_videos(id),
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_yt_comments_video ON yt_comments(video_id, created_at DESC);

CREATE TABLE yt_subscriptions (
  id TEXT PRIMARY KEY,
  subscriber_key TEXT NOT NULL,
  channel_id TEXT NOT NULL REFERENCES yt_channels(id),
  created_at TEXT NOT NULL,
  UNIQUE(subscriber_key, channel_id)
);

CREATE TABLE yt_playlists (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  video_ids_json TEXT DEFAULT '[]',
  owner_handle TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;
    const blob = new Blob([sql], { type: "text/sql;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "youtube_scale_database_schema.sql";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
    toast("📥 youtube_scale_database_schema.sql ডাউনলোড হয়েছে!");
  }

  // =========================================================================
  // UI RENDERERS
  // =========================================================================
  function updateStatsUi() {
    if ($("ytStatVideos")) $("ytStatVideos").textContent = String(stats.totalVideos || videos.length);
    if ($("ytStatViews")) $("ytStatViews").textContent = fmtNum(stats.totalViews);
    if ($("ytStatSubs")) $("ytStatSubs").textContent = fmtNum(stats.totalSubscribers);
    if ($("ytStatComments")) $("ytStatComments").textContent = `${stats.totalComments} / ${stats.totalPlaylists}`;
  }

  function updateTabButtons() {
    document.querySelectorAll("[data-yt-view]").forEach((b) => {
      b.classList.toggle("btn-brand", b.getAttribute("data-yt-view") === activeView);
      b.classList.toggle("btn-outline", b.getAttribute("data-yt-view") !== activeView);
    });
  }

  function setView(v) {
    activeView = v;
    updateTabButtons();
    renderView();
  }

  function renderPlayerEmbed(url, thumb) {
    const ytMatch = String(url || "").match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_\-]{6,20})/);
    if (ytMatch) {
      return `<iframe src="https://www.youtube.com/embed/${esc(ytMatch[1])}" style="width:100%;aspect-ratio:16/9;border:none;border-radius:14px;background:#000;" allowfullscreen title="Video Player"></iframe>`;
    }
    return `<video src="${esc(url)}" poster="${esc(thumb)}" controls playsinline style="width:100%;aspect-ratio:16/9;border-radius:14px;background:#000;object-fit:cover;"></video>`;
  }

  function renderView() {
    const box = $("youtubeDbBody");
    if (!box) return;

    if (activeView === "feed") {
      const cats = ["ALL", "Tech & AI", "Shopify & SaaS", "Cyber Security", "Freelancing", "Gaming"];
      box.innerHTML = `
        <div class="row-actions" style="justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
          <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
            ${cats.map((c) => `<button class="filter-chip ${activeCat === c ? "active" : ""}" type="button" onclick="OmniYouTubeDB.filterCat('${esc(c)}')">${esc(c)}</button>`).join("")}
          </div>
          <div class="row-actions" style="gap:6px;">
            <input id="ytSearchInput" type="text" placeholder="🔍 ভিডিও, ট্যাগ বা চ্যানেল সার্চ..." style="min-width:220px;" onkeydown="if(event.key==='Enter')OmniYouTubeDB.loadFeed()" />
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.loadFeed()">সার্চ</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:14px;">
          ${videos
            .map(
              (v) => `
            <div class="panel" style="padding:0;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;" onclick="OmniYouTubeDB.watchVideo('${esc(v.id)}')">
              <div style="position:relative;aspect-ratio:16/9;overflow:hidden;background:#000;">
                <img src="${esc(v.thumbnail_url)}" alt="${esc(v.title)}" style="width:100%;height:100%;object-fit:cover;" loading="lazy" />
                <span style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,0.82);color:#fff;padding:2px 7px;border-radius:6px;font-size:11px;font-weight:700;">${v.is_short ? "⚡ SHORT" : fmtDur(v.duration_sec)}</span>
              </div>
              <div style="padding:12px;">
                <strong style="font-size:14px;display:block;line-height:1.4;">${esc(v.title)}</strong>
                <div class="small muted" style="margin-top:5px;">${esc(v.channel_name)} ✓ • ${esc(v.category)}</div>
                <div class="small muted" style="margin-top:3px;">👁️ ${fmtNum(v.views_count)} ভিউ • 👍 ${fmtNum(v.likes_count)} • 💬 ${v.comments_count || 0}</div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeView === "watch") {
      const v = activeVideo || videos[0];
      if (!v) { box.innerHTML = `<div class="panel">কোনো ভিডিও পাওয়া যায়নি।</div>`; return; }
      const ch = channels.find((c) => c.id === v.channel_id);
      box.innerHTML = `
        <div class="two-col" style="grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);">
          <div>
            ${renderPlayerEmbed(v.video_url, v.thumbnail_url)}
            <h2 style="margin:12px 0 6px;font-size:19px;">${esc(v.title)}</h2>
            <div class="panel" style="padding:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <div>
                <strong>${ch?.avatar || "🎬"} ${esc(v.channel_name)} ✓</strong>
                <div class="small muted">${esc(v.channel_handle)} • ${fmtNum(ch?.subscribers_count || 0)} সাবস্ক্রাইবার</div>
              </div>
              <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.toggleSubscribe('${esc(v.channel_id)}')">🔔 Subscribe</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniYouTubeDB.reactVideo('${esc(v.id)}','LIKE')">👍 ${fmtNum(v.likes_count)}</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniYouTubeDB.reactVideo('${esc(v.id)}','DISLIKE')">👎 ${v.dislikes_count || 0}</button>
                <span class="pill pill-blue">👁️ ${fmtNum(v.views_count)} ভিউ</span>
              </div>
            </div>
            <div class="panel" style="padding:12px;margin-bottom:12px;">
              <div class="small" style="line-height:1.6;">${esc(v.description)}</div>
              <div class="small muted" style="margin-top:6px;">ট্যাগ: <code>${esc(v.tags)}</code></div>
            </div>
            <div class="panel" style="padding:14px;">
              <h3 class="panel-title">💬 লাইভ কমেন্টস (${activeComments.length}) — D1 টেবিল: yt_comments</h3>
              <div class="row-actions" style="gap:6px;margin-bottom:10px;flex-wrap:wrap;">
                <input id="ytCmtAuthor" type="text" value="@asif_viewer" style="max-width:140px;" />
                <input id="ytCmtBody" type="text" placeholder="আপনার কমেন্ট লিখুন..." style="flex:1;min-width:180px;" onkeydown="if(event.key==='Enter')OmniYouTubeDB.postComment()" />
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.postComment()">পোস্ট</button>
              </div>
              <div class="stack-list">
                ${activeComments.map((c) => `<div class="panel" style="padding:9px 12px;"><strong class="small">${esc(c.author_name)}</strong><div class="small" style="margin-top:3px;">${esc(c.body)}</div></div>`).join("") || `<div class="small muted">প্রথম কমেন্টটি আপনিই করুন!</div>`}
              </div>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title">⏭️ পরবর্তী ভিডিওসমূহ (Up Next)</h3>
            <div class="stack-list">
              ${videos
                .filter((x) => x.id !== v.id)
                .map(
                  (x) => `
                <div class="panel" style="padding:8px;display:flex;gap:10px;cursor:pointer;align-items:center;" onclick="OmniYouTubeDB.watchVideo('${esc(x.id)}')">
                  <img src="${esc(x.thumbnail_url)}" alt="${esc(x.title)}" style="width:96px;height:56px;object-fit:cover;border-radius:8px;flex-shrink:0;" />
                  <div style="min-width:0;">
                    <strong style="font-size:12.5px;display:block;line-height:1.35;">${esc(x.title)}</strong>
                    <div class="small muted" style="font-size:11px;">${esc(x.channel_name)} • 👁️ ${fmtNum(x.views_count)}</div>
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeView === "shorts") {
      const shorts = videos.filter((v) => v.is_short);
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;">
          ${shorts
            .map(
              (v) => `
            <div class="panel" style="padding:0;overflow:hidden;border-color:rgba(239,68,68,0.45);">
              <video src="${esc(v.video_url)}" poster="${esc(v.thumbnail_url)}" controls loop muted playsinline style="width:100%;aspect-ratio:9/14;object-fit:cover;background:#000;"></video>
              <div style="padding:12px;">
                <span class="pill pill-red" style="background:#ef4444;color:#fff;border:none;font-size:10px;">⚡ SHORTS</span>
                <strong style="display:block;margin-top:6px;font-size:13.5px;">${esc(v.title)}</strong>
                <div class="row-actions" style="justify-content:space-between;margin-top:8px;">
                  <span class="small muted">👁️ ${fmtNum(v.views_count)}</span>
                  <button class="btn btn-outline btn-sm" type="button" onclick="OmniYouTubeDB.reactVideo('${esc(v.id)}','LIKE')">👍 ${fmtNum(v.likes_count)}</button>
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (activeView === "studio") {
      box.innerHTML = `
        <div class="panel" style="border-color:#ef4444;">
          <h3 class="panel-title">🎬 YouTube Creator Studio — নতুন ভিডিও / শর্টস পাবলিশ করুন (D1 SQL)</h3>
          <div class="field-grid-2" style="margin-bottom:10px;">
            <label class="field">ভিডিওর শিরোনাম *<input id="ytUpTitle" type="text" placeholder="যেমন: Build Full-Stack AI App in 10 Minutes" /></label>
            <label class="field">চ্যানেল
              <select id="ytUpChannel">${channels.map((c) => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.handle)})</option>`).join("") || `<option value="ch_asif">Asif Tech & AI Labs</option>`}</select>
            </label>
            <label class="field">ক্যাটাগরি
              <select id="ytUpCat"><option>Tech & AI</option><option>Shopify & SaaS</option><option>Cyber Security</option><option>Freelancing</option><option>Gaming</option></select>
            </label>
            <label class="field">সময়কাল (সেকেন্ড)<input id="ytUpDur" type="number" value="95" min="5" /></label>
            <label class="field">ভিডিও URL (MP4 বা YouTube লিংক)<input id="ytUpUrl" type="text" value="./assets/videos/omniwork-promo-showcase.mp4" /></label>
            <label class="field">থাম্বনেইল URL<input id="ytUpThumb" type="text" value="./assets/images/hero-arena-banner.jpg" /></label>
          </div>
          <label class="field" style="margin-bottom:8px;">ট্যাগ (কমা দিয়ে)<input id="ytUpTags" type="text" value="ai,cloudflare,tutorial,2026" /></label>
          <label class="field" style="margin-bottom:8px;">বিবরণ<textarea id="ytUpDesc" rows="3" placeholder="ভিডিওর বিবরণ লিখুন..."></textarea></label>
          <label class="toggle-chip" style="margin-bottom:10px;display:inline-flex;"><input id="ytUpIsShort" type="checkbox" /> ⚡ এটি একটি Vertical Short (9:16)</label>
          <div class="row-actions" style="justify-content:space-between;">
            <span id="ytUpStatus" class="small" style="color:var(--brand);font-weight:700;"></span>
            <button class="btn btn-brand" type="button" onclick="OmniYouTubeDB.publishVideo()">🚀 YouTube D1-এ পাবলিশ করুন</button>
          </div>
        </div>
      `;
      return;
    }

    if (activeView === "playlists") {
      box.innerHTML = `
        <div class="two-col">
          <div class="panel">
            <h3 class="panel-title">📺 ভেরিফায়েড চ্যানেলসমূহ (${channels.length})</h3>
            <div class="stack-list">
              ${channels
                .map(
                  (c) => `
                <div class="panel" style="padding:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <div>
                    <strong>${c.avatar} ${esc(c.name)} ✓</strong>
                    <div class="small muted">${esc(c.handle)} • ${fmtNum(c.subscribers_count)} সাবস্ক্রাইবার</div>
                    <div class="small muted" style="font-size:11.5px;">${esc(c.description)}</div>
                  </div>
                  <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.toggleSubscribe('${esc(c.id)}')">🔔 Sub</button>
                </div>`
                )
                .join("")}
            </div>
          </div>
          <div class="panel">
            <h3 class="panel-title">📑 লাইভ প্লেলিস্টসমূহ (${playlists.length})</h3>
            <div class="row-actions" style="gap:6px;margin-bottom:10px;">
              <input id="ytPlTitle" type="text" placeholder="নতুন প্লেলিস্টের নাম..." style="flex:1;" />
              <input id="ytPlDesc" type="text" placeholder="বিবরণ" style="flex:1;" />
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.createPlaylist()">➕ তৈরি</button>
            </div>
            <div class="stack-list">
              ${playlists
                .map(
                  (pl) => `
                <div class="panel" style="padding:12px;">
                  <strong>📑 ${esc(pl.title)}</strong>
                  <div class="small muted">${esc(pl.description)} • ${(pl.videoIds || []).length}টি ভিডিও • ${esc(pl.owner_handle)}</div>
                  ${pl.videoIds && pl.videoIds[0] ? `<button class="btn btn-outline btn-sm" style="margin-top:8px;" type="button" onclick="OmniYouTubeDB.watchVideo('${esc(pl.videoIds[0])}')">▶ প্লেলিস্ট চালান</button>` : ""}
                </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      `;
      return;
    }

    // YouTube-Scale SQL Database Architecture & ER Schema Explorer
    const tables = [
      { name: "yt_channels", rows: stats.totalChannels, pk: "id (PK), handle (UNIQUE)", cols: "name, avatar, description, subscribers_count, verified, created_at", role: "Creator Channel Shards" },
      { name: "yt_videos", rows: stats.totalVideos, pk: "id (PK), channel_id (FK)", cols: "title, category, video_url, thumbnail_url, duration_sec, is_short, views_count, likes_count, dislikes_count, comments_count, tags", role: "Video Metadata & Atomic Counters" },
      { name: "yt_comments", rows: stats.totalComments, pk: "id (PK), video_id (FK)", cols: "author_name, body, likes_count, created_at", role: "Indexed Comment Stream" },
      { name: "yt_subscriptions", rows: "UNIQUE(sub, ch)", pk: "id (PK)", cols: "subscriber_key, channel_id (FK), created_at", role: "Many-to-Many Subscription Graph" },
      { name: "yt_playlists", rows: stats.totalPlaylists, pk: "id (PK)", cols: "title, description, video_ids_json, owner_handle, created_at", role: "Ordered Queue & Collections" }
    ];
    box.innerHTML = `
      <div class="panel" style="border-color:#ef4444;">
        <div class="row-actions" style="justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;">
          <div>
            <h3 class="panel-title" style="margin:0;">🗄️ YouTube-Scale ৫-টেবিল রিলেশনাল ডাটাবেজ আর্কিটেকচার (Cloudflare D1 SQL)</h3>
            <p class="panel-sub" style="margin:2px 0 0;">YouTube-এর Vitess/MySQL + CDN আর্কিটেকচারের আদলে বানানো লাইভ রিলেশনাল ডাটাবেজ:</p>
          </div>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniYouTubeDB.exportYoutubeSqlSchema()">📥 ফুল SQL স্কিমা (.sql) ডাউনলোড</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;">
          ${tables
            .map(
              (t) => `
            <div class="panel" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong class="mono" style="color:#f87171;">${esc(t.name)}</strong>
                <span class="pill pill-green" style="font-size:10px;">${esc(t.rows)} rows</span>
              </div>
              <div class="small" style="font-weight:700;color:var(--brand);margin-bottom:4px;">${esc(t.role)}</div>
              <div class="small muted"><strong>Keys:</strong> ${esc(t.pk)}</div>
              <div class="small muted" style="margin-top:4px;line-height:1.45;"><strong>Columns:</strong> ${esc(t.cols)}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function init() {
    const mount = $("youtubeDbRoot");
    if (!mount) return;
    mount.innerHTML = `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="stat-label">🎬 মোট ভিডিও / শর্টস</span><strong id="ytStatVideos" class="stat-value">6</strong><span class="small muted">yt_videos (D1 Live)</span></div>
        <div class="stat-card"><span class="stat-label">👁️ মোট ভিউ</span><strong id="ytStatViews" class="stat-value">24K+</strong><span class="small muted">অ্যাটমিক ভিউ কাউন্টার</span></div>
        <div class="stat-card"><span class="stat-label">🔔 মোট সাবস্ক্রাইবার</span><strong id="ytStatSubs" class="stat-value">27K+</strong><span class="small muted">yt_channels + yt_subscriptions</span></div>
        <div class="stat-card"><span class="stat-label">💬 কমেন্ট / প্লেলিস্ট</span><strong id="ytStatComments" class="stat-value">2 / 2</strong><span class="small muted">yt_comments + yt_playlists</span></div>
      </div>

      <div class="row-actions" style="gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="btn btn-brand btn-sm" type="button" data-yt-view="feed" onclick="OmniYouTubeDB.setView('feed')">▶️ ভিডিও ফিড</button>
        <button class="btn btn-outline btn-sm" type="button" data-yt-view="watch" onclick="OmniYouTubeDB.setView('watch')">📺 ওয়াচ প্লেয়ার</button>
        <button class="btn btn-outline btn-sm" type="button" data-yt-view="shorts" onclick="OmniYouTubeDB.setView('shorts')">⚡ শর্টস (Shorts)</button>
        <button class="btn btn-outline btn-sm" type="button" data-yt-view="studio" onclick="OmniYouTubeDB.setView('studio')">🎬 ক্রিয়েটর স্টুডিও (আপলোড)</button>
        <button class="btn btn-outline btn-sm" type="button" data-yt-view="playlists" onclick="OmniYouTubeDB.setView('playlists')">📑 প্লেলিস্ট ও চ্যানেল</button>
        <button class="btn btn-outline btn-sm" type="button" data-yt-view="schema" onclick="OmniYouTubeDB.setView('schema')">🗄️ YouTube SQL স্কিমা (৫ টেবিল)</button>
      </div>

      <div id="youtubeDbBody"></div>
    `;
    loadFeed();
  }

  root.OmniYouTubeDB = {
    init,
    setView,
    loadFeed,
    watchVideo,
    reactVideo,
    postComment,
    toggleSubscribe,
    publishVideo,
    createPlaylist,
    exportYoutubeSqlSchema,
    filterCat(c) { activeCat = c; loadFeed(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
