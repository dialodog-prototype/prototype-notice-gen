import { readNoticeCollection, writeNoticeCollection } from "../storage/notice-storage.js";
import { resolveNoticeAccess } from "./notice-query-service.js";

export function markNoticeRead(noticeId, membership, now = new Date().toISOString()) {
  const latest = readNoticeCollection();
  if (!latest.ok) return { status: "storage-error", message: latest.message, notices: latest.notices };

  const access = resolveNoticeAccess(latest.notices, noticeId, membership);
  if (access.status !== "ok") return { status: access.status, message: "", notices: latest.notices };

  const notice = access.notice;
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
  } catch {
    return { status: "storage-error", message: "읽음 상태를 저장하지 못했습니다.", notices: latest.notices, notice };
  }
}
