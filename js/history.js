import { getLocale, t } from "./i18n.js";
import { formatCoinDeltaHtml } from "./coins.js";

export const BET_HISTORY_MAX = 10;

export function pushBetHistory(state, entry) {
  const list = Array.isArray(state.betHistory) ? [...state.betHistory] : [];
  list.unshift({
    ...entry,
    at: entry.at ?? Date.now(),
  });
  state.betHistory = list.slice(0, BET_HISTORY_MAX);
}

export function formatHistoryDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString(getLocale(), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatCoinDelta(delta) {
  return formatCoinDeltaHtml(delta);
}

export function modeLabelForHistory(mode) {
  if (mode === "first_bet") return t("history.mode.oldBet");
  if (mode === "shame") return t("history.mode.shame");
  return t("history.mode.bet");
}
