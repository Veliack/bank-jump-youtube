import {
  AVATAR_COLORS,
  getColorHex,
  isCampaignAvatarColor,
  isPremiumAvatarShape,
  AVATAR_SHAPES,
  PREMIUM_AVATAR_SHAPES,
} from "./avatar.js";
import {
  syncCampaignBgRewards,
  syncCampaignColorRewards,
  syncCampaignShapeRewards,
} from "./campaign.js";
import { PREMIUM_PRICE_GOLD } from "./economy.js";

export const PREMIUM_BG_UNLOCK_LEVEL = 4;

export const PREMIUM_BG_PRICE = PREMIUM_PRICE_GOLD;

export const FREE_GAME_BG_THEMES = [
  {
    id: "sand",
    label: "Sable",
    sky: "#d4c4a0",
    ground: "#8b7355",
    groundLine: "#6b5344",
    decor: "#b8a88a",
  },
  {
    id: "sky",
    label: "Ciel",
    sky: "#9fd4f5",
    ground: "#5a8f5e",
    groundLine: "#3d6b40",
    decor: "#7ec8e3",
  },
  {
    id: "sunset",
    label: "Coucher",
    sky: "#f4b89a",
    ground: "#8b5a4a",
    groundLine: "#6b4030",
    decor: "#e8a080",
  },
  {
    id: "night",
    label: "Nuit",
    sky: "#2c3e5a",
    ground: "#1a2838",
    groundLine: "#0f1824",
    decor: "#3d5270",
  },
  {
    id: "lavender",
    label: "Lavande",
    sky: "#e4dff5",
    ground: "#9a8fb8",
    groundLine: "#7a6f98",
    decor: "#cfc4e8",
  },
  {
    id: "mint",
    label: "Menthe",
    sky: "#d4f0e4",
    ground: "#5a9a78",
    groundLine: "#3d7a5c",
    decor: "#a8dcc4",
  },
  {
    id: "coral",
    label: "Corail",
    sky: "#ffd8cc",
    ground: "#c97a68",
    groundLine: "#a85a48",
    decor: "#ffb8a8",
  },
];

export const PREMIUM_GAME_BG_THEMES = [
  {
    id: "cityscape",
    label: "Ville",
    premium: true,
    campaignOnly: true,
    watermark: "buildings",
    watermarkColor: "rgba(38, 48, 68, 0.2)",
    sky: "#c8d6e8",
    ground: "#8a939f",
    groundLine: "#6a737f",
    decor: "#a8b2c0",
  },
  {
    id: "forest",
    label: "Forêt",
    premium: true,
    campaignOnly: true,
    watermark: "trees",
    watermarkColor: "rgba(28, 78, 48, 0.22)",
    sky: "#d2ebf5",
    ground: "#5a8a58",
    groundLine: "#3d6840",
    decor: "#98c8a0",
  },
  {
    id: "starry",
    label: "Étoiles",
    premium: true,
    campaignOnly: true,
    watermark: "stars",
    watermarkColor: "rgba(255, 255, 255, 0.55)",
    sky: "#182848",
    ground: "#283858",
    groundLine: "#141e38",
    decor: "#3a4870",
  },
  {
    id: "ufo_night",
    label: "Nuit ovni",
    premium: true,
    campaignOnly: true,
    watermark: "ufo",
    watermarkColor: "rgba(130, 210, 255, 0.62)",
    sky: "#060a14",
    ground: "#1a2236",
    groundLine: "#0c101c",
    decor: "#2e3a58",
  },
  {
    id: "desert_cactus",
    label: "Désert cactus",
    premium: true,
    campaignOnly: true,
    watermark: "cacti",
    watermarkColor: "rgba(68, 112, 52, 0.26)",
    sky: "#f8e8c0",
    ground: "#c8a868",
    groundLine: "#a88848",
    decor: "#e8d0a0",
  },
  {
    id: "vault_neon",
    label: "Néon coffre",
    premium: true,
    milestoneOnly: true,
    watermark: "buildings",
    watermarkColor: "rgba(90, 255, 225, 0.42)",
    sky: "#2b1d4d",
    ground: "#294a67",
    groundLine: "#173149",
    decor: "#59f5da",
  },
  {
    id: "bank_sunrise",
    label: "Aube banque",
    premium: true,
    milestoneOnly: true,
    watermark: "pyramids",
    watermarkColor: "rgba(220, 178, 88, 0.46)",
    sky: "#f4cf76",
    ground: "#c78f4d",
    groundLine: "#a9703b",
    decor: "#f0cf86",
  },
  {
    id: "royal_hall",
    label: "Hall royal",
    premium: true,
    milestoneOnly: true,
    watermark: "boats",
    watermarkColor: "rgba(184, 229, 255, 0.52)",
    sky: "#8ecff1",
    ground: "#3f86a8",
    groundLine: "#2a6682",
    decor: "#63b5dd",
  },
  {
    id: "snowy_mountain",
    label: "Montagne enneigée",
    premium: true,
    campaignOnly: true,
    watermark: "snow_mountain",
    watermarkColor: "rgba(220, 236, 248, 0.92)",
    sky: "#b8d4e8",
    ground: "#e8eef4",
    groundLine: "#98a8b8",
    decor: "#d0dce8",
  },
  {
    id: "cave",
    label: "Grotte",
    premium: true,
    campaignOnly: true,
    watermark: "stalactites",
    watermarkColor: "rgba(120, 100, 82, 0.82)",
    sky: "#1a1410",
    ground: "#5a4838",
    groundLine: "#3a2818",
    decor: "#6a5848",
  },
  {
    id: "volcano_eruption",
    label: "Volcan en éruption",
    premium: true,
    campaignOnly: true,
    watermark: "volcano",
    watermarkColor: "rgba(255, 130, 48, 0.92)",
    sky: "#9a2818",
    ground: "#5a2010",
    groundLine: "#3a1008",
    decor: "#7a3018",
  },
  {
    id: "farm_hills",
    label: "Ferme sur les collines",
    premium: true,
    campaignOnly: true,
    watermark: "farm_hills",
    watermarkColor: "rgba(88, 120, 64, 0.85)",
    sky: "#8ec8e8",
    ground: "#6a9a48",
    groundLine: "#4a7838",
    decor: "#7ab058",
  },
  {
    id: "medieval_castle",
    label: "Château médiéval",
    premium: true,
    campaignOnly: true,
    watermark: "medieval_castle",
    watermarkColor: "rgba(68, 62, 78, 0.58)",
    sky: "#8a98a8",
    ground: "#5a6848",
    groundLine: "#3e4838",
    decor: "#6a7858",
  },
  {
    id: "dense_forest",
    label: "Forêt dense",
    premium: true,
    campaignOnly: true,
    watermark: "dense_forest",
    watermarkColor: "rgba(18, 48, 32, 0.42)",
    sky: "#1a2820",
    ground: "#2a4030",
    groundLine: "#1a2818",
    decor: "#345038",
  },
];

