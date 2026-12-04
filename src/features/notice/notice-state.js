import {
  DEFAULT_ACTIVE_MEMBERSHIP_ID,
  DEFAULT_GUARDIAN,
  getMembership,
} from "../../shared/constants/default-guardian.js";
import { readNoticeCollection } from "../../shared/storage/notice-storage.js";
import { createToastController } from "../../shared/components/toast.js";
import { UNKNOWN_NOTICE_ERROR } from "../../shared/constants/notice-messages.js";
import {
  listPendingNoticePushNotifications,
  markNoticePushOpened,
} from "../../shared/storage/notice-push-storage.js";

export function createNoticeState(screen = "app-more", selectedId = "") {
  const state = {
    selectedId,
    guardian: DEFAULT_GUARDIAN,
    activeMembershipId: DEFAULT_ACTIVE_MEMBERSHIP_ID,
    notices: [],
    searchKeyword: "",
    storageError: "",
    modal: "",
    photoIndex: 0,
    photoOpenerIndex: 0,
    toast: createToastController(),
    pendingPushNotifications: [],
    pushStorageError: "",
    pushDismissTimer: null,
  };
  const dismissedPushIds = new Set();

  state.membership = () => getMembership(state.guardian, state.activeMembershipId);
  state.refresh = () => {
    const result = readNoticeCollection();
    state.notices = result.notices;
    state.storageError = result.ok ? "" : result.message;
    return result;
  };
  state.refreshPushNotifications = () => {
    const current = state.pendingPushNotifications[0];
    const result = listPendingNoticePushNotifications(state.guardian.memberships.map(({ id }) => id));
    const pending = result.notifications.filter(({ id }) => !dismissedPushIds.has(id));
    const currentIndex = pending.findIndex(({ id }) => id === current?.id);
    if (currentIndex > 0) pending.unshift(...pending.splice(currentIndex, 1));
    if (currentIndex < 0 && state.pushDismissTimer) {
      clearTimeout(state.pushDismissTimer);
      state.pushDismissTimer = null;
    }
    state.pendingPushNotifications = pending;
    state.pushStorageError = result.ok ? "" : UNKNOWN_NOTICE_ERROR;
    return result;
  };
  state.dismissCurrentPushNotification = () => {
    const current = state.pendingPushNotifications.shift();
    if (current) dismissedPushIds.add(current.id);
  };
  state.openPushNotification = (notificationId) => {
    const result = markNoticePushOpened(notificationId);
    if (!result.ok) {
      clearTimeout(state.pushDismissTimer);
      state.pushDismissTimer = null;
      state.pushStorageError = UNKNOWN_NOTICE_ERROR;
      return result;
    }
    state.refreshPushNotifications();
    return result;
  };
  state.refresh();
  if (screen === "reservation-home") state.refreshPushNotifications();
  return state;
}
