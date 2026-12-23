/**
 * ============================================================================
 * OMNIWORK ARENA — SOCIAL MEDIA SUPER POWER, VERIFIED CREATOR NETWORK & TIPPING HUB (v40.0)
 * 100% Live Cloudflare D1 SQL (40 Tables • 140 Edge Routes):
 *  1. Live Social Feed & 24h Stories (Publish, Like, Comment, Repost, 1-Click Share)
 *  2. 10-Platform Social Media Linking & Blue/Gold Verified Creator Badge Engine
 *     (Facebook, YouTube, Instagram, TikTok, X, LinkedIn, GitHub, Discord, Telegram, Website)
 *  3. Real Double-Entry Creator Tipping Payments ($1-$500 via bKash / Visa / MasterCard / Wallet)
 *  4. Viral Social Share Card & Hashtag Generator (FB, X, LinkedIn, WhatsApp, Telegram)
 *  5. Top Verified Creators Leaderboard (Direct Message, Hire & Instant Tip)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "feed";
  let activeFilter = "ALL";
  let feedData = null;
  let myLinks = [];
  let verifyResult = null;
  let shareDraft = "🚀 অমনিওয়ার্ক এরিনা-তে আমার ভেরিফায়েড ফ্রিল্যান্সিং প্রোফাইল ও সার্ভিস দেখুন! ১০০% নিরাপদ এসক্রো + বিকাশ/কার্ড পেমেন্ট। https://asifgk.pages.dev #OmniWork #FreelanceBD #VerifiedPro";

  const PLATFORMS = [
    { key: "facebook", icon: "📘", name: "Facebook" },
    { key: "youtube", icon: "▶️", name: "YouTube" },
    { key: "instagram", icon: "📸", name: "Instagram" },
    { key: "tiktok", icon: "🎵", name: "TikTok" },
    { key: "x", icon: "𝕏", name: "X (Twitter)" },
    { key: "linkedin", icon: "💼", name: "LinkedIn" },
    { key: "github", icon: "🐙", name: "GitHub" },
    { key: "discord", icon: "🎮", name: "Discord" },
    { key: "telegram", icon: "✈️", name: "Telegram" },
    { key: "website", icon: "🌐", name: "Website" }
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

  function badgeHtml(badge) {
    if (badge === "GOLD_PRO") return `<span class="pill" style="background:rgba(250,204,21,0.18);color:#fde047;border:1px solid rgba(250,204,21,0.5);font-size:10.5px;">👑 GOLD PRO ✓</span>`;
    if (badge === "BLUE_VERIFIED") return `<span class="pill pill-blue" style="font-size:10.5px;">🔵 VERIFIED ✓</span>`;
    return `<span class="pill" style="font-size:10.5px;opacity:0.8;">🌱 COMMUNITY</span>`;
  }

  async function loadAll(silent = false) {
    try {
      const [f, l] = await Promise.all([
        api(`/api/v1/social/feed?type=${encodeURIComponent(activeFilter)}`),
        api("/api/v1/social/links").catch(() => ({ links: [] }))
      ]);
      feedData = f;
      myLinks = l.links || [];
      render();
      if (!silent) toast("📱 সোশ্যাল মিডিয়া লাইভ ফিড (Cloudflare D1) সিঙ্ক হয়েছে!");
    } catch (e) {
      if (!silent) toast(`⚠️ ${e.message}`);
    }
  }

  function setView(v) {
    activeView = v || "feed";
    render();
    if (!feedData) loadAll(true);
  }

  function setFilter(f) {
    activeFilter = f || "ALL";
    loadAll(true);
  }

  async function publishPost() {
    const content = ($("socPostContent")?.value || "").trim();
    const postType = $("socPostType")?.value || "SHOWCASE";
    const mediaUrl = ($("socPostMedia")?.value || "").trim();
    const audioUrl = ($("socPostAudio")?.value || "").trim();
    const videoUrl = ($("socPostVideo")?.value || "").trim();
    const mediaType = videoUrl ? "VIDEO" : audioUrl ? "AUDIO" : mediaUrl ? "IMAGE" : "TEXT";
    const hashtags = ($("socPostTags")?.value || "#OmniWork #FreelanceBD").trim();
    if (content.length < 2) return toast("⚠️ পোস্টে কমপক্ষে ২ অক্ষর লিখুন।");
    try {
      const r = await api("/api/v1/social/posts", {
        method: "POST",
        body: JSON.stringify({ content, postType, mediaType, mediaUrl, audioUrl, videoUrl, hashtags })
      });
      toast(r.message);
      if ($("socPostContent")) $("socPostContent").value = "";
      if ($("socPostMedia")) $("socPostMedia").value = "";
      if ($("socPostAudio")) $("socPostAudio").value = "";
      if ($("socPostVideo")) $("socPostVideo").value = "";
      if ($("socMediaPreview")) $("socMediaPreview").innerHTML = "";
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function publishStory() {
    const headline = ($("socStoryHeadline")?.value || "").trim();
    const bgTheme = $("socStoryTheme")?.value || "emerald";
    const ctaTab = $("socStoryTab")?.value || "explore";
    try {
      const r = await api("/api/v1/social/stories", {
        method: "POST",
        body: JSON.stringify({ headline, bgTheme, ctaTab })
      });
      toast(r.message);
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function reactPost(postId, kind) {
    try {
      await api("/api/v1/social/react", { method: "POST", body: JSON.stringify({ postId, kind }) });
      if (kind === "share") {
        const shareUrl = `${root.location.origin}/?tab=social-power&post=${encodeURIComponent(postId)}`;
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(shareUrl).catch(() => {});
        toast("📤 পোস্ট লিংক কপি ও শেয়ার কাউন্ট আপডেট হয়েছে!");
      } else {
        toast(kind === "repost" ? "🔁 রিপোস্ট সফল!" : "❤️ লাইক যুক্ত হয়েছে!");
      }
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function addComment(postId) {
    const inp = $(`socCmt_${postId}`);
    const text = (inp?.value || "").trim();
    if (!text) return toast("কমেন্ট লিখুন!");
    try {
      const r = await api("/api/v1/social/comment", { method: "POST", body: JSON.stringify({ postId, text }) });
      toast(r.message);
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function tipCreator(postId, recipientUsername, presetUsd) {
    const amountUsd = Number(presetUsd || $("socTipAmount")?.value || 5);
    const gateway = $("socTipGateway")?.value || "bKash";
    const target = recipientUsername || ($("socTipRecipient")?.value || "asif_dev").trim();
    try {
      const r = await api("/api/v1/social/tip", {
        method: "POST",
        body: JSON.stringify({ postId: postId || "", recipientUsername: target, amountUsd, gateway })
      });
      toast(r.message);
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function connectSocialLink() {
    const platform = $("socLinkPlatform")?.value || "facebook";
    const handle = ($("socLinkHandle")?.value || "").trim();
    const profileUrl = ($("socLinkUrl")?.value || "").trim();
    const followersEst = Number($("socLinkFollowers")?.value || 0);
    try {
      const r = await api("/api/v1/social/links", {
        method: "POST",
        body: JSON.stringify({ platform, handle, profileUrl, followersEst })
      });
      toast(r.message);
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function evaluateVerificationBadge() {
    try {
      verifyResult = await api("/api/v1/social/verify-badge", { method: "POST", body: JSON.stringify({}) });
      toast(verifyResult.message);
      await loadAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function openExternalShare(net) {
    const text = ($("socShareBox")?.value || shareDraft).trim();
    shareDraft = text;
    const url = "https://asifgk.pages.dev";
    const encT = encodeURIComponent(text);
    const encU = encodeURIComponent(url);
    const map = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encU}&quote=${encT}`,
      x: `https://twitter.com/intent/tweet?text=${encT}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encU}`,
      whatsapp: `https://wa.me/?text=${encT}`,
      telegram: `https://t.me/share/url?url=${encU}&text=${encT}`
    };
    if (net === "copy") {
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
      return toast("📋 ভাইরাল পোস্ট টেক্সট কপি হয়েছে!");
    }
    if (map[net]) root.open(map[net], "_blank", "noopener,noreferrer");
  }

  function renderFeedView() {
    const posts = feedData?.posts || [];
    const stories = feedData?.stories || [];
    const themeGrad = {
      emerald: "linear-gradient(135deg,#059669,#0f766e)",
      blue: "linear-gradient(135deg,#2563eb,#4f46e5)",
      violet: "linear-gradient(135deg,#7c3aed,#db2777)",
      crimson: "linear-gradient(135deg,#dc2626,#ea580c)",
      gold: "linear-gradient(135deg,#d97706,#eab308)"
    };
    return `
      <!-- 24h Live Stories Strip -->
      <div class="panel" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <strong>✨ ২৪-ঘণ্টার লাইভ স্টোরিজ (${stories.length})</strong>
          <div class="row-actions" style="gap:6px;">
            <input id="socStoryHeadline" type="text" placeholder="নতুন ২৪h স্টোরি লিখুন..." style="min-width:170px;" />
            <select id="socStoryTheme" style="max-width:110px;">
              <option value="emerald">🟢 Emerald</option>
              <option value="blue">🔵 Royal</option>
              <option value="violet">🟣 Violet</option>
              <option value="crimson">🔴 Crimson</option>
              <option value="gold">🟡 Gold</option>
            </select>
            <select id="socStoryTab" style="max-width:120px;">
              <option value="explore">🏠 মার্কেটপ্লেস</option>
              <option value="shopify-store">🛒 স্টোর</option>
              <option value="engineering-suite">🪪 ভেরিফিকেশন</option>
              <option value="payment-account">💳 পেমেন্ট</option>
            </select>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.publishStory()">➕ স্টোরি</button>
          </div>
        </div>
        <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;">
          ${stories.map((st) => `
            <button type="button" onclick="switchTab('${esc(st.cta_tab || "explore")}')" style="flex:0 0 170px;text-align:left;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,0.22);background:${themeGrad[st.bg_theme] || themeGrad.emerald};color:#fff;cursor:pointer;">
              <div style="font-size:11px;opacity:0.9;font-weight:700;">@${esc(st.author_username)}</div>
              <div style="font-size:13px;font-weight:800;margin:6px 0;line-height:1.3;">${esc(st.headline)}</div>
              <div style="font-size:10.5px;opacity:0.85;">👁️ ${st.views_count || 1} • ট্যাপ করুন →</div>
            </button>
          `).join("")}
        </div>
      </div>

      <!-- Create Verified 4-Media Post Composer (Text | Image | Audio + Mic | Video) -->
      <div class="panel" style="margin-bottom:14px;border-color:var(--brand);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <h3 style="margin:0;">✍️ মাল্টিমিডিয়া পোস্ট পাবলিশ (টেক্সট • ইমেজ • অডিও • ভিডিও)</h3>
          <span class="pill pill-green" style="font-size:11px;">৪-মিডিয়া ভেরিফায়েড ✓</span>
        </div>
        <textarea id="socPostContent" rows="2" placeholder="টেক্সট পোস্ট, গিগ আপডেট, ভয়েস নোট বা ভিডিও ক্যাপশন লিখুন..."></textarea>
        <div class="field-grid-2" style="margin-top:8px;gap:8px;">
          <select id="socPostType">
            <option value="SHOWCASE">✨ প্রজেক্ট শোকেস</option>
            <option value="GIG_PROMO">🛍️ গিগ / সার্ভিস প্রোমো</option>
            <option value="VIDEO_POST">🎬 ভিডিও পোস্ট / রিল</option>
            <option value="AUDIO_POST">🎙️ অডিও / ভয়েস পোস্ট</option>
            <option value="IMAGE_POST">🖼️ ইমেজ পোস্ট</option>
            <option value="TEXT_POST">📝 টেক্সট পোস্ট</option>
          </select>
          <input id="socPostTags" type="text" value="#OmniWork #FreelanceBD #Verified" placeholder="হ্যাশট্যাগ" />
        </div>
        <div class="field-grid-2" style="margin-top:8px;gap:8px;">
          <div style="display:flex;gap:5px;">
            <input id="socPostMedia" type="text" placeholder="🖼️ ইমেজ URL বা ছবি আপলোড" style="flex:1;" oninput="window.OmniMedia?.renderPreview('socMediaPreview','IMAGE',this.value)" />
            <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">🖼️ ছবি<input type="file" accept="image/*" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'IMAGE','socPostMedia','socMediaPreview')" /></label>
          </div>
          <div style="display:flex;gap:5px;">
            <input id="socPostAudio" type="text" placeholder="🎙️ অডিও URL বা মাইক রেকর্ড" style="flex:1;" oninput="window.OmniMedia?.renderPreview('socMediaPreview','AUDIO',this.value)" />
            <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">অডিও<input type="file" accept="audio/*" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'AUDIO','socPostAudio','socMediaPreview')" /></label>
            <button class="btn btn-outline btn-sm" type="button" style="white-space:nowrap;" onclick="window.OmniMedia?.toggleMicRecord(this,'socPostAudio','socMediaPreview')">🎙️ মাইক</button>
          </div>
        </div>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
          <input id="socPostVideo" type="text" placeholder="🎬 ভিডিও URL (YouTube / MP4) বা MP4 ফাইল আপলোড করুন" style="flex:1;min-width:200px;" oninput="window.OmniMedia?.renderPreview('socMediaPreview','VIDEO',this.value)" />
          <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">🎬 ভিডিও আপলোড<input type="file" accept="video/mp4,video/webm" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'VIDEO','socPostVideo','socMediaPreview')" /></label>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.publishPost()">🚀 লাইভ ফিডে পাবলিশ করুন</button>
        </div>
        <div id="socMediaPreview"></div>
      </div>

      <!-- Feed Filters -->
      <div class="row-actions" style="margin-bottom:12px;gap:6px;flex-wrap:wrap;">
        ${[["ALL", "🔥 সব পোস্ট"], ["VIDEO", "🎬 ভিডিও"], ["AUDIO", "🎙️ অডিও"], ["IMAGE", "🖼️ ইমেজ"], ["TEXT", "📝 টেক্সট"], ["GIG_PROMO", "🛍️ গিগ প্রোমো"], ["VERIFIED_ONLY", "🔵 ভেরিফায়েড"]].map(([k, lbl]) => `
          <button class="filter-chip ${activeFilter === k ? "active" : ""}" type="button" onclick="OmniSocialPower.setFilter('${k}')">${lbl}</button>
        `).join("")}
      </div>

      <!-- Posts Stream -->
      <div class="stack-list" style="gap:12px;">
        ${posts.map((p) => `
          <article class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              <div>
                <strong>${esc(p.author_name)}</strong> <span class="muted small">@${esc(p.author_username)}</span> ${badgeHtml(p.author_badge)} ${window.OmniMedia ? window.OmniMedia.mediaBadgesHtml(p) : ""}
              </div>
              <span class="pill pill-outline" style="font-size:11px;">${esc(p.post_type)} • 💸 $${Number(p.tipsUsd || 0).toFixed(2)} টিপস</span>
            </div>
            <p style="margin:0 0 8px;line-height:1.6;">${esc(p.content)}</p>
            ${window.OmniMedia ? window.OmniMedia.renderMediaBlock(p) : (p.media_url ? `<img src="${esc(p.media_url)}" alt="post media" style="width:100%;max-height:260px;object-fit:cover;border-radius:12px;margin-bottom:8px;" loading="lazy" />` : "")}
            <div class="small" style="color:var(--brand);margin-bottom:10px;">${esc(p.hashtags)}</div>
            <div class="row-actions" style="gap:6px;border-top:1px solid var(--border);padding-top:8px;">
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.reactPost('${esc(p.id)}','like')">❤️ লাইক (${p.likes_count || 0})</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.reactPost('${esc(p.id)}','repost')">🔁 রিপোস্ট (${p.reposts_count || 0})</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.reactPost('${esc(p.id)}','share')">📤 শেয়ার (${p.shares_count || 0})</button>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.tipCreator('${esc(p.id)}','${esc(p.author_username)}',5)">💸 $5 টিপ দিন</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub?.openUserProfile('${esc(p.author_username)}')">👤 প্রোফাইল</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('user-profile');setTimeout(()=>{OmniProfileHub?.setView('studio');OmniProfileHub?.startEdit('post','${esc(p.id)}');},220)">✏️ এডিট</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('messages')">💬 মেসেজ</button>
            </div>
            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);">
              ${(p.comments || []).map((c) => `<div class="small" style="margin-bottom:4px;"><strong>${esc(c.author_name)}</strong> ${c.author_badge ? "🔵" : ""}: ${esc(c.text)}</div>`).join("")}
              <div style="display:flex;gap:6px;margin-top:6px;">
                <input id="socCmt_${esc(p.id)}" type="text" placeholder="কমেন্ট লিখুন..." style="flex:1;" onkeydown="if(event.key==='Enter')OmniSocialPower.addComment('${esc(p.id)}')" />
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.addComment('${esc(p.id)}')">পাঠান</button>
              </div>
            </div>
          </article>
        `).join("") || `<div class="panel"><p class="muted">কোনো পোস্ট পাওয়া যায়নি।</p></div>`}
      </div>
    `;
  }

  function renderVerifyAndLinksView() {
    const vr = verifyResult;
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🔵 অ্যাকাউন্ট ভেরিফিকেশন ও ব্লু/গোল্ড ব্যাজ ইঞ্জিন</h3>
          <p class="muted small">৪টি ধাপ সম্পন্ন করলে আপনার প্রোফাইল ও সব সোশ্যাল পোস্টে অফিশিয়াল <strong>🔵 BLUE VERIFIED</strong> বা <strong>👑 GOLD PRO</strong> ব্যাজ যুক্ত হবে!</p>
          <div class="row-actions" style="margin:10px 0;">
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.evaluateVerificationBadge()">🛡️ আমার ভেরিফিকেশন স্কোর ও ব্যাজ চেক করুন</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('engineering-suite');setTimeout(()=>OmniEngineering?.setSection('verification'),60)">🪪 KYC Tier 1/2 সাবমিট →</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('payment-account')">💳 পেমেন্ট ও অ্যাকাউন্ট →</button>
          </div>
          ${vr ? `
            <div class="item-row" style="flex-direction:column;align-items:flex-start;gap:6px;">
              <div><strong>ভেরিফিকেশন স্কোর: ${vr.verificationScore}/100</strong> • ${badgeHtml(vr.badge)}</div>
              <div class="small">1. ইমেইল OTP ভেরিফায়েড: <strong>${vr.checks?.emailVerified ? "✅ হ্যাঁ" : "⏳ বাকি"}</strong></div>
              <div class="small">2. সোশ্যাল মিডিয়া লিংক কানেক্টেড: <strong>${vr.checks?.socialConnected ? `✅ হ্যাঁ (${vr.socialCount}টি)` : "⏳ বাকি"}</strong></div>
              <div class="small">3. KYC আইডেন্টিটি (Tier 1/2): <strong>${vr.checks?.kycVerified ? `✅ Tier ${vr.kycTier}` : "⏳ বাকি"}</strong></div>
              <div class="small">4. পেমেন্ট / ওয়ালেট সক্রিয়: <strong>${vr.checks?.paymentActive ? "✅ হ্যাঁ" : "⏳ বাকি"}</strong></div>
              <div class="small muted">${esc(vr.message)}</div>
            </div>
          ` : `<p class="small muted">উপরের বাটনে ক্লিক করে আপনার ৪-ধাপের লাইভ ভেরিফিকেশন স্ট্যাটাস যাচাই করুন।</p>`}
        </div>

        <div class="panel">
          <h3>🔗 ১০+ সোশ্যাল মিডিয়া অ্যাকাউন্ট বাইন্ডিং</h3>
          <p class="muted small">Facebook, YouTube, Instagram, TikTok, X, LinkedIn, GitHub, Discord, Telegram কানেক্ট করুন।</p>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">প্ল্যাটফর্ম
              <select id="socLinkPlatform">
                ${PLATFORMS.map((pl) => `<option value="${pl.key}">${pl.icon} ${pl.name}</option>`).join("")}
              </select>
            </label>
            <label class="field">ইউজারনেম / হ্যান্ডেল<input id="socLinkHandle" type="text" placeholder="যেমন: @mdaminulislamasif" /></label>
            <label class="field">প্রোফাইল URL (ঐচ্ছিক)<input id="socLinkUrl" type="text" placeholder="https://..." /></label>
            <label class="field">ফলোয়ার সংখ্যা<input id="socLinkFollowers" type="number" value="1200" min="0" /></label>
          </div>
          <button class="btn btn-brand btn-sm" style="margin-top:10px;" type="button" onclick="OmniSocialPower.connectSocialLink()">🔗 কানেক্ট ও ভেরিফাই করুন</button>
          <div style="margin-top:12px;">
            <strong class="small">কানেক্টেড সোশ্যাল লিংক (${myLinks.length}):</strong>
            ${myLinks.map((lk) => `
              <div class="item-row" style="justify-content:space-between;margin-top:5px;">
                <span class="small"><strong>${esc(lk.platform.toUpperCase())}</strong> • ${esc(lk.handle)} (${Number(lk.followers_est || 0).toLocaleString()} ফলোয়ার) ✓</span>
                <a class="btn btn-outline btn-sm" href="${esc(lk.profile_url)}" target="_blank" rel="noopener noreferrer">খুলুন ↗</a>
              </div>
            `).join("") || `<div class="small muted" style="margin-top:4px;">এখনো কোনো সোশ্যাল লিংক যুক্ত হয়নি।</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderTipPaymentView() {
    return `
      <div class="two-col">
        <div class="panel">
          <h3>💸 ক্রিয়েটর টিপ ও ইনস্ট্যান্ট পেমেন্ট (Balanced D1 Ledger)</h3>
          <p class="muted small">যেকোনো ভেরিফায়েড ক্রিয়েটরকে বিকাশ, ভিসা, মাস্টারকার্ড বা ওয়ালেট থেকে সরাসরি টিপ পাঠান—১০০% ডাবল-এন্ট্রি লেজারে রেকর্ড হবে।</p>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">ক্রিয়েটর ইউজারনেম<input id="socTipRecipient" type="text" value="asif_dev" /></label>
            <label class="field">টিপ পরিমাণ ($ USD)<input id="socTipAmount" type="number" value="10" min="1" max="500" /></label>
            <label class="field">পেমেন্ট মাধ্যম
              <select id="socTipGateway">
                <option value="bKash">💗 বিকাশ (bKash)</option>
                <option value="VisaCard">💳 Visa Card</option>
                <option value="MasterCard">💳 MasterCard</option>
                <option value="WALLET">💰 আমার ওয়ালেট ব্যালেন্স</option>
              </select>
            </label>
          </div>
          <div class="row-actions" style="margin-top:10px;">
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.tipCreator('','',0)">💸 ইনস্ট্যান্ট টিপ পাঠান</button>
            <button class="btn btn-primary btn-sm" type="button" onclick="switchTab('payment-account')">💳 ফুল পেমেন্ট ও উত্তোলন →</button>
            <button class="btn btn-bkash btn-sm" type="button" onclick="openBkashModal('সোশ্যাল ক্রিয়েটর বুস্ট ও পেমেন্ট', 499)">💗 বিকাশ চেকআউট</button>
          </div>
        </div>

        <div class="panel">
          <h3>📢 ১-ক্লিক ভাইরাল সোশ্যাল শেয়ার জেনারেটর</h3>
          <p class="muted small">আপনার গিগ, স্টোর বা ভেরিফায়েড প্রোফাইল এক ক্লিকে Facebook, X, LinkedIn, WhatsApp ও Telegram-এ ছড়িয়ে দিন।</p>
          <textarea id="socShareBox" rows="3">${esc(shareDraft)}</textarea>
          <div class="row-actions" style="margin-top:10px;gap:6px;">
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('facebook')">📘 Facebook</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('x')">𝕏 Twitter/X</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('linkedin')">💼 LinkedIn</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('whatsapp')">💬 WhatsApp</button>
            <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('telegram')">✈️ Telegram</button>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.openExternalShare('copy')">📋 কপি</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderCreatorsView() {
    const creators = feedData?.topCreators || [];
    return `
      <div class="panel">
        <h3>🏆 টপ ভেরিফায়েড ক্রিয়েটরস ও ফ্রিল্যান্সার লিডারবোর্ড</h3>
        <div class="stack-list" style="gap:8px;margin-top:10px;">
          ${creators.map((c, idx) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <div>
                <strong>#${idx + 1} ${esc(c.name)}</strong> <span class="muted small">@${esc(c.username)}</span> ${badgeHtml(c.badge)}
                <div class="small muted">পোস্ট: ${c.posts} • ❤️ লাইক: ${c.likes} • 💸 টিপস আয়: $${Number(c.tipsUsd || 0).toFixed(2)}</div>
              </div>
              <div class="row-actions">
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniSocialPower.tipCreator('','${esc(c.username)}',5)">💸 $5 টিপ</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('messages')">💬 মেসেজ</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('finder')">🎯 হায়ার</button>
              </div>
            </div>
          `).join("") || `<p class="muted small">লোড হচ্ছে...</p>`}
        </div>
      </div>
    `;
  }

  function render() {
    const rootEl = $("socialPowerRoot");
    if (!rootEl) return;
    const statsHtml = feedData ? `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="muted small">📱 লাইভ সোশ্যাল পোস্ট</span><strong>${feedData.totalPosts || 0}</strong><span class="small muted">Cloudflare D1 Real</span></div>
        <div class="stat-card"><span class="muted small">✨ সক্রিয় ২৪h স্টোরি</span><strong>${(feedData.stories || []).length}</strong><span class="small muted">অটো ২৪ ঘণ্টা</span></div>
        <div class="stat-card"><span class="muted small">🔗 ভেরিফায়েড সোশ্যাল লিংক</span><strong>${feedData.linkedProfilesCount || 0}</strong><span class="small muted">১০ প্ল্যাটফর্ম সাপোর্ট</span></div>
        <div class="stat-card"><span class="muted small">💸 ক্রিয়েটর টিপস ভলিউম</span><strong>$${Number(feedData.totalTipsUsd || 0).toFixed(2)}</strong><span class="small" style="color:var(--brand);">DEBIT == CREDIT ✓</span></div>
      </div>
    ` : "";

    const navTabs = [
      ["feed", "🔥 লাইভ ফিড ও স্টোরিজ"],
      ["verify", "🔵 ভেরিফিকেশন ও ১০+ সোশ্যাল লিংক"],
      ["payments", "💸 ক্রিয়েটর টিপ, পেমেন্ট ও শেয়ার"],
      ["creators", "🏆 টপ ভেরিফায়েড ক্রিয়েটরস"]
    ];

    let viewHtml = "";
    if (activeView === "verify") viewHtml = renderVerifyAndLinksView();
    else if (activeView === "payments") viewHtml = renderTipPaymentView();
    else if (activeView === "creators") viewHtml = renderCreatorsView();
    else viewHtml = renderFeedView();

    rootEl.innerHTML = `
      ${statsHtml}
      <div class="row-actions" style="margin-bottom:14px;gap:6px;">
        ${navTabs.map(([k, lbl]) => `<button class="btn ${activeView === k ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniSocialPower.setView('${k}')">${lbl}</button>`).join("")}
        <button class="btn btn-outline btn-sm" type="button" onclick="OmniSocialPower.loadAll()">🔄 রিফ্রেশ</button>
      </div>
      ${viewHtml}
    `;
  }

  function init() {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 850));
    idle(() => render());
    document.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-tab='social-power'], [data-nav-tab='social-power']");
      if (btn) { render(); loadAll(true); }
    });
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "social-power") { render(); loadAll(true); }
    });
  }

  root.OmniSocialPower = {
    init,
    loadAll,
    setView,
    setFilter,
    publishPost,
    publishStory,
    reactPost,
    addComment,
    tipCreator,
    connectSocialLink,
    evaluateVerificationBadge,
    openExternalShare
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
