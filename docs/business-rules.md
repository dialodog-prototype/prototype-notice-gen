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
- The session keeps an `activeMembershipId`. UI currently supplies one membership, but queries accept any membership from a guardian's `memberships` collection.
- Do not infer business ownership directly from the guardian. Resolve it through membership.

## Notice visibility

- Only `sent` notices are visible.
- A visible notice belongs to the active membership's business.
- When `recipientMemberIds` is non-empty, the active membership ID must be included.
- Legacy biz notices without `businessId` belong to `default-business-1`.
- Legacy biz notices without `recipientMemberIds` are business-wide notices.
- The current UI has no business switcher; changing `activeMembershipId` is sufficient for a future switcher to reuse the query logic.

## Keyword search

- Order all visible notices by newest `createdAt`. Records with a missing or invalid registration timestamp follow dated records in storage order. The list displays the registration date in Korea time when available.
- Filter the active membership's visible notices by a literal substring in either title or full body, preserving registration order.
- Trim leading/trailing query whitespace and ignore letter case. Empty or whitespace-only input shows all visible notices.
- Search never changes read receipts or unread badge counts. No business filter is included in this draft.
- Distinguish no received notices, no search matches, and storage load failure. Clearing the keyword restores the unfiltered list.

## Latest unread notice on Reservations

- Apply the same membership visibility and registration order as the notice list. Show the first unread notice in that order.
- Opening the notice uses the existing detail screen and read receipt. Returning to Reservations displays the next unread notice.
- Hide the notice strip when there are no unread notices. A storage failure shows an error and leaves calendar controls usable.
- The calendar opens on today and selects the first day when switching months. The reservation summary shows the empty state in this notice prototype.

## Daycare booking overview

- The daycare booking route opens a simulated successful result using the active membership's business and matching pet records. The preview writes no reservation or pass usage data.
- The reservation home supplies its selected date. The default preview shows two pets (adds preview pet `초코` when there is one linked pet) and ten consecutive dates starting at the selected date, or today when no valid date is supplied. Explicit multi-date previews accept up to ten distinct calendar dates. All pets share the same dates. The first valid supplied date is used when returning to Reservations.
- The popup's notice line shares the Reservations unread query and rendering. The detail visit records the actual read as usual. Returning to the overview preserves the dates and refreshes the notice.

## Read processing

- A visible notice is classified as read in the guardian app if it has a receipt for the active membership or was registered before the membership's connection date. Compare against midnight in Korea time, so a notice on the connection date is eligible to be unread. A missing timestamp or connection date leaves the notice subject to the usual receipt check.
- The guardian app applies this classification to the list, detail, Reservations notice strip, and unread indicators. Automatic classification leaves shared storage untouched. An actual detail visit records the first read receipt as usual.
- The unread-notice badge counts only visible notices classified as unread for the active membership. It displays 1 through 9 exactly and `+9` for 10 or more.
- Opening an accessible notice detail marks the active membership as read.
- Immediately before writing, reread the latest collection from storage.
- Store the first actual read timestamp at `readAtByMemberId[membershipId]`. Preserve it on repeat visits.
- Read processing is idempotent and preserves notice content `updatedAt`, so a read receipt is not treated as a content edit.
- A missing, unsent, wrong-business, or wrong-recipient notice is not mutated.
- Storage read or write failure is observable in the UI and does not fabricate a successful read state.

## Photos

- Notice photos are read from the shared notice record.
- The viewer opens at the selected photo, clamps navigation to the collection, and saves only the current photo.
- A photo without a usable URL cannot expose a save action.

## Notice push notifications

- Read push deliveries from the shared `prototype-notice-biz:notice-push-notifications` collection.
- Each record keeps the business sender, membership recipient, `initial` or `resend` delivery reason, notice title/body snapshots, target metadata, and sent/displayed/opened timestamps.
- Show every `notice` notification addressed to the active membership while its push `openedAt` is `null`, ordered by newest `sentAt` first. `displayedAt` is retained only as legacy delivery history and never controls visibility.
- Each in-app push card uses the stored notice title and content snapshots and overlays the default Reservations screen outside the document flow.
- Every pending card disappears from the current screen together after 5 seconds without writing `openedAt`; it is eligible to be shown again when the app is opened again.
- Only clicking a push card stores that delivery's `openedAt`, then moves to `notice-detail.html?id={noticeId}`. Opening the same notice from the ordinary notice list does not open its push delivery.
- If the `openedAt` write fails, keep the card visible, expose a storage error, and do not navigate.
- Do not use the browser Notification API or request browser notification permission.
