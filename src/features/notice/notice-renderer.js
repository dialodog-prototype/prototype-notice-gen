import { action, el } from "../../shared/utils/dom.js";
import {
  isNoticeRead,
  listVisibleNotices,
  resolveNoticeAccess,
} from "../../shared/services/notice-query-service.js";

function formatDate(value) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "날짜 정보 없음";
  return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function truncateText(value, limit = 20) {
  if (!value || value.length <= limit) return value || "";
  return `${value.slice(0, limit)}…`;
}

function appHeader(title, leading = null, isHome = false, onTitleClick = null, isMenuOpen = false, unreadCount = 0) {
  const titleNode = onTitleClick
    ? el("h1", {}, [action(null, "toggle-news-type-menu", onTitleClick, {
      className: "app-header__title-button",
      ariaExpanded: isMenuOpen,
      ariaControls: "news-type-menu",
      ariaLabel: unreadCount ? `${title}, 읽지 않은 공지 ${unreadCount}개` : title,
    }, [el("span", { text: title }), createUnreadBadge(unreadCount, "app-header__badge", "unreadNoticeHeaderBadge"), el("span", { ariaHidden: "true", text: "▼" })])])
    : el("h1", { text: title });
  if (isHome) {
    return el("header", { className: "app-header app-header--home", dataArea: "appHeader" }, [
      titleNode,
      el("span", { className: "app-header__spacer", ariaHidden: "true" }),
    ]);
  }
  return el("header", { className: "app-header", dataArea: "appHeader" }, [
    leading || el("span", { className: "app-header__spacer", ariaHidden: "true" }),
    titleNode,
    el("span", { className: "app-header__spacer", ariaHidden: "true" }),
  ]);
}

function getUnreadNoticeCount(state) {
  const membership = state.membership();
  return listVisibleNotices(state.notices, membership)
    .filter((notice) => !isNoticeRead(notice, membership.id)).length;
}

function createUnreadBadge(count, className, area) {
  if (!count) return null;
  return el("span", {
    className,
    text: count >= 10 ? "+9" : String(count),
    dataArea: area,
    dataState: "visible",
    dataCount: count,
  });
}

function createNewsTypeMenu(state, render) {
  if (!state.newsTypeMenuOpen) return null;
  const unreadCount = getUnreadNoticeCount(state);
  return el("section", {
    id: "news-type-menu",
    className: "news-type-menu",
    dataArea: "newsTypeMenu",
    dataState: "open",
    ariaLabel: "소식 종류",
  }, [
    el("span", { className: "news-type-menu__option", text: "알림장", dataState: "unavailable", ariaDisabled: "true" }),
    action(null, "select-news-home", () => {
      state.newsTypeMenuOpen = false;
      render();
    }, {
      className: "news-type-menu__option",
      dataState: "active",
      ariaCurrent: "page",
      ariaLabel: unreadCount ? `소식, 읽지 않은 공지 ${unreadCount}개` : "소식",
    }, [el("span", { text: "소식" }), createUnreadBadge(unreadCount, "news-type-menu__badge", "unreadNoticeMenuBadge")]),
  ]);
}

function createNavigation(state) {
  const unreadCount = getUnreadNoticeCount(state);
  const unreadBadge = createUnreadBadge(unreadCount, "app-navigation__badge", "unreadNoticeBadge");
  const items = [
    { label: "예약", state: "unavailable" },
    { label: "소식", state: "active" },
    { label: "더보기", state: "unavailable" },
  ];
  return el("nav", { className: "app-navigation", dataArea: "appNavigation", ariaLabel: "하단 메뉴" }, [
    el("ul", {}, items.map((item) => {
      const isNews = item.label === "소식";
      return el("li", {}, [el("span", {
        className: `app-navigation__item${isNews ? " app-navigation__item--news" : ""}`,
        text: isNews ? null : item.label,
        dataState: item.state,
        ariaCurrent: item.state === "active" ? "page" : null,
        ariaDisabled: item.state === "unavailable" ? "true" : null,
        ariaLabel: isNews && unreadCount ? `소식, 읽지 않은 공지 ${unreadCount}개` : null,
      }, isNews ? [el("span", { text: item.label }), unreadBadge] : [])]);
    })),
  ]);
}

