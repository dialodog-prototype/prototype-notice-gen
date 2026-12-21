import { action, el } from "../../shared/utils/dom.js";
import { createToast } from "../../shared/components/toast.js";
import { UNAVAILABLE_NOTICE, UNKNOWN_NOTICE_ERROR } from "../../shared/constants/notice-messages.js";
import {
  findNoticeMembership,
  isNoticeRead,
  listVisibleNotices,
  registrationTime,
  resolveNoticeAccess,
} from "../../shared/services/notice-query-service.js";

const registrationDateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric",
});

function createRegistrationDate(notice, attributes = {}) {
  const timestamp = registrationTime(notice);
  return el(timestamp === null ? "span" : "time", {
    ...attributes,
    dateTime: timestamp === null ? null : notice.createdAt,
    text: timestamp === null ? "날짜 정보 없음" : registrationDateFormat.format(timestamp),
  });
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

function errorState(message, area) {
  return el("p", { className: "error-state", dataArea: area, dataState: "error", role: "status", text: message });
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

export function createNoticePushOverlay(state, render, renderToast) {
  const notification = state.pendingPushNotifications[0];
  if (!notification && !state.pushStorageError) return null;
  const overlay = el("section", {
    className: "notice-push-overlay",
    dataArea: "noticePushOverlay",
    dataHostScreen: "reservation-home",
    dataState: state.pushStorageError ? "error" : "unopened",
    ariaLabel: "공지 푸시 알림",
  });
  function showError(message) {
    overlay.dataset.state = "error";
    const existing = overlay.querySelector('[data-area="noticePushError"]');
    if (existing) existing.textContent = message;
    else overlay.prepend(el("p", { className: "notice-push-overlay__error", role: "alert", dataArea: "noticePushError", text: message }));
  }
  if (state.pushStorageError) showError(state.pushStorageError);
  if (!notification) return overlay;
  if (!state.pushDismissTimer && !state.pushStorageError) {
    state.pushDismissTimer = setTimeout(() => {
      state.pushDismissTimer = null;
      state.dismissCurrentPushNotification();
      render();
    }, 3000);
  }
  const noticeId = notification.metadata?.noticeId || "";
const open = action(null, "open-notice-push", () => {
    const latest = state.refresh();
    if (!latest.ok) {
      showError(latest.message);
      return;
    }
    const { status } = resolveNoticeAccess(latest.notices, noticeId, state.guardian.memberships);
    if (!noticeId || status !== "ok") {
      showToast(state, renderToast, UNAVAILABLE_NOTICE);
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
    ariaLabel: `${notification.title} 푸시 알림 열기`,
  }, [
    el("span", { className: "notice-push-card__icon", text: "다이얼독 로고", ariaHidden: "true" }),
    el("span", { className: "notice-push-card__content" }, [
      el("time", { className: "notice-push-card__time", dateTime: notification.sentAt, text: formatPushTime(notification.sentAt), dataArea: "noticePushSentAt" }),
      el("strong", { className: "notice-push-card__title", text: notification.title, dataArea: "noticePushTitle", dataField: "title", dataValueSource: "snapshot" }),
      el("span", { className: "notice-push-card__body", text: notification.body, dataArea: "noticePushBody", dataField: "body", dataValueSource: "snapshot" }),
    ]),
    ]);
  overlay.append(open);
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
  const memberships = state.guardian.memberships;
  const notices = listVisibleNotices(state.notices, memberships, state.searchKeyword);
  if (!notices.length) {
    const searching = Boolean(state.searchKeyword.trim());
    return el("section", { className: "empty-state", dataArea: searching ? "noticeSearchEmptyState" : "noticeEmptyState", dataState: "empty" }, [
      el("strong", { text: searching ? "검색 결과가 없습니다." : "받은 공지사항이 없습니다." }),
    ]);
  }

  return el("ul", { className: "notice-list", dataArea: "noticeRecords" }, notices.map((notice) => {
    const membership = findNoticeMembership(notice, memberships);
    const readState = isNoticeRead(notice, membership) ? "read" : "unread";
    const coverPhoto = notice.photos?.[0];
    const hasCoverPhoto = Boolean(coverPhoto?.previewUrl);
    const title = el("strong", { text: notice.title });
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
      ariaLabel: `${notice.title} 공지 상세보기`,
    }, [
      createRegistrationDate(notice, {
        className: "notice-card__date",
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
    ? errorState(state.storageError, "noticeLoadError")
    : createNoticeList(state));
  const input = el("input", {
    id: "notice-search",
    type: "search",
    placeholder: "제목 또는 본문 검색",
    value: state.searchKeyword,
    dataAction: "search-notices",
    ariaLabel: "공지사항 제목 또는 본문 검색",
  });
  const clear = action("X", "clear-notice-search", () => {
    input.value = "";
    updateSearch();
    input.focus();
  }, { className: "button button--quiet notice-search__clear", ariaLabel: "검색어 초기화", hidden: !input.value });
  function updateSearch() {
    state.searchKeyword = input.value;
    clear.hidden = !input.value;
    updateResults();
  }
  input.addEventListener("input", updateSearch);
  const search = el("form", { className: "notice-search", role: "search", dataArea: "noticeSearch", ariaLabel: "공지사항 검색" }, [input, clear]);
  search.addEventListener("submit", (event) => {
    event.preventDefault();
    updateResults();
  });
  updateResults();
  const screen = el("section", {
    className: "app-shell",
    dataScreen: "notice-list",
    dataParentScreen: "app-more",
    dataPlatform: "app",
  }, [
    appHeader("업체 공지사항", back),
    el("main", { className: "app-content", dataArea: "noticeListContent" }, [search, results]),
  ]);
  return { screen, updateResults };
}

async function savePhotos(photos) {
  const failed = [];
  for (const photo of photos) {
    try {
      const response = await fetch(photo.previewUrl);
      if (!response.ok) throw new Error("Photo download failed.");
      const url = URL.createObjectURL(await response.blob());
      try {
        const link = el("a", { href: url, download: photo.downloadName });
        try {
          document.body.append(link);
          link.click();
        } finally {
          link.remove();
        }
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      failed.push(photo);
    }
  }
  return failed;
}

function getViewablePhotos(notice) {
  return notice.photos.filter((photo) => photo?.previewUrl);
}

function createPhotoViewer(state, render, notice, renderToast) {
  const photos = getViewablePhotos(notice);
  const photoSave = state.photoSave;
  state.photoIndex = Math.max(0, Math.min(state.photoIndex, photos.length - 1));
  const photo = photos[state.photoIndex];
  const close = action("닫기", "close-notice-photo-viewer", () => {
    state.modal = "";
    state.photoSave = null;
    render();
    document.querySelectorAll('[data-action="open-notice-photo-viewer"]')[state.photoOpenerIndex]?.focus();
  }, { className: "button button--quiet" });
  const save = action("저장", "open-notice-photo-save-options", () => saveOptions.showModal(), {
    className: "button button--quiet",
    disabled: !photo,
    ariaHaspopup: "dialog",
    dataTargetModal: "notice-photo-save-options",
  });
  const saveSelection = async (selection, dialog) => {
    if (photoSave.pending || !selection.length) return;
    photoSave.pending = true;
    dialog.close();
    photoSave.update();
    photoSave.failed = await savePhotos(selection);
    photoSave.pending = false;
    if (state.photoSave !== photoSave || !photoSave.update) return;
    photoSave.update();
    if (!photoSave.failed.length) {
      showToast(state, renderToast, "저장되었습니다.");
    }
  };
  const saveFromOptions = (selection) => saveSelection(selection.map((item, index) => ({
    previewUrl: item.previewUrl,
    downloadName: item.name || `notice-photo-${index + 1}`,
  })), saveOptions);
  const saveOptions = el("dialog", {
    className: "overlay photo-save-options",
    ariaLabel: "사진 저장 옵션",
    dataModal: "notice-photo-save-options",
    dataPlatform: "app",
    dataHostScreen: "notice-detail",
    dataHostModal: "notice-photo-viewer",
  }, [
    action("이 사진만 저장", "save-notice-photo", () => saveFromOptions([photo]), { className: "button button--quiet" }),
    action("모두 저장", "save-all-notice-photos", () => saveFromOptions(photos), { className: "button button--quiet" }),
    action("닫기", "close-notice-photo-save-options", () => saveOptions.close(), { className: "button button--secondary" }),
  ]);
  saveOptions.addEventListener("close", () => {
    if (!photoSave.pending && !saveFailure.open) save.focus();
  });
  function dismissSaveFailure() {
    photoSave.failed = [];
    saveFailure.close();
    save.focus();
  }
  const saveFailure = el("dialog", {
    className: "overlay photo-save-failure",
    role: "alertdialog",
    ariaLabelledby: "notice-photo-save-failure-title",
    ariaDescribedby: "notice-photo-save-failure-message",
    dataModal: "notice-photo-save-failure",
    dataPlatform: "app",
    dataHostScreen: "notice-detail",
    dataHostModal: "notice-photo-viewer",
  }, [
    el("h2", { id: "notice-photo-save-failure-title", text: "저장 실패" }),
    el("p", { id: "notice-photo-save-failure-message", text: "일부 저장에 실패했습니다. (계속 실패할 경우 개별로 시도해 주세요.)" }),
    el("div", { className: "photo-save-failure__actions" }, [
      action("닫기", "close-notice-photo-save-failure", dismissSaveFailure, { className: "button button--secondary" }),
      action("재시도", "retry-notice-photo-save", () => saveSelection(photoSave.failed, saveFailure), { className: "button", autofocus: true }),
    ]),
  ]);
  saveFailure.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismissSaveFailure();
  });
  photoSave.update = () => {
    save.disabled = !photo || photoSave.pending;
    if (!photoSave.pending && photoSave.failed.length) {
      if (!saveFailure.open) saveFailure.showModal();
    } else if (!save.disabled && document.activeElement === document.body) {
      save.focus();
    }
  };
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
    saveOptions,
    saveFailure,
  ]);
  overlay.addEventListener("keydown", (event) => {
    if (saveOptions.open || saveFailure.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close.click();
    }
    if (event.key === "Tab") {
      const controls = [...overlay.querySelectorAll("button:not(:disabled)")].filter((control) => !saveOptions.contains(control));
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

function createDetailContent(state, render, notice, membership) {
  const photos = getViewablePhotos(notice);
  const body = el("article", { className: "notice-detail", dataArea: "noticeDetail", dataEntity: "notice", dataEntityId: notice.id, dataState: isNoticeRead(notice, membership) ? "read" : "unread" }, [
    el("header", { className: "notice-detail__heading" }, [
      el("h2", { text: notice.title, dataArea: "noticeTitle", dataField: "title" }),
      el("div", { className: "notice-detail__meta", dataArea: "noticeMeta" }, [
        el("span", { text: notice.businessName || membership.businessName }),
        createRegistrationDate(notice, { dataArea: "noticeDetailRegistrationDate" }),
      ]),
    ]),
  ]);

  if (photos.length) {
    body.append(el("section", { dataArea: "noticePhotos" }, [
      el("ul", { className: "notice-photos", dataCount: Math.min(photos.length, 4) }, photos.map((photo, index) => {
        const open = action(null, "open-notice-photo-viewer", () => {
          state.photoIndex = index;
          state.photoOpenerIndex = index;
          state.modal = "notice-photo-viewer";
          state.photoSave = { pending: false, failed: [], update: null };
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
  body.append(el("p", { className: "notice-detail__content", text: notice.content ?? "", dataArea: "noticeContent", dataField: "content" }));
  return body;
}

export function renderNoticeDetail(root, state, render) {
  if (state.photoSave) state.photoSave.update = null;
  const back = action("←", "back-to-notice-list", () => window.location.assign("notice-list.html"), {
    className: "button button--quiet",
    dataTargetScreen: "notice-list",
    ariaLabel: "업체 공지사항 목록으로",
  });
  const screen = el("section", {
    className: "app-shell",
    dataScreen: "notice-detail",
    dataParentScreen: "notice-list",
    dataPlatform: "app",
  }, [appHeader("공지 상세", back)]);

  const content = el("main", { className: "app-content", dataArea: "noticeDetailContent" });
  const access = resolveNoticeAccess(state.notices, state.selectedId, state.guardian.memberships);
  if (state.storageError) {
    content.append(errorState(state.storageError, "noticeLoadError"));
  } else if (access.status === "not-found") {
    content.append(errorState(UNAVAILABLE_NOTICE, "noticeNotFound"));
  } else if (access.status === "forbidden") {
    content.append(errorState(UNAVAILABLE_NOTICE, "noticeForbidden"));
  } else {
    content.append(createDetailContent(state, render, access.notice, access.membership));
  }
  screen.append(content);
  root.replaceChildren(screen);
  function renderToast() {
    const host = root.querySelector('[data-area="noticeFeedbackHost"]');
    const toast = createToast(state.toast.message, { platform: "app", area: "noticeFeedback" });
    host?.replaceChildren(...(toast ? [toast] : []));
  }
  if (access.status === "ok" && state.modal === "notice-photo-viewer") {
    [...screen.children].forEach((child) => { child.inert = true; });
    screen.append(createPhotoViewer(state, render, access.notice, renderToast));
    root.querySelector('[role="dialog"]')?.focus();
  }
  screen.append(el("div", { dataArea: "noticeFeedbackHost" }));
  renderToast();
  state.photoSave?.update?.();
}
