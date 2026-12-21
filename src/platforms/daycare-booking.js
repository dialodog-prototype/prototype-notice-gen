import { createDaycareBookingScreen } from "../features/notice/daycare-booking-renderer.js";
import { DEFAULT_ACTIVE_MEMBERSHIP_ID, DEFAULT_GUARDIAN, getMembership } from "../shared/constants/default-guardian.js";
import { dateFromKey, dateKey } from "../shared/utils/calendar-date.js";

const root = document.querySelector('[data-area="appRoot"]');
const query = new URLSearchParams(window.location.search);
const dates = [...new Set(query.getAll("date").filter(dateFromKey))].slice(0, 10);
if (!dates.length) dates.push(dateKey(new Date()));
if (dates.length === 1) {
  const day = dateFromKey(dates[0]);
  while (dates.length < 10) {
    day.setDate(day.getDate() + 1);
    dates.push(dateKey(day));
  }
}

const membership = getMembership(DEFAULT_GUARDIAN, DEFAULT_ACTIVE_MEMBERSHIP_ID);
const { screen, dialog } = createDaycareBookingScreen(DEFAULT_GUARDIAN, membership, dates);
root.replaceChildren(screen);
dialog.showModal();
