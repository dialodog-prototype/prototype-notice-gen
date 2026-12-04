# UI Rules

## Project tree and ownership

```text
project/
├─ public/                    # Browser document entrypoints
├─ src/
│  ├─ platforms/              # Route startup, state initialization, first render
│  ├─ features/notice/        # Notice state and App renderers
│  └─ shared/
│     ├─ components/          # Shared App navigation and toast
│     ├─ services/            # Membership-aware queries and read rules
│     ├─ storage/             # All localStorage access and stable storage keys
│     ├─ constants/           # Confirmed default guardian, membership, business, and pet
│     └─ utils/               # Generic DOM helpers
├─ styles/
│  ├─ base/                   # Reset and tokens
│  ├─ components/             # Reusable controls, feedback, and overlay styles
│  ├─ layout/                 # App shell
│  └─ pages/                  # Notice, More, and reservation layout
├─ docs/                      # Agent-facing project contracts
├─ scripts/                   # Syntax, reference, storage-boundary, and text checks
└─ AGENTS.md                  # Task-to-document router and universal rules
```

## Routes and render path

- `public/` (`public/index.html`) → `src/platforms/reservations.js` → `createReservationScreen` renders `reservation-home`.
- `public/daycare-booking.html?date={selectedDate}` → `src/platforms/daycare-booking.js` → `createDaycareBookingScreen` renders `daycare-booking` and opens `booking-overview`.
- `public/more/` (`public/more/index.html`) → `src/platforms/more.js` → `createMoreScreen` renders `app-more`. This document resolves shared links from `public/`.
- `public/notice-list.html` → `src/platforms/notice-list.js` → `createNoticeListScreen` renders `notice-list`.
- `public/notice-detail.html?id={noticeId}` → `src/platforms/notice-detail.js` → `renderNoticeDetail` renders `notice-detail`.
- HTML owns metadata, stylesheet/script links, and only the generic `data-area="appRoot"` mount. The mount has no product or platform identity.
- Platform modules own state initialization, storage-event refresh, and first render.
- Renderers own product roots, structure, event binding, and rerender coordination. Use `createElement`, not whole-screen HTML strings.

## Surface and action map

| Surface | Canonical parent or direct host | Implemented controls and destinations |
|---|---|---|
| `app-more` (App) | None | Full-width row below the four tiles inside the shortcuts opens `notice-list`; Reservations tab opens `reservation-home` |
| `reservation-home` (App) | None | Month and date controls update the calendar; the latest notice and push cards open `notice-detail`; the reservation button opens `daycare-booking`; More tab opens `app-more` |
| `daycare-booking` (App) | `reservation-home` | Opens the simulated successful reservation overview on entry |
| `booking-overview` (App dialog) | `daycare-booking` | Confirm, close, or Escape returns to the original selected date on `reservation-home`; the notice line opens `notice-detail` |
| `notice-list` (App) | `app-more` | Back opens `app-more`; rows open `notice-detail` |
| `notice-detail` (App) | `notice-list` | Back returns to the selected date on `reservation-home` for the calendar notice or to `daycare-booking` for the overview notice. Other entries return to `notice-list`. Photo buttons open `notice-photo-viewer` |
| `notice-photo-viewer` (App bottom sheet) | `notice-detail` | Close returns focus to the photo button; previous/next change the active photo; save downloads the active photo |

- The viewer's DOM is inside its declared screen host. While open, background content is inert and keyboard focus stays inside the viewer. Escape closes it.

## App-only platform contract

- Render exactly one product root with literal `data-platform="app"`.
- This prototype has no Web branch and no responsive platform switch.
- Reservations and More are top-level tabs. The `알림장` button remains visible in the bottom navigation in a disabled state. More displays `다이얼독에 문의` as the fourth shortcut tile and `업체 공지사항` as a full-width row beneath the tiles within the same shortcut area. The ordinary menu rows are `자주 묻는 질문` and `공지사항 & 새소식`, in that order.
- Reservations displays one link to the newest unread notice by registration time above the calendar. It hides the notice strip when there are no unread notices. The reservation button uses the selected date to open the daycare booking preview.
- Reservations identifies the screen through the document title, selected tab, and accessible main landmark. Its body follows the reference layout without a visible screen title.
- Reference service announcements and unrelated controls are shown as unavailable.
- The unread notice count appears on the company notices menu row only when the active membership has unread visible notices. Bottom navigation tabs have no notice badges.
- The notice list shows notices by newest registration time and displays the registration date on each row. Its labeled title/body keyword search has live results and a distinct search-empty state. There is no separate reset button; clearing the input restores all visible notices. Updating results retains input focus and supports Korean IME composition. No business filter is shown.

## Overlay contract

- `booking-overview` is a full-screen native modal dialog hosted inside the App screen `daycare-booking`. The content scrolls above the Confirm button, which stays at the bottom of the viewport. The dialog contains a check icon, the visible success title `예약이 완료되었어요`, the business name, pet names, a shared list of attendance dates, and the same latest unread notice line as Reservations when available.
- The dialog declares its host, accessible title, and modal state. Native modal focus isolates the host content until confirmation, close, or Escape returns to Reservations.

- `notice-photo-viewer` is a full-height App bottom sheet hosted directly by `notice-detail`.
- It keeps `role="dialog"`, `aria-modal="true"`, `data-modal`, `data-platform="app"`, and `data-host-screen="notice-detail"`.
- The viewer supports close, previous, next, and save for the active photo.
- The viewer has the visible title `사진 보기`, referenced by `aria-labelledby`.
- Notice renderers own feedback copy; `src/shared/components/toast.js` owns the shared toast UI, accessibility, display, and dismissal timing.

## In-app push overlay

- Notice pushes overlay the upper part of the default `reservation-home` screen without moving ordinary page content.
- Render every pending push addressed to the active membership at once, newest `sentAt` first.
- Each card shows the `다이얼독 로고` icon text, app name, sent time, stored notice title, and stored notice body.
- A card declares `data-action="open-notice-push"`, targets `notice-detail`, and owns its `noticePushNotification` entity ID.
- Clicking a card first stores its `openedAt`; only after that write succeeds does the app perform a real document transition to the matching `notice-detail` screen.
- The overlay automatically disappears after 5 seconds without changing any delivery's `openedAt`. An unopened delivery is eligible to appear again on the next app entry.
- The prototype does not request browser notification permission and does not use the browser Notification API.

## Semantic DOM contract

- Use classes for visual structure and `data-*` for product meaning and JavaScript hooks.
- Stable screen moves declare `data-target-screen`; opening the photo viewer declares `data-target-modal`.
- Apply `data-action` only when an implemented handler exists.
- Notice rows own `data-entity="notice"` and `data-entity-id`.
- Push overlay owns `data-area="noticePushOverlay"`; its cards own `data-entity="noticePushNotification"`, `data-entity-id`, and `data-state="unopened"`.
- A notice row shows its registration date, title, business name, and a 20-character content preview. The date cell displays `날짜 정보 없음` when the registration date is unavailable. When its first stored photo has a usable URL, it is the right-side representative thumbnail and the business name appears above the title.
- Read/unread visual states also expose `data-state="read"` or `data-state="unread"`.
- Meaningful lists, errors, empty states, photos, and feedback use specific `data-area` or `data-state` evidence.
