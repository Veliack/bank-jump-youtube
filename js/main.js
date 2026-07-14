import {
  initI18n,
  setLang,
  getLang,
  onLangChange,
  applyStaticI18n,
  updateLangSwitcher,
  t,
} from "./i18n.js";
import {
  loadState,
  saveState,
  flushStateToDisk,
  pushScore,
  averageScore,
  resetProgress,
  STARTING_COINS,
  REFERENCE_BET_RUNS,
} from "./storage.js";
import {
  MAX_LEVEL,
  getLevelTitle,
  getRefFloor,
  applyBetXp,
  applyCampaignXp,
  formatLevelLine,
  formatXpLine,
  normalizeLevelState,
} from "./levels.js";
import {
  MIN_STAKE,
  STAKE_STEP,
  BET_TIERS,
  evaluateTierBet,
  normalizeStake,
  maxAffordableStake,
  tierLabel,
  maxPacksForWallet,
} from "./betting.js";
import { Runner } from "./runner.js";
import {
  initGameAudio,
  initSoundPreference,
  isSoundEnabled,
  toggleSoundEnabled,
  unlockGameAudio,
  warmJumpSound,
  playBankWheelSpinSound,
  playBankWheelResultSound,
  playRunCountdownTickSound,
  playRunCountdownGoSound,
  playBetTargetReachedSound,
} from "./sounds.js";
import {
  BANK_WHEEL_EFFECTS,
  buildBankWheelSpinnerMarkup,
  getActiveBankWheelEffects,
  getBankWheelEffect,
  pickBankWheelEffectIndex,
  resetActiveBankWheelEffects,
  setActiveBankWheelEffects,
} from "./bankWheel.js";
import {
  pushBetHistory,
  formatHistoryDate,
  formatCoinDelta,
  modeLabelForHistory,
} from "./history.js";
import {
  COIN_SRC_OR,
  coinAmountHtml,
  injectCoinIcons,
  formatCoinDeltaHtml,
} from "./coins.js";
import {
  recordLeaderboardEntry,
} from "./leaderboard.js";
import {
  COFFRE_MILESTONES,
  normalizeCoffreProgress,
  syncCoffreMilestoneRewards,
  getMilestoneStatus,
  getMilestonesClaimableCount,
  getCurrentMilestoneProgress,
  claimMilestone,
} from "./coffreMilestones.js";
import {
  CAMPAIGN_COURSES,
  CAMPAIGN_TIER_COUNT,
  CAMPAIGN_COURSE_1,
  getCourseTier,
  getTierProgress,
  getTierStarsProgress,
  isTierUnlocked,
  isTierCompleted,
  getCurrentCampaignCourseId,
  getCourseById,
  getCampaignCourseForShape,
  getCampaignCourseForColor,
  getCampaignCourseForBg,
  getCampaignCourseForTrail,
  syncCampaignSavingsRewards,
  normalizeCampaignProgress,
  isCourseUnlocked,
  isCourseCompleted,
  isCrazyBetUnlocked,
  CRAZY_BET_UNLOCK_COURSE_ID,
  grantCourseReward,
  getCampaignRewardLabelKey,
  courseLengthMeters,
  countCoursePointBonuses,
  computeCourseStars,
  recordCourseStars,
  getCourseBestStars,
  formatCampaignStarsHtml,
  getCampaignCompletedCount,
  CAMPAIGN_TOTAL_COURSES,
} from "./campaign.js";
import {
  getTodayChallenge,
  getDailyProgressValue,
  applyRunToDaily,
  claimDailyReward,
  ensureDailyChallenge,
  getDailyRescueHint,
  getPendingDailyReward,
  resetTodayDailyChallenge,
  getChallengeTitle,
  getChallengeReward,
} from "./daily.js";
import { getBetWinPayout } from "./rewards.js";
import {
  AVATAR_SHAPES,
  PREMIUM_AVATAR_SHAPES,
  AVATAR_COLORS,
  getColorHex,
  avatarHtml,
  renderShapePreviewCanvas,
  hasProfile,
  sanitizePlayerName,
  isValidPlayerName,
  normalizeProfile,
} from "./avatar.js";
import {
  FREE_GAME_BG_THEMES,
  PREMIUM_GAME_BG_THEMES,
  PREMIUM_BG_UNLOCK_LEVEL,
  PREMIUM_BG_PRICE,
  isShopPremiumGameBg,
  isShopPremiumAvatarShape,
  gameBgSwatchHtml,
  getGameTheme,
  normalizeGameTheme,
  normalizeAvatarShape,
  isGameBgUnlocked,
  isAvatarShapeUnlocked,
  isAvatarColorUnlocked,
  purchasePremiumGameBg,
  getAvailableRunThemes,
  getAvailableRunShapes,
  resolveCampaignRunTheme,
} from "./personalization.js";
import {
  RUNNER_TRAILS,
  normalizeRunnerTrail,
  isTrailUnlocked,
  confettiTrailPreviewSvg,
  laserRedTrailPreviewSvg,
  grassGrowTrailPreviewSvg,
  fireTrailPreviewSvg,
  trailPreviewInnerHtml,
} from "./trails.js";
import {
  SAVINGS_STEP,
  SAVINGS_MIN_WALLET,
  SAVINGS_MAX_DEPOSIT,
  ACCOUNT_OPEN_COST,
  SAVINGS_DURATIONS,
  normalizeSavings,
  computeSavingsInterest,
  maxSavingsDeposit,
  getSavingsPhase,
  formatSavingsDate,
  formatSavingsCountdown,
  canOpenAccount,
  openSavingsAccount,
  startSavingsDeposit,
  claimSavingsDeposit,
  getActiveDeposit,
  getSavingsByAccount,
  getAnySavingsReadyPhase,
  isBonusSavingsUnlocked,
  SAVINGS_ACCOUNT_PRIMARY,
  SAVINGS_ACCOUNT_BONUS,
  BONUS_SAVINGS_UNLOCK_COURSE,
} from "./savings.js";
import {
  isSavingsNotifySupported,
  requestSavingsNotifyPermission,
  cancelSavingsNotification,
  syncSavingsNotification,
} from "./notifications.js";

const BET_TARGET_STEP = 10;
const PADLOCK_OPEN_SRC = "assets/padlock-open.png";
const PADLOCK_CLOSED_SRC = "assets/padlock-closed.png";
const ICON_BANK_SRC = "assets/icon-bank.png";
const APP_SPLASH_MIN_MS = 2000;

let state = loadState();
let currentRun = null;
let resultReturnScreen = "menu";
let rafId = null;
let lastTs = 0;
let runner = null;
let profileEditing = false;

const screens = {};
const el = {};
let profileDraft = { shape: "circle", color: "gold" };
const bankDraftByAccount = {
  [SAVINGS_ACCOUNT_PRIMARY]: { amount: SAVINGS_STEP, days: 14 },
  [SAVINGS_ACCOUNT_BONUS]: { amount: SAVINGS_STEP, days: 14 },
};
let gameCanvasLocked = false;
let fitCanvasRaf = null;
let fitCanvasDebounce = null;
let cachedGameScreenPad = null;
let pendingPremiumPurchase = null;
let selectedBetTier = "normal";
let stakeSteppersWired = false;

function cacheDom() {
  screens.menu = document.getElementById("screen-menu");
  screens.bet = document.getElementById("screen-bet");
  screens.game = document.getElementById("screen-game");
  screens.result = document.getElementById("screen-result");
  screens.history = document.getElementById("screen-history");
  screens.leaderboard = document.getElementById("screen-leaderboard");
  screens.bank = document.getElementById("screen-bank");
  screens.savingsHistory = document.getElementById("screen-savings-history");
  screens.profile = document.getElementById("screen-profile");

  const ids = {
    wallet: "wallet-display",
    levelDisplay: "level-display",
    xpFill: "xp-fill",
    xpText: "xp-text",
    playerStatBest: "player-stat-best",
    playerStatBestTraining: "player-stat-best-training",
    playerStatRef: "player-stat-ref",
    playerStatGain: "player-stat-gain",
    brokeOffer: "broke-offer",
    menuActions: "menu-actions",
    betBankRef: "bet-bank-ref",
    betCurrentGoldValue: "bet-current-gold-value",
    betStake: "bet-stake",
    btnStakeDown: "btn-stake-down",
    btnStakeUp: "btn-stake-up",
    betTierList: "bet-tier-list",
    btnBetBack: "btn-bet-back",
    btnBetConfirm: "btn-bet-confirm",
    hudWallet: "hud-wallet",
    hudMode: "hud-mode",
    hudScore: "hud-score",
    hudTarget: "hud-target",
    btnHudSound: "btn-hud-sound",
    canvas: "game-canvas",
    resultTitle: "result-title",
    resultBody: "result-body",
    btnResultContinue: "btn-result-continue",
    btnResultNextCourse: "btn-result-next-course",
    btnResultReplay: "btn-result-replay",
    historyList: "history-list",
    btnHistory: "btn-history",
    btnHistoryBack: "btn-history-back",
    leaderboardList: "leaderboard-list",
    campaignTierTrack: "campaign-tier-track",
    coffreProgress: "coffre-progress",
    btnLeaderboardBack: "btn-leaderboard-back",
    tuneSpeed: "tune-speed",
    tuneGravity: "tune-gravity",
    tuneJump: "tune-jump",
    tunePps: "tune-pps",
    tuneGapMin: "tune-gap-min",
    tuneGapMax: "tune-gap-max",
    profileName: "profile-name",
    avatarShapePicker: "avatar-shape-picker",
    avatarColorPicker: "avatar-color-picker",
    profilePreviewAvatar: "profile-preview-avatar",
    profilePreviewName: "profile-preview-name",
    btnProfileSave: "btn-profile-save",
    menuPlayerAvatar: "menu-player-avatar",
    menuPlayerName: "menu-player-name",
    menuPlayerBadges: "menu-player-badges",
    btnAvatarQuick: "btn-avatar-quick",
    avatarQuickPanel: "avatar-quick-panel",
    btnAvatarQuickClose: "btn-avatar-quick-close",
    btnAvatarQuickCloseBottom: "btn-avatar-quick-close-bottom",
    quickAvatarShapePicker: "quick-avatar-shape-picker",
    quickAvatarColorPicker: "quick-avatar-color-picker",
    quickGameBgPicker: "quick-game-bg-picker",
    quickObstacleColorPicker: "quick-obstacle-color-picker",
    quickTrailPicker: "quick-trail-picker",
    resetConfirmDialog: "reset-confirm-dialog",
    resetStartingCoins: "reset-starting-coins",
    btnResetCancel: "btn-reset-cancel",
    btnResetConfirm: "btn-reset-confirm",
    dailyRewardDialog: "daily-reward-dialog",
    dailyRewardAmount: "daily-reward-amount",
    btnDailyRewardOk: "btn-daily-reward-ok",
    bankOpenDialog: "bank-open-dialog",
    btnBankOpenOk: "btn-bank-open-ok",
    bankBonusOpenDialog: "bank-bonus-open-dialog",
    btnBankBonusOpenOk: "btn-bank-bonus-open-ok",
    crazyBetUnlockDialog: "crazy-bet-unlock-dialog",
    btnCrazyBetUnlockOk: "btn-crazy-bet-unlock-ok",
    bankDepositDialog: "bank-deposit-dialog",
    bankDepositDialogMessage: "bank-deposit-dialog-message",
    btnBankDepositOk: "btn-bank-deposit-ok",
    bankClaimDialog: "bank-claim-dialog",
    bankClaimDialogMessage: "bank-claim-dialog-message",
    btnBankClaimOk: "btn-bank-claim-ok",
    betCashoutDialog: "bet-cashout-dialog",
    betCashoutProfit: "bet-cashout-profit",
    betCashoutChallenge: "bet-cashout-challenge",
    betCashoutBonus: "bet-cashout-bonus",
    betCashoutScore: "bet-cashout-score",
    btnBetCashoutStop: "btn-bet-cashout-stop",
    btnBetCashoutContinue: "btn-bet-cashout-continue",
    bankWheelDialog: "bank-wheel-dialog",
    bankWheelSpinner: "bank-wheel-spinner",
    bankWheelResult: "bank-wheel-result",
    btnBankWheelSpin: "btn-bank-wheel-spin",
    btnBankWheelContinue: "btn-bank-wheel-continue",
    runCountdown: "run-countdown",
    bgPremiumLevelDialog: "bg-premium-level-dialog",
    bgPremiumLevelDialogTitle: "bg-premium-level-dialog-title",
    bgPremiumLevelMessage: "bg-premium-level-message",
    btnBgPremiumLevelOk: "btn-bg-premium-level-ok",
    bgPremiumBuyDialog: "bg-premium-buy-dialog",
    bgPremiumBuyDialogTitle: "bg-premium-buy-dialog-title",
    bgPremiumBuyMessage: "bg-premium-buy-message",
    btnBgPremiumBuyCancel: "btn-bg-premium-buy-cancel",
    btnBgPremiumBuyConfirm: "btn-bg-premium-buy-confirm",
    welcomeDialog: "welcome-dialog",
    welcomeTabBank: "welcome-tab-bank",
    welcomeTabTrack: "welcome-tab-track",
    welcomePanelBank: "welcome-panel-bank",
    welcomePanelTrack: "welcome-panel-track",
    btnWelcomeOk: "btn-welcome-ok",
    btnWelcomeHelp: "btn-welcome-help",
    btnWelcomePrivacy: "btn-welcome-privacy",
    privacyDialog: "privacy-dialog",
    btnPrivacyClose: "btn-privacy-close",
    btnLangToggle: "btn-lang-toggle",
    btnResetProgress: "btn-reset-progress",
    langDialog: "lang-dialog",
    btnLangClose: "btn-lang-close",
    btnGoBank: "btn-go-bank",
    coffreBankPadlock: "coffre-bank-padlock",
    bankBody: "bank-body",
    bankWalletDisplay: "bank-wallet-display",
    btnSavingsHistory: "btn-savings-history",
    savingsHistoryList: "savings-history-list",
    btnSavingsHistoryBack: "btn-savings-history-back",
    btnBankBack: "btn-bank-back",
  };

  for (const [key, id] of Object.entries(ids)) {
    el[key] = document.getElementById(id);
  }
}

function showScreen(name) {
  Object.values(screens).forEach((s) => s?.classList.remove("active"));
  screens[name]?.classList.add("active");
  document.body.classList.toggle("in-game", name === "game");
  if (name === "game") {
    requestAnimationFrame(() => fitGameCanvas());
  }
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT_LANDSCAPE = 280;
const CANVAS_HEIGHT_PORTRAIT = 512;
const GROUND_BAND_PORTRAIT = 64;
const GROUND_BAND_LANDSCAPE = 48;
const MAX_RENDER_DPR = 5;

function fitGameCanvas() {
  if (!el.canvas) return;
  const stage = document.getElementById("game-stage");
  const screen = screens.game;
  if (!stage || !screen?.classList.contains("active")) return;

  const isPortrait = window.innerHeight >= window.innerWidth;
  const bufferH = isPortrait ? CANVAS_HEIGHT_PORTRAIT : CANVAS_HEIGHT_LANDSCAPE;
  const groundBand = isPortrait ? GROUND_BAND_PORTRAIT : GROUND_BAND_LANDSCAPE;

  const viewportH = window.visualViewport?.height ?? window.innerHeight;
  const maxW = stage.clientWidth || window.innerWidth - 16;
  const hud = screen.querySelector(".game-hud");
  const hint = screen.querySelector(".controls-hint");
  if (cachedGameScreenPad == null) {
    cachedGameScreenPad =
      parseFloat(getComputedStyle(screen).paddingTop) +
      parseFloat(getComputedStyle(screen).paddingBottom);
  }
  const hudReserve = isPortrait
    ? Math.max(26, Math.round((hud?.offsetHeight ?? 36) * 0.9))
    : (hud?.offsetHeight ?? 36);
  const hintReserve = isPortrait
    ? Math.max(14, Math.round((hint?.offsetHeight ?? 24) * 0.85))
    : (hint?.offsetHeight ?? 28);
  const reserved =
    hudReserve +
    hintReserve +
    cachedGameScreenPad +
    (isPortrait ? 6 : 8);
  const maxH = Math.max(200, viewportH - reserved);

  const deviceDpr = window.devicePixelRatio || 1;
  // Keep internal canvas resolution high enough on phones/tablets.
  const renderDpr = Math.min(MAX_RENDER_DPR, Math.max(1, deviceDpr));

  // Buffer must match display aspect — otherwise the bitmap is stretched (portrait bug).
  runner?.resizeCanvasBuffer(bufferH, groundBand, renderDpr);
  const logicalH = runner?.logicalHeight ?? bufferH;

  const displayScale = Math.min(maxW / CANVAS_WIDTH, maxH / logicalH);
  const displayW = Math.round(CANVAS_WIDTH * displayScale);
  const displayH = Math.round(logicalH * displayScale);

  stage.style.justifyContent = "center";
  stage.style.alignItems = "flex-start";

  el.canvas.style.width = `${displayW}px`;
  el.canvas.style.height = `${displayH}px`;
  el.canvas.style.aspectRatio = `${CANVAS_WIDTH} / ${logicalH}`;
}

function scheduleFitGameCanvas() {
  if (fitCanvasDebounce) clearTimeout(fitCanvasDebounce);
  const delay = gameCanvasLocked ? 180 : 0;
  fitCanvasDebounce = setTimeout(() => {
    fitCanvasDebounce = null;
    if (fitCanvasRaf) cancelAnimationFrame(fitCanvasRaf);
    fitCanvasRaf = requestAnimationFrame(() => {
      fitCanvasRaf = null;
      fitGameCanvas();
    });
  }, delay);
}

/** Moyenne des 7 derniers paris ; emplacements vides = plancher du niveau. */
function getReferenceFormAverage() {
  const floor = getRefFloor(state.level ?? 1);
  const scores = state.recentScores ?? [];
  if (!scores.length) return null;
  if (scores.length < REFERENCE_BET_RUNS) {
    const sum = scores.reduce((a, b) => a + b, 0);
    const missing = REFERENCE_BET_RUNS - scores.length;
    return Math.round((sum + missing * floor) / REFERENCE_BET_RUNS);
  }
  return averageScore(scores);
}

function isPlayerBroke() {
  return (state.coins ?? 0) < MIN_STAKE;
}

function getReferenceScore() {
  const floor = getRefFloor(state.level ?? 1);
  const recent = getReferenceFormAverage();
  if (recent == null) return floor;
  return Math.max(recent, floor);
}

/** Référence affichée (arrondie au pas de 10 pts, comme la cible minimum du pari). */
function getReferenceScoreDisplay() {
  const ref = getReferenceScore();
  return Math.ceil(ref / BET_TARGET_STEP) * BET_TARGET_STEP;
}

function getPlayerAppearance() {
  normalizeRunnerTrail(state);
  return {
    shape: state.avatarShape || "circle",
    color: state.avatarColor || "gold",
    trail: state.runnerTrail || "none",
  };
}

function trailLabel(trailId) {
  return t(`trail.${trailId}`);
}

function syncRunnerAppearance() {
  if (!runner) return;
  if (!runner.running) {
    runner.appearance = getPlayerAppearance();
    if (!runner.campaignConfig) {
      runner.theme = getGameTheme(state);
    }
  } else if (!runner.dimensionActive && !runner.dimensionLifeUsed) {
    runner.appearance = getPlayerAppearance();
    if (!runner.campaignConfig) {
      runner.theme = getGameTheme(state);
    }
  }
  if (screens.game?.classList.contains("active")) {
    runner.draw();
  }
}

function applyPersonalizationLive(patch) {
  if (patch.shape != null) {
    state.avatarShape = patch.shape;
    profileDraft.shape = patch.shape;
  }
  if (patch.color != null) {
    state.avatarColor = patch.color;
    profileDraft.color = patch.color;
  }
  if (patch.bg != null) state.gameBg = patch.bg;
  if (patch.obstacleColor != null) state.obstacleColor = patch.obstacleColor;
  if (patch.trail != null) state.runnerTrail = patch.trail;
  normalizeProfile(state);
  normalizeAvatarShape(state);
  normalizeGameTheme(state);
  normalizeRunnerTrail(state);
  saveState(state);
  renderPlayerBar();
  syncRunnerAppearance();
}

function applyAvatarLive(shape, color) {
  applyPersonalizationLive({ shape, color });
}

function avatarShapeLabel(id) {
  return t(`avatar.shape.${id}`);
}

function avatarColorLabel(id) {
  return t(`avatar.color.${id}`);
}

function themeLabel(id) {
  return t(`theme.${id}`);
}

function buildColorPickerHtml(selectedId, dataAttr, { showLocked = true } = {}) {
  return AVATAR_COLORS.map((c) => {
    const owned = isAvatarColorUnlocked(state, c.id);
    const selected = c.id === selectedId;
    if (!owned) {
      if (!c.campaignOnly || !showLocked) return "";
      const courseId = getCampaignCourseForColor(c.id);
      return `
    <button type="button" class="avatar-opt color-opt color-opt--locked" data-locked-color="${c.id}" aria-label="${avatarColorLabel(c.id)}" style="--swatch:${c.hex}">
      <span class="color-swatch"></span>
      <span class="bg-theme-badge bg-theme-badge--lock">${escapeHtml(t("customize.campaignBadge", { n: courseId }))}</span>
    </button>`;
    }
    const attr =
      dataAttr === "obstacle" ? `data-ob-color="${c.id}"` : `data-color="${c.id}"`;
    return `
    <button type="button" class="avatar-opt color-opt ${selected ? "selected" : ""}" ${attr} aria-label="${avatarColorLabel(c.id)}" aria-pressed="${selected}" style="--swatch:${c.hex}">
      <span class="color-swatch"></span>
    </button>`;
  }).join("");
}

function wireColorPickerClicks(colorEl, onPick, dataAttr) {
  if (!colorEl) return;
  const attr = dataAttr === "obstacle" ? "obColor" : "color";
  colorEl.querySelectorAll(`[data-${dataAttr === "obstacle" ? "ob-color" : "color"}]`).forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset[attr]);
  });
  colorEl.querySelectorAll("[data-locked-color]").forEach((btn) => {
    btn.onclick = () => {
      openPremiumLevelDialog("campaignColor", {
        courseId: getCampaignCourseForColor(btn.dataset.lockedColor),
      });
    };
  });
}

