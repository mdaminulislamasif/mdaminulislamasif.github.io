/**
 * ============================================================================
 * OMNIWORK ARENA — PROJECT MANAGEMENT SYSTEM (PMS) + DEVELOPER API KEY ENGINE (v48.0)
 * 100% Real Cloudflare Workers + APAC D1 SQL (48 Tables • 68 Indexes • 182 Routes)
 * Features:
 *  - Own CSPRNG API Key Generator (omk_live_...) with SHA-256 Hashing & Scopes
 *  - Live X-API-Key Verification & Usage Counter + cURL / JS / Python Snippets
 *  - Full Project Dashboard, 4-Column Kanban Task Board & Milestone Tracker
 * ============================================================================
 */
(function (root) {
  "use strict";

  const API_BASE = "https://omniwork-arena-api.omniwork-arena-api.workers.dev";
  const JWT_KEY = "omniwork_cf_d1_jwt_v90";
  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const toast = (m) => (typeof root.showToast === "function" ? root.showToast(m) : null);

  let activeView = "projects"; // projects | kanban | milestones | apikeys
  let selectedProjectId = "";
  let pmData = {
    authenticated: false,
    summary: { totalProjects: 0, activeProjects: 0, completedProjects: 0, totalTasks: 0, doneTasks: 0, totalBudgetUsd: 0 },
    projects: [],
    tasks: [],
    milestones: []
  };
  let apiKeysList = [];
  let newlyCreatedKey = null;
  let verifyResult = null;

  function getHeaders(extra = {}) {
    const h = { "Content-Type": "application/json", ...extra };
    try {
      const tok = localStorage.getItem(JWT_KEY);
      if (tok) h.Authorization = `Bearer ${tok}`;
    } catch {}
    return h;
  }

  async function api(path, opts = {}) {
    const res = await fetch(`${API_BASE}${path}`, { headers: getHeaders(opts.headers || {}), ...opts });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refreshAll(silent = true) {
    try {
      const [ov, ak] = await Promise.all([
        api("/api/v1/pm/overview").catch(() => null),
        api("/api/v1/apikeys/list").catch(() => null)
      ]);
      if (ov && ov.ok) {
        pmData = ov;
        if (!selectedProjectId && pmData.projects.length > 0) {
          selectedProjectId = pmData.projects[0].id;
        }
      }
      if (ak && ak.ok) apiKeysList = ak.keys || [];
    } catch {}
    render();
    if (!silent) toast("📋 প্রজেক্ট ম্যানেজমেন্ট ও API Key ডেটা লাইভ সিঙ্ক হয়েছে!");
  }

  function requireLogin() {
    if (pmData.authenticated || root.state?.user) return true;
    if (typeof root.openAuthModal === "function") root.openAuthModal("login");
    toast("⚠️ প্রজেক্ট বা API Key তৈরি করতে আগে লগইন করুন!");
    return false;
  }

  // ==================== PROJECT ACTIONS ====================
  async function createProject() {
    if (!requireLogin()) return;
    const name = ($("pmProjName")?.value || "").trim();
    const clientName = ($("pmProjClient")?.value || "").trim();
    const budgetUsd = Number($("pmProjBudget")?.value || 0);
    const priority = $("pmProjPriority")?.value || "HIGH";
    const deadline = ($("pmProjDeadline")?.value || "").trim();
    const description = ($("pmProjDesc")?.value || "").trim();
    const tags = ($("pmProjTags")?.value || "").trim();
    try {
      const r = await api("/api/v1/pm/projects/create", {
        method: "POST",
        body: JSON.stringify({ name, clientName, budgetUsd, priority, deadline, description, tags })
      });
      selectedProjectId = r.id;
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function updateProjectStatus(id, status) {
    if (!requireLogin()) return;
    try {
      const r = await api("/api/v1/pm/projects/update", { method: "POST", body: JSON.stringify({ id, status }) });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function deleteProject(id) {
    if (!requireLogin()) return;
    try {
      const r = await api("/api/v1/pm/projects/delete", { method: "POST", body: JSON.stringify({ id }) });
      if (selectedProjectId === id) selectedProjectId = "";
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  // ==================== KANBAN TASK ACTIONS ====================
  async function createTask() {
    if (!requireLogin()) return;
    const projectId = $("pmTaskProj")?.value || selectedProjectId;
    const title = ($("pmTaskTitle")?.value || "").trim();
    const assignee = ($("pmTaskAssignee")?.value || "").trim();
    const priority = $("pmTaskPriority")?.value || "MEDIUM";
    const estHours = Number($("pmTaskHours")?.value || 2);
    const dueDate = ($("pmTaskDue")?.value || "").trim();
    try {
      const r = await api("/api/v1/pm/tasks/create", {
        method: "POST",
        body: JSON.stringify({ projectId, title, assignee, priority, estHours, dueDate })
      });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function moveTask(id, status) {
    if (!requireLogin()) return;
    try {
      const r = await api("/api/v1/pm/tasks/move", { method: "POST", body: JSON.stringify({ id, status }) });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  // ==================== MILESTONE ACTIONS ====================
  async function createMilestone() {
    if (!requireLogin()) return;
    const projectId = $("pmMileProj")?.value || selectedProjectId;
    const title = ($("pmMileTitle")?.value || "").trim();
    const amountUsd = Number($("pmMileAmount")?.value || 50);
    const dueDate = ($("pmMileDue")?.value || "").trim();
    try {
      const r = await api("/api/v1/pm/milestones/create", {
        method: "POST",
        body: JSON.stringify({ projectId, title, amountUsd, dueDate })
      });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function toggleMilestone(id) {
    if (!requireLogin()) return;
    try {
      const r = await api("/api/v1/pm/milestones/toggle", { method: "POST", body: JSON.stringify({ id }) });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  // ==================== DEVELOPER API KEY ACTIONS ====================
  async function createApiKey() {
    if (!requireLogin()) return;
    const label = ($("pmApiKeyLabel")?.value || "My Project Management API Key").trim();
    const rateLimitPerMin = Number($("pmApiKeyRate")?.value || 120);
    const scopes = [];
    if ($("pmScopeRead")?.checked) scopes.push("pm:read");
    if ($("pmScopeWrite")?.checked) scopes.push("pm:write");
    if ($("pmScopeTasks")?.checked) scopes.push("tasks:write");
    if ($("pmScopeMiles")?.checked) scopes.push("milestones:write");
    try {
      const r = await api("/api/v1/apikeys/create", {
        method: "POST",
        body: JSON.stringify({ label, scopes, rateLimitPerMin })
      });
      newlyCreatedKey = r;
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function revokeApiKey(id) {
    if (!requireLogin()) return;
    try {
      const r = await api("/api/v1/apikeys/revoke", { method: "POST", body: JSON.stringify({ id }) });
      toast(r.message);
      await refreshAll(true);
    } catch (e) {
      toast(`⚠️ ${e.message}`);
    }
  }

  async function testApiKeyLive() {
    const rawKey = ($("pmTestKeyInput")?.value || newlyCreatedKey?.apiKey || "").trim();
    if (!rawKey) return toast("⚠️ টেস্ট করার জন্য আপনার তৈরি omk_live_... API Key বসান!");
    try {
      const res = await fetch(`${API_BASE}/api/v1/apikeys/verify`, {
        method: "GET",
        headers: { "X-API-Key": rawKey }
      });
      const data = await res.json();
      verifyResult = { ok: res.ok && data.valid, ...data };
      toast(data.message || data.error || "API Key checked");
      await refreshAll(true);
    } catch (e) {
      verifyResult = { ok: false, error: e.message };
      render();
    }
  }

  function copyText(txt, label) {
    if (!txt) return;
    navigator.clipboard?.writeText(txt).catch(() => {});
    toast(`📋 ${label} কপি হয়েছে!`);
  }

  // ==================== VIEW RENDERERS ====================
  function renderProjectsView() {
    const projs = pmData.projects || [];
    return `
      <div class="two-col">
        <div class="panel">
          <h3>➕ নতুন প্রজেক্ট তৈরি করুন (Cloudflare D1)</h3>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">প্রজেক্টের নাম<input id="pmProjName" type="text" placeholder="যেমন: E-Commerce Mobile App" /></label>
            <label class="field">ক্লায়েন্ট / টিম নাম<input id="pmProjClient" type="text" placeholder="যেমন: Dhaka Tech Ltd." /></label>
            <label class="field">বাজেট ($ USD)<input id="pmProjBudget" type="number" value="500" min="0" /></label>
            <label class="field">প্রায়োরিটি
              <select id="pmProjPriority">
                <option value="URGENT">🔴 Urgent</option>
                <option value="HIGH" selected>🟠 High</option>
                <option value="MEDIUM">🔵 Medium</option>
                <option value="LOW">🟢 Low</option>
              </select>
            </label>
            <label class="field">ডেডলাইন<input id="pmProjDeadline" type="date" /></label>
            <label class="field">ট্যাগস (কমা দিয়ে)<input id="pmProjTags" type="text" placeholder="Web, API, UI/UX" /></label>
          </div>
          <label class="field" style="margin-top:8px;">বিবরণ<textarea id="pmProjDesc" rows="2" placeholder="প্রজেক্টের লক্ষ্য, ডেলিভারেবল ও নোট লিখুন..."></textarea></label>
          <div class="row-actions" style="margin-top:10px;">
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniPMStudio.createProject()">🚀 প্রজেক্ট তৈরি করুন</button>
          </div>
        </div>

        <div class="panel">
          <h3>📁 আপনার সব প্রজেক্ট (${projs.length})</h3>
          ${projs.map((p) => `
            <div class="item-row" style="flex-direction:column;align-items:stretch;gap:8px;margin-top:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <div>
                  <strong>${esc(p.name)}</strong>
                  <span class="pill ${p.status === "COMPLETED" ? "pill-green" : "pill-blue"}" style="font-size:10px;margin-left:4px;">${esc(p.status)}</span>
                  <span class="pill pill-outline" style="font-size:10px;">${esc(p.priority)}</span>
                  <div class="small muted">ক্লায়েন্ট: ${esc(p.client_name || "Self")} • বাজেট: <strong>$${Number(p.budget_usd || 0).toFixed(0)}</strong> • ডেডলাইন: ${esc(p.deadline || "N/A")}</div>
                </div>
                <div class="row-actions" style="gap:4px;">
                  <button class="btn btn-outline btn-sm" type="button" onclick="OmniPMStudio.openKanban('${esc(p.id)}')">🗂️ বোর্ড (${p.tasksCount})</button>
                  <button class="btn btn-brand btn-sm" type="button" onclick="OmniPMStudio.updateProjectStatus('${esc(p.id)}','${p.status === "COMPLETED" ? "ACTIVE" : "COMPLETED"}')">${p.status === "COMPLETED" ? "↩️ চালু" : "✅ সম্পন্ন"}</button>
                  <button class="btn btn-danger btn-sm" type="button" onclick="OmniPMStudio.deleteProject('${esc(p.id)}')">🗑️</button>
                </div>
              </div>
              <div style="background:rgba(148,163,184,0.16);border-radius:99px;height:7px;overflow:hidden;">
                <div style="width:${p.progressPct}%;height:100%;background:linear-gradient(90deg,#10b981,#06b6d4);"></div>
              </div>
              <div class="small muted">অগ্রগতি: <strong>${p.progressPct}%</strong> (${p.doneTasksCount}/${p.tasksCount} টাস্ক সম্পন্ন) • মাইলস্টোন: ${p.milestonesCount}</div>
            </div>
          `).join("") || `<p class="small muted" style="margin-top:8px;">এখনো কোনো প্রজেক্ট নেই—বাম পাশ থেকে আপনার প্রথম প্রজেক্ট তৈরি করুন!</p>`}
        </div>
      </div>
    `;
  }

  function renderKanbanView() {
    const projs = pmData.projects || [];
    const activeProj = projs.find((p) => p.id === selectedProjectId) || projs[0];
    const pid = activeProj?.id || "";
    const tasks = (pmData.tasks || []).filter((t) => !pid || t.project_id === pid);
    const cols = [
      ["TODO", "📝 To Do", "IN_PROGRESS"],
      ["IN_PROGRESS", "⚙️ In Progress", "REVIEW"],
      ["REVIEW", "🔎 In Review", "DONE"],
      ["DONE", "✅ Done", "TODO"]
    ];
    return `
      <div class="panel" style="margin-bottom:14px;">
        <div class="row-actions" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h3 style="margin:0;">🗂️ কানবান টাস্ক বোর্ড (Kanban Sprint Board)</h3>
          <select id="pmTaskProj" onchange="OmniPMStudio.selectProject(this.value)" style="max-width:260px;">
            ${projs.map((p) => `<option value="${esc(p.id)}" ${p.id === pid ? "selected" : ""}>📁 ${esc(p.name)}</option>`).join("") || `<option value="">আগে প্রজেক্ট তৈরি করুন</option>`}
          </select>
        </div>
        <div class="field-grid-2">
          <label class="field">নতুন টাস্ক শিরোনাম<input id="pmTaskTitle" type="text" placeholder="যেমন: API Authentication ও UI তৈরি" /></label>
          <label class="field">দায়িত্বপ্রাপ্ত (@ইউজার)<input id="pmTaskAssignee" type="text" placeholder="asif_dev" /></label>
          <label class="field">প্রায়োরিটি
            <select id="pmTaskPriority"><option value="URGENT">🔴 Urgent</option><option value="HIGH">🟠 High</option><option value="MEDIUM" selected>🔵 Medium</option><option value="LOW">🟢 Low</option></select>
          </label>
          <div class="field-grid-2" style="gap:6px;">
            <label class="field">সময় (ঘণ্টা)<input id="pmTaskHours" type="number" value="4" min="0.5" step="0.5" /></label>
            <label class="field">তারিখ<input id="pmTaskDue" type="date" /></label>
          </div>
        </div>
        <button class="btn btn-brand btn-sm" style="margin-top:8px;" type="button" onclick="OmniPMStudio.createTask()">➕ টাস্ক যোগ করুন</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
        ${cols.map(([code, label, nextSt]) => {
          const list = tasks.filter((t) => t.status === code);
          return `
            <div class="panel" style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong>${label}</strong>
                <span class="pill pill-outline" style="font-size:11px;">${list.length}</span>
              </div>
              ${list.map((t) => `
                <div class="item-row" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:6px;">
                  <div><strong>${esc(t.title)}</strong></div>
                  <div class="small muted">@${esc(t.assignee || "owner")} • ${esc(t.priority)} • ${t.est_hours}h</div>
                  <div class="row-actions" style="gap:4px;">
                    <button class="btn btn-brand btn-sm" style="font-size:11px;padding:3px 8px;" type="button" onclick="OmniPMStudio.moveTask('${esc(t.id)}','${nextSt}')">➡️ ${nextSt}</button>
                    <button class="btn btn-danger btn-sm" style="font-size:11px;padding:3px 8px;" type="button" onclick="OmniPMStudio.moveTask('${esc(t.id)}','DELETE')">✕</button>
                  </div>
                </div>
              `).join("") || `<div class="small muted">খালি</div>`}
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderMilestonesView() {
    const projs = pmData.projects || [];
    const pid = selectedProjectId || projs[0]?.id || "";
    const miles = (pmData.milestones || []).filter((m) => !pid || m.project_id === pid);
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🏁 নতুন প্রজেক্ট মাইলস্টোন ও বাজেট</h3>
          <div class="stack-list" style="gap:8px;margin-top:8px;">
            <label class="field">প্রজেক্ট নির্বাচন
              <select id="pmMileProj" onchange="OmniPMStudio.selectProject(this.value)">
                ${projs.map((p) => `<option value="${esc(p.id)}" ${p.id === pid ? "selected" : ""}>📁 ${esc(p.name)}</option>`).join("") || `<option value="">আগে প্রজেক্ট তৈরি করুন</option>`}
              </select>
            </label>
            <label class="field">মাইলস্টোনের নাম<input id="pmMileTitle" type="text" placeholder="যেমন: Phase 1 — Backend API & Database" /></label>
            <div class="field-grid-2">
              <label class="field">বাজেট ($ USD)<input id="pmMileAmount" type="number" value="150" min="0" /></label>
              <label class="field">টার্গেট তারিখ<input id="pmMileDue" type="date" /></label>
            </div>
            <button class="btn btn-brand btn-sm" type="button" onclick="OmniPMStudio.createMilestone()">🏁 মাইলস্টোন যোগ করুন</button>
          </div>
        </div>
        <div class="panel">
          <h3>📋 মাইলস্টোন তালিকা (${miles.length})</h3>
          ${miles.map((m) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:8px;">
              <div>
                <strong>${esc(m.title)}</strong>
                <div class="small muted">বাজেট: <strong>$${Number(m.amount_usd || 0).toFixed(2)}</strong> • তারিখ: ${esc(m.due_date || "N/A")}</div>
              </div>
              <div class="row-actions" style="gap:6px;">
                <span class="pill ${m.status === "APPROVED" ? "pill-green" : "pill-blue"}">${esc(m.status)}</span>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniPMStudio.toggleMilestone('${esc(m.id)}')">${m.status === "APPROVED" ? "↩️ পেন্ডিং" : "✅ অ্যাপ্রুভ"}</button>
              </div>
            </div>
          `).join("") || `<p class="small muted" style="margin-top:8px;">কোনো মাইলস্টোন নেই।</p>`}
        </div>
      </div>
    `;
  }

  function renderApiKeysView() {
    const sampleKey = newlyCreatedKey?.apiKey || "omk_live_YOUR_API_KEY_HERE";
    const curlSnippet = `curl -H "X-API-Key: ${sampleKey}" "${API_BASE}/api/v1/pm/overview"`;
    const pySnippet = `import requests\nr = requests.get("${API_BASE}/api/v1/pm/overview", headers={"X-API-Key": "${sampleKey}"})\nprint(r.json())`;
    return `
      <div class="two-col">
        <div class="panel">
          <h3>🔑 নিজের প্রোডাকশন API Key তৈরি করুন (৳০ ফ্রি • SHA-256)</h3>
          <p class="muted small">ক্রিপ্টোগ্রাফিক CSPRNG (<code>omk_live_...</code>) API Key জেনারেট করুন—এটি দিয়ে যেকোনো মোবাইল অ্যাপ, ওয়েবসাইট বা Python স্ক্রিপ্ট থেকে আপনার Project Management ডাটাবেজ কন্ট্রোল করতে পারবেন।</p>
          <div class="field-grid-2" style="margin-top:8px;">
            <label class="field">API Key-এর নাম<input id="pmApiKeyLabel" type="text" value="PMS Production Key" placeholder="যেমন: Mobile App / Python Client" /></label>
            <label class="field">রেট লিমিট (req/min)<input id="pmApiKeyRate" type="number" value="120" min="10" max="1000" /></label>
          </div>
          <div class="row-actions" style="margin:10px 0;gap:6px;">
            <label class="toggle-chip"><input id="pmScopeRead" type="checkbox" checked /> pm:read</label>
            <label class="toggle-chip"><input id="pmScopeWrite" type="checkbox" checked /> pm:write</label>
            <label class="toggle-chip"><input id="pmScopeTasks" type="checkbox" checked /> tasks:write</label>
            <label class="toggle-chip"><input id="pmScopeMiles" type="checkbox" checked /> milestones:write</label>
          </div>
          <button class="btn btn-brand btn-sm" type="button" onclick="OmniPMStudio.createApiKey()">🔑 নতুন API Key জেনারেট করুন</button>

          ${newlyCreatedKey ? `
            <div class="item-row" style="margin-top:12px;flex-direction:column;align-items:stretch;gap:6px;border-color:var(--brand);background:rgba(16,185,129,0.09);">
              <strong>🎉 আপনার নতুন API Key (এখনই কপি করুন!):</strong>
              <code style="word-break:break-all;font-size:12px;padding:8px;background:rgba(0,0,0,0.3);border-radius:8px;">${esc(newlyCreatedKey.apiKey)}</code>
              <div class="row-actions" style="gap:6px;">
                <button class="btn btn-brand btn-sm" type="button" onclick="OmniPMStudio.copyText('${esc(newlyCreatedKey.apiKey)}','API Key')">📋 API Key কপি</button>
                <button class="btn btn-outline btn-sm" type="button" onclick="OmniPMStudio.testApiKeyLive()">⚡ লাইভ টেস্ট করুন</button>
              </div>
            </div>
          ` : ""}

          <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);">
            <strong class="small">🧪 লাইভ API Key টেস্টার (<code>GET /api/v1/apikeys/verify</code>):</strong>
            <div class="row-actions" style="margin-top:6px;gap:6px;">
              <input id="pmTestKeyInput" type="text" style="flex:1;" value="${esc(newlyCreatedKey?.apiKey || "")}" placeholder="omk_live_... বসিয়ে টেস্ট করুন" />
              <button class="btn btn-primary btn-sm" type="button" onclick="OmniPMStudio.testApiKeyLive()">✅ ভেরিফাই</button>
            </div>
            ${verifyResult ? `<div class="small" style="margin-top:6px;font-weight:700;color:${verifyResult.ok ? "var(--brand)" : "var(--danger)"};">${esc(verifyResult.message || verifyResult.error)}</div>` : ""}
          </div>
        </div>

        <div class="panel">
          <h3>📜 আপনার সক্রিয় API Keys (${apiKeysList.length})</h3>
          ${apiKeysList.map((k) => `
            <div class="item-row" style="justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:8px;">
              <div>
                <strong>${esc(k.label)}</strong> • <code>${esc(k.key_prefix)}...</code>
                <div class="small muted">কল: <strong>${k.requests_count}</strong> • স্কোপ: ${(k.scopes || []).join(", ")}</div>
              </div>
              <div class="row-actions" style="gap:5px;">
                <span class="pill ${k.status === "ACTIVE" ? "pill-green" : "pill-red"}" style="font-size:10px;">${esc(k.status)}</span>
                ${k.status === "ACTIVE" ? `<button class="btn btn-danger btn-sm" type="button" onclick="OmniPMStudio.revokeApiKey('${esc(k.id)}')">🛑 বাতিল</button>` : ""}
              </div>
            </div>
          `).join("") || `<p class="small muted" style="margin-top:8px;">এখনো কোনো API Key তৈরি করা হয়নি—বাম দিক থেকে ১ ক্লিকে বানান!</p>`}

          <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);">
            <strong class="small">💻 রেডি-টু-ইউজ কোড (cURL & Python):</strong>
            <pre style="font-size:11px;padding:8px;background:rgba(0,0,0,0.35);border-radius:8px;overflow-x:auto;margin:6px 0;">${esc(curlSnippet)}</pre>
            <pre style="font-size:11px;padding:8px;background:rgba(0,0,0,0.35);border-radius:8px;overflow-x:auto;margin:6px 0;">${esc(pySnippet)}</pre>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const rootEl = $("pmStudioRoot");
    if (!rootEl) return;
    const s = pmData.summary || {};
    const tabs = [
      ["projects", `📁 প্রজেক্ট (${s.totalProjects || 0})`],
      ["kanban", `🗂️ কানবান বোর্ড (${s.totalTasks || 0})`],
      ["milestones", "🏁 মাইলস্টোন ও বাজেট"],
      ["apikeys", `🔑 API Key ম্যানেজার (${apiKeysList.filter((k) => k.status === "ACTIVE").length})`]
    ];
    let body = "";
    if (activeView === "kanban") body = renderKanbanView();
    else if (activeView === "milestones") body = renderMilestonesView();
    else if (activeView === "apikeys") body = renderApiKeysView();
    else body = renderProjectsView();

    rootEl.innerHTML = `
      <div class="stats-grid" style="margin-bottom:14px;">
        <div class="stat-card"><span class="muted small">📁 মোট প্রজেক্ট</span><strong>${s.totalProjects || 0}</strong><span class="small muted">সক্রিয়: ${s.activeProjects || 0}</span></div>
        <div class="stat-card"><span class="muted small">🗂️ কানবান টাস্ক</span><strong>${s.doneTasks || 0}/${s.totalTasks || 0}</strong><span class="small muted">সম্পন্ন / মোট</span></div>
        <div class="stat-card"><span class="muted small">💰 মোট প্রজেক্ট বাজেট</span><strong>$${Number(s.totalBudgetUsd || 0).toLocaleString()}</strong><span class="small muted">Cloudflare D1</span></div>
        <div class="stat-card"><span class="muted small">🔑 সক্রিয় API Key</span><strong>${apiKeysList.filter((k) => k.status === "ACTIVE").length}</strong><span class="small" style="color:var(--brand);">SHA-256 • X-API-Key</span></div>
      </div>
      <div class="row-actions" style="margin-bottom:14px;gap:6px;">
        ${tabs.map(([k, lbl]) => `<button class="btn ${activeView === k ? "btn-brand" : "btn-outline"} btn-sm" type="button" onclick="OmniPMStudio.setView('${k}')">${lbl}</button>`).join("")}
        <button class="btn btn-outline btn-sm" type="button" onclick="OmniPMStudio.refreshAll(false)">🔄 রিফ্রেশ</button>
      </div>
      ${body}
    `;
  }

  function init() {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 900));
    idle(() => render());
    document.addEventListener("click", (e) => {
      const btn = e.target.closest?.("[data-tab='pm-studio'], [data-nav-tab='pm-studio']");
      if (btn) { render(); refreshAll(true); }
    });
    window.addEventListener("omni-tab-change", (e) => {
      if (e.detail && e.detail.tab === "pm-studio") { render(); refreshAll(true); }
    });
  }

  root.OmniPMStudio = {
    init,
    refreshAll,
    setView(v) { activeView = v || "projects"; render(); },
    selectProject(id) { selectedProjectId = id; render(); },
    openKanban(id) { selectedProjectId = id; activeView = "kanban"; render(); },
    createProject,
    updateProjectStatus,
    deleteProject,
    createTask,
    moveTask,
    createMilestone,
    toggleMilestone,
    createApiKey,
    revokeApiKey,
    testApiKeyLive,
    copyText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
