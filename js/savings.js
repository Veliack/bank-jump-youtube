/** Épargne banque — tranches de 20 or, durées fixes, coffres distincts. */

import {

  ACCOUNT_OPEN_COST_GOLD,

  SAVINGS_STEP_GOLD,

  SAVINGS_MIN_WALLET_GOLD,

  SAVINGS_MAX_DEPOSIT_GOLD,

} from "./economy.js";



export const SAVINGS_STEP = SAVINGS_STEP_GOLD;

export const SAVINGS_MIN_WALLET = SAVINGS_MIN_WALLET_GOLD;

export const SAVINGS_MAX_DEPOSIT = SAVINGS_MAX_DEPOSIT_GOLD;

export const ACCOUNT_OPEN_COST = ACCOUNT_OPEN_COST_GOLD;

export const SAVINGS_COOLDOWN_DAYS = 2;

export const SAVINGS_DURATIONS = [2, 5, 8, 11, 14];

export const SAVINGS_HISTORY_MAX = 20;

export const SAVINGS_ACCOUNT_PRIMARY = "primary";

export const SAVINGS_ACCOUNT_BONUS = "bonus";

export const BONUS_SAVINGS_UNLOCK_COURSE = 20;



const MS_PER_DAY = 24 * 60 * 60 * 1000;



const INTEREST_PER_CHUNK = {

  2: 4,

  5: 8,

  8: 12,

  11: 16,

  14: 20,

};



export const DEFAULT_SAVINGS = {

  accountOpened: false,

  active: null,

  cooldownUntil: null,

  history: [],

};



function canAffordCoins(state, cost) {

  return (state.coins ?? 0) >= cost;

}



function normalizeSavingsRecord(raw) {

  if (!raw || typeof raw !== "object") {

    return { ...DEFAULT_SAVINGS };

  }

  return {

    accountOpened: !!raw.accountOpened,

    active: normalizeActive(raw.active),

    cooldownUntil:

      raw.cooldownUntil != null && Number.isFinite(Number(raw.cooldownUntil))

        ? Number(raw.cooldownUntil)

        : null,

    history: normalizeHistoryList(raw.history),

  };

}



export function normalizeSavings(state) {

  if (!state) return;

  state.savings = normalizeSavingsRecord(state.savings);

  state.savingsBonus = normalizeSavingsRecord(state.savingsBonus);

  state.savingsBonusUnlocked = !!state.savingsBonusUnlocked;

}



export function getSavingsByAccount(state, accountId = SAVINGS_ACCOUNT_PRIMARY) {

  if (!state) return { ...DEFAULT_SAVINGS };

  return accountId === SAVINGS_ACCOUNT_BONUS

    ? state.savingsBonus ?? { ...DEFAULT_SAVINGS }

    : state.savings ?? { ...DEFAULT_SAVINGS };

}



export function isBonusSavingsUnlocked(state) {

  return !!state?.savingsBonusUnlocked;

}



export function unlockBonusSavings(state) {

  if (!state) return;

  state.savingsBonusUnlocked = true;

}



function normalizeHistoryEntry(entry) {

  if (!entry || typeof entry !== "object") return null;

  const amount = Math.floor(Number(entry.amount) || 0);

  const interest = Math.floor(Number(entry.interest) || 0);

  const days = Math.floor(Number(entry.days) || 0);

  const at = Number(entry.at);

  const startedAt = Number(entry.startedAt);

  const maturesAt = Number(entry.maturesAt);

  if (amount < SAVINGS_STEP || !Number.isFinite(at)) return null;

  return {

    amount,

    interest: Math.max(0, interest),

    total: amount + Math.max(0, interest),

    days,

    at,

    startedAt: Number.isFinite(startedAt) ? startedAt : null,

    maturesAt: Number.isFinite(maturesAt) ? maturesAt : null,

  };

}



function normalizeHistoryList(list) {

  if (!Array.isArray(list)) return [];

  return list

    .map(normalizeHistoryEntry)

    .filter(Boolean)

    .slice(0, SAVINGS_HISTORY_MAX);

}



