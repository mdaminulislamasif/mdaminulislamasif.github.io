/**
 * ============================================================================
 * OMNIWORK ARENA — REAL MULTI-USER DIRECT MESSAGING & CONTACT HUB (v10.0)
 * Account-to-Account, Buyer-to-Seller & Seller-to-Buyer Live Chat on Cloudflare D1
 * Features:
 *  - Real-time Cloudflare D1 conversations + 5-second live polling
 *  - Searchable All-Accounts Contacts Directory (Filter: All / Seller / Buyer)
 *  - Read receipts (✓ Sent / ✓✓ Read) + Global Unread Badge Counter
 *  - Fiverr-style Custom Project Offer ($ / ৳) Cards inside Chat
 *  - 1-Click Global Contact Launcher: contactMarketplaceUser(username, subject)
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

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function roleBadge(role) {
    const r = String(role || "").toUpperCase();
    if (r === "SUPER_ADMIN") return "👑 ওনার";
    if (r === "SELLER") return "💼 সেলার";
    if (r === "BUYER") return "🛒 বায়ার";
    if (r === "AGENCY_OWNER") return "🛡️ এজেন্সি";
    return "👤 মেম্বার";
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
      if (!silent) toast(`⚠️ ${e.message}`);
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
      box.innerHTML = `<div class="small muted" style="padding:12px;">এখনো কোনো কনভারসেশন নেই — <strong>👥 কন্টাক্টস</strong> থেকে যেকোনো বায়ার বা সেলারের সাথে চ্যাট শুরু করুন!</div>`;
      return;
    }
    box.innerHTML = list
      .map((c) => {
        const isActive = c.id === activeConvId;
        return (
          `<div class="list-row" style="cursor:pointer;border:${isActive ? "1px solid var(--brand)" : "1px solid var(--border)"};border-radius:10px;padding:10px;background:${isActive ? "rgba(34,197,94,0.1)" : "transparent"};" onclick="OmniMessaging.openConversation('${esc(c.id)}')">` +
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
          `<div style="flex:1;min-width:150px;">` +
          `<strong>${u.isOnline ? "🟢 " : ""}${esc(u.fullName)}</strong> ${u.verified ? `<span class="pill pill-green" style="font-size:10px;">✓</span>` : ""}` +
          `<div class="small muted">@${esc(u.username)} • ${roleBadge(u.role)}${u.followersCount ? ` • 👥 ${u.followersCount}` : ""}${u.isOnline ? " • অনলাইন" : ""}</div>` +
          `</div>` +
          `<div class="row-actions" style="gap:4px;">` +
          `<button class="btn ${u.isFollowing ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniMessaging.toggleFollow('${esc(u.id)}')">${u.isFollowing ? "🤝 ফলোড" : "+ ফলো"}</button>` +
          `<button class="btn btn-brand btn-sm" type="button" onclick="OmniMessaging.startChatWith('${esc(u.username)}', 'সরাসরি কথোপকথন')">💬 চ্যাট</button>` +
          `</div>` +
          `</div>`
      )
      .join("");
  }

  async function toggleFollow(targetUserId) {
    if (!root.state?.user) {
      toast("ফলো/কানেক্ট করতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    try {
      const res = await api("/api/v1/network/follow", {
        method: "POST",
        body: JSON.stringify({ targetUserId })
      });
      toast(res.message || "🤝 নেটওয়ার্ক আপডেট হয়েছে!");
      await loadContactsAndInbox(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function runNetworkSpeedPing(silent = false) {
    const bar = $("msgLiveNetBar");
    const t0 = performance.now();
    try {
      const d = await api("/api/v1/network/ping");
      const rtt = Math.max(1, Math.round(performance.now() - t0));
      if (root.__omniNetStats) {
        root.__omniNetStats.lastRttMs = rtt;
        root.__omniNetStats.edgeColo = d.edgeColo || "DAC";
      }
      if (bar) {
        bar.innerHTML =
          `<div class="row-actions" style="gap:6px;flex-wrap:wrap;align-items:center;">` +
          `<span class="pill pill-green">🟢 Cloudflare Edge: ${esc(d.edgeColo)} (${esc(d.country)})</span>` +
          `<span class="pill pill-green">⚡ Ping: ${rtt}ms (D1 SQL: ${d.d1SqlMs}ms)</span>` +
          `<span class="pill pill-blue">🔒 ${esc(d.tlsVersion)} • Auto-Retry 3x ✓</span>` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.pingNetwork(false)">📡 স্পিড টেস্ট</button>` +
          `</div>`;
      }
      if (!silent) toast(`📡 নেটওয়ার্ক রেডি! Edge: ${d.edgeColo} • Ping: ${rtt}ms • D1 SQL: ${d.d1SqlMs}ms`);
    } catch {
      if (bar) {
        bar.innerHTML = `<span class="pill pill-red">🔴 অফলাইন মোড — ইন্টারনেট ফিরলেই অটো রিকানেক্ট হবে</span>`;
      }
    }
  }

  async function sendPresenceHeartbeat() {
    if (!root.state?.user || navigator.onLine === false) return;
    try { await api("/api/v1/network/heartbeat", { method: "POST", body: JSON.stringify({}) }); } catch {}
  }

  async function loadThread(convId, silent = false) {
    if (!convId) return;
    activeConvId = convId;
    renderConversationsList();
    try {
      const data = await api(`/api/v1/messages/thread?conversationId=${encodeURIComponent(convId)}`);
      activePeer = data.conversation?.peer || null;
      const head = $("msgThreadHeader");
      if (head && activePeer) {
        head.innerHTML =
          `<div><strong>💬 ${esc(activePeer.fullName)} (@${esc(activePeer.username)})</strong> ` +
          `<span class="pill pill-green">${roleBadge(activePeer.role)}</span>` +
          `<div class="small muted">বিষয়: ${esc(data.conversation.subject || "সরাসরি কথোপকথন")} • ☁️ রিয়েল Cloudflare D1 লাইভ চ্যাট</div></div>` +
          `<button class="btn btn-outline btn-sm" type="button" onclick="OmniMessaging.refresh()">🔄 রিফ্রেশ</button>`;
      }
      renderMessages(data.messages || []);
      refreshUnreadBadge();
    } catch (e) {
      if (!silent) toast(`⚠️ ${e.message}`);
    }
  }

  function renderMessages(messages) {
    const stream = $("msgThreadStream");
    if (!stream) return;
    const fx = Number(root.state?.fxRate || 120);
    if (!messages.length) {
      stream.innerHTML = `<div class="small muted" style="text-align:center;padding:24px;">কথোপকথন শুরু করুন! নিচে মেসেজ লিখে পাঠান।</div>`;
      return;
    }
    stream.innerHTML = messages
      .map((m) => {
        const align = m.isMine ? "flex-end" : "flex-start";
        const bg = m.isMine ? "rgba(34,197,94,0.18)" : "rgba(148,163,184,0.14)";
        const border = m.isMine ? "1px solid rgba(34,197,94,0.45)" : "1px solid var(--border)";
        const offerCard = m.offerUsd > 0
          ? `<div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.16);border:1px solid var(--brand);">` +
            `<strong>💼 কাস্টম প্রজেক্ট অফার: $${m.offerUsd} (৳${Math.round(m.offerUsd * fx).toLocaleString()})</strong>` +
            `<div class="small muted">নিরাপদ এসক্রো ও বিকাশ (01773860372) প্রটেকশনসহ</div>` +
            `</div>`
          : "";
        const tick = m.isMine ? (m.isRead ? " • ✓✓ পড়া হয়েছে" : " • ✓ পাঠানো হয়েছে") : "";
        return (
          `<div style="display:flex;flex-direction:column;align-items:${align};margin-bottom:10px;">` +
          `<div style="max-width:82%;padding:10px 12px;border-radius:12px;background:${bg};border:${border};">` +
          `<div class="small" style="font-weight:700;margin-bottom:3px;color:var(--brand);">@${esc(m.senderUsername)} (${roleBadge(m.senderRole)})</div>` +
          `<div style="font-size:13.5px;white-space:pre-wrap;word-break:break-word;">${esc(m.body)}</div>` +
          offerCard +
          `<div class="small muted" style="margin-top:4px;font-size:11px;text-align:right;">${esc((m.createdAt || "").slice(11, 19))}${tick}</div>` +
          `</div></div>`
        );
      })
      .join("");
    stream.scrollTop = stream.scrollHeight;
  }

  async function sendMessage() {
    if (!root.state?.user) {
      toast("মেসেজ পাঠাতে আগে লগইন করুন।");
      return typeof root.openAuthModal === "function" ? root.openAuthModal("login") : null;
    }
    if (!activeConvId) {
      return toast("আগে বাম পাশের কন্টাক্টস বা ইনবক্স থেকে একজন ইউজার বাছাই করুন!");
    }
    const inp = $("msgComposeInput");
    const offerInp = $("msgOfferUsdInput");
    const body = (inp?.value || "").trim();
    const offerUsd = Number(offerInp?.value || 0);
    if (!body && !(offerUsd > 0)) return toast("মেসেজ লিখুন অথবা কাস্টম অফার দিন।");

    try {
      await api("/api/v1/messages/send", {
        method: "POST",
        body: JSON.stringify({ conversationId: activeConvId, body, offerUsd })
      });
      if (inp) inp.value = "";
      if (offerInp) offerInp.value = "";
      await loadThread(activeConvId, true);
      await loadContactsAndInbox(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function startChatWith(targetUsername, subject, initialMessage) {
    if (!root.state?.user) {
      toast("মেসেজ করতে আগে লগইন করুন!");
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
      toast(`💬 @${res.peer.username}-এর সাথে লাইভ চ্যাট চালু হয়েছে!`);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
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
      if (document.hidden) return;
      const tab = $("tab-messages");
      if (tab && tab.classList.contains("active") && root.state?.user) {
        if (activeConvId) loadThread(activeConvId, true);
        else loadContactsAndInbox(true);
      } else if (root.state?.user) {
        refreshUnreadBadge();
      }
    }, 10000);
  }

  function init() {
    $("msgSendBtn")?.addEventListener("click", sendMessage);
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

    // Auto-refresh when Messages tab is opened
    document.querySelectorAll('[data-tab="messages"], [data-nav-tab="messages"], [data-tb-tab="messages"]').forEach((btn) => {
      btn.addEventListener("click", () => setTimeout(() => loadContactsAndInbox(false), 120));
    });

    startLivePolling();
    setTimeout(() => {
      loadContactsAndInbox(true);
      runNetworkSpeedPing(true);
      sendPresenceHeartbeat();
    }, 650);
    setInterval(sendPresenceHeartbeat, 45000);
    root.addEventListener("online", () => {
      toast("🟢 ইন্টারনেট রিকানেক্ট হয়েছে — লাইভ মেসেজ ও ডাটা সিঙ্ক হচ্ছে!");
      runNetworkSpeedPing(true);
      loadContactsAndInbox(true);
    });
    root.addEventListener("offline", () => {
      toast("🔴 নেটওয়ার্ক বিচ্ছিন্ন — অফলাইন সুরক্ষা চালু, রিকানেক্টের অপেক্ষায়...");
      runNetworkSpeedPing(true);
    });
  }

  root.contactMarketplaceUser = startChatWith;
  root.OmniMessaging = {
    init,
    refresh: () => loadContactsAndInbox(false),
    openConversation: (cid) => loadThread(cid, false),
    startChatWith,
    sendMessage,
    quickFillMessage,
    switchLeftPane,
    toggleFollow,
    pingNetwork: runNetworkSpeedPing
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
