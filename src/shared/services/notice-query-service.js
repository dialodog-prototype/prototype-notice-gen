export function canMembershipReadNotice(notice, membership) {
  if (!notice || !membership || notice.status !== "sent") return false;
  if (notice.businessId !== membership.businessId) return false;
  return !notice.recipientMemberIds.length || notice.recipientMemberIds.includes(membership.id);
}

export function listVisibleNotices(notices, membership) {
  return notices
    .filter((notice) => canMembershipReadNotice(notice, membership))
    .sort((left, right) => Date.parse(right.sentAt || right.createdAt || 0) - Date.parse(left.sentAt || left.createdAt || 0));
}

export function resolveNoticeAccess(notices, noticeId, membership) {
  const notice = notices.find((item) => item.id === noticeId);
  if (!notice) return { status: "not-found", notice: null };
  if (!canMembershipReadNotice(notice, membership)) return { status: "forbidden", notice: null };
  return { status: "ok", notice };
}

export function isNoticeRead(notice, membershipId) {
  return Boolean(notice.readAtByMemberId?.[membershipId]);
}
