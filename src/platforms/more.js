import { createMoreScreen } from "../features/notice/more-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("app-more");

function render() {
  root.replaceChildren(createMoreScreen(state));
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY || event.key === null) {
    state.refresh();
    render();
  }
});

render();

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    state.refresh();
    render();
  }
});
