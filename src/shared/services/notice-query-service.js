import { dateFromKey } from "../utils/calendar-date.js";

export function canMembershipReadNotice(notice, membership) {
  if (!notice || !membership || notice.status !== "sent") return false;
  if (notice.businessId !== membership.businessId) return false;
  return !notice.recipientMemberIds.length
    || notice.recipientMemberIds.includes(membership.id)
    || wasRegisteredBeforeConnection(notice, membership);
}

export function findNoticeMembership(notice, memberships) {
  return memberships.find((membership) => canMembershipReadNotice(notice, membership)) ?? null;
}

export function registrationTime(notice) {
  const time = Date.parse(notice.createdAt);
  return Number.isFinite(time) ? Math.floor(time / 1000) * 1000 : null;
}

function wasRegisteredBeforeConnection(notice, membership) {
  const registeredAt = registrationTime(notice);
  if (registeredAt === null || !dateFromKey(membership.connectedOn)) return false;
  const connectionDayStart = Date.parse(`${membership.connectedOn}T00:00:00+09:00`);
  return registeredAt < connectionDayStart;
}

export function listVisibleNotices(notices, memberships, keyword = "") {
  const query = keyword.trim().toLocaleLowerCase("ko-KR");
  return notices
    .filter((notice) => findNoticeMembership(notice, memberships))
    .filter((notice) => !query || [notice.title, notice.content]
      .some((value) => String(value || "").toLocaleLowerCase("ko-KR").includes(query)))
    // The business prototype prepends new notices. Preserve that order for registrations in the same second.
    .sort((left, right) => (registrationTime(right) ?? Number.MIN_SAFE_INTEGER)
      - (registrationTime(left) ?? Number.MIN_SAFE_INTEGER));
}

export function resolveNoticeAccess(notices, noticeId, memberships) {
  const notice = notices.find((item) => item.id === noticeId);
  if (!notice) return { status: "not-found", notice: null };
  const membership = findNoticeMembership(notice, memberships);
  if (!membership) return { status: "forbidden", notice: null };
  return { status: "ok", notice, membership };
}

export function findLatestUnreadNotice(notices, memberships) {
  return listVisibleNotices(notices, memberships)
    .find((notice) => !isNoticeRead(notice, findNoticeMembership(notice, memberships))) ?? null;
}

export function isNoticeRead(notice, membership) {
  if (!membership) return false;
  if (notice.readAtByMemberId?.[membership.id]) return true;

  return wasRegisteredBeforeConnection(notice, membership);
}

export function countUnreadNotices(notices, memberships) {
  return notices.filter((notice) => {
    const membership = findNoticeMembership(notice, memberships);
    return membership && !isNoticeRead(notice, membership);
  }).length;
}
