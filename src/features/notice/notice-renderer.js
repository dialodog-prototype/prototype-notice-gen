import { action, el } from "../../shared/utils/dom.js";
import { createToast } from "../../shared/components/toast.js";
import {
  findLatestUnreadNotice,
  isNoticeRead,
  listVisibleNotices,
  resolveNoticeAccess,
} from "../../shared/services/notice-query-service.js";

export function createLatestUnreadNoticeLink(state, from, dates) {
  if (state.storageError) {
    return el("p", { className: "error-state", dataState: "error", role: "status", text: state.storageError });
  }
  const notice = findLatestUnreadNotice(state.notices, state.membership());
  if (!notice) return null;

  const query = new URLSearchParams({ id: notice.id, from });
  dates.forEach((date) => query.append("date", date));
  return el("a", {
    className: "reservation-notice",
    href: `notice-detail.html?${query}`,
    dataAction: "open-notice-detail",
    dataTargetScreen: "notice-detail",
    dataEntity: "notice",
    dataEntityId: notice.id,
    dataState: "unread",
  }, [
    el("span", { className: "reservation-notice__label", text: "최신 공지" }),
    el("span", { className: "reservation-notice__title", dataField: "title", text: notice.title || "제목 없음" }),
    el("span", { className: "reservation-chevron", ariaHidden: "true" }),
  ]);
}

function formatDate(value, timeZone) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "날짜 정보 없음";
  return new Intl.DateTimeFormat("ko-KR", { timeZone, year: "numeric", month: "long", day: "numeric" }).format(date);
}

function truncateText(value, limit = 20) {
  if (!value || value.length <= limit) return value || "";
  return `${value.slice(0, limit)}…`;
}

function appHeader(title, leading) {
  return el("header", { className: "app-header", dataArea: "appHeader" }, [
    leading,
    el("h1", { text: title }),
  ]);
}

export function createUnreadNoticeBadge(count) {
  if (!count) return null;
  return el("span", {
    className: "more-menu__badge",
    text: count >= 10 ? "+9" : String(count),
    dataArea: "unreadNoticeBadge",
    dataState: "visible",
    dataCount: count,
    ariaLabel: `읽지 않은 공지 ${count}개`,
  });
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

export function createNoticePushOverlay(state, render) {
  const notifications = state.visiblePushNotifications || [];
  if (!notifications.length && !state.pushStorageError) return null;
  const overlay = el("section", {
    className: "notice-push-overlay",
    dataArea: "noticePushOverlay",
    dataHostScreen: "reservation-home",
    dataState: state.pushStorageError ? "error" : "unopened",
    ariaLabel: "공지 푸시 알림",
  });
  if (state.pushStorageError) {
    overlay.append(el("p", { className: "notice-push-overlay__error", role: "alert", dataArea: "noticePushError", text: state.pushStorageError }));
  }
  if (!notifications.length) return overlay;
  if (!state.pushDismissTimer && !state.pushStorageError) {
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
        clearTimeout(state.pushDismissTimer);
        state.pushDismissTimer = null;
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
      el("span", { className: "notice-push-card__icon", text: "다이얼독 로고", ariaHidden: "true" }),
      el("span", { className: "notice-push-card__content" }, [
        el("span", { className: "notice-push-card__meta" }, [
          el("strong", { text: "다이얼독" }),
          el("time", { dateTime: notification.sentAt, text: formatPushTime(notification.sentAt), dataArea: "noticePushSentAt" }),
        ]),
        el("strong", { className: "notice-push-card__title", text: notification.title || "제목 없음", dataArea: "noticePushTitle", dataField: "title", dataValueSource: "snapshot" }),
        el("span", { className: "notice-push-card__body", text: notification.body || "내용이 없습니다.", dataArea: "noticePushBody", dataField: "body", dataValueSource: "snapshot" }),
      ]),
    ]);
    return el("li", {}, [open]);
  })));
  return overlay;
}

function showToast(state, render, message) {
  state.toast.show(message, render);
}

