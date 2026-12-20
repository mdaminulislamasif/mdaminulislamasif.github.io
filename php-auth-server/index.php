<?php
declare(strict_types=1);
require_once __DIR__ . '/config/database.php';
$dbDriver = strtoupper(OmniDatabase::driver());
?><!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>অমনিওয়ার্ক PHP অ্যাকাউন্ট, মাল্টি-মেইল কানেক্ট ও অটো-মেইল সার্ভার</title>
  <style>
    :root { --bg:#06090f; --card:#0d141f; --card2:#121c2b; --brand:#00ff88; --cyan:#22e5ff; --danger:#ff4769; --text:#f3f7fc; --muted:#8fa5c2; --border:rgba(148,180,210,0.16); }
    * { box-sizing:border-box; }
    body { margin:0; font-family:'Segoe UI',system-ui,sans-serif; background:radial-gradient(circle at 15% 0%,rgba(0,255,136,.09),transparent 36%),var(--bg); color:var(--text); padding:24px; }
    .wrap { max-width:1120px; margin:0 auto; }
    .head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:20px; }
    .badge { padding:5px 12px; border-radius:999px; background:rgba(0,255,136,.12); border:1px solid rgba(0,255,136,.35); color:#6effb8; font-size:12px; font-weight:700; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:18px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:20px; box-shadow:0 12px 30px rgba(0,0,0,.42); }
    h1,h2,h3 { margin:0 0 10px; }
    p.sub { color:var(--muted); font-size:13px; margin:0 0 14px; }
    label { display:block; font-size:12.5px; color:var(--muted); margin-bottom:10px; }
    input,select { width:100%; margin-top:4px; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:var(--card2); color:var(--text); font-size:14px; }
    .btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:10px 14px; border-radius:10px; border:1px solid var(--border); background:var(--card2); color:var(--text); font-weight:700; cursor:pointer; font-size:13.5px; }
    .btn-brand { background:linear-gradient(135deg,#00ff88,#00d9b8); color:#04120c; border:none; }
    .btn-danger { background:rgba(255,71,105,.16); border-color:rgba(255,71,105,.45); color:#fda4af; }
    .row { display:flex; flex-wrap:wrap; gap:8px; }
    .providers { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; margin-bottom:14px; }
    .log { background:#080d15; border:1px solid var(--border); border-radius:10px; padding:12px; font-size:12.5px; max-height:240px; overflow:auto; white-space:pre-wrap; color:#a5f3fc; }
    table { width:100%; border-collapse:collapse; font-size:12.5px; }
    th,td { padding:8px; border-bottom:1px solid var(--border); text-align:left; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="head">
      <div>
        <span class="badge">👽 ALIEN CLASSIC PHP 8+ AUTH &amp; AUTO-MAIL SERVER • DB: <?= htmlspecialchars($dbDriver) ?></span>
        <h1 style="margin-top:8px;">অমনিওয়ার্ক PHP লগইন, মাল্টি-মেইল কানেক্ট ও ডাটাবেস সেন্টার</h1>
      </div>
      <div class="row">
        <a href="https://mdaminulislamasif.github.io" class="btn">← GitHub.io পোর্টফোলিও</a>
        <button class="btn btn-brand" onclick="runAutoResendQueue()">🔄 অটো-রিসেন্ড কিউ চালাও</button>
      </div>
    </div>

    <div class="grid">
      <!-- ১. রেজিস্ট্রেশন ও অটো-মেইল OTP -->
      <div class="card">
        <h3>১. নতুন অ্যাকাউন্ট খোলো (অটো-মেইল OTP সেন্ড)</h3>
        <p class="sub">Gmail, Apple iCloud, Microsoft Outlook/Hotmail, Yahoo, Zoho বা যেকোনো ডোমেইন ইমেইল চলবে।</p>
        <label>ইউজারনেম<input id="rUser" placeholder="asif_pro" /></label>
        <label>পুরো নাম<input id="rName" placeholder="আসিফ ইসলাম" /></label>
        <label>যেকোনো ইমেইল (Gmail / Apple / Outlook / Custom)<input id="rEmail" type="email" placeholder="you@outlook.com" /></label>
        <label>পাসওয়ার্ড<input id="rPass" type="password" placeholder="Secret@123" /></label>
        <label>অ্যাকাউন্টের ধরন
          <select id="rRole">
            <option value="PERSONAL">👤 পার্সোনাল (বায়ার + সেলার)</option>
            <option value="PUBLIC">🌐 পাবলিক অ্যাকাউন্ট</option>
            <option value="SELLER">💼 সেলার অ্যাকাউন্ট</option>
            <option value="BUYER">🛒 বায়ার অ্যাকাউন্ট</option>
            <option value="AGENCY_OWNER">🛡️ এজেন্সি অ্যাকাউন্ট</option>
          </select>
        </label>
        <button class="btn btn-brand" style="width:100%;" onclick="doRegister()">অ্যাকাউন্ট তৈরি ও অটো-মেইল পাঠাও</button>
      </div>

      <!-- ২. লগইন + OTP ভেরিফাই + অটো-রিসেন্ড -->
      <div class="card">
        <h3>২. লগইন, OTP ভেরিফিকেশন ও অটো-রিসেন্ড</h3>
        <p class="sub">ভেরিফিকেশন কোড না পেলে ১ ক্লিকে অটো-রিসেন্ড করতে পারবেন।</p>
        <label>ইমেইল বা ইউজারনেম<input id="lEmail" value="admin@omniwork.local" /></label>
        <label>পাসওয়ার্ড<input id="lPass" type="password" value="Admin@1234" /></label>
        <div class="row" style="margin-bottom:14px;">
          <button class="btn btn-brand" onclick="doLogin()">লগইন করো →</button>
          <button class="btn" onclick="doForgot()">পাসওয়ার্ড ভুলে গেছো?</button>
        </div>
        <hr style="border-color:var(--border);margin:14px 0;" />
        <label>৬-ডিজিটের OTP কোড<input id="vOtp" placeholder="123456" /></label>
        <div class="row">
          <button class="btn btn-brand" onclick="doVerifyOtp()">✅ ইমেইল ভেরিফাই করো</button>
          <button class="btn" onclick="doResendOtp()">🔄 কোড আবার পাঠাও (Auto-Resend)</button>
        </div>
      </div>

      <!-- ৩. Apple, Microsoft, Google, GitHub, Yahoo কানেক্ট ও অ্যাকাউন্ট হোল্ড -->
      <div class="card">
        <h3>৩. সব প্রোভাইডার কানেক্ট ও অ্যাকাউন্ট হোল্ড</h3>
        <p class="sub">লগইন করা অ্যাকাউন্টের সাথে Apple, Microsoft, Google, GitHub বা যেকোনো মেইল যুক্ত করো।</p>
        <label>কানেক্ট করার ইমেইল<input id="pEmail" placeholder="name@icloud.com / outlook.com / gmail.com" /></label>
        <div class="providers">
          <button class="btn" onclick="connectProv('google')">🔴 Google / Gmail</button>
          <button class="btn" onclick="connectProv('apple')">🍎 Apple / iCloud</button>
          <button class="btn" onclick="connectProv('microsoft')">🪟 Microsoft / Outlook</button>
          <button class="btn" onclick="connectProv('github')">🐙 GitHub</button>
          <button class="btn" onclick="connectProv('yahoo')">🟣 Yahoo Mail</button>
          <button class="btn" onclick="connectProv('custom_email')">📧 যেকোনো ইমেইল</button>
        </div>
        <div class="row">
          <button class="btn btn-danger" onclick="toggleHold('PUT_HOLD')">⏸️ অ্যাকাউন্ট হোল্ড (ON_HOLD)</button>
          <button class="btn btn-brand" onclick="toggleHold('RELEASE_HOLD')">✅ হোল্ড ছাড়ো (ACTIVE)</button>
        </div>
      </div>
    </div>

    <div class="grid" style="margin-top:18px;">
      <div class="card">
        <h3>📡 লাইভ PHP API রেসপন্স</h3>
        <pre id="outBox" class="log">সার্ভার প্রস্তুত...</pre>
      </div>
      <div class="card">
        <h3>📬 ডাটাবেস অটো-মেইল ও অটো-রিসেন্ড কিউ (`mail_queue`)</h3>
        <div style="overflow:auto;max-height:240px;">
          <table>
            <thead><tr><th>ID</th><th>ইমেইল</th><th>ধরন</th><th>স্ট্যাটাস</th><th>চেষ্টা</th></tr></thead>
            <tbody id="mqBody"><tr><td colspan="5">লোড হচ্ছে...</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

<script>
let authToken = localStorage.getItem('omni_php_token') || '';
const $ = (id) => document.getElementById(id);
const show = (obj) => { $('outBox').textContent = JSON.stringify(obj, null, 2); loadMailQueue(); };

async function api(action, body = null) {
  const opts = { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' } };
  if (authToken) opts.headers['Authorization'] = 'Bearer ' + authToken;
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch('./api/auth.php?action=' + encodeURIComponent(action), opts);
  return res.json();
}
async function doRegister() {
  const r = await api('register', { username: $('rUser').value, fullName: $('rName').value, email: $('rEmail').value, password: $('rPass').value, role: $('rRole').value });
  if (r.token) { authToken = r.token; localStorage.setItem('omni_php_token', authToken); }
  if (r.verification?.devPreviewOtp) $('vOtp').value = r.verification.devPreviewOtp;
  $('lEmail').value = $('rEmail').value;
  show(r);
}
async function doLogin() {
  const r = await api('login', { email: $('lEmail').value, password: $('lPass').value });
  if (r.token) { authToken = r.token; localStorage.setItem('omni_php_token', authToken); }
  show(r);
}
async function doVerifyOtp() { show(await api('verify_email', { email: $('lEmail').value || $('rEmail').value, otp: $('vOtp').value })); }
async function doResendOtp() {
  const r = await api('resend_verification', { email: $('lEmail').value || $('rEmail').value });
  if (r.verification?.devPreviewOtp) $('vOtp').value = r.verification.devPreviewOtp;
  show(r);
}
async function doForgot() { show(await api('forgot_password', { email: $('lEmail').value })); }
async function connectProv(provider) { show(await api('oauth_connect', { provider, providerEmail: $('pEmail').value || $('lEmail').value })); }
async function toggleHold(holdAction) { show(await api('account_hold', { holdAction, reason: 'নিরাপত্তা হোল্ড' })); }
async function runAutoResendQueue() { show(await api('process_resend_queue', {})); }
async function loadMailQueue() {
  const r = await api('mail_queue');
  $('mqBody').innerHTML = (r.queue || []).map(m =>
    `<tr><td>#${m.id}</td><td>${m.to_email}</td><td>${m.mail_type}</td><td><strong>${m.status}</strong></td><td>${m.attempts}/${m.max_attempts}</td></tr>`
  ).join('') || '<tr><td colspan="5">কোনো ইমেইল নেই</td></tr>';
}
api('health').then(show);
</script>
</body>
</html>
