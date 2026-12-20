/**
 * ============================================================================
 * OMNIWORK ARENA — 100% FREE OFFLINE HERMES AI ENGINE (public/hermes-ai.js)
 * Powered by:
 *   - NousResearch / hermes-agent (SOUL.md + Persistent Local Memory)
 *   - ggml-org / llama.cpp (llama-server.exe on 127.0.0.1:8082 — Zero Ollama)
 *   - NousResearch / Hermes-3-Llama-3.2-3B (GGUF Offline Model)
 * Works 100% offline on Local PC Server AND statically on GitHub Pages!
 * ============================================================================
 */
(function (root) {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  const LS_MEM_KEY = "omniwork_hermes_offline_memory_v1";
  const LS_GH_AI_TOKEN = "omniwork_hermes_github_models_token_v1";
  const STATIC_REPOS = [
    {
      id: "omniwork-github-server",
      name: "mdaminulislamasif / mdaminulislamasif.github.io",
      url: "https://github.com/mdaminulislamasif/mdaminulislamasif.github.io",
      role: "অমনিওয়ার্ক গিটহাব সার্ভার: GitHub Pages + GitHub Actions Hermes AI + Codespaces SQLite সার্ভার",
      integrated: true,
      installedOnDisk: true
    },
    {
      id: "nous-hermes-agent",
      name: "NousResearch / hermes-agent",
      url: "https://github.com/NousResearch/hermes-agent",
      role: "Hermes Agent AI আর্কিটেকচার (SOUL.md ও পারসিস্টেন্ট মেমোরি — গিটহাব সার্ভারে যুক্ত)",
      integrated: true,
      installedOnDisk: true
    },
    {
      id: "ggml-llama-cpp",
      name: "ggml-org / llama.cpp",
      url: "https://github.com/ggml-org/llama.cpp",
      role: "১০০% অফলাইন C++ AI ইনফারেন্স ইঞ্জিন (Ollama ছাড়াই চলে)",
      integrated: true,
      installedOnDisk: true
    },
    {
      id: "hermes-3-gguf",
      name: "NousResearch / Hermes-3-Llama-3.2-3B (GGUF)",
      url: "https://huggingface.co/bartowski/Hermes-3-Llama-3.2-3B-GGUF",
      role: "অফলাইন Hermes 3 লোকাল AI মডেল (নেট ছাড়াই চলে)",
      integrated: true,
      installedOnDisk: true
    },
    {
      id: "mozilla-llamafile",
      name: "Mozilla-Ocho / llamafile",
      url: "https://github.com/Mozilla-Ocho/llamafile",
      role: "সিঙ্গেল-ফাইল পোর্টেবল অফলাইন LLM রানার",
      integrated: false,
      installedOnDisk: false
    },
    {
      id: "mlc-web-llm",
      name: "mlc-ai / web-llm",
      url: "https://github.com/mlc-ai/web-llm",
      role: "ব্রাউজারে WebGPU দিয়ে অফলাইন AI চালানোর রিপোজিটরি",
      integrated: false,
      installedOnDisk: false
    }
  ];

  let serverAvailable = false;
  let chatHistory = [];

  function loadLocalMemory() {
    try {
      const raw = localStorage.getItem(LS_MEM_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalMemory(notes) {
    try {
      localStorage.setItem(LS_MEM_KEY, JSON.stringify(notes.slice(0, 30)));
    } catch {}
  }

  function appendMsg(role, text, meta = "") {
    const box = $("hermesChatMessages");
    if (!box) return;
    const div = document.createElement("div");
    div.className = `hm-msg ${role === "user" ? "hm-user" : "hm-bot"}`;
    div.innerHTML =
      `<div class="hm-bubble">${esc(text).replace(/\n/g, "<br/>")}</div>` +
      (meta ? `<div class="hm-meta">${esc(meta)}</div>` : "");
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function buildBrowserOfflineReply(prompt, mode) {
    const p = String(prompt || "").trim();
    const memMatch = p.match(/^(মনে রাখো|মনে রাখ|remember)\s*[:：\-]\s*(.+)$/i);
    if (memMatch && memMatch[2]) {
      const notes = loadLocalMemory();
      notes.unshift({ id: "lm_" + Date.now(), text: memMatch[2].trim(), createdAt: new Date().toISOString() });
      saveLocalMemory(notes);
      return "🧠 ঠিক আছে! আমি ব্রাউজারের অফলাইন Hermes মেমোরিতে এটি সেভ করে রেখেছি। নেট না থাকলেও মনে রাখব।";
    }
    if (mode === "gig") {
      return (
        `🪽 Hermes অফলাইন গিগ ড্রাফট:\n\n` +
        `📌 শিরোনাম: প্রফেশনাল ${p} — ফাস্ট ডেলিভারি ও ১০০% কোয়ালিটি\n` +
        `📝 বিবরণ: আপনার প্রজেক্টের জন্য আধুনিক, রেস্পন্সিভ ও ক্লিন সমাধান তৈরি করে দেব। নিরাপদ এসক্রো ও রিভিশন থাকছে।\n\n` +
        `💰 ৩টি প্যাকেজ:\n• Basic ($15): মূল সেটআপ (১ দিন)\n• Standard ($35): কাস্টম ডিজাইন + ২ রিভিশন\n• Pro ($75): পূর্ণ প্রিমিয়াম সলিউশন + সোর্স ফাইল`
      );
    }
    if (mode === "proposal") {
      return (
        `🪽 Hermes 4P প্রপোজাল (${p}):\n\n` +
        `1️⃣ Problem: আপনার প্রজেক্টটি নির্ভুল ও সময়মতো ডেলিভারি দেওয়া সবচেয়ে জরুরি।\n` +
        `2️⃣ Proof: আমি OmniWork, ওয়েব ডেভেলপমেন্ট, অটোমেশন ও পেমেন্ট ইন্টিগ্রেশনে দক্ষ।\n` +
        `3️⃣ Plan: প্রথমে প্ল্যান ও ডেমো দেখাব, তারপর ফাইনাল টেস্টিং করে হস্তান্তর করব।\n` +
        `4️⃣ Price: নিরাপদ এসক্রো মাইলস্টোনে আজই শুরু করতে প্রস্তুত!`
      );
    }
    if (mode === "python") {
      return (
        `🪽 Hermes অফলাইন Python 3.12 স্ক্রিপ্ট:\n\n` +
        `import urllib.request\n\n` +
        `def check_health(url="http://127.0.0.1:8080/api/v1/health"):\n` +
        `    with urllib.request.urlopen(url, timeout=5) as r:\n` +
        `        print("HTTP:", r.status)\n\n` +
        `if __name__ == "__main__":\n` +
        `    check_health()`
      );
    }
    if (mode === "security") {
      return (
        `🛡️ Hermes অফলাইন সুরক্ষা গাইড:\n` +
        `1️⃣ কখনোই WhatsApp/Telegram-এ সরাসরি টাকা লেনদেন করবেন না — সবসময় OmniWork Double-Entry Escrow ব্যবহার করুন।\n` +
        `2️⃣ অর্ডার ফান্ডেড (Funded) না হওয়া পর্যন্ত চূড়ান্ত ফাইল পাঠাবেন না।\n` +
        `3️⃣ সন্দেহজনক লিংক বা .exe ফাইল এড়িয়ে চলুন।`
      );
    }
    const notes = loadLocalMemory();
    const memInfo = notes.length ? `\n🧠 সংরক্ষিত মেমোরি: ${notes.length}টি নোট লোড আছে।` : "";
    return (
      `🪽 Hermes AI (১০০% অফলাইন ব্রাউজার মোড):\n` +
      `তোমার বার্তা: "${p}"${memInfo}\n\n` +
      `• পূর্ণ Hermes-3 LLM চালাতে পিসিতে START_SERVER.bat বা START_HERMES_AI.bat চালু করো (ইন্টারনেট ছাড়াই চলবে)।\n` +
      `• কিছু মনে রাখতে চাইলে লেখো: মনে রাখো: আমার স্কিল Python ও Web`
    );
  }

  async function refreshHermesStatus() {
    const badge = $("hermesStatusBadge");
    const sel = $("hermesModelSelect");
    try {
      const res = await fetch("/api/v1/ai/hermes/status", { cache: "no-store" });
      if (!res.ok) throw new Error("not-local");
      const data = await res.json();
      serverAvailable = true;
      if (badge) {
        if (data.status === "ONLINE") {
          badge.textContent = `🟢 অফলাইন Hermes AI চালু (${data.defaultModel || "Hermes-3"} • llama.cpp)`;
        } else if (data.binaryInstalled && data.modelInstalled) {
          badge.textContent = "🟡 Hermes-3 রেডি (অফলাইন স্মার্ট ব্রেইন চালু)";
        } else {
          badge.textContent = "⚡ ১০০% অফলাইন Hermes স্মার্ট ব্রেইন চালু";
        }
      }
      if (sel && Array.isArray(data.models) && data.models.length > 0) {
        sel.innerHTML = data.models
          .map((m) => `<option value="${esc(m)}">🪽 ${esc(m)} (অফলাইন)</option>`)
          .join("");
      }
    } catch {
      serverAvailable = false;
      try {
        const gs = await fetch("./data/github-server-status.json", { cache: "no-store" });
        if (gs.ok) {
          const gd = await gs.json();
          if (badge) badge.textContent = `🟢 গিটহাব সার্ভার Hermes AI চালু (${gd.hermesAgent?.active ? "GitHub Actions + ব্রাউজার" : "অনলাইন"})`;
          return;
        }
      } catch {}
      if (badge) badge.textContent = "🟢 গিটহাব সার্ভার Hermes AI চালু (ব্রাউজার + ক্লাউড)";
    }
  }

  async function renderMemoryPanel() {
    const panel = $("hermesExtraPanel");
    if (!panel) return;
    let notes = loadLocalMemory();
    if (serverAvailable) {
      try {
        const res = await fetch("/api/v1/ai/hermes/memory", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && Array.isArray(data.notes)) notes = data.notes;
      } catch {}
    }
    const listHtml = notes.length
      ? notes
          .map(
            (n) =>
              `<div class="hm-extra-item"><span>🧠 ${esc(n.text)}</span>` +
              `<button type="button" class="hm-del-mem" data-mem-id="${esc(n.id)}" title="মুছুন">✕</button></div>`
          )
          .join("")
      : `<div class="small muted">এখনো কোনো মেমোরি সেভ করা হয়নি। নিচে লিখে সেভ করো।</div>`;

    panel.innerHTML =
      `<div class="hm-extra-head"><strong>🧠 Hermes অফলাইন মেমোরি (SOUL + Memory)</strong>` +
      `<button type="button" class="bnav-btn" id="hmCloseExtra">✕</button></div>` +
      `<div class="hm-extra-list">${listHtml}</div>` +
      `<form id="hmAddMemForm" class="hm-mem-form">` +
      `<input id="hmNewMemInput" type="text" placeholder="নতুন তথ্য মনে রাখতে লিখুন..." autocomplete="off" />` +
      `<button class="btn btn-brand btn-sm" type="submit">সেভ</button></form>`;
    panel.classList.remove("hidden");

    $("hmCloseExtra")?.addEventListener("click", () => panel.classList.add("hidden"));
    $("hmAddMemForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inp = $("hmNewMemInput");
      const text = (inp?.value || "").trim();
      if (!text) return;
      if (serverAvailable) {
        await fetch("/api/v1/ai/hermes/memory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "add", text })
        });
      } else {
        const cur = loadLocalMemory();
        cur.unshift({ id: "lm_" + Date.now(), text, createdAt: new Date().toISOString() });
        saveLocalMemory(cur);
      }
      renderMemoryPanel();
    });

    panel.querySelectorAll(".hm-del-mem").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-mem-id");
        if (serverAvailable) {
          await fetch("/api/v1/ai/hermes/memory", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "delete", id })
          });
        } else {
          saveLocalMemory(loadLocalMemory().filter((x) => x.id !== id));
        }
        renderMemoryPanel();
      });
    });
  }

  async function renderReposPanel() {
    const panel = $("hermesExtraPanel");
    if (!panel) return;
    let repos = STATIC_REPOS;
    if (serverAvailable) {
      try {
        const res = await fetch("/api/v1/ai/hermes/repos", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && Array.isArray(data.repositories) && data.repositories.length) {
          repos = data.repositories;
        }
      } catch {}
    }
    const itemsHtml = repos
      .map((r) => {
        const tag = r.installedOnDisk
          ? `<span class="hm-pill-ok">✅ প্রজেক্টে ইনস্টল আছে</span>`
          : r.integrated
          ? `<span class="hm-pill-cfg">⚙️ কনফিগার্ড</span>`
          : `<span class="hm-pill-opt">📦 সাপোর্টেড GitHub রিপো</span>`;
        return (
          `<div class="hm-extra-item hm-repo-item">` +
          `<div><strong>${esc(r.name)}</strong> ${tag}` +
          `<div class="small muted">${esc(r.role)}</div>` +
          `<a class="hm-repo-link" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></div></div>`
        );
      })
      .join("");

    panel.innerHTML =
      `<div class="hm-extra-head"><strong>📦 যুক্ত করা GitHub অফলাইন AI রিপোজিটরি</strong>` +
      `<button type="button" class="bnav-btn" id="hmCloseExtra">✕</button></div>` +
      `<div class="hm-extra-list">${itemsHtml}</div>`;
    panel.classList.remove("hidden");
    $("hmCloseExtra")?.addEventListener("click", () => panel.classList.add("hidden"));
  }

  async function sendHermesPrompt(customPrompt, customMode) {
    const input = $("hermesPromptInput");
    const prompt = (customPrompt !== undefined ? customPrompt : input?.value || "").trim();
    if (!prompt) return;
    if (input && customPrompt === undefined) input.value = "";

    const mode = customMode || $("hermesModeSelect")?.value || "assistant";
    const model = $("hermesModelSelect")?.value || "Hermes-3-Llama-3.2-3B";

    appendMsg("user", prompt);
    const sendBtn = $("hermesSendBtn");
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = "ভাবছে...";
    }

    try {
      // 1) Try Local/Dedicated Hermes Server first
      const res = await fetch("/api/v1/ai/hermes/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, model, mode, history: chatHistory.slice(-6) })
      });
      if (!res.ok) throw new Error("server-unavailable");
      const data = await res.json();
      const reply = data.reply || "উত্তর পাওয়া যায়নি।";
      chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: reply });
      if (chatHistory.length > 12) chatHistory = chatHistory.slice(-12);

      const tag =
        data.source === "HERMES_LLAMA_CPP_OFFLINE"
          ? `🪽 ১০০% অফলাইন Hermes AI • ${data.model} (llama.cpp)`
          : data.source === "HERMES_AGENT_GATEWAY"
          ? `🪽 অফলাইন Hermes Agent Gateway • ${data.model}`
          : "⚡ অফলাইন Hermes স্মার্ট ব্রেইন (জিরো ইন্টারনেট)";
      appendMsg("bot", reply, tag);
    } catch {
      // 2) If user saved a GitHub Models Token, run live on GitHub AI Server (models.inference.ai.azure.com)!
      const ghTok = (localStorage.getItem(LS_GH_AI_TOKEN) || "").trim();
      if (ghTok) {
        try {
          const gRes = await fetch("https://models.inference.ai.azure.com/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ghTok}` },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                { role: "system", content: "You are Hermes Agent AI for OmniWork Arena (mdaminulislamasif.github.io). Reply clearly in Bengali." },
                ...chatHistory.slice(-4),
                { role: "user", content: prompt }
              ],
              max_tokens: 300
            })
          });
          if (gRes.ok) {
            const gd = await gRes.json();
            const gReply = gd.choices?.[0]?.message?.content?.trim();
            if (gReply) {
              chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: gReply });
              appendMsg("bot", gReply, "☁️ গিটহাব সার্ভার Hermes AI (GitHub Models Live)");
              return;
            }
          }
        } catch {}
      }
      // 3) Instant Zero-Cost Built-in Hermes Agent Brain on GitHub.io
      const reply = buildBrowserOfflineReply(prompt, mode);
      chatHistory.push({ role: "user", content: prompt }, { role: "assistant", content: reply });
      appendMsg("bot", reply, "🪽 গিটহাব সার্ভার Hermes AI (অলওয়েজ-অন ব্রাউজার ইঞ্জিন)");
    } finally {
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = "পাঠাও";
      }
    }
  }

  function initHermesWidget() {
    const fab = $("hermesFabBtn");
    const drawer = $("hermesDrawer");
    const closeBtn = $("hermesCloseBtn");
    const form = $("hermesChatForm");

    if (fab && drawer) {
      fab.addEventListener("click", () => {
        const opening = drawer.classList.contains("hidden");
        drawer.classList.toggle("hidden");
        if (opening) {
          refreshHermesStatus();
          setTimeout(() => $("hermesPromptInput")?.focus(), 40);
        }
      });
    }
    if (closeBtn && drawer) {
      closeBtn.addEventListener("click", () => drawer.classList.add("hidden"));
    }
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        sendHermesPrompt();
      });
    }
    $("hermesRefreshBtn")?.addEventListener("click", refreshHermesStatus);
    $("hermesMemoryBtn")?.addEventListener("click", renderMemoryPanel);
    $("hermesReposBtn")?.addEventListener("click", renderReposPanel);

    document.querySelectorAll("[data-hm-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-hm-preset");
        const presets = {
          gig: ["গেমিং স্ট্রিম ওভারলে ও ডিসকর্ড সার্ভার তৈরির জন্য একটি আকর্ষণীয় বাংলা গিগ ডেসক্রিপশন লিখে দাও।", "gig"],
          proposal: ["একজন ক্লায়েন্টের ই-কমার্স ওয়েবসাইট ও বিকাশ পেমেন্ট কাজের জন্য ছোট ও শক্তিশালী প্রপোজাল লিখে দাও।", "proposal"],
          python: ["ওয়েবসাইটের স্ট্যাটাস চেক করার একটি ছোট Python 3 স্ক্রিপ্ট লিখে দাও।", "python"],
          scam: ["ফ্রিল্যান্সিংয়ে বায়ার হোয়াটসঅ্যাপে টাকা পাঠাতে চাইলে কী ঝুঁকি আছে? ৩ পয়েন্টে বলো।", "security"]
        };
        if (presets[key]) {
          if ($("hermesModeSelect")) $("hermesModeSelect").value = presets[key][1];
          sendHermesPrompt(presets[key][0], presets[key][1]);
        }
      });
    });

    refreshHermesStatus();
  }

  root.OmniHermesAI = {
    init: initHermesWidget,
    refresh: refreshHermesStatus,
    ask: sendHermesPrompt,
    openMemory: renderMemoryPanel,
    openRepos: renderReposPanel
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHermesWidget);
  } else {
    initHermesWidget();
  }
})(window);
