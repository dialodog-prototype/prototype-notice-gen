import { DEFAULT_BUSINESS } from "../constants/default-guardian.js";
import { UNKNOWN_NOTICE_ERROR } from "../constants/notice-messages.js";

export const NOTICE_STORAGE_KEY = "prototype-notice-biz:notices";

export function normalizeNotice(record) {
  const { readMemberIds: _readMemberIds, ...notice } = record;
  const businessId = record.businessId || DEFAULT_BUSINESS.id;
  return {
    ...notice,
    businessId,
    businessName: record.businessName || (businessId === DEFAULT_BUSINESS.id ? DEFAULT_BUSINESS.name : ""),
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
      return { ok: false, notices: [], message: UNKNOWN_NOTICE_ERROR };
    }
    return { ok: true, notices: parsed.filter((record) => record && typeof record === "object").map(normalizeNotice), message: "" };
  } catch {
    return { ok: false, notices: [], message: UNKNOWN_NOTICE_ERROR };
  }
}

export function writeNoticeCollection(notices) {
  window.localStorage.setItem(NOTICE_STORAGE_KEY, JSON.stringify(notices));
}
