import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9335;
const url = "http://localhost:5500/mockup/command-redesign.html";
const profile = path.join(os.tmpdir(), "mk-chrome-test-" + Date.now());
const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=" + port, "--user-data-dir=" + profile, "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 60; i++) { try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await wait(250); } }
const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map(); const errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.text || "exception");
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(m.params.entry.text);
  if (!m.id || !pending.has(m.id)) return;
  const p = pending.get(m.id); pending.delete(m.id);
  m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
};

await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url });
await wait(1400);

const snap = () => evalJs(`JSON.stringify({
  rows: document.querySelectorAll('.mk-row').length,
  info: document.getElementById('page-info').textContent,
  chips: [...document.querySelectorAll('.mk-chip__count')].map(n => n.textContent),
  stops: [...document.querySelectorAll('.mk-stop__count')].map(n => n.textContent),
  pressed: [...document.querySelectorAll('.mk-chip')].find(n => n.getAttribute('aria-pressed') === 'true')?.dataset.filter,
  year: document.getElementById('year-select').value,
  theme: document.documentElement.dataset.theme,
  suggest: document.getElementById('search-suggest').hidden ? 0 : document.querySelectorAll('#search-suggest li').length
})`);

console.log("initial", await snap());

await evalJs(`document.querySelector('.mk-chip[data-filter="0"]').click()`);
await wait(200);
console.log("filter board", await snap());

await evalJs(`(() => { const s = document.getElementById('year-select'); s.value = '2569'; s.dispatchEvent(new Event('change', {bubbles:true})); })()`);
await wait(200);
console.log("year 2569", await snap());

await evalJs(`(() => { const i = document.getElementById('search-input'); i.value = '2569'; i.dispatchEvent(new Event('input', {bubbles:true})); })()`);
await wait(200);
console.log("search 2569", await snap());

await evalJs(`(() => { const i = document.getElementById('search-input'); i.value = ''; i.dispatchEvent(new Event('input', {bubbles:true})); })()`);
await wait(200);
await evalJs(`document.querySelector('.mk-chip[data-filter="all"]').click()`);
await wait(200);
await evalJs(`(() => { const s = document.getElementById('year-select'); s.value = 'all'; s.dispatchEvent(new Event('change', {bubbles:true})); })()`);
await wait(200);
await evalJs(`[...document.querySelectorAll('.mk-page')].find(b => b.textContent === '2')?.click()`);
await wait(300);
console.log("page 2", await snap());

await evalJs(`document.querySelector('.mk-stop[data-filter="1"]').click()`);
await wait(800);
console.log("category special", await snap());

await evalJs(`document.getElementById('theme-toggle').click()`);
await wait(300);
const themeInfo = await evalJs(`JSON.stringify({
  theme: document.documentElement.dataset.theme,
  panelBg: getComputedStyle(document.querySelector('.mk-panel')).backgroundColor,
  bodyBg: getComputedStyle(document.body).backgroundColor,
  rowColor: getComputedStyle(document.querySelector('.mk-row__title')).color
})`);
console.log("dark", themeInfo);

await evalJs(`document.getElementById('header-search').click()`);
await wait(400);
console.log("header search focus", await evalJs(`document.activeElement.id`));

/* Mobile menu */
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url });
await wait(1200);
await evalJs(`document.getElementById('menu-toggle').click()`);
await wait(200);
console.log("mobile menu open", await evalJs(`JSON.stringify({
  hidden: document.getElementById('mobile-nav').hidden,
  expanded: document.getElementById('menu-toggle').getAttribute('aria-expanded'),
  display: getComputedStyle(document.getElementById('mobile-nav')).display
})`));
await evalJs(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
await wait(200);
console.log("mobile menu closed", await evalJs(`JSON.stringify({
  hidden: document.getElementById('mobile-nav').hidden,
  expanded: document.getElementById('menu-toggle').getAttribute('aria-expanded')
})`));

const overflow390 = await evalJs(`JSON.stringify({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth
})`);
console.log("mobile width", overflow390);

const pdfHref = await evalJs(`document.querySelector('.mk-row .mk-btn').getAttribute('href')`);
const pdfUrl = new URL(pdfHref, url).href;
const pdfStatus = (await fetch(pdfUrl)).status;
console.log("pdf", pdfHref, pdfStatus);

console.log("errors", JSON.stringify(errors));

ws.close(); proc.kill();