function resolveShapeLockInfo(shape) {
  if (isAvatarShapeUnlocked(state, shape.id)) return { kind: "owned" };
  const courseId = getCampaignCourseForShape(shape.id);
  if (courseId) return { kind: "campaign", courseId };
  if (shape.milestoneOnly) return { kind: "milestone" };
  if (shape.campaignOnly) return { kind: "campaign", courseId: null };
  if (isShopPremiumAvatarShape(shape.id)) return { kind: "shop" };
  return { kind: "unknown" };
}

function resolveBgLockInfo(theme) {
  if (isGameBgUnlocked(state, theme.id)) return { kind: "owned" };
  const courseId = getCampaignCourseForBg(theme.id);
  if (courseId) return { kind: "campaign", courseId };
  if (theme.milestoneOnly) return { kind: "milestone" };
  if (theme.campaignOnly) return { kind: "campaign", courseId: null };
  if (isShopPremiumGameBg(theme.id)) {
    const level = Math.floor(Number(state.level) || 1);
    if (level < PREMIUM_BG_UNLOCK_LEVEL) return { kind: "shopLevel" };
    return { kind: "shop" };
  }
  return { kind: "unknown" };
}

function openShapeOrBgLockDialog(kind, id) {
  if (kind === "shape") {
    const shape = PREMIUM_AVATAR_SHAPES.find((s) => s.id === id);
    if (!shape) return;
    const lock = resolveShapeLockInfo(shape);
    if (lock.kind === "campaign") {
      openPremiumLevelDialog("campaign", { courseId: lock.courseId });
    } else if (lock.kind === "milestone") {
      openPremiumLevelDialog("milestone");
    } else if (lock.kind === "shop") {
      openPremiumLevelDialog("shape");
    }
    return;
  }
  const theme = PREMIUM_GAME_BG_THEMES.find((entry) => entry.id === id);
  if (!theme) return;
  const lock = resolveBgLockInfo(theme);
  if (lock.kind === "campaign") {
    openPremiumLevelDialog("campaignBg", { courseId: lock.courseId });
  } else if (lock.kind === "milestone") {
    openPremiumLevelDialog("milestone");
  } else if (lock.kind === "shop" || lock.kind === "shopLevel") {
    openPremiumLevelDialog("bg");
  }
}

function premiumShapePreviewHtml(shapeId, colorId, size = 40) {
  return `<canvas data-shape-preview="${escapeHtml(shapeId)}" data-shape-color="${escapeHtml(colorId)}" data-shape-size="${size}" aria-hidden="true"></canvas>`;
}

function buildAvatarPickers(shapeEl, colorEl, draft, onPick, { showPremium = true } = {}) {
  if (!shapeEl || !colorEl) return;
  normalizeAvatarShape(state);

  const freeHtml = AVATAR_SHAPES.map(
    (s) => `
    <button type="button" class="avatar-opt ${s.id === draft.shape ? "selected" : ""}" data-shape="${s.id}" aria-label="${avatarShapeLabel(s.id)}" aria-pressed="${s.id === draft.shape}">
      ${avatarHtml(s.id, draft.color, "avatar-md")}
    </button>`
  ).join("");

  let premiumBlock = "";
  if (showPremium) {
    const premiumHtml = PREMIUM_AVATAR_SHAPES.map((shape) => {
      const owned = isAvatarShapeUnlocked(state, shape.id);
      const selected = shape.id === draft.shape;
      const lock = resolveShapeLockInfo(shape);
      if (owned) {
        return `
    <button type="button" class="avatar-opt shape-theme-opt ${selected ? "selected" : ""}" data-shape="${shape.id}" aria-label="${avatarShapeLabel(shape.id)}" aria-pressed="${selected}">
      ${premiumShapePreviewHtml(shape.id, draft.color)}
    </button>`;
      }
      if (lock.kind === "campaign") {
        const courseId = lock.courseId;
        const badge = courseId
          ? escapeHtml(t("customize.campaignBadge", { n: courseId }))
          : "?";
        return `
    <button type="button" class="avatar-opt shape-theme-opt shape-theme-opt--locked" data-locked-shape="${shape.id}" aria-label="${avatarShapeLabel(shape.id)}">
      ${premiumShapePreviewHtml(shape.id, draft.color)}
      <span class="bg-theme-badge bg-theme-badge--lock">${badge}</span>
    </button>`;
      }
      if (lock.kind === "milestone") {
        return `
    <button type="button" class="avatar-opt shape-theme-opt shape-theme-opt--locked" data-locked-shape="${shape.id}" aria-label="${avatarShapeLabel(shape.id)}">
      ${premiumShapePreviewHtml(shape.id, draft.color)}
      <span class="bg-theme-badge bg-theme-badge--lock">${escapeHtml(t("customize.milestoneBadge"))}</span>
    </button>`;
      }
      return `
    <button type="button" class="avatar-opt shape-theme-opt shape-theme-opt--locked" data-locked-shape="${shape.id}" aria-label="${avatarShapeLabel(shape.id)}">
      ${premiumShapePreviewHtml(shape.id, draft.color)}
      <span class="bg-theme-badge bg-theme-badge--lock">?</span>
    </button>`;
    }).join("");

    premiumBlock = `
    <p class="field-label personalize-premium-heading">${escapeHtml(t("customize.shapePremium"))}</p>
    ${premiumHtml}`;
  }

  shapeEl.innerHTML = `${freeHtml}${premiumBlock}`;

  colorEl.innerHTML = buildColorPickerHtml(draft.color, "avatar", { showLocked: showPremium });

  shapeEl.querySelectorAll("[data-shape]").forEach((btn) => {
    btn.onclick = () => {
      onPick({ shape: btn.dataset.shape, color: draft.color });
    };
  });
  if (showPremium) {
    shapeEl.querySelectorAll("[data-locked-shape]").forEach((btn) => {
      btn.onclick = () => openShapeOrBgLockDialog("shape", btn.dataset.lockedShape);
    });
  }

  wireColorPickerClicks(colorEl, (color) => {
    onPick({ shape: draft.shape, color });
  }, "avatar");

  renderMilestoneShapeCanvases(shapeEl);
}

function buildGameBgPicker(bgEl, selectedBg, onPick) {
  if (!bgEl) return;
  normalizeGameTheme(state);

  const freeHtml = FREE_GAME_BG_THEMES.map(
    (theme) => `
    <button type="button" class="avatar-opt bg-theme-opt ${theme.id === selectedBg ? "selected" : ""}" data-bg="${theme.id}" aria-label="${themeLabel(theme.id)}" aria-pressed="${theme.id === selectedBg}">
      ${gameBgSwatchHtml(theme.id, theme.id === selectedBg)}
    </button>`
  ).join("");

  const premiumHtml = PREMIUM_GAME_BG_THEMES.map((theme) => {
    const owned = isGameBgUnlocked(state, theme.id);
    const selected = theme.id === selectedBg;
    const lock = resolveBgLockInfo(theme);
    if (owned) {
      return `
    <button type="button" class="avatar-opt bg-theme-opt ${selected ? "selected" : ""}" data-bg="${theme.id}" aria-label="${themeLabel(theme.id)}" aria-pressed="${selected}">
      ${gameBgSwatchHtml(theme.id, selected)}
    </button>`;
    }
    if (lock.kind === "campaign") {
      const courseId = lock.courseId;
      const badge = courseId
        ? escapeHtml(t("customize.campaignBadge", { n: courseId }))
        : "?";
      return `
    <button type="button" class="avatar-opt bg-theme-opt bg-theme-opt--locked" data-locked-bg="${theme.id}" aria-label="${themeLabel(theme.id)}">
      ${gameBgSwatchHtml(theme.id, false)}
      <span class="bg-theme-badge bg-theme-badge--lock">${badge}</span>
    </button>`;
    }
    if (lock.kind === "milestone") {
      return `
    <button type="button" class="avatar-opt bg-theme-opt bg-theme-opt--locked" data-locked-bg="${theme.id}" aria-label="${themeLabel(theme.id)}">
      ${gameBgSwatchHtml(theme.id, false)}
      <span class="bg-theme-badge bg-theme-badge--lock">${escapeHtml(t("customize.milestoneBadge"))}</span>
    </button>`;
    }
    if (lock.kind === "shopLevel") {
      return `
    <button type="button" class="avatar-opt bg-theme-opt bg-theme-opt--locked" data-locked-bg="${theme.id}" aria-label="${themeLabel(theme.id)}">
      ${gameBgSwatchHtml(theme.id, false)}
      <span class="bg-theme-badge bg-theme-badge--lock">${escapeHtml(t("customize.bgLevelBadge", { level: PREMIUM_BG_UNLOCK_LEVEL }))}</span>
    </button>`;
    }
    if (lock.kind === "shop") {
      return `
    <button type="button" class="avatar-opt bg-theme-opt bg-theme-opt--buy" data-buy-bg="${theme.id}" aria-label="${themeLabel(theme.id)}" title="${escapeHtml(t("customize.bgBuyTitle", { price: PREMIUM_BG_PRICE }))}">
      ${gameBgSwatchHtml(theme.id, false)}
      <span class="bg-theme-badge bg-theme-badge--price">${coinAmountHtml(PREMIUM_BG_PRICE, { size: 14 })}</span>
    </button>`;
    }
    return `
    <button type="button" class="avatar-opt bg-theme-opt bg-theme-opt--locked" data-locked-bg="${theme.id}" aria-label="${themeLabel(theme.id)}">
      ${gameBgSwatchHtml(theme.id, false)}
      <span class="bg-theme-badge bg-theme-badge--lock">?</span>
    </button>`;
  }).join("");

  bgEl.innerHTML = `
    ${freeHtml}
    <p class="field-label personalize-premium-heading">${escapeHtml(t("customize.bgPremium"))}</p>
    ${premiumHtml}
  `;

  bgEl.querySelectorAll("[data-bg]").forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset.bg);
  });
  bgEl.querySelectorAll("[data-buy-bg]").forEach((btn) => {
    btn.onclick = () => openPremiumBuyDialog("bg", btn.dataset.buyBg);
  });
  bgEl.querySelectorAll("[data-locked-bg]").forEach((btn) => {
    btn.onclick = () => openShapeOrBgLockDialog("bg", btn.dataset.lockedBg);
  });
}

function openPremiumLevelDialog(kind, { courseId } = {}) {
  if (!el.bgPremiumLevelDialog) return;
  const lead = el.bgPremiumLevelMessage;
  if (lead) {
    if (kind === "bg") {
      lead.textContent = t("bgPremium.levelLead", { level: PREMIUM_BG_UNLOCK_LEVEL });
    } else if (
      kind === "campaign" ||
      kind === "campaignColor" ||
      kind === "campaignBg" ||
      kind === "campaignTrail"
    ) {
      const hintKey =
        kind === "campaignColor"
          ? "customize.campaignColorHint"
          : kind === "campaignBg"
          ? "customize.campaignBgHint"
          : kind === "campaignTrail"
          ? "customize.campaignTrailHint"
          : "customize.campaignHint";
      lead.textContent = t(hintKey, { n: courseId });
    } else if (kind === "milestone") {
      lead.textContent = t("customize.milestoneHint");
    } else {
      lead.textContent = t("shapePremium.levelLead", { level: PREMIUM_BG_UNLOCK_LEVEL });
    }
  }
  if (el.bgPremiumLevelDialogTitle) {
    if (kind === "bg") {
      el.bgPremiumLevelDialogTitle.textContent = t("bgPremium.levelTitle");
    } else if (
      kind === "campaign" ||
      kind === "campaignColor" ||
      kind === "campaignBg" ||
      kind === "campaignTrail"
    ) {
      el.bgPremiumLevelDialogTitle.textContent = t("customize.campaignTitle");
    } else if (kind === "milestone") {
      el.bgPremiumLevelDialogTitle.textContent = t("customize.milestoneTitle");
    } else {
      el.bgPremiumLevelDialogTitle.textContent = t("shapePremium.levelTitle");
    }
  }
  el.bgPremiumLevelDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBgPremiumLevelOk?.focus();
}

function closePremiumLevelDialog() {
  el.bgPremiumLevelDialog?.classList.add("hidden");
  if (
    el.bgPremiumBuyDialog?.classList.contains("hidden") &&
    el.bgPremiumLevelDialog?.classList.contains("hidden")
  ) {
    document.body.classList.remove("game-dialog-open");
  }
}

function openPremiumBuyDialog(kind, id) {
  if (!el.bgPremiumBuyDialog || kind !== "bg") return;
  pendingPremiumPurchase = { kind, id };
  const name = themeLabel(id);
  if (el.bgPremiumBuyMessage) {
    el.bgPremiumBuyMessage.innerHTML = injectCoinIcons(
      t("bgPremium.buyMessage", { name, price: PREMIUM_BG_PRICE }),
      20
    );
  }
  if (el.bgPremiumBuyDialogTitle) {
    el.bgPremiumBuyDialogTitle.textContent = t("bgPremium.buyTitle");
  }
  el.bgPremiumBuyDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBgPremiumBuyConfirm?.focus();
}

function closePremiumBuyDialog() {
  el.bgPremiumBuyDialog?.classList.add("hidden");
  pendingPremiumPurchase = null;
  if (el.bgPremiumLevelDialog?.classList.contains("hidden")) {
    document.body.classList.remove("game-dialog-open");
  }
}

function confirmPremiumBuy() {
  const purchase = pendingPremiumPurchase;
  closePremiumBuyDialog();
  if (!purchase) return;
  if (purchase.kind === "bg") {
    tryPurchaseGameBg(purchase.id);
  }
}

function initPremiumDialogs() {
  el.btnBgPremiumLevelOk?.addEventListener("click", closePremiumLevelDialog);
  el.bgPremiumLevelDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());

  el.btnBgPremiumBuyCancel?.addEventListener("click", closePremiumBuyDialog);
  el.btnBgPremiumBuyConfirm?.addEventListener("click", confirmPremiumBuy);
  el.bgPremiumBuyDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function tryPurchaseGameBg(themeId) {
  const res = purchasePremiumGameBg(state, themeId);
  if (!res.ok) {
    if (res.reason === "level") {
      openPremiumLevelDialog("bg");
    } else if (res.reason === "coins") {
      alert(t("customize.bgNeedCoins", { price: PREMIUM_BG_PRICE }));
    }
    return;
  }
  saveState(state);
  renderPlayerBar();
  renderStats();
  syncRunnerAppearance();
  buildQuickPersonalizationPickers();
}