function openNoticeDetail(noticeId) {
  const query = new URLSearchParams({ id: noticeId });
  window.location.assign(`notice-detail.html?${query}`);
}

function createNoticeList(state) {
  const membership = state.membership();
  const notices = listVisibleNotices(state.notices, membership, state.searchKeyword);
  if (!notices.length) {
    const searching = Boolean(state.searchKeyword.trim());
    return el("section", { className: "empty-state", dataArea: searching ? "noticeSearchEmptyState" : "noticeEmptyState", dataState: "empty" }, [
      el("strong", { text: searching ? "검색 결과가 없습니다." : "받은 공지사항이 없습니다." }),
    ]);
  }

  return el("ul", { className: "notice-list", dataArea: "noticeRecords" }, notices.map((notice) => {
    const readState = isNoticeRead(notice, membership) ? "read" : "unread";
    const coverPhoto = notice.photos?.[0];
    const hasCoverPhoto = Boolean(coverPhoto?.previewUrl);
    const registrationDate = Number.isFinite(Date.parse(notice.createdAt)) ? notice.createdAt : null;
    const title = el("strong", { text: notice.title || "제목 없음" });
    const businessName = notice.businessName || membership.businessName;
    const business = el("span", {
      text: hasCoverPhoto ? businessName : `(${businessName})`,
      dataArea: "noticeRecordBusiness",
    });
    const card = action(null, "open-notice-detail", () => openNoticeDetail(notice.id), {
      className: `notice-card${hasCoverPhoto ? " notice-card--with-thumbnail" : ""}`,
      dataTargetScreen: "notice-detail",
      dataEntity: "notice",
      dataEntityId: notice.id,
      dataState: readState,
      dataHasCoverPhoto: hasCoverPhoto,
      ariaLabel: `${notice.title || "제목 없음"} 공지 상세보기`,
    }, [
      el(registrationDate ? "time" : "span", {
        className: "notice-card__date",
        dateTime: registrationDate,
        text: registrationDate ? formatDate(registrationDate, "Asia/Seoul") : "날짜 정보 없음",
        dataArea: "noticeRecordDate",
      }),
      el("div", { className: "notice-card__heading", dataArea: "noticeRecordHeading" },
        hasCoverPhoto ? [business, title] : [title, business]),
      notice.content ? el("p", { className: "notice-card__body", text: truncateText(notice.content), dataArea: "noticeRecordPreview" }) : null,
      hasCoverPhoto ? el("img", { className: "notice-card__thumbnail", src: coverPhoto.previewUrl, alt: coverPhoto.name || "공지 대표 사진", dataArea: "noticeCoverPhoto", dataEntity: "noticePhoto", dataEntityId: "0" }) : null,
    ]);
    return el("li", {}, [card]);
  }));
}

