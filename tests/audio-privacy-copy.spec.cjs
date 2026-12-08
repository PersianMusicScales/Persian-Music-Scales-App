const { test, expect } = require("@playwright/test");
test("local audio disclosure links to the privacy note", async ({page}) => {
 await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
 await expect(page.locator(".project-introduction > #audioControlsPrivacy")).toContainText("Audio stays in your browser");
 await expect(page.locator(".project-reference-links + #audioControlsPrivacy")).toHaveCount(1);
 await expect(page.locator("main #audioControlsPrivacy")).toHaveCount(0);
 await expect(page.locator("#quickScaleFinderButton")).toHaveAttribute("aria-describedby","audioControlsPrivacy");
 await expect(page.locator("#uploadAudioPrivacy a")).toHaveAttribute("href","reference/privacy.html");
 await page.goto("/reference/privacy.html");
 await expect(page.locator("h1")).toHaveText("Audio privacy and analytics");
 await expect(page.locator("main")).toContainText("exact deployed tag events and payloads have not yet been verified");
});
