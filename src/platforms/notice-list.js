import { createNoticeListScreen } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("notice-list");
const { screen, updateResults } = createNoticeListScreen(state);
root.replaceChildren(screen);

function refreshResults() {
  state.refresh();
  updateResults();
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY || event.key === null) refreshResults();
});

window.addEventListener("pageshow", (event) => {
  if (event.persisted) refreshResults();
});
