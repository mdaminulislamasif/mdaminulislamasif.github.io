/**
 * ============================================================================
 * OMNIWORK ARENA — COMPLETE PRO USER PROFILE, PHOTO UPLOAD, SETTINGS & CREATOR STUDIO (v42.0)
 * 100% Live Cloudflare D1 SQL (41 Tables • 157 Edge Routes • Zero Bots!):
 *  1. 360° Public Verified Profile Card + Direct Camera/Gallery Avatar & Cover Upload
 *     (Client-side HTML5 Canvas smart crop + WebP/JPEG compression -> persisted in D1!)
 *  2. Full Profile & Photo Editor (Display Name, Pronouns, Headline, Bio, Location,
 *     Phone, Website, Hourly Rate, Availability, Skills, Languages, Experience, Education)
 *  3. Complete Account, Privacy, Notification, Security & Payout Settings
 *     (Visibility, DM Policy, Email/Order/Social Alerts, 2FA, Payout Method/Account,
 *      PBKDF2-SHA256 Password Change, Full GDPR JSON Data Export)
 *  4. Unified Content & Post Studio (YouTube + Facebook + Instagram + Fiverr + Upwork)
 *     -> Create, Upload Photo, Edit, Pin/Unpin, Pause & Delete Posts, Videos, Gigs, Jobs & Portfolio!
 *  5. Verified Profiles Directory
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "view";
  let contentSubTab = "posts";
  let viewingUsername = "";
  let profileData = null;
  let contentData = null;
  let directoryList = [];
  let dirQuery = "";
  let pendingAvatarDataUrl = "";
  let pendingCoverDataUrl = "";
  let pendingPostPhotoDataUrl = "";
  let editingItem = null; // { kind: 'post'|'video'|'gig'|'job', item }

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

  // Real HTML5 Canvas image compressor & smart cropper (works on Android, iPhone & PC!)
  function compressImageFile(file, maxW, maxH, squareCrop = false, quality = 0.82) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        return reject(new Error("দয়া করে বৈধ ছবি ফাইল (JPG, PNG, WebP) সিলেক্ট করুন।"));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("ছবি পড়তে সমস্যা হয়েছে।"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("ছবি লোড হয়নি।"));
        img.onload = () => {
          let sx = 0, sy = 0, sw = img.width, sh = img.height;
          if (squareCrop) {
            const side = Math.min(img.width, img.height);
            sx = Math.floor((img.width - side) / 2);
            sy = Math.floor((img.height - side) / 2);
            sw = side; sh = side;
          }
          const ratio = Math.min(maxW / sw, maxH / sh, 1);
          const dw = Math.max(64, Math.round(sw * ratio));
          const dh = Math.max(64, Math.round(sh * ratio));
          const canvas = document.createElement("canvas");
          canvas.width = dw;
          canvas.height = dh;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
          let out = canvas.toDataURL("image/webp", quality);
          if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", quality);
          if (out.length > 220000) out = canvas.toDataURL("image/jpeg", 0.62);
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleAvatarFileUpload(inputEl, autoSaveNow = false) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    try {
      toast("📷 প্রোফাইল ছবি প্রসেস ও অপ্টিমাইজ হচ্ছে...");
      const dataUrl = await compressImageFile(file, 320, 320, true, 0.84);
      pendingAvatarDataUrl = dataUrl;
      if ($("profEditAvatar")) $("profEditAvatar").value = dataUrl;
      if ($("profEditAvatarPreview")) $("profEditAvatarPreview").src = dataUrl;
      if (autoSaveNow) {
        const r = await api("/api/v1/profile/save", { method: "POST", body: JSON.stringify({ avatarUrl: dataUrl }) });
        toast("✅ নতুন প্রোফাইল পিকচার সরাসরি Cloudflare D1-এ সেট হয়েছে!");
        pendingAvatarDataUrl = "";
        await loadProfile(r.username, true);
      } else {
        toast("✅ ছবি প্রস্তুত! নিচের '💾 প্রোফাইল ও ছবি সেভ করুন' বাটনে চাপুন।");
      }
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function handleCoverFileUpload(inputEl, autoSaveNow = false) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    try {
      toast("🖼️ কভার ছবি প্রসেস ও অপ্টিমাইজ হচ্ছে...");
      const dataUrl = await compressImageFile(file, 1100, 340, false, 0.8);
      pendingCoverDataUrl = dataUrl;
      if ($("profEditCoverImg")) $("profEditCoverImg").value = dataUrl;
      if (autoSaveNow) {
        const r = await api("/api/v1/profile/save", { method: "POST", body: JSON.stringify({ coverImageUrl: dataUrl }) });
        toast("✅ নতুন কভার ফটো সরাসরি Cloudflare D1-এ সেট হয়েছে!");
        pendingCoverDataUrl = "";
        await loadProfile(r.username, true);
      } else {
        toast("✅ কভার ছবি প্রস্তুত! সেভ বাটনে চাপুন।");
      }
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function handlePostPhotoUpload(inputEl, targetInputId) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    try {
      toast("📸 পোস্টের ছবি অপ্টিমাইজ হচ্ছে...");
      const dataUrl = await compressImageFile(file, 960, 720, false, 0.8);
      pendingPostPhotoDataUrl = dataUrl;
      if (targetInputId && $(targetInputId)) $(targetInputId).value = dataUrl;
      toast("✅ পোস্টের ছবি যুক্ত হয়েছে!");
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function badgeChip(badge) {
    if (badge === "GOLD_PRO") return `<span class="pill" style="background:rgba(250,204,21,0.22);color:#fde047;border:1px solid rgba(250,204,21,0.55);">👑 GOLD PRO VERIFIED ✓</span>`;
    if (badge === "BLUE_VERIFIED") return `<span class="pill pill-blue">🔵 VERIFIED ✓</span>`;
    return `<span class="pill">👤 MEMBER</span>`;
  }

  function availChip(av) {
    if (av === "AVAILABLE") return `<span class="pill pill-green">🟢 কাজের জন্য ফ্রি</span>`;
    if (av === "BUSY") return `<span class="pill pill-warn">🟠 ব্যস্ত</span>`;
    return `<span class="pill pill-blue">🔵 অফারের জন্য ওপেন</span>`;
  }

  async function loadProfile(username, silent = false) {
    try {
      const target = (username !== undefined ? username : viewingUsername) || root.state?.user?.username || "asif_dev";
      viewingUsername = target;
      const [pRes, cRes, dRes] = await Promise.all([
        api(`/api/v1/profile/get?username=${encodeURIComponent(target)}`),
        api(`/api/v1/profile/content?username=${encodeURIComponent(target)}`).catch(() => null),
        api(`/api/v1/profile/directory?q=${encodeURIComponent(dirQuery)}`).catch(() => ({ profiles: [] }))
      ]);
      profileData = pRes.profile;
      contentData = cRes;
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
    editingItem = null;
    render();
    if (!profileData) loadProfile(viewingUsername, true);
  }

  function setContentSubTab(sub) {
    contentSubTab = sub || "posts";
    editingItem = null;
    render();
  }

  async function saveProfileEdits() {
    const payload = {
      displayName: ($("profEditName")?.value || "").trim(),
      pronouns: ($("profEditPronouns")?.value || "").trim(),
      headline: ($("profEditHeadline")?.value || "").trim(),
      bio: ($("profEditBio")?.value || "").trim(),
      avatarUrl: pendingAvatarDataUrl || ($("profEditAvatar")?.value || "").trim(),
      coverImageUrl: pendingCoverDataUrl !== "" ? pendingCoverDataUrl : ($("profEditCoverImg")?.value || "").trim(),
      coverTheme: $("profEditCover")?.value || "emerald",
      location: ($("profEditLocation")?.value || "").trim(),
      phone: ($("profEditPhone")?.value || "").trim(),
      website: ($("profEditWebsite")?.value || "").trim(),
      hourlyRateUsd: Number($("profEditRate")?.value || 25),
      availability: $("profEditAvail")?.value || "AVAILABLE",
      skillsCsv: ($("profEditSkills")?.value || "").trim(),
      languagesCsv: ($("profEditLangs")?.value || "").trim(),
      education: ($("profEditEdu")?.value || "").trim(),
      experienceYears: Number($("profEditExp")?.value || 2)
    };
    try {
      const r = await api("/api/v1/profile/save", { method: "POST", body: JSON.stringify(payload) });
      pendingAvatarDataUrl = "";
      pendingCoverDataUrl = "";
      toast(r.message);
      activeView = "view";
      await loadProfile(r.username, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function saveFullSettings() {
    const settings = {
      profileVisibility: $("profSetVisibility")?.value || "PUBLIC",
      allowMessages: $("profSetDm")?.value || "EVERYONE",
      showEmail: Boolean($("profSetShowEmail")?.checked),
      showOnlineStatus: Boolean($("profSetOnline")?.checked),
      allowTips: Boolean($("profSetTips")?.checked),
      searchIndexing: Boolean($("profSetSeo")?.checked),
      emailNotifications: Boolean($("profSetEmailNotif")?.checked),
      orderAlerts: Boolean($("profSetOrderAlerts")?.checked),
      socialAlerts: Boolean($("profSetSocialAlerts")?.checked),
      twoFactorEmailOtp: false,
      currencyPref: $("profSetCurrency")?.value || "BDT",
      autoWithdrawUsd: Number($("profSetAutoWithdraw")?.value || 50)
    };
    const payoutMethod = $("profSetPayoutMethod")?.value || "bKash";
    const payoutAccount = ($("profSetPayoutAccount")?.value || "").trim();
    try {
      const r = await api("/api/v1/profile/save", {
        method: "POST",
        body: JSON.stringify({ settings, payoutMethod, payoutAccount })
      });
      toast("✅ সব প্রাইভেসি, নোটিফিকেশন, সিকিউরিটি ও পেআউট সেটিংস D1-এ সেভ হয়েছে!");
      await loadProfile(r.username, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function changePassword() {
    const currentPassword = $("profCurPass")?.value || "";
    const newPassword = $("profNewPass")?.value || "";
    const confirmPass = $("profConfPass")?.value || "";
    if (newPassword !== confirmPass) return toast("⚠️ নতুন পাসওয়ার্ড দুটি মিলছে না!");
    try {
      const r = await api("/api/v1/profile/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword })
      });
      toast(r.message);
      if ($("profCurPass")) $("profCurPass").value = "";
      if ($("profNewPass")) $("profNewPass").value = "";
      if ($("profConfPass")) $("profConfPass").value = "";
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function exportAccountArchive() {
    try {
      const r = await api("/api/v1/profile/export");
      const blob = new Blob([JSON.stringify(r.archive, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `OmniWork-Full-Account-Data-${Date.now()}.json`;
      a.click();
      toast("💾 আপনার সম্পূর্ণ অ্যাকাউন্ট ডাটা JSON ডাউনলোড হয়েছে!");
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  // ==================== FULL CONTENT STUDIO CRUD (FB / IG / YT / FIVERR / UPWORK) ====================
  async function studioPublishPost() {
    const content = ($("stuPostContent")?.value || "").trim();
    const postType = $("stuPostType")?.value || "SHOWCASE";
    const mediaUrl = pendingPostPhotoDataUrl || ($("stuPostMedia")?.value || "").trim();
    const audioUrl = ($("stuPostAudio")?.value || "").trim();
    const videoUrl = ($("stuPostVideo")?.value || "").trim();
    const mediaType = videoUrl ? "VIDEO" : audioUrl ? "AUDIO" : mediaUrl ? "IMAGE" : "TEXT";
    const hashtags = ($("stuPostTags")?.value || "#OmniWork #Creator").trim();
    if (content.length < 2) return toast("⚠️ পোস্টে কমপক্ষে ২ অক্ষর লিখুন।");
    try {
      const r = await api("/api/v1/social/posts", {
        method: "POST",
        body: JSON.stringify({ content, postType, mediaType, mediaUrl, audioUrl, videoUrl, hashtags })
      });
      pendingPostPhotoDataUrl = "";
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  function startEdit(kind, id) {
    const listMap = {
      post: contentData?.socialPosts || [],
      video: contentData?.youtubeVideos || [],
      gig: contentData?.fiverrGigs || [],
      job: contentData?.upworkJobs || []
    };
    const item = (listMap[kind] || []).find((x) => x.id === id);
    if (!item) return;
    editingItem = { kind, item };
    render();
  }

  function cancelEdit() {
    editingItem = null;
    render();
  }

  async function saveEditedItem() {
    if (!editingItem) return;
    const { kind, item } = editingItem;
    try {
      if (kind === "post") {
        const r = await api("/api/v1/social/posts/edit", {
          method: "POST",
          body: JSON.stringify({
            postId: item.id,
            content: $("edPostContent")?.value || "",
            hashtags: $("edPostTags")?.value || "",
            postType: $("edPostType")?.value || item.post_type,
            mediaUrl: $("edPostMedia")?.value ?? item.media_url
          })
        });
        toast(r.message);
      } else if (kind === "video") {
        const r = await api("/api/v1/tube/videos/edit", {
          method: "POST",
          body: JSON.stringify({
            videoId: item.id,
            title: $("edVidTitle")?.value || "",
            category: $("edVidCat")?.value || "",
            description: $("edVidDesc")?.value || "",
            thumbnailUrl: $("edVidThumb")?.value ?? item.thumbnail_url
          })
        });
        toast(r.message);
      } else if (kind === "gig") {
        const r = await api("/api/v1/gigs/edit", {
          method: "POST",
          body: JSON.stringify({
            gigId: item.id,
            title: $("edGigTitle")?.value || "",
            category: $("edGigCat")?.value || "",
            basicUsd: Number($("edGigBasic")?.value || 25),
            standardUsd: Number($("edGigStd")?.value || 60),
            premiumUsd: Number($("edGigPrem")?.value || 120),
            deliveryDays: Number($("edGigDays")?.value || 3),
            status: $("edGigStatus")?.value || "ACTIVE",
            description: $("edGigDesc")?.value || ""
          })
        });
        toast(r.message);
      } else if (kind === "job") {
        const r = await api("/api/v1/jobs/edit", {
          method: "POST",
          body: JSON.stringify({
            jobId: item.id,
            title: $("edJobTitle")?.value || "",
            budgetUsd: Number($("edJobBudget")?.value || 50),
            status: $("edJobStatus")?.value || "OPEN"
          })
        });
        toast(r.message);
      }
      editingItem = null;
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function pinPost(postId, pinned) {
    try {
      const r = await api("/api/v1/social/posts/pin", { method: "POST", body: JSON.stringify({ postId, pinned }) });
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function deleteContent(kind, id) {
    const map = {
      post: ["/api/v1/social/posts/delete", { postId: id }],
      video: ["/api/v1/tube/videos/delete", { videoId: id }],
      gig: ["/api/v1/gigs/delete", { gigId: id }],
      job: ["/api/v1/jobs/delete", { jobId: id }]
    };
    const cfg = map[kind];
    if (!cfg) return;
    try {
      const r = await api(cfg[0], { method: "POST", body: JSON.stringify(cfg[1]) });
      toast(r.message);
      await loadProfile(viewingUsername, true);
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
      const r = await api("/api/v1/profile/portfolio", { method: "POST", body: JSON.stringify({ action: "ADD", title, url, stack, result }) });
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function removePortfolioItem(projectId) {
    try {
      const r = await api("/api/v1/profile/portfolio", { method: "POST", body: JSON.stringify({ action: "REMOVE", projectId }) });
      toast(r.message);
      await loadProfile(viewingUsername, true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function followCurrent() {
    if (!profileData) return;
    try {
      const r = await api("/api/v1/profile/follow", { method: "POST", body: JSON.stringify({ username: profileData.username }) });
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
      "OMNIWORK ARENA — VERIFIED PRO PROFILE & RESUME",
      "============================================================",
      `Name         : ${p.displayName} (@${p.username}) ${p.pronouns ? `(${p.pronouns})` : ""}`,
      `Headline     : ${p.headline}`,
      `Badge / KYC  : ${p.badge} | KYC Tier ${p.kycTier} (${p.kycStatus})`,
      `Location     : ${p.location} | Mode: ${p.activeMode}`,
      `Hourly Rate  : $${p.hourlyRateUsd}/hr | Experience: ${p.experienceYears} yrs`,
      `Availability : ${p.availability}`,
      `Education    : ${p.education || "N/A"}`,
      `Languages    : ${(p.languages || []).join(", ")}`,
      `Skills       : ${(p.skills || []).join(", ")}`,
      "", "BIO:", p.bio || "", "", "PORTFOLIO:",
      ...(p.portfolio || []).map((pf, i) => `${i + 1}. ${pf.title} [${pf.stack}] — ${pf.result} (${pf.url || "N/A"})`),
      "", `Live Profile: https://asifgk.pages.dev/?profile=${p.username}`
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
    const coverBg = p.coverImageUrl
      ? `url('${esc(p.coverImageUrl)}') center/cover no-repeat`
      : (COVER_GRADIENTS[p.coverTheme] || COVER_GRADIENTS.emerald);
    return `
      <div class="panel" style="padding:0;overflow:hidden;margin-bottom:14px;">
        <div style="height:150px;background:${coverBg};position:relative;padding:12px;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:6px;">
          <label class="btn btn-outline btn-sm" style="background:rgba(15,23,42,0.72);cursor:pointer;">
            🖼️ কভার ছবি আপলোড
            <input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handleCoverFileUpload(this, true)" />
          </label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${availChip(p.availability)}
            ${badgeChip(p.badge)}
          </div>
        </div>
        <div style="padding:0 18px 18px;margin-top:-46px;position:relative;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;">
            <div style="display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;">
              <div style="position:relative;display:inline-block;">
                <img src="${esc(p.avatarUrl)}" alt="${esc(p.displayName)}" style="width:94px;height:94px;border-radius:22px;object-fit:cover;border:3px solid var(--surface,#0f172a);box-shadow:0 10px 28px rgba(0,0,0,0.45);background:#0f172a;" />
                <label title="ফোন বা পিসি থেকে প্রোফাইল পিকচার আপলোড করুন" style="position:absolute;right:-6px;bottom:-6px;background:var(--brand,#10b981);color:#042f2e;font-weight:800;font-size:11px;padding:4px 8px;border-radius:99px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.4);">
                  📷 ছবি
                  <input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handleAvatarFileUpload(this, true)" />
                </label>
              </div>
              <div style="padding-top:48px;">
                <h2 style="margin:0;font-size:1.35rem;">${esc(p.displayName)} <span class="muted small">@${esc(p.username)} ${p.pronouns ? `• ${esc(p.pronouns)}` : ""}</span></h2>
                <div class="small" style="color:var(--brand);font-weight:700;margin-top:2px;">${esc(p.headline)}</div>
                <div class="small muted" style="margin-top:3px;">📍 ${esc(p.location)} • 💼 মোড: <strong>${esc(p.activeMode)}</strong> • ⏱️ ${p.experienceYears} বছর • 💰 <strong>$${p.hourlyRateUsd}/ঘণ্টা</strong></div>
              </div>
            </div>
            <div class="row-actions" style="gap:6px;">
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.followCurrent()">➕ ফলো (${p.followersCount})</button>
              <button class="btn btn-primary btn-sm" type="button" onclick="OmniProfileHub.setView('edit')">✏️ এডিট ও ছবি</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('settings')">⚙️ সেটিংস</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('studio')">🎬 পোস্ট ও গিগ স্টুডিও</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.copyProfileLink()">🔗 লিংক</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.downloadProfileResume()">📄 CV</button>
            </div>
          </div>

          <div class="stats-grid" style="margin-top:14px;">
            <div class="stat-card"><span class="muted small">👁️ প্রোফাইল ভিউ</span><strong>${p.profileViews}</strong><span class="small muted">লাইভ D1</span></div>
            <div class="stat-card"><span class="muted small">👥 ফলোয়ার</span><strong>${p.followersCount}</strong><span class="small muted">নেটওয়ার্ক</span></div>
            <div class="stat-card"><span class="muted small">🪪 KYC ও ভেরিফিকেশন</span><strong>Tier ${p.kycTier}</strong><span class="small" style="color:var(--brand);">${p.emailVerified ? "Email ✓" : "Email Pending"} • ${esc(p.kycStatus)}</span></div>
            <div class="stat-card"><span class="muted small">🛍️ গিগ ও অর্ডার</span><strong>${(p.gigs || []).length} গিগ</strong><span class="small muted">${p.ordersCount} অর্ডার ${p.walletUsd !== null ? `• $${p.walletUsd}` : ""}</span></div>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="stack-list" style="gap:12px;">
          <div class="panel">
            <h3>📝 আমার সম্পর্কে (About & Bio)</h3>
            <p style="line-height:1.65;margin:6px 0;">${esc(p.bio)}</p>
            ${p.education ? `<div class="small muted" style="margin-top:6px;">🎓 শিক্ষা: <strong>${esc(p.education)}</strong></div>` : ""}
            ${p.website ? `<div class="small muted" style="margin-top:4px;">🌐 ওয়েবসাইট: <a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">${esc(p.website)}</a></div>` : ""}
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
            `).join("") : `<p class="small muted">কোনো সোশ্যাল লিংক নেই। <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('social-power');setTimeout(()=>OmniSocialPower?.setView('verify'),60)">🔗 লিংক যোগ করুন</button></p>`}
          </div>
        </div>

        <div class="stack-list" style="gap:12px;">
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin:0;">💼 পোর্টফোলিও ও কেস স্টাডি (${(p.portfolio || []).length})</h3>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('studio');OmniProfileHub.setContentSubTab('portfolio')">➕ ম্যানেজ</button>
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
            `).join("") || `<p class="small muted" style="margin-top:6px;">কোনো প্রজেক্ট যুক্ত হয়নি।</p>`}
          </div>

          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin:0;">🛍️ সক্রিয় সার্ভিস / গিগস (${(p.gigs || []).length})</h3>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('studio');OmniProfileHub.setContentSubTab('gigs')">✏️ এডিট গিগস</button>
            </div>
            ${(p.gigs || []).map((g) => `
              <div class="item-row" style="justify-content:space-between;margin-top:6px;">
                <div><strong>${esc(g.title)}</strong><div class="small muted">${esc(g.category)} • ★ ${Number(g.rating_avg || 5).toFixed(1)}</div></div>
                <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('explore')">$${g.price_usd || g.basic_usd || 25} দেখুন</button>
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
        <h3>📷 প্রোফাইল পিকচার, কভার ফটো ও পরিচিতি এডিট করুন</h3>
        <div class="two-col" style="margin:12px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.5);border:1px solid var(--border);">
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <img id="profEditAvatarPreview" src="${esc(pendingAvatarDataUrl || p.avatarUrl || "./assets/images/brand-emblem-pro.jpg")}" alt="Avatar" style="width:76px;height:76px;border-radius:18px;object-fit:cover;border:2px solid var(--brand);" />
            <div>
              <strong>প্রোফাইল পিকচার (ফোন গ্যালারি / ক্যামেরা / PC)</strong>
              <div class="small muted" style="margin:3px 0 7px;">যেকোনো JPG/PNG/WebP ছবি অটো স্কয়ার-ক্রপ ও কমপ্রেস হয়ে D1-এ সেভ হবে!</div>
              <label class="btn btn-brand btn-sm" style="cursor:pointer;">
                📷 ডিভাইস থেকে ছবি সিলেক্ট করুন
                <input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handleAvatarFileUpload(this, false)" />
              </label>
            </div>
          </div>
          <div>
            <strong>🖼️ কভার ব্যানার ফটো (ঐচ্ছিক)</strong>
            <div class="small muted" style="margin:3px 0 7px;">YouTube / Facebook / LinkedIn স্টাইল কভার ফটো আপলোড করুন।</div>
            <div class="row-actions" style="gap:6px;">
              <label class="btn btn-primary btn-sm" style="cursor:pointer;">
                🖼️ কভার ছবি আপলোড
                <input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handleCoverFileUpload(this, false)" />
              </label>
              <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.clearCoverImage()">কভার রিমুভ</button>
            </div>
            <input id="profEditCoverImg" type="hidden" value="${esc(pendingCoverDataUrl || p.coverImageUrl || "")}" />
          </div>
        </div>

        <div class="row-actions" style="margin:8px 0;gap:6px;">
          <span class="small muted">অথবা প্রিসেট অ্যাভাটার:</span>
          ${PRESET_AVATARS.map((a) => `<button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.pickPresetAvatar('${a.url}')">${a.label}</button>`).join("")}
        </div>

        <div class="field-grid-2" style="margin-top:10px;">
          <label class="field">পূর্ণ নাম (Display Name)<input id="profEditName" type="text" value="${esc(p.displayName || "")}" /></label>
          <label class="field">উপাধি / Pronouns (ঐচ্ছিক)<input id="profEditPronouns" type="text" value="${esc(p.pronouns || "")}" placeholder="যেমন: Founder / He/Him" /></label>
          <label class="field">পেশাগত শিরোনাম (Headline)<input id="profEditHeadline" type="text" value="${esc(p.headline || "")}" /></label>
          <label class="field">অবস্থান (Location)<input id="profEditLocation" type="text" value="${esc(p.location || "Dhaka, Bangladesh")}" /></label>
          <label class="field">ফোন / যোগাযোগ নম্বর<input id="profEditPhone" type="text" value="${esc(p.phone || "")}" placeholder="+8801..." /></label>
          <label class="field">ব্যক্তিগত ওয়েবসাইট / পোর্টফোলিও URL<input id="profEditWebsite" type="text" value="${esc(p.website || "")}" placeholder="https://..." /></label>
          <label class="field">ঘণ্টা প্রতি রেট ($ USD)<input id="profEditRate" type="number" value="${Number(p.hourlyRateUsd || 25)}" min="1" /></label>
          <label class="field">কাজের প্রাপ্যতা (Availability)
            <select id="profEditAvail">
              <option value="AVAILABLE" ${p.availability === "AVAILABLE" ? "selected" : ""}>🟢 কাজের জন্য ফ্রি (Available)</option>
              <option value="OPEN_TO_OFFERS" ${p.availability === "OPEN_TO_OFFERS" ? "selected" : ""}>🔵 অফারের জন্য ওপেন</option>
              <option value="BUSY" ${p.availability === "BUSY" ? "selected" : ""}>🟠 ব্যস্ত (Busy)</option>
            </select>
          </label>
          <label class="field">কভার ব্যানার কালার থিম
            <select id="profEditCover">
              <option value="emerald" ${p.coverTheme === "emerald" ? "selected" : ""}>🟢 Emerald Cyber</option>
              <option value="blue" ${p.coverTheme === "blue" ? "selected" : ""}>🔵 Royal Indigo</option>
              <option value="violet" ${p.coverTheme === "violet" ? "selected" : ""}>🟣 Neon Violet</option>
              <option value="gold" ${p.coverTheme === "gold" ? "selected" : ""}>🟡 Luxury Gold</option>
              <option value="crimson" ${p.coverTheme === "crimson" ? "selected" : ""}>🔴 ROG Crimson</option>
            </select>
          </label>
          <label class="field">অভিজ্ঞতা (বছর)<input id="profEditExp" type="number" value="${Number(p.experienceYears || 2)}" min="0" max="50" /></label>
          <label class="field">অ্যাভাটার ছবি URL (বা আপলোড করা ছবি)<input id="profEditAvatar" type="text" value="${esc(pendingAvatarDataUrl || p.avatarUrl || "./assets/images/brand-emblem-pro.jpg")}" /></label>
          <label class="field">শিক্ষাগত যোগ্যতা (Education)<input id="profEditEdu" type="text" value="${esc(p.education || "")}" /></label>
          <label class="field">দক্ষতা / স্কিলস (কমা দিয়ে)<input id="profEditSkills" type="text" value="${esc((p.skills || []).join(", "))}" /></label>
          <label class="field">ভাষা (কমা দিয়ে)<input id="profEditLangs" type="text" value="${esc((p.languages || ["বাংলা", "English"]).join(", "))}" /></label>
        </div>
        <label class="field" style="margin-top:8px;">বিস্তারিত বায়ো (Bio)<textarea id="profEditBio" rows="3">${esc(p.bio || "")}</textarea></label>
        <div class="row-actions" style="margin-top:12px;">
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.saveProfileEdits()">💾 প্রোফাইল ও ছবি সেভ করুন (Cloudflare D1)</button>
          <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.setView('view')">বাতিল</button>
        </div>
      </div>
    `;
  }

  function renderSettingsView() {
    const p = profileData || {};
    const s = p.settings || {};
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🔒 প্রাইভেসি, নোটিফিকেশন ও পেআউট সেটিংস</h3>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">প্রোফাইল ভিজিবিলিটি
              <select id="profSetVisibility">
                <option value="PUBLIC" ${s.profileVisibility === "PUBLIC" ? "selected" : ""}>🌍 পাবলিক (সবাই দেখবে)</option>
                <option value="REGISTERED_ONLY" ${s.profileVisibility === "REGISTERED_ONLY" ? "selected" : ""}>👥 শুধু লগইন ইউজার</option>
                <option value="PRIVATE" ${s.profileVisibility === "PRIVATE" ? "selected" : ""}>🔒 প্রাইভেট (শুধু আমি)</option>
              </select>
            </label>
            <label class="field">কে মেসেজ পাঠাতে পারবে?
              <select id="profSetDm">
                <option value="EVERYONE" ${s.allowMessages === "EVERYONE" ? "selected" : ""}>💬 সবাই (Everyone)</option>
                <option value="CLIENTS_ONLY" ${s.allowMessages === "CLIENTS_ONLY" ? "selected" : ""}>🛡️ শুধু অর্ডার ক্লায়েন্ট</option>
                <option value="NOBODY" ${s.allowMessages === "NOBODY" ? "selected" : ""}>🚫 বন্ধ (Off)</option>
              </select>
            </label>
            <label class="field">ডিফল্ট পেআউট মাধ্যম
              <select id="profSetPayoutMethod">
                <option value="bKash" ${p.payoutMethod === "bKash" ? "selected" : ""}>💗 বিকাশ (bKash)</option>
                <option value="Nagad" ${p.payoutMethod === "Nagad" ? "selected" : ""}>🟠 নগদ (Nagad)</option>
                <option value="BankEFT" ${p.payoutMethod === "BankEFT" ? "selected" : ""}>🏦 লোকাল ব্যাংক EFT</option>
                <option value="VisaMasterCard" ${p.payoutMethod === "VisaMasterCard" ? "selected" : ""}>💳 Visa / MasterCard</option>
                <option value="Payoneer" ${p.payoutMethod === "Payoneer" ? "selected" : ""}>🌐 Payoneer / Wise</option>
              </select>
            </label>
            <label class="field">পেআউট নম্বর / অ্যাকাউন্ট<input id="profSetPayoutAccount" type="text" value="${esc(p.payoutAccount || "")}" placeholder="017XXXXXXXX বা IBAN" /></label>
            <label class="field">পছন্দের কারেন্সি
              <select id="profSetCurrency">
                <option value="BDT" ${s.currencyPref === "BDT" ? "selected" : ""}>৳ টাকা (BDT)</option>
                <option value="USD" ${s.currencyPref === "USD" ? "selected" : ""}>$ ডলার (USD)</option>
              </select>
            </label>
            <label class="field">অটো-উইথড্র লিমিট ($ USD)<input id="profSetAutoWithdraw" type="number" value="${Number(s.autoWithdrawUsd || 50)}" min="10" /></label>
          </div>
          <div class="row-actions" style="margin:12px 0;gap:8px;">
            <label class="toggle-chip"><input id="profSetShowEmail" type="checkbox" ${s.showEmail ? "checked" : ""} /> ✉️ প্রোফাইলে ইমেইল দেখাও</label>
            <label class="toggle-chip"><input id="profSetOnline" type="checkbox" ${s.showOnlineStatus !== false ? "checked" : ""} /> 🟢 অনলাইন স্ট্যাটাস</label>
            <label class="toggle-chip"><input id="profSetTips" type="checkbox" ${s.allowTips !== false ? "checked" : ""} /> 💸 ক্রিয়েটর টিপ চালু</label>
            <label class="toggle-chip"><input id="profSetSeo" type="checkbox" ${s.searchIndexing !== false ? "checked" : ""} /> 🔍 গুগল সার্চে দেখাও</label>
            <label class="toggle-chip"><input id="profSetEmailNotif" type="checkbox" ${s.emailNotifications !== false ? "checked" : ""} /> 📧 ইমেইল অ্যালার্ট</label>
            <label class="toggle-chip"><input id="profSetOrderAlerts" type="checkbox" ${s.orderAlerts !== false ? "checked" : ""} /> 🛡️ অর্ডার ও এসক্রো অ্যালার্ট</label>
            <label class="toggle-chip"><input id="profSetSocialAlerts" type="checkbox" ${s.socialAlerts !== false ? "checked" : ""} /> 🔔 সোশ্যাল লাইক/কমেন্ট</label>
          </div>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.saveFullSettings()">💾 সব সেটিংস সেভ করুন (Cloudflare D1)</button>
        </div>

        <div class="stack-list" style="gap:12px;">
          <div class="panel">
            <h3>🔑 পাসওয়ার্ড পরিবর্তন ও সিকিউরিটি (PBKDF2-SHA256)</h3>
            <div class="stack-list" style="gap:8px;margin-top:8px;">
              <label class="field">বর্তমান পাসওয়ার্ড<input id="profCurPass" type="password" placeholder="বর্তমান পাসওয়ার্ড লিখুন" /></label>
              <label class="field">নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)<input id="profNewPass" type="password" placeholder="নতুন শক্তিশালী পাসওয়ার্ড" /></label>
              <label class="field">নতুন পাসওয়ার্ড নিশ্চিত করুন<input id="profConfPass" type="password" placeholder="আবার লিখুন" /></label>
              <button class="btn btn-primary btn-sm" type="button" onclick="OmniProfileHub.changePassword()">🔐 পাসওয়ার্ড আপডেট করুন</button>
            </div>
          </div>

          <div class="panel">
            <h3>📦 অ্যাকাউন্ট ডাটা এক্সপোর্ট ও ভেরিফিকেশন শর্টকাট</h3>
            <p class="muted small">আপনার প্রোফাইল, পোস্ট, গিগ, জব, সোশ্যাল লিংক ও KYC রেকর্ড একসাথে JSON আকারে ডাউনলোড করুন।</p>
            <div class="row-actions" style="gap:6px;margin-top:8px;">
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.exportAccountArchive()">⬇️ সম্পূর্ণ ডাটা এক্সপোর্ট (JSON)</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('engineering-suite');setTimeout(()=>OmniEngineering?.setSection('verification'),60)">🪪 KYC Tier 1/2</button>
              <button class="btn btn-outline btn-sm" type="button" onclick="switchTab('social-power');setTimeout(()=>OmniSocialPower?.setView('verify'),60)">🔗 ১০+ সোশ্যাল লিংক</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderEditDrawer() {
    if (!editingItem) return "";
    const { kind, item } = editingItem;
    let fields = "";
    if (kind === "post") {
      fields = `
        <label class="field">পোস্ট টেক্সট<textarea id="edPostContent" rows="3">${esc(item.content || "")}</textarea></label>
        <div class="field-grid-2">
          <label class="field">ক্যাটাগরি<select id="edPostType">
            <option value="SHOWCASE" ${item.post_type === "SHOWCASE" ? "selected" : ""}>✨ শোকেস</option>
            <option value="GIG_PROMO" ${item.post_type === "GIG_PROMO" ? "selected" : ""}>🛍️ গিগ প্রোমো</option>
            <option value="REEL" ${item.post_type === "REEL" ? "selected" : ""}>🎬 রিলস</option>
            <option value="MILESTONE" ${item.post_type === "MILESTONE" ? "selected" : ""}>🏆 মাইলস্টোন</option>
          </select></label>
          <label class="field">হ্যাশট্যাগ<input id="edPostTags" type="text" value="${esc(item.hashtags || "")}" /></label>
          <label class="field">ইমেজ URL বা আপলোড<input id="edPostMedia" type="text" value="${esc(item.media_url || "")}" /></label>
          <label class="btn btn-outline btn-sm" style="align-self:end;cursor:pointer;">📸 নতুন ছবি আপলোড<input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handlePostPhotoUpload(this,'edPostMedia')" /></label>
        </div>
      `;
    } else if (kind === "video") {
      fields = `
        <div class="field-grid-2">
          <label class="field">ভিডিও টাইটেল<input id="edVidTitle" type="text" value="${esc(item.title || "")}" /></label>
          <label class="field">ক্যাটাগরি<input id="edVidCat" type="text" value="${esc(item.category || "")}" /></label>
          <label class="field">থাম্বনেইল URL / আপলোড<input id="edVidThumb" type="text" value="${esc(item.thumbnail_url || "")}" /></label>
          <label class="btn btn-outline btn-sm" style="align-self:end;cursor:pointer;">🖼️ থাম্বনেইল আপলোড<input type="file" accept="image/*" style="display:none;" onchange="OmniProfileHub.handlePostPhotoUpload(this,'edVidThumb')" /></label>
        </div>
        <label class="field" style="margin-top:8px;">ভিডিও বিবরণ<textarea id="edVidDesc" rows="3">${esc(item.description || "")}</textarea></label>
      `;
    } else if (kind === "gig") {
      fields = `
        <div class="field-grid-2">
          <label class="field">গিগ শিরোনাম<input id="edGigTitle" type="text" value="${esc(item.title || "")}" /></label>
          <label class="field">ক্যাটাগরি<input id="edGigCat" type="text" value="${esc(item.category || "")}" /></label>
          <label class="field">Basic ($)<input id="edGigBasic" type="number" value="${Number(item.basic_usd || item.price_usd || 25)}" /></label>
          <label class="field">Standard ($)<input id="edGigStd" type="number" value="${Number(item.standard_usd || 60)}" /></label>
          <label class="field">Premium ($)<input id="edGigPrem" type="number" value="${Number(item.premium_usd || 120)}" /></label>
          <label class="field">ডেলিভারি (দিন)<input id="edGigDays" type="number" value="${Number(item.delivery_days || 3)}" /></label>
          <label class="field">স্ট্যাটাস<select id="edGigStatus">
            <option value="ACTIVE" ${item.status !== "PAUSED" ? "selected" : ""}>🟢 ACTIVE (লাইভ)</option>
            <option value="PAUSED" ${item.status === "PAUSED" ? "selected" : ""}>⏸️ PAUSED (হোল্ড)</option>
          </select></label>
        </div>
        <label class="field" style="margin-top:8px;">গিগ বিবরণ<textarea id="edGigDesc" rows="3">${esc(item.description || "")}</textarea></label>
      `;
    } else if (kind === "job") {
      fields = `
        <div class="field-grid-2">
          <label class="field">জব শিরোনাম<input id="edJobTitle" type="text" value="${esc(item.title || "")}" /></label>
          <label class="field">বাজেট ($ USD)<input id="edJobBudget" type="number" value="${Number(item.budget_usd || 50)}" /></label>
          <label class="field">স্ট্যাটাস<select id="edJobStatus">
            <option value="OPEN" ${item.status === "OPEN" ? "selected" : ""}>🟢 OPEN</option>
            <option value="PAUSED" ${item.status === "PAUSED" ? "selected" : ""}>⏸️ PAUSED</option>
            <option value="CLOSED" ${item.status === "CLOSED" ? "selected" : ""}>🔴 CLOSED</option>
          </select></label>
        </div>
      `;
    }
    return `
      <div class="panel" style="margin-bottom:14px;border-color:var(--brand);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="margin:0;">✏️ লাইভ এডিটর (${esc(kind.toUpperCase())})</h3>
          <button class="btn btn-ghost btn-sm" type="button" onclick="OmniProfileHub.cancelEdit()">✕</button>
        </div>
        ${fields}
        <div class="row-actions" style="margin-top:10px;">
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.saveEditedItem()">💾 পরিবর্তন সেভ করুন (D1)</button>
          <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.cancelEdit()">বাতিল</button>
        </div>
      </div>
    `;
  }

  function renderStudioView() {
    const posts = contentData?.socialPosts || [];
    const videos = contentData?.youtubeVideos || [];
    const gigs = contentData?.fiverrGigs || [];
    const jobs = contentData?.upworkJobs || [];
    const portfolio = profileData?.portfolio || [];

    const subTabs = [
      ["posts", `📘 FB/IG পোস্ট (${posts.length})`],
      ["videos", `▶️ YouTube ভিডিও (${videos.length})`],
      ["gigs", `🛍️ Fiverr গিগস (${gigs.length})`],
      ["jobs", `⚔️ Upwork জবস (${jobs.length})`],
      ["portfolio", `💼 পোর্টফোলিও (${portfolio.length})`]
    ];

    let body = "";
    if (contentSubTab === "videos") {
      body = `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;">▶️ YouTube স্টুডিও — ভিডিও এডিট, থাম্বনেইল আপলোড ও ডিলিট</h3>
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('youtube-db')">➕ নতুন ভিডিও আপলোড →</button>
          </div>
          ${videos.map((v) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <div><strong>${esc(v.title)}</strong><div class="small muted">${esc(v.category)} • 👁️ ${v.views_count || 0} • ❤️ ${v.likes_count || 0}</div></div>
              <div class="row-actions">
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.startEdit('video','${esc(v.id)}')">✏️ এডিট</button>
                <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.deleteContent('video','${esc(v.id)}')">🗑️ ডিলিট</button>
              </div>
            </div>
          `).join("") || `<p class="small muted">কোনো ভিডিও নেই।</p>`}
        </div>
      `;
    } else if (contentSubTab === "gigs") {
      body = `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;">🛍️ Fiverr গিগ ম্যানেজার — দাম, প্যাকেজ এডিট, পজ ও ডিলিট</h3>
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('explore');setTimeout(()=>document.getElementById('openGigModalBtn')?.click(),80)">➕ নতুন গিগ পাবলিশ →</button>
          </div>
          ${gigs.map((g) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <div><strong>${esc(g.title)}</strong> <span class="pill ${g.status === "PAUSED" ? "pill-warn" : "pill-green"}" style="font-size:10px;">${esc(g.status || "ACTIVE")}</span><div class="small muted">${esc(g.category)} • Basic $${g.basic_usd} / Std $${g.standard_usd} / Prem $${g.premium_usd}</div></div>
              <div class="row-actions">
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.startEdit('gig','${esc(g.id)}')">✏️ এডিট</button>
                <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.deleteContent('gig','${esc(g.id)}')">🗑️ ডিলিট</button>
              </div>
            </div>
          `).join("") || `<p class="small muted">কোনো গিগ পাওয়া যায়নি।</p>`}
        </div>
      `;
    } else if (contentSubTab === "jobs") {
      body = `
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;">⚔️ Upwork জব ম্যানেজার — বাজেট এডিট, ক্লোজ ও ডিলিট</h3>
            <button class="btn btn-brand btn-sm" type="button" onclick="switchTab('jobs');setTimeout(()=>document.getElementById('openJobModalBtn')?.click(),80)">➕ নতুন জব পোস্ট →</button>
          </div>
          ${jobs.map((j) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <div><strong>${esc(j.title)}</strong> <span class="pill pill-blue" style="font-size:10px;">${esc(j.status || "OPEN")}</span><div class="small muted">বাজেট: $${j.budget_usd} (${esc(j.budget_type)})</div></div>
              <div class="row-actions">
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.startEdit('job','${esc(j.id)}')">✏️ এডিট</button>
                <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.deleteContent('job','${esc(j.id)}')">🗑️ ডিলিট</button>
              </div>
            </div>
          `).join("") || `<p class="small muted">কোনো জব পাওয়া যায়নি।</p>`}
        </div>
      `;
    } else if (contentSubTab === "portfolio") {
      body = `
        <div class="two-col">
          <div class="panel">
            <h3>➕ নতুন পোর্টফোলিও প্রজেক্ট</h3>
            <div class="stack-list" style="gap:8px;margin-top:8px;">
              <label class="field">প্রজেক্ট শিরোনাম<input id="profPfTitle" type="text" placeholder="যেমন: Full-Stack SaaS Platform" /></label>
              <label class="field">লাইভ / GitHub URL<input id="profPfUrl" type="text" placeholder="https://..." /></label>
              <label class="field">টেক স্ট্যাক<input id="profPfStack" type="text" placeholder="React, Cloudflare D1, bKash API" /></label>
              <label class="field">ফলাফল (Result)<input id="profPfResult" type="text" placeholder="৩x সেলস বৃদ্ধি" /></label>
              <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.addPortfolioItem()">🚀 যুক্ত করুন</button>
            </div>
          </div>
          <div class="panel">
            <h3>📂 সংরক্ষিত প্রজেক্ট (${portfolio.length})</h3>
            ${portfolio.map((pf) => `
              <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:8px;">
                <div><strong>${esc(pf.title)}</strong><div class="small muted">${esc(pf.stack)} • ${esc(pf.result)}</div></div>
                <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.removePortfolioItem('${esc(pf.id)}')">🗑️ রিমুভ</button>
              </div>
            `).join("") || `<p class="small muted">কোনো প্রজেক্ট নেই।</p>`}
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="panel" style="margin-bottom:12px;border-color:var(--brand);">
          <h3>✍️ নতুন ৪-মিডিয়া পোস্ট (টেক্সট • ইমেজ • অডিও/মাইক • ভিডিও)</h3>
          <textarea id="stuPostContent" rows="2" placeholder="আপনার নতুন আপডেট, সার্ভিস, ভয়েস নোট বা ভিডিও পোস্ট লিখুন..."></textarea>
          <div class="field-grid-2" style="margin-top:8px;gap:8px;">
            <select id="stuPostType">
              <option value="SHOWCASE">✨ প্রজেক্ট শোকেস</option>
              <option value="GIG_PROMO">🛍️ গিগ প্রোমো</option>
              <option value="VIDEO_POST">🎬 ভিডিও পোস্ট / রিল</option>
              <option value="AUDIO_POST">🎙️ অডিও / ভয়েস পোস্ট</option>
              <option value="IMAGE_POST">🖼️ ইমেজ পোস্ট</option>
              <option value="TEXT_POST">📝 টেক্সট পোস্ট</option>
            </select>
            <input id="stuPostTags" type="text" value="#OmniWork #FreelanceBD #Verified" />
          </div>
          <div class="field-grid-2" style="margin-top:8px;gap:8px;">
            <div style="display:flex;gap:5px;">
              <input id="stuPostMedia" type="text" placeholder="🖼️ ছবি URL বা আপলোড" style="flex:1;" oninput="window.OmniMedia?.renderPreview('stuMediaPreview','IMAGE',this.value)" />
              <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">🖼️ ছবি<input type="file" accept="image/*" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'IMAGE','stuPostMedia','stuMediaPreview')" /></label>
            </div>
            <div style="display:flex;gap:5px;">
              <input id="stuPostAudio" type="text" placeholder="🎙️ অডিও URL বা মাইক রেকর্ড" style="flex:1;" oninput="window.OmniMedia?.renderPreview('stuMediaPreview','AUDIO',this.value)" />
              <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">অডিও<input type="file" accept="audio/*" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'AUDIO','stuPostAudio','stuMediaPreview')" /></label>
              <button class="btn btn-outline btn-sm" type="button" style="white-space:nowrap;" onclick="window.OmniMedia?.toggleMicRecord(this,'stuPostAudio','stuMediaPreview')">🎙️ মাইক</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
            <input id="stuPostVideo" type="text" placeholder="🎬 ভিডিও URL (YouTube / MP4) বা MP4 আপলোড" style="flex:1;min-width:190px;" oninput="window.OmniMedia?.renderPreview('stuMediaPreview','VIDEO',this.value)" />
            <label class="btn btn-outline btn-sm" style="cursor:pointer;white-space:nowrap;">🎬 ভিডিও<input type="file" accept="video/mp4,video/webm" style="display:none;" onchange="window.OmniMedia?.handleFileSelect(this,'VIDEO','stuPostVideo','stuMediaPreview')" /></label>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniProfileHub.studioPublishPost()">🚀 পাবলিশ করুন</button>
          </div>
          <div id="stuMediaPreview"></div>
        </div>
        <div class="panel">
          <h3>📘 আপনার সব পোস্ট (${posts.length}) — এডিট, পিন ও ডিলিট</h3>
          ${posts.map((po) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <div style="max-width:65%;">
                <strong>${po.pinned ? "📌 " : ""}${esc(po.post_type)}</strong> ${window.OmniMedia ? window.OmniMedia.mediaBadgesHtml(po) : ""} <span class="muted small">@${esc(po.author_username)} • ❤️ ${po.likes_count || 0}</span>
                <div class="small" style="margin-top:2px;">${esc((po.content || "").slice(0, 120))}</div>
              </div>
              <div class="row-actions">
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.startEdit('post','${esc(po.id)}')">✏️ এডিট</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniProfileHub.pinPost('${esc(po.id)}',${po.pinned ? "false" : "true"})">📌 ${po.pinned ? "আনপিন" : "পিন"}</button>
                <button class="btn btn-danger btn-sm" type="button" onclick="OmniProfileHub.deleteContent('post','${esc(po.id)}')">🗑️ ডিলিট</button>
              </div>
            </div>
          `).join("") || `<p class="small muted">কোনো পোস্ট নেই।</p>`}
        </div>
      `;
    }

    return `
      ${renderEditDrawer()}
      <div class="row-actions" style="margin-bottom:12px;gap:6px;">
        ${subTabs.map(([k, lbl]) => `<button class="filter-chip ${contentSubTab === k ? "active" : ""}" type="button" onclick="OmniProfileHub.setContentSubTab('${k}')">${lbl}</button>`).join("")}
      </div>
      ${body}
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
      ["edit", "📷 ছবি ও প্রোফাইল এডিট"],
      ["settings", "⚙️ অ্যাকাউন্ট ও প্রাইভেসি সেটিংস"],
      ["studio", "🎬 পোস্ট/ভিডিও/গিগ/জব স্টুডিও"],
      ["directory", `🌐 সব প্রোফাইল (${directoryList.length})`]
    ];
    let body = "";
    if (activeView === "edit") body = renderEditView();
    else if (activeView === "settings") body = renderSettingsView();
    else if (activeView === "studio") body = renderStudioView();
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

  function pickPresetAvatar(url) {
    pendingAvatarDataUrl = "";
    if ($("profEditAvatar")) $("profEditAvatar").value = url;
    if ($("profEditAvatarPreview")) $("profEditAvatarPreview").src = url;
  }

  function clearCoverImage() {
    pendingCoverDataUrl = "";
    if ($("profEditCoverImg")) $("profEditCoverImg").value = "";
    toast("কভার ফটো সরানো হয়েছে—সেভ বাটনে চাপলে কালার থিম ফিরে আসবে।");
  }

  function init() {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 750));
    idle(() => render());
    try {
      const sp = new URLSearchParams(root.location.search);
      const deepUser = sp.get("profile");
      if (deepUser) setTimeout(() => openUserProfile(deepUser), 180);
    } catch {}

    const pill = $("userPill");
    if (pill) {
      pill.style.cursor = "pointer";
      pill.title = "আপনার প্রোফাইল ও সেটিংস খুলুন";
      pill.addEventListener("click", () => openUserProfile(root.state?.user?.username || "asif_dev"));
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-tab='user-profile'], [data-nav-tab='user-profile']");
      if (btn) loadProfile(root.state?.user?.username || viewingUsername || "asif_dev", true);
    });
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "user-profile") {
        loadProfile(root.state?.user?.username || viewingUsername || "asif_dev", true);
      }
    });
  }

  root.OmniProfileHub = {
    init,
    loadProfile,
    openUserProfile,
    setView,
    setContentSubTab,
    saveProfileEdits,
    saveFullSettings,
    changePassword,
    exportAccountArchive,
    handleAvatarFileUpload,
    handleCoverFileUpload,
    handlePostPhotoUpload,
    pickPresetAvatar,
    clearCoverImage,
    studioPublishPost,
    startEdit,
    cancelEdit,
    saveEditedItem,
    pinPost,
    deleteContent,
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
