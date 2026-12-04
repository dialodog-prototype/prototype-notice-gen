import { renderNoticeDetail } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { markNoticeRead } from "../shared/services/notice-read-service.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const query = new URLSearchParams(window.location.search);
const noticeId = query.get("id") || "";
const state = createNoticeState("notice-detail", noticeId);
const returnDates = new URLSearchParams();
query.getAll("date").slice(0, 10).forEach((date) => returnDates.append("date", date));
const dateQuery = returnDates.size ? `?${returnDates}` : "";
const destinations = new Map([
  ["reservation-home", { href: `./${dateQuery}`, label: "예약 화면으로" }],
  ["daycare-booking", { href: `daycare-booking.html${dateQuery}`, label: "유치원 예약 개요로" }],
]);
const from = query.get("from");
const backTarget = destinations.has(from)
  ? { screen: from, ...destinations.get(from) }
  : { screen: "notice-list", href: "notice-list.html", label: "업체 공지사항 목록으로" };

const readResult = markNoticeRead(noticeId, state.guardian.memberships);
state.notices = readResult.notices;
state.storageError = readResult.status === "load-error" ? readResult.message : "";

function render() {
  renderNoticeDetail(root, state, render, backTarget);
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY) {
    state.refresh();
    render();
  }
});

render();
