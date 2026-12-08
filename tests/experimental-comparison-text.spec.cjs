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
