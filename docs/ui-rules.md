# UI Rules

## Project tree and ownership

```text
project/
├─ public/                    # Browser document entrypoints
├─ src/
│  ├─ platforms/              # Route startup, state initialization, first render
│  ├─ features/notice/        # Notice state and App renderer
│  └─ shared/
│     ├─ services/            # Membership-aware queries and read rules
│     ├─ storage/             # All localStorage access and stable storage keys
│     ├─ constants/           # Confirmed default guardian, membership, business, and pet
│     └─ utils/               # Generic DOM helpers
├─ styles/
│  ├─ base/                   # Reset and tokens
│  ├─ components/             # Reusable controls, feedback, and overlay styles
│  ├─ layout/                 # App shell
│  └─ pages/                  # Notice-specific layout
├─ docs/                      # Agent-facing project contracts
└─ AGENTS.md                  # Task-to-document router and universal rules
```

## Routes and render path

- `public/index.html` -> `src/platforms/index.js` -> `createNewsHomeScreen` renders `news-home`.
- `public/notice-detail.html?id={noticeId}` -> `src/platforms/notice-detail.js` -> `createNoticeDetailScreen` renders `notice-detail`.
- HTML owns metadata, stylesheet/script links, and only the generic `data-area="appRoot"` mount. The mount has no product or platform identity.
- Platform modules own state initialization, storage-event refresh, and first render.
- Renderers own product roots, structure, event binding, and rerender coordination. Use `createElement`, not whole-screen HTML strings.

## App-only platform contract

- Render exactly one product root with literal `data-platform="app"`.
- This prototype has no Web branch and no responsive platform switch.
- `news-home` is top-level and has no `data-parent-screen`.
- `notice-detail` has canonical parent `news-home` and a real document transition back to it.
- `news-home` header title opens a same-screen dropdown. Its `소식` trigger and active `소식` option show the unread-notice badge when applicable; `알림장` is unavailable and only `소식` has an implemented action.
- The active `소식` bottom-navigation item shows a visible unread-notice badge only when the active membership has unread visible notices.

## Overlay contract

- `notice-photo-viewer` is a full-height App bottom sheet hosted directly by `notice-detail`.
- It keeps `role="dialog"`, `aria-modal="true"`, `data-modal`, `data-platform="app"`, and `data-host-screen="notice-detail"`.
- The viewer supports close, previous, next, and save for the active photo.

## In-app push overlay

- Notice pushes overlay the upper part of `news-home`; they never reserve or move ordinary page content.
- Render every pending push addressed to the active membership at once, newest `sentAt` first.
- Each card shows the `공지` marker, app name, sent time, stored notice title, and stored notice body.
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
- A notice row shows its created date, title, business name, and a 20-character content preview. When its first stored photo has a usable URL, it is the right-side representative thumbnail.
- Read/unread visual states also expose `data-state="read"` or `data-state="unread"`.
- Meaningful lists, errors, empty states, photos, and feedback use specific `data-area` or `data-state` evidence.
