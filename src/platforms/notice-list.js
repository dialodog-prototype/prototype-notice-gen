import { createNoticeListScreen } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("notice-list");

function render() {
  root.replaceChildren(createNoticeListScreen(state));
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY) {
    state.refresh();
    render();
  }
});

render();
