import { t } from "./i18n.js";

export const MAX_LEVEL = 10;

export const LEVEL_TITLES = [
  "Novice",
  "Apprenti",
  "Parieur",
  "Audacieux",
  "Vétéran",
  "Expert",
  "Maître",
  "Champion",
  "Légende",
  "Immortel",
];

/** Ref. minimum banque par niveau (index 0 = niv. 1) */
export const LEVEL_REF_MIN = [150, 200, 250, 300, 350, 400, 450, 480, 520, 600];

/** % de barre XP vers le niveau suivant (paris uniquement) */
export const LEVEL_XP_TABLE = [
  { win: 15, loss: 10 },
  { win: 13, loss: 8 },
  { win: 11, loss: 6 },
  { win: 9, loss: 4 },
  { win: 7, loss: 3 },
  { win: 5, loss: 2 },
  { win: 4, loss: 1 },
  { win: 3, loss: 0.5 },
  { win: 2, loss: 0.5 },
];

/** XP campagne (% barre) — première victoire uniquement, par tranche de courses. */
export function getCampaignCourseXpGain(courseId) {
  const id = Math.floor(Number(courseId) || 0);
  if (id < 1) return 0;
  if (id <= 20) return 8;
  if (id <= 40) return 10;
  if (id <= 50) return 13;
  return 0;
}

function applyXpGain(state, gain) {
  normalizeLevelState(state);
  const level = state.level;
  if (level >= MAX_LEVEL || gain <= 0) {
    return {
      leveledUp: false,
      gain: level >= MAX_LEVEL ? 0 : Math.max(0, gain),
      newLevel: level,
      title: getLevelTitle(level),
    };
  }

  state.xp += gain;

  let leveledUp = false;
  while (state.level < MAX_LEVEL && state.xp >= 100) {
    state.xp -= 100;
    state.level += 1;
    leveledUp = true;
  }

  if (state.level >= MAX_LEVEL) {
    state.xp = 0;
  }

  return {
    leveledUp,
    gain,
    newLevel: state.level,
    title: getLevelTitle(state.level),
  };
}

export function applyCampaignXp(state, courseId) {
  return applyXpGain(state, getCampaignCourseXpGain(courseId));
}

export function getLevelTitle(level) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level) || 1));
  return t(`level.${n}`);
}

export function getRefFloor(level) {
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level) || 1));
  return LEVEL_REF_MIN[n - 1];
}

export function normalizeLevelState(state) {
  let level = Math.floor(Number(state.level) || 1);
  let xp = Number(state.xp) || 0;
  level = Math.min(MAX_LEVEL, Math.max(1, level));
  if (level >= MAX_LEVEL) {
    xp = 0;
  } else {
    xp = Math.min(99.99, Math.max(0, xp));
  }
  state.level = level;
  state.xp = xp;
}

export function applyBetXp(state, won) {
  normalizeLevelState(state);
  const level = state.level;
  if (level >= MAX_LEVEL) {
    return { leveledUp: false, gain: 0, newLevel: level, title: getLevelTitle(level) };
  }

  const row = LEVEL_XP_TABLE[level - 1];
  const gain = won ? row.win : row.loss;
  return applyXpGain(state, gain);
}

export function formatLevelLine(level) {
  return t("level.line", { level, title: getLevelTitle(level) });
}

export function formatXpLine(level, xp) {
  if (level >= MAX_LEVEL) return t("level.max");
  return t("level.xp", { pct: Math.floor(xp), next: level + 1 });
}