function emptyState(title, description, area) {
  return el("section", { className: "empty-state", dataArea: area, dataState: "empty" }, [
    el("strong", { text: title }),
    el("span", { text: description }),
  ]);
}

function errorState(title, description, area) {
  return el("section", { className: "error-state", dataArea: area, dataState: "error" }, [
    el("strong", { text: title }),
    el("span", { text: description }),
  ]);
}

function formatPushTime(value) {
  const sentAt = new Date(value);
  if (!Number.isFinite(sentAt.getTime())) return "방금 전";
  const minutes = Math.max(0, Math.floor((Date.now() - sentAt.getTime()) / 60000));
  if (minutes < 1) return "지금";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric" }).format(sentAt);
}

function createNoticePushOverlay(state, render) {
  const notifications = state.visiblePushNotifications || [];
  if (!notifications.length && !state.pushStorageError) return null;
  const overlay = el("section", {
    className: "notice-push-overlay",
    dataArea: "noticePushOverlay",
    dataState: state.pushStorageError ? "error" : "unopened",
    ariaLabel: "공지 푸시 알림",
  });
  if (state.pushStorageError) {
    overlay.append(el("p", { className: "notice-push-overlay__error", role: "alert", dataArea: "noticePushError", text: state.pushStorageError }));
  }
  if (!notifications.length) return overlay;
  if (!state.pushDismissTimer) {
    state.pushDismissTimer = setTimeout(() => {
      state.pushDismissTimer = null;
      state.dismissVisiblePushNotifications();
      render();
    }, 5000);
  }
  overlay.append(el("ul", { className: "notice-push-overlay__list" }, notifications.map((notification) => {
    const noticeId = notification.metadata?.noticeId || "";
    const open = action(null, "open-notice-push", () => {
      if (!noticeId) {
        state.pushStorageError = "연결된 공지사항을 찾을 수 없습니다.";
        render();
        return;
      }
      const result = state.openPushNotification(notification.id);
      if (!result.ok) {
        render();
        return;
      }
      openNoticeDetail(noticeId);
    }, {
      className: "notice-push-card",
      dataTargetScreen: "notice-detail",
      dataEntity: "noticePushNotification",
      dataEntityId: notification.id,
      dataState: "unopened",
      ariaLabel: `${notification.title || "제목 없음"} 푸시 알림 열기`,
    }, [
      el("span", { className: "notice-push-card__icon", text: "공지", ariaHidden: "true" }),
      el("span", { className: "notice-push-card__content" }, [
        el("span", { className: "notice-push-card__meta" }, [
          el("strong", { text: "다이얼독" }),
          el("time", { dateTime: notification.sentAt, text: formatPushTime(notification.sentAt), dataArea: "noticePushSentAt" }),
        ]),
        el("strong", { className: "notice-push-card__title", text: notification.title || "제목 없음", dataArea: "noticePushTitle" }),
        el("span", { className: "notice-push-card__body", text: notification.body || "내용이 없습니다.", dataArea: "noticePushBody" }),
      ]),
    ]);
    return el("li", {}, [open]);
  })));
  return overlay;
}

function showToast(state, render, message) {
  state.toastMessage = message;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toastMessage = "";
    render();
  }, 1800);
  render();
}

function openNoticeDetail(noticeId) {
  const query = new URLSearchParams({ id: noticeId });
  window.location.assign(`notice-detail.html?${query}`);
}

