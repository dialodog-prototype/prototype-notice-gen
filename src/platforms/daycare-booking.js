import { createDaycareBookingScreen } from "../features/notice/daycare-booking-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";
import { dateFromKey, dateKey } from "../shared/utils/calendar-date.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("daycare-booking");
const query = new URLSearchParams(window.location.search);
const dates = [...new Set(query.getAll("date").filter(dateFromKey))].slice(0, 10);
if (!dates.length) dates.push(dateKey(new Date()));

const { screen, dialog, renderNotice } = createDaycareBookingScreen(state, dates);
root.replaceChildren(screen);
dialog.showModal();

function refreshNotice() {
  state.refresh();
  renderNotice();
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY || event.key === null) refreshNotice();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshNotice();
});
