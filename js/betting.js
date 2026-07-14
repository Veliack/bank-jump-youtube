import { t } from "./i18n.js";

export const MIN_STAKE = 10;
export const STAKE_STEP = 10;
export const BET_CASHOUT_MARGIN = 15;

export const BET_TIERS = ["normal", "bold", "crazy"];

const TIER_TARGET = {
  normal: { pct: 0.1, cap: 100 },
  bold: { pct: 0.4, cap: 350 },
  crazy: { pct: 0.8, cap: 550 },
};

const TIER_GAIN_RATE = {
  normal: 0.3,
  bold: 1.0,
  crazy: 2.0,
};

export function tierLabel(tier) {
  const key = `tier.${tier}`;
  const label = t(key);
  return label === key ? tier : label;
}

function tierBonusPts(reference, pct, cap) {
  const ref = Math.max(0, Math.floor(Number(reference) || 0));
  return Math.min(Math.floor(ref * pct), cap);
}

export function computeTierTarget(reference, tier) {
  const ref = Math.max(0, Math.floor(Number(reference) || 0));
  const cfg = TIER_TARGET[tier];
  if (!cfg) return ref;
  return ref + tierBonusPts(ref, cfg.pct, cfg.cap);
}

export function computeTierProfit(stake, tier) {
  const s = Math.max(0, Math.floor(Number(stake) || 0));
  const rate = TIER_GAIN_RATE[tier] ?? 0;
  return Math.floor(s * rate);
}

export function maxAffordableStake(wallet) {
  const w = Math.max(0, Math.floor(Number(wallet) || 0));
  return Math.floor(w / STAKE_STEP) * STAKE_STEP;
}

export function normalizeStake(stake, wallet) {
  const maxStake = maxAffordableStake(wallet);
  let s = Math.floor(Number(stake));
  if (Number.isNaN(s)) s = MIN_STAKE;
  s = Math.max(MIN_STAKE, Math.round(s / STAKE_STEP) * STAKE_STEP);
  if (maxStake < MIN_STAKE) return MIN_STAKE;
  return Math.min(s, maxStake);
}

export function evaluateTierBet(tier, reference, stake) {
  const stakeAmount = Math.max(MIN_STAKE, Math.floor(Number(stake) || MIN_STAKE));
  const ref = Math.max(0, Math.floor(Number(reference) || 0));
  const target = computeTierTarget(ref, tier);
  const tierProfit = computeTierProfit(stakeAmount, tier);

  return {
    target,
    stake: stakeAmount,
    tier,
    tierProfit,
    couragePrime: 0,
    profit: tierProfit,
    refused: false,
    reference: ref,
    ratio: ref > 0 ? target / ref : 0,
  };
}

export function maxPacksForWallet(wallet) {
  return (wallet ?? 0) >= MIN_STAKE ? 1 : 0;
}

export function canAffordStake(wallet, stake = MIN_STAKE) {
  return (wallet ?? 0) >= Math.max(MIN_STAKE, Math.floor(Number(stake) || MIN_STAKE));
}