function createNoticeList(state) {
  const membership = state.membership();
  const notices = listVisibleNotices(state.notices, membership);
  if (!notices.length) {
    return emptyState("받은 공지사항이 없습니다.", "업체에서 공지를 보내면 이곳에 표시됩니다.", "noticeEmptyState");
  }

  return el("ul", { className: "notice-list", dataArea: "noticeRecords" }, notices.map((notice) => {
    const readState = isNoticeRead(notice, membership.id) ? "read" : "unread";
    const coverPhoto = notice.photos?.[0];
    const hasCoverPhoto = Boolean(coverPhoto?.previewUrl);
    const card = action(null, "open-notice-detail", () => openNoticeDetail(notice.id), {
      className: `notice-card${hasCoverPhoto ? " notice-card--with-thumbnail" : ""}`,
      dataTargetScreen: "notice-detail",
      dataEntity: "notice",
      dataEntityId: notice.id,
      dataState: readState,
      dataHasCoverPhoto: hasCoverPhoto,
      ariaLabel: `${notice.title || "제목 없음"} 공지 상세보기`,
    }, [
      el("time", { className: "notice-card__date", dateTime: notice.createdAt || notice.sentAt, text: formatDate(notice.createdAt || notice.sentAt), dataArea: "noticeRecordDate" }),
      el("div", { className: "notice-card__heading", dataArea: "noticeRecordHeading" }, [
        el("strong", { text: notice.title || "제목 없음" }),
        el("span", { text: `(${notice.businessName || membership.businessName})`, dataArea: "noticeRecordBusiness" }),
      ]),
      notice.content ? el("p", { className: "notice-card__body", text: truncateText(notice.content), dataArea: "noticeRecordPreview" }) : null,
      hasCoverPhoto ? el("img", { className: "notice-card__thumbnail", src: coverPhoto.previewUrl, alt: coverPhoto.name || "공지 대표 사진", dataArea: "noticeCoverPhoto", dataEntity: "noticePhoto", dataEntityId: "0" }) : null,
    ]);
    return el("li", {}, [card]);
  }));
}

export function createNewsHomeScreen(state, render) {
  const content = el("main", { className: "app-content", dataArea: "newsContent" });
  if (state.storageError) {
    content.append(errorState("공지사항을 불러오지 못했습니다.", "잠시 후 다시 확인해 주세요.", "noticeLoadError"));
  } else {
    content.append(createNoticeList(state));
  }

  const toggleMenu = () => {
    state.newsTypeMenuOpen = !state.newsTypeMenuOpen;
    render();
  };
  const unreadCount = getUnreadNoticeCount(state);
  const screen = el("section", { className: "app-shell", dataScreen: "news-home", dataPlatform: "app" }, [
    appHeader("소식", null, true, toggleMenu, state.newsTypeMenuOpen, unreadCount),
    createNewsTypeMenu(state, render),
    content,
    createNavigation(state),
  ]);
  const pushOverlay = createNoticePushOverlay(state, render);
  if (pushOverlay) screen.append(pushOverlay);
  return screen;
}

function savePhoto(photo, state, render) {
  if (!photo?.previewUrl) {
    showToast(state, render, "저장할 수 있는 사진이 없습니다.");
    return;
  }
  try {
    const link = el("a", { href: photo.previewUrl, download: photo.name || "notice-photo" });
    document.body.append(link);
    link.click();
    link.remove();
    showToast(state, render, "사진 저장을 시작했습니다.");
  } catch {
    showToast(state, render, "사진을 저장하지 못했습니다.");
  }
}

function createPhotoViewer(state, render, notice) {
  const photos = notice.photos.filter((photo) => photo.previewUrl);
  state.photoIndex = Math.max(0, Math.min(state.photoIndex, photos.length - 1));
  const photo = photos[state.photoIndex];
  const close = action("닫기", "close-notice-photo-viewer", () => {
    state.modal = "";
    render();
  }, { className: "button button--quiet" });
  const save = action("저장", "save-notice-photo", () => savePhoto(photo, state, render), {
    className: "button button--quiet",
    disabled: !photo,
  });
  const previous = action("이전", "previous-notice-photo", () => {
    state.photoIndex -= 1;
    render();
  }, { className: "button button--secondary", disabled: state.photoIndex === 0 });
  const next = action("다음", "next-notice-photo", () => {
    state.photoIndex += 1;
    render();
  }, { className: "button button--secondary", disabled: state.photoIndex >= photos.length - 1 });
  const overlay = el("section", {
    className: "overlay photo-viewer",
    dataModal: "notice-photo-viewer",
    dataHostScreen: "notice-detail",
    dataPlatform: "app",
    role: "dialog",
    ariaModal: "true",
    ariaLabel: "사진 보기",
    tabIndex: -1,
  }, [
    el("header", { className: "photo-viewer__header" }, [close, el("strong", { text: `${state.photoIndex + 1}/${photos.length}` }), save]),
    el("div", { className: "photo-viewer__stage", dataArea: "noticePhotoStage", dataEntity: "noticePhoto", dataEntityId: String(state.photoIndex) }, [
      photo ? el("img", { src: photo.previewUrl, alt: photo.name || `공지 사진 ${state.photoIndex + 1}` }) : el("p", { text: "사진이 없습니다.", dataState: "empty" }),
    ]),
    el("nav", { className: "photo-viewer__navigation", ariaLabel: "사진 이동" }, [previous, next]),
  ]);
  return el("div", { className: "overlay-backdrop" }, [overlay]);
}