export const GAME_BG_THEMES = [...FREE_GAME_BG_THEMES, ...PREMIUM_GAME_BG_THEMES];

const bgMap = Object.fromEntries(GAME_BG_THEMES.map((theme) => [theme.id, theme]));
const bgIds = new Set(GAME_BG_THEMES.map((theme) => theme.id));
const premiumBgIds = new Set(PREMIUM_GAME_BG_THEMES.map((theme) => theme.id));
const shopPremiumShapeIds = new Set(
  PREMIUM_AVATAR_SHAPES.filter(
    (shape) => !shape.milestoneOnly && !shape.campaignOnly
  ).map((shape) => shape.id)
);
const shopPremiumBgIds = new Set(
  PREMIUM_GAME_BG_THEMES.filter(
    (theme) => !theme.milestoneOnly && !theme.campaignOnly
  ).map((theme) => theme.id)
);
const colorIds = new Set(AVATAR_COLORS.map((c) => c.id));

export const DEFAULT_GAME_THEME = {
  bg: "sand",
  obstacleColor: "emerald",
};

export function isPremiumGameBg(themeId) {
  return premiumBgIds.has(themeId);
}

export function isPremiumAvatarShapeId(shapeId) {
  return isPremiumAvatarShape(shapeId);
}

export function isShopPremiumGameBg(themeId) {
  return shopPremiumBgIds.has(themeId);
}

export function isShopPremiumAvatarShape(shapeId) {
  return shopPremiumShapeIds.has(shapeId);
}

export function normalizeUnlockedColors(state) {
  if (!state) return;
  const raw = state.unlockedColors;
  if (!Array.isArray(raw)) {
    state.unlockedColors = [];
    return;
  }
  state.unlockedColors = [
    ...new Set(raw.filter((id) => AVATAR_COLORS.some((color) => color.id === id))),
  ];
}

export function isAvatarColorUnlocked(state, colorId) {
  if (!AVATAR_COLORS.some((color) => color.id === colorId)) return false;
  if (!isCampaignAvatarColor(colorId)) return true;
  normalizeUnlockedColors(state);
  return state.unlockedColors.includes(colorId);
}

