import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9229;
const baseUrl = "http://127.0.0.1:8765/prototype-notice-gen/public/index.html";
const outputDirectory = resolve("outputs");
mkdirSync(outputDirectory, { recursive: true });

const browser = spawn(chromePath, [
  "--headless=new",
  "--disable-gpu",
  "--disable-cache",
  "--hide-scrollbars",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${resolve(`outputs/browser-profile-${process.pid}`)}`,
  "about:blank",
], { stdio: "ignore" });

const wait = (milliseconds) => new Promise((resolveWait) => setTimeout(resolveWait, milliseconds));

async function retryJson(url, options = {}) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response.json();
    } catch { /* Chrome may still be starting. */ }
    await wait(100);
  }
  throw new Error(`Unable to connect to ${url}`);
}

let socket;
let sequence = 0;
const pending = new Map();

function command(method, params = {}) {
  sequence += 1;
  const id = sequence;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolveCommand, rejectCommand) => pending.set(id, { resolveCommand, rejectCommand }));
}

async function evaluate(expression) {
  const result = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
}

async function screenshot(name) {
  const result = await command("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(resolve(outputDirectory, name), Buffer.from(result.data, "base64"));
}

async function navigate(url) {
  await command("Page.navigate", { url });
  await wait(500);
}

try {
  await retryJson(`http://127.0.0.1:${port}/json/version`);
  const target = await retryJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: "PUT" });
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener("open", resolveOpen, { once: true });
    socket.addEventListener("error", rejectOpen, { once: true });
  });
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const request = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) request.rejectCommand(new Error(message.error.message));
    else request.resolveCommand(message.result);
  });

  await command("Page.enable");
  await command("Runtime.enable");
  await command("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await wait(400);
  await screenshot("news-home-empty.png");
  const emptyEvidence = await evaluate(`({
    screen: document.querySelector('[data-screen]')?.dataset.screen,
    empty: document.querySelector('[data-area="noticeEmptyState"]')?.dataset.state
  })`);

  const photo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='600' height='400' fill='%23ddd'/%3E%3Ctext x='300' y='210' text-anchor='middle' font-size='36'%3E공지 사진%3C/text%3E%3C/svg%3E";
  const fixture = [{
    id: "browser-qa-notice",
    title: "9월 운영 안내",
    content: "이번 달 운영 일정을 안내드립니다. 자세한 내용은 공지 본문을 확인해 주세요.",
    photos: [{ name: "운영 안내", previewUrl: photo }],
    status: "sent",
    businessId: "default-business-1",
    businessName: "T홍준 유치원",
    recipientMemberIds: ["default-member-1"],
    readAtByMemberId: {},
    createdAt: "2026-09-18T00:00:00.000Z",
    updatedAt: "2026-09-18T00:00:00.000Z",
  }];
  await evaluate(`localStorage.setItem("prototype-notice-biz:notices", ${JSON.stringify(JSON.stringify(fixture))})`);
  const pushFixture = [
    {
      id: "browser-qa-push-old",
      notificationType: "notice",
      recipientId: "default-member-1",
      title: "이전 공지 알림",
      body: "먼저 도착한 공지 내용입니다.",
      metadata: { noticeId: "browser-qa-notice" },
      sentAt: "2026-09-18T01:00:00.000Z",
      displayedAt: "2026-09-18T01:05:00.000Z",
      openedAt: null,
    },
    {
      id: "browser-qa-push-new",
      notificationType: "notice",
      recipientId: "default-member-1",
      title: "최신 공지 알림",
      body: "나중에 도착한 공지 내용입니다.",
      metadata: { noticeId: "browser-qa-notice" },
      sentAt: "2026-09-18T02:00:00.000Z",
      displayedAt: null,
      openedAt: null,
    },
  ];
  await evaluate(`localStorage.setItem("prototype-notice-biz:notice-push-notifications", ${JSON.stringify(JSON.stringify(pushFixture))})`);
  await navigate(baseUrl);
  await screenshot("news-home.png");

  const homeEvidence = await evaluate(`({
    screen: document.querySelector('[data-screen]')?.dataset.screen,
    platform: document.querySelector('[data-screen]')?.dataset.platform,
    noticeCount: document.querySelectorAll('[data-entity="notice"]').length,
    noticeState: document.querySelector('[data-entity="notice"]')?.dataset.state,
    coverPhoto: document.querySelector('[data-area="noticeCoverPhoto"]')?.dataset.entityId,
    unreadBadge: document.querySelector('[data-area="unreadNoticeBadge"]')?.textContent,
    headerUnreadBadge: document.querySelector('[data-area="unreadNoticeHeaderBadge"]')?.textContent,
    pushCount: document.querySelectorAll('[data-entity="noticePushNotification"]').length,
    pushOrder: [...document.querySelectorAll('[data-area="noticePushTitle"]')].map((node) => node.textContent)
  })`);
  await wait(5100);
  await screenshot("news-home-after-push-timeout.png");
  const pushTimeoutEvidence = await evaluate(`({
    visiblePushCount: document.querySelectorAll('[data-entity="noticePushNotification"]').length,
    unopenedPushCount: JSON.parse(localStorage.getItem("prototype-notice-biz:notice-push-notifications"))
      .filter((record) => record.openedAt === null).length
  })`);
  await navigate(baseUrl);
  await evaluate(`document.querySelector('[data-entity-id="browser-qa-push-new"]').click()`);
  await wait(500);
  const pushDetailEvidence = await evaluate(`({
    screen: document.querySelector('[data-screen]')?.dataset.screen,
    openedAt: JSON.parse(localStorage.getItem("prototype-notice-biz:notice-push-notifications"))
      .find((record) => record.id === "browser-qa-push-new")?.openedAt
  })`);
  await navigate(baseUrl);
  await screenshot("news-home-after-push-click.png");
  const pushAfterClickEvidence = await evaluate(`({
    pushCount: document.querySelectorAll('[data-entity="noticePushNotification"]').length,
    remainingPushId: document.querySelector('[data-entity="noticePushNotification"]')?.dataset.entityId
  })`);
  await evaluate(`document.querySelector('[data-action="toggle-news-type-menu"]').click()`);
  await wait(100);
  await screenshot("news-type-menu.png");
  const menuEvidence = await evaluate(`({
    menu: document.querySelector('[data-area="newsTypeMenu"]')?.dataset.state,
    unavailable: document.querySelector('[data-area="newsTypeMenu"] [data-state="unavailable"]')?.textContent,
    active: document.querySelector('[data-area="newsTypeMenu"] [data-state="active"]')?.textContent,
    unreadBadge: document.querySelector('[data-area="unreadNoticeMenuBadge"]')?.textContent
  })`);
  await evaluate(`document.querySelector('[data-action="select-news-home"]').click()`);
  await wait(100);
  await evaluate(`document.querySelector('[data-action="open-notice-detail"]').click()`);
  await wait(500);
  await screenshot("notice-detail.png");

  const detailEvidence = await evaluate(`({
    screen: document.querySelector('[data-screen]')?.dataset.screen,
    parent: document.querySelector('[data-screen]')?.dataset.parentScreen,
    readAt: JSON.parse(localStorage.getItem("prototype-notice-biz:notices"))[0].readAtByMemberId["default-member-1"]
  })`);
  await evaluate(`document.querySelector('[data-action="open-notice-photo-viewer"]').click()`);
  await wait(250);
  await screenshot("photo-viewer.png");
  const viewerEvidence = await evaluate(`({
    modal: document.querySelector('[data-modal]')?.dataset.modal,
    host: document.querySelector('[data-modal]')?.dataset.hostScreen,
    platform: document.querySelector('[data-modal]')?.dataset.platform
  })`);

  console.log(JSON.stringify({ emptyEvidence, homeEvidence, pushTimeoutEvidence, pushDetailEvidence, pushAfterClickEvidence, menuEvidence, detailEvidence, viewerEvidence }, null, 2));
} finally {
  socket?.close();
  browser.kill();
}
