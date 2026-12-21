# Current Specification Baseline

- Focus: `notice`, `공지사항 조회`; user: `gen` (guardian); platform: App only.
- Task source: user's 2026-11-19 request to align this existing prototype with the supplied updated `prototype-builder` skill. No feature expansion or reusable-foundation update was requested.
- Documentation: remote `main` pinned to [43c12a969b23b7e83578442c32a0d2851b0b293b](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/commit/43c12a969b23b7e83578442c32a0d2851b0b293b).
- Read-only lookup covered the pinned router, lookup guide, feature and policy indexes, terminology, and searches of all `specs/` and `policies/` for `공지`, `소식`, `notice`, and `news`.
- No general-user App notice specification or notice policy was found. This is a documentation gap, not proof that the feature is unsupported. The unrelated Biz App profile link to service announcements is not evidence for this feature.
- [business-rules.md](business-rules.md) records the confirmed prototype requirements for N01–N04, including the December 4 clarification on pre-connection access.
- N01–N04 use `변경` to record confirmed prototype requirements without a documented current-service equivalent.

## Behavior record

| ID and scope | Current-service evidence | Task source or open question | Status | Expected result and verification |
| --- | --- | --- | --- | --- |
| N01 · gen/App · notice list and visibility | No matching owner in the pinned [feature index](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/README.md) or searched scope. | Users can view sent notices registered before their connection while that business membership remains connected. | 변경 | Pre-connection notices appear as read in the list and search. The recipient rule applies on or after the connection day. See validation cases 8, 19, and 21. |
| N02 · gen/App · detail and read receipts | Same verified notice-documentation gap as N01. | Opening an eligible notice records the first actual read. The App Back action resets search when returning to the list. | 변경 | An automatically classified read stays out of unread indicators. The first detail visit writes the receipt. See validation cases 7, 15, 19, and 21. |
| N03 · gen/App · push display/open | [Push policy, recipient records](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/policies/common/notification/push-notifications.md#수신자별-알림-기록) covers other notification triggers. | Snapshot cards, three-second dismissal, retry, and recording the opening before navigation. | 변경 | Show one pending delivery at a time. A timeout leaves it unopened. See validation cases 9–15. |
| N04 · gen/App · photos and save | No matching notice/photo-viewer owner in searched scope. | The photo viewer offers options to save the current photo, save all viewable photos, or close the options. | 변경 | The prototype requests browser downloads and displays feedback. See validation cases 16–17. |
| T01 · gen/App · surface identity | Technical skill contract; no product-policy claim. | Updated skill: exact document title, visible overlay title, state and entity evidence. | 변경 | PASS: home document title matches 소식; visible accessible 사진 보기 title; open/photo-position and snapshot-field evidence; generic mount and one App root at 390px and 1280px. |
| T02 · gen/App · transient feedback | Technical skill contract; no product-policy claim. | Updated skill: shared toast skeleton, accessibility, display, and dismissal; feature owns copy. | 변경 | PASS: shared status toast is centered by measured bounds, displays feature-owned save feedback, dismisses after 1800ms and displays again. Visual screenshot inspected. |
| T03 · project · validation and ownership | Technical skill contract; no product-policy claim. | Updated skill: references match actual files, entrypoint/render/storage boundaries, syntax and imports. | 변경 | PASS: node scripts/validate.mjs checks 12 JavaScript modules, local assets/imports, storage boundary, routed documents and changed-file endings. Existing deleted QA files remain deleted. |
| X01 · other platforms and surrounding product | No requested expansion. | Existing AGENTS.md and this task limit scope to general-user App notice viewing. | 범위 제외 | No Web, Biz, report creation, notice authoring, sample data, library promotion, or shared-skill changes. |

## Current App surface map

| Surface | Entry and owner | Controls and results |
| --- | --- | --- |
| `reservation-home` · 예약 | Default route `public/`; top level. [Reservation renderer](../src/features/notice/reservation-renderer.js) | Calendar controls change the selected date and summary. The newest unread notice opens detail with the selected date in the return path. The notice strip is hidden when there are no unread notices. The reservation button opens the daycare booking preview. The More tab opens `app-more`. The Reports tab is disabled. The layout has no visible body title. |
| `daycare-booking` · 유치원 예약 | `public/daycare-booking.html`; parent `reservation-home`. [Daycare booking entry](../src/platforms/daycare-booking.js) | The preview simulates a successful reservation and opens the full-screen `booking-overview`. It shows the business, pets, up to ten shared attendance dates, and the latest unread notice when available. Confirm and Close return to the selected date in Reservations. |
| `app-more` · 더보기 | `public/more/`; top level. [More renderer](../src/features/notice/more-renderer.js) | The full-width company notices row below the four tiles within the shortcut area opens `notice-list` and displays its unread count when positive. Contact is the fourth tile. The Reservations tab opens the default route. The Reports tab and surrounding product controls are unavailable. The company notices row is the only badge location. |
| `notice-list` · 업체 공지사항 | `public/notice-list.html`; parent `app-more`. [Notice renderer](../src/features/notice/notice-renderer.js) | Back opens More. Search updates the list and can reveal a distinct no-match state. The X clears the search and restores focus to the input. Rows show the registration date in descending registration order and open detail. |
| `notice-detail` · 공지 상세 | `public/notice-detail.html?id={noticeId}`; canonical parent `notice-list`. [Detail entry](../src/platforms/notice-detail.js) | Opening an eligible notice records its first read. Back restores the selected date for a latest-notice entry from Reservations, or reopens the booking overview with its dates for an entry from that dialog. Other entries, including push, return to the notice list with an empty search field. A photo opens the viewer. |
| Notice push cards | Hosted by `reservation-home`. [Push renderer](../src/features/notice/notice-renderer.js#L89) | Pending cards appear one at a time at the top and advance after three seconds. Clicking a card records its open receipt before opening detail. A failed receipt write pauses automatic dismissal and allows retry. |
| `notice-photo-viewer` · 사진 보기 | Hosted by `notice-detail`. [Notice renderer](../src/features/notice/notice-renderer.js) | Previous and next change the current photo. Save opens the photo save options. Close restores focus to the opener. |
| `notice-photo-save-options` · 사진 저장 옵션 | Hosted by `notice-photo-viewer`. [Notice renderer](../src/features/notice/notice-renderer.js) | Save this photo or all viewable photos requests browser downloads and displays feedback. Close returns to the same photo. |

## Change history

### Photo save failure and retry

- Photo saving continues after individual failures. The save failure alert retries only the failed photos. The pinned general App specifications and linked policies provide no matching notice photo save rules.

### 2026-12-21 Reservation and push notice surfaces

- Removed the latest notice links and their detail return paths from Reservations and booking overview. Push cards display the stored notice title and body with the sent time and logo.

### Notice search, feedback, and photo saving

- The user confirmed a conditional search reset, second-precision notice ordering, original published titles, blank missing bodies, shared access and unknown-error messages, and a three-second push banner. Read-receipt write failures are logged without a notice detail error message.
- Photo Save opens an App action sheet for the current photo, all viewable photos, or close. The prototype shows the resulting success or error toast when handing the files to browser downloads. Browser verification is user-run.

### Multi-business notices and registration order

- The confirmed guardian scope covers every connected business. List, search, unread badge, both latest unread notice areas, and the push queue use that scope. Access and read receipts still resolve through the notice's own business membership.
- Product registration and push dispatch timestamps come from the server. Equal timestamps use newest registration first. The prototype preserves the business producer's prepend order for notices and append order for push deliveries. Detail and viewer preserve attachment registration order.
- PASS: 26 isolated Chrome assertions across all five App routes, including two-business visibility, permission and connection-date boundaries, tied timestamps, receipt ownership, sequential push display, and photo order. Temporary verification files were cleaned up.

### Unavailable notice push toast

- A deleted or inaccessible linked notice shows the same centered toast, `확인할 수 없는 공지입니다.`, on Reservations. The delivery stays unopened and the queue proceeds on its existing timeout.
- PASS: 14 targeted isolated Chrome assertions, including both toast paths, placement, dismissal, and push receipt behavior. The 76 existing Chrome assertions and static validation also passed.

### Notice review follow-up

- Queue push cards newest first and show each for five seconds. Validate the current notice's access before recording a push opening. Refresh notice-list results in place on storage changes and history restores. Use the same Korea-time business registration date in the list and detail. Restore photo focus to the original thumbnail.
- PASS: 76 existing isolated Chrome assertions and 12 targeted assertions covering sequential pushes, deleted and inaccessible notice targets, failed writes and retry, shared registration dates, photo focus, storage changes and clears, and the persisted pageshow handler.

### Booking overview Confirm placement

- Confirm stays at the bottom of the viewport while the overview content scrolls independently.
- PASS: 76 isolated Chrome assertions across all five App routes. At 390 × 230, the Confirm button retained its bounds during scrolling and the latest notice remained reachable above it. Confirm stayed bottom-aligned at 390 × 780 and centered at 1280 × 720. Confirm, Close, and Escape returned to the selected date. The Reservations push regression and static validation passed.

### Full-screen booking preview

- The booking overview fills the viewport. Its default preview shows two pets and ten consecutive dates starting from the selected day. Verified the full viewport bounds and the preview data in Chrome at 390 × 780.

### Company notices shortcut area

- Moved the company notices row into the shortcut area, where it spans the four columns beneath the shortcut tiles. The ordinary More menu starts with FAQ.

### More menu layout and bottom navigation

- The user moved Contact back to the fourth shortcut and placed Company Notices in the first menu row below the shortcuts. Removed the bottom navigation notice badge across the App. The Company Notices row retains its unread count.

### 2026-12-03 Daycare booking success overview

- The pinned [daycare booking App specification](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/gen/booking/daycare-create.md) documents existing multi-pet reservations and the previous success navigation to reservation details. The [booking policy](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/policies/gen/booking/daycare-create.md) caps the shared attendance dates at ten. The user requested a route-backed overview dialog for the success preview.
- The reservation button passes the selected date to the dedicated daycare booking route. The simulated result opens immediately and uses the existing membership and pets. The preview accepts additional dates from the URL and uses the same unread notice component as Reservations.
- PASS in isolated Chrome for 63 assertions across the App routes, including dialog hosting, the selected date, multi-pet rendering, the ten-date cap, notice read and return, empty and storage-error states, and dismissal. The push regression and static validation passed. The popup was visually inspected at 390px.

### Notice push icon text

- The guardian App push card displays `다이얼독 로고` in the icon slot. Static validation and the Chrome push regression passed.

### Thumbnail notice card business name

- On cards with a thumbnail, the business name appears on a separate line above the title. Chrome verified the vertical order, and static validation passed.

### 2026-12-03 Unread notice and registration date

- The user confirmed that Reservations shows the newest unread notice by registration time and hides the strip after the last unread notice. Notice list order and dates use `createdAt`.
- The user set the default membership's Korea-time connection date to `2026-12-03` and limited automatic read classification to the guardian app. Notices registered before that date remain accessible. Only an actual visit to detail stores a first-read timestamp. Membership connection and signup are outside this prototype.
- The pinned [general App signup specification](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/gen/user/signup.md) and [common member policy](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/policies/common/member/data-scope.md#업체-연결과-일반-app) distinguish account signup from business membership. The new notice rule is based on the user's decision. The pinned [reservation calendar specification](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/gen/booking/daycare-history.md) remains the reference for calendar behavior.
- PASS in isolated Chrome for 41 assertions across Reservations, More, notice list, and detail. Cases include Korea-time midnight, membership scoping, no shared receipt on automatic classification, exact registration order, missing date, search, read receipts, next unread notice, selected date, notice access, photo viewing and download, and storage errors. The separate Reservations push regression also passed.

### 2026-12-03 Move notice pushes to Reservations

- N03 (change): the user confirmed that pending push cards appear on the default Reservations screen and that its body keeps the existing layout without a visible title. The pinned general App notification documents do not specify a host for this prototype's notice cards.
- PASS in isolated Chrome for initial placement on Reservations, absence on More, ordering independent of `displayedAt`, five-second dismissal without a receipt, persistence after a failed write, retry and detail navigation, and preservation of the selected calendar date. The route and unread badge checks also passed.

### 2026-12-03 Reservations and More entry routes

- The task request makes Reservations the default document at `public/` and More a directory route at `public/more/`. The pinned general App calendar specification remains the reference for calendar behavior.
- PASS in isolated Chrome for both directory routes, tab navigation, unread badge display and clearing, More → notice list → detail and back, and return to the selected reservation date after opening a notice from the calendar.

### 2026-12-03 Unread notice dot on the More tab

- The pinned feature and policy indexes and general App notification documents provide no contract for an unread notice dot on the More tab. The task request establishes the dot behavior, and the prototype's existing membership and read-receipt rules determine which notices qualify.
- PASS in isolated Chrome across More, Reservations, the notice list, and notice detail. Verified the hidden state with empty or out-of-scope data, the visible dot with an unread notice, live storage refresh, the existing shortcut count, and dot removal after reading the last eligible notice.

### 2026-12-02 Remove the report screen from the prototype

- Rechecked the general App report list specification and its common read policy at the pinned revision. The user requested that this prototype keep the `알림장` button as a disabled bottom-navigation item and remove its screen.
- PASS: 39 isolated Chrome checks, including visible disabled buttons on More and Reservations, no navigation on click, and HTTP 404 for the removed report route. Static validation passed for 17 JavaScript modules.

### 2026-12-02 Latest notice on Reservations

- Reused the pinned revision above. The [general App calendar specification](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/gen/booking/daycare-history.md) and its linked common specification and policies establish the initial date, month navigation, and reservation empty state. The supplied reference image and task request establish the notice strip and direct detail transition.
- `reservation-home` is a top-level App tab. It uses the existing membership visibility check and shows one notice by registration date. The detail back action restores the selected calendar date. Reservation creation is shown as unavailable because this prototype has no reservation data or creation flow.
- PASS: 39 isolated Chrome checks across the five routes, including registration versus send ordering, visibility, storage refresh and failure, direct detail, read receipt, selected date restoration, and notice-list regressions. Inspected the 390px reservation screenshot in `outputs/reservation-preview.png`. The fixture data is limited to the isolated browser profile.
- PASS: 24 additional Chrome regressions for push, photo viewer, and detail error handling, plus nine existing data-contract checks.
- PASS: static validation for 18 JavaScript modules. The installed prototype-builder was used following a synchronization result requiring a version decision.

### 2026-11-27 Search reset button removal

- Authority: the pinned feature and policy indexes reviewed in this session have no general-user App notice-search contract. The user's explicit request supersedes N08's separate reset control.
- N10 (변경): remove the separate search reset button and its handler. Clearing the search input continues to restore all visible notices.
- PASS: 30 isolated headless Chrome checks, including absence of the reset button, manual input clearing, retained focus, search results, and all four routes. Static validation passed for 16 modules.

### 2026-11-27 More inquiry menu copy

- Authority: reused pinned `43c12a969b23b7e83578442c32a0d2851b0b293b`; reread the feature index and root policy index. Neither defines the general-user App More inquiry menu. The user's explicit request establishes this prototype change.
- N09 (변경): remove the phone-number change inquiry row and rename Kakao inquiry to `다이얼독에 문의`. The ordinary menu now contains `다이얼독에 문의`, `자주 묻는 질문`, and `공지사항 & 새소식`, in that order.
- PASS: 30 isolated headless Chrome checks across all four routes, including exact menu order, company-notice navigation, unread badges, and search. `node scripts/validate.mjs` passed for 16 modules; `git diff --check` reported no whitespace errors.

### 2026-11-26 menu placement and keyword search

- Authority: reused pinned `43c12a969b23b7e83578442c32a0d2851b0b293b`; reread the feature index and repository policy index. Neither provides a general-user App notice-search or More-menu contract. The linked Notion More page was read; its text contains no additional behavior requirements. The user's request and follow-up answers establish the requirements below.
- N07 (변경): company notices replaces Kakao inquiry as the fourth More shortcut. Kakao inquiry moves to the first ordinary menu row. The duplicate notice card is removed, and the unread badge stays within the shortcut.
- N08 (추가): live literal keyword search covers title and full body after membership visibility checks, trims surrounding whitespace, ignores case, and preserves newest-first order. Reset restores the complete visible list. Distinct no-match and storage-error states are exposed. Business filtering is deferred.
- PASS: 30 isolated Chrome checks covering all four routes, shortcut placement, badge values, list/detail/back navigation, report empty state, push navigation, search matches and exclusions, sorting, reset, composition events, submit, error handling, and unchanged read receipts. Inspected `outputs/more-preview.png` and `outputs/search-preview.png` at 390px; checked the 430px App shell at a wide viewport.
- PASS: 24 additional isolated Chrome regression checks covering push timeout/write failure, detail missing/forbidden/load/write failures, photo viewer navigation/focus/save, toast timing, and App semantics; 9 historical data-contract checks covering membership scoping, latest-data reads, idempotence, and push receipts. The old source-string assertion requiring the superseded `news-home` route was excluded; current route identity is verified by the browser checks.
- Temporary harnesses, fixtures, screenshots, downloaded photo, and reports remain under ignored `outputs/`. No fixtures were added to product sources or the user's browser storage. The checks use simulated composition events; a physical mobile keyboard was not exercised.
- PASS: `node scripts/validate.mjs` validates 16 JavaScript modules, references, storage ownership, and final newlines; `git diff --check` reports no whitespace errors.

### 2026-11-20 navigation update

| ID and scope | Current-service evidence | Confirmed task requirement | Status | Expected result |
| --- | --- | --- | --- | --- |
| N05 · App · More entry | No matching notice-list owner at the pinned commit. | User requested the reference More screen with 업체 공지사항 as the first list row below the shortcuts, linked to the existing notice list. | 변경 | PASS: menu placement, unread badge, empty list, list → detail → list → More, read receipt, simulated push and direct detail URL. |
| N06 · App · Reports tab | [Received reports](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs/blob/43c12a969b23b7e83578442c32a0d2851b0b293b/specs/gen/report/history.md#조회) owns the report list. | User requested that the former 소식 tab become 알림장 and contain only reports. Full report functionality is outside the notice prototype scope. | 변경 | PASS: top-level `report-home` renders the report empty state even with a stored notice, and the More tab returns to `app-more`. |

The App/gen screen and shell catalogs had no matching entries. The navigation update passed 15 isolated Chrome assertions and the 16-module static check. The More screen was visually checked at 390px. The earlier verification below records the first alignment task.

The generic appRoot mount has no platform or screen identity. Existing photo browsing is retained as an App bottom sheet. No input forms or button-only alert surfaces are introduced by this task. Screen and shell catalogs were queried for app/gen; neither contains a matching asset.

## Verification and limitations

- Static check: `node scripts/validate.mjs` passed.
- The former committed data-contract tests were executed temporarily under ignored `outputs/`: 10 passed. This does not restore the deleted test file.
- Isolated headless Chrome: 25 runtime assertions passed. Temporary harness/report: `outputs/verify.mjs` and `outputs/verification-results.json`. A new profile and a task-owned HTTP server were used and stopped afterward. Fixture notices were never added to product source or the user's browser storage.
- Inspected `outputs/photo-viewer.png`; verified a downloaded `one.png` artifact. Native operating-system photo-library integration is not represented by this static browser prototype.
- Skill synchronization preflight was attempted for skill-sync and prototype-builder, but PowerShell 7 was unavailable (host PowerShell: 5.1). Remote/local skill equality is unverified. This task uses the explicitly supplied local skill text and its installed references.
- Current requirements are recorded in the behavior table and the linked business rules. Historical verification above describes the revisions tested at the time.
