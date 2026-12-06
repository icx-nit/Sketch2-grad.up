/* MOCKUP TOOL — capture full-page screenshots via CDP */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9333;
const url = "http://localhost:5500/mockup/command-redesign.html";
const outDir = path.resolve("mockup/shots");
const widths = [
  { name: "desktop", width: 1440, mobile: false },
  { name: "tablet", width: 1024, mobile: false },
  { name: "mobile", width: 390, mobile: false }
];

fs.mkdirSync(outDir, { recursive: true });

const profile = path.join(os.tmpdir(), "mk-chrome-" + Date.now());
const proc = spawn(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--no-first-run",
  "--no-default-browser-check",
  "--remote-debugging-port=" + port,
  "--user-data-dir=" + profile,
  "about:blank"
], { stdio: "ignore" });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let version;
for (let i = 0; i < 60; i += 1) {
  try {
    version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    break;
  } catch {
    await wait(250);
  }
}
if (!version) throw new Error("Chrome did not start");

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(JSON.stringify(message.error)));
  else resolve(message.result);
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});

await send("Page.enable");
await send("Runtime.enable");

for (const view of widths) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: view.width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: view.mobile
  });
  await send("Page.navigate", { url });
  await wait(1400);
  await send("Runtime.evaluate", {
    expression: `(async () => {
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return document.readyState;
    })()`,
    awaitPromise: true
  });
  await wait(400);

  /* วัดขนาดจาก scrollHeight จริง เพราะ cssContentSize อาจค้างค่าเก่าหลังเปลี่ยน device metrics */
  const measured = await send("Runtime.evaluate", {
    expression: `JSON.stringify({
      width: document.documentElement.scrollWidth,
      height: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
      clientWidth: document.documentElement.clientWidth,
      bodyScroll: document.body.scrollWidth
    })`,
    returnByValue: true
  });
  const info = JSON.parse(measured.result.value);
  const size = { width: info.width, height: info.height };

  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 }
  });

  const file = path.join(outDir, view.name + ".png");
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  console.log(view.name, size.width + "x" + size.height, measured.result.value);
}

/* Dark mode capture (desktop) */
await send("Emulation.setDeviceMetricsOverride", {
  width: 1440,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false
});
await send("Page.navigate", { url });
await wait(1400);
await send("Runtime.evaluate", { expression: "document.getElementById('theme-toggle').click()" });
await wait(500);
await send("Runtime.evaluate", {
  expression: `(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  })()`,
  awaitPromise: true
});
const darkMeasured = await send("Runtime.evaluate", {
  expression: `JSON.stringify({
    width: document.documentElement.scrollWidth,
    height: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
  })`,
  returnByValue: true
});
const darkSize = JSON.parse(darkMeasured.result.value);
const darkShot = await send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
  clip: { x: 0, y: 0, width: darkSize.width, height: darkSize.height, scale: 1 }
});
fs.writeFileSync(path.join(outDir, "dark.png"), Buffer.from(darkShot.data, "base64"));
console.log("dark", darkSize.width + "x" + darkSize.height);

ws.close();
proc.kill();