export function pushSavingsHistory(savings, entry) {

  if (!savings) return;

  const normalized = normalizeHistoryEntry({

    ...entry,

    at: entry.at ?? Date.now(),

  });

  if (!normalized) return;

  const list = Array.isArray(savings.history) ? savings.history : [];

  savings.history = [normalized, ...list].slice(0, SAVINGS_HISTORY_MAX);

}



function normalizeActive(active) {

  if (!active || typeof active !== "object") return null;

  const amount = Math.floor(Number(active.amount) || 0);

  const days = Math.floor(Number(active.days) || 0);

  const startedAt = Number(active.startedAt);

  const interest = Math.floor(Number(active.interest) || 0);

  if (

    amount < SAVINGS_STEP ||

    amount % SAVINGS_STEP !== 0 ||

    !SAVINGS_DURATIONS.includes(days) ||

    !Number.isFinite(startedAt)

  ) {

    return null;

  }

  return {

    amount,

    days,

    startedAt,

    maturesAt: startedAt + days * MS_PER_DAY,

    interest: Math.max(0, interest),

  };

}



export function chunksFromAmount(amount) {

  return Math.floor(amount / SAVINGS_STEP);

}



export function computeSavingsInterest(amount, days) {

  const chunks = chunksFromAmount(amount);

  const perChunk = INTEREST_PER_CHUNK[days];

  if (!chunks || !perChunk) return 0;

  return chunks * perChunk;

}



export function maxSavingsDeposit(wallet) {

  const w = Math.max(0, Math.floor(Number(wallet) || 0));

  const available = w - SAVINGS_MIN_WALLET;

  if (available < SAVINGS_STEP) return 0;

  return Math.min(

    SAVINGS_MAX_DEPOSIT,

    Math.floor(available / SAVINGS_STEP) * SAVINGS_STEP

  );

}



export function isOnCooldown(savings, now = Date.now()) {

  return savings?.cooldownUntil != null && now < savings.cooldownUntil;

}



export function getActiveDeposit(savings) {

  return savings?.active ?? null;

}



export function isDepositMature(active, now = Date.now()) {

  return active != null && now >= active.maturesAt;

}



export function getSavingsPhase(savings, now = Date.now()) {

  if (!savings?.accountOpened) return "no_account";

  const active = getActiveDeposit(savings);

  if (active) {

    return isDepositMature(active, now) ? "ready" : "locked";

  }

  if (isOnCooldown(savings, now)) return "cooldown";

  return "idle";

}



export function getAnySavingsReadyPhase(state, now = Date.now()) {

  const primary = getSavingsPhase(getSavingsByAccount(state, SAVINGS_ACCOUNT_PRIMARY), now);

  if (primary === "ready") return "ready";

  if (!isBonusSavingsUnlocked(state)) return primary;

  const bonus = getSavingsPhase(getSavingsByAccount(state, SAVINGS_ACCOUNT_BONUS), now);

  if (bonus === "ready") return "ready";

  if (primary === "locked" || bonus === "locked") return "locked";

  return primary;

}



export function formatSavingsDate(ts, lang = "fr") {

  if (!Number.isFinite(ts)) return "—";

  const locale =

    lang === "en" ? "en-GB" : lang === "de" ? "de-DE" : "fr-FR";

  return new Date(ts).toLocaleDateString(locale, {

    day: "numeric",

    month: "short",

    year: "numeric",

  });

}



export function formatSavingsCountdown(untilTs, now = Date.now()) {

  const ms = Math.max(0, untilTs - now);

  const totalHours = Math.ceil(ms / (60 * 60 * 1000));

  if (totalHours <= 1) return "< 1 h";

  if (totalHours < 48) return `${totalHours} h`;

  const days = Math.ceil(totalHours / 24);

  return `${days} j`;

}



export function canOpenAccount(state, accountId = SAVINGS_ACCOUNT_PRIMARY) {

  const savings = getSavingsByAccount(state, accountId);

  if (savings?.accountOpened) return false;

  if (accountId === SAVINGS_ACCOUNT_BONUS) {

    return isBonusSavingsUnlocked(state);

  }

  return canAffordCoins(state, ACCOUNT_OPEN_COST);

}



