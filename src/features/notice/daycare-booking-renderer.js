import { dateFromKey } from "../../shared/utils/calendar-date.js";
import { action, el } from "../../shared/utils/dom.js";
import { createLatestUnreadNoticeLink } from "./notice-renderer.js";

const attendanceDate = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "long" });

export function createDaycareBookingScreen(state, dates) {
  const membership = state.membership();
  const pets = state.guardian.pets.filter((pet) => membership?.petIds.includes(pet.id));
  if (pets.length === 1) pets.push({ name: "초코" });
  const home = "./?date=" + dates[0];
  const returnHome = () => window.location.replace(home);
  const target = { dataTargetScreen: "reservation-home" };
  const noticeArea = el("div", { dataArea: "bookingOverviewLatestNotice" });
  const hasBooking = Boolean(membership && pets.length);

  const close = action("×", "close-booking-overview", returnHome, {
    ...target,
    className: "button button--quiet booking-overview__close",
    ariaLabel: "예약 개요 닫기",
  });
  const confirm = action("확인", "confirm-booking-overview", returnHome, {
    ...target,
    className: "button booking-overview__confirm",
    autofocus: true,
  });
  const summary = hasBooking ? el("dl", { className: "booking-overview__summary", dataArea: "bookingSummary" }, [
    el("div", {}, [
      el("dt", { text: "예약 업체" }),
      el("dd", { text: membership.businessName, dataField: "businessName" }),
    ]),
    el("div", {}, [
      el("dt", { text: "예약 반려견" }),
      el("dd", { text: pets.map((pet) => pet.name).join(", "), dataField: "petNames", dataCount: pets.length }),
    ]),
    el("div", {}, [
      el("dt", { text: "등원일" }),
      el("dd", {}, [el("ul", { className: "booking-overview__dates", dataArea: "bookingAttendanceDates" },
        [...dates].sort().map((key) => el("li", {}, [
          el("time", { text: attendanceDate.format(dateFromKey(key)), dateTime: key }),
        ])))]),
    ]),
  ]) : null;
  const dialog = el("dialog", {
    className: "booking-overview",
    role: "dialog",
    ariaModal: "true",
    ariaLabelledby: "booking-overview-title",
    dataModal: "booking-overview",
    dataPlatform: "app",
    dataHostScreen: "daycare-booking",
    dataState: hasBooking ? "success" : "error",
  }, [
    el("div", { className: "booking-overview__content" }, [
      close,
      hasBooking ? el("span", { className: "booking-overview__check", ariaHidden: "true", text: "✓" }) : null,
      el("h2", { id: "booking-overview-title", text: hasBooking ? "예약이 완료되었어요" : "예약 개요를 표시할 수 없습니다." }),
      summary,
      hasBooking ? noticeArea : null,
    ]),
    confirm,
  ]);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    returnHome();
  });

  const screen = el("section", {
    className: "app-shell",
    dataScreen: "daycare-booking",
    dataParentScreen: "reservation-home",
    dataPlatform: "app",
  }, [
    el("header", { className: "app-header app-header--home", dataArea: "appHeader" }, [
      el("h1", { text: "유치원 예약" }),
    ]),
    dialog,
  ]);

  function renderNotice() {
    if (!hasBooking) return;
    const content = createLatestUnreadNoticeLink(state, "daycare-booking", dates);
    noticeArea.hidden = !content;
    noticeArea.replaceChildren(...(content ? [content] : []));
  }

  renderNotice();
  return { screen, dialog, renderNotice };
}
