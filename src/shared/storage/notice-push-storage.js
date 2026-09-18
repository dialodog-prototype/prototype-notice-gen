export const NOTICE_PUSH_STORAGE_KEY = "prototype-notice-biz:notice-push-notifications";

function normalizePushNotification(record) {
  return {
    id: record.id || crypto.randomUUID(),
    notificationType: "notice",
    deliveryReason: record.deliveryReason === "resend" ? "resend" : "initial",
    senderType: "business",
    senderId: record.senderId || "",
    senderName: record.senderName || "",
    recipientType: "membership",
    recipientId: record.recipientId || "",
    title: record.title || "",
    body: record.body || "",
    metadata: record.metadata && typeof record.metadata === "object" ? { ...record.metadata } : {},
    sentAt: record.sentAt || "",
    displayedAt: record.displayedAt || null,
    openedAt: record.openedAt || null,
  };
}

export function readNoticePushNotifications() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(NOTICE_PUSH_STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return { ok: false, notifications: [] };
    return {
      ok: true,
      notifications: parsed.filter((record) => record && typeof record === "object").map(normalizePushNotification),
    };
  } catch {
    return { ok: false, notifications: [] };
  }
}

export function updateNoticePushNotification(notificationId, changes) {
  const result = readNoticePushNotifications();
  if (!result.ok) return { ok: false, notification: null };
  let updated = null;
  const notifications = result.notifications.map((record) => {
    if (record.id !== notificationId) return record;
    updated = normalizePushNotification({ ...record, ...changes });
    return updated;
  });
  if (!updated) return { ok: false, notification: null };
  try {
    window.localStorage.setItem(NOTICE_PUSH_STORAGE_KEY, JSON.stringify(notifications));
    return { ok: true, notification: updated };
  } catch {
    return { ok: false, notification: null };
  }
}

export function listPendingNoticePushNotifications(recipientId) {
  const result = readNoticePushNotifications();
  return {
    ok: result.ok,
    notifications: result.notifications.filter((record) => (
      record.notificationType === "notice"
      && record.recipientId === recipientId
      && record.openedAt === null
    )).sort((left, right) => {
      const rightTime = Date.parse(right.sentAt) || 0;
      const leftTime = Date.parse(left.sentAt) || 0;
      return rightTime - leftTime;
    }),
  };
}

export function markNoticePushOpened(notificationId, openedAt = new Date().toISOString()) {
  return updateNoticePushNotification(notificationId, { openedAt });
}
