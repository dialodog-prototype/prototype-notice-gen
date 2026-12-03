import {
  DEFAULT_ACTIVE_MEMBERSHIP_ID,
  DEFAULT_GUARDIAN,
  getMembership,
} from "../../shared/constants/default-guardian.js";
import { readNoticeCollection } from "../../shared/storage/notice-storage.js";
import { createToastController } from "../../shared/components/toast.js";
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
    toast: createToastController(),
    visiblePushNotifications: [],
    pushStorageError: "",
    pushDismissTimer: null,
  };

  state.membership = () => getMembership(state.guardian, state.activeMembershipId);
  state.refresh = () => {
    const result = readNoticeCollection();
    state.notices = result.notices;
    state.storageError = result.ok ? "" : result.message;
    return result;
  };
  state.refreshPushNotifications = () => {
    if (state.pushDismissTimer) {
      clearTimeout(state.pushDismissTimer);
      state.pushDismissTimer = null;
    }
    const result = listPendingNoticePushNotifications(state.activeMembershipId);
    state.visiblePushNotifications = result.notifications;
    state.pushStorageError = result.ok ? "" : "푸시 알림을 불러오지 못했습니다.";
    return result;
  };
  state.dismissVisiblePushNotifications = () => {
    state.visiblePushNotifications = [];
  };
  state.openPushNotification = (notificationId) => {
    const result = markNoticePushOpened(notificationId);
    if (!result.ok) {
      clearTimeout(state.pushDismissTimer);
      state.pushDismissTimer = null;
      state.pushStorageError = "푸시 알림을 열람 처리하지 못했습니다.";
      return result;
    }
    state.refreshPushNotifications();
    return result;
  };
  state.refresh();
  if (screen === "reservation-home") state.refreshPushNotifications();
  return state;
}
