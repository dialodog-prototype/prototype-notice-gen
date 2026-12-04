# Validation Rules

## Before editing

1. Identify affected entrypoints, platform modules, render paths, services, storage, and the App overlay.
2. Read every applicable document linked by `AGENTS.md`.
3. Preserve the guardian -> memberships -> business relationship and shared notice storage contract.

## Before handoff

- Run `node scripts/validate.mjs` for JavaScript syntax, local imports/assets, AGENTS links, storage ownership, and final newlines.
- End agent verification after the static checks. The user runs browser and fixture-based verification below.

## User-run browser verification

Use an isolated browser profile for fixture-based checks. Serve the repository root over HTTP to access `/public/`, `/public/daycare-booking.html`, `/public/more/`, `/public/notice-list.html`, and `/public/notice-detail.html`.

1. Remove unused imports, parameters, functions, constants, and locals.
2. Run JavaScript syntax and local import/asset resolution checks.
3. Confirm each route renders exactly one App product root.
4. Exercise the notice empty state and list, read/unread states, missing/forbidden detail, storage failure, and photo viewing/saving.
5. Confirm every screen, action, target, overlay host, state, and entity has non-ambiguous semantic evidence.
6. Confirm the generic mount has no product identity, More and Reservations have no parent, the notice list has More as its parent, and the detail has the notice list as its parent.
7. Test latest-data reread and idempotent read mutation.
8. Test a guardian fixture with memberships in two businesses. Confirm the list, search, unread badge, both latest notice areas, and push queue aggregate both businesses. Confirm unrelated businesses are excluded, the push queue targets only connected recipients, and the read receipt belongs to the notice's business membership.
9. Seed multiple unopened push deliveries and confirm they overlay the top of `reservation-home` one at a time, newest first, without moving ordinary page content, regardless of `displayedAt`. When `sentAt` ties, the most recently registered delivery appears first. Confirm More does not show push cards.
10. Click one push card and confirm only that delivery gains `openedAt`, disappears, and navigates to its notice detail after a successful write.
11. Confirm push-storage failure leaves the card visible and blocks navigation.
12. Confirm no browser Notification API or permission-request UI remains.
13. Confirm each push card gives way to the next after 3 seconds while every unclicked delivery remains unopened. Confirm a deleted or inaccessible notice shows the same centered toast, blocks navigation, and keeps its delivery unopened.
14. Confirm a failed push-open write cancels automatic dismissal so the card remains available for retry.
15. Confirm detail and push load failures show the shared two-line error, and directly opening a missing or inaccessible notice shows the unavailable-notice message. Confirm a failed read-receipt write is logged, keeps the detail visible, and leaves a previously unread notice unread.
16. Confirm the photo viewer is inside its host, makes background content inert, traps Tab focus, and restores focus after closing. Confirm Save opens the options sheet and the current or all viewable photos can be requested. Check the success and shared error toasts.
17. Confirm the document title matches the visible screen title, the photo viewer has a visible accessible title, and App toast feedback is centered and dismisses after 1800ms.
18. Exercise More → company notices → detail and both back actions. Confirm `다이얼독에 문의` is the fourth shortcut tile, company notices spans the shortcut area beneath the tiles, and the phone-number change inquiry is absent. Check that the company notices row count is hidden at zero and displays 1–9 or +9 when applicable. Confirm More and Reservations have no bottom-tab badge and keep the `알림장` button visible and disabled.
19. Exercise title and full-body keyword matches, trimmed/case-insensitive matching, whitespace-only queries, no matches, manual input clearing, input focus, Korean IME composition, and form submission without navigation. Confirm the reset button is visible only when the input contains text. Confirm it clears the query and restores input focus. Open a search result and use the App Back button to confirm that the list opens with an empty search field and all visible notices. Verify that search follows the same visibility rules as the list, leaves unread counts unchanged, and distinguishes storage errors from empty results.
20. Enter Reservations from the tab bar. Check today, month changes, date selection, the empty summary, and one unread notice in registration order. Check the next notice and the selected date after returning from detail, then verify the strip hides after reading the last unread notice. Verify missing data and storage failure separately.
21. Compare notices registered on either side of midnight on each business connection date in Korea time. With the membership absent from both recipient lists, confirm the sent notice registered before midnight appears as read in the list and search and opens in detail. Confirm it is omitted from unread indicators and both latest notice areas and gains a shared receipt only on the first actual detail visit. Confirm the notice registered at or after midnight remains inaccessible to an excluded recipient. Verify that removing the membership blocks access to both notices and that missing dates or an invalid connection date such as February 30 still require the ordinary recipient check. Verify seconds-based ordering across businesses and newest registration first within the same second, including when fractional seconds differ.
22. From Reservations, open the daycare booking URL with the selected date. Confirm the dialog is hosted by daycare booking, displays its required summary, supports multiple pets and up to ten shared dates, and uses the same latest unread notice as the home screen. Confirm detail and back preserve the overview dates, while Confirm, Close, and Escape return to the selected date. Verify the empty notice state and the notice storage error separately.
