import { sanitizePlayerName } from "./avatar.js";
import { t } from "./i18n.js";

export const LEADERBOARD_TOP = 10;
export const LEADERBOARD_STORE_MAX = 80;

export function normalizeLeaderboardEntry(raw) {
  const profit = Math.max(0, Math.floor(Number(raw?.profit) || 0));
  if (profit <= 0) return null;
  const name = sanitizePlayerName(raw?.playerName) || t("leaderboard.player");
  const shape =
    typeof raw?.avatarShape === "string" ? raw.avatarShape : "circle";
  const color =
    typeof raw?.avatarColor === "string" ? raw.avatarColor : "gold";
  return {
    playerName: name,
    avatarShape: shape,
    avatarColor: color,
    profit,
    score: Math.max(0, Math.floor(Number(raw?.score) || 0)),
    target: Math.max(0, Math.floor(Number(raw?.target) || 0)),
    stake: Math.max(0, Math.floor(Number(raw?.stake) || 0)),
    at: Number(raw?.at) || Date.now(),
  };
}

export function recordLeaderboardEntry(state, entry) {
  const row = normalizeLeaderboardEntry(entry);
  if (!row) return;
  const list = Array.isArray(state.leaderboard) ? [...state.leaderboard] : [];
  list.push(row);
  list.sort((a, b) => b.profit - a.profit || b.at - a.at);
  state.leaderboard = list.slice(0, LEADERBOARD_STORE_MAX);
}

export function getTopLeaderboard(state, limit = LEADERBOARD_TOP) {
  const list = Array.isArray(state.leaderboard) ? state.leaderboard : [];
  return list
    .map(normalizeLeaderboardEntry)
    .filter(Boolean)
    .sort((a, b) => b.profit - a.profit || b.at - a.at)
    .slice(0, limit);
}

export function backfillLeaderboardFromBetHistory(state) {
  if (state.leaderboardBackfilled) return;
  state.leaderboardBackfilled = true;
  const history = Array.isArray(state.betHistory) ? state.betHistory : [];
  const name = sanitizePlayerName(state.playerName) || "Joueur";
  const shape = state.avatarShape || "circle";
  const color = state.avatarColor || "gold";
  for (const h of history) {
    if (!h?.win || !(h.profit > 0)) continue;
    recordLeaderboardEntry(state, {
      playerName: name,
      avatarShape: shape,
      avatarColor: color,
      profit: h.profit,
      score: h.score,
      target: h.target,
      stake: h.stake,
      at: h.at,
    });
  }
}
