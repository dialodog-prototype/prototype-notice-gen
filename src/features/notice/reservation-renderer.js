import { createAppNavigation } from "../../shared/components/app-navigation.js";
import { createToast } from "../../shared/components/toast.js";
import { action, el } from "../../shared/utils/dom.js";
import { dateFromKey, dateKey } from "../../shared/utils/calendar-date.js";
import { createLatestUnreadNoticeLink, createNoticePushOverlay } from "./notice-renderer.js";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

export function createReservationScreen(state, initialDate) {
  const today = new Date();
  let selected = dateFromKey(initialDate) ?? today;

  const noticeArea = el("div", { dataArea: "reservationLatestNotice" });
  const calendar = el("section", { dataArea: "reservationCalendar", ariaLabel: "예약 달력" });
  const dateHeading = el("h2", { className: "reservation-date", ariaLive: "polite" });
  const pushHost = el("div");
  const toastHost = el("div");
  const navigation = createAppNavigation("reservation-home");
  const booking = el("a", {
    className: "reservation-fab",
    dataAction: "open-daycare-booking",
    dataTargetScreen: "daycare-booking",
  }, [
    el("span", { text: "+", ariaHidden: "true" }),
    document.createTextNode("예약"),
  ]);
  const screen = el("section", {
    className: "app-shell reservation-shell",
    dataScreen: "reservation-home",
    dataPlatform: "app",
  }, [
    el("main", { className: "reservation-content", ariaLabel: "예약" }, [
      noticeArea,
      calendar,
      el("section", { dataArea: "reservationSummary" }, [
        dateHeading,
        el("p", { className: "reservation-empty", dataState: "empty", text: "예약이 없습니다." }),
      ]),
    ]),
    booking,
    navigation,
    pushHost,
    toastHost,
  ]);

  function renderPush() {
    const overlay = createNoticePushOverlay(state, renderPush, renderToast);
    pushHost.replaceChildren(...(overlay ? [overlay] : []));
  }

  function renderToast() {
    const toast = createToast(state.toast.message, { platform: "app", area: "noticeFeedback" });
    toastHost.replaceChildren(...(toast ? [toast] : []));
  }

  function renderNotice() {
    const content = createLatestUnreadNoticeLink(state, "reservation-home", [dateKey(selected)]);
    noticeArea.hidden = !content;
    noticeArea.replaceChildren(...(content ? [content] : []));
    booking.href = `daycare-booking.html?date=${dateKey(selected)}`;
  }

  function selectDate(date, focusSelector) {
    selected = date;
    renderCalendar();
    renderNotice();
    calendar.querySelector(focusSelector)?.focus();
  }

  function renderCalendar() {
    const year = selected.getFullYear();
    const month = selected.getMonth();
    const offset = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const monthButton = (step, label, name) => action("", name,
      () => selectDate(new Date(year, month + step, 1), `[data-action="${name}"]`), {
        className: "reservation-month__button",
        ariaLabel: label,
      }, [el("span", { className: "reservation-chevron", ariaHidden: "true" })]);
    const cells = Array.from({ length: offset }, () => el("span", { ariaHidden: "true" }));
    for (let day = 1; day <= days; day += 1) {
      const date = new Date(year, month, day);
      const key = dateKey(date);
      const active = day === selected.getDate();
      cells.push(action(String(day), "select-reservation-date",
        () => selectDate(date, `[data-date="${key}"]`), {
          className: "reservation-day",
          dataDate: key,
          dataState: active ? "selected" : "available",
          ariaLabel: `${month + 1}월 ${day}일 ${weekdays[date.getDay()]}요일`,
          ariaPressed: active,
          ariaCurrent: date.toDateString() === today.toDateString() ? "date" : null,
        }));
    }
    calendar.replaceChildren(
      el("div", { className: "reservation-month" }, [
        monthButton(-1, "이전 달", "previous-reservation-month"),
        el("h2", { text: `${year}. ${String(month + 1).padStart(2, "0")}`, ariaLive: "polite" }),
        monthButton(1, "다음 달", "next-reservation-month"),
      ]),
      el("div", { className: "reservation-weekdays", ariaHidden: "true" },
        weekdays.map((day) => el("span", { text: day }))),
      el("div", { className: "reservation-days" }, cells),
    );
    dateHeading.textContent = `${month + 1}월 ${selected.getDate()}일 (${weekdays[selected.getDay()]})`;
  }

  renderNotice();
  renderCalendar();
  renderPush();
  return { screen, renderNotice, renderPush };
}
