const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

test("comparison displays server-provided diagnostics as plain text", async ({ page }) => {
  const marker = '<b data-test="not-markup">diagnostic</b>';
  const evidence = fs.readFileSync(path.join(__dirname, "../src/v4-evidence.js"), "utf8");
  await page.route("**/v4-evidence.js", route => route.fulfill({ contentType: "text/javascript", body: evidence }));
  await page.route("**/compare", route => route.fulfill({ json: {
    baseline: { start: 0, end: 3, ranking: [], excluded: marker },
    passages: [{ start: 0, end: 3, ranking: [], excluded: marker }],
    candidate: { status: "mixed", family: marker, ranking: [] }
  } }));
  await page.goto("/experimental/v4_comparison/compare.html");
  await page.locator("#file").setInputFiles({ name: "test.wav", mimeType: "audio/wav", buffer: Buffer.from("test") });
  await page.locator("#go").click();
  await expect(page.locator("#opening")).toContainText(marker);
  await expect(page.locator("#decision")).toContainText(marker);
  await expect(page.locator("#clips")).toContainText(marker);
  await expect(page.locator('[data-test="not-markup"]')).toHaveCount(0);
  await expect(page.locator("#progress")).toHaveText("Comparison complete.");
});


test("local comparison attaches selected recording exclusively to an audio source", async ({page}) => {
  await page.goto("/experimental/v4_comparison/compare.html");
  const field = page.locator("#file");
  await field.setInputFiles({name:"sample.wav",mimeType:"audio/wav",buffer:Buffer.from("local media fixture")});
  const player = page.locator("audio#audio");
  const source = player.locator("source");
  await expect(source).toHaveAttribute("src", /^blob:/);
  expect(await player.getAttribute("src")).toBeNull();
  const first = await source.getAttribute("src");
  await field.setInputFiles({name:"replacement.wav",mimeType:"audio/wav",buffer:Buffer.from("replacement")});
  await expect(source).toHaveCount(1);
  expect(await source.getAttribute("src")).not.toBe(first);
  await field.setInputFiles([]);
  await expect(source).toHaveCount(0);
});


test("comparison rejects an invalid object URL without attaching it to media", async ({page}) => {
  await page.goto("/experimental/v4_comparison/compare.html");
  await page.evaluate(() => { URL.createObjectURL = () => "javascript:void(0)"; });
  await page.locator("#file").setInputFiles({name:"sample.wav",mimeType:"audio/wav",buffer:Buffer.from("local media fixture")});
  await expect(page.locator("audio#audio > source")).toHaveCount(0);
  await expect(page.locator("#go")).toBeDisabled();
});