function buildTrailPicker(trailEl, draft, onPick) {
  if (!trailEl) return;
  normalizeRunnerTrail(state);
  const previewColor = getColorHex(draft.color || "gold");
  const html = RUNNER_TRAILS.map((trail) => {
    const owned = isTrailUnlocked(state, trail.id);
    const selected = (draft.trail || "none") === trail.id;
    const label = trailLabel(trail.id);
    const previewStyle = trail.followsRunnerColor
      ? `--trail-color:${previewColor}`
      : "";
    const previewInner = trailPreviewInnerHtml(trail.id, previewColor);
    if (owned) {
      return `
    <button type="button" class="avatar-opt trail-opt ${selected ? "selected" : ""}" data-trail="${trail.id}" aria-label="${escapeHtml(label)}" aria-pressed="${selected}" style="${previewStyle}">
      ${previewInner}
    </button>`;
    }
    const courseId = getCampaignCourseForTrail(trail.id);
    const badge = courseId
      ? escapeHtml(t("customize.campaignBadge", { n: courseId }))
      : "?";
    return `
    <button type="button" class="avatar-opt trail-opt trail-opt--locked" data-locked-trail="${trail.id}" aria-label="${escapeHtml(label)}" style="${previewStyle}">
      ${previewInner}
      <span class="bg-theme-badge bg-theme-badge--lock">${badge}</span>
    </button>`;
  }).join("");

  trailEl.innerHTML = `<div class="trail-picker-row">${html}</div>`;

  trailEl.querySelectorAll("[data-trail]").forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset.trail);
  });
  trailEl.querySelectorAll("[data-locked-trail]").forEach((btn) => {
    btn.onclick = () => {
      const courseId = getCampaignCourseForTrail(btn.dataset.lockedTrail);
      openPremiumLevelDialog("campaignTrail", { courseId });
    };
  });
}

function buildObstacleColorPicker(colorEl, draft, onPick) {
  if (!colorEl) return;
  colorEl.innerHTML = buildColorPickerHtml(draft.obstacleColor, "obstacle", {
    showLocked: true,
  });
  wireColorPickerClicks(colorEl, onPick, "obstacle");
}

function getPersonalizationDraft() {
  normalizeAvatarShape(state);
  normalizeGameTheme(state);
  return {
    ...getPlayerAppearance(),
    bg: state.gameBg,
    obstacleColor: state.obstacleColor,
    trail: state.runnerTrail || "none",
  };
}

function buildQuickPersonalizationPickers() {
  const draft = getPersonalizationDraft();
  buildAvatarPickers(
    el.quickAvatarShapePicker,
    el.quickAvatarColorPicker,
    draft,
    (next) => {
      applyPersonalizationLive({ shape: next.shape, color: next.color });
      buildQuickPersonalizationPickers();
    }
  );
  buildGameBgPicker(el.quickGameBgPicker, draft.bg, (bg) => {
    applyPersonalizationLive({ bg });
    buildQuickPersonalizationPickers();
  });
  buildObstacleColorPicker(el.quickObstacleColorPicker, draft, (obstacleColor) => {
    applyPersonalizationLive({ obstacleColor });
    buildQuickPersonalizationPickers();
  });
  buildTrailPicker(el.quickTrailPicker, draft, (trail) => {
    applyPersonalizationLive({ trail });
    buildQuickPersonalizationPickers();
  });
}

function openQuickAvatarPanel() {
  if (!hasProfile(state)) return;
  buildQuickPersonalizationPickers();
  el.avatarQuickPanel?.classList.remove("hidden");
  document.body.classList.add("avatar-quick-open");
  el.btnAvatarQuickClose?.focus();
}

function closeQuickAvatarPanel() {
  el.avatarQuickPanel?.classList.add("hidden");
  document.body.classList.remove("avatar-quick-open");
}

