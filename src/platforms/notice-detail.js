import { renderNoticeDetail } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { markNoticeRead } from "../shared/services/notice-read-service.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const query = new URLSearchParams(window.location.search);
const noticeId = query.get("id") || "";
const state = createNoticeState("notice-detail", noticeId);
const readResult = markNoticeRead(noticeId, state.guardian.memberships);
state.notices = readResult.notices;
state.storageError = readResult.status === "load-error" ? readResult.message : "";

function render() {
  renderNoticeDetail(root, state, render);
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY) {
    state.refresh();
    render();
  }
});

render();