export function normalizeAvatarColors(state) {
  if (!state) return;
  syncCampaignColorRewards(state);
  normalizeUnlockedColors(state);
  const fallback = AVATAR_COLORS.find((color) => !color.campaignOnly)?.id ?? "gold";
  if (!isAvatarColorUnlocked(state, state.avatarColor)) {
    state.avatarColor = fallback;
  }
  if (!isAvatarColorUnlocked(state, state.obstacleColor)) {
    const obstacleFallback = isAvatarColorUnlocked(state, DEFAULT_GAME_THEME.obstacleColor)
      ? DEFAULT_GAME_THEME.obstacleColor
      : fallback;
    state.obstacleColor = obstacleFallback;
  }
}

export function normalizeUnlockedShapes(state) {
  if (!state) return;
  const raw = state.unlockedShapes;
  if (!Array.isArray(raw)) {
    state.unlockedShapes = [];
    return;
  }
  state.unlockedShapes = [...new Set(raw.filter((id) => isPremiumAvatarShape(id)))];
}

export function isAvatarShapeUnlocked(state, shapeId) {
  if (!isPremiumAvatarShape(shapeId)) return true;
  normalizeUnlockedShapes(state);
  return state.unlockedShapes.includes(shapeId);
}

export function canBuyPremiumAvatarShape(state, shapeId) {
  if (!isPremiumAvatarShape(shapeId) || !shopPremiumShapeIds.has(shapeId)) return false;
  if (isAvatarShapeUnlocked(state, shapeId)) return false;
  const level = Math.floor(Number(state?.level) || 1);
  if (level < PREMIUM_BG_UNLOCK_LEVEL) return false;
  return (state.coins ?? 0) >= PREMIUM_PRICE_GOLD;
}

export function purchasePremiumAvatarShape(state, shapeId) {
  if (!isPremiumAvatarShape(shapeId)) return { ok: false, reason: "free" };
  if (!shopPremiumShapeIds.has(shapeId)) return { ok: false, reason: "milestone" };
  if (isAvatarShapeUnlocked(state, shapeId)) return { ok: false, reason: "owned" };
  const level = Math.floor(Number(state?.level) || 1);
  if (level < PREMIUM_BG_UNLOCK_LEVEL) return { ok: false, reason: "level" };
  if ((state.coins ?? 0) < PREMIUM_PRICE_GOLD) return { ok: false, reason: "coins" };
  state.coins -= PREMIUM_PRICE_GOLD;
  normalizeUnlockedShapes(state);
  state.unlockedShapes.push(shapeId);
  state.avatarShape = shapeId;
  return { ok: true };
}

export function normalizeAvatarShape(state) {
  if (!state) return;
  syncCampaignShapeRewards(state);
  normalizeAvatarColors(state);
  normalizeUnlockedShapes(state);
  if (
    isPremiumAvatarShape(state.avatarShape) &&
    !isAvatarShapeUnlocked(state, state.avatarShape)
  ) {
    state.avatarShape = "circle";
  }
}

export function normalizeUnlockedBgs(state) {
  if (!state) return;
  const raw = state.unlockedBgs;
  if (!Array.isArray(raw)) {
    state.unlockedBgs = [];
    return;
  }
  state.unlockedBgs = [...new Set(raw.filter((id) => premiumBgIds.has(id)))];
}

export function isGameBgUnlocked(state, themeId) {
  if (!isPremiumGameBg(themeId)) return true;
  normalizeUnlockedBgs(state);
  return state.unlockedBgs.includes(themeId);
}

export function canBuyPremiumGameBg(state, themeId) {
  if (!isPremiumGameBg(themeId) || !shopPremiumBgIds.has(themeId)) return false;
  if (isGameBgUnlocked(state, themeId)) return false;
  const level = Math.floor(Number(state?.level) || 1);
  if (level < PREMIUM_BG_UNLOCK_LEVEL) return false;
  return (state.coins ?? 0) >= PREMIUM_PRICE_GOLD;
}

export function purchasePremiumGameBg(state, themeId) {
  if (!isPremiumGameBg(themeId)) return { ok: false, reason: "free" };
  if (!shopPremiumBgIds.has(themeId)) return { ok: false, reason: "milestone" };
  if (isGameBgUnlocked(state, themeId)) return { ok: false, reason: "owned" };
  const level = Math.floor(Number(state?.level) || 1);
  if (level < PREMIUM_BG_UNLOCK_LEVEL) return { ok: false, reason: "level" };
  if ((state.coins ?? 0) < PREMIUM_PRICE_GOLD) return { ok: false, reason: "coins" };
  state.coins -= PREMIUM_PRICE_GOLD;
  normalizeUnlockedBgs(state);
  state.unlockedBgs.push(themeId);
  state.gameBg = themeId;
  return { ok: true };
}

