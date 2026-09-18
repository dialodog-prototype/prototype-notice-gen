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
- Membership: `default-member-1` connects the guardian to the business and pet.
- The session keeps an `activeMembershipId`. UI currently supplies one membership, but queries accept any membership from a guardian's `memberships` collection.
- Do not infer business ownership directly from the guardian. Resolve it through membership.

## Notice visibility

- Only `sent` notices are visible.
- A visible notice belongs to the active membership's business.
- When `recipientMemberIds` is non-empty, the active membership ID must be included.
- Legacy biz notices without `businessId` belong to `default-business-1`.
- Legacy biz notices without `recipientMemberIds` are business-wide notices.
- The current UI has no business switcher; changing `activeMembershipId` is sufficient for a future switcher to reuse the query logic.

## Read processing

- The unread-notice badge counts only sent notices visible to the active membership whose `readAtByMemberId` has no entry for that membership. It displays 1 through 9 exactly and `+9` for 10 or more.
- Opening an accessible notice detail marks the active membership as read.
- Immediately before writing, reread the latest collection from storage.
- Store the first read timestamp at `readAtByMemberId[membershipId]`; its presence is the sole read-status signal and it is not replaced on repeat visits.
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
- Each in-app push card uses the stored notice title and content snapshots, overlays the current screen, and is never part of the document flow.
- Every pending card disappears from the current screen together after 5 seconds without writing `openedAt`; it is eligible to be shown again when the app is opened again.
- Only clicking a push card stores that delivery's `openedAt`, then moves to `notice-detail.html?id={noticeId}`. Opening the same notice from the ordinary notice list does not open its push delivery.
- If the `openedAt` write fails, keep the card visible, expose a storage error, and do not navigate.
- Do not use the browser Notification API or request browser notification permission.
