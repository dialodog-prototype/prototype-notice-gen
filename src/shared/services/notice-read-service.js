import { readNoticeCollection, writeNoticeCollection } from "../storage/notice-storage.js";
import { resolveNoticeAccess } from "./notice-query-service.js";

export function markNoticeRead(noticeId, memberships, now = new Date().toISOString()) {
  const latest = readNoticeCollection();
  if (!latest.ok) return { status: "load-error", message: latest.message, notices: latest.notices };

  const access = resolveNoticeAccess(latest.notices, noticeId, memberships);
  if (access.status !== "ok") return { status: access.status, message: "", notices: latest.notices };

  const { notice, membership } = access;
  if (notice.readAtByMemberId[membership.id]) {
    return { status: "already-read", message: "", notices: latest.notices, notice };
  }

  const nextNotice = {
    ...notice,
    readAtByMemberId: {
      ...notice.readAtByMemberId,
      [membership.id]: now,
    },
  };
  const nextNotices = latest.notices.map((item) => item.id === noticeId ? nextNotice : item);

  try {
    writeNoticeCollection(nextNotices);
    return { status: "read", message: "", notices: nextNotices, notice: nextNotice };
  } catch (error) {
    console.error("Failed to save notice read receipt.", error);
    return { status: "write-error", notices: latest.notices, notice };
  }
}
