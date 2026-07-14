const BADGE_KEY_PREFIX = "badge:";

export const COFFRE_MILESTONES = [
  { id: "m1", threshold: 500, reward: { type: "gold", amount: 60 } },
  { id: "m2", threshold: 1000, reward: { type: "gold", amount: 120 } },
  { id: "m3", threshold: 2500, reward: { type: "gold", amount: 80 } },
  { id: "m4", threshold: 6000, reward: { type: "gold", amount: 200 } },
  { id: "m5", threshold: 9500, reward: { type: "gold", amount: 350 } },
  { id: "m6", threshold: 15000, reward: { type: "gold", amount: 500 } },
  { id: "m7", threshold: 20000, reward: { type: "badge", badgeId: "epargnant" } },
  { id: "m8", threshold: 35000, reward: { type: "badge", badgeId: "stratège" } },
  { id: "m9", threshold: 50000, reward: { type: "badge", badgeId: "banquier_bronze" } },
  { id: "m10", threshold: 80000, reward: { type: "badge", badgeId: "banquier_argent" } },
  { id: "m11", threshold: 120000, reward: { type: "badge", badgeId: "banquier_or" } },
  { id: "m12", threshold: 200000, reward: { type: "badge", badgeId: "directeur" } },
];

function ensureUnlockArrays(state) {
  if (!Array.isArray(state.unlockedShapes)) state.unlockedShapes = [];
  if (!Array.isArray(state.unlockedBgs)) state.unlockedBgs = [];
}

function ensureMilestoneClaims(state) {
  if (!state.milestoneClaims || typeof state.milestoneClaims !== "object") {
    state.milestoneClaims = {};
  }
}

function ensureMilestoneBadges(state) {
  if (!Array.isArray(state.milestoneBadges)) state.milestoneBadges = [];
}

export function normalizeCoffreProgress(state) {
  const coins = Math.max(0, Math.floor(Number(state?.coins) || 0));
  const maxStored = Math.max(0, Math.floor(Number(state?.maxCoinsEver) || 0));
  state.maxCoinsEver = Math.max(maxStored, coins);
  ensureMilestoneClaims(state);
  ensureMilestoneBadges(state);
}

export function getMilestoneClaimMap(state) {
  ensureMilestoneClaims(state);
  return state.milestoneClaims;
}

export function getMilestoneStatus(state, milestone) {
  normalizeCoffreProgress(state);
  const claims = getMilestoneClaimMap(state);
  const reached = state.maxCoinsEver >= milestone.threshold;
  const claimed = !!claims[milestone.id];
  const claimable = reached && !claimed;
  return { reached, claimed, claimable };
}

export function getMilestonesClaimableCount(state) {
  return COFFRE_MILESTONES.reduce((acc, milestone) => {
    const { claimable } = getMilestoneStatus(state, milestone);
    return acc + (claimable ? 1 : 0);
  }, 0);
}

export function getCurrentMilestoneProgress(state) {
  normalizeCoffreProgress(state);
  const current = state.maxCoinsEver;
  let next = null;
  for (const milestone of COFFRE_MILESTONES) {
    if (current < milestone.threshold) {
      next = milestone;
      break;
    }
  }
  if (!next) {
    return {
      current,
      next: null,
      pct: 100,
      claimedCount: Object.values(getMilestoneClaimMap(state)).filter(Boolean).length,
      total: COFFRE_MILESTONES.length,
    };
  }
  const prevThreshold = COFFRE_MILESTONES
    .filter((m) => m.threshold < next.threshold)
    .slice(-1)[0]?.threshold ?? 0;
  const span = Math.max(1, next.threshold - prevThreshold);
  const pct = Math.max(0, Math.min(100, Math.round(((current - prevThreshold) / span) * 100)));
  return {
    current,
    next,
    pct,
    claimedCount: Object.values(getMilestoneClaimMap(state)).filter(Boolean).length,
    total: COFFRE_MILESTONES.length,
  };
}

function addUnique(list, value) {
  if (!list.includes(value)) list.push(value);
}

function applyMilestoneReward(state, reward) {
  ensureUnlockArrays(state);
  ensureMilestoneBadges(state);
  if (!reward) return;
  if (reward.type === "shape" && reward.shapeId) {
    addUnique(state.unlockedShapes, reward.shapeId);
    return;
  }
  if (reward.type === "bg" && reward.bgId) {
    addUnique(state.unlockedBgs, reward.bgId);
    return;
  }
  if (reward.type === "badge" && reward.badgeId) {
    addUnique(state.milestoneBadges, `${BADGE_KEY_PREFIX}${reward.badgeId}`);
    return;
  }
  if (reward.type === "gold" && reward.amount > 0) {
    state.coins = (state.coins ?? 0) + reward.amount;
  }
}

function syncClaimedMilestoneRewards(state) {
  const claims = getMilestoneClaimMap(state);
  for (const milestone of COFFRE_MILESTONES) {
    if (!claims[milestone.id]) continue;
    applyMilestoneReward(state, milestone.reward);
  }
}

export function claimMilestone(state, milestoneId) {
  const milestone = COFFRE_MILESTONES.find((m) => m.id === milestoneId);
  if (!milestone) return { ok: false, reason: "missing" };
  const status = getMilestoneStatus(state, milestone);
  if (!status.reached) return { ok: false, reason: "locked" };
  if (status.claimed) return { ok: false, reason: "already" };
  const claims = getMilestoneClaimMap(state);
  claims[milestone.id] = true;
  applyMilestoneReward(state, milestone.reward);
  return { ok: true, milestone };
}

export function syncCoffreMilestoneRewards(state) {
  normalizeCoffreProgress(state);
  syncClaimedMilestoneRewards(state);
}
