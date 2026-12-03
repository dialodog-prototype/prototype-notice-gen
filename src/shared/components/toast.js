import { el } from "../utils/dom.js";

export function createToastController(duration = 1800) {
  let message = "";
  let timer = null;
  return {
    get message() { return message; },
    show(nextMessage, render) {
      clearTimeout(timer);
      message = nextMessage;
      timer = setTimeout(() => {
        message = "";
        timer = null;
        render();
      }, duration);
      render();
    },
  };
}

export function createToast(message, { platform, area }) {
  if (!message) return null;
  return el("p", {
    className: "feedback-toast",
    role: "status",
    ariaLive: "polite",
    ariaAtomic: "true",
    dataArea: area,
    dataPlatform: platform,
    dataState: "visible",
    text: message,
  });
}
