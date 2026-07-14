/** Notifications locales épargne — Capacitor Android uniquement. */

import { t } from "./i18n.js";
import {
  getSavingsByAccount,
  getActiveDeposit,
  isDepositMature,
  isBonusSavingsUnlocked,
  SAVINGS_ACCOUNT_PRIMARY,
  SAVINGS_ACCOUNT_BONUS,
} from "./savings.js";

const SAVINGS_NOTIFICATION_IDS = {
  [SAVINGS_ACCOUNT_PRIMARY]: 1001,
  [SAVINGS_ACCOUNT_BONUS]: 1002,
};
const SAVINGS_NOTIFICATION_CHANNEL_ID = "bank-jump-savings";

function getPendingDepositNotifications(state, now = Date.now()) {
  const items = [];
  for (const accountId of [SAVINGS_ACCOUNT_PRIMARY, SAVINGS_ACCOUNT_BONUS]) {
    if (accountId === SAVINGS_ACCOUNT_BONUS && !isBonusSavingsUnlocked(state)) {
      continue;
    }
    const active = getActiveDeposit(getSavingsByAccount(state, accountId));
    if (active && !isDepositMature(active, now)) {
      items.push({ accountId, maturesAt: active.maturesAt });
    }
  }
  return items;
}

function getCapacitor() {
  return typeof window !== "undefined" ? window.Capacitor : null;
}

function getNotificationsPlugin() {
  const cap = getCapacitor();
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.LocalNotifications ?? null;
}

export function isSavingsNotifySupported() {
  return !!getNotificationsPlugin();
}

let channelEnsured = false;

async function ensureNotificationChannel() {
  if (channelEnsured) return;
  const plugin = getNotificationsPlugin();
  if (!plugin) return;
  try {
    await plugin.createChannel({
      id: SAVINGS_NOTIFICATION_CHANNEL_ID,
      name: t("bank.notifyChannel"),
      description: t("bank.notifyChannel"),
      importance: 4,
      visibility: 1,
    });
    channelEnsured = true;
  } catch {
    // ignore
  }
}

function savingsNotifyMessages() {
  return {
    title: "Bank Jump",
    body: t("bank.notifyMessage"),
  };
}

export async function hasSavingsNotifyPermission() {
  const plugin = getNotificationsPlugin();
  if (!plugin) return false;
  try {
    const result = await plugin.checkPermissions();
    return result?.display === "granted";
  } catch {
    return false;
  }
}

export async function requestSavingsNotifyPermission() {
  const plugin = getNotificationsPlugin();
  if (!plugin) return false;
  try {
    const result = await plugin.requestPermissions();
    return result?.display === "granted";
  } catch {
    return false;
  }
}

export async function cancelSavingsNotification() {
  const plugin = getNotificationsPlugin();
  if (!plugin) return;
  try {
    await plugin.cancel({
      notifications: [
        { id: SAVINGS_NOTIFICATION_IDS[SAVINGS_ACCOUNT_PRIMARY] },
        { id: SAVINGS_NOTIFICATION_IDS[SAVINGS_ACCOUNT_BONUS] },
      ],
    });
  } catch {
    // ignore
  }
}

async function scheduleSavingsNotificationForAccount(maturesAt, notificationId) {
  const plugin = getNotificationsPlugin();
  if (!plugin || !Number.isFinite(maturesAt) || !Number.isFinite(notificationId)) {
    return false;
  }
  const at = new Date(maturesAt);
  if (at.getTime() <= Date.now()) return false;
  const messages = savingsNotifyMessages();
  try {
    await ensureNotificationChannel();
    await plugin.schedule({
      notifications: [
        {
          id: notificationId,
          title: messages.title,
          body: messages.body,
          channelId: SAVINGS_NOTIFICATION_CHANNEL_ID,
          schedule: { at },
          smallIcon: "ic_stat_notification",
        },
      ],
    });
    return true;
  } catch (err) {
    console.warn("savings notification schedule failed", err);
    return false;
  }
}

export async function syncSavingsNotification(state) {
  if (!state?.savingsNotifyEnabled || !isSavingsNotifySupported()) {
    await cancelSavingsNotification();
    return;
  }
  if (!(await hasSavingsNotifyPermission())) return;
  const pending = getPendingDepositNotifications(state);
  await cancelSavingsNotification();
  if (!pending.length) return;
  for (const item of pending) {
    const notificationId = SAVINGS_NOTIFICATION_IDS[item.accountId];
    await scheduleSavingsNotificationForAccount(item.maturesAt, notificationId);
  }
}
