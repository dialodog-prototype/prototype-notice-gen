import { el } from "../utils/dom.js";

const tabs = [
  { label: "예약", screen: "reservation-home", href: "./" },
  { label: "알림장" },
  { label: "더보기", screen: "app-more", href: "more/" },
];

export function createAppNavigation(activeScreen) {
  return el("nav", { className: "app-navigation", dataArea: "appNavigation", ariaLabel: "하단 메뉴" }, [
    el("ul", {}, tabs.map(({ label, screen, href }) => {
      if (!href) {
        return el("li", {}, [el("button", {
          className: "app-navigation__item",
          type: "button",
          text: label,
          disabled: true,
          dataState: "unavailable",
        })]);
      }
      const active = screen === activeScreen;
      return el("li", {}, [el(active ? "span" : "a", {
        className: "app-navigation__item",
        text: label,
        href: active ? null : href,
        dataAction: active ? null : `open-${screen}`,
        dataTargetScreen: active ? null : screen,
        dataState: active ? "active" : "available",
        ariaCurrent: active ? "page" : null,
      })]);
    })),
  ]);
}
