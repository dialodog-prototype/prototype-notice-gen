# Business Rules

## Responsibilities and terminology

- Feature code term: `notice`; Korean UI term: `공지사항`.
- State owns active tab, selected notice, photo index, overlay, and transient feedback.
- Services own membership-aware visibility and read processing.
- Storage owns all access to the shared `prototype-notice-biz:notices` localStorage collection.
- The prototype does not seed notices or reports. Missing data renders a real empty state.

## Confirmed identity and membership

- Guardian: `guardian-kang-somin`, 강소민.
- Pet: `pet-bori`, 보리.
- Business: `default-business-1`, T홍준 유치원.
- Membership: `default-member-1` connects the guardian to the business and pet. Its static `connectedOn` date is `2026-12-03` in Korea time. The prototype has no account signup or membership connection flow.
- The reservation preview uses the session's `activeMembershipId` for the booking summary. Notice queries use all of the guardian's connected memberships. The default prototype identity has one connection.
- Do not infer business ownership directly from the guardian. Resolve it through membership.

## Notice visibility

- Only `sent` notices are visible.
- Published notices have a title. Render the stored title and leave absent body content blank.
- A visible notice belongs to a business connected to the guardian.
- A notice registered before the current membership's connection day is visible even if the guardian's membership ID is absent from the original recipient list. Use midnight in Korea time as the boundary. A notice remains accessible only while the guardian is connected to the business.
- In all other cases, a non-empty `recipientMemberIds` must include the guardian's membership ID for that business. Pre-connection access requires a usable registration timestamp and a valid connection calendar date.
- Legacy biz notices without `businessId` belong to `default-business-1`.
- Legacy biz notices without `recipientMemberIds` are business-wide notices.
- The current UI has no business filter.

## Keyword search

- The product uses a server-generated registration timestamp and compares it at second precision. Order visible notices across all connected businesses by newest registration second, then by newest registration within that second. The list and detail display the registration date in Korea time.
- The business prototype prepends new notice records, so equal registration seconds retain the stored order. A missing or invalid timestamp is only a defensive legacy-data case and follows dated records.
- Filter the guardian's visible notices by a literal substring in either title or full body, preserving registration order.
- Trim leading/trailing query whitespace and ignore letter case. Empty or whitespace-only input shows all visible notices.
- Search never changes read receipts or unread badge counts. No business filter is included in this draft.
- Distinguish no received notices, no search matches, and storage load failure. The reset button appears when the input contains text, clears it, restores the unfiltered list, and returns focus to the input.
- The App's detail Back action opens the notice list with an empty search field when returning from a list entry.

## Latest unread notice on Reservations

- Apply the same all-business visibility and registration order as the notice list. Show the first unread notice in that order.
- Opening the notice uses the existing detail screen and read receipt. Returning to Reservations displays the next unread notice.
- Hide the notice strip when there are no unread notices. A storage failure shows an error and leaves calendar controls usable.
- The calendar opens on today and selects the first day when switching months. The reservation summary shows the empty state in this notice prototype.

## Daycare booking overview

- A successful daycare booking opens the full-screen reservation overview. The prototype simulates this result using the active membership's business and matching pet records. The preview writes no reservation or pass usage data.
- The reservation home supplies its selected date. The default preview shows two pets (adds preview pet `초코` when there is one linked pet) and ten consecutive dates starting at the selected date, or today when no valid date is supplied. Explicit multi-date previews accept up to ten distinct calendar dates. All pets share the same dates. The first valid supplied date is used when returning to Reservations.
- The popup's notice line shares the Reservations unread query across all connected businesses. The detail visit records the actual read as usual. Returning to the overview preserves the dates and refreshes the notice.

## Read processing

- A visible notice is classified as read in the guardian app if it has a receipt for the matching business membership or was registered before that membership's connection date. Compare against midnight in Korea time, so a notice on the connection date is eligible to be unread. A missing timestamp in legacy data or a missing connection date leaves the notice subject to the usual receipt check.
- The guardian app applies this classification to the list, detail, Reservations notice strip, and unread indicators. Automatic classification leaves shared storage untouched. An actual detail visit records the first read receipt as usual.
- The unread-notice badge counts visible unread notices across all connected businesses. It displays 1 through 9 exactly and `+9` for 10 or more.
- Opening an accessible notice detail writes a receipt for the matching business membership.
- Immediately before writing, reread the latest collection from storage.
- Store the first actual read timestamp at `readAtByMemberId[membershipId]`. Preserve it on repeat visits.
- Read processing is idempotent and preserves notice content `updatedAt`, so a read receipt is not treated as a content edit.
- Write a receipt only for a notice that passes the current visibility rules.
- A missing or inaccessible notice displays `확인할 수 없는 공지입니다.`. Notice and push load failures and push-open write failures display the shared unknown-error message.
- Read-receipt write failure is logged. The detail remains visible and the failure does not fabricate a successful read state.

## Photos

- Notice photos follow the attachment registration sequence in the shared notice record. The list thumbnail uses the first registered photo when displayable. Detail and viewer omit unusable photos and preserve the relative registration sequence.
- The viewer opens at the selected photo and clamps navigation to the collection. Save opens a bottom sheet with options to download the current photo, download all viewable photos, or close. The prototype hands off the files to the browser's download mechanism.
- A save request that hands the files to the browser shows `저장되었습니다.`. A preparation or download-start error shows the shared unknown-error message, with the second sentence on a new line.

## Notice push notifications

- Read push deliveries from the shared `prototype-notice-biz:notice-push-notifications` collection.
- Each record keeps the business sender, membership recipient, `initial` or `resend` delivery reason, notice title/body snapshots, target metadata, and sent/displayed/opened timestamps.
- Queue unopened `notice` notifications addressed to any connected membership by newest server-generated `sentAt` first. Equal timestamps use newest delivery registration first. The business prototype appends deliveries, so newer registrations are later in its stored collection. Show one at a time and let the current card finish when new deliveries arrive. `displayedAt` is retained only as legacy delivery history and never controls visibility.
- Each in-app push card uses the stored notice title and content snapshots and overlays the default Reservations screen outside the document flow.
- Each card is shown for 3 seconds, then the next queued card takes its place. Timing out leaves `openedAt` untouched and the card eligible for the next app entry.
- On click, reread the notice collection and check that the linked notice still exists and is visible to the guardian through a connected membership. A missing or inaccessible notice shows the toast `확인할 수 없는 공지입니다.`, keeps the delivery unopened, and lets the queue advance on timeout.
- A successful opening stores only the clicked delivery's `openedAt`, then moves to `notice-detail.html?id={noticeId}`. Opening the same notice from the ordinary notice list does not open its push delivery.
- If the `openedAt` write fails, keep the card visible, expose a storage error, and do not navigate.
- The shared unknown-error message is `알 수 없는 오류가 발생했습니다.\n다시 시도해 주세요.`, with a line break before the second sentence.
- Do not use the browser Notification API or request browser notification permission.
