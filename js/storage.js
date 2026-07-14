import { normalizeSavings } from "./savings.js";

/** Ne pas renommer après publication Play Store — même clé = sauvegardes conservées aux MAJ. */
const STORAGE_KEY = "course-tresor-v1";
const TUNING_VERSION = 8;
/**
 * Version du schéma de sauvegarde (incrémenter seulement si une migration
 * non destructive est nécessaire). Ne pas l’utiliser pour effacer la progression.
 */
export const SAVE_VERSION = 2;

/** Champs dev / one-shot à ne jamais écrire sur l'appareil du joueur. */
const EPHEMERAL_STATE_KEYS = ["testGrant3000Applied"];

export const STARTING_COINS = 40;

/** Nombre de paris pris en compte pour la référence banque */
export const REFERENCE_BET_RUNS = 7;

export const DEFAULT_TUNING = {
  speed: 4.25,
  gravity: 0.59,
  jump: -10,
  jumpMin: -6.2,
  jumpCap: -10,
  pointsPerSecond: 11,
  gapMin: 165,
  gapMax: 325,
};

const DEFAULT_STATE = {
  coins: STARTING_COINS,
  recentScores: [],
  bestLeaderProfit: 0,
  bestTrainingScore: 0,
  level: 1,
  xp: 0,
  betHistory: [],
  leaderboard: [],
  leaderboardBackfilled: false,
  playerName: null,
  avatarShape: null,
  avatarColor: null,
  gameBg: "sand",
  obstacleColor: "emerald",
  unlockedBgs: [],
  unlockedShapes: [],
  unlockedColors: [],
  unlockedTrails: [],
  runnerTrail: "none",
  tuningVersion: TUNING_VERSION,
  tuning: { ...DEFAULT_TUNING },
  welcomeSeen: false,
  savingsNotifyEnabled: false,
  maxCoinsEver: STARTING_COINS,
  milestoneClaims: {},
  milestoneBadges: [],
  campaignCompleted: [],
  campaignStars: {},
  savings: {
    accountOpened: false,
    active: null,
    cooldownUntil: null,
    history: [],
  },
  savingsBonus: {
    accountOpened: false,
    active: null,
    cooldownUntil: null,
    history: [],
  },
  savingsBonusUnlocked: false,
  saveVersion: SAVE_VERSION,
};

function createFreshState() {
  return { ...DEFAULT_STATE, recentScores: [] };
}

export function sanitizePersistedState(state) {
  if (!state || typeof state !== "object") return state;
  let changed = false;
  for (const key of EPHEMERAL_STATE_KEYS) {
    if (key in state) {
      delete state[key];
      changed = true;
    }
  }
  return changed;
}