export function openSavingsAccount(state, accountId = SAVINGS_ACCOUNT_PRIMARY) {

  const savings = getSavingsByAccount(state, accountId);

  if (savings?.accountOpened) return { ok: false, reason: "already" };

  if (accountId === SAVINGS_ACCOUNT_BONUS) {

    if (!isBonusSavingsUnlocked(state)) return { ok: false, reason: "locked" };

    state.savingsBonus = normalizeSavingsRecord(state.savingsBonus);

    state.savingsBonus.accountOpened = true;

    return { ok: true };

  }

  if (!canAffordCoins(state, ACCOUNT_OPEN_COST)) {

    return { ok: false, reason: "coins" };

  }

  state.coins -= ACCOUNT_OPEN_COST;

  state.savings = normalizeSavingsRecord(state.savings);

  state.savings.accountOpened = true;

  return { ok: true };

}



export function canStartDeposit(

  state,

  amount,

  days,

  now = Date.now(),

  accountId = SAVINGS_ACCOUNT_PRIMARY

) {

  const savings = getSavingsByAccount(state, accountId);

  if (!savings?.accountOpened) return { ok: false, reason: "no_account" };

  if (getActiveDeposit(savings)) return { ok: false, reason: "active" };

  if (isOnCooldown(savings, now)) return { ok: false, reason: "cooldown" };

  if (!SAVINGS_DURATIONS.includes(days)) return { ok: false, reason: "days" };

  const amt = Math.floor(Number(amount) || 0);

  if (amt < SAVINGS_STEP || amt % SAVINGS_STEP !== 0) {

    return { ok: false, reason: "step" };

  }

  if (amt > SAVINGS_MAX_DEPOSIT) return { ok: false, reason: "max" };

  const max = maxSavingsDeposit(state.coins ?? 0);

  if (amt > max) return { ok: false, reason: "wallet" };

  if ((state.coins ?? 0) - amt < SAVINGS_MIN_WALLET) {

    return { ok: false, reason: "reserve" };

  }

  return { ok: true };

}



export function startSavingsDeposit(

  state,

  amount,

  days,

  now = Date.now(),

  accountId = SAVINGS_ACCOUNT_PRIMARY

) {

  const check = canStartDeposit(state, amount, days, now, accountId);

  if (!check.ok) return check;

  const amt = Math.floor(amount);

  const interest = computeSavingsInterest(amt, days);

  const savings =

    accountId === SAVINGS_ACCOUNT_BONUS ? state.savingsBonus : state.savings;

  state.coins -= amt;

  savings.active = {

    amount: amt,

    days,

    startedAt: now,

    maturesAt: now + days * MS_PER_DAY,

    interest,

  };

  return { ok: true, interest };

}



export function claimSavingsDeposit(

  state,

  now = Date.now(),

  accountId = SAVINGS_ACCOUNT_PRIMARY

) {

  const savings = getSavingsByAccount(state, accountId);

  const active = getActiveDeposit(savings);

  if (!active) return { ok: false, reason: "none" };

  if (!isDepositMature(active, now)) return { ok: false, reason: "locked" };

  const payout = active.amount + active.interest;

  state.coins = (state.coins ?? 0) + payout;

  const target =

    accountId === SAVINGS_ACCOUNT_BONUS ? state.savingsBonus : state.savings;

  pushSavingsHistory(target, {

    at: now,

    amount: active.amount,

    interest: active.interest,

    days: active.days,

    startedAt: active.startedAt,

    maturesAt: active.maturesAt,

  });

  target.active = null;

  target.cooldownUntil = now + SAVINGS_COOLDOWN_DAYS * MS_PER_DAY;

  return { ok: true, payout, interest: active.interest, principal: active.amount };

}



export function getSoonestActiveDeposit(state, now = Date.now()) {

  const candidates = [];

  for (const accountId of [SAVINGS_ACCOUNT_PRIMARY, SAVINGS_ACCOUNT_BONUS]) {

    if (accountId === SAVINGS_ACCOUNT_BONUS && !isBonusSavingsUnlocked(state)) {

      continue;

    }

    const savings = getSavingsByAccount(state, accountId);

    const active = getActiveDeposit(savings);

    if (active && !isDepositMature(active, now)) {

      candidates.push(active);

    }

  }

  if (!candidates.length) return null;

  return candidates.sort((a, b) => a.maturesAt - b.maturesAt)[0];

}


