import { createReservationScreen } from "../features/notice/reservation-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";
import { NOTICE_PUSH_STORAGE_KEY } from "../shared/storage/notice-push-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("reservation-home");
const date = new URLSearchParams(window.location.search).get("date");
const { screen, renderNotice, renderPush } = createReservationScreen(state, date);
root.replaceChildren(screen);

function refreshNotice() {
  state.refresh();
  renderNotice();
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY || event.key === null) refreshNotice();
  if (event.key === NOTICE_PUSH_STORAGE_KEY || event.key === null) {
    state.refreshPushNotifications();
    renderPush();
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshNotice();
});
