import {
  DAILY_REWARDS,
  BANK_CHALLENGE_MIN_EXTRA_PTS,
  BANK_CHALLENGE_MAX_EXTRA_PTS,
  BANK_CHALLENGE_TARGET_RATIO,
} from "./economy.js";

export function getDailyReward(challengeId) {
  return DAILY_REWARDS[challengeId] ?? 10;
}

export function getBetWinPayout(stake, profit) {
  return Math.max(0, stake) + Math.max(0, profit);
}

export function getBetProfitTotal(tierProfit, couragePrime) {
  return Math.max(0, tierProfit) + Math.max(0, couragePrime);
}

export function buildBankCashoutChallenge(run, scoreAtOffer) {
  const target = Math.max(10, run.target ?? 0);
  const rawExtra = Math.round((target * BANK_CHALLENGE_TARGET_RATIO) / 10) * 10;
  const extraPts = Math.min(
    BANK_CHALLENGE_MAX_EXTRA_PTS,
    Math.max(BANK_CHALLENGE_MIN_EXTRA_PTS, rawExtra)
  );
  const profit = Math.max(0, run.profit ?? 0);
  const stake = Math.max(0, run.stake ?? 0);
  const bonusGold = Math.max(
    1,
    Math.floor(profit * 0.35) + Math.floor(stake * 0.05)
  );
  return {
    extraPts,
    newTarget: scoreAtOffer + extraPts,
    bonusGold,
    forfeitGold: stake + profit,
  };
}
