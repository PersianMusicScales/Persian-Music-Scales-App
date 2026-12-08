const { test, expect } = require("@playwright/test");
test("recognition score and V4 explanatory copy are localized", async ({page}) => {
  await page.goto("/index.html?lang=en", {waitUntil:"domcontentloaded"});
  await expect(page.locator("#matchScoreHelp")).toContainText("not a calibrated probability");
  await expect(page.locator('[data-analyzer-text="v4RelationHelp"]')).toContainText("separate mode model");
  await page.locator("#languageSelector").selectOption("fr", {force:true});
  await expect(page.locator("#matchScoreHelp")).toContainText("probabilité étalonnée");
  await page.locator("#languageSelector").selectOption("fa", {force:true});
  await expect(page.locator("#matchScoreHelp")).toContainText("احتمال");
});
