import { createNewsHomeScreen } from "../features/notice/notice-renderer.js";
import { createNoticeState } from "../features/notice/notice-state.js";
import { NOTICE_STORAGE_KEY } from "../shared/storage/notice-storage.js";
import { NOTICE_PUSH_STORAGE_KEY } from "../shared/storage/notice-push-storage.js";

const root = document.querySelector('[data-area="appRoot"]');
const state = createNoticeState("news-home");

function render() {
  root.replaceChildren(createNewsHomeScreen(state, render));
}

window.addEventListener("storage", (event) => {
  if (event.key === NOTICE_STORAGE_KEY) {
    state.refresh();
    render();
  }
  if (event.key === NOTICE_PUSH_STORAGE_KEY) {
    state.refreshPushNotifications();
    render();
  }
});

render();
