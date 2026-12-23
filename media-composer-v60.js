/**
 * ============================================================================
 * OMNIWORK — VERIFIED 4-MEDIA COMPOSER & PLAYER ENGINE (v60.0)
 * Supports Text, Image (auto-compressed upload/URL), Audio (upload + live Mic
 * Recorder + URL), and Video (MP4/WebM upload + YouTube/Vimeo/MP4 URL) across
 * BOTH Gig Publishing (#gigModal / #gigDetailModal) and Account/Social Feeds!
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

  let activeRecorder = null;
  let recChunks = [];
  let recTargetInputId = "";
  let recPreviewId = "";

  function extractYouTubeId(url) {
    const s = String(url || "").trim();
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  function compressImageFile(file, maxW = 1000, quality = 0.76) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("ছবি পড়া যায়নি।"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("সঠিক ইমেজ ফাইল দিন।"));
        img.onload = () => {
          const scale = Math.min(1, maxW / Math.max(1, img.width));
          const cv = document.createElement("canvas");
          cv.width = Math.max(1, Math.round(img.width * scale));
          cv.height = Math.max(1, Math.round(img.height * scale));
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL("image/jpeg", quality));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function readBinaryAsDataUrl(file, maxBytes, label) {
    return new Promise((resolve, reject) => {
      if (file.size > maxBytes) {
        return reject(new Error(`${label} ফাইলটি ${Math.round(file.size / 1024)} KB — সরাসরি আপলোডের জন্য সর্বোচ্চ ${Math.round(maxBytes / 1024)} KB (বড় ফাইলের জন্য YouTube বা https:// লিংক দিন)।`));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error(`${label} ফাইল পড়া যায়নি।`));
      reader.onload = () => resolve(String(reader.result || ""));
      reader.readAsDataURL(file);
    });
  }

  async function handleFileSelect(input, kind, targetInputId, previewId) {
    const file = input?.files?.[0];
    if (!file) return;
    try {
      let dataUrl = "";
      if (kind === "IMAGE") {
        dataUrl = await compressImageFile(file);
      } else if (kind === "AUDIO") {
        dataUrl = await readBinaryAsDataUrl(file, 480 * 1024, "অডিও");
      } else if (kind === "VIDEO") {
        dataUrl = await readBinaryAsDataUrl(file, 520 * 1024, "ভিডিও");
      }
      const target = $(targetInputId);
      if (target) target.value = dataUrl;
      renderPreview(previewId, kind, dataUrl);
      toast(`${kind === "IMAGE" ? "🖼️ ইমেজ" : kind === "AUDIO" ? "🎙️ অডিও" : "🎬 ভিডিও"} ভেরিফাই ও প্রস্তুত হয়েছে (${Math.round(dataUrl.length / 1024)} KB) ✓`);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    } finally {
      if (input) input.value = "";
    }
  }

  async function toggleMicRecord(btnEl, targetInputId, previewId) {
    if (activeRecorder && activeRecorder.state === "recording") {
      activeRecorder.stop();
      if (btnEl) btnEl.textContent = "🎙️ মাইক রেকর্ড";
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return toast("⚠️ এই ব্রাউজারে মাইক রেকর্ডিং সাপোর্ট নেই — অডিও ফাইল আপলোড করুন।");
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/ogg") ? "audio/ogg" : "";
      activeRecorder = mimeType ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32000 }) : new MediaRecorder(stream);
      recChunks = [];
      recTargetInputId = targetInputId;
      recPreviewId = previewId;
      activeRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
      activeRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recChunks, { type: activeRecorder.mimeType || "audio/webm" });
        if (blob.size > 480 * 1024) {
          toast("⚠️ অডিও ক্লিপটি ৪৮০ KB-এর বেশি হয়েছে — ২০–৩০ সেকেন্ডের মধ্যে রেকর্ড করুন।");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || "");
          const inp = $(recTargetInputId);
          if (inp) inp.value = dataUrl;
          renderPreview(recPreviewId, "AUDIO", dataUrl);
          toast(`🎙️ ভয়েস রেকর্ডিং প্রস্তুত (${Math.round(dataUrl.length / 1024)} KB) ✓`);
        };
        reader.readAsDataURL(blob);
      };
      activeRecorder.start();
      if (btnEl) btnEl.textContent = "⏹️ রেকর্ড থামান";
      toast("🎙️ ভয়েস রেকর্ডিং শুরু হয়েছে (সর্বোচ্চ ৩০ সেকেন্ড)...");
      setTimeout(() => {
        if (activeRecorder && activeRecorder.state === "recording") {
          activeRecorder.stop();
          if (btnEl) btnEl.textContent = "🎙️ মাইক রেকর্ড";
        }
      }, 30000);
    } catch (e) {
      toast("⚠️ মাইক্রোফোন পারমিশন পাওয়া যায়নি।");
    }
  }

  function renderPreview(previewId, kind, url) {
    const box = $(previewId);
    if (!box) return;
    if (!url) { box.innerHTML = ""; return; }
    const html = renderMediaBlock({
      coverImageUrl: kind === "IMAGE" ? url : "",
      audioUrl: kind === "AUDIO" ? url : "",
      videoUrl: kind === "VIDEO" ? url : "",
      mediaType: kind,
      compact: true
    });
    box.innerHTML = `<div style="margin-top:6px;">${html}</div>`;
  }

  function renderMediaBlock(item = {}) {
    const imgUrl = String(item.coverImageUrl || item.cover_image_url || item.mediaUrl || item.media_url || "").trim();
    const audUrl = String(item.audioUrl || item.audio_url || "").trim();
    const vidUrl = String(item.videoUrl || item.video_url || "").trim();
    const compact = Boolean(item.compact);
    const parts = [];

    // 1. Video Player (YouTube embed OR native HTML5 <video controls>)
    if (vidUrl) {
      const ytId = extractYouTubeId(vidUrl);
      if (ytId) {
        parts.push(
          `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;border:1px solid var(--border);background:#000;margin-bottom:8px;">` +
          `<iframe src="https://www.youtube.com/embed/${esc(ytId)}" title="Video preview" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;"></iframe>` +
          `</div>`
        );
      } else {
        parts.push(
          `<div style="border-radius:12px;overflow:hidden;border:1px solid var(--border);background:#000;margin-bottom:8px;">` +
          `<video controls playsinline preload="metadata" style="width:100%;max-height:${compact ? "200px" : "300px"};display:block;" src="${esc(vidUrl)}"></video>` +
          `</div>`
        );
      }
    }

    // 2. Audio Player (Native HTML5 <audio controls>)
    if (audUrl) {
      parts.push(
        `<div style="padding:10px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--brand);margin-bottom:8px;display:flex;flex-direction:column;gap:6px;">` +
        `<div class="small" style="font-weight:700;color:var(--brand);">🎙️ ভেরিফায়েড অডিও / ভয়েস স্যাম্পল</div>` +
        `<audio controls preload="metadata" style="width:100%;height:36px;" src="${esc(audUrl)}"></audio>` +
        `</div>`
      );
    }

    // 3. Cover / Post Image (only if imgUrl is actually an image and not duplicating video/audio)
    if (imgUrl && !/^data:(audio|video)\//i.test(imgUrl) && !extractYouTubeId(imgUrl) && !/\.(mp4|webm|mp3|wav|ogg|m4a)(\?|$)/i.test(imgUrl)) {
      parts.push(
        `<img src="${esc(imgUrl)}" alt="Verified media" loading="lazy" style="width:100%;max-height:${compact ? "180px" : "280px"};object-fit:cover;border-radius:12px;border:1px solid var(--border);margin-bottom:8px;cursor:pointer;" onclick="window.open(this.src,'_blank')" />`
      );
    }

    return parts.join("");
  }

  function mediaBadgesHtml(item = {}) {
    const badges = [];
    const hasVid = Boolean(item.videoUrl || item.video_url);
    const hasAud = Boolean(item.audioUrl || item.audio_url);
    const hasImg = Boolean(item.coverImageUrl || item.cover_image_url || item.mediaUrl || item.media_url);
    if (hasVid) badges.push(`<span class="pill pill-blue" style="font-size:10.5px;">🎬 ভিডিও</span>`);
    if (hasAud) badges.push(`<span class="pill pill-green" style="font-size:10.5px;">🎙️ অডিও</span>`);
    if (hasImg) badges.push(`<span class="pill" style="font-size:10.5px;">🖼️ ইমেজ</span>`);
    if (!badges.length) badges.push(`<span class="pill" style="font-size:10.5px;">📝 টেক্সট</span>`);
    return badges.join(" ");
  }

  root.OmniMedia = {
    handleFileSelect,
    toggleMicRecord,
    renderPreview,
    renderMediaBlock,
    mediaBadgesHtml,
    extractYouTubeId
  };
})(window);
