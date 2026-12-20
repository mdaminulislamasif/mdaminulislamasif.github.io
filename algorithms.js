/**
 * ============================================================================
 * OMNIWORK — CORE MARKETPLACE ALGORITHMS ENGINE (public/algorithms.js)
 * Real, deterministic, zero-dependency implementation of ALL 8 Core Algorithms.
 * Works identically in Browser (GitHub Pages / Local) & Node.js / Edge Workers.
 * ============================================================================
 */
(function (root) {
  "use strict";

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  let liveCfg = {
    alg1_gigWeights: { bm25: 0.30, conversion: 0.22, bayesian: 0.20, onTime: 0.12, replySpeed: 0.08, freshness: 0.05, sellerLevel: 0.03 },
    alg2_bayesian: { globalMeanC: 4.65, priorWeightM: 10, lostDisputePenalty: 0.40 },
    alg4_security: { leakageScannerEnabled: true, autoAllowMaxRisk: 39, freezeMinRisk: 70, customBlockedKeywords: "whatsapp,telegram,bkash personal,nagad personal,send direct" },
    alg5_commission: { tier1LimitUsd: 500, tier1Pct: 10.0, tier2LimitUsd: 10000, tier2Pct: 7.5, tier3Pct: 5.0, buyerFeePct: 5.0, fxUsdToBdt: 120.0 },
    alg6_connects: { budgetDivisorUsd: 250, minConnects: 2, maxConnects: 16, boostedSlotsTopK: 3 },
    alg7_escrow: { proClearanceDays: 5, level12ClearanceDays: 7, newSellerClearanceDays: 14, autoAcceptHours: 72 }
  };

  function setAlgorithmConfig(cfg) {
    if (cfg && typeof cfg === "object") liveCfg = { ...liveCfg, ...cfg };
  }
  function getAlgorithmConfig() { return liveCfg; }

  // ALG-2A: Bayesian Smoothed Rating
  function computeBayesianRating(rawRating, reviewCount, globalMeanC, priorWeightM) {
    const C = globalMeanC ?? liveCfg.alg2_bayesian.globalMeanC;
    const m = priorWeightM ?? liveCfg.alg2_bayesian.priorWeightM;
    const v = Math.max(0, Number(reviewCount) || 0);
    const R = clamp(Number(rawRating) || C, 1, 5);
    return Number((((v * R) + (m * C)) / (v + m)).toFixed(4));
  }

  // ALG-2B: Weighted Job Success Score (JSS — Upwork Style)
  function computeJobSuccessScore(contracts = []) {
    if (!contracts.length) return 100;
    let weightedSum = 0;
    let totalWeight = 0;
    for (const c of contracts) {
      const w = clamp(Math.log10((Number(c.valueUsd) || 0) + 10), 1.0, 4.0);
      let outcome =
        0.55 * clamp(Number(c.privateFeedback01 ?? 1), 0, 1) +
        0.30 * clamp((Number(c.publicRating ?? 5) / 5), 0, 1) +
        0.15 * (c.isRepeatClient ? 1 : 0);
      if (c.lostDispute) outcome = Math.max(0, outcome - 0.40);
      weightedSum += w * outcome;
      totalWeight += w;
    }
    return Number(((weightedSum / totalWeight) * 100).toFixed(2));
  }

  // ALG-1: Gig Search & Discovery Ranking + GSP Second-Price CPC Ad Auction
  function computeGigOrganicScore(gig) {
    const w = liveCfg.alg1_gigWeights;
    const levelMap = { NEW: 0.4, LEVEL_1: 0.65, LEVEL_2: 0.85, TOP_RATED: 0.95, PRO: 1.0 };
    const bayes = computeBayesianRating(gig.rating ?? 4.8, gig.reviews ?? 0) / 5.0;
    const conv = clamp((gig.orders || 0) / Math.max(1, gig.impressions || 100) * 10, 0, 1);
    const onTime = clamp(gig.onTimeRate ?? 0.98, 0, 1);
    const replyScore = clamp(1 - ((gig.avgReplyMinutes ?? 30) / 720), 0, 1);
    const freshness = clamp(1 - ((gig.daysSinceCreated ?? 10) / 180), 0.1, 1);
    const levelW = levelMap[gig.sellerLevel] ?? 0.5;
    const textRel = clamp(gig.bm25Score ?? 0.85, 0, 1);

    const score =
      w.bm25 * textRel +
      w.conversion * conv +
      w.bayesian * bayes +
      w.onTime * onTime +
      w.replySpeed * replyScore +
      w.freshness * freshness +
      w.sellerLevel * levelW;
    return Number(score.toFixed(4));
  }

  function runPromotedGigAuction(candidates = []) {
    const scored = candidates
      .map((c) => {
        const organic = computeGigOrganicScore(c);
        const adRank = Number((organic * (Number(c.cpcBidUsd) || 0)).toFixed(4));
        return { ...c, organicScore: organic, adRank };
      })
      .sort((a, b) => b.adRank - a.adRank);

    return scored.map((item, idx) => {
      const next = scored[idx + 1];
      const chargedCpcUsd = next && item.organicScore > 0
        ? Number(Math.min(item.cpcBidUsd, (next.adRank / item.organicScore) + 0.01).toFixed(2))
        : Number(Math.min(item.cpcBidUsd, 0.20).toFixed(2));
      return { ...item, slot: idx + 1, chargedCpcUsd };
    });
  }

  // ALG-3: Job-to-Freelancer Talent Matching (Cosine Skill Similarity)
  function computeJobTalentMatch(jobSkills = [], sellerSkills = [], opts = {}) {
    const norm = (arr) => new Set(arr.map((s) => String(s).trim().toLowerCase()).filter(Boolean));
    const jSet = norm(jobSkills);
    const sSet = norm(sellerSkills);
    let intersect = 0;
    for (const sk of jSet) if (sSet.has(sk)) intersect++;
    const cosine = (jSet.size && sSet.size) ? intersect / Math.sqrt(jSet.size * sSet.size) : 0;

    const budgetFit = clamp(opts.budgetFit ?? 0.9, 0, 1);
    const normJss = clamp((opts.jss ?? 95) / 100, 0, 1);
    const catAff = clamp(opts.categoryAffinity ?? 0.8, 0, 1);
    const tzFit = clamp(opts.timezoneFit ?? 0.85, 0, 1);

    const score = (0.35 * cosine + 0.20 * budgetFit + 0.20 * normJss + 0.15 * catAff + 0.10 * tzFit) * 100;
    return {
      matchPercent: Number(score.toFixed(1)),
      skillCosine: Number(cosine.toFixed(3)),
      matchedSkillsCount: intersect
    };
  }

  // ALG-4: Fraud, Wash-Trading & Off-Platform Leakage Detector
  function scanOffPlatformLeakage(messageText, escrowFunded = false) {
    if (!liveCfg.alg4_security.leakageScannerEnabled) {
      return { flagged: false, severity: "DISABLED", triggers: [], action: "SCANNER_PAUSED_BY_ADMIN" };
    }
    const raw = String(messageText || "");
    const normalized = raw.toLowerCase().replace(/[@]/g, "a").replace(/\s+/g, " ");
    const compactDigits = raw.replace(/[\s\-\(\)\.]/g, "");

    const triggers = [];
    if (/(?:\+?\d{10,15}|01[3-9]\d{8})/.test(compactDigits)) triggers.push("PHONE_NUMBER");
    if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(raw)) triggers.push("EMAIL_ADDRESS");
    const customKws = String(liveCfg.alg4_security.customBlockedKeywords || "")
      .split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    for (const kw of customKws) {
      if (normalized.includes(kw)) { triggers.push("KEYWORD:" + kw.toUpperCase()); break; }
    }

    const flagged = triggers.length > 0 && !escrowFunded;
    return {
      flagged,
      severity: flagged ? "HIGH" : "SAFE",
      triggers,
      action: flagged ? "BLOCK_OR_WARN_ESCROW_PROTECTION" : "ALLOW"
    };
  }

  function computeTransactionRiskScore(tx = {}) {
    const score =
      (tx.deviceOrVpnMismatch ? 35 : 0) +
      ((Number(tx.amountUsd || 0) / Math.max(1, Number(tx.avg30dUsd || 100))) > 3.0 ? 30 : 0) +
      (tx.circularGraphDetected ? 40 : 0) +
      ((!tx.kycVerified && Number(tx.amountUsd || 0) >= 500) ? 20 : 0);
    const bounded = clamp(score, 0, 100);
    const decision = bounded >= liveCfg.alg4_security.freezeMinRisk
      ? "FREEZE_AND_COMPLIANCE_REVIEW"
      : (bounded > liveCfg.alg4_security.autoAllowMaxRisk ? "STEP_UP_2FA_AND_14D_HOLD" : "AUTO_ALLOW");
    return { riskScore: bounded, decision };
  }

  // ALG-5A: Marginal Sliding-Scale Commission (Exact Minor Units / Cents)
  function computeSlidingCommissionCents(priorLifetimeCents, orderSubtotalCents) {
    const c = liveCfg.alg5_commission;
    let remaining = Math.max(0, Math.round(orderSubtotalCents));
    let cursor = Math.max(0, Math.round(priorLifetimeCents));
    const brackets = [
      { limit: Math.round(c.tier1LimitUsd * 100), rate: c.tier1Pct / 100 },
      { limit: Math.round(c.tier2LimitUsd * 100), rate: c.tier2Pct / 100 },
      { limit: Infinity, rate: c.tier3Pct / 100 }
    ];
    let totalFee = 0;
    for (const b of brackets) {
      if (remaining <= 0) break;
      if (cursor >= b.limit) continue;
      const room = b.limit === Infinity ? remaining : Math.min(remaining, b.limit - cursor);
      totalFee += room * b.rate;
      cursor += room;
      remaining -= room;
    }
    const feeCents = Math.round(totalFee);
    return {
      orderSubtotalCents,
      sellerFeeCents: feeCents,
      netSellerCents: orderSubtotalCents - feeCents,
      effectiveRatePct: orderSubtotalCents > 0 ? Number(((feeCents / orderSubtotalCents) * 100).toFixed(2)) : 0
    };
  }

  // ALG-5B: Agency Atomic Revenue Split (Hamilton Largest-Remainder Method — ZERO Rounding Drift!)
  function computeAgencyAtomicSplit(netDistributableCents, members = []) {
    const totalPct = members.reduce((s, m) => s + Number(m.pct || 0), 0);
    if (Math.abs(totalPct - 100) > 0.001) {
      throw new Error(`Agency split percentages must equal 100% (got ${totalPct}%).`);
    }
    const totalCents = Math.max(0, Math.round(netDistributableCents));
    const rows = members.map((m, idx) => {
      const exact = (totalCents * Number(m.pct)) / 100;
      const floor = Math.floor(exact);
      return { idx, name: m.name, pct: Number(m.pct), exact, cents: floor, frac: exact - floor };
    });
    let rem = totalCents - rows.reduce((s, r) => s + r.cents, 0);
    const byFrac = [...rows].sort((a, b) => b.frac - a.frac);
    for (let i = 0; i < rem; i++) byFrac[i].cents += 1;

    const sumCheck = rows.reduce((s, r) => s + r.cents, 0);
    return {
      netDistributableCents: totalCents,
      invariantBalanced: sumCheck === totalCents,
      allocations: rows.map((r) => ({ name: r.name, pct: r.pct, cents: r.cents, usd: Number((r.cents / 100).toFixed(2)) }))
    };
  }

  // ALG-6: Dynamic Connects Cost & Top-3 Boosted Proposal Auction
  function computeConnectsCost(budgetUsd, clientPaymentVerified = true) {
    const c = liveCfg.alg6_connects;
    return clamp(Math.ceil((Number(budgetUsd) || 0) / Math.max(1, c.budgetDivisorUsd)) + (clientPaymentVerified ? 2 : 0), c.minConnects, c.maxConnects);
  }

  function runBoostedProposalAuction(proposals = [], topK) {
    const k = topK ?? liveCfg.alg6_connects.boostedSlotsTopK;
    const boosted = proposals
      .filter((p) => Number(p.boostCredits || 0) > 0)
      .sort((a, b) => b.boostCredits - a.boostCredits || (a.submittedAt || 0) - (b.submittedAt || 0));
    const winners = boosted.slice(0, k).map((p, i) => ({ ...p, boostedSlot: i + 1, refundedCredits: 0 }));
    const outbid = boosted.slice(k).map((p) => ({ ...p, boostedSlot: null, refundedCredits: p.boostCredits }));
    return { winners, outbidRefunds: outbid };
  }

  // ALG-7: Risk-Adaptive Escrow Clearance Window
  function computeEscrowClearanceDays(sellerLevel = "NEW", disputeCount = 0) {
    const e = liveCfg.alg7_escrow;
    if ((sellerLevel === "TOP_RATED" || sellerLevel === "PRO") && disputeCount === 0) return e.proClearanceDays;
    if ((sellerLevel === "LEVEL_1" || sellerLevel === "LEVEL_2") && disputeCount === 0) return e.level12ClearanceDays;
    return e.newSellerClearanceDays;
  }

  // ALG-8: Dispute Arbitration Priority Triage
  function computeDisputePriorityScore(dispute = {}) {
    const normAmt = clamp((Number(dispute.amountUsd) || 0) / 5000, 0, 1);
    const slaUrg = clamp((Number(dispute.elapsedHours) || 0) / Math.max(1, Number(dispute.slaHours) || 72), 0, 1.5);
    const proW = dispute.isProOrEnterprise ? 1 : 0;
    const repeatW = dispute.repeatDisputeParty ? 1 : 0;
    return Number(((0.40 * normAmt + 0.35 * Math.min(1, slaUrg) + 0.15 * proW + 0.10 * repeatW) * 100).toFixed(1));
  }

  const OmniAlgorithms = {
    setAlgorithmConfig,
    getAlgorithmConfig,
    computeBayesianRating,
    computeJobSuccessScore,
    computeGigOrganicScore,
    runPromotedGigAuction,
    computeJobTalentMatch,
    scanOffPlatformLeakage,
    computeTransactionRiskScore,
    computeSlidingCommissionCents,
    computeAgencyAtomicSplit,
    computeConnectsCost,
    runBoostedProposalAuction,
    computeEscrowClearanceDays,
    computeDisputePriorityScore
  };

  if (typeof module !== "undefined" && module.exports) module.exports = OmniAlgorithms;
  else root.OmniAlgorithms = OmniAlgorithms;
})(typeof window !== "undefined" ? window : globalThis);