function initQuickAvatarPanel() {
  el.btnAvatarQuick?.addEventListener("click", openQuickAvatarPanel);
  el.btnAvatarQuickClose?.addEventListener("click", closeQuickAvatarPanel);
  el.btnAvatarQuickCloseBottom?.addEventListener("click", closeQuickAvatarPanel);
  el.avatarQuickPanel?.addEventListener("click", (e) => {
    if (e.target === el.avatarQuickPanel) closeQuickAvatarPanel();
  });
  el.avatarQuickPanel
    ?.querySelector(".avatar-quick-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function updateResetCoinsLine() {
  const line = document.querySelector("[data-reset-coins-line]");
  if (line) line.innerHTML = t("reset.coins", { coins: STARTING_COINS });
}

function openResetConfirmDialog() {
  if (!el.resetConfirmDialog) return;
  updateResetCoinsLine();
  el.resetConfirmDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnResetCancel?.focus();
}

function closeResetConfirmDialog() {
  el.resetConfirmDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function confirmResetProgress() {
  void cancelSavingsNotification();
  resetProgress();
  state = loadState();
  syncTuningInputs();
  closeResetConfirmDialog();
  if (!hasProfile(state)) {
    openProfileScreen(false);
  } else {
    buildMenu();
    showScreen("menu");
  }
}

function initResetConfirmDialog() {
  el.btnResetProgress?.addEventListener("click", openResetConfirmDialog);
  el.btnResetCancel?.addEventListener("click", closeResetConfirmDialog);
  el.btnResetConfirm?.addEventListener("click", confirmResetProgress);
  el.resetConfirmDialog?.addEventListener("click", (e) => {
    if (e.target === el.resetConfirmDialog) closeResetConfirmDialog();
  });
  el.resetConfirmDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openDailyRewardDialog(reward) {
  if (!el.dailyRewardDialog || reward == null) return;
  if (el.dailyRewardAmount) {
    el.dailyRewardAmount.innerHTML = coinAmountHtml(reward, { size: 28 });
  }
  el.dailyRewardDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnDailyRewardOk?.focus();
}

function closeDailyRewardDialog() {
  el.dailyRewardDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function saveStateWithCoffreProgress() {
  normalizeCoffreProgress(state);
  saveState(state);
}

function initPersistenceFlush() {
  const flush = () => {
    try {
      ensureDailyChallenge(state);
      normalizeCoffreProgress(state);
      flushStateToDisk(state);
    } catch (err) {
      console.warn("[Bank Jump] background save skipped", err);
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", flush);
}

function quitGame() {
  flushStateToDisk(state);
  const cap = typeof window !== "undefined" ? window.Capacitor : null;
  if (cap?.isNativePlatform?.()) {
    const exitApp = cap.Plugins?.App?.exitApp;
    if (exitApp) {
      void exitApp.call(cap.Plugins.App);
      return;
    }
  }
  window.close();
  window.setTimeout(() => {
    if (!document.hidden) alert(t("menu.quitHint"));
  }, 250);
}

function confirmDailyRewardClaim() {
  const gained = claimDailyReward(state);
  if (gained) {
    saveStateWithCoffreProgress();
    renderStats();
    renderDailyChallenge();
  }
  closeDailyRewardDialog();
}

function initDailyRewardDialog() {
  el.btnDailyRewardOk?.addEventListener("click", confirmDailyRewardClaim);
  el.dailyRewardDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openBankOpenDialog() {
  if (!el.bankOpenDialog) return;
  el.bankOpenDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBankOpenOk?.focus();
}

function closeBankOpenDialog() {
  el.bankOpenDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function confirmBankOpenDialog() {
  closeBankOpenDialog();
  renderBankScreen();
}

function initBankOpenDialog() {
  el.btnBankOpenOk?.addEventListener("click", confirmBankOpenDialog);
  el.bankOpenDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openBankBonusOpenDialog() {
  if (!el.bankBonusOpenDialog) return;
  el.bankBonusOpenDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBankBonusOpenOk?.focus();
}

function closeBankBonusOpenDialog() {
  el.bankBonusOpenDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function confirmBankBonusOpenDialog() {
  closeBankBonusOpenDialog();
  renderBankScreen();
}

function initBankBonusOpenDialog() {
  el.btnBankBonusOpenOk?.addEventListener("click", confirmBankBonusOpenDialog);
  el.bankBonusOpenDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openCrazyBetUnlockDialog() {
  if (!el.crazyBetUnlockDialog) return;
  el.crazyBetUnlockDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnCrazyBetUnlockOk?.focus();
}

function closeCrazyBetUnlockDialog() {
  el.crazyBetUnlockDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function initCrazyBetUnlockDialog() {
  el.btnCrazyBetUnlockOk?.addEventListener("click", closeCrazyBetUnlockDialog);
  el.crazyBetUnlockDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openBankDepositDialog(amount, days) {
  if (!el.bankDepositDialog) return;
  if (el.bankDepositDialogMessage) {
    el.bankDepositDialogMessage.innerHTML = injectCoinIcons(
      t("bank.depositOk", { amount, days }),
      22
    );
  }
  el.bankDepositDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBankDepositOk?.focus();
}

function closeBankDepositDialog() {
  el.bankDepositDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function confirmBankDepositDialog() {
  closeBankDepositDialog();
  renderBankScreen();
}

function initBankDepositDialog() {
  el.btnBankDepositOk?.addEventListener("click", confirmBankDepositDialog);
  el.bankDepositDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openBankClaimDialog(total, interest) {
  if (!el.bankClaimDialog) return;
  if (el.bankClaimDialogMessage) {
    el.bankClaimDialogMessage.innerHTML = injectCoinIcons(
      t("bank.claimOk", { total, interest }),
      22
    );
  }
  el.bankClaimDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBankClaimOk?.focus();
}

function closeBankClaimDialog() {
  el.bankClaimDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function confirmBankClaimDialog() {
  closeBankClaimDialog();
  renderBankScreen();
}

function initBankClaimDialog() {
  el.btnBankClaimOk?.addEventListener("click", confirmBankClaimDialog);
  el.bankClaimDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function openBetCashoutDialog(score) {
  if (!el.betCashoutDialog || !currentRun) return;
  const profit =
    currentRun.profit ??
    (currentRun.tierProfit ?? 0) + (currentRun.couragePrime ?? 0);
  if (el.betCashoutProfit) {
    el.betCashoutProfit.innerHTML = injectCoinIcons(
      t("betCashout.profit", { profit }),
      22
    );
  }
  currentRun.betSecured = true;
  currentRun.scoreAtSecure = score;
  if (el.betCashoutChallenge) {
    el.betCashoutChallenge.innerHTML = `
      <p class="hint bet-cashout-warning">${t("betCashout.warning")}</p>
    `;
  }
  if (el.betCashoutBonus) el.betCashoutBonus.innerHTML = "";
  if (el.betCashoutScore) {
    el.betCashoutScore.textContent = t("betCashout.scoreLine", {
      score,
      target: currentRun.target,
    });
  }
  el.betCashoutDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBetCashoutStop?.focus();
}

function closeBetCashoutDialog() {
  el.betCashoutDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
}

function getBetReferenceScore(finalScore) {
  const peak = runner?.runPeakScore ?? finalScore;
  const secured = currentRun?.scoreAtSecure;
  if (secured != null) {
    return Math.max(secured, peak);
  }
  return Math.max(peak, finalScore);
}

function onHudScoreUpdate(score) {
  if (el.hudScore) el.hudScore.textContent = String(score);
  if (runner && currentRun?.mode === "player_bet") {
    runner.runPeakScore = Math.max(runner.runPeakScore ?? 0, score);
  }
  maybeOfferBetCashout(score);
}

function maybeOfferBetCashout(score) {
  if (!runner?.running || runner.paused || runner.dead) return;
  if (!currentRun || currentRun.mode !== "player_bet") return;
  if (currentRun.cashoutOffered) return;
  const threshold = currentRun.target;
  if (score < threshold) return;
  currentRun.cashoutOffered = true;
  playBetTargetReachedSound();
  const snapshotRun = currentRun;
  const snapshotScore = score;
  if (betCashoutOfferTimer) clearTimeout(betCashoutOfferTimer);
  betCashoutOfferTimer = window.setTimeout(() => {
    betCashoutOfferTimer = null;
    if (!runner?.running || runner.dead || currentRun !== snapshotRun) return;
    runner.paused = true;
    openBetCashoutDialog(snapshotScore);
  }, 420);
}

function confirmBetCashoutStop() {
  if (!runner || !currentRun) return;
  if (betCashoutOfferTimer) {
    clearTimeout(betCashoutOfferTimer);
    betCashoutOfferTimer = null;
  }
  closeBetCashoutDialog();
  const score = runner.score;
  const stats = { ...runner.stats };
  runner.running = false;
  runner.paused = false;
  cancelAnimationFrame(rafId);
  rafId = null;
  gameCanvasLocked = false;
  finishRun({ score, stats });
}

function confirmBetCashoutContinue() {
  if (betCashoutOfferTimer) {
    clearTimeout(betCashoutOfferTimer);
    betCashoutOfferTimer = null;
  }
  closeBetCashoutDialog();
  if (!runner || !currentRun) return;
  runner.applyBetContinueShield(3);
  runner.paused = false;
  lastTs = 0;
  if (runner.running) {
    rafId = requestAnimationFrame(gameLoop);
  }
}

function initBetCashoutDialog() {
  el.btnBetCashoutStop?.addEventListener("click", confirmBetCashoutStop);
  el.btnBetCashoutContinue?.addEventListener("click", confirmBetCashoutContinue);
  el.betCashoutDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

let bankWheelSpinning = false;
let bankWheelSafetyTimer = null;
let betCashoutOfferTimer = null;

const RUN_COUNTDOWN_STEP_MS = 900;
let runCountdownToken = 0;

function cancelRunCountdown() {
  runCountdownToken += 1;
  el.runCountdown?.classList.add("hidden");
  el.runCountdown?.setAttribute("aria-hidden", "true");
}

function showRunCountdownNumber(value) {
  const overlay = el.runCountdown;
  if (!overlay) return;
  overlay.textContent = String(value);
  overlay.classList.remove("hidden", "run-countdown--pop");
  overlay.setAttribute("aria-hidden", "false");
  void overlay.offsetWidth;
  overlay.classList.add("run-countdown--pop");
}

function waitMs(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function runStartCountdown() {
  const token = ++runCountdownToken;
  const overlay = el.runCountdown;

  if (!overlay) {
    if (currentRun) currentRun.startedAt = Date.now();
    if (runner) runner.paused = false;
    return;
  }

  for (const value of [3, 2, 1]) {
    if (token !== runCountdownToken || !runner?.running) return;
    showRunCountdownNumber(value);
    playRunCountdownTickSound();
    await waitMs(RUN_COUNTDOWN_STEP_MS);
  }

  if (token !== runCountdownToken || !runner?.running) return;

  overlay.classList.add("hidden");
  overlay.setAttribute("aria-hidden", "true");
  overlay.textContent = "";
  playRunCountdownGoSound();

  if (currentRun) currentRun.startedAt = Date.now();
  runner.paused = false;
  lastTs = 0;
}

function buildBankWheelSpinnerVisual() {
  if (!el.bankWheelSpinner) return;
  el.bankWheelSpinner.innerHTML = buildBankWheelSpinnerMarkup(getActiveBankWheelEffects());
  el.bankWheelSpinner.style.transform = "rotate(0deg)";
  el.bankWheelSpinner.style.transition = "none";
}

function openBankWheelDialog() {
  if (!el.bankWheelDialog) return false;
  if (bankWheelSafetyTimer) {
    clearTimeout(bankWheelSafetyTimer);
    bankWheelSafetyTimer = null;
  }
  bankWheelSpinning = false;
  buildBankWheelSpinnerVisual();
  if (el.bankWheelResult) {
    el.bankWheelResult.classList.add("hidden");
    el.bankWheelResult.textContent = "";
  }
  const mandatory = Boolean(runner?.campaignConfig?.mandatoryBankWheel);
  if (el.btnBankWheelSpin) el.btnBankWheelSpin.disabled = false;
  if (el.btnBankWheelContinue) {
    el.btnBankWheelContinue.disabled = mandatory;
  }
  el.bankWheelDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnBankWheelSpin?.focus();
  return true;
}

function closeBankWheelDialog() {
  el.bankWheelDialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
  if (bankWheelSafetyTimer) {
    clearTimeout(bankWheelSafetyTimer);
    bankWheelSafetyTimer = null;
  }
}

function resumeRunAfterBankWheel() {
  closeBankWheelDialog();
  resetActiveBankWheelEffects();
  if (!runner) return;
  if (currentRun?.bankWheelSpun) {
    runner.applyBankWheelInvulnerability();
  }
  const trail = runner.runAppearance?.trail ?? runner.appearance?.trail;
  if (trail && trail !== "none" && runner.appearance) {
    runner.appearance = { ...runner.appearance, trail };
  }
  runner.paused = false;
  lastTs = 0;
  if (runner.running) {
    rafId = requestAnimationFrame(gameLoop);
  }
}

function applyBankWheelEffectToRun(effect) {
  if (!runner || !effect) return;
  playBankWheelResultSound(effect.kind);
  runner.applyBankWheelEffect(effect.id);
  if (currentRun) {
    currentRun.bankWheelSpun = true;
    currentRun.bankWheelEffect = effect.id;
  }
}

function onBankWheelHit() {
  try {
    const custom = runner?.campaignConfig?.bankWheelEffects;
    if (custom?.length) {
      setActiveBankWheelEffects(custom);
    } else {
      resetActiveBankWheelEffects();
    }
    const opened = openBankWheelDialog();
    if (!opened) {
      const fallbackEffect = getBankWheelEffect(pickBankWheelEffectIndex());
      applyBankWheelEffectToRun(fallbackEffect);
      runner.paused = false;
      lastTs = 0;
      if (runner.running) rafId = requestAnimationFrame(gameLoop);
      return;
    }
  } catch (err) {
    console.error("bank wheel dialog error", err);
    const fallbackEffect = getBankWheelEffect(pickBankWheelEffectIndex());
    applyBankWheelEffectToRun(fallbackEffect);
    runner.paused = false;
    lastTs = 0;
    if (runner.running) rafId = requestAnimationFrame(gameLoop);
  }
}

function confirmBankWheelContinue() {
  if (bankWheelSpinning) return;
  if (runner?.campaignConfig?.mandatoryBankWheel && !currentRun?.bankWheelSpun) return;
  resumeRunAfterBankWheel();
}

function confirmBankWheelSpin() {
  if (!runner || bankWheelSpinning) return;
  const effects = getActiveBankWheelEffects();
  if (!el.bankWheelSpinner) {
    const fallback = getBankWheelEffect(pickBankWheelEffectIndex(effects), effects);
    applyBankWheelEffectToRun(fallback);
    if (el.btnBankWheelContinue) el.btnBankWheelContinue.disabled = false;
    return;
  }
  bankWheelSpinning = true;
  if (el.btnBankWheelSpin) el.btnBankWheelSpin.disabled = true;
  if (el.btnBankWheelContinue) el.btnBankWheelContinue.disabled = true;

  const index = pickBankWheelEffectIndex(effects);
  const effect = getBankWheelEffect(index, effects);
  const step = 360 / effects.length;
  const target =
    360 * 5 + (360 - index * step - step * 0.5);
  const spinDurationSec = 2.6;

  playBankWheelSpinSound(spinDurationSec);

  el.bankWheelSpinner.style.transition =
    `transform ${spinDurationSec}s cubic-bezier(0.15, 0.85, 0.2, 1)`;
  requestAnimationFrame(() => {
    el.bankWheelSpinner.style.transform = `rotate(${target}deg)`;
  });

  window.setTimeout(() => {
    try {
      applyBankWheelEffectToRun(effect);
      if (el.bankWheelResult) {
        const label = t(`bankWheel.effect.${effect.id}`);
        el.bankWheelResult.innerHTML = `<strong>${escapeHtml(t("bankWheel.resultLead"))}</strong> ${escapeHtml(label)}`;
        el.bankWheelResult.classList.remove("hidden");
        el.bankWheelResult.classList.toggle(
          "bank-wheel-result--malus",
          effect.kind === "malus"
        );
        el.bankWheelResult.classList.toggle(
          "bank-wheel-result--bonus",
          effect.kind === "bonus"
        );
      }
    } catch (err) {
      console.error("bank wheel spin apply error", err);
      const fallback = getBankWheelEffect(pickBankWheelEffectIndex());
      applyBankWheelEffectToRun(fallback);
    } finally {
      if (bankWheelSafetyTimer) {
        clearTimeout(bankWheelSafetyTimer);
        bankWheelSafetyTimer = null;
      }
      bankWheelSpinning = false;
      if (el.btnBankWheelContinue) el.btnBankWheelContinue.disabled = false;
      el.btnBankWheelContinue?.focus();
    }
  }, spinDurationSec * 1000 + 100);
}

function initBankWheelDialog() {
  el.btnBankWheelSpin?.addEventListener("click", confirmBankWheelSpin);
  el.btnBankWheelContinue?.addEventListener("click", confirmBankWheelContinue);
  el.bankWheelDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function syncHudSoundButton() {
  const btn = el.btnHudSound;
  if (!btn) return;
  const on = isSoundEnabled();
  btn.classList.toggle("is-muted", !on);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
  const label = t(on ? "hud.soundMute" : "hud.soundUnmute");
  btn.setAttribute("aria-label", label);
  btn.setAttribute("title", label);
}

function initHudSoundButton() {
  initSoundPreference();
  syncHudSoundButton();
  el.btnHudSound?.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleSoundEnabled();
    syncHudSoundButton();
    if (isSoundEnabled()) void unlockGameAudio();
  });
}

function maybeResetDailyForTest() {
  const params = new URLSearchParams(window.location.search);
  const forceReset = params.has("resetDaily");
  const onceKey = "bank-jump-daily-reward-popup-test";
  if (!forceReset && localStorage.getItem(onceKey)) return;
  resetTodayDailyChallenge(state, { readyToClaim: true });
  saveState(state);
  localStorage.setItem(onceKey, "1");
  if (forceReset) {
    const url = new URL(window.location.href);
    url.searchParams.delete("resetDaily");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
}

function getBestScore() {
  const scores = [
    ...(state.betHistory ?? []).map((h) => h.score),
    ...(state.recentScores ?? []),
  ].filter((n) => Number.isFinite(n));
  if (!scores.length) return null;
  return Math.max(...scores);
}

function renderPlayerBar() {
  const bar = document.getElementById("player-bar");
  if (!hasProfile(state)) {
    bar?.classList.add("hidden");
    return;
  }
  bar?.classList.remove("hidden");
  if (el.menuPlayerName) el.menuPlayerName.textContent = state.playerName;
  const rawBadges = Array.isArray(state.milestoneBadges)
    ? state.milestoneBadges
    : [];
  const badgeIds = [...new Set(rawBadges)]
    .map((id) => String(id))
    .filter((id) => id.startsWith("badge:"))
    .map((id) => id.slice("badge:".length));
  if (el.menuPlayerBadges) {
    if (!badgeIds.length) {
      el.menuPlayerBadges.innerHTML = "";
    } else {
      el.menuPlayerBadges.innerHTML = badgeIds
        .map(
          (badgeId) =>
            `<span class="menu-player-badge">${escapeHtml(
              t(`badge.${badgeId}`)
            )}</span>`
        )
        .join("");
    }
  }
  if (el.menuPlayerAvatar) {
    el.menuPlayerAvatar.innerHTML = avatarHtml(
      state.avatarShape,
      state.avatarColor,
      "avatar-lg"
    );
  }
  const best = getBestScore();
  if (el.playerStatBest) {
    el.playerStatBest.textContent = best != null ? String(best) : "—";
  }
  if (el.playerStatBestTraining) {
    const bestTraining = state.bestTrainingScore ?? 0;
    el.playerStatBestTraining.textContent =
      bestTraining > 0 ? String(bestTraining) : "—";
  }
  if (el.playerStatRef) {
    el.playerStatRef.textContent = String(getReferenceScore());
  }
  if (el.playerStatGain) {
    const bestProfit = state.bestLeaderProfit ?? 0;
    el.playerStatGain.innerHTML =
      bestProfit > 0 ? coinAmountHtml(bestProfit, { size: 16 }) : "—";
  }
}

function updateProfilePreview() {
  const name = sanitizePlayerName(el.profileName?.value) || t("profile.defaultName");
  if (el.profilePreviewName) el.profilePreviewName.textContent = name;
  if (el.profilePreviewAvatar) {
    el.profilePreviewAvatar.innerHTML = avatarHtml(
      profileDraft.shape,
      profileDraft.color,
      "avatar-xl"
    );
  }
}

function buildProfilePickers() {
  buildAvatarPickers(
    el.avatarShapePicker,
    el.avatarColorPicker,
    profileDraft,
    (next) => {
      profileDraft.shape = next.shape;
      profileDraft.color = next.color;
      buildProfilePickers();
      updateProfilePreview();
    },
    { showPremium: profileEditing }
  );
}

function openProfileScreen(editing = false) {
  profileEditing = editing;
  profileDraft = {
    shape: state.avatarShape || "circle",
    color: state.avatarColor || "gold",
  };
  const title = document.querySelector("#screen-profile .screen-title");
  if (title) {
    title.textContent = editing ? t("profile.titleEdit") : t("profile.titleCreate");
  }
  if (el.profileName) {
    el.profileName.value = editing ? state.playerName || "" : "";
  }
  buildProfilePickers();
  updateProfilePreview();
  showScreen("profile");
}

function saveProfile() {
  const name = sanitizePlayerName(el.profileName?.value);
  if (!isValidPlayerName(name)) {
    alert(t("alert.pseudo"));
    el.profileName?.focus();
    return;
  }
  state.playerName = name;
  applyAvatarLive(profileDraft.shape, profileDraft.color);
  saveState(state);
  enterMenuAfterProfile();
}

const WELCOME_TAB = { BANK: "bank", TRACK: "track" };

let welcomeActiveTab = WELCOME_TAB.BANK;
let welcomeOnboarding = { bank: false, track: false };

function isWelcomeFirstTime() {
  return !state.welcomeSeen;
}

function resetWelcomeOnboarding() {
  welcomeActiveTab = WELCOME_TAB.BANK;
  welcomeOnboarding = { bank: false, track: false };
}

function markWelcomeTabSeen(tab) {
  if (tab === WELCOME_TAB.BANK) welcomeOnboarding.bank = true;
  if (tab === WELCOME_TAB.TRACK) welcomeOnboarding.track = true;
}

function setWelcomeTab(tab) {
  if (!el.welcomeDialog) return;
  if (
    isWelcomeFirstTime() &&
    tab === WELCOME_TAB.TRACK &&
    !welcomeOnboarding.bank
  ) {
    return;
  }
  welcomeActiveTab = tab;
  markWelcomeTabSeen(tab);

  const onBank = tab === WELCOME_TAB.BANK;
  el.welcomeTabBank?.setAttribute("aria-selected", onBank ? "true" : "false");
  el.welcomeTabTrack?.setAttribute("aria-selected", onBank ? "false" : "true");
  el.welcomePanelBank?.classList.toggle("hidden", !onBank);
  el.welcomePanelTrack?.classList.toggle("hidden", onBank);
  if (el.welcomePanelBank) el.welcomePanelBank.hidden = !onBank;
  if (el.welcomePanelTrack) el.welcomePanelTrack.hidden = onBank;

  updateWelcomeDialogUi();
}

function updateWelcomeDialogUi() {
  const firstTime = isWelcomeFirstTime();
  const onBank = welcomeActiveTab === WELCOME_TAB.BANK;
  const onTrack = welcomeActiveTab === WELCOME_TAB.TRACK;

  if (el.welcomeTabTrack) {
    el.welcomeTabTrack.disabled = firstTime && !welcomeOnboarding.bank;
  }

  if (el.btnWelcomeOk) {
    if (!firstTime) {
      el.btnWelcomeOk.textContent = t("welcome.close");
      el.btnWelcomeOk.disabled = false;
    } else if (onBank) {
      el.btnWelcomeOk.textContent = t("welcome.next");
      el.btnWelcomeOk.disabled = false;
    } else {
      el.btnWelcomeOk.textContent = t("welcome.start");
      el.btnWelcomeOk.disabled = !(welcomeOnboarding.bank && welcomeOnboarding.track);
    }
  }
}

function openWelcomeDialog() {
  if (!el.welcomeDialog) return;
  el.privacyDialog?.classList.add("hidden");
  if (isWelcomeFirstTime()) {
    resetWelcomeOnboarding();
  } else {
    welcomeActiveTab = WELCOME_TAB.BANK;
    welcomeOnboarding = { bank: true, track: true };
  }
  setWelcomeTab(welcomeActiveTab);
  el.welcomeDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnWelcomeOk?.focus();
}

function closeWelcomeDialog() {
  el.welcomeDialog?.classList.add("hidden");
  if (el.privacyDialog?.classList.contains("hidden")) {
    document.body.classList.remove("game-dialog-open");
  }
}

function openPrivacyDialog() {
  if (!el.privacyDialog) return;
  el.privacyDialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  el.btnPrivacyClose?.focus();
}

function closePrivacyDialog() {
  el.privacyDialog?.classList.add("hidden");
  if (el.welcomeDialog?.classList.contains("hidden")) {
    document.body.classList.remove("game-dialog-open");
  } else {
    el.btnWelcomeOk?.focus();
  }
}

function handleWelcomePrimaryAction() {
  if (isWelcomeFirstTime()) {
    if (welcomeActiveTab === WELCOME_TAB.BANK) {
      welcomeOnboarding.bank = true;
      setWelcomeTab(WELCOME_TAB.TRACK);
      el.btnWelcomeOk?.focus();
      return;
    }
    if (!welcomeOnboarding.bank || !welcomeOnboarding.track) return;
    confirmWelcomeSeen();
    return;
  }
  closeWelcomeDialog();
}

function confirmWelcomeSeen() {
  const firstTime = !state.welcomeSeen;
  closePrivacyDialog();
  if (firstTime) {
    state.welcomeSeen = true;
    saveState(state);
  }
  closeWelcomeDialog();
  if (firstTime) {
    buildMenu();
    showScreen("menu");
  }
}

function enterMenuAfterProfile() {
  if (state.welcomeSeen) {
    buildMenu();
    showScreen("menu");
    return;
  }
  buildMenu();
  openWelcomeDialog();
}

function initWelcomeDialog() {
  el.btnWelcomeOk?.addEventListener("click", handleWelcomePrimaryAction);
  el.btnWelcomeHelp?.addEventListener("click", openWelcomeDialog);
  el.btnWelcomePrivacy?.addEventListener("click", openPrivacyDialog);
  el.btnPrivacyClose?.addEventListener("click", closePrivacyDialog);
  el.welcomeTabBank?.addEventListener("click", () => setWelcomeTab(WELCOME_TAB.BANK));
  el.welcomeTabTrack?.addEventListener("click", () => setWelcomeTab(WELCOME_TAB.TRACK));
  el.welcomeDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
  el.privacyDialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
}

function initProfileFlow() {
  el.profileName?.addEventListener("input", updateProfilePreview);
  el.btnProfileSave?.addEventListener("click", saveProfile);
}

function renderLevel() {
  normalizeLevelState(state);
  const level = state.level;
  const xp = state.xp;
  if (el.levelDisplay) el.levelDisplay.textContent = formatLevelLine(level);
  if (el.xpFill) {
    const pct =
      level >= MAX_LEVEL ? 100 : Math.min(100, Math.max(0, xp));
    el.xpFill.style.width = `${pct}%`;
  }
  if (el.xpText) el.xpText.textContent = formatXpLine(level, xp);
}

function renderStats() {
  normalizeLevelState(state);
  normalizeProfile(state);
  normalizeAvatarShape(state);
  normalizeGameTheme(state);
  normalizeSavings(state);
  syncCampaignSavingsRewards(state);
  normalizeCoffreProgress(state);
  syncCoffreMilestoneRewards(state);
  renderLevel();
  renderPlayerBar();
  renderWalletDisplays();
  updateCoffreBankButton();
}

function renderWalletDisplays() {
  const coins = state.coins ?? 0;
  if (el.wallet) {
    el.wallet.innerHTML = coinAmountHtml(coins, { size: 28 });
  }
  if (el.bankWalletDisplay) {
    el.bankWalletDisplay.innerHTML = coinAmountHtml(coins, { size: 24 });
  }
}

function renderHudWallet() {
  if (!el.hudWallet) return;
  el.hudWallet.innerHTML = coinAmountHtml(state.coins ?? 0, {
    size: 16,
    wrapClass: "coin-amount hud-coin-amount",
  });
}

function renderMilestoneShapeCanvases(root = document) {
  root.querySelectorAll("canvas[data-shape-preview]").forEach((canvas) => {
    const shapeId = canvas.getAttribute("data-shape-preview");
    if (!shapeId) return;
    const color = canvas.getAttribute("data-shape-color") || "gold";
    const sizeAttr = Number(canvas.getAttribute("data-shape-size"));
    const displaySize = Number.isFinite(sizeAttr) && sizeAttr > 0 ? sizeAttr : 40;
    renderShapePreviewCanvas(canvas, shapeId, color, displaySize);
  });
}

function updateCoffreBankButton() {
  const btn = el.btnGoBank;
  if (!btn) return;
  const phase = getAnySavingsReadyPhase(state);
  btn.classList.toggle("is-ready", phase === "ready");
  const label = phase === "ready" ? t("menu.bankReady") : t("menu.goBank");
  btn.setAttribute("aria-label", label);
  btn.setAttribute("title", label);

  const padlock = el.coffreBankPadlock;
  if (!padlock) return;
  if (phase === "locked") {
    padlock.src = PADLOCK_CLOSED_SRC;
    padlock.alt = t("bank.padlockClosedAlt");
    padlock.hidden = false;
  } else if (phase === "ready") {
    padlock.src = PADLOCK_CLOSED_SRC;
    padlock.alt = t("bank.padlockClosedAlt");
    padlock.hidden = false;
  } else {
    padlock.hidden = true;
    padlock.alt = "";
  }
}

function getBankDraft(accountId = SAVINGS_ACCOUNT_PRIMARY) {
  if (!bankDraftByAccount[accountId]) {
    bankDraftByAccount[accountId] = { amount: SAVINGS_STEP, days: 14 };
  }
  return bankDraftByAccount[accountId];
}

function syncBankDraftAmount(accountId = SAVINGS_ACCOUNT_PRIMARY) {
  const draft = getBankDraft(accountId);
  const max = maxSavingsDeposit(state.coins ?? 0);
  if (max < SAVINGS_STEP) {
    draft.amount = SAVINGS_STEP;
    return;
  }
  if (draft.amount < SAVINGS_STEP) draft.amount = SAVINGS_STEP;
  if (draft.amount > max) draft.amount = max;
  draft.amount = Math.floor(draft.amount / SAVINGS_STEP) * SAVINGS_STEP;
}

function getBankPreview(accountId = SAVINGS_ACCOUNT_PRIMARY) {
  const draft = getBankDraft(accountId);
  const interest = computeSavingsInterest(draft.amount, draft.days);
  const total = draft.amount + interest;
  const maturesAt = Date.now() + draft.days * 24 * 60 * 60 * 1000;
  const walletAfter = Math.max(0, (state.coins ?? 0) - draft.amount);
  return {
    interest,
    total,
    maturesAt,
    walletAfter,
  };
}

function bankVaultHeaderHtml(phase, accountId = SAVINGS_ACCOUNT_PRIMARY) {
  const locked = phase === "locked" || phase === "ready";
  const icon = locked ? PADLOCK_CLOSED_SRC : PADLOCK_OPEN_SRC;
  const alt = locked ? t("bank.padlockClosedAlt") : t("bank.padlockOpenAlt");
  const title =
    accountId === SAVINGS_ACCOUNT_BONUS
      ? t("bank.bonusVaultTitle")
      : t("bank.vaultTitle");
  return `
    <div class="bank-vault-head">
      <h3 class="bank-vault-title">${escapeHtml(title)}</h3>
      <img src="${icon}" alt="${escapeHtml(alt)}" class="bank-vault-padlock" width="40" height="40" decoding="async" />
    </div>
  `;
}

function bindBankNotifySettings(container) {
  const input = container.querySelector("#bank-notify-enabled");
  if (!input) return;
  input.checked = !!state.savingsNotifyEnabled;
  input.addEventListener("change", async () => {
    const want = input.checked;
    if (want) {
      const granted = await requestSavingsNotifyPermission();
      if (!granted) {
        input.checked = false;
        alert(t("bank.notifyDenied"));
        return;
      }
    } else {
      await cancelSavingsNotification();
    }
    state.savingsNotifyEnabled = want;
    saveState(state);
    if (want) await syncSavingsNotification(state);
  });
}

function shouldShowBankNotifySettings() {
  if (!isSavingsNotifySupported()) return false;
  const primaryPhase = getSavingsPhase(getSavingsByAccount(state, SAVINGS_ACCOUNT_PRIMARY));
  if (primaryPhase !== "no_account") return true;
  if (!isBonusSavingsUnlocked(state)) return false;
  const bonusPhase = getSavingsPhase(getSavingsByAccount(state, SAVINGS_ACCOUNT_BONUS));
  return bonusPhase !== "no_account";
}

function appendBankNotifySettings(box) {
  if (!shouldShowBankNotifySettings()) return;
  box.querySelector(".bank-notify-settings")?.remove();
  const wrap = document.createElement("div");
  wrap.className = "bank-notify-settings";
  wrap.innerHTML = `
    <label class="bank-notify-row">
      <input type="checkbox" id="bank-notify-enabled"${state.savingsNotifyEnabled ? " checked" : ""} />
      <span class="bank-notify-label">${escapeHtml(t("bank.notifyLabel"))}</span>
    </label>
    <p class="hint bank-notify-hint">${escapeHtml(t("bank.notifyHint"))}</p>
  `;
  box.appendChild(wrap);
  bindBankNotifySettings(wrap);
}

function renderSavingsAccountPanel(container, accountId) {
  const savings = getSavingsByAccount(state, accountId);
  const phase = getSavingsPhase(savings);
  const lang = getLang();
  const vaultHeader = bankVaultHeaderHtml(phase, accountId);
  const isBonus = accountId === SAVINGS_ACCOUNT_BONUS;
  const id = (suffix) => `bank-${accountId}-${suffix}`;

  if (isBonus && !isBonusSavingsUnlocked(state)) {
    container.innerHTML = `
      ${vaultHeader}
      <div class="bank-status-card bank-status-card--locked">
        <p class="bank-status-title">${escapeHtml(t("bank.bonusVaultTitle"))}</p>
        <p class="bank-status-detail hint">${escapeHtml(
          t("bank.bonusVaultLocked", { n: BONUS_SAVINGS_UNLOCK_COURSE })
        )}</p>
      </div>
    `;
    return;
  }

  if (phase === "no_account") {
    const openTitle = isBonus ? t("bank.bonusOpenTitle") : t("bank.openTitle");
    const openDetail = isBonus
      ? t("bank.bonusOpenHint", { n: BONUS_SAVINGS_UNLOCK_COURSE })
      : t("bank.openHint", {
          cost: ACCOUNT_OPEN_COST,
          left: Math.max(0, (state.coins ?? 0) - ACCOUNT_OPEN_COST),
        });
    const openBtn = isBonus ? t("bank.bonusOpenBtn") : t("bank.openBtn");
    container.innerHTML = injectCoinIcons(`
      ${vaultHeader}
      <div class="bank-status-card">
        <p class="bank-status-title">${escapeHtml(openTitle)}</p>
        <p class="bank-status-detail">${escapeHtml(openDetail)}</p>
      </div>
      <div class="bank-actions">
        <button type="button" id="${id("open")}" class="btn primary btn-large">${escapeHtml(openBtn)}</button>
      </div>
    `);
    container.querySelector(`#${id("open")}`)?.addEventListener("click", () => {
      if (!canOpenAccount(state, accountId)) {
        if (isBonus) return;
        alert(t("bank.openNeedCoins", { cost: ACCOUNT_OPEN_COST }));
        return;
      }
      openSavingsAccount(state, accountId);
      saveState(state);
      renderStats();
      if (isBonus) {
        openBankBonusOpenDialog();
      } else {
        openBankOpenDialog();
      }
    });
    return;
  }

  if (phase === "ready") {
    const active = getActiveDeposit(savings);
    const total = active.amount + active.interest;
    container.innerHTML = injectCoinIcons(`
      ${vaultHeader}
      <div class="bank-status-card">
        <p class="bank-status-title">${escapeHtml(t("bank.readyTitle"))}</p>
        <p class="bank-status-detail" data-i18n-html="bank.readyDetail">${t("bank.readyDetail", {
          amount: active.amount,
          interest: active.interest,
          total,
        })}</p>
      </div>
      <div class="bank-actions">
        <button type="button" id="${id("claim")}" class="btn primary btn-large">${escapeHtml(
          t("bank.claimBtn", { total })
        )}</button>
      </div>
    `);
    container.querySelector(`#${id("claim")}`)?.addEventListener("click", () => {
      const res = claimSavingsDeposit(state, Date.now(), accountId);
      if (!res.ok) return;
      saveStateWithCoffreProgress();
      renderStats();
      buildMenu();
      openBankClaimDialog(res.payout, res.interest);
      void syncSavingsNotification(state);
      renderBankScreen();
    });
    return;
  }

  if (phase === "locked") {
    const active = getActiveDeposit(savings);
    container.innerHTML = `
      ${vaultHeader}
      <div class="bank-status-card bank-status-card--locked">
        <div class="bank-status-body">
          <p class="bank-status-title">${escapeHtml(t("bank.lockedTitle"))}</p>
          <p class="bank-status-detail">
            ${injectCoinIcons(t("bank.lockedAmount", { amount: active.amount }))}<br />
            ${escapeHtml(
              t("bank.lockedUntil", {
                date: formatSavingsDate(active.maturesAt, lang),
              })
            )}<br />
            <span class="hint">${escapeHtml(t("bank.lockedHint"))}</span>
          </p>
        </div>
        <div class="bank-status-watermark" aria-hidden="true">
          <span class="bank-status-interest-badge">${coinAmountHtml(active.interest, { size: 16, signed: true })}</span>
          <img src="${COIN_SRC_OR}" alt="" class="bank-status-coin-watermark" width="72" height="72" decoding="async" />
        </div>
      </div>
    `;
    return;
  }

  if (phase === "cooldown") {
    const until = savings.cooldownUntil;
    container.innerHTML = `
      ${vaultHeader}
      <div class="bank-status-card">
        <p class="bank-status-title">${escapeHtml(t("bank.cooldownTitle"))}</p>
        <p class="bank-status-detail">
          ${escapeHtml(
            t("bank.cooldownHint", {
              time: formatSavingsCountdown(until),
            })
          )}<br />
          ${escapeHtml(
            t("bank.cooldownUntil", {
              date: formatSavingsDate(until, lang),
            })
          )}
        </p>
      </div>
    `;
    return;
  }

  const draft = getBankDraft(accountId);
  syncBankDraftAmount(accountId);
  const max = maxSavingsDeposit(state.coins ?? 0);
  if (max < SAVINGS_STEP) {
    container.innerHTML = `
      ${vaultHeader}
      <p class="hint">${escapeHtml(
        t("bank.noDeposit", { min: SAVINGS_MIN_WALLET })
      )}</p>
    `;
    return;
  }

  const durationOptions = SAVINGS_DURATIONS.map(
    (d) =>
      `<option value="${d}"${draft.days === d ? " selected" : ""}>${escapeHtml(
        t("bank.durationDays", { days: d })
      )}</option>`
  ).join("");

  container.innerHTML = `
    ${vaultHeader}
    <p class="bank-section-title">${escapeHtml(t("bank.amountLabel"))}</p>
    <div class="packs-stepper">
      <button type="button" class="btn secondary" id="${id("amount-down")}" aria-label="-">-</button>
      <input type="number" id="${id("amount")}" min="${SAVINGS_STEP}" step="${SAVINGS_STEP}" value="${draft.amount}" inputmode="numeric" />
      <button type="button" class="btn secondary" id="${id("amount-up")}" aria-label="+">+</button>
    </div>
    <p class="bank-section-title">${escapeHtml(t("bank.durationLabel"))}</p>
    <select id="${id("duration")}" class="bank-duration-select" aria-label="${escapeHtml(t("bank.durationLabel"))}">
      ${durationOptions}
    </select>
    <div class="bank-preview" id="${id("preview")}"></div>
    <div class="bank-actions">
      <button type="button" id="${id("deposit")}" class="btn primary btn-large">${escapeHtml(
        t("bank.confirmDeposit")
      )}</button>
    </div>
  `;

  const refreshPreview = () => {
    syncBankDraftAmount(accountId);
    const currentDraft = getBankDraft(accountId);
    const p = getBankPreview(accountId);
    const previewEl = container.querySelector(`#${id("preview")}`);
    if (!previewEl) return;
    previewEl.innerHTML = `
      <div class="bank-preview-interest-highlight">
        <span class="bank-preview-interest-label">${escapeHtml(t("bank.previewInterestTotal"))}</span>
        <span class="bank-preview-interest-value">${coinAmountHtml(p.interest, { size: 18, signed: true })}</span>
      </div>
      <div class="bank-preview-lines">
        <p>${escapeHtml(t("bank.previewDeposit"))} : <strong>${coinAmountHtml(currentDraft.amount, { size: 16 })}</strong></p>
        <p>${escapeHtml(t("bank.previewTotal"))} : <strong>${coinAmountHtml(p.total, { size: 16 })}</strong></p>
        <p>${escapeHtml(
          t("bank.previewDate", {
            date: formatSavingsDate(p.maturesAt, lang),
          })
        )}</p>
        <p class="bank-preview-wallet">${escapeHtml(t("bank.previewWallet"))} ${coinAmountHtml(p.walletAfter, { size: 16 })}</p>
      </div>
    `;
  };

  const amountInput = container.querySelector(`#${id("amount")}`);
  amountInput?.addEventListener("change", () => {
    draft.amount = parseInt(amountInput.value, 10) || SAVINGS_STEP;
    syncBankDraftAmount(accountId);
    amountInput.value = String(getBankDraft(accountId).amount);
    refreshPreview();
  });

  container.querySelector(`#${id("amount-down")}`)?.addEventListener("click", () => {
    draft.amount -= SAVINGS_STEP;
    syncBankDraftAmount(accountId);
    if (amountInput) amountInput.value = String(getBankDraft(accountId).amount);
    refreshPreview();
  });
  container.querySelector(`#${id("amount-up")}`)?.addEventListener("click", () => {
    draft.amount += SAVINGS_STEP;
    syncBankDraftAmount(accountId);
    if (amountInput) amountInput.value = String(getBankDraft(accountId).amount);
    refreshPreview();
  });

  const durationSelect = container.querySelector(`#${id("duration")}`);
  durationSelect?.addEventListener("change", () => {
    draft.days = parseInt(durationSelect.value, 10) || 14;
    refreshPreview();
  });

  container.querySelector(`#${id("deposit")}`)?.addEventListener("click", () => {
    syncBankDraftAmount(accountId);
    const currentDraft = getBankDraft(accountId);
    const res = startSavingsDeposit(
      state,
      currentDraft.amount,
      currentDraft.days,
      Date.now(),
      accountId
    );
    if (!res.ok) {
      alert(t("bank.noDeposit", { min: SAVINGS_MIN_WALLET }));
      return;
    }
    saveState(state);
    renderStats();
    buildMenu();
    void syncSavingsNotification(state);
    openBankDepositDialog(currentDraft.amount, currentDraft.days);
  });

  refreshPreview();
}

function renderBankScreen() {
  const box = el.bankBody;
  if (!box) return;
  normalizeSavings(state);
  syncCampaignSavingsRewards(state);
  box.innerHTML = "";

  const primaryPanel = document.createElement("div");
  primaryPanel.className = "bank-vault-panel";
  box.appendChild(primaryPanel);
  renderSavingsAccountPanel(primaryPanel, SAVINGS_ACCOUNT_PRIMARY);

  const bonusPanel = document.createElement("div");
  bonusPanel.className = "bank-vault-panel bank-vault-panel--bonus";
  box.appendChild(bonusPanel);
  renderSavingsAccountPanel(bonusPanel, SAVINGS_ACCOUNT_BONUS);
  appendBankNotifySettings(box);
}

function openBankScreen() {
  normalizeSavings(state);
  syncBankDraftAmount(SAVINGS_ACCOUNT_PRIMARY);
  syncBankDraftAmount(SAVINGS_ACCOUNT_BONUS);
  renderWalletDisplays();
  renderBankScreen();
  showScreen("bank");
}

function renderHistory() {
  const list = el.historyList;
  if (!list) return;

  const entries = Array.isArray(state.betHistory) ? state.betHistory : [];
  if (!entries.length) {
    list.innerHTML = `<p class="history-empty">${escapeHtml(t("history.empty"))}</p>`;
    return;
  }

  list.innerHTML = entries
    .map((h, i) => {
      const win = !!h.win;
      const coinClass = h.coinDelta > 0 ? "win" : h.coinDelta < 0 ? "lose" : "";
      const resultLabel = win ? t("history.win") : t("history.lose");
      const targetCmp =
        h.mode === "first_bet"
          ? t("history.objGt", { target: h.target })
          : t("history.objGte", { target: h.target });
      return `
        <article class="history-item card ${win ? "history-win" : "history-lose"}">
          <header class="history-item-head">
            <span class="history-rank">#${i + 1}</span>
            <span class="history-date">${formatHistoryDate(h.at)}</span>
            <span class="history-result ${win ? "result-win" : "result-lose"}">${resultLabel}</span>
          </header>
          <p class="history-mode">${modeLabelForHistory(h.mode)} · ${injectCoinIcons(
            t("history.stake", {
              stake:
                h.stake ??
                (h.stakeCopper != null
                  ? Math.floor(Number(h.stakeCopper) / 10000)
                  : 0),
            }),
          )}</p>
          <div class="history-stats">
            <span><strong>${h.score}</strong> pts <small>(obj. ${targetCmp})</small></span>
            <span class="history-coins ${coinClass}">${formatCoinDelta(h.coinDelta)}</span>
          </div>
          <p class="history-meta">${t("history.obstacles")} <strong>${h.obstaclesPassed}</strong> · ${t("history.time")} <strong>${Number(h.timeSec).toFixed(1)} s</strong> · ${t("history.maxSpeed")} <strong>${Number(h.maxSpeed).toFixed(1)}</strong></p>
        </article>
      `;
    })
    .join("");
}

function openHistory() {
  renderHistory();
  showScreen("history");
}

function renderSavingsHistory() {
  const list = el.savingsHistoryList;
  if (!list) return;
  normalizeSavings(state);
  syncCampaignSavingsRewards(state);
  const lang = getLang();
  const entries = [
  ...(Array.isArray(state.savings?.history) ? state.savings.history : []).map((h) => ({
    ...h,
    accountLabel: t("bank.vaultTitle"),
  })),
  ...(Array.isArray(state.savingsBonus?.history) ? state.savingsBonus.history : []).map((h) => ({
    ...h,
    accountLabel: t("bank.bonusVaultTitle"),
  })),
  ].sort((a, b) => (b.at ?? 0) - (a.at ?? 0));

  if (!entries.length) {
    list.innerHTML = `<p class="history-empty">${escapeHtml(t("savingsHistory.empty"))}</p>`;
    return;
  }

  list.innerHTML = entries
    .map((h, i) => {
      const period =
        h.startedAt != null && h.maturesAt != null
          ? t("savingsHistory.period", {
              start: formatSavingsDate(h.startedAt, lang),
              end: formatSavingsDate(h.maturesAt, lang),
            })
          : "";
      return `
        <article class="history-item card history-win savings-history-item">
          <header class="history-item-head">
            <span class="history-rank">#${i + 1}</span>
            <span class="history-date">${formatHistoryDate(h.at)}</span>
            <span class="history-result result-win">${coinAmountHtml(h.total, { size: 16, signed: true })}</span>
          </header>
          <p class="history-mode">${escapeHtml(h.accountLabel ?? "")} · ${escapeHtml(t("savingsHistory.deposit", { amount: h.amount }))} · ${escapeHtml(t("savingsHistory.duration", { days: h.days }))}</p>
          <p class="history-meta">${escapeHtml(t("savingsHistory.interest", { interest: h.interest }))} · ${escapeHtml(t("savingsHistory.total", { total: h.total }))}${period ? ` · ${escapeHtml(period)}` : ""}</p>
        </article>
      `;
    })
    .join("");
}

function openSavingsHistory() {
  renderSavingsHistory();
  showScreen("savingsHistory");
}

function buildCampaignRewardBadgeHtml(reward, themeGround, locked = false) {
  const lockedCls = locked ? " campaign-reward-badge--locked" : "";
  if (reward?.type === "shape" && reward.shapeId) {
    const label = t(`avatar.shape.${reward.shapeId}`);
    return `
      <div class="campaign-reward-badge campaign-reward-badge--shape${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          <canvas data-shape-preview="${escapeHtml(reward.shapeId)}" data-shape-color="gold" data-shape-size="36" aria-hidden="true"></canvas>
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceSkin"))}</span>
      </div>`;
  }
  if (reward?.type === "color" && reward.colorId) {
    const label = t(`avatar.color.${reward.colorId}`);
    const hex = getColorHex(reward.colorId);
    return `
      <div class="campaign-reward-badge campaign-reward-badge--color${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          <span class="campaign-reward-swatch" style="--swatch:${hex}" aria-hidden="true"></span>
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceColor"))}</span>
      </div>`;
  }
  if (reward?.type === "bg" && reward.bgId) {
    const label = themeLabel(reward.bgId);
    return `
      <div class="campaign-reward-badge campaign-reward-badge--bg${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          ${gameBgSwatchHtml(reward.bgId, false)}
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceBg"))}</span>
      </div>`;
  }
  if (reward?.type === "trail" && reward.trailId) {
    const label = trailLabel(reward.trailId);
    const trailPreviewInner =
      reward.trailId === "confetti"
        ? confettiTrailPreviewSvg(false)
        : reward.trailId === "laser_red"
          ? laserRedTrailPreviewSvg(false)
            : reward.trailId === "grass_grow"
            ? grassGrowTrailPreviewSvg(false)
            : reward.trailId === "fire"
              ? fireTrailPreviewSvg(false)
            : `<span class="trail-reward-preview" style="--trail-color:${getColorHex("gold")}" aria-hidden="true"></span>`;
    return `
      <div class="campaign-reward-badge campaign-reward-badge--trail${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          ${trailPreviewInner}
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceTrail"))}</span>
      </div>`;
  }
  if (reward?.type === "savings") {
    const label = t("campaign.rewardSavingsBonus");
    return `
      <div class="campaign-reward-badge campaign-reward-badge--savings${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          <img src="${ICON_BANK_SRC}" alt="" class="campaign-reward-bank-icon" width="36" height="36" decoding="async" />
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceSavings"))}</span>
      </div>`;
  }
  if (reward?.type === "badge" && reward.badgeId) {
    const label = t(`badge.${reward.badgeId}`);
    return `
      <div class="campaign-reward-badge campaign-reward-badge--badge${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${escapeHtml(label)}">
        <div class="campaign-reward-main">
          <span class="menu-player-badge">${escapeHtml(label)}</span>
        </div>
        <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnceBadge"))}</span>
      </div>`;
  }
  const amount = reward?.amount ?? 0;
  return `
    <div class="campaign-reward-badge${lockedCls}" style="--course-accent:${themeGround}" aria-label="${escapeHtml(t("campaign.rewardLabel"))} ${amount}">
      <div class="campaign-reward-coins">${coinAmountHtml(amount, { size: 22 })}</div>
      <span class="campaign-reward-once">${escapeHtml(t("campaign.rewardOnce"))}</span>
    </div>`;
}

function scrollCampaignListToElement(target, { smooth = true } = {}) {
  const list = el.leaderboardList;
  if (!list || !target) return;
  const listRect = list.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const scrollTop = list.scrollTop + (targetRect.top - listRect.top) - 10;
  list.scrollTo({
    top: Math.max(0, scrollTop),
    behavior: smooth ? "smooth" : "auto",
  });
}

function scrollCampaignToTier(tier, options = {}) {
  const list = el.leaderboardList;
  const section = list?.querySelector(`[data-tier-section="${tier}"]`);
  if (!list || !section) return;
  scrollCampaignListToElement(section, options);
}

function scrollCampaignToCourse(courseId, options = {}) {
  const list = el.leaderboardList;
  const card = list?.querySelector(`[data-course-id="${courseId}"]`);
  if (!card) {
    scrollCampaignToTier(getCourseTier(courseId), options);
    return;
  }
  scrollCampaignListToElement(card, options);
}

function focusCampaignOnCurrentCourse({ smooth = true } = {}) {
  const courseId = getCurrentCampaignCourseId(state);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      scrollCampaignToCourse(courseId, { smooth });
    });
  });
}

function buildCampaignTierTrackHtml() {
  const parts = [];
  for (let tier = 1; tier <= CAMPAIGN_TIER_COUNT; tier += 1) {
    if (tier > 1) {
      const lit = isTierCompleted(state, tier - 1);
      parts.push(
        `<div class="campaign-tier-connector ${lit ? "is-lit" : ""}" aria-hidden="true"></div>`
      );
    }
    const unlocked = isTierUnlocked(state, tier);
    const completed = isTierCompleted(state, tier);
    const active = unlocked && !completed;
    const progress = getTierProgress(state, tier);
    const stars = getTierStarsProgress(state, tier);
    const tierName = t("campaign.tierName." + tier);
    const jumpLabel = escapeHtml(
      t("campaign.tierJump", { n: tier, name: tierName })
    );
    const starsLabel = escapeHtml(
      t("campaign.tierStars", { earned: stars.earned, total: stars.total })
    );
    parts.push(`
      <button
        type="button"
        class="campaign-tier-node ${completed ? "is-complete" : unlocked ? "is-unlocked" : "is-locked"}${active ? " is-active" : ""}"
        data-jump-tier="${tier}"
        aria-label="${jumpLabel}"
        ${unlocked ? "" : "disabled"}
      >
        <span class="campaign-tier-box">
          ${
            completed
              ? '<span class="campaign-tier-check" aria-hidden="true">✓</span>'
              : `<span class="campaign-tier-num">${tier}</span>`
          }
        </span>
        <span class="campaign-tier-label">${escapeHtml(tierName)}</span>
        <span class="campaign-tier-progress">${progress.done}/${progress.total}</span>
        <span class="campaign-tier-stars" aria-label="${starsLabel}"><span class="campaign-tier-star-icon" aria-hidden="true">★</span> ${stars.earned}/${stars.total}</span>
      </button>
    `);
  }
  return `<div class="campaign-tier-track-inner">${parts.join("")}</div>`;
}

function buildCampaignCourseCardHtml(course, currentCourseId = null) {
  const unlocked = isCourseUnlocked(state, course.id);
  const completed = isCourseCompleted(state, course.id);
  const isCurrent = currentCourseId === course.id;
  const stateLabel = completed
    ? t("campaign.stateDone")
    : unlocked
    ? t("campaign.stateReady")
    : t("campaign.stateLocked");
  const stateClass = `${completed ? "is-claimed" : unlocked ? "is-claimable" : "is-locked"}${
    isCurrent ? " is-current" : ""
  }`;
  const theme = course.theme ?? CAMPAIGN_COURSE_1.theme;
  const bestStars = getCourseBestStars(state, course.id);
  const actionButton = unlocked && !completed
    ? `<button type="button" class="btn primary btn-compact" data-play-course="${course.id}">${escapeHtml(
        t("campaign.playBtn")
      )}</button>`
    : completed
    ? `<button type="button" class="btn secondary btn-compact" data-play-course="${course.id}">${escapeHtml(
        t("campaign.retryBtn")
      )}</button>`
    : "";
  const bossBadge = course.isBoss
    ? `<span class="campaign-boss-badge">BOSS</span>`
    : "";
  return `
    <article class="leaderboard-item card milestone-item campaign-item ${stateClass}" data-course-id="${course.id}">
      ${buildCampaignRewardBadgeHtml(course.reward, theme.ground, !unlocked)}
      <div class="leaderboard-meta">
        <span class="leaderboard-name campaign-name-row">
          <span class="campaign-name-text">${escapeHtml(t("campaign.courseName", { n: course.id }))}</span>
          ${formatCampaignStarsHtml(bestStars, 3, "campaign-stars--inline")}
        </span>
        <span class="leaderboard-detail">${escapeHtml(t("campaign.length", { m: courseLengthMeters(course) }))}</span>
      </div>
      <div class="milestone-aside">
        <div class="milestone-action-row">
          ${bossBadge}
          ${actionButton}
        </div>
        <span class="milestone-state">${escapeHtml(stateLabel)}</span>
      </div>
    </article>
  `;
}

function renderCampaign() {
  const list = el.leaderboardList;
  if (!list) return;
  normalizeCampaignProgress(state);
  const currentCourseId = getCurrentCampaignCourseId(state);

  if (el.campaignTierTrack) {
    el.campaignTierTrack.innerHTML = buildCampaignTierTrackHtml();
    el.campaignTierTrack.querySelectorAll("[data-jump-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tier = Number(btn.getAttribute("data-jump-tier"));
        if (!Number.isFinite(tier) || !isTierUnlocked(state, tier)) return;
        scrollCampaignToTier(tier);
      });
    });
  }

  const sections = [];
  for (let tier = 1; tier <= CAMPAIGN_TIER_COUNT; tier += 1) {
    const tierUnlocked = isTierUnlocked(state, tier);
    const progress = getTierProgress(state, tier);
    const tierComplete = progress.done >= progress.total;
    const sectionClass = tierComplete
      ? "is-complete"
      : tierUnlocked
      ? "is-active"
      : "is-locked";
    const courses = CAMPAIGN_COURSES.filter((c) => getCourseTier(c.id) === tier);
    const cards = courses
      .map((course) => buildCampaignCourseCardHtml(course, currentCourseId))
      .join("");
    sections.push(`
      <section class="campaign-tier-section ${sectionClass}" data-tier-section="${tier}">
        <header class="campaign-tier-section-head">
          <h3 class="campaign-tier-section-title">${escapeHtml(t("campaign.tierHeading", { n: tier, name: t("campaign.tierName." + tier) }))}</h3>
          <span class="campaign-tier-section-progress">${progress.done}/${progress.total}</span>
        </header>
        <div class="campaign-tier-courses">
          ${tierUnlocked ? cards : `<p class="campaign-tier-locked-msg">${escapeHtml(t("campaign.tierLockedHint", { n: tier - 1 }))}</p>`}
        </div>
      </section>
    `);
  }

  list.innerHTML = injectCoinIcons(sections.join(""));
  renderMilestoneShapeCanvases(list);

  list.querySelectorAll("[data-play-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-play-course"));
      if (!Number.isFinite(id)) return;
      startCampaignRun(id);
    });
  });
}

function openCampaign() {
  renderCampaign();
  showScreen("leaderboard");
  focusCampaignOnCurrentCourse({ smooth: false });
}

async function startCampaignRun(courseId) {
  const course = getCourseById(courseId);
  if (!course || !isCourseUnlocked(state, courseId)) return;
  await startRun({ mode: "campaign", courseId });
}

async function startDailyChallengeRun() {
  ensureDailyChallenge(state);
  const challenge = getTodayChallenge(state);
  const courseId = challenge?.courseId;
  const course = getCourseById(courseId);
  if (!course) return;
  await startRun({ mode: "campaign", courseId, dailyChallengeRun: true });
}

function getNextCampaignCourseId(completedCourseId) {
  const nextId = Math.floor(Number(completedCourseId) || 0) + 1;
  const nextCourse = getCourseById(nextId);
  if (!nextCourse || !isCourseUnlocked(state, nextId)) return null;
  return nextId;
}

function updateCampaignResultActions({ isCampaign, success, nextCourseId, courseId, isDaily } = {}) {
  const nextBtn = el.btnResultNextCourse;
  const continueBtn = el.btnResultContinue;
  const replayBtn = el.btnResultReplay;
  if (!nextBtn || !continueBtn) return;

  if (isDaily) {
    if (replayBtn) {
      replayBtn.classList.add("hidden");
      delete replayBtn.dataset.courseId;
    }
    nextBtn.classList.add("hidden");
    delete nextBtn.dataset.nextCourse;
    continueBtn.className = "btn primary btn-large";
    continueBtn.textContent = t("daily.resultBack");
    return;
  }

  if (replayBtn) {
    if (isCampaign && !success && courseId) {
      replayBtn.classList.remove("hidden");
      replayBtn.textContent = t("campaign.retryBtn");
      replayBtn.dataset.courseId = String(courseId);
    } else {
      replayBtn.classList.add("hidden");
      delete replayBtn.dataset.courseId;
    }
  }

  if (!isCampaign) {
    nextBtn.classList.add("hidden");
    delete nextBtn.dataset.nextCourse;
    continueBtn.className = "btn primary btn-large";
    continueBtn.textContent = t("result.continue");
    return;
  }

  if (!success) {
    nextBtn.classList.add("hidden");
    delete nextBtn.dataset.nextCourse;
    continueBtn.className = "btn secondary btn-large";
    continueBtn.textContent = t("campaign.resultBackToList");
    return;
  }

  if (nextCourseId) {
    nextBtn.classList.remove("hidden");
    nextBtn.textContent = `🏁 ${t("campaign.nextCourseBtn", { n: nextCourseId })}`;
    nextBtn.dataset.nextCourse = String(nextCourseId);
    continueBtn.className = "btn secondary btn-large";
    continueBtn.textContent = t("campaign.resultBackToList");
  } else {
    nextBtn.classList.add("hidden");
    delete nextBtn.dataset.nextCourse;
    continueBtn.className = "btn primary btn-large";
    continueBtn.textContent = t("campaign.resultBackToList");
  }
}

function updateCampaignHud() {
  if (currentRun?.mode !== "campaign" || !runner?.running || !el.hudTarget) return;
  const course = getCourseById(currentRun.courseId);
  const cfg = runner.campaignConfig;

  if (cfg?.surfaceInfinite && !runner.campaignUnderground) {
    const traveled = Math.max(0, Math.ceil((runner.campaignDistance ?? 0) / 45));
    const phaseM = Math.ceil((cfg.surfacePhaseDistance ?? 22500) / 45);
    if (traveled >= phaseM) {
      el.hudTarget.textContent = t("hud.campaignBeyond", { m: phaseM });
    } else {
      el.hudTarget.textContent = t("hud.campaignRunMeters", { m: traveled });
    }
    return;
  }

  if (cfg?.portalDetour && !runner.campaignPortalDetour) {
    const portalAt = cfg.portalPreludeDistance ?? 12375;
    const remaining = Math.max(0, portalAt - (runner.campaignDistance ?? 0));
    const meters = Math.max(0, Math.ceil(remaining / 45));
    el.hudTarget.textContent = t("hud.campaignPortal", { m: meters });
    return;
  }

  if (runner.campaignPortalDetour && runner.campaignDetourCourseId) {
    const finishDistance = cfg?.finishDistance ?? course?.finishDistance;
    if (!finishDistance) return;
    const remaining = Math.max(0, finishDistance - (runner.campaignDistance ?? 0));
    const meters = Math.max(0, Math.ceil(remaining / 45));
    el.hudTarget.textContent = t("hud.campaignPortalDetour", {
      n: runner.campaignDetourCourseId,
      m: meters,
    });
    return;
  }

  const finishDistance = cfg?.finishDistance ?? course?.finishDistance;
  if (!finishDistance) return;
  const remaining = Math.max(0, finishDistance - (runner.campaignDistance ?? 0));
  const meters = Math.max(0, Math.ceil(remaining / 45));
  el.hudTarget.textContent = t("hud.campaignDistance", { m: meters });
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openLeaderboard() {
  openCampaign();
}

function renderDailyChallenge() {
  const box = document.getElementById("daily-challenge");
  if (!box) return;

  ensureDailyChallenge(state);
  const ch = getTodayChallenge(state);
  const reward = getChallengeReward(ch);

  if (state.daily.completed) {
    box.className = "card daily-challenge daily-challenge--done";
    const claimBtn = state.daily.claimed
      ? ""
      : `<button type="button" id="btn-daily-claim" class="btn primary btn-daily-claim">${escapeHtml(t("daily.claim"))} ${coinAmountHtml(reward, { size: 16 })}</button>`;
    box.innerHTML = `
      <p class="daily-bank-congrats">${escapeHtml(t("daily.congrats"))}</p>
      <p class="daily-validated-line">
        <span class="daily-check-icon" aria-hidden="true">✓</span>
        <span>${escapeHtml(t("daily.validated"))}</span>
      </p>
      ${claimBtn}
      <p class="daily-next">${escapeHtml(t("daily.next"))}</p>
    `;
  } else {
    const showDailyBadge = !state.daily.completed && !state.daily.claimed;
    box.className = showDailyBadge
      ? "card daily-challenge daily-challenge--new"
      : "card daily-challenge";
    const dailyBadge = showDailyBadge
      ? `<span class="daily-new-badge">${escapeHtml(t("daily.label"))}</span>`
      : "";
    box.innerHTML = `
      <div class="daily-challenge-header">
        <div class="daily-challenge-main">
          <div class="daily-title-row">
            <p class="daily-title">${escapeHtml(t("daily.label"))}</p>
            <p class="daily-reward">${escapeHtml(t("daily.reward"))} <strong>${coinAmountHtml(reward, { size: 16 })}</strong></p>
          </div>
          <button type="button" id="btn-daily-run" class="btn primary btn-daily-run">${escapeHtml(t("daily.playCourseBtn"))}</button>
        </div>
        ${dailyBadge}
      </div>
    `;
  }
  document.getElementById("btn-daily-claim")?.addEventListener("click", () => {
    const pending = getPendingDailyReward(state);
    if (pending != null) openDailyRewardDialog(pending);
  });
  document.getElementById("btn-daily-run")?.addEventListener("click", () => {
    startDailyChallengeRun();
  });
}

function showBrokeMessage() {
  const hint = getDailyRescueHint(state, MIN_STAKE);
  alert(
    t("alert.broke", {
      coins: state.coins ?? 0,
      min: MIN_STAKE,
      walletHtml: coinAmountHtml(state.coins ?? 0, { size: 16 }),
      minHtml: coinAmountHtml(MIN_STAKE, { size: 16 }),
      hint: hint.message,
    })
  );
}

function renderBrokeOffer() {
  const box = el.brokeOffer;
  if (!box) return;
  if (!isPlayerBroke()) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  const hint = getDailyRescueHint(state, MIN_STAKE);
  box.classList.remove("hidden");
  box.innerHTML = `
    <p class="broke-title">${escapeHtml(t("broke.title"))}</p>
    <p class="broke-msg">${escapeHtml(hint.message)}</p>
    <p class="broke-hint">${escapeHtml(t("broke.hint"))}</p>
  `;
}

function openBetFlow() {
  if (isPlayerBroke()) {
    showBrokeMessage();
    return;
  }
  openBetScreen();
}

function buildMenu() {
  if (!el.menuActions) {
    console.error("menu-actions introuvable");
    return;
  }

  renderStats();
  renderDailyChallenge();
  renderBrokeOffer();
  el.menuActions.innerHTML = "";

  const canBet = !isPlayerBroke();

  addMenuBtn(
    canBet
      ? `💰 ${t("menu.bet")}`
      : `💰 ${t("menu.betMin", { min: MIN_STAKE, minHtml: coinAmountHtml(MIN_STAKE, { size: 16 }) })}`,
    "primary btn-large",
    () => openBetFlow(),
    { dimmed: !canBet }
  );

  addMenuBtn(`🏁 ${t("menu.campaign")}`, "primary btn-large", () => openCampaign(), {
    progress: `${getCampaignCompletedCount(state)}/${CAMPAIGN_TOTAL_COURSES}`,
  });

  addMenuBtn(`🏃 ${t("menu.train")}`, "secondary", () =>
    startRun({ mode: "training" })
  );

  addMenuBtn(`📜 ${t("menu.history")}`, "secondary", () => openHistory());

  addMenuBtn(`🚪 ${t("menu.quit")}`, "secondary", () => quitGame());
}

function addMenuBtn(label, cls, onClick, opts = {}) {
  if (!el.menuActions) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = `btn ${cls}`;
  if (opts.highlighted) b.classList.add("btn-attention");
  if (opts.progress) {
    b.innerHTML = `${escapeHtml(label)} <span class="menu-campaign-progress">${escapeHtml(opts.progress)}</span>`;
    b.setAttribute("aria-label", `${label} ${opts.progress}`);
  } else {
    b.textContent = label;
  }
  if (opts.badgeText) {
    b.setAttribute("title", opts.badgeText);
    if (!opts.progress) b.setAttribute("aria-label", `${label} — ${opts.badgeText}`);
  }
  if (opts.dimmed) b.style.opacity = "0.55";
  b.onclick = onClick;
  el.menuActions.appendChild(b);
}

function canAffordBet() {
  return maxPacksForWallet(state.coins ?? 0) >= 1;
}

function isGameScreenActive() {
  return screens.game?.classList.contains("active");
}

function isFormFieldTarget(target) {
  if (!target) return false;
  const tag = target.tagName?.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select";
}

function getBetWallet() {
  return Math.max(0, Math.floor(state.coins ?? 0));
}

function getBetStake() {
  if (!el.betStake) return MIN_STAKE;
  const parsed = Math.floor(Number(el.betStake.value));
  if (Number.isNaN(parsed) || parsed < MIN_STAKE) return MIN_STAKE;
  return parsed;
}

function isBetStakeValid(stake = getBetStake()) {
  const wallet = getBetWallet();
  const maxStake = maxAffordableStake(wallet);
  const snapped = normalizeStake(stake, wallet);
  return stake === snapped && stake >= MIN_STAKE && stake <= maxStake;
}

function getBetStakeForPreview() {
  return normalizeStake(getBetStake(), getBetWallet());
}

function syncBetStakeInput() {
  if (!el.betStake) return;
  const wallet = getBetWallet();
  const maxStake = maxAffordableStake(wallet);
  const stake = getBetStake();
  el.betStake.min = String(MIN_STAKE);
  el.betStake.step = String(STAKE_STEP);
  el.betStake.value = String(stake);
  if (el.btnStakeDown) el.btnStakeDown.disabled = stake <= MIN_STAKE;
  if (el.btnStakeUp) el.btnStakeUp.disabled = stake >= maxStake;
  el.betStake.classList.toggle(
    "stake-too-much",
    stake > maxStake || stake % STAKE_STEP !== 0
  );
}

function adjustBetStake(delta) {
  if (!el.betStake) return;
  const wallet = getBetWallet();
  const stake = getBetStake();
  el.betStake.value = String(
    normalizeStake(stake + delta * STAKE_STEP, wallet)
  );
  updateBetPreview(false);
}

function bindStakeHoldStep(btn, direction) {
  if (!btn || btn.dataset.stakeStepperBound === "1") return;
  btn.dataset.stakeStepperBound = "1";

  let holdDelayTimer = null;
  let repeatTimer = null;
  let holdStartedAt = 0;
  let lastStepAt = 0;

  const clearHold = () => {
    window.clearTimeout(holdDelayTimer);
    window.clearTimeout(repeatTimer);
    holdDelayTimer = null;
    repeatTimer = null;
  };

  const repeatDelay = () => {
    const heldMs = performance.now() - holdStartedAt;
    if (heldMs > 3000) return 24;
    if (heldMs > 2000) return 36;
    if (heldMs > 1200) return 52;
    if (heldMs > 700) return 72;
    if (heldMs > 350) return 95;
    return 130;
  };

  const runStep = (fromRepeat = false) => {
    const now = performance.now();
    if (!fromRepeat && now - lastStepAt < 80) return;
    lastStepAt = now;
    adjustBetStake(direction);
  };

  const scheduleRepeat = () => {
    repeatTimer = window.setTimeout(() => {
      runStep(true);
      scheduleRepeat();
    }, repeatDelay());
  };

  const stopHold = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    clearHold();
    if (e?.pointerId != null) {
      try {
        btn.releasePointerCapture?.(e.pointerId);
      } catch (_) {
        /* already released */
      }
    }
  };

  btn.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    clearHold();
    holdStartedAt = performance.now();
    runStep();
    btn.setPointerCapture?.(e.pointerId);
    holdDelayTimer = window.setTimeout(scheduleRepeat, 320);
  });

  btn.addEventListener("pointerup", stopHold);
  btn.addEventListener("pointerleave", stopHold);
  btn.addEventListener("pointercancel", stopHold);
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
}

function wireStakeStepperButtons() {
  if (stakeSteppersWired) return;
  stakeSteppersWired = true;
  bindStakeHoldStep(el.btnStakeDown, -1);
  bindStakeHoldStep(el.btnStakeUp, 1);
}

function openBetScreen() {
  if (!canAffordBet()) {
    alert(
      t("alert.notEnoughCoins", {
        min: MIN_STAKE,
        minHtml: coinAmountHtml(MIN_STAKE, { size: 16 }),
      })
    );
    buildMenu();
    return;
  }
  selectedBetTier = "normal";
  const wallet = getBetWallet();
  const defaultStake = Math.min(Math.max(MIN_STAKE, 10), wallet);
  if (el.betStake) {
    el.betStake.value = String(defaultStake);
  }
  updateBetPreview();
  showScreen("bet");
}

function updateBetBankRefDisplay() {
  if (el.betBankRef) {
    el.betBankRef.textContent = String(getReferenceScoreDisplay());
  }
}

function updateBetCurrentGoldDisplay() {
  if (el.betCurrentGoldValue) {
    el.betCurrentGoldValue.innerHTML = coinAmountHtml(state.coins ?? 0, { size: 18 });
  }
}

function renderBetTierCards(stake) {
  const container = el.betTierList;
  if (!container) return;

  const ref = getReferenceScore();
  const crazyUnlocked = isCrazyBetUnlocked(state);
  container.innerHTML = BET_TIERS.map((tier) => {
    const locked = tier === "crazy" && !crazyUnlocked;
    const ev = evaluateTierBet(tier, ref, stake);
    const selected = !locked && tier === selectedBetTier;
    if (locked) {
      return `
      <button
        type="button"
        class="bet-tier-card is-locked"
        data-bet-tier-locked="${tier}"
        disabled
        aria-disabled="true"
      >
        <span class="bet-tier-name">${escapeHtml(tierLabel(tier))}</span>
        <span class="bet-tier-lock-hint">${escapeHtml(
          t("bet.crazyLockedHint", { n: CRAZY_BET_UNLOCK_COURSE_ID })
        )}</span>
      </button>`;
    }
    return `
      <button
        type="button"
        class="bet-tier-card${selected ? " is-selected" : ""}"
        data-bet-tier="${tier}"
        role="radio"
        aria-checked="${selected}"
      >
        <span class="bet-tier-name">${escapeHtml(tierLabel(tier))}</span>
        <span class="bet-tier-target">${escapeHtml(t("bet.tierTargetBefore"))}<strong class="bet-tier-target-value">${ev.target}</strong>${escapeHtml(t("bet.tierTargetAfter"))}</span>
        <span class="bet-tier-gain-row">
          ${coinAmountHtml(ev.tierProfit, { size: 18 })}
          <span class="bet-tier-gain-label">${escapeHtml(t("bet.tierGainLabel"))}</span>
        </span>
      </button>
    `;
  }).join("");
}

function updateBetPreview(syncStakeInput = true) {
  updateBetBankRefDisplay();
  updateBetCurrentGoldDisplay();

  if (!BET_TIERS.includes(selectedBetTier)) {
    selectedBetTier = "normal";
  }
  if (selectedBetTier === "crazy" && !isCrazyBetUnlocked(state)) {
    selectedBetTier = "normal";
  }

  const stake = getBetStakeForPreview();
  if (syncStakeInput) {
    syncBetStakeInput();
  }

  renderBetTierCards(stake);

  if (el.btnBetConfirm) {
    el.btnBetConfirm.disabled = !isBetStakeValid();
  }
}

async function startRun(config) {
  await unlockGameAudio();
  warmJumpSound();
  syncRunnerAppearance();
  const stake = config.stake ?? 0;
  if (
    config.mode === "player_bet" &&
    stake > 0 &&
    stake > (state.coins ?? 0)
  ) {
    alert(t("alert.notEnoughBet"));
    buildMenu();
    showScreen("menu");
    return;
  }

  currentRun = {
    ...config,
    stake,
    profit: config.profit ?? (config.tierProfit ?? 0) + (config.couragePrime ?? 0),
    startedAt: Date.now(),
    cashoutOffered: false,
    betSecured: false,
    scoreAtSecure: null,
    bankWheelSpun: false,
    bankWheelEffect: null,
  };

  if (config.mode === "campaign") {
    const course = getCourseById(config.courseId);
    if (!course) return;
    runner.configureCampaign(course);
    runner.theme = resolveCampaignRunTheme(course, state);
    runner.applyTuning({ ...state.tuning, ...course.tuningOverrides });
    resetActiveBankWheelEffects();
  } else {
    runner.clearCampaign();
    runner.applyTuning(state.tuning);
  }

  if (config.mode === "player_bet" && stake > 0) {
    state.coins = Math.max(0, (state.coins ?? 0) - stake);
    saveState(state);
  }

  if (el.hudWallet) {
    renderHudWallet();
  }
  el.hudScore.textContent = "0";
  el.hudTarget.classList.add("hidden");

  const modeLabels = {
    training: t("hud.training"),
    player_bet: t("hud.bet"),
    campaign: t("hud.campaign", { n: config.courseId ?? 1 }),
  };
  el.hudMode.textContent = modeLabels[config.mode] ?? t("hud.run");

  if (config.mode === "campaign") {
    const course = getCourseById(config.courseId);
    el.hudTarget.classList.remove("hidden");
    el.hudTarget.textContent = t("hud.campaignDistance", {
      m: courseLengthMeters(course),
    });
  } else if (config.target != null) {
    el.hudTarget.classList.remove("hidden");
    el.hudTarget.textContent = t("hud.objective", { target: config.target });
  }

  syncHudSoundButton();

  runner.appearance = getPlayerAppearance();

  runner.configureDimension({
    themePool: getAvailableRunThemes(state),
    shapePool: getAvailableRunShapes(state),
  });
  if (config.mode !== "campaign") {
    runner.applyTuning(state.tuning);
  }
  showScreen("game");
  gameCanvasLocked = false;
  fitGameCanvas();
  runner.start();
  if (config.mode !== "campaign") {
    runner.repositionBankWheelProp();
    if (!runner.bankWheelProp?.active) {
      runner.spawnBankWheelProp();
    }
  }
  runner.paused = true;
  gameCanvasLocked = true;
  lastTs = 0;
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(gameLoop);
  await runStartCountdown();
}

function applyGameCanvasShake() {
  if (!el.canvas || !runner) return;
  const x = runner.shakeX ?? 0;
  const y = runner.shakeY ?? 0;
  if (Math.abs(x) < 0.05 && Math.abs(y) < 0.05) {
    el.canvas.style.transform = "";
    return;
  }
  const lw = runner.logicalWidth || CANVAS_WIDTH;
  const lh = runner.logicalHeight || CANVAS_HEIGHT_PORTRAIT;
  const scaleX = el.canvas.clientWidth / lw;
  const scaleY = el.canvas.clientHeight / lh;
  el.canvas.style.transform = `translate(${x * scaleX}px, ${y * scaleY}px)`;
}

function gameLoop(ts) {
  if (!runner.running && !runner.campaignCelebrating) return;
  runner.tick(ts, lastTs);
  lastTs = ts;
  applyGameCanvasShake();
  updateCampaignHud();
  if (runner.running || runner.campaignCelebrating) {
    rafId = requestAnimationFrame(gameLoop);
  }
}

function finishRun(deathPayload) {
  if (betCashoutOfferTimer) {
    clearTimeout(betCashoutOfferTimer);
    betCashoutOfferTimer = null;
  }
  cancelRunCountdown();
  gameCanvasLocked = false;
  if (el.canvas) el.canvas.style.transform = "";
  runner?.clearRunModifiers();
  runner?.clearCampaign();
  const score = deathPayload.score;
  const stats = deathPayload.stats;
  const campaignSuccess = deathPayload.success === true;
  resultReturnScreen =
    currentRun?.mode === "campaign" && !currentRun?.dailyChallengeRun
      ? "campaign"
      : "menu";
  if (currentRun.mode === "player_bet") {
    pushScore(state, getBetReferenceScore(score));
  }

  let title = t("result.titleDefault");
  let nextCampaignCourseId = null;
  let html = "";

  let betWin = false;
  let betProfit = 0;
  let boss26FirstClear = false;

  if (currentRun.mode === "training") {
    const prevBestTraining = state.bestTrainingScore ?? 0;
    if (score > prevBestTraining) {
      state.bestTrainingScore = score;
    }
    html += `<p class="result-detail">${t("result.trainingScore", { score })}</p>`;
    html += `<p class="result-detail">${t("result.stats", {
      time: stats.timeSec.toFixed(1),
      obstacles: stats.obstaclesPassed,
      speed: stats.maxSpeed.toFixed(1),
    })}</p>`;
    if (stats.pickupsPoints > 0 || stats.pickupsSlow > 0) {
      const parts = [];
      if (stats.pickupsPoints > 0) {
        parts.push(t("result.pickupPts", { n: stats.pickupsPoints }));
      }
      if (stats.pickupsSlow > 0) {
        parts.push(t("result.pickupSlow", { n: stats.pickupsSlow }));
      }
      html += `<p class="result-detail">${t("result.bonus", { parts: parts.join(" · ") })}</p>`;
    }
    html += `<p>${escapeHtml(t("result.trainingNote"))}</p>`;
  } else if (currentRun.mode === "campaign") {
    const course = getCourseById(currentRun.courseId);
    const canGrantCampaignReward =
      !currentRun.dailyChallengeRun || isCourseUnlocked(state, currentRun.courseId);
    boss26FirstClear =
      campaignSuccess &&
      canGrantCampaignReward &&
      currentRun.courseId === CRAZY_BET_UNLOCK_COURSE_ID &&
      !isCourseCompleted(state, CRAZY_BET_UNLOCK_COURSE_ID);
    if (campaignSuccess) {
      const firstClear = canGrantCampaignReward && !isCourseCompleted(state, currentRun.courseId);
      const stars = canGrantCampaignReward
        ? computeCourseStars(course, stats)
        : 0;
      if (canGrantCampaignReward) {
        recordCourseStars(state, currentRun.courseId, stars);
      }
      title = currentRun.dailyChallengeRun
        ? t("daily.resultWin")
        : t("campaign.resultWin", { n: currentRun.courseId });
      const rewardResult = canGrantCampaignReward
        ? grantCourseReward(state, course)
        : { ok: true, alreadyDone: true, reward: null };
      if (deathPayload.detourCourseId) {
        html += `<p class="result-detail">${escapeHtml(
          t("campaign.detourComplete", { n: deathPayload.detourCourseId })
        )}</p>`;
      }
      if (canGrantCampaignReward) {
        html += `<p class="campaign-result-stars">${formatCampaignStarsHtml(stars)}</p>`;
        html += `<p class="result-win">${escapeHtml(t(`campaign.starsMessage.${stars}`))}</p>`;
        let preludePickups = stats.pickupsPoints ?? 0;
        if (course?.portalDetour && stats?.detourPickupsBase != null) {
          preludePickups = Math.max(0, preludePickups - stats.detourPickupsBase);
        }
        html += `<p class="result-detail">${escapeHtml(
          t("campaign.starsHint", {
            got: preludePickups,
            total: countCoursePointBonuses(course),
          })
        )}</p>`;
      }
      html += `<p class="result-detail">${t("result.stats", {
        time: stats.timeSec.toFixed(1),
        obstacles: stats.obstaclesPassed,
        speed: stats.maxSpeed.toFixed(1),
      })}</p>`;
      if (firstClear) {
        const xpResult = applyCampaignXp(state, currentRun.courseId);
        const gainLabel =
          xpResult.gain % 1 === 0 ? xpResult.gain : xpResult.gain.toFixed(1);
        html += `<p class="result-detail">${t("result.xp", {
          gain: gainLabel,
          outcome: t("result.xpCampaign"),
        })}</p>`;
        if (xpResult.leveledUp) {
          html += `<p class="result-win">${t("result.levelUp", { level: formatLevelLine(xpResult.newLevel) })}</p>`;
        } else if (state.level < MAX_LEVEL && xpResult.gain > 0) {
          html += `<p class="result-detail">${formatXpLine(state.level, state.xp)}</p>`;
        }
      }
      if (rewardResult.reward?.type === "gold" && !rewardResult.alreadyDone) {
        html += `<p class="result-win">${escapeHtml(t("campaign.rewardGranted"))} ${coinAmountHtml(rewardResult.reward.amount, { size: 20 })}</p>`;
      } else if (rewardResult.reward?.type === "shape" && !rewardResult.alreadyDone) {
        const shapeId = rewardResult.reward.shapeId;
        const shapeLabel = t(`avatar.shape.${shapeId}`);
        html += `<p class="result-win">${escapeHtml(t("campaign.shapeGranted"))} <strong>${escapeHtml(shapeLabel)}</strong></p>`;
        html += `<p class="campaign-result-skin"><canvas data-shape-preview="${escapeHtml(shapeId)}" data-shape-color="${escapeHtml(state.avatarColor || "gold")}" data-shape-size="56" aria-label="${escapeHtml(shapeLabel)}"></canvas></p>`;
        normalizeAvatarShape(state);
        buildQuickPersonalizationPickers();
        syncRunnerAppearance();
      } else if (rewardResult.reward?.type === "color" && !rewardResult.alreadyDone) {
        const colorId = rewardResult.reward.colorId;
        const colorLabel = t(`avatar.color.${colorId}`);
        const hex = getColorHex(colorId);
        html += `<p class="result-win">${escapeHtml(t("campaign.colorGranted"))} <strong>${escapeHtml(colorLabel)}</strong></p>`;
        html += `<p class="campaign-result-color"><span class="campaign-result-swatch" style="--swatch:${hex}" aria-label="${escapeHtml(colorLabel)}"></span></p>`;
        normalizeAvatarShape(state);
        normalizeGameTheme(state);
        buildQuickPersonalizationPickers();
        syncRunnerAppearance();
      } else if (rewardResult.reward?.type === "bg" && !rewardResult.alreadyDone) {
        const bgId = rewardResult.reward.bgId;
        const bgLabel = themeLabel(bgId);
        html += `<p class="result-win">${escapeHtml(t("campaign.bgGranted"))} <strong>${escapeHtml(bgLabel)}</strong></p>`;
        html += `<p class="campaign-result-bg">${gameBgSwatchHtml(bgId, true)}</p>`;
        normalizeGameTheme(state);
        buildQuickPersonalizationPickers();
        syncRunnerAppearance();
      } else if (rewardResult.reward?.type === "trail" && !rewardResult.alreadyDone) {
        const trailId = rewardResult.reward.trailId;
        const trailName = trailLabel(trailId);
        html += `<p class="result-win">${escapeHtml(t("campaign.trailGranted"))} <strong>${escapeHtml(trailName)}</strong></p>`;
        const trailPreviewInner =
          trailId === "confetti"
            ? confettiTrailPreviewSvg(true)
            : trailId === "laser_red"
              ? laserRedTrailPreviewSvg(true)
              : trailId === "grass_grow"
                ? grassGrowTrailPreviewSvg(true)
                : trailId === "fire"
                  ? fireTrailPreviewSvg(true)
                : `<span class="trail-reward-preview trail-reward-preview--large" style="--trail-color:${getColorHex(state.avatarColor || "gold")}" aria-hidden="true"></span>`;
        html += `<p class="campaign-result-trail">${trailPreviewInner}</p>`;
        normalizeRunnerTrail(state);
        buildQuickPersonalizationPickers();
        syncRunnerAppearance();
      } else if (rewardResult.reward?.type === "savings" && !rewardResult.alreadyDone) {
        html += `<p class="result-win">${escapeHtml(t("campaign.savingsGranted"))}</p>`;
        html += `<p class="campaign-result-savings"><img src="${ICON_BANK_SRC}" alt="" width="48" height="48" decoding="async" /></p>`;
        syncCampaignSavingsRewards(state);
      } else if (rewardResult.reward?.type === "badge" && !rewardResult.alreadyDone) {
        const badgeId = rewardResult.reward.badgeId;
        const badgeLabel = t(`badge.${badgeId}`);
        html += `<p class="result-win">${escapeHtml(t("campaign.badgeGranted"))} <strong>${escapeHtml(badgeLabel)}</strong></p>`;
        html += `<p class="campaign-result-badge"><span class="menu-player-badge">${escapeHtml(badgeLabel)}</span></p>`;
      } else if (rewardResult.alreadyDone) {
        html += `<p class="result-detail">${escapeHtml(t("campaign.alreadyRewarded"))}</p>`;
      }
      if (canGrantCampaignReward) {
        nextCampaignCourseId = getNextCampaignCourseId(currentRun.courseId);
        const finishedTier = getCourseTier(currentRun.courseId);
        const tierBoss = currentRun.courseId % 10 === 0;
        if (tierBoss && finishedTier < CAMPAIGN_TIER_COUNT) {
          html += `<p class="result-win">${escapeHtml(
            t("campaign.tierUnlocked", { n: finishedTier + 1, name: t("campaign.tierName." + (finishedTier + 1)) })
          )}</p>`;
        } else if (!nextCampaignCourseId && course && isCourseUnlocked(state, course.id + 1)) {
          html += `<p class="result-detail">${escapeHtml(t("campaign.nextUnlocked"))}</p>`;
        }
      }
    } else {
      title = currentRun.dailyChallengeRun
        ? t("daily.resultFail")
        : t("campaign.resultFail", { n: currentRun.courseId });
      html += `<p class="result-detail">${escapeHtml(t("campaign.resultFailDetail"))}</p>`;
      html += `<p class="result-detail">${t("result.stats", {
        time: stats.timeSec.toFixed(1),
        obstacles: stats.obstaclesPassed,
        speed: stats.maxSpeed.toFixed(1),
      })}</p>`;
    }
  } else if (currentRun.mode === "player_bet") {
    const originalTarget = currentRun.originalTarget ?? currentRun.target;
    const stake = currentRun.stake ?? 0;
    const tierProfit = currentRun.tierProfit ?? 0;
    const couragePrime = currentRun.couragePrime ?? 0;
    const profit =
      currentRun.profit ?? tierProfit + couragePrime;
    let win = false;
    let bankConfiscated = false;
    let bankBonusGranted = false;
    let coinDelta = 0;

    if (currentRun.betSecured) {
      win = true;
    } else if (currentRun.bankChallengeActive) {
      if (score >= currentRun.target) {
        win = true;
        bankBonusGranted = true;
      } else if (score >= originalTarget) {
        win = false;
        bankConfiscated = true;
      } else {
        win = false;
      }
    } else {
      win = score >= currentRun.target;
    }

    betWin = win;
    betProfit = win ? profit : 0;
    title = bankConfiscated
      ? t("result.betLost")
      : win
        ? t("result.betWon")
        : t("result.betLost");

    if (win) {
      const bankBonus =
        bankBonusGranted ? (currentRun.bankBonusGold ?? 0) : 0;
      const payout = getBetWinPayout(stake, profit);
      state.coins = (state.coins ?? 0) + payout + bankBonus;
      coinDelta = payout + bankBonus;
      if (profit > (state.bestLeaderProfit ?? 0)) {
        state.bestLeaderProfit = profit;
      }
      if (profit > 0) {
        recordLeaderboardEntry(state, {
          playerName: state.playerName,
          avatarShape: state.avatarShape,
          avatarColor: state.avatarColor,
          profit,
          score,
          target: currentRun.target,
          stake,
          at: Date.now(),
        });
      }
      html += `
        <div class="result-coin-hero result-coin-hero--win">
          <span class="result-coin-hero-label">${escapeHtml(t("result.goldWon"))}</span>
          <span class="result-coin-hero-value">${coinAmountHtml(profit, { size: 28 })}</span>
        </div>`;
      if (bankBonusGranted && bankBonus > 0) {
        html += `<p class="result-win">${escapeHtml(t("betCashout.bankBonus"))} ${coinAmountHtml(bankBonus, { size: 20 })}</p>`;
      }
    } else if (bankConfiscated) {
      coinDelta = 0;
      html += `
        <div class="result-coin-hero result-coin-hero--lose">
          <span class="result-coin-hero-label">${escapeHtml(t("result.goldLost"))}</span>
          <span class="result-coin-hero-value">${coinAmountHtml(profit, { size: 28 })}</span>
          <span class="result-coin-hero-note">${escapeHtml(t("betCashout.bankConfiscate"))}</span>
        </div>`;
    } else {
      coinDelta = -stake;
      html += `
        <div class="result-coin-hero result-coin-hero--lose">
          <span class="result-coin-hero-label">${escapeHtml(t("result.goldLost"))}</span>
          <span class="result-coin-hero-value">${formatCoinDeltaHtml(-stake, 28)}</span>
          <span class="result-coin-hero-note">${escapeHtml(t("result.stakeLost"))}</span>
        </div>`;
    }

    html += `<p class="result-objective">${t("result.objective", { target: currentRun.target, score })}</p>`;
    html += `<p class="result-detail">${t("result.stats", {
      time: stats.timeSec.toFixed(1),
      obstacles: stats.obstaclesPassed,
      speed: stats.maxSpeed.toFixed(1),
    })}</p>`;
    if (stats.pickupsPoints > 0 || stats.pickupsSlow > 0) {
      const parts = [];
      if (stats.pickupsPoints > 0) {
        parts.push(t("result.pickupPts", { n: stats.pickupsPoints }));
      }
      if (stats.pickupsSlow > 0) {
        parts.push(t("result.pickupSlow", { n: stats.pickupsSlow }));
      }
      html += `<p class="result-detail">${t("result.runBonus", { parts: parts.join(" · ") })}</p>`;
    }

    const xpResult = applyBetXp(state, win);
    const gainLabel =
      xpResult.gain % 1 === 0 ? xpResult.gain : xpResult.gain.toFixed(1);
    html += `<p class="result-detail">${t("result.xp", {
      gain: gainLabel,
      outcome: win ? t("result.xpWin") : t("result.xpLoss"),
    })}</p>`;
    if (xpResult.leveledUp) {
      html += `<p class="result-win">${t("result.levelUp", { level: formatLevelLine(xpResult.newLevel) })}</p>`;
    } else if (state.level < MAX_LEVEL) {
      html += `<p class="result-detail">${formatXpLine(state.level, state.xp)}</p>`;
    }

    pushBetHistory(state, {
      mode: currentRun.mode,
      score,
      target: currentRun.target,
      stake,
      win,
      coinDelta,
      profit: win ? profit : 0,
      obstaclesPassed: stats.obstaclesPassed,
      timeSec: stats.timeSec,
      maxSpeed: stats.maxSpeed,
    });
  }

  const dailyDone = applyRunToDaily(state, {
    mode: currentRun.mode,
    campaignSuccess,
    courseId: currentRun.courseId,
  });
  if (dailyDone) {
    html += `<p class="result-win"><strong>${escapeHtml(t("result.dailyDoneLead"))}</strong> ${coinAmountHtml(getChallengeReward(dailyDone), { size: 18 })}</p>`;
  }

  if (currentRun.mode === "player_bet") {
    html += `<p class="result-wallet">${coinAmountHtml(state.coins ?? 0, { size: 20 })}</p>`;
  }
  saveStateWithCoffreProgress();
  el.resultTitle.textContent = title;
  el.resultBody.innerHTML = injectCoinIcons(html);
  renderMilestoneShapeCanvases(el.resultBody);
  updateCampaignResultActions({
    isCampaign: currentRun.mode === "campaign",
    success: campaignSuccess,
    nextCourseId:
      currentRun.mode === "campaign" && campaignSuccess ? nextCampaignCourseId : null,
    courseId: currentRun.mode === "campaign" ? currentRun.courseId : null,
    isDaily: !!currentRun.dailyChallengeRun,
  });
  showScreen("result");
  if (boss26FirstClear) {
    openCrazyBetUnlockDialog();
  }
}

function syncTuningInputs() {
  const t = state.tuning;
  const map = [
    ["tuneSpeed", t.speed],
    ["tuneGravity", t.gravity],
    ["tuneJump", t.jump],
    ["tunePps", t.pointsPerSecond],
    ["tuneGapMin", t.gapMin],
    ["tuneGapMax", t.gapMax],
  ];
  for (const [key, val] of map) {
    if (el[key]) el[key].value = val;
  }
}

function bindTuning() {
  document.getElementById("btn-test-coins")?.addEventListener("click", () => {
    state.coins = STARTING_COINS;
    saveState(state);
    buildMenu();
    alert(t("alert.walletRefill", { coins: STARTING_COINS }));
  });

  const map = [
    ["tuneSpeed", "speed", parseFloat],
    ["tuneGravity", "gravity", parseFloat],
    ["tuneJump", "jump", parseFloat],
    ["tunePps", "pointsPerSecond", (v) => parseInt(v, 10)],
    ["tuneGapMin", "gapMin", (v) => parseInt(v, 10)],
    ["tuneGapMax", "gapMax", (v) => parseInt(v, 10)],
  ];
  for (const [id, key, parse] of map) {
    const input = el[id];
    if (!input) continue;
    input.addEventListener("input", () => {
      state.tuning[key] = parse(input.value);
      saveState(state);
    });
  }
}

function wireMenuFallbackButtons() {
  document.querySelectorAll("[data-action=bet]").forEach((btn) => {
    btn.onclick = () => openBetFlow();
  });
  document.querySelectorAll("[data-action=train]").forEach((btn) => {
    btn.onclick = () => startRun({ mode: "training" });
  });
}

function bindControls() {
  const onJumpDown = (e) => {
    if (!isGameScreenActive() || isFormFieldTarget(e.target)) return;
    if (e.code === "Space" || e.code === "ArrowUp") {
      if (e.repeat) return;
      e.preventDefault();
      runner?.onJumpPress();
    }
  };
  const onJumpUp = (e) => {
    if (!isGameScreenActive() || isFormFieldTarget(e.target)) return;
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      runner?.onJumpRelease();
    }
  };
  window.addEventListener("keydown", onJumpDown);
  window.addEventListener("keyup", onJumpUp);

  let jumpTouchId = null;

  const isJumpInputBlockedTarget = (target) =>
    !!target?.closest?.(
      ".hud-sound-btn, .game-dialog, .game-dialog-backdrop, .game-dialog-sheet, #btn-hud-sound"
    );

  const onGamePointerDown = (e) => {
    if (!isGameScreenActive()) return;
    if (isJumpInputBlockedTarget(e.target)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    jumpTouchId = e.pointerId;
    void unlockGameAudio();
    runner?.onJumpPress();
  };
  const onGamePointerUp = (e) => {
    if (jumpTouchId != null && e.pointerId !== jumpTouchId) return;
    jumpTouchId = null;
    runner?.onJumpRelease();
  };
  screens.game?.addEventListener("pointerdown", onGamePointerDown, {
    passive: false,
  });
  window.addEventListener("pointerup", onGamePointerUp);
  window.addEventListener("pointercancel", onGamePointerUp);
  window.addEventListener("resize", scheduleFitGameCanvas);
  window.addEventListener("orientationchange", () => {
    setTimeout(scheduleFitGameCanvas, 120);
  });
  window.visualViewport?.addEventListener("resize", scheduleFitGameCanvas);

  el.btnBetBack?.addEventListener("click", () => {
    buildMenu();
    showScreen("menu");
  });
  el.btnHistoryBack?.addEventListener("click", () => {
    buildMenu();
    showScreen("menu");
  });
  el.btnLeaderboardBack?.addEventListener("click", () => {
    buildMenu();
    showScreen("menu");
  });
  el.btnGoBank?.addEventListener("click", () => openBankScreen());
  el.btnSavingsHistory?.addEventListener("click", () => openSavingsHistory());
  el.btnSavingsHistoryBack?.addEventListener("click", () => {
    renderBankScreen();
    showScreen("bank");
  });
  el.btnBankBack?.addEventListener("click", () => {
    buildMenu();
    showScreen("menu");
  });
  el.btnBetConfirm?.addEventListener("click", () => {
    const stake = normalizeStake(getBetStake(), getBetWallet());
    if (!isBetStakeValid(stake)) return;
    if (selectedBetTier === "crazy" && !isCrazyBetUnlocked(state)) return;
    const ev = evaluateTierBet(selectedBetTier, getReferenceScore(), stake);
    startRun({
      mode: "player_bet",
      target: ev.target,
      stake: ev.stake,
      profit: ev.profit,
      tier: ev.tier,
      tierProfit: ev.tierProfit,
      couragePrime: 0,
      reference: getReferenceScore(),
    });
  });
  el.betTierList?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-bet-tier]");
    if (!btn) return;
    selectedBetTier = btn.dataset.betTier;
    updateBetPreview(false);
  });
  el.betStake?.addEventListener("input", () => updateBetPreview(false));
  el.betStake?.addEventListener("change", () => {
    if (el.betStake) {
      el.betStake.value = String(
        normalizeStake(getBetStake(), getBetWallet())
      );
    }
    updateBetPreview();
  });
  wireStakeStepperButtons();

  el.btnResultNextCourse?.addEventListener("click", () => {
    const nextId = Number(el.btnResultNextCourse?.dataset.nextCourse);
    if (!nextId || !getCourseById(nextId) || !isCourseUnlocked(state, nextId)) return;
    startCampaignRun(nextId);
  });

  el.btnResultReplay?.addEventListener("click", () => {
    const courseId = Number(el.btnResultReplay?.dataset.courseId);
    if (!courseId || !getCourseById(courseId) || !isCourseUnlocked(state, courseId)) return;
    startCampaignRun(courseId);
  });

  el.btnResultContinue?.addEventListener("click", () => {
    buildMenu();
    if (resultReturnScreen === "campaign") {
      renderCampaign();
      showScreen("leaderboard");
      focusCampaignOnCurrentCourse({ smooth: false });
    } else {
      showScreen("menu");
    }
  });
}

function showBootError(message) {
  const box = document.createElement("div");
  box.className = "card";
  box.style.cssText =
    "margin:1rem auto;max-width:520px;border-color:#eb4d4b;background:#3a2220;padding:1.25rem;";
  box.innerHTML = `<p><strong>${escapeHtml(t("boot.error"))}</strong></p><p>${escapeHtml(message)}</p>`;
  document.body.prepend(box);
}

function dismissAppSplash(startedAt) {
  const splash = document.getElementById("app-splash");
  const elapsed = performance.now() - startedAt;
  const delay = Math.max(0, APP_SPLASH_MIN_MS - elapsed);
  window.setTimeout(() => {
    splash?.classList.add("is-dismissed");
    document.body.classList.remove("app-splash-active");
    if (!splash) return;
    window.setTimeout(() => splash.remove(), 480);
  }, delay);
}

function getActiveScreenName() {
  for (const [name, screen] of Object.entries(screens)) {
    if (screen?.classList.contains("active")) return name;
  }
  return null;
}

function refreshUiForLang() {
  applyStaticI18n();
  if (!el.welcomeDialog?.classList.contains("hidden")) {
    updateWelcomeDialogUi();
  }
  syncHudSoundButton();
  updateResetCoinsLine();
  renderStats();
  const active = getActiveScreenName();
  if (active === "menu") buildMenu();
  else if (active === "bet") {
    updateBetPreview();
  }
  else if (active === "history") renderHistory();
  else if (active === "leaderboard") renderCampaign();
  else if (active === "bank") renderBankScreen();
  else if (active === "savingsHistory") renderSavingsHistory();
  else if (active === "profile") {
    const title = document.querySelector("#screen-profile .screen-title");
    if (title) {
      title.textContent = profileEditing
        ? t("profile.titleEdit")
        : t("profile.titleCreate");
    }
    buildProfilePickers();
    updateProfilePreview();
  }
  if (active === "game" && runner) runner.draw();
}

function refreshLangDomRefs() {
  el.langDialog = document.getElementById("lang-dialog");
  el.btnLangToggle = document.getElementById("btn-lang-toggle");
  el.btnLangClose = document.getElementById("btn-lang-close");
  return el.langDialog;
}

function openLangDialog() {
  const dialog = refreshLangDomRefs();
  if (!dialog) return;
  updateLangSwitcher();
  dialog.classList.remove("hidden");
  document.body.classList.add("game-dialog-open");
  dialog.querySelector(".lang-picker-option.is-active")?.focus();
}

function closeLangDialog() {
  const dialog = refreshLangDomRefs();
  dialog?.classList.add("hidden");
  document.body.classList.remove("game-dialog-open");
  el.btnLangToggle?.focus();
}

function initLangDialog() {
  refreshLangDomRefs();
  document.addEventListener(
    "click",
    (e) => {
      const raw = e.target;
      const target =
        raw instanceof Element
          ? raw
          : raw && raw.parentElement instanceof Element
            ? raw.parentElement
            : null;
      if (!target) return;

      if (target.closest("#btn-lang-toggle")) {
        e.preventDefault();
        openLangDialog();
        return;
      }
      if (target.closest("#btn-lang-close")) {
        closeLangDialog();
        return;
      }
      const dialogOption = target.closest("#lang-dialog .lang-picker-option");
      if (dialogOption) {
        setLang(dialogOption.getAttribute("data-lang"));
        closeLangDialog();
        return;
      }
      const profileOption = target.closest("#profile-lang-picker .lang-picker-option");
      if (profileOption) {
        setLang(profileOption.getAttribute("data-lang"));
      }
    },
    true
  );
  const dialog = refreshLangDomRefs();
  dialog?.addEventListener("click", (e) => {
    if (e.target === dialog) closeLangDialog();
  });
  dialog
    ?.querySelector(".game-dialog-sheet")
    ?.addEventListener("click", (e) => e.stopPropagation());
  el.btnLangToggle?.addEventListener("click", (e) => {
    e.preventDefault();
    openLangDialog();
  });
  el.btnLangClose?.addEventListener("click", (e) => {
    e.preventDefault();
    closeLangDialog();
  });
}

function initApp() {
  const splashStartedAt = performance.now();
  try {
    initI18n();
    cacheDom();
    initLangDialog();
    onLangChange(refreshUiForLang);

    if (!el.canvas) {
      showBootError(t("boot.canvas"));
      dismissAppSplash(splashStartedAt);
      return;
    }
    if (!el.menuActions) {
      showBootError(t("boot.menu"));
      dismissAppSplash(splashStartedAt);
      return;
    }

    normalizeProfile(state);
    normalizeAvatarShape(state);
    normalizeGameTheme(state);
    normalizeRunnerTrail(state);
    normalizeSavings(state);
    normalizeCampaignProgress(state);
    ensureDailyChallenge(state);
    syncCoffreMilestoneRewards(state);
    saveStateWithCoffreProgress();
    initPersistenceFlush();
    void syncSavingsNotification(state);
    runner = new Runner(
      el.canvas,
      state.tuning,
      onHudScoreUpdate,
      null,
      getPlayerAppearance(),
      getGameTheme(state)
    );
    runner.onDeath = finishRun;
    runner.onCampaignComplete = finishRun;
    runner.onBankWheelHit = onBankWheelHit;
    runner.setupCampaignDetour = (detourCourse) => {
      runner.theme = resolveCampaignRunTheme(detourCourse, state);
      runner.applyTuning({ ...state.tuning, ...detourCourse.tuningOverrides });
      if (detourCourse.isBoss) {
        runner.initBossFight();
      } else {
        runner.clearBossFight();
      }
    };

    syncTuningInputs();
    bindTuning();
    bindControls();
    initGameAudio();
    initHudSoundButton();
    initProfileFlow();
    initQuickAvatarPanel();
    initPremiumDialogs();
    initResetConfirmDialog();
    initDailyRewardDialog();
    initBankOpenDialog();
    initBankBonusOpenDialog();
    initCrazyBetUnlockDialog();
    initBankDepositDialog();
    initBankClaimDialog();
    initBetCashoutDialog();
    initBankWheelDialog();
    initWelcomeDialog();
    wireMenuFallbackButtons();
    fitGameCanvas();

    if (!hasProfile(state)) {
      openProfileScreen(false);
    } else if (!state.welcomeSeen) {
      buildMenu();
      openWelcomeDialog();
    } else {
      buildMenu();
      showScreen("menu");
    }
    dismissAppSplash(splashStartedAt);
  } catch (err) {
    console.error(err);
    showBootError(err.message || String(err));
    dismissAppSplash(splashStartedAt);
  }
}


if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
