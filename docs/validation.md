# Validation Rules

## Before editing

1. Identify affected entrypoints, platform modules, render paths, services, storage, and the App overlay.
2. Read every applicable document linked by `AGENTS.md`.
3. Preserve the guardian -> memberships -> business relationship and shared notice storage contract.

## Before handoff

- Run `node scripts/validate.mjs` for JavaScript syntax, local imports/assets, AGENTS links, storage ownership, and final newlines.
- Serve the repository root over HTTP and open `/public/`, `/public/daycare-booking.html`, `/public/more/`, `/public/notice-list.html`, and `/public/notice-detail.html` in Chrome. Use an isolated browser profile for fixture-based checks; never seed shared product data in the user's normal browser.
- Exercise the scenarios below in that isolated profile. Store any temporary harnesses, fixture data, screenshots, and reports under ignored `outputs/`. The previously deleted test and browser runner are not restored by this task.
- Record outcomes and unresolved evidence in [current-spec-baseline.md](current-spec-baseline.md).

1. Remove unused imports, parameters, functions, constants, and locals.
2. Run JavaScript syntax and local import/asset resolution checks.
3. Confirm each route renders exactly one App product root.
4. Exercise the notice empty state and list, read/unread states, missing/forbidden detail, storage failure, and photo viewing/saving.
5. Confirm every screen, action, target, overlay host, state, and entity has non-ambiguous semantic evidence.
6. Confirm the generic mount has no product identity, More and Reservations have no parent, the notice list has More as its parent, and the detail has the notice list as its parent.
7. Test latest-data reread and idempotent read mutation.
8. Test a guardian fixture with memberships in two businesses and verify active-membership scoping.
9. Seed multiple unopened push deliveries and confirm every card overlays the top of `reservation-home` newest first without moving ordinary page content, regardless of `displayedAt`. Confirm More does not show push cards.
10. Click one push card and confirm only that delivery gains `openedAt`, disappears, and navigates to its notice detail after a successful write.
11. Confirm push-storage failure leaves the card visible and blocks navigation.
12. Confirm no browser Notification API or permission-request UI remains.
13. Confirm all visible push cards automatically disappear from the current screen after 5 seconds while every unclicked delivery remains unopened.
14. Confirm a failed push-open write cancels automatic dismissal so the card remains available for retry.
15. Confirm a detail storage-read failure renders a load error, and a failed read-receipt write leaves the notice's semantic state unread.
16. Confirm the photo viewer is inside its declared host, makes background content inert, traps Tab focus, and restores focus after closing.
17. Confirm the document title matches the visible screen title, the photo viewer has a visible accessible title, and App toast feedback is centered and dismisses after 1800ms.
18. Exercise More → company notices → detail and both back actions. Confirm `다이얼독에 문의` is the fourth shortcut tile, company notices spans the shortcut area beneath the tiles, and the phone-number change inquiry is absent. Check that the company notices row count is hidden at zero and displays 1–9 or +9 when applicable. Confirm More and Reservations have no bottom-tab badge and keep the `알림장` button visible and disabled.
19. Exercise title and full-body keyword matches, trimmed/case-insensitive matching, whitespace-only queries, no matches, manual input clearing, input focus, Korean IME composition, and form submission without navigation. Confirm the separate reset button is absent, wrong-business, wrong-recipient, and unsent notices never appear through search, unread counts remain unchanged, and storage errors remain distinguishable from empty results.
20. Enter Reservations from the tab bar. Check today, month changes, date selection, the empty summary, and one unread notice in registration order. Check the next notice and the selected date after returning from detail, then verify the strip hides after reading the last unread notice. Verify missing data and storage failure separately.
21. Compare notices registered on either side of midnight on the connection date in Korea time. Confirm pre-connection notices remain accessible in the list as read, are omitted from unread indicators and the Reservations strip, and gain a shared receipt only on actual detail visits. Verify the list's registration date and order with different registration and send times and with missing or invalid registration dates.
22. From Reservations, open the daycare booking URL with the selected date. Confirm the dialog is hosted by daycare booking, displays its required summary, supports multiple pets and up to ten shared dates, and uses the same latest unread notice as the home screen. Confirm detail and back preserve the overview dates, while Confirm, Close, and Escape return to the selected date. Verify the empty notice state and the notice storage error separately.
