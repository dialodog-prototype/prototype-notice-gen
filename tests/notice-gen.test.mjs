import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  DEFAULT_BUSINESS,
  DEFAULT_GUARDIAN,
  getMembership,
} from "../src/shared/constants/default-guardian.js";
import {
  canMembershipReadNotice,
  isNoticeRead,
  listVisibleNotices,
  resolveNoticeAccess,
} from "../src/shared/services/notice-query-service.js";
import { markNoticeRead } from "../src/shared/services/notice-read-service.js";
import { NOTICE_STORAGE_KEY } from "../src/shared/storage/notice-storage.js";
import {
  NOTICE_PUSH_STORAGE_KEY,
  listPendingNoticePushNotifications,
  markNoticePushOpened,
  readNoticePushNotifications,
} from "../src/shared/storage/notice-push-storage.js";
import { createNoticeState } from "../src/features/notice/notice-state.js";

const memory = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  },
  location: { assign: (value) => { window.destination = value; } },
  focus: () => { window.focused = true; },
};

const membership = getMembership(DEFAULT_GUARDIAN, "default-member-1");
const notice = (overrides = {}) => ({
  id: "notice-1",
  title: "공지",
  content: "내용",
  photos: [],
  status: "sent",
  businessId: DEFAULT_BUSINESS.id,
  businessName: DEFAULT_BUSINESS.name,
  recipientMemberIds: [membership.id],
  readAtByMemberId: {},
  createdAt: "2026-09-18T00:00:00.000Z",
  updatedAt: "2026-09-18T00:00:00.000Z",
  ...overrides,
});

test("all JavaScript imports and HTML entrypoint assets resolve", () => {
  const walk = (directory) => readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => entry.isDirectory() ? walk(resolve(directory, entry.name)) : [resolve(directory, entry.name)]);
  for (const file of [...walk("src"), ...walk("public")]) {
    const source = readFileSync(file, "utf8");
    const references = file.endsWith(".js")
      ? [...source.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)]
      : file.endsWith(".html")
        ? [...source.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
        : [];
    for (const match of references) {
      if (match[1].startsWith(".")) assert.ok(existsSync(resolve(dirname(file), match[1])), `${file}: ${match[1]}`);
    }
  }
});

test("active membership scopes notices by business and recipient", () => {
  const otherMembership = { ...membership, id: "other-member", businessId: "business-2" };
  const records = [
    notice(),
    notice({ id: "notice-other-business", businessId: "business-2", recipientMemberIds: [otherMembership.id] }),
    notice({ id: "notice-other-recipient", recipientMemberIds: ["default-member-2"] }),
    notice({ id: "notice-draft", status: "draft" }),
  ];
  assert.deepEqual(listVisibleNotices(records, membership).map((item) => item.id), ["notice-1"]);
  assert.deepEqual(listVisibleNotices(records, otherMembership).map((item) => item.id), ["notice-other-business"]);
  assert.equal(canMembershipReadNotice(records[2], membership), false);
  assert.equal(resolveNoticeAccess(records, "notice-other-business", membership).status, "forbidden");
});

test("business-wide legacy notice remains visible after normalization", () => {
  const record = notice({ recipientMemberIds: [] });
  assert.equal(canMembershipReadNotice(record, membership), true);
});

test("opening detail rereads latest data and writes the first read only once", () => {
  memory.clear();
  memory.set(NOTICE_STORAGE_KEY, JSON.stringify([notice()]));
  const renderedVersion = notice({ title: "오래된 제목" });
  const first = markNoticeRead("notice-1", membership, "2026-09-18T01:00:00.000Z");
  assert.equal(first.status, "read");
  assert.equal(first.notice.title, "공지");
  assert.notEqual(first.notice.title, renderedVersion.title);
  assert.equal(isNoticeRead(first.notice, membership.id), true);
  assert.equal("readMemberIds" in first.notice, false);
  assert.equal(first.notice.readAtByMemberId[membership.id], "2026-09-18T01:00:00.000Z");
  assert.equal(first.notice.updatedAt, "2026-09-18T00:00:00.000Z");

  const second = markNoticeRead("notice-1", membership, "2026-09-18T02:00:00.000Z");
  assert.equal(second.status, "already-read");
  assert.equal(isNoticeRead(second.notice, membership.id), true);
  assert.equal(second.notice.readAtByMemberId[membership.id], "2026-09-18T01:00:00.000Z");
});

