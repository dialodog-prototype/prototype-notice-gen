import { renderNoticeDetail } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { markNoticeRead } from "../shared/services/notice-read-service.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const noticeId = new URLSearchParams(window.location.search).get("id") || "";
const state = createNoticeState("notice-detail", noticeId);

const readResult = markNoticeRead(noticeId, state.membership());
state.notices = readResult.notices;
state.accessStatus = readResult.status;
state.storageError = readResult.status === "storage-error" ? readResult.message : "";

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
