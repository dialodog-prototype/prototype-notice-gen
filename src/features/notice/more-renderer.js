import { createAppNavigation } from "../../shared/components/app-navigation.js";
import { countUnreadNotices } from "../../shared/services/notice-query-service.js";
import { el } from "../../shared/utils/dom.js";
import { createUnreadNoticeBadge } from "./notice-renderer.js";

const shortcuts = ["예약 내역", "이용권", "내 반려견", "다이얼독에 문의"];

function unavailable(label, className, children = []) {
  return el("span", {
    className,
    text: label,
    dataState: "unavailable",
    ariaDisabled: "true",
  }, children);
}

function chevron() {
  return el("span", { className: "more-chevron", ariaHidden: "true" });
}

export function createMoreScreen(state) {
  const unreadCount = countUnreadNotices(state.notices, state.guardian.memberships);
  const navigation = createAppNavigation("app-more");
  const openNotices = el("a", {
    className: "more-shortcuts__notice",
    href: "notice-list.html",
    dataAction: "open-notice-list",
    dataTargetScreen: "notice-list",
  }, [
    el("span", { text: "업체 공지사항" }),
    createUnreadNoticeBadge(unreadCount),
    chevron(),
  ]);

  return el("section", { className: "app-shell", dataScreen: "app-more", dataPlatform: "app" }, [
    el("header", { className: "app-header app-header--home more-header", dataArea: "appHeader" }, [
      el("h1", { text: "더보기" }),
      el("div", { className: "more-header__utilities" }, [
        unavailable(null, "more-header__icon", [
          el("span", { className: "more-bell", ariaHidden: "true" }),
          el("span", { className: "visually-hidden", text: "알림" }),
        ]),
        unavailable(null, "more-header__icon", [
          el("span", { text: "⚙", ariaHidden: "true" }),
          el("span", { className: "visually-hidden", text: "설정" }),
        ]),
      ]),
    ]),
    el("main", { className: "more-content", dataArea: "moreContent" }, [
      unavailable(null, "more-profile", [
        el("span", { className: "more-profile__avatar", ariaHidden: "true" }),
        el("span", { className: "more-profile__label" }, [
          el("span", { text: "내 정보" }),
          el("strong", { text: state.guardian.name }),
        ]),
        chevron(),
      ]),
      el("ul", { className: "more-shortcuts", dataArea: "moreShortcuts", ariaLabel: "바로가기" }, [
        ...shortcuts.map((label) => el("li", {}, [
          unavailable(label, "more-shortcuts__item"),
        ])),
        el("li", { className: "more-shortcuts__notice-row", dataArea: "moreNoticeEntry" }, [openNotices]),
      ]),
      el("ul", { className: "more-menu", dataArea: "moreMenu", ariaLabel: "더보기 메뉴" }, [
        ...["자주 묻는 질문", "공지사항 & 새소식"].map((label) =>
          el("li", {}, [unavailable(label, "more-menu__item", [chevron()])])),
      ]),
    ]),
    navigation,
  ]);
}