export function normalizeGameTheme(state) {
  if (!state) return;
  syncCampaignBgRewards(state);
  normalizeUnlockedBgs(state);
  normalizeAvatarColors(state);
  if (!bgIds.has(state.gameBg)) state.gameBg = DEFAULT_GAME_THEME.bg;
  if (isPremiumGameBg(state.gameBg) && !isGameBgUnlocked(state, state.gameBg)) {
    state.gameBg = DEFAULT_GAME_THEME.bg;
  }
  if (!colorIds.has(state.obstacleColor) || !isAvatarColorUnlocked(state, state.obstacleColor)) {
    state.obstacleColor = DEFAULT_GAME_THEME.obstacleColor;
    if (!isAvatarColorUnlocked(state, state.obstacleColor)) {
      state.obstacleColor =
        AVATAR_COLORS.find((color) => !color.campaignOnly)?.id ?? DEFAULT_GAME_THEME.obstacleColor;
    }
  }
}

export function getGameTheme(state) {
  normalizeGameTheme(state);
  return buildRunTheme(state, state.gameBg);
}

export function buildRunTheme(state, bgId) {
  const bg = bgMap[bgId] ?? FREE_GAME_BG_THEMES[0];
  const obstacleColor = state.obstacleColor || DEFAULT_GAME_THEME.obstacleColor;
  const obstacleHex = getColorHex(obstacleColor);
  return {
    bgId: bg.id,
    sky: bg.sky,
    ground: bg.ground,
    groundLine: bg.groundLine,
    decor: bg.decor,
    watermark: bg.watermark ?? null,
    watermarkColor: bg.watermarkColor ?? null,
    premium: !!bg.premium,
    obstacleColor,
    obstacleHex,
    obstacleHexLight: lightenHex(obstacleHex, 0.22),
  };
}

/** Thème de piste en course campagne (fond premium si récompense / runBgId). */
export function resolveCampaignRunTheme(course, state) {
  const base = course?.theme ?? {};
  const obstacleHex = base.obstacleHex ?? "#c45a28";
  const obstacleHexLight = base.obstacleHexLight ?? "#e88850";
  if (course?.surfacePrelude) {
    return {
      ...base,
      obstacleHex,
      obstacleHexLight,
    };
  }
  const bgId =
    course?.runBgId ?? (course?.reward?.type === "bg" ? course.reward.bgId : null);
  if (!bgId) {
    return {
      ...base,
      obstacleHex,
      obstacleHexLight,
      twilightSky: Boolean(base.twilightSky),
      sunnySky: Boolean(base.sunnySky),
    };
  }
  const fromBg = buildRunTheme(state, bgId);
  return {
    ...fromBg,
    id: base.id ?? fromBg.id,
    sky: base.sky ?? fromBg.sky,
    ground: base.ground ?? fromBg.ground,
    groundLine: base.groundLine ?? fromBg.groundLine,
    decor: base.decor ?? fromBg.decor,
    obstacleHex: base.obstacleHex ?? obstacleHex,
    obstacleHexLight: base.obstacleHexLight ?? obstacleHexLight,
    watermark: base.watermark ?? fromBg.watermark,
    watermarkColor: base.watermarkColor ?? fromBg.watermarkColor,
    snowfall: Boolean(base.snowfall),
    twilightSky: Boolean(base.twilightSky),
    sunnySky: Boolean(base.sunnySky),
  };
}

export function getAvailableRunThemes(state) {
  normalizeGameTheme(state);
  normalizeUnlockedBgs(state);
  return GAME_BG_THEMES.filter(
    (bg) => !bg.premium || state.unlockedBgs.includes(bg.id)
  ).map((bg) => buildRunTheme(state, bg.id));
}

export function getAvailableRunShapes(state) {
  normalizeAvatarShape(state);
  normalizeUnlockedShapes(state);
  const ids = AVATAR_SHAPES.map((s) => s.id);
  for (const shape of PREMIUM_AVATAR_SHAPES) {
    if (state.unlockedShapes.includes(shape.id)) ids.push(shape.id);
  }
  return ids;
}

function lightenHex(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  if (Number.isNaN(n)) return hex;
  const r = Math.min(255, ((n >> 16) & 255) + 255 * amount);
  const g = Math.min(255, ((n >> 8) & 255) + 255 * amount);
  const b = Math.min(255, (n & 255) + 255 * amount);
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function gameBgSwatchHtml(themeId, selected) {
  const theme = bgMap[themeId] ?? FREE_GAME_BG_THEMES[0];
  const wmClass = theme.watermark ? ` bg-swatch--wm-${theme.watermark}` : "";
  const premiumClass = theme.premium ? " bg-swatch--premium" : "";
  return `<span class="bg-swatch${premiumClass}${wmClass} ${selected ? "selected" : ""}" style="--sky:${theme.sky};--ground:${theme.ground}" aria-hidden="true"></span>`;
}
