const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(root,p),"utf8");
test("V4 r1 retains the original model and uses distinct release paths", () => {
  expect(read("data/v4-forest.r1.json")).toBe(read("data/v4-forest.json"));
  expect(read("src/v4-evidence.r1.js")).toBe(read("src/v4-evidence.js"));
  expect(read("src/v4-recognition.r1.worker.js")).toBe(read("src/v4-recognition.worker.js").replace('importScripts("v4-evidence.js")','importScripts("v4-evidence.r1.js")').replace('fetch("../data/v4-forest.json")','fetch("../data/v4-forest.r1.json")'));
  expect(read("src/v4-panel.js")).toContain('new Worker("src/v4-recognition.r1.worker.js")');
  for (const p of ["src/v4-recognition.r1.worker.js","src/v4-evidence.r1.js","data/v4-forest.r1.json"]) expect(read("service-worker.js")).toContain('"./'+p+'"');
});
test("old cached model cannot shadow the versioned model after offline restart", async ({ page, context }) => {
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), {timeout: 30000}).toBe(true);
  await page.evaluate(async () => { const name = (await caches.keys()).find(n => n.startsWith("persian-music-scales-v43")); const cache = await caches.open(name); await cache.put(new URL("data/v4-forest.json",location.href),new Response('{"stale":true}')); });
  await context.setOffline(true);
  await page.reload({waitUntil:"domcontentloaded"});
  const model = await page.evaluate(async () => {const r = await fetch("data/v4-forest.r1.json"); const m = await r.json(); return {format:m.format, trees:m.trees.length};});
  expect(model).toEqual({format:"kdc-v4-tree-1",trees:200});
});