/** Migration depuis l'ancien système or/argent/cuivre. */
function normalizeCoins(state) {
  if (state.walletCopper != null) {
    const copper = Math.max(0, Math.floor(Number(state.walletCopper) || 0));
    state.coins = Math.floor(copper / 10000);
    delete state.walletCopper;
    delete state.currencyVersion;
  }
  if (state.coins == null && state.walletCopper == null) {
    state.coins = STARTING_COINS;
  }
  state.coins = Math.max(0, Math.floor(Number(state.coins) || 0));
  if (state.bestLeaderProfitCopper > 0) {
    state.bestLeaderProfit = Math.max(
      state.bestLeaderProfit ?? 0,
      Math.floor(state.bestLeaderProfitCopper / 10000)
    );
    delete state.bestLeaderProfitCopper;
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    const parsed = JSON.parse(raw);
    const merged = {
      ...DEFAULT_STATE,
      ...parsed,
      recentScores: Array.isArray(parsed.recentScores) ? parsed.recentScores : [],
      betHistory: Array.isArray(parsed.betHistory) ? parsed.betHistory : [],
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
      leaderboardBackfilled: !!parsed.leaderboardBackfilled,
    };
    normalizeCoins(merged);
    if ((parsed.tuningVersion ?? 1) < TUNING_VERSION) {
      merged.tuning = { ...DEFAULT_TUNING, ...parsed.tuning };
      merged.tuning.gravity = DEFAULT_TUNING.gravity;
      merged.tuning.gapMin = DEFAULT_TUNING.gapMin;
      merged.tuning.gapMax = DEFAULT_TUNING.gapMax;
      merged.tuning.pointsPerSecond = DEFAULT_TUNING.pointsPerSecond;
      merged.tuning.speed = DEFAULT_TUNING.speed;
      merged.tuning.jumpMin = DEFAULT_TUNING.jumpMin;
      merged.tuningVersion = TUNING_VERSION;
      saveState(merged);
    } else {
      merged.tuning = { ...DEFAULT_TUNING, ...parsed.tuning };
    }
    merged.level = Math.min(10, Math.max(1, Math.floor(Number(parsed.level) || 1)));
    merged.xp = Math.max(0, Number(parsed.xp) || 0);
    if (merged.level >= 10) merged.xp = 0;
    merged.playerName =
      typeof merged.playerName === "string" ? merged.playerName : null;
    merged.avatarShape =
      typeof merged.avatarShape === "string" ? merged.avatarShape : null;
    merged.avatarColor =
      typeof merged.avatarColor === "string" ? merged.avatarColor : null;
    merged.gameBg = typeof merged.gameBg === "string" ? merged.gameBg : "sand";
    merged.obstacleColor =
      typeof merged.obstacleColor === "string" ? merged.obstacleColor : "emerald";
    merged.unlockedBgs = Array.isArray(parsed.unlockedBgs)
      ? parsed.unlockedBgs.filter((id) => typeof id === "string")
      : [];
    merged.unlockedShapes = Array.isArray(parsed.unlockedShapes)
      ? parsed.unlockedShapes.filter((id) => typeof id === "string")
      : [];
    merged.unlockedColors = Array.isArray(parsed.unlockedColors)
      ? parsed.unlockedColors.filter((id) => typeof id === "string")
      : [];
    merged.unlockedTrails = Array.isArray(parsed.unlockedTrails)
      ? parsed.unlockedTrails.filter((id) => typeof id === "string")
      : [];
    merged.runnerTrail =
      typeof parsed.runnerTrail === "string" ? parsed.runnerTrail : "none";
    merged.welcomeSeen = !!parsed.welcomeSeen;
    merged.bestTrainingScore = Math.max(
      0,
      Math.floor(Number(parsed.bestTrainingScore) || 0)
    );
    merged.savingsNotifyEnabled = !!parsed.savingsNotifyEnabled;
    merged.maxCoinsEver = Math.max(
      Math.floor(Number(parsed.maxCoinsEver) || 0),
      merged.coins ?? 0
    );
    merged.milestoneClaims =
      parsed.milestoneClaims && typeof parsed.milestoneClaims === "object"
        ? { ...parsed.milestoneClaims }
        : {};
    merged.milestoneBadges = Array.isArray(parsed.milestoneBadges)
      ? parsed.milestoneBadges.filter((id) => typeof id === "string")
      : [];
    merged.campaignCompleted = Array.isArray(parsed.campaignCompleted)
      ? parsed.campaignCompleted.filter((id) => Number.isFinite(Number(id)))
      : [];
    merged.campaignStars =
      parsed.campaignStars && typeof parsed.campaignStars === "object"
        ? { ...parsed.campaignStars }
        : {};
    merged.savings = {
      ...DEFAULT_STATE.savings,
      ...(parsed.savings && typeof parsed.savings === "object" ? parsed.savings : {}),
    };
    merged.savingsBonus = {
      ...DEFAULT_STATE.savingsBonus,
      ...(parsed.savingsBonus && typeof parsed.savingsBonus === "object"
        ? parsed.savingsBonus
        : {}),
    };
    merged.savingsBonusUnlocked = !!parsed.savingsBonusUnlocked;
    normalizeSavings(merged);
    const savedVersion = Number(parsed.saveVersion) || 0;
    if (savedVersion < SAVE_VERSION) {
      merged.saveVersion = SAVE_VERSION;
      saveState(merged);
    }
    if (sanitizePersistedState(merged)) {
      saveState(merged);
    }
    return merged;
  } catch (err) {
    console.warn("[Bank Jump] loadState failed, using defaults", err);
    return createFreshState();
  }
}

export function saveState(state) {
  sanitizePersistedState(state);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("[Bank Jump] saveState failed", err);
    throw err;
  }
}

/** Écrit la progression avant mise en arrière-plan (WebView Android / navigateur). */
export function flushStateToDisk(state) {
  if (!state) return;
  try {
    saveState(state);
  } catch {
    /* quota / mode privé — évite de casser la fermeture */
  }
}

export function pushScore(state, score) {
  const recent = [...state.recentScores, score].slice(-REFERENCE_BET_RUNS);
  state.recentScores = recent;
  return recent;
}

export function averageScore(recentScores) {
  if (!recentScores.length) return null;
  return Math.round(recentScores.reduce((a, b) => a + b, 0) / recentScores.length);
}

export function resetProgress() {
  const fresh = createFreshState();
  sanitizePersistedState(fresh);
  saveState(fresh);
}
