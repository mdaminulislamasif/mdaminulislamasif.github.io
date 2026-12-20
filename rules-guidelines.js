/**
 * ============================================================================
 * OMNIWORK — COMPANY RULES, COMPLIANCE & GUIDELINES DATA ENGINE
 * Powers the interactive Rules & Regulations Center, Learning Roadmap Checklist,
 * 4P Proposal Builder, and Role Operating Manuals inside the live Web Portal.
 * ============================================================================
 */
window.OmniCompanyEngine = {
  companyRules: [
    { code: "R-01", category: "Identity & Eligibility", title: "18+ Verified Single Identity", detail: "Strictly one personal account per human; seamlessly switch between Buyer, Seller, and Agency modes inside the same account." },
    { code: "R-02", category: "KYC & AML Compliance", title: "3-Tier KYC Verification", detail: "Tier 0 ($0 payout) -> Tier 1 Basic ID ($500 / ৳50,000 cap) -> Tier 2 Full NID/Passport + Selfie + Tax ID (Unlimited + Agency)." },
    { code: "R-03", category: "Escrow Mandate", title: "100% Upfront Escrow Lock", detail: "Every Gig, Fixed Milestone, and Contest Prize Pool must be funded in Escrow before work starts. Double-entry accounting guarantees zero leakage." },
    { code: "R-04", category: "Anti-Circumvention", title: "Zero Off-Platform Payments", detail: "Soliciting WhatsApp, Telegram, personal bKash/Nagad, or direct bank transfers before Escrow voids protection and triggers 3-Strike penalties." },
    { code: "R-05", category: "Intellectual Property", title: "Pay-to-Transfer Copyright", detail: "Commercial copyright transfers to Buyer strictly upon final Escrow release. Sellers are protected via watermarked previews prior to approval." },
    { code: "R-06", category: "Tax & Remittance", title: "Bangladesh ITES & Global W-8BEN", detail: "Downloadable export remittance certificates for Bangladesh Bank ITES compliance, local BDT VAT/TIN invoices, and W-8BEN/W-9 statements." },
    { code: "R-07", category: "Review & Strike Policy", title: "Dual-Blind Reviews & 3-Strike Rule", detail: "Reviews publish simultaneously (or after 14d). Strike 1: Warning + 7d rank drop | Strike 2: 14d freeze | Strike 3: Permanent Ban." }
  ],
  learningRoadmap: [
    { id: "learn_1", stage: "Weeks 1–6: Skill Foundation", task: "Master ONE high-income track (Full-Stack/AI, UI/UX, Video, SEO, or Automation) and ship 3 real working demos." },
    { id: "learn_2", stage: "Weeks 7–8: GitHub Proof-of-Work", task: "Publish 3+ documented GitHub repos, sync to your github.io portfolio, and write measurable Case Studies." },
    { id: "learn_3", stage: "Weeks 9–10: Offer Engineering", task: "Publish 3 Fiverr-style Gig tiers (Basic/Standard/Premium) and prepare 5 tailored Upwork 4P Proposal frameworks." },
    { id: "learn_4", stage: "Weeks 11–16: Client Acquisition", task: "Apply to 5–10 targeted jobs daily using the 4P Formula; maintain < 1h reply time and 100% on-time Escrow delivery." },
    { id: "learn_5", stage: "Month 5+: Agency & Passive Scale", task: "Increase rates +25% per 5 reviews, launch Digital Shop templates, and form a 3–5 specialist Agency with auto-splits." }
  ],
  usingGuides: [
    { role: "Freelancer / Seller", steps: "1) Complete KYC early -> 2) Sync GitHub Portfolio -> 3) Publish 3-tier Gigs with Buyer Requirements -> 4) Keep all chats & extras inside Order Room -> 5) Deliver clean files -> 6) Withdraw via bKash/Nagad/BD Bank or Payoneer/Wise/PayPal." },
    { role: "Buyer / Employer", steps: "1) Post clear Fixed Milestone or Hourly Job -> 2) Verify Seller JSS & GitHub demos -> 3) Fund Escrow (Stripe/PayPal/SSLCommerz/bKash) -> 4) Inspect staged delivery -> 5) Approve & Release (or bulleted Revision) -> 6) Manage Company Team spend caps." },
    { role: "Agency / Group Studio", steps: "1) Create Studio -> 2) Invite Specialists -> 3) Set Revenue Split % (must total 100%) -> 4) Run Internal QA Kanban -> 5) Push QA-approved delivery to Client -> 6) Escrow release splits atomically to every member wallet." },
    { role: "Admin & Backup Operator", steps: "1) Check /api/v1/health (ledgerIntegrity.balanced === true) -> 2) Clear KYC < 12h -> 3) Review Leakage/Moderation queue -> 4) Rule Disputes with written evidence -> 5) Click 'Create Backup Snapshot' daily." }
  ],
  generate4PProposal(clientName, projectGoal, repoUrl, timelineDays) {
    return `Hi ${clientName || "there"},\n\n` +
      `I read your brief carefully—achieving "${projectGoal || "your project milestone"}" cleanly without scope delays is my exact specialty.\n\n` +
      `Proof of Work: You can inspect a directly relevant live build I engineered here: ${repoUrl || "https://github.com/your-username"}\n\n` +
      `My 3-Step Execution Plan (${timelineDays || 7} Days):\n` +
      `1. Day 1–2: Architecture sign-off & staging preview.\n` +
      `2. Day 3–${Math.max(4, (Number(timelineDays) || 7) - 2)}: Core implementation with daily progress updates inside the Order Room.\n` +
      `3. Final Days: QA testing, security review, and clean handover with full documentation.\n\n` +
      `Would you like me to share a quick milestone breakdown or hop on a 10-minute scoping call today?`;
  }
};