function createDetailContent(state, render, notice) {
  const photos = notice.photos.filter((photo) => photo.previewUrl);
  const body = el("article", { className: "notice-detail", dataArea: "noticeDetail", dataEntity: "notice", dataEntityId: notice.id, dataState: "read" }, [
    el("header", { className: "notice-detail__heading" }, [
      el("h2", { text: notice.title || "제목 없음", dataArea: "noticeTitle" }),
      el("div", { className: "notice-detail__meta", dataArea: "noticeMeta" }, [
        el("span", { text: notice.businessName || state.membership().businessName }),
        el("time", { dateTime: notice.sentAt || notice.createdAt, text: formatDate(notice.sentAt || notice.createdAt) }),
      ]),
    ]),
  ]);

  if (photos.length) {
    body.append(el("section", { dataArea: "noticePhotos" }, [
      el("ul", { className: "notice-photos", dataCount: Math.min(photos.length, 4) }, photos.map((photo, index) => {
        const open = action(null, "open-notice-photo-viewer", () => {
          state.photoIndex = index;
          state.modal = "notice-photo-viewer";
          render();
        }, {
          className: "notice-photo-button",
          dataTargetModal: "notice-photo-viewer",
          ariaLabel: `${photo.name || `공지 사진 ${index + 1}`} 크게 보기`,
        }, [el("img", { src: photo.previewUrl, alt: photo.name || `공지 사진 ${index + 1}` })]);
        return el("li", { dataEntity: "noticePhoto", dataEntityId: String(index) }, [open]);
      })),
    ]));
  }
  body.append(el("p", { className: "notice-detail__content", text: notice.content || "내용이 없습니다.", dataArea: "noticeContent" }));
  return body;
}

export function renderNoticeDetail(root, state, render) {
  const back = action("←", "back-to-news-home", () => window.location.assign("index.html"), {
    className: "button button--quiet",
    dataTargetScreen: "news-home",
    ariaLabel: "소식 홈으로",
  });
  const screen = el("section", {
    className: "app-shell",
    dataScreen: "notice-detail",
    dataParentScreen: "news-home",
    dataPlatform: "app",
  }, [appHeader("공지 상세", back)]);

  const content = el("main", { className: "app-content", dataArea: "noticeDetailContent" });
  const access = resolveNoticeAccess(state.notices, state.selectedId, state.membership());
  if (access.status === "not-found") {
    content.append(errorState("공지사항을 찾을 수 없습니다.", "삭제되었거나 존재하지 않는 공지입니다.", "noticeNotFound"));
  } else if (access.status === "forbidden") {
    content.append(errorState("이 공지사항을 볼 수 없습니다.", "현재 업체 소속으로 받은 공지가 아닙니다.", "noticeForbidden"));
  } else {
    content.append(createDetailContent(state, render, access.notice));
    if (state.storageError) content.append(el("p", { className: "error-state", dataArea: "noticeReadError", dataState: "error", text: state.storageError }));
  }
  screen.append(content);
  root.replaceChildren(screen);
  if (access.status === "ok" && state.modal === "notice-photo-viewer") {
    root.append(createPhotoViewer(state, render, access.notice));
    root.querySelector('[role="dialog"]')?.focus();
  }
  if (state.toastMessage) root.append(el("p", { className: "feedback-toast", role: "status", dataArea: "noticeFeedback", text: state.toastMessage }));
}