test("inaccessible notice is never mutated", () => {
  memory.clear();
  const hidden = notice({ businessId: "business-2", recipientMemberIds: [membership.id] });
  memory.set(NOTICE_STORAGE_KEY, JSON.stringify([hidden]));
  const result = markNoticeRead(hidden.id, membership);
  assert.equal(result.status, "forbidden");
  assert.deepEqual(JSON.parse(memory.get(NOTICE_STORAGE_KEY))[0].readAtByMemberId, {});
});

test("malformed shared storage returns an observable failure", () => {
  memory.clear();
  memory.set(NOTICE_STORAGE_KEY, "not-json");
  const result = markNoticeRead("notice-1", membership);
  assert.equal(result.status, "storage-error");
  assert.match(result.message, /불러오지 못했습니다/);
});

test("all unopened push notifications stack newest first regardless of displayedAt", () => {
  memory.clear();
  memory.set(NOTICE_PUSH_STORAGE_KEY, JSON.stringify([
    {
      id: "push-old",
      notificationType: "notice",
      recipientId: membership.id,
      sentAt: "2026-09-18T01:00:00.000Z",
      displayedAt: "2026-09-18T01:05:00.000Z",
      openedAt: null,
    },
    {
      id: "push-new",
      notificationType: "notice",
      recipientId: membership.id,
      sentAt: "2026-09-18T02:00:00.000Z",
      displayedAt: null,
      openedAt: null,
    },
    {
      id: "push-opened",
      notificationType: "notice",
      recipientId: membership.id,
      sentAt: "2026-09-18T03:00:00.000Z",
      openedAt: "2026-09-18T03:05:00.000Z",
    },
  ]));
  assert.deepEqual(
    listPendingNoticePushNotifications(membership.id).notifications.map((item) => item.id),
    ["push-new", "push-old"],
  );
});

test("only the clicked push is removed after its openedAt mutation succeeds", () => {
  memory.clear();
  memory.set(NOTICE_PUSH_STORAGE_KEY, JSON.stringify([
    { id: "push-1", notificationType: "notice", recipientId: membership.id, sentAt: "2026-09-18T01:00:00.000Z", openedAt: null },
    { id: "push-2", notificationType: "notice", recipientId: membership.id, sentAt: "2026-09-18T02:00:00.000Z", openedAt: null },
  ]));
  const opened = markNoticePushOpened("push-1", "2026-09-18T03:00:00.000Z");
  assert.equal(opened.ok, true);
  assert.equal(opened.notification.openedAt, "2026-09-18T03:00:00.000Z");
  assert.deepEqual(listPendingNoticePushNotifications(membership.id).notifications.map((item) => item.id), ["push-2"]);
  assert.equal(readNoticePushNotifications().notifications.find((item) => item.id === "push-2").openedAt, null);
  assert.equal(markNoticePushOpened("missing").ok, false);
});

test("dismissing the five-second push overlay keeps every delivery unopened", () => {
  memory.clear();
  memory.set(NOTICE_PUSH_STORAGE_KEY, JSON.stringify([
    { id: "push-transient", notificationType: "notice", recipientId: membership.id, sentAt: "2026-09-18T02:00:00.000Z", openedAt: null },
  ]));
  const state = createNoticeState();
  assert.equal(state.visiblePushNotifications.length, 1);
  state.dismissVisiblePushNotifications();
  assert.equal(state.visiblePushNotifications.length, 0);
  assert.equal(readNoticePushNotifications().notifications[0].openedAt, null);
});

test("screen and overlay evidence is declared in implementation", () => {
  const renderer = readFileSync(resolve("src/features/notice/notice-renderer.js"), "utf8");
  const home = readFileSync(resolve("public/index.html"), "utf8");
  const detail = readFileSync(resolve("public/notice-detail.html"), "utf8");
  assert.match(home, /data-area="appRoot"/);
  assert.doesNotMatch(home, /data-screen=/);
  assert.match(detail, /<title>공지 상세<\/title>/);
  assert.match(renderer, /dataScreen: "news-home"/);
  assert.match(renderer, /dataScreen: "notice-detail"/);
  assert.match(renderer, /dataParentScreen: "news-home"/);
  assert.match(renderer, /dataModal: "notice-photo-viewer"/);
  assert.match(renderer, /dataHostScreen: "notice-detail"/);
  assert.match(renderer, /dataPlatform: "app"/);
  assert.match(renderer, /dataArea: "noticePushOverlay"/);
  assert.match(renderer, /action\(null, "open-notice-push"/);
  assert.match(renderer, /dataEntity: "noticePushNotification"/);
  assert.match(renderer, /\}, 5000\)/);
  const platform = readFileSync(resolve("src/platforms/index.js"), "utf8");
  assert.doesNotMatch(platform, /\bNotification\b|requestPermission|pushPermission/);
});