export function createNoticeListScreen(state) {
  const back = el("a", {
    className: "button button--quiet",
    href: "more/",
    text: "←",
    ariaLabel: "더보기로",
    dataAction: "back-to-more",
    dataTargetScreen: "app-more",
  });
  const results = el("div", { dataArea: "noticeSearchResults", ariaLive: "polite" });
  const updateResults = () => results.replaceChildren(state.storageError
    ? errorState("공지사항을 불러오지 못했습니다.", "잠시 후 다시 확인해 주세요.", "noticeLoadError")
    : createNoticeList(state));
  const input = el("input", {
    id: "notice-search",
    type: "search",
    placeholder: "제목 또는 본문 검색",
    value: state.searchKeyword,
    dataAction: "search-notices",
    ariaLabel: "공지사항 제목 또는 본문 검색",
  });
  input.addEventListener("input", () => {
    state.searchKeyword = input.value;
    updateResults();
  });
  const search = el("form", { className: "notice-search", role: "search", dataArea: "noticeSearch", ariaLabel: "공지사항 검색" }, [input]);
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    updateResults();
  });
  updateResults();
  return el("section", {
    className: "app-shell",
    dataScreen: "notice-list",
    dataParentScreen: "app-more",
    dataPlatform: "app",
  }, [
    appHeader("업체 공지사항", back),
    el("main", { className: "app-content", dataArea: "noticeListContent" }, [search, results]),
  ]);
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
    document.querySelectorAll('[data-action="open-notice-photo-viewer"]')[state.photoIndex]?.focus();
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
    dataState: "open",
    role: "dialog",
    ariaModal: "true",
    ariaLabelledby: "notice-photo-viewer-title",
    tabIndex: -1,
  }, [
    el("header", { className: "photo-viewer__header" }, [
      close,
      el("div", {}, [
        el("h2", { id: "notice-photo-viewer-title", text: "사진 보기" }),
        el("span", { text: `${state.photoIndex + 1}/${photos.length}`, dataArea: "noticePhotoPosition", dataIndex: state.photoIndex, dataCount: photos.length }),
      ]),
      save,
    ]),
    el("div", { className: "photo-viewer__stage", dataArea: "noticePhotoStage", dataEntity: "noticePhoto", dataEntityId: String(state.photoIndex) }, [
      photo ? el("img", { src: photo.previewUrl, alt: photo.name || `공지 사진 ${state.photoIndex + 1}` }) : el("p", { text: "사진이 없습니다.", dataState: "empty" }),
    ]),
    el("nav", { className: "photo-viewer__navigation", ariaLabel: "사진 이동" }, [previous, next]),
  ]);
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close.click();
    }
    if (event.key === "Tab") {
      const controls = [...overlay.querySelectorAll("button:not(:disabled)")];
      const index = controls.indexOf(document.activeElement);
      const nextIndex = event.shiftKey
        ? (index <= 0 ? controls.length - 1 : index - 1)
        : (index + 1) % controls.length;
      event.preventDefault();
      controls[nextIndex]?.focus();
    }
  });
  return el("div", { className: "overlay-backdrop" }, [overlay]);
}

function createDetailContent(state, render, notice) {
  const photos = notice.photos.filter((photo) => photo.previewUrl);
  const membership = state.membership();
  const body = el("article", { className: "notice-detail", dataArea: "noticeDetail", dataEntity: "notice", dataEntityId: notice.id, dataState: isNoticeRead(notice, membership) ? "read" : "unread" }, [
    el("header", { className: "notice-detail__heading" }, [
      el("h2", { text: notice.title || "제목 없음", dataArea: "noticeTitle", dataField: "title" }),
      el("div", { className: "notice-detail__meta", dataArea: "noticeMeta" }, [
        el("span", { text: notice.businessName || membership.businessName }),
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
  body.append(el("p", { className: "notice-detail__content", text: notice.content || "내용이 없습니다.", dataArea: "noticeContent", dataField: "content" }));
  return body;
}

export function renderNoticeDetail(root, state, render, backTarget) {
  const { screen: backScreen, href, label } = backTarget;
  const back = action("←", `back-to-${backScreen}`, () => window.location.assign(href), {
    className: "button button--quiet",
    dataTargetScreen: backScreen,
    ariaLabel: label,
  });
  const screen = el("section", {
    className: "app-shell",
    dataScreen: "notice-detail",
    dataParentScreen: "notice-list",
    dataPlatform: "app",
  }, [appHeader("공지 상세", back)]);

  const content = el("main", { className: "app-content", dataArea: "noticeDetailContent" });
  const access = resolveNoticeAccess(state.notices, state.selectedId, state.membership());
  if (state.storageError && access.status !== "ok") {
    content.append(errorState("공지사항을 불러오지 못했습니다.", state.storageError, "noticeLoadError"));
  } else if (access.status === "not-found") {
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
    [...screen.children].forEach((child) => { child.inert = true; });
    screen.append(createPhotoViewer(state, render, access.notice));
    root.querySelector('[role="dialog"]')?.focus();
  }
  const toast = createToast(state.toast.message, { platform: "app", area: "noticeFeedback" });
  if (toast) screen.append(toast);
}
