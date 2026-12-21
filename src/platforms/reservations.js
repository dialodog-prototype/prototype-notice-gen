import { createReservationScreen } from "../features/notice/reservation-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_PUSH_STORAGE_KEY } from "../shared/storage/notice-push-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("reservation-home");
const date = new URLSearchParams(window.location.search).get("date");
const { screen, renderPush } = createReservationScreen(state, date);
root.replaceChildren(screen);

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_PUSH_STORAGE_KEY || event.key === null) {
    state.refreshPushNotifications();
    renderPush();
  }
});
