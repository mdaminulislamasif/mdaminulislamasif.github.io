/**
 * ============================================================================
 * OMNIWORK — FULL-STACK DOCUMENT UPLOAD CENTER & VERIFIED SELLER PROFILE UX (v22.0)
 * - Real Cloudflare D1 Document Upload (PDF, DOCX, MD, TXT, CSV, JSON, PNG, JPG <= 500KB)
 * - Direct Text/Markdown Document Authoring + Live Preview + 1-Click Download + Delete
 * - Verified Freelancer Profile Modal (click any @seller on Marketplace Gigs!)
 * ============================================================================
 */
(function (root) {
  "use strict";

  const WORKER_API = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let docsCache = [];
  let activeDocCat = "ALL";
  let activeDocSearch = "";

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function formatBytes(b) {
    const n = Number(b || 0);
    if (n < 1024) return `${n} B`;
    return `${(n / 1024).toFixed(1)} KB`;
  }

  function catLabel(cat) {
    const m = {
      LEGAL: "📜 লিগ্যাল ও নীতিমালা",
      GUIDE: "📘 গাইড ও স্পেসিফিকেশন",
      PROJECT: "💼 প্রজেক্ট ডেলিভারেবল",
      KYC: "🧾 KYC ও ভেরিফিকেশন",
      REPORT: "📊 অডিট ও রিপোর্ট",
      DOCS: "📄 সাধারণ ডকুমেন্ট"
    };
    return m[cat] || `📄 ${cat}`;
  }

  async function loadDocuments() {
    const grid = $("docsListGrid");
    if (!grid) return;
    try {
      const d = await api("/api/v1/documents/list");
      docsCache = d.documents || [];
      renderDocuments();
    } catch (e) {
      grid.innerHTML = `<p class="small" style="color:var(--danger);">⚠️ ডকুমেন্ট লোড হয়নি: ${esc(e.message)}</p>`;
    }
  }

  function renderDocuments() {
    const grid = $("docsListGrid");
    if (!grid) return;
    const q = activeDocSearch.trim().toLowerCase();
    const list = docsCache.filter((doc) => {
      const mCat = activeDocCat === "ALL" || String(doc.category || "").toUpperCase() === activeDocCat;
      const mQ = !q || (doc.title || "").toLowerCase().includes(q) || (doc.filename || "").toLowerCase().includes(q) || (doc.summary || "").toLowerCase().includes(q);
      return mCat && mQ;
    });
    if ($("docsCountBadge")) $("docsCountBadge").textContent = `${list.length}টি ডকুমেন্ট`;
    const isAdmin = root.state?.user?.role === "SUPER_ADMIN";
    const meUname = root.state?.user?.username || "";

    grid.innerHTML = list.length
      ? list.map((doc) => {
          const dlUrl = `${WORKER_API}/api/v1/documents/download?id=${encodeURIComponent(doc.id)}`;
          const canDel = isAdmin || (meUname && meUname === doc.uploaded_by);
          return `
            <div class="panel" style="padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div class="row-actions" style="justify-content:space-between;gap:6px;margin-bottom:6px;">
                  <span class="pill pill-blue" style="font-size:11px;">${catLabel(doc.category)}</span>
                  <span class="small muted mono">${formatBytes(doc.size_bytes)}</span>
                </div>
                <h4 style="margin:0 0 4px;font-size:0.98rem;">${esc(doc.title)}</h4>
                <div class="small muted" style="margin-bottom:6px;">${esc(doc.summary || doc.filename)}</div>
                <div class="small muted" style="font-size:11.5px;">ফাইল: <code>${esc(doc.filename)}</code> • আপলোড: <strong>@${esc(doc.uploaded_by)}</strong></div>
              </div>
              <div class="row-actions" style="gap:6px;flex-wrap:wrap;">
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniDocs.preview('${esc(doc.id)}')">👁️ প্রিভিউ</button>
                <a class="btn btn-outline btn-sm" href="${dlUrl}" target="_blank" rel="noopener">📥 ডাউনলোড</a>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniDocs.copyLink('${esc(doc.id)}')">🔗 লিংক</button>
                ${canDel ? `<button class="btn btn-danger btn-sm" type="button" onclick="OmniDocs.remove('${esc(doc.id)}')">✕</button>` : ""}
              </div>
            </div>`;
        }).join("")
      : `<div class="panel" style="grid-column:1/-1;"><p class="small muted" style="margin:0;">এই ক্যাটাগরিতে কোনো ডকুমেন্ট পাওয়া যায়নি।</p></div>`;
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error("ফাইল পড়া যায়নি।"));
      reader.readAsDataURL(file);
    });
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function uploadDocument() {
    if (!root.state?.user) {
      toast("⚠️ ডকুমেন্ট আপলোড করতে আগে লগইন করুন।");
      return root.openAuthModal?.("login");
    }
    const title = ($("docTitleInput")?.value || "").trim();
    const category = $("docCatSelect")?.value || "DOCS";
    const summary = ($("docSummaryInput")?.value || "").trim();
    const fileInput = $("docFileInput");
    const textContent = ($("docTextInput")?.value || "").trim();
    const btn = $("docUploadSubmitBtn");
    const statusOut = $("docUploadStatusOut");

    if (title.length < 2) return toast("⚠️ ডকুমেন্টের একটি শিরোনাম দিন।");

    let filename = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 40) || "document"}.md`;
    let mimeType = "text/markdown;charset=utf-8";
    let contentBase64 = "";

    if (fileInput && fileInput.files && fileInput.files[0]) {
      const f = fileInput.files[0];
      if (f.size > 500 * 1024) {
        return toast("⚠️ ফাইল সাইজ সর্বোচ্চ ৫০০ KB পর্যন্ত অনুমোদিত।");
      }
      filename = f.name;
      mimeType = f.type || "application/octet-stream";
      contentBase64 = await fileToBase64(f);
    } else if (textContent) {
      contentBase64 = utf8ToBase64(textContent);
    } else {
      return toast("⚠️ কম্পিউটার থেকে একটি ফাইল বাছুন অথবা নিচে ডকুমেন্টের লেখা লিখুন।");
    }

    if (btn) { btn.disabled = true; btn.textContent = "⏳ Cloudflare D1-এ আপলোড হচ্ছে..."; }
    try {
      const res = await api("/api/v1/documents/upload", {
        method: "POST",
        body: JSON.stringify({ title, category, filename, mimeType, summary, contentBase64 })
      });
      if ($("docTitleInput")) $("docTitleInput").value = "";
      if ($("docSummaryInput")) $("docSummaryInput").value = "";
      if ($("docTextInput")) $("docTextInput").value = "";
      if (fileInput) fileInput.value = "";
      if (statusOut) statusOut.innerHTML = `<span style="color:var(--brand);font-weight:700;">${esc(res.message)}</span>`;
      toast(res.message);
      await loadDocuments();
    } catch (e) {
      if (statusOut) statusOut.innerHTML = `<span style="color:var(--danger);">⚠️ ${esc(e.message)}</span>`;
      toast(`⚠️ ${e.message}`);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "☁️ ডকুমেন্ট আপলোড করুন →"; }
    }
  }

  async function previewDocument(id) {
    try {
      const d = await api(`/api/v1/documents/download?id=${encodeURIComponent(id)}&preview=1`);
      const doc = d.document;
      if (!doc) return;
      if ($("docPreviewTitle")) $("docPreviewTitle").textContent = doc.title;
      if ($("docPreviewMeta")) $("docPreviewMeta").textContent = `${doc.filename} • ${formatBytes(doc.sizeBytes)} • আপলোড: @${doc.uploadedBy}`;
      if ($("docPreviewDownloadBtn")) $("docPreviewDownloadBtn").href = `${WORKER_API}/api/v1/documents/download?id=${encodeURIComponent(doc.id)}`;
      const body = $("docPreviewBody");
      if (body) {
        if (doc.textPreview) {
          body.innerHTML = `<pre class="code-box" style="white-space:pre-wrap;max-height:52vh;overflow:auto;line-height:1.65;">${esc(doc.textPreview)}</pre>`;
        } else if (/^image\//i.test(doc.mimeType || "")) {
          body.innerHTML = `<img src="data:${esc(doc.mimeType)};base64,${doc.contentBase64}" alt="${esc(doc.title)}" style="max-width:100%;border-radius:10px;" />`;
        } else {
          body.innerHTML = `<p class="small muted">এই ফাইল ফরম্যাটটি (${esc(doc.mimeType)}) সরাসরি ডাউনলোড করে দেখুন।</p>`;
        }
      }
      $("docPreviewModal")?.classList.remove("hidden");
    } catch (e) {
      toast(`⚠️ প্রিভিউ লোড হয়নি: ${e.message}`);
    }
  }

  function copyLink(id) {
    const url = `${WORKER_API}/api/v1/documents/download?id=${encodeURIComponent(id)}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    toast("🔗 ডকুমেন্টের ডাইরেক্ট লিংক কপি হয়েছে!");
  }

  async function removeDocument(id) {
    try {
      const r = await api("/api/v1/documents/delete", { method: "POST", body: JSON.stringify({ id }) });
      toast(r.message);
      await loadDocuments();
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  // ==================== VERIFIED SELLER PROFILE DRAWER / MODAL ====================
  async function openSellerProfile(username) {
    const clean = String(username || "").trim().replace(/^@/, "");
    if (!clean) return;
    const modal = $("sellerProfileModal");
    if (!modal) return;
    if ($("spName")) $("spName").textContent = `@${clean}`;
    if ($("spBio")) $("spBio").textContent = "ভেরিফায়েড প্রোফাইল লোড হচ্ছে...";
    if ($("spGigsList")) $("spGigsList").innerHTML = "";
    modal.classList.remove("hidden");

    try {
      const d = await api("/api/v1/accounts/directory");
      const acc = (d.accounts || []).find((a) => String(a.username || "").toLowerCase() === clean.toLowerCase());
      const gigs = (root.state?.gigs || []).filter((g) => String(g.sellerUsername || "").toLowerCase() === clean.toLowerCase());

      if ($("spAvatar")) $("spAvatar").textContent = clean[0].toUpperCase();
      if ($("spName")) $("spName").textContent = acc ? `${acc.fullName} (@${acc.username})` : `@${clean}`;
      if ($("spRolePill")) $("spRolePill").textContent = acc?.role || "VERIFIED SELLER";
      if ($("spBio")) $("spBio").textContent = acc?.bio || "অমনিওয়ার্কের ভেরিফায়েড প্রফেশনাল ফ্রিল্যান্সার — ১০০% এসক্রো সুরক্ষায় সময়মতো ডেলিভারি।";
      if ($("spSkills")) $("spSkills").textContent = acc?.skills || "Full-Stack Web, UI/UX, Cloudflare DNS, Python, Digital Marketing";
      if ($("spChatBtn")) {
        $("spChatBtn").onclick = () => {
          modal.classList.add("hidden");
          root.switchTab?.("messages");
          root.contactMarketplaceUser?.(clean, "প্রোফাইল থেকে যোগাযোগ");
        };
      }
      if ($("spMailBtn")) {
        $("spMailBtn").onclick = () => {
          modal.classList.add("hidden");
          root.OmniProSuite?.openQuickMail?.(acc?.email || "", clean);
        };
      }
      if ($("spGigsList")) {
        $("spGigsList").innerHTML = gigs.length
          ? gigs.map((g) =>
              `<div class="item-row"><div><strong>${esc(g.title)}</strong><div class="small muted">★ ${Number(g.rating || 5).toFixed(1)} • ${Number(g.deliveryDays || 3)} দিন • শুরু $${Number(g.packages?.basicUsd || 25)}</div></div><button class="btn btn-brand btn-sm" type="button" onclick="document.getElementById('sellerProfileModal').classList.add('hidden');openGigDetail('${esc(g.id)}','basicUsd')">অর্ডার →</button></div>`
            ).join("")
          : `<p class="small muted" style="margin:0;">এই ফ্রিল্যান্সারের সাথে সরাসরি চ্যাটে কাস্টম অফার নিন।</p>`;
      }
    } catch {}
  }

  function init() {
    $("docUploadSubmitBtn")?.addEventListener("click", uploadDocument);
    $("docSearchInput")?.addEventListener("input", (e) => {
      activeDocSearch = e.target.value || "";
      renderDocuments();
    });
    document.querySelectorAll("[data-doc-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeDocCat = btn.dataset.docCat || "ALL";
        document.querySelectorAll("[data-doc-cat]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDocuments();
      });
    });
    setTimeout(loadDocuments, 700);
  }

  root.OmniDocs = {
    refresh: loadDocuments,
    upload: uploadDocument,
    preview: previewDocument,
    copyLink,
    remove: removeDocument,
    openSellerProfile
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
