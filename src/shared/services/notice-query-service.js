export function canMembershipReadNotice(notice, membership) {
  if (!notice || !membership || notice.status !== "sent") return false;
  if (notice.businessId !== membership.businessId) return false;
  return !notice.recipientMemberIds.length || notice.recipientMemberIds.includes(membership.id);
}

function registrationTime(notice) {
  const time = Date.parse(notice.createdAt);
  return Number.isFinite(time) ? time : null;
}

export function listVisibleNotices(notices, membership, keyword = "") {
  const query = keyword.trim().toLocaleLowerCase("ko-KR");
  return notices
    .filter((notice) => canMembershipReadNotice(notice, membership))
    .filter((notice) => !query || [notice.title, notice.content]
      .some((value) => String(value || "").toLocaleLowerCase("ko-KR").includes(query)))
    .sort((left, right) => (registrationTime(right) ?? Number.MIN_SAFE_INTEGER)
      - (registrationTime(left) ?? Number.MIN_SAFE_INTEGER));
}

export function resolveNoticeAccess(notices, noticeId, membership) {
  const notice = notices.find((item) => item.id === noticeId);
  if (!notice) return { status: "not-found", notice: null };
  if (!canMembershipReadNotice(notice, membership)) return { status: "forbidden", notice: null };
  return { status: "ok", notice };
}

export function findLatestUnreadNotice(notices, membership) {
  return listVisibleNotices(notices, membership)
    .find((notice) => !isNoticeRead(notice, membership)) ?? null;
}

export function isNoticeRead(notice, membership) {
  if (!membership) return false;
  if (notice.readAtByMemberId?.[membership.id]) return true;

  const registeredAt = registrationTime(notice);
  const connectionDayStart = Date.parse(`${membership.connectedOn}T00:00:00+09:00`);
  return registeredAt !== null && registeredAt < connectionDayStart;
}

export function countUnreadNotices(notices, membership) {
  return notices.filter((notice) =>
    canMembershipReadNotice(notice, membership) && !isNoticeRead(notice, membership)).length;
}
