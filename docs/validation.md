# Validation Rules

## Before editing

1. Identify affected entrypoints, platform modules, render paths, services, storage, and the App overlay.
2. Read every applicable document linked by `AGENTS.md`.
3. Preserve the guardian -> memberships -> business relationship and shared notice storage contract.

## Before handoff

1. Remove unused imports, parameters, functions, constants, and locals.
2. Run JavaScript syntax and local import/asset resolution checks.
3. Confirm each route renders exactly one App product root.
4. Exercise alert/report empty states, notice list, read/unread states, missing/forbidden detail, storage failure, and photo viewing/saving.
5. Confirm every screen, action, target, overlay host, state, and entity has non-ambiguous semantic evidence.
6. Confirm the generic mount has no product identity, `news-home` has no parent, and `notice-detail` has `news-home` as its direct parent.
7. Test latest-data reread and idempotent read mutation.
8. Test a guardian fixture with memberships in two businesses and verify active-membership scoping.
9. Seed multiple unopened push deliveries and confirm every card overlays the top of `news-home` newest first without moving ordinary page content, regardless of `displayedAt`.
10. Click one push card and confirm only that delivery gains `openedAt`, disappears, and navigates to its notice detail after a successful write.
11. Confirm push-storage failure leaves the card visible and blocks navigation.
12. Confirm no browser Notification API or permission-request UI remains.
13. Confirm all visible push cards automatically disappear from the current screen after 5 seconds while every unclicked delivery remains unopened.
