/**
 * ============================================================================
 * OMNIWORK — ADVANCED MULTI-AGENT HERMES AI STUDIO (v23.0)
 * - 6 Specialist AI Agent Personas (Architect/Coder, Fiverr Gig Master,
 *   Upwork Proposal Closer, Growth Strategist, Security/DNS Auditor, Translator/Mail)
 * - Live Cloudflare D1-Aware Backend AI (/api/v1/ai/chat) + Optional Gemini/Groq/OpenAI/OpenRouter Key
 * - Voice Input (Web Speech API bn-BD / en-US / ar-SA / hi-IN) & Voice Read-Aloud (TTS)
 * - Markdown + Syntax Code Block Renderer + 1-Click Copy + 1-Click Publish Gig / Send Email / Save Doc!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const AI_KEY_STORAGE = "omniwork_ai_user_key_v23";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activePersona = "architect";
  let chatHistory = [];
  let lastReplyText = "";
  let lastSuggestedGig = null;
  let lastSuggestedEmail = null;
  let recognition = null;

  function renderMarkdownLight(md) {
    const safe = esc(md || "");
    const withCode = safe.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      return `<div style="margin:8px 0;border:1px solid var(--border);border-radius:10px;overflow:hidden;">` +
        `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 10px;background:rgba(99,102,241,0.14);font-size:11px;">` +
        `<span class="mono">${lang || "code"}</span>` +
        `<button class="btn btn-outline btn-sm" style="padding:1px 8px;font-size:11px;" type="button" onclick="OmniAiPro.copyLastCode(this)">📋 Copy</button></div>` +
        `<pre class="code-box" style="margin:0;border:none;border-radius:0;overflow:auto;">${code}</pre></div>`;
    });
    return withCode
      .replace(/^###\s+(.*)$/gm, '<h4 style="margin:8px 0 4px;color:var(--brand);">$1</h4>')
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br/>");
  }

  function selectPersona(key) {
    activePersona = key;
    document.querySelectorAll("[data-ai-persona]").forEach((b) => {
      b.classList.toggle("btn-brand", b.dataset.aiPersona === key);
      b.classList.toggle("btn-outline", b.dataset.aiPersona !== key);
    });
    toast(`🪽 AI এজেন্ট মোড: ${key.toUpperCase()}`);
  }

  function appendBubble(role, htmlContent, engineLabel = "") {
    const box = $("aiProMessagesBox");
    if (!box) return;
    const isUser = role === "user";
    const div = document.createElement("div");
    div.className = "panel";
    div.style.padding = "12px 14px";
    div.style.borderColor = isUser ? "var(--border)" : "var(--brand)";
    div.style.background = isUser ? "var(--surface-2)" : "var(--surface)";
    div.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:11.5px;">` +
      `<strong>${isUser ? "👤 আপনি" : "🪽 হারমাস প্রো AI"}</strong>` +
      `<span class="muted">${esc(engineLabel || new Date().toLocaleTimeString("bn-BD"))}</span></div>` +
      `<div style="font-size:13.5px;line-height:1.65;">${htmlContent}</div>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  async function sendAiPrompt(customPrompt) {
    const inp = $("aiProPromptInput");
    const prompt = (customPrompt || inp?.value || "").trim();
    if (!prompt) return toast("⚠️ AI-কে একটি প্রশ্ন বা নির্দেশনা লিখুন।");
    if (inp && !customPrompt) inp.value = "";

    const provider = $("aiProProviderSelect")?.value || "auto";
    const apiKey = ($("aiProApiKeyInput")?.value || "").trim();
    if (apiKey) try { sessionStorage.setItem(AI_KEY_STORAGE, apiKey); } catch {}
    const lang = root.OmniI18n?.getLang?.() || "bn";
    const btn = $("aiProSendBtn");

    appendBubble("user", esc(prompt));
    if (btn) { btn.disabled = true; btn.textContent = "⏳ AI চিন্তা করছে..."; }

    try {
      const res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, persona: activePersona, lang, provider, apiKey, history: chatHistory.slice(-6) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      lastReplyText = data.reply || "";
      lastSuggestedGig = data.suggestedGig || null;
      lastSuggestedEmail = data.suggestedEmail || null;
      chatHistory.push({ role: "user", text: prompt }, { role: "assistant", text: lastReplyText });
      if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);

      appendBubble("assistant", renderMarkdownLight(lastReplyText), data.engine || "Hermes Edge AI");
      if ($("aiProActionBridges")) $("aiProActionBridges").classList.remove("hidden");
      root.OmniActivity?.log?.("AI", `🪽 হারমাস AI (${activePersona})`, prompt.slice(0, 80));
    } catch (e) {
      appendBubble("assistant", `<span style="color:var(--danger);">⚠️ ${esc(e.message)}</span>`, "Error");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🚀 AI-কে পাঠাও"; }
    }
  }

  function toggleVoiceMic() {
    const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) return toast("⚠️ এই ব্রাউজারে ভয়েস ইনপুট সাপোর্ট নেই (Chrome/Edge ব্যবহার করুন)।");
    if (recognition) {
      recognition.stop();
      recognition = null;
      if ($("aiProMicBtn")) $("aiProMicBtn").textContent = "🎤 ভয়েস";
      return;
    }
    recognition = new SR();
    recognition.lang = root.OmniI18n?.getSpeechLocale?.() || "bn-BD";
    recognition.interimResults = false;
    recognition.onstart = () => {
      if ($("aiProMicBtn")) $("aiProMicBtn").textContent = "🔴 শুনছি...";
      toast(`🎤 কথা বলুন (${recognition.lang})...`);
    };
    recognition.onresult = (ev) => {
      const txt = ev.results?.[0]?.[0]?.transcript || "";
      if (txt && $("aiProPromptInput")) {
        $("aiProPromptInput").value = txt;
        toast(`🎤 শোনা হয়েছে: ${txt}`);
      }
    };
    recognition.onend = () => {
      recognition = null;
      if ($("aiProMicBtn")) $("aiProMicBtn").textContent = "🎤 ভয়েস";
    };
    recognition.start();
  }

  function speakLastReply() {
    if (!lastReplyText || !root.speechSynthesis) return toast("আগে AI থেকে একটি উত্তর নিন।");
    root.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(lastReplyText.replace(/[#*`]/g, "").slice(0, 600));
    u.lang = root.OmniI18n?.getSpeechLocale?.() || "bn-BD";
    root.speechSynthesis.speak(u);
    toast("🔊 AI উত্তর পড়ে শোনাচ্ছে...");
  }

  function bridgeToGig() {
    if (!root.state?.user) return root.openAuthModal?.("login");
    const g = lastSuggestedGig || {
      title: "প্রফেশনাল ফুল-স্ট্যাক ওয়েব ও AI অটোমেশন সার্ভিস",
      category: "Web Development",
      description: lastReplyText.slice(0, 400),
      deliveryDays: 3,
      basicUsd: 25,
      standardUsd: 65,
      premiumUsd: 145
    };
    if ($("newGigTitle")) $("newGigTitle").value = g.title;
    if ($("newGigDesc")) $("newGigDesc").value = g.description;
    if ($("newGigDays")) $("newGigDays").value = String(g.deliveryDays || 3);
    if ($("newGigBasic")) $("newGigBasic").value = String(g.basicUsd || 25);
    if ($("newGigStd")) $("newGigStd").value = String(g.standardUsd || 65);
    if ($("newGigPro")) $("newGigPro").value = String(g.premiumUsd || 145);
    $("gigModal")?.classList.remove("hidden");
    toast("🛍️ AI গিগ ডেটা ফর্মে বসানো হয়েছে — এখনই পাবলিশ করুন!");
  }

  function bridgeToEmail() {
    root.switchTab?.("messages");
    setTimeout(() => {
      if ($("mailSendSubject")) $("mailSendSubject").value = lastSuggestedEmail?.subject || "💼 OmniWork AI প্রজেক্ট প্রস্তাবনা";
      if ($("mailSendBody")) $("mailSendBody").value = lastSuggestedEmail?.body || lastReplyText.replace(/[#*`]/g, "");
      $("emailAutomationHubPanel")?.scrollIntoView({ behavior: "smooth" });
      toast("📧 AI লেখা ইমেইল সেন্ডারে বসানো হয়েছে!");
    }, 100);
  }

  function bridgeToDocument() {
    root.switchTab?.("documents");
    setTimeout(() => {
      if ($("docTitleInput")) $("docTitleInput").value = `AI Generated Document (${new Date().toLocaleDateString("bn-BD")})`;
      if ($("docTextInput")) $("docTextInput").value = lastReplyText;
      toast("📄 AI উত্তর ডকুমেন্ট আপলোড ফর্মে বসানো হয়েছে!");
    }, 100);
  }

  function copyLastCode(btnEl) {
    const pre = btnEl?.parentElement?.nextElementSibling;
    const txt = pre ? pre.textContent : lastReplyText;
    navigator.clipboard?.writeText(txt || "").catch(() => {});
    toast("📋 কোড কপি হয়েছে!");
  }

  function init() {
    try {
      const savedKey = sessionStorage.getItem(AI_KEY_STORAGE) || "";
      if (savedKey && $("aiProApiKeyInput")) $("aiProApiKeyInput").value = savedKey;
    } catch {}
    document.querySelectorAll("[data-ai-persona]").forEach((btn) => {
      btn.addEventListener("click", () => selectPersona(btn.dataset.aiPersona));
    });
    $("aiProSendBtn")?.addEventListener("click", () => sendAiPrompt());
    $("aiProPromptInput")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAiPrompt(); }
    });
    $("aiProMicBtn")?.addEventListener("click", toggleVoiceMic);
    $("aiProSpeakBtn")?.addEventListener("click", speakLastReply);
    $("aiProBridgeGigBtn")?.addEventListener("click", bridgeToGig);
    $("aiProBridgeMailBtn")?.addEventListener("click", bridgeToEmail);
    $("aiProBridgeDocBtn")?.addEventListener("click", bridgeToDocument);
    $("aiProClearBtn")?.addEventListener("click", () => {
      chatHistory = [];
      if ($("aiProMessagesBox")) $("aiProMessagesBox").innerHTML = "";
      toast("🧹 AI চ্যাট পরিষ্কার করা হয়েছে।");
    });
  }

  root.OmniAiPro = {
    selectPersona,
    send: sendAiPrompt,
    toggleVoiceMic,
    speakLastReply,
    copyLastCode
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
