import { DEFAULT_BUSINESS } from "../constants/default-guardian.js";

export const NOTICE_STORAGE_KEY = "prototype-notice-biz:notices";

export function normalizeNotice(record) {
  const { readMemberIds: _readMemberIds, ...notice } = record;
  return {
    ...notice,
    businessId: record.businessId || DEFAULT_BUSINESS.id,
    businessName: record.businessName || DEFAULT_BUSINESS.name,
    status: record.status || (record.scheduledAt ? "scheduled" : "sent"),
    photos: Array.isArray(record.photos) ? record.photos : [],
    recipientMemberIds: Array.isArray(record.recipientMemberIds) ? record.recipientMemberIds : [],
    readAtByMemberId: record.readAtByMemberId && typeof record.readAtByMemberId === "object"
      ? { ...record.readAtByMemberId }
      : {},
  };
}

export function readNoticeCollection() {
  try {
    const raw = window.localStorage.getItem(NOTICE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) {
      return { ok: false, notices: [], message: "공지사항을 불러오지 못했습니다." };
    }
    return { ok: true, notices: parsed.filter((record) => record && typeof record === "object").map(normalizeNotice), message: "" };
  } catch {
    return { ok: false, notices: [], message: "공지사항을 불러오지 못했습니다." };
  }
}

export function writeNoticeCollection(notices) {
  window.localStorage.setItem(NOTICE_STORAGE_KEY, JSON.stringify(notices));
}
