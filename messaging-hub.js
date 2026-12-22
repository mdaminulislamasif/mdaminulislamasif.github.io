/**
 * ============================================================================
 * OMNIWORK — REAL-TIME MESSAGING, FILE ATTACHMENTS & WEBRTC SCREEN-SHARE CALLS (v50.0)
 * Account-to-Account Live Chat, File/Image Sharing, 1-Click Escrow Offer Accept,
 * Live Typing Indicator, Browser Notifications, and P2P Audio/Video/Screen-Share Calls.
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

  let activeConvId = "";
  let activePeer = null;
  let cachedContacts = [];
  let cachedConvs = [];
  let contactRoleFilter = "ALL";
  let pollTimer = null;
  let lastRenderedMsgCount = 0;
  let lastNotifiedMsgId = "";
  let pendingAttachment = null;
  let lastTypingPingMs = 0;

  // WebRTC Call State
  const ICE_SERVERS = [
    { urls: "stun:stun.cloudflare.com:3478" },
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" }
  ];
  let callPc = null;
  let callLocalStream = null;
  let callScreenStream = null;
  let callIdActive = "";
  let callModeActive = "audio";
  let callIsCaller = false;
  let callPeerUsername = "";
  let callAppliedIceCount = 0;
  let callRemoteAnswerApplied = false;
  let callDurationSec = 0;
  let callClockTimer = null;
  let callPollTimer = null;
  let incomingRingCall = null;
  let micMuted = false;
  let camMuted = false;
  let isScreenSharingNow = false;

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function playSoftChime(type = "msg") {
    try {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === "ring" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(type === "ring" ? 740 : 660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(type === "ring" ? 980 : 880, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (type === "ring" ? 0.35 : 0.2));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (type === "ring" ? 0.36 : 0.22));
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch {}
  }

  function showDesktopNotification(title, body) {
    try {
      if (!("Notification" in root)) return;
      if (Notification.permission === "granted" && (document.hidden || !$("tab-messages")?.classList.contains("active"))) {
        new Notification(title, { body, icon: "./assets/images/brand-emblem-pro.jpg" });
      }
    } catch {}
  }

  async function enablePushAlerts() {
    if (!("Notification" in root)) {
      return toast("এই ব্রাউজারে ডেস্কটপ নোটিফিকেশন সাপোর্ট নেই।");
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      toast("নোটিফিকেশন চালু হয়েছে! নতুন মেসেজ ও কল এলেই অ্যালার্ট পাবেন।");
      renderStatusBar(true);
    } else {
      toast("ব্রাউজার সেটিংস থেকে নোটিফিকেশন অনুমতি দিন।");
    }
  }

  function roleBadge(role) {
    const r = String(role || "").toUpperCase();
    if (r === "SUPER_ADMIN") return "অ্যাডমিন";
    if (r === "SELLER") return "ফ্রিল্যান্সার";
    if (r === "BUYER") return "বায়ার";
    if (r === "AGENCY_OWNER") return "এজেন্সি";
    return "মেম্বার";
  }

  function formatBytes(b) {
    const n = Number(b || 0);
    if (n < 1024) return `${n} B`;
    return `${(n / 1024).toFixed(1)} KB`;
  }

  function updateUnreadBadges(count) {
    const n = Number(count || 0);
    ["sideUnreadMsgBadge", "navUnreadMsgBadge", "tbUnreadMsgBadge"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.textContent = n > 0 ? String(n) : "লাইভ";
      el.classList.toggle("pill-red", n > 0);
    });
  }

  async function refreshUnreadBadge() {
    if (!root.state?.user) return updateUnreadBadges(0);
    try {
      const d = await api("/api/v1/messages/unread-count");
      updateUnreadBadges(d.unreadCount || 0);
    } catch {}
  }

  function renderStatusBar(online = true) {
    const bar = $("msgLiveNetBar");
    if (!bar) return;
    const notifOn = "Notification" in root && Notification.permission === "granted";
    bar.innerHTML =
      `<div class="row-actions" style="gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">` +
      `<div class="row-actions" style="gap:6px;flex-wrap:wrap;align-items:center;">` +
      (online
        ? `<span class="pill pill-green">সংযুক্ত • রিয়েল-টাইম মেসেজিং ও কল চালু</span>`
        : `<span class="pill pill-red">অফলাইন — ইন্টারনেট ফিরলেই অটো সংযুক্ত হবে</span>`) +
      `<span class="small muted">অডিও, ভিডিও, স্ক্রিন শেয়ার কল ও ফাইল শেয়ারিং সাপোর্টেড</span>` +
      `</div>` +
      `<div class="row-actions" style="gap:6px;">` +
      `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.enableAlerts()">${notifOn ? "অ্যালার্ট চালু আছে ✓" : "নোটিফিকেশন চালু করুন"}</button>` +
      `</div>` +
      `</div>`;
  }

  async function loadContactsAndInbox(silent = false) {
    const me = root.state?.user || null;
    const lockBox = $("msgLoginGate");
    const mainBox = $("msgWorkspaceWrap");
    if (lockBox && mainBox) {
      lockBox.classList.toggle("hidden", Boolean(me));
      mainBox.classList.toggle("hidden", !me);
    }
    if (!me) {
      updateUnreadBadges(0);
      return;
    }

    try {
      const [cRes, iRes] = await Promise.all([
        api("/api/v1/messages/contacts"),
        api("/api/v1/messages/conversations")
      ]);
      cachedContacts = cRes.contacts || [];
      cachedConvs = iRes.conversations || [];
      updateUnreadBadges(iRes.unreadTotal || 0);
      renderConversationsList();
      renderContactsList();
      if (activeConvId) {
        await loadThread(activeConvId, true);
      } else if (cachedConvs.length && !silent) {
        await loadThread(cachedConvs[0].id, true);
      }
    } catch (e) {
      if (!silent) toast(`${e.message}`);
    }
  }

  function renderConversationsList() {
    const box = $("msgInboxList");
    if (!box) return;
    const q = ($("msgSearchInput")?.value || "").trim().toLowerCase();
    const list = cachedConvs.filter(
      (c) =>
        !q ||
        c.peer.username.toLowerCase().includes(q) ||
        c.peer.fullName.toLowerCase().includes(q) ||
        (c.lastMessage || "").toLowerCase().includes(q)
    );
    if (!list.length) {
      box.innerHTML = `<div class="small muted" style="padding:12px;">এখনো কোনো কথোপকথন নেই — <strong>কন্টাক্টস</strong> থেকে যেকোনো বায়ার বা ফ্রিল্যান্সারের সাথে চ্যাট শুরু করুন।</div>`;
      return;
    }
    box.innerHTML = list
      .map((c) => {
        const isActive = c.id === activeConvId;
        return (
          `<div class="list-row" style="cursor:pointer;border:${isActive ? "1px solid var(--brand)" : "1px solid var(--border)"};border-radius:10px;padding:10px;background:${isActive ? "var(--brand-soft)" : "transparent"};" onclick="OmniMessaging.openConversation('${esc(c.id)}')">` +
          `<div style="flex:1;min-width:0;">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">` +
          `<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.peer.fullName)}</strong>` +
          (c.unreadCount > 0 ? `<span class="pill pill-red">${c.unreadCount} নতুন</span>` : `<span class="small muted">${roleBadge(c.peer.role)}</span>`) +
          `</div>` +
          `<div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">@${esc(c.peer.username)} • ${esc(c.lastMessage || c.subject)}</div>` +
          `</div></div>`
        );
      })
      .join("");
  }

  function renderContactsList() {
    const box = $("msgContactsList");
    if (!box) return;
    const q = ($("msgSearchInput")?.value || "").trim().toLowerCase();
    const list = cachedContacts.filter((u) => {
      const roleOk =
        contactRoleFilter === "ALL" ||
        (contactRoleFilter === "SELLER" && (u.role === "SELLER" || u.role === "PERSONAL" || u.role === "AGENCY_OWNER")) ||
        (contactRoleFilter === "BUYER" && (u.role === "BUYER" || u.role === "PERSONAL"));
      const qOk = !q || u.username.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q);
      return roleOk && qOk;
    });
    if (!list.length) {
      box.innerHTML = `<div class="small muted" style="padding:12px;">কোনো কন্টাক্ট পাওয়া যায়নি।</div>`;
      return;
    }
    box.innerHTML = list
      .map(
        (u) =>
          `<div class="list-row" style="gap:8px;align-items:center;flex-wrap:wrap;">` +
          `<div style="flex:1;min-width:140px;">` +
          `<strong style="cursor:pointer;" onclick="window.OmniMarketPro && window.OmniMarketPro.openPublicProfile('${esc(u.username)}')">${u.isOnline ? '<span style="color:#059669;">●</span> ' : ""}${esc(u.fullName)}</strong> ${u.verified ? `<span class="pill pill-green" style="font-size:10px;">✓</span>` : ""}` +
          `<div class="small muted">@${esc(u.username)} • ${roleBadge(u.role)}${u.followersCount ? ` • ${u.followersCount} ফলোয়ার` : ""}${u.isOnline ? " • অনলাইন" : ""}</div>` +
          `</div>` +
          `<div class="row-actions" style="gap:4px;">` +
          `<button class="btn ${u.isFollowing ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniMessaging.toggleFollow('${esc(u.id)}')">${u.isFollowing ? "ফলোড" : "+ ফলো"}</button>` +
          `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMessaging.startChatWith('${esc(u.username)}', 'সরাসরি কথোপকথন')">চ্যাট</button>` +
          `</div>` +
          `</div>`
      )
      .join("");
  }

  async function toggleFollow(targetUserId) {
    if (!root.state?.user) {
      toast("ফলো করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    try {
      const res = await api("/api/v1/network/follow", {
        method: "POST",
        body: JSON.stringify({ targetUserId })
      });
      toast(res.message || "ফলো স্ট্যাটাস আপডেট হয়েছে।");
      await loadContactsAndInbox(true);
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function runNetworkSpeedPing(silent = false) {
    try {
      await api("/api/v1/network/ping");
      renderStatusBar(true);
      if (!silent) toast("সংযোগ সক্রিয় রয়েছে।");
    } catch {
      renderStatusBar(false);
    }
  }

  async function sendPresenceHeartbeat() {
    if (!root.state?.user || navigator.onLine === false) return;
    try { await api("/api/v1/network/heartbeat", { method: "POST", body: JSON.stringify({}) }); } catch {}
  }

  async function loadThread(convId, silent = false) {
    if (!convId) return;
    const switched = activeConvId !== convId;
    activeConvId = convId;
    if (switched) lastRenderedMsgCount = 0;
    renderConversationsList();
    try {
      const data = await api(`/api/v1/messages/thread?conversationId=${encodeURIComponent(convId)}`);
      activePeer = data.conversation?.peer || null;
      const head = $("msgThreadHeader");
      if (head && activePeer) {
        head.innerHTML =
          `<div>` +
          `<strong style="cursor:pointer;" onclick="window.OmniMarketPro && window.OmniMarketPro.openPublicProfile('${esc(activePeer.username)}')">${esc(activePeer.fullName)} (@${esc(activePeer.username)})</strong> ` +
          `<span class="pill pill-green">${roleBadge(activePeer.role)}</span>` +
          `<div class="small muted">বিষয়: ${esc(data.conversation.subject || "সরাসরি কথোপকথন")}</div>` +
          `</div>` +
          `<div class="row-actions" style="gap:6px;flex-wrap:wrap;">` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.startCall('audio')" title="ভয়েস কল করুন">অডিও কল</button>` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.startCall('video')" title="ভিডিও কল করুন">ভিডিও কল</button>` +
          `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMessaging.startCall('screen')" title="স্ক্রিন শেয়ারিং কল শুরু করুন">স্ক্রিন শেয়ার কল</button>` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.refresh()" title="রিফ্রেশ">রিফ্রেশ</button>` +
          `</div>`;
      }

      const typEl = $("msgTypingIndicator");
      if (typEl) {
        if (data.peerTyping && data.peerTypingUsername) {
          typEl.textContent = `@${data.peerTypingUsername} লিখছেন...`;
          typEl.classList.remove("hidden");
        } else {
          typEl.textContent = "";
          typEl.classList.add("hidden");
        }
      }

      const msgs = data.messages || [];
      const newest = msgs[msgs.length - 1];
      if (!switched && newest && !newest.isMine && newest.id !== lastNotifiedMsgId && msgs.length > lastRenderedMsgCount) {
        lastNotifiedMsgId = newest.id;
        playSoftChime("msg");
        showDesktopNotification(`@${newest.senderUsername} নতুন মেসেজ পাঠিয়েছেন`, newest.body || "নতুন বার্তা");
      }
      lastRenderedMsgCount = msgs.length;
      renderMessages(msgs);
      refreshUnreadBadge();
    } catch (e) {
      if (!silent) toast(`${e.message}`);
    }
  }

  function renderMessages(messages) {
    const stream = $("msgThreadStream");
    if (!stream) return;
    const fx = Number(root.state?.fxRate || 120);
    if (!messages.length) {
      stream.innerHTML = `<div class="small muted" style="text-align:center;padding:28px;">কথোপকথন শুরু করুন — নিচে মেসেজ লিখুন, ফাইল যুক্ত করুন অথবা কল বাটনে ক্লিক করুন।</div>`;
      return;
    }
    const wasAtBottom = stream.scrollHeight - stream.scrollTop - stream.clientHeight < 90;
    stream.innerHTML = messages
      .map((m) => {
        const align = m.isMine ? "flex-end" : "flex-start";
        const bg = m.isMine ? "var(--brand-soft)" : "var(--surface-2)";
        const border = m.isMine ? "1px solid var(--brand)" : "1px solid var(--border)";

        let offerCard = "";
        if (m.offerUsd > 0) {
          const acceptedId = m.offerAcceptedOrderId || "";
          const actionHtml = acceptedId
            ? `<div style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span class="pill pill-green">অর্ডার কনফার্মড ✓ (${esc(acceptedId)})</span><button class="btn btn-outline btn-sm" type="button" onclick="switchTab('escrow')">অর্ডার ও চুক্তি দেখুন</button></div>`
            : (!m.isMine
              ? `<div style="margin-top:8px;"><button class="btn btn-brand btn-sm" type="button" onclick="OmniMessaging.acceptOffer('${esc(m.id)}')">অর্ডার কনফার্ম করুন (এসক্রো)</button></div>`
              : `<div class="small muted" style="margin-top:4px;">বায়ার কনফার্ম করলেই এসক্রো অর্ডার চালু হবে</div>`);
          offerCard =
            `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--surface);border:1px solid var(--brand);">` +
            `<strong style="color:var(--text);">কাস্টম প্রজেক্ট অফার: $${m.offerUsd} (৳${Math.round(m.offerUsd * fx).toLocaleString()})</strong>` +
            `<div class="small muted">নিরাপদ এসক্রো সুরক্ষা ও ডিজিটাল চুক্তিপত্রসহ</div>` +
            actionHtml +
            `</div>`;
        }

        let attachHtml = "";
        if (m.attachment && m.attachment.dataUrl) {
          const isImg = String(m.attachment.mimeType || "").startsWith("image/");
          if (isImg) {
            attachHtml =
              `<div style="margin-top:8px;">` +
              `<a href="${esc(m.attachment.dataUrl)}" download="${esc(m.attachment.fileName)}" title="ডাউনলোড করুন">` +
              `<img src="${esc(m.attachment.dataUrl)}" alt="${esc(m.attachment.fileName)}" style="max-width:240px;max-height:190px;border-radius:8px;border:1px solid var(--border);display:block;" />` +
              `</a>` +
              `<div class="small muted" style="margin-top:3px;">${esc(m.attachment.fileName)} (${formatBytes(m.attachment.sizeBytes)})</div>` +
              `</div>`;
          } else {
            attachHtml =
              `<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">` +
              `<div style="min-width:0;"><strong style="font-size:12.5px;display:block;overflow:hidden;text-overflow:ellipsis;">${esc(m.attachment.fileName)}</strong><span class="small muted">${formatBytes(m.attachment.sizeBytes)}</span></div>` +
              `<a class="btn btn-outline btn-sm" href="${esc(m.attachment.dataUrl)}" download="${esc(m.attachment.fileName)}">ডাউনলোড</a>` +
              `</div>`;
          }
        }

        const tick = m.isMine ? (m.isRead ? " • ✓✓ পড়া হয়েছে" : " • ✓ পাঠানো হয়েছে") : "";
        return (
          `<div style="display:flex;flex-direction:column;align-items:${align};margin-bottom:10px;">` +
          `<div style="max-width:84%;padding:10px 13px;border-radius:12px;background:${bg};border:${border};">` +
          `<div class="small" style="font-weight:700;margin-bottom:3px;color:var(--brand-soft-text, var(--brand));">@${esc(m.senderUsername)} (${roleBadge(m.senderRole)})</div>` +
          `<div style="font-size:13.5px;white-space:pre-wrap;word-break:break-word;color:var(--text);">${esc(m.body)}</div>` +
          attachHtml +
          offerCard +
          `<div class="small muted" style="margin-top:4px;font-size:11px;text-align:right;">${esc((m.createdAt || "").slice(11, 19))}${tick}</div>` +
          `</div></div>`
        );
      })
      .join("");
    if (wasAtBottom) stream.scrollTop = stream.scrollHeight;
  }

  function clearPendingAttachment() {
    pendingAttachment = null;
    const inp = $("msgAttachInput");
    if (inp) inp.value = "";
    const prev = $("msgAttachPreview");
    if (prev) {
      prev.innerHTML = "";
      prev.classList.add("hidden");
    }
  }

  function handleAttachmentPick(e) {
    const file = e.target?.files?.[0];
    if (!file) return;
    if (file.size > 450 * 1024) {
      toast("ফাইলের সাইজ সর্বোচ্চ 450 KB হতে পারবে।");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      pendingAttachment = {
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        dataUrl: String(reader.result || "")
      };
      const prev = $("msgAttachPreview");
      if (prev) {
        prev.classList.remove("hidden");
        prev.innerHTML =
          `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);">` +
          `<span class="small"><strong>সংযুক্ত ফাইল:</strong> ${esc(file.name)} (${formatBytes(file.size)})</span>` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.clearAttachment()">সরান</button>` +
          `</div>`;
      }
    };
    reader.readAsDataURL(file);
  }

  async function acceptOffer(messageId) {
    if (!root.state?.user) {
      toast("অফার কনফার্ম করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    try {
      const gw = $("gatewaySelect")?.value || "bKash";
      const res = await api("/api/v1/messages/accept-offer", {
        method: "POST",
        body: JSON.stringify({ messageId, gateway: gw })
      });
      toast(res.message || `অর্ডার ${res.orderId} কনফার্ম হয়েছে!`);
      await loadThread(activeConvId, true);
      if (typeof root.refreshAll === "function") root.refreshAll();
      if (root.OmniMarketPro && typeof root.OmniMarketPro.refreshEscrowPro === "function") {
        root.OmniMarketPro.refreshEscrowPro();
      }
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  function pingTyping() {
    if (!activeConvId || !root.state?.user) return;
    const now = Date.now();
    if (now - lastTypingPingMs < 2400) return;
    lastTypingPingMs = now;
    api("/api/v1/messages/typing", {
      method: "POST",
      body: JSON.stringify({ conversationId: activeConvId, typing: true })
    }).catch(() => {});
  }

  async function sendMessage() {
    if (!root.state?.user) {
      toast("মেসেজ পাঠাতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    if (!activeConvId) {
      return toast("আগে বাম পাশের কন্টাক্টস বা ইনবক্স থেকে একজন ইউজার বাছাই করুন।");
    }
    const inp = $("msgComposeInput");
    const offerInp = $("msgOfferUsdInput");
    const body = (inp?.value || "").trim();
    const offerUsd = Number(offerInp?.value || 0);
    if (!body && !(offerUsd > 0) && !pendingAttachment) {
      return toast("মেসেজ লিখুন, ফাইল যুক্ত করুন অথবা কাস্টম অফার দিন।");
    }

    try {
      await api("/api/v1/messages/send", {
        method: "POST",
        body: JSON.stringify({
          conversationId: activeConvId,
          body,
          offerUsd,
          attachment: pendingAttachment
        })
      });
      if (inp) inp.value = "";
      if (offerInp) offerInp.value = "";
      clearPendingAttachment();
      await loadThread(activeConvId, true);
      await loadContactsAndInbox(true);
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  async function startChatWith(targetUsername, subject, initialMessage) {
    if (!root.state?.user) {
      toast("মেসেজ করতে আগে লগইন করুন।");
      if (typeof root.openAuthModal === "function") root.openAuthModal("login");
      return;
    }
    if (typeof root.switchTab === "function") root.switchTab("messages");
    try {
      const res = await api("/api/v1/messages/start", {
        method: "POST",
        body: JSON.stringify({
          targetUsername,
          subject: subject || "সরাসরি কথোপকথন",
          initialMessage: initialMessage || ""
        })
      });
      activeConvId = res.conversationId;
      switchLeftPane("inbox");
      await loadContactsAndInbox(true);
      await loadThread(activeConvId, false);
      $("msgComposeInput")?.focus();
      toast(`@${res.peer.username}-এর সাথে সরাসরি চ্যাট চালু হয়েছে।`);
    } catch (e) {
      toast(`${e.message}`);
    }
  }

  // ==========================================================================
  // REAL WEBRTC P2P AUDIO / VIDEO / SCREEN-SHARING CALL ENGINE (v50.0)
  // ==========================================================================
  function ensureCallUiNodes() {
    const banner = $("omniIncomingCallBanner");
    if (banner && banner.dataset.v50Ready !== "1") {
      banner.dataset.v50Ready = "1";
      banner.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">` +
        `<strong id="incCallTitle">ইনকামিং কল</strong>` +
        `<span id="incCallModeBadge" class="pill pill-green">কল</span>` +
        `</div>` +
        `<div id="incCallSubtitle" class="small muted" style="margin-bottom:12px;">কেউ আপনাকে কল করছেন...</div>` +
        `<div class="row-actions" style="gap:8px;">` +
        `<button id="incCallAcceptBtn" class="btn btn-brand btn-sm" type="button" style="flex:1;">রিসিভ করুন</button>` +
        `<button id="incCallDeclineBtn" class="btn btn-danger btn-sm" type="button" style="flex:1;">কেটে দিন</button>` +
        `</div>`;
      $("incCallAcceptBtn")?.addEventListener("click", () => answerIncomingCall());
      $("incCallDeclineBtn")?.addEventListener("click", () => declineIncomingCall());
    }

    const dock = $("omniActiveCallDock");
    if (dock && dock.dataset.v50Ready !== "1") {
      dock.dataset.v50Ready = "1";
      dock.innerHTML =
        `<div style="width:min(980px, 100%);max-height:92vh;background:#0f172a;color:#f8fafc;border:1px solid rgba(255,255,255,0.14);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 64px rgba(0,0,0,0.5);">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#111827;border-bottom:1px solid rgba(255,255,255,0.1);gap:10px;flex-wrap:wrap;">` +
        `<div><strong id="activeCallPeerLabel">লাইভ কল</strong> <span id="activeCallStatusPill" class="pill pill-green" style="margin-left:6px;">সংযোগ হচ্ছে...</span></div>` +
        `<div style="display:flex;align-items:center;gap:10px;"><span id="activeCallTimer" style="font-family:monospace;font-size:14px;font-weight:700;">00:00</span><button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.toggleCallFullscreen()">ফুলস্ক্রিন</button></div>` +
        `</div>` +
        `<div id="activeCallStage" style="position:relative;flex:1;min-height:320px;max-height:66vh;background:#020617;display:flex;align-items:center;justify-content:center;overflow:hidden;">` +
        `<video id="omniRemoteVideo" autoplay playsinline style="width:100%;height:100%;max-height:66vh;object-fit:contain;background:#020617;"></video>` +
        `<div id="omniRemotePlaceholder" style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;padding:20px;">` +
        `<div style="width:68px;height:68px;border-radius:50%;background:#059669;color:#fff;display:grid;place-items:center;font-size:24px;font-weight:800;margin-bottom:10px;" id="omniRemoteAvatarInitial">U</div>` +
        `<div id="omniRemoteWaitText" style="font-size:15px;font-weight:600;color:#e2e8f0;">সংযোগ স্থাপন করা হচ্ছে...</div>` +
        `</div>` +
        `<video id="omniLocalVideo" autoplay muted playsinline style="position:absolute;right:14px;bottom:14px;width:180px;max-width:34vw;height:112px;object-fit:cover;border-radius:10px;border:2px solid #059669;background:#1e293b;"></video>` +
        `</div>` +
        `<div style="display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;background:#111827;border-top:1px solid rgba(255,255,255,0.1);">` +
        `<button id="callToggleMicBtn" class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.toggleMic()">মাইক চালু</button>` +
        `<button id="callToggleCamBtn" class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.toggleCam()">ক্যামেরা চালু</button>` +
        `<button id="callToggleScreenBtn" class="btn btn-primary btn-sm" type="button" onclick="OmniMessaging.toggleScreenShare()">স্ক্রিন শেয়ার করুন</button>` +
        `<button class="btn btn-danger btn-sm" type="button" onclick="OmniMessaging.hangUpCall()">কল কাটুন</button>` +
        `</div>` +
        `</div>`;
    }
  }

  function updateCallButtonsUi() {
    const mBtn = $("callToggleMicBtn");
    const cBtn = $("callToggleCamBtn");
    const sBtn = $("callToggleScreenBtn");
    if (mBtn) mBtn.textContent = micMuted ? "মাইক মিউট আছে" : "মাইক চালু";
    if (cBtn) cBtn.textContent = camMuted ? "ক্যামেরা বন্ধ" : "ক্যামেরা চালু";
    if (sBtn) {
      sBtn.textContent = isScreenSharingNow ? "স্ক্রিন শেয়ার বন্ধ করুন" : "স্ক্রিন শেয়ার করুন";
      sBtn.classList.toggle("btn-brand", isScreenSharingNow);
      sBtn.classList.toggle("btn-primary", !isScreenSharingNow);
    }
  }

  function startCallClock() {
    clearInterval(callClockTimer);
    callDurationSec = 0;
    callClockTimer = setInterval(() => {
      callDurationSec++;
      const mm = String(Math.floor(callDurationSec / 60)).padStart(2, "0");
      const ss = String(callDurationSec % 60).padStart(2, "0");
      const tEl = $("activeCallTimer");
      if (tEl) tEl.textContent = `${mm}:${ss}`;
    }, 1000);
  }

  async function acquireMediaStream(mode) {
    if (!navigator.mediaDevices) {
      throw new Error("এই ব্রাউজার অডিও/ভিডিও বা স্ক্রিন শেয়ারিং সাপোর্ট করে না।");
    }
    if (mode === "screen") {
      if (typeof navigator.mediaDevices.getDisplayMedia !== "function") {
        throw new Error("এই ডিভাইস বা ব্রাউজারে স্ক্রিন শেয়ারিং (getDisplayMedia) সাপোর্ট নেই। ডেস্কটপ Chrome/Edge ব্যবহার করুন।");
      }
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 24 }, audio: true });
      callScreenStream = screenStream;
      isScreenSharingNow = true;
      let micStream = null;
      try { micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false }); } catch {}
      const tracks = [...screenStream.getVideoTracks()];
      if (micStream && micStream.getAudioTracks().length) tracks.push(...micStream.getAudioTracks());
      else if (screenStream.getAudioTracks().length) tracks.push(...screenStream.getAudioTracks());
      const combined = new MediaStream(tracks);
      screenStream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (callIdActive && isScreenSharingNow) toggleScreenShare();
      });
      return combined;
    }
    if (mode === "video") {
      return navigator.mediaDevices.getUserMedia({ audio: true, video: { width: { ideal: 1280 }, height: { ideal: 720 } } });
    }
    return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  }

  function buildPeerConnection(callId) {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pc.onicecandidate = (ev) => {
      if (ev.candidate && callIdActive) {
        api("/api/v1/calls/ice", {
          method: "POST",
          body: JSON.stringify({ callId: callIdActive, candidate: ev.candidate.toJSON() })
        }).catch(() => {});
      }
    };
    pc.ontrack = (ev) => {
      const rv = $("omniRemoteVideo");
      if (rv && ev.streams && ev.streams[0]) {
        rv.srcObject = ev.streams[0];
        const hasVid = ev.streams[0].getVideoTracks().length > 0;
        const ph = $("omniRemotePlaceholder");
        if (ph) ph.style.display = hasVid ? "none" : "flex";
        const wt = $("omniRemoteWaitText");
        if (wt) wt.textContent = `@${callPeerUsername} সংযুক্ত আছেন`;
      }
    };
    pc.onconnectionstatechange = () => {
      const st = pc.connectionState;
      const pill = $("activeCallStatusPill");
      if (pill) {
        if (st === "connected") {
          pill.textContent = isScreenSharingNow ? "সংযুক্ত • স্ক্রিন শেয়ারিং" : "সংযুক্ত";
          const wt = $("omniRemoteWaitText");
          if (wt) wt.textContent = `@${callPeerUsername}-এর সাথে কথা চলছে`;
          if (!callClockTimer) startCallClock();
        } else if (st === "failed" || st === "disconnected") {
          pill.textContent = "পুনঃসংযোগ চেষ্টা চলছে...";
        }
      }
    };
    return pc;
  }

  function openCallDock(peerUsername, mode, statusText) {
    ensureCallUiNodes();
    callPeerUsername = peerUsername || "user";
    $("omniActiveCallDock")?.classList.remove("hidden");
    const lbl = $("activeCallPeerLabel");
    if (lbl) lbl.textContent = `${mode === "screen" ? "স্ক্রিন শেয়ার কল" : mode === "video" ? "ভিডিও কল" : "অডিও কল"} — @${callPeerUsername}`;
    const pill = $("activeCallStatusPill");
    if (pill) pill.textContent = statusText || "রিং হচ্ছে...";
    const av = $("omniRemoteAvatarInitial");
    if (av) av.textContent = callPeerUsername.slice(0, 1).toUpperCase();
    const wt = $("omniRemoteWaitText");
    if (wt) wt.textContent = statusText || "রিং হচ্ছে...";
    const ph = $("omniRemotePlaceholder");
    if (ph) ph.style.display = "flex";
    const lv = $("omniLocalVideo");
    if (lv && callLocalStream) {
      lv.srcObject = callLocalStream;
      lv.style.display = callLocalStream.getVideoTracks().length ? "block" : "none";
    }
    updateCallButtonsUi();
  }

  async function startCall(mode = "audio") {
    if (!root.state?.user) {
      toast("কল করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    if (!activeConvId || !activePeer) {
      return toast("আগে একজন ইউজারের সাথে চ্যাট ওপেন করুন।");
    }
    if (callIdActive) return toast("ইতিমধ্যে একটি কল চালু আছে।");

    try {
      callModeActive = mode;
      callIsCaller = true;
      callAppliedIceCount = 0;
      callRemoteAnswerApplied = false;
      micMuted = false;
      camMuted = mode === "audio";
      isScreenSharingNow = mode === "screen";

      callLocalStream = await acquireMediaStream(mode);
      openCallDock(activePeer.username, mode, "রিং হচ্ছে...");

      callPc = buildPeerConnection("");
      callLocalStream.getTracks().forEach((t) => callPc.addTrack(t, callLocalStream));

      const offer = await callPc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: true });
      await callPc.setLocalDescription(offer);

      const res = await api("/api/v1/calls/start", {
        method: "POST",
        body: JSON.stringify({
          conversationId: activeConvId,
          callMode: mode,
          offerSdp: JSON.stringify(offer)
        })
      });
      callIdActive = res.callId;
      toast(`@${activePeer.username}-কে ${mode === "screen" ? "স্ক্রিন শেয়ারিং " : mode === "video" ? "ভিডিও " : "অডিও "}কল পাঠানো হয়েছে...`);
    } catch (e) {
      cleanupCallLocal();
      toast(`কল শুরু করা যায়নি: ${e.message}`);
    }
  }

  async function answerIncomingCall() {
    if (!incomingRingCall) return;
    const inc = incomingRingCall;
    incomingRingCall = null;
    $("omniIncomingCallBanner")?.classList.add("hidden");

    try {
      callIdActive = inc.callId;
      callModeActive = inc.callMode || "audio";
      callIsCaller = false;
      callAppliedIceCount = 0;
      callRemoteAnswerApplied = true;
      micMuted = false;
      camMuted = callModeActive === "audio";
      isScreenSharingNow = false;

      // Callee joins with video if video call, otherwise audio (can enable screen share anytime!)
      try {
        callLocalStream = await acquireMediaStream(callModeActive === "video" ? "video" : "audio");
      } catch {
        callLocalStream = await acquireMediaStream("audio");
      }

      openCallDock(inc.callerUsername, callModeActive, "সংযোগ হচ্ছে...");
      callPc = buildPeerConnection(callIdActive);
      callLocalStream.getTracks().forEach((t) => callPc.addTrack(t, callLocalStream));

      const remoteOffer = JSON.parse(inc.offerSdp);
      await callPc.setRemoteDescription(new RTCSessionDescription(remoteOffer));

      for (const c of inc.callerIce || []) {
        try { await callPc.addIceCandidate(new RTCIceCandidate(c)); callAppliedIceCount++; } catch {}
      }

      const answer = await callPc.createAnswer();
      await callPc.setLocalDescription(answer);

      await api("/api/v1/calls/answer", {
        method: "POST",
        body: JSON.stringify({ callId: callIdActive, answerSdp: JSON.stringify(answer) })
      });
      startCallClock();
    } catch (e) {
      cleanupCallLocal();
      toast(`কল রিসিভ করতে সমস্যা: ${e.message}`);
    }
  }

  async function declineIncomingCall() {
    if (!incomingRingCall) return;
    const cid = incomingRingCall.callId;
    incomingRingCall = null;
    $("omniIncomingCallBanner")?.classList.add("hidden");
    await api("/api/v1/calls/end", { method: "POST", body: JSON.stringify({ callId: cid, action: "DECLINE" }) }).catch(() => {});
  }

  async function toggleMic() {
    if (!callLocalStream) return;
    micMuted = !micMuted;
    callLocalStream.getAudioTracks().forEach((t) => { t.enabled = !micMuted; });
    updateCallButtonsUi();
  }

  async function toggleCam() {
    if (!callLocalStream) return;
    const vTracks = callLocalStream.getVideoTracks();
    if (vTracks.length) {
      camMuted = !camMuted;
      vTracks.forEach((t) => { t.enabled = !camMuted; });
    } else {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const vt = camStream.getVideoTracks()[0];
        if (vt && callPc) {
          callLocalStream.addTrack(vt);
          callPc.addTrack(vt, callLocalStream);
          camMuted = false;
          const lv = $("omniLocalVideo");
          if (lv) { lv.srcObject = callLocalStream; lv.style.display = "block"; }
        }
      } catch {
        toast("ক্যামেরা চালু করা যায়নি।");
      }
    }
    updateCallButtonsUi();
  }

  async function toggleScreenShare() {
    if (!callPc || !callIdActive) return;
    if (!isScreenSharingNow) {
      if (typeof navigator.mediaDevices?.getDisplayMedia !== "function") {
        return toast("এই ব্রাউজারে স্ক্রিন শেয়ারিং সাপোর্ট নেই।");
      }
      try {
        const scr = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 24 }, audio: false });
        const screenTrack = scr.getVideoTracks()[0];
        callScreenStream = scr;
        isScreenSharingNow = true;
        const sender = callPc.getSenders().find((s) => s.track && s.track.kind === "video");
        if (sender) {
          await sender.replaceTrack(screenTrack);
        } else {
          callPc.addTrack(screenTrack, scr);
        }
        const lv = $("omniLocalVideo");
        if (lv) { lv.srcObject = scr; lv.style.display = "block"; }
        screenTrack.onended = () => { if (isScreenSharingNow) toggleScreenShare(); };
        api("/api/v1/calls/end", { method: "POST", body: JSON.stringify({ callId: callIdActive, action: "SCREEN_TOGGLE", screenSharing: true }) }).catch(() => {});
        toast("স্ক্রিন শেয়ারিং চালু হয়েছে!");
      } catch (e) {
        toast(`স্ক্রিন শেয়ার বাতিল বা ত্রুটি: ${e.message}`);
      }
    } else {
      isScreenSharingNow = false;
      if (callScreenStream) {
        callScreenStream.getTracks().forEach((t) => t.stop());
        callScreenStream = null;
      }
      const camTrack = callLocalStream?.getVideoTracks().find((t) => t.readyState === "live");
      const sender = callPc.getSenders().find((s) => s.track && s.track.kind === "video");
      if (sender && camTrack) await sender.replaceTrack(camTrack).catch(() => {});
      const lv = $("omniLocalVideo");
      if (lv) {
        lv.srcObject = callLocalStream;
        lv.style.display = camTrack ? "block" : "none";
      }
      api("/api/v1/calls/end", { method: "POST", body: JSON.stringify({ callId: callIdActive, action: "SCREEN_TOGGLE", screenSharing: false }) }).catch(() => {});
      toast("স্ক্রিন শেয়ারিং বন্ধ হয়েছে।");
    }
    updateCallButtonsUi();
  }

  function toggleCallFullscreen() {
    const stage = $("activeCallStage");
    if (!stage) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen?.().catch(() => {});
  }

  function cleanupCallLocal() {
    clearInterval(callClockTimer);
    callClockTimer = null;
    if (callPc) {
      try { callPc.close(); } catch {}
      callPc = null;
    }
    if (callLocalStream) {
      callLocalStream.getTracks().forEach((t) => t.stop());
      callLocalStream = null;
    }
    if (callScreenStream) {
      callScreenStream.getTracks().forEach((t) => t.stop());
      callScreenStream = null;
    }
    const rv = $("omniRemoteVideo");
    const lv = $("omniLocalVideo");
    if (rv) rv.srcObject = null;
    if (lv) lv.srcObject = null;
    $("omniActiveCallDock")?.classList.add("hidden");
    callIdActive = "";
    callRemoteAnswerApplied = false;
    callAppliedIceCount = 0;
    isScreenSharingNow = false;
  }

  async function hangUpCall() {
    const cid = callIdActive;
    cleanupCallLocal();
    if (cid) {
      await api("/api/v1/calls/end", { method: "POST", body: JSON.stringify({ callId: cid, action: "END" }) }).catch(() => {});
    }
    toast("কল শেষ হয়েছে।");
  }

  async function pollCallSignals() {
    if (!root.state?.user || navigator.onLine === false) return;
    try {
      const q = callIdActive ? `?callId=${encodeURIComponent(callIdActive)}` : "";
      const data = await api(`/api/v1/calls/poll${q}`);

      // Handle active call signaling updates
      if (callIdActive && data.active) {
        const a = data.active;
        if (a.status === "ENDED" || a.status === "DECLINED") {
          toast(a.status === "DECLINED" ? "অপর প্রান্ত কল কেটে দিয়েছেন।" : "কল শেষ হয়েছে।");
          cleanupCallLocal();
          return;
        }
        if (callIsCaller && a.answerSdp && !callRemoteAnswerApplied && callPc) {
          callRemoteAnswerApplied = true;
          await callPc.setRemoteDescription(new RTCSessionDescription(JSON.parse(a.answerSdp)));
          const pill = $("activeCallStatusPill");
          if (pill) pill.textContent = isScreenSharingNow ? "সংযুক্ত • স্ক্রিন শেয়ারিং" : "সংযুক্ত";
          startCallClock();
        }
        const remoteIce = callIsCaller ? a.calleeIce : a.callerIce;
        if (callPc && callPc.remoteDescription && Array.isArray(remoteIce) && remoteIce.length > callAppliedIceCount) {
          for (let i = callAppliedIceCount; i < remoteIce.length; i++) {
            try { await callPc.addIceCandidate(new RTCIceCandidate(remoteIce[i])); } catch {}
          }
          callAppliedIceCount = remoteIce.length;
        }
        if (a.screenSharing) {
          const pill = $("activeCallStatusPill");
          if (pill) pill.textContent = "সংযুক্ত • স্ক্রিন শেয়ারিং চলছে";
        }
      }

      // Handle incoming ringing call when not currently in a call
      if (!callIdActive && data.incoming) {
        ensureCallUiNodes();
        const isNewRing = !incomingRingCall || incomingRingCall.callId !== data.incoming.callId;
        incomingRingCall = data.incoming;
        const mLabel = incomingRingCall.callMode === "screen" ? "স্ক্রিন শেয়ারিং কল" : incomingRingCall.callMode === "video" ? "ভিডিও কল" : "অডিও কল";
        const tEl = $("incCallTitle");
        const sEl = $("incCallSubtitle");
        const bEl = $("incCallModeBadge");
        if (tEl) tEl.textContent = `@${incomingRingCall.callerUsername} কল করছেন`;
        if (sEl) sEl.textContent = `${mLabel} — রিসিভ করে কথা বলুন`;
        if (bEl) bEl.textContent = mLabel;
        $("omniIncomingCallBanner")?.classList.remove("hidden");
        if (isNewRing) {
          playSoftChime("ring");
          showDesktopNotification(`ইনকামিং ${mLabel}`, `@${incomingRingCall.callerUsername} আপনাকে কল করছেন`);
        }
      } else if (!data.incoming && incomingRingCall) {
        incomingRingCall = null;
        $("omniIncomingCallBanner")?.classList.add("hidden");
      }
    } catch {}
  }

  function switchLeftPane(pane) {
    const isInbox = pane !== "contacts";
    $("msgInboxList")?.classList.toggle("hidden", !isInbox);
    $("msgContactsPane")?.classList.toggle("hidden", isInbox);
    $("msgTabInboxBtn")?.classList.toggle("btn-brand", isInbox);
    $("msgTabInboxBtn")?.classList.toggle("btn-outline", !isInbox);
    $("msgTabContactsBtn")?.classList.toggle("btn-brand", !isInbox);
    $("msgTabContactsBtn")?.classList.toggle("btn-outline", isInbox);
  }

  function quickFillMessage(text) {
    if ($("msgComposeInput")) {
      $("msgComposeInput").value = text;
      $("msgComposeInput").focus();
    }
  }

  function startLivePolling() {
    clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      if (document.hidden || !root.state?.user) return;
      const tab = $("tab-messages");
      if (tab && tab.classList.contains("active")) {
        if (activeConvId) loadThread(activeConvId, true);
        else loadContactsAndInbox(true);
      } else {
        refreshUnreadBadge();
      }
    }, 3000);

    clearInterval(callPollTimer);
    callPollTimer = setInterval(() => {
      if (!root.state?.user) return;
      if (callIdActive || !document.hidden) pollCallSignals();
    }, 2200);
  }

  function init() {
    $("msgSendBtn")?.addEventListener("click", sendMessage);
    $("msgAttachBtn")?.addEventListener("click", () => $("msgAttachInput")?.click());
    $("msgAttachInput")?.addEventListener("change", handleAttachmentPick);
    $("msgComposeInput")?.addEventListener("input", pingTyping);
    $("msgComposeInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    $("msgTabInboxBtn")?.addEventListener("click", () => switchLeftPane("inbox"));
    $("msgTabContactsBtn")?.addEventListener("click", () => {
      switchLeftPane("contacts");
      loadContactsAndInbox(true);
    });
    $("msgSearchInput")?.addEventListener("input", () => {
      renderConversationsList();
      renderContactsList();
    });
    document.querySelectorAll("[data-msg-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        contactRoleFilter = btn.getAttribute("data-msg-role") || "ALL";
        document.querySelectorAll("[data-msg-role]").forEach((b) => {
          b.classList.toggle("btn-brand", b === btn);
          b.classList.toggle("btn-outline", b !== btn);
        });
        renderContactsList();
      });
    });

    document.querySelectorAll('[data-tab="messages"], [data-nav-tab="messages"], [data-tb-tab="messages"]').forEach((btn) => {
      btn.addEventListener("click", () => setTimeout(() => loadContactsAndInbox(false), 120));
    });

    renderStatusBar(navigator.onLine !== false);
    startLivePolling();
    setTimeout(() => {
      loadContactsAndInbox(true);
      sendPresenceHeartbeat();
    }, 700);
    setInterval(sendPresenceHeartbeat, 45000);
    root.addEventListener("online", () => {
      toast("ইন্টারনেট পুনরায় সংযুক্ত হয়েছে।");
      renderStatusBar(true);
      loadContactsAndInbox(true);
    });
    root.addEventListener("offline", () => {
      renderStatusBar(false);
    });
  }

  root.contactMarketplaceUser = startChatWith;
  root.OmniMessaging = {
    init,
    refresh: () => loadContactsAndInbox(false),
    openConversation: (cid) => loadThread(cid, false),
    startChatWith,
    sendMessage,
    acceptOffer,
    clearAttachment: clearPendingAttachment,
    quickFillMessage,
    switchLeftPane,
    toggleFollow,
    pingNetwork: runNetworkSpeedPing,
    enableAlerts: enablePushAlerts,
    startCall,
    toggleMic,
    toggleCam,
    toggleScreenShare,
    toggleCallFullscreen,
    hangUpCall
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
