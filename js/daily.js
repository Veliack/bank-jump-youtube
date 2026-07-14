import { t } from "./i18n.js";

const DAILY_COURSE_MIN = 1;
const DAILY_COURSE_MAX = 48;

function getDailyCourseReward(courseId) {
  if (courseId >= 31) return 80;
  if (courseId >= 21) return 40;
  return 20;
}

function buildDailyCourseChallenge(courseId) {
  const id = Math.max(DAILY_COURSE_MIN, Math.min(DAILY_COURSE_MAX, Math.floor(Number(courseId) || DAILY_COURSE_MIN)));
  return {
    id: `course_${id}`,
    type: "campaign_course",
    target: 1,
    courseId: id,
    reward: getDailyCourseReward(id),
  };
}

export function getChallengeReward(challenge) {
  return Math.max(0, Math.floor(Number(challenge?.reward) || 0));
}

export function getChallengeTitle(challenge) {
  return t("daily.course.title", { n: challenge?.courseId ?? DAILY_COURSE_MIN });
}

export function getChallengeDescription(challenge) {
  return t("daily.course.desc", { n: challenge?.courseId ?? DAILY_COURSE_MIN });
}

export function getDailyRescueHint(state, minStake = 5) {
  ensureDailyChallenge(state);
  const ch = getTodayChallenge(state);
  if (state.daily.claimed) {
    return { canRescue: false, message: t("rescue.reset") };
  }
  if (state.daily.completed) {
    if (ch.reward >= minStake) {
      return { canRescue: true, message: t("rescue.claim", { reward: ch.reward }) };
    }
    return { canRescue: false, message: t("rescue.claimSmall", { reward: ch.reward }) };
  }
  if (ch.reward >= minStake) {
    return {
      canRescue: true,
      message: t("rescue.challenge", {
        title: getChallengeTitle(ch),
        reward: ch.reward,
      }),
    };
  }
  return { canRescue: false, message: t("rescue.needBets") };
}

export function getLocalDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function hashDateKey(dateKey) {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickChallengeForDate(dateKey) {
  const range = DAILY_COURSE_MAX - DAILY_COURSE_MIN + 1;
  const offset = hashDateKey(dateKey) % range;
  return buildDailyCourseChallenge(DAILY_COURSE_MIN + offset);
}

export function ensureDailyChallenge(state) {
  if (!state.daily || typeof state.daily !== "object") {
    state.daily = {};
  }
  const today = getLocalDateKey();
  if (state.daily.dateKey !== today) {
    const ch = pickChallengeForDate(today);
    state.daily = {
      dateKey: today,
      challengeId: ch.id,
      courseId: ch.courseId,
      progress: 0,
      completed: false,
      claimed: false,
    };
    return;
  }
  const ch = pickChallengeForDate(today);
  state.daily.challengeId = ch.id;
  state.daily.courseId = ch.courseId;
  state.daily.progress = state.daily.completed ? 1 : 0;
}

export function getTodayChallenge(state) {
  ensureDailyChallenge(state);
  return buildDailyCourseChallenge(state.daily.courseId);
}

export function getDailyProgressValue(state, challenge) {
  return Math.min(challenge.target ?? 1, state.daily.completed ? 1 : 0);
}

export function applyRunToDaily(state, runInfo) {
  ensureDailyChallenge(state);
  const ch = getTodayChallenge(state);
  if (state.daily.claimed) return null;

  const isDailyCourseWin =
    runInfo?.mode === "campaign" &&
    runInfo?.campaignSuccess === true &&
    Number(runInfo?.courseId) === ch.courseId;

  if (isDailyCourseWin) {
    state.daily.progress = 1;
  }

  const done = (state.daily.progress ?? 0) >= ch.target;
  if (!state.daily.completed && done) {
    state.daily.completed = true;
    state.daily.progress = ch.target;
    return ch;
  }
  return null;
}

export function getPendingDailyReward(state) {
  ensureDailyChallenge(state);
  if (!state.daily.completed || state.daily.claimed) return null;
  return getChallengeReward(getTodayChallenge(state));
}

export function resetTodayDailyChallenge(state, { readyToClaim = false } = {}) {
  ensureDailyChallenge(state);
  const ch = getTodayChallenge(state);
  const today = getLocalDateKey();
  state.daily = {
    dateKey: today,
    challengeId: ch.id,
    courseId: ch.courseId,
    progress: readyToClaim ? ch.target : 0,
    completed: readyToClaim,
    claimed: false,
  };
}

export function claimDailyReward(state) {
  ensureDailyChallenge(state);
  if (!state.daily.completed || state.daily.claimed) return null;
  const reward = getChallengeReward(getTodayChallenge(state));
  state.daily.claimed = true;
  state.coins = Math.max(0, (state.coins ?? 0) + reward);
  return reward;
}
