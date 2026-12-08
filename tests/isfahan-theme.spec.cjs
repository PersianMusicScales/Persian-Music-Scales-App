const { test, expect } = require("@playwright/test");
test("Isfahan theme loads locally on every app surface", async ({page}) => {
  for (const path of ["/index.html","/htmls/tuner.html","/htmls/guide.html","/htmls/about.html","/htmls/offline.html","/reference/index.html","/reference/privacy.html"]) {
    await page.goto(path+"?lang=en",{waitUntil:"domcontentloaded"});
    await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--isfahan-blue").trim())).toBe("#165681");
    expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundImage)).toContain("isfahan-");
    for (const asset of ["isfahan-tile.svg","isfahan-arch.svg","isfahan-spray-left.svg","isfahan-spray-right.svg","isfahan-edge.svg"]) {
      const result = await page.request.get("/assets/theme/"+asset);
      expect(result.ok()).toBe(true);
    }
  }
});
test("visual theme does not change musical colors, geometry or navigation dimensions", async ({page})=>{
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  const sample=()=>page.evaluate(()=>{
    const read=selector=>Array.from(document.querySelectorAll(selector),el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return {x:r.x,y:r.y,w:r.width,h:r.height,background:s.backgroundImage,bg:s.backgroundColor,transform:s.transform};
    });
    const dimensions=selector=>read(selector).map(({x,y,w,h})=>({x,y,w,h}));
    return {circle:read("#circleContainer .outer-scale,#circleContainer .diatonic-scale,#circleContainer .line,#circleContainer .line-diatonic,#circleContainer .label,#circleContainer .dynamic-label,.legend .color-box"),
      deck:dimensions(".play-button-container,#keySignatureButton,#playScale,#analysisComboToggle,.bottom-nav,.bottom-nav > a")};
  });
  const themed=await sample();
  expect(themed.circle.length).toBeGreaterThan(10);
  await page.evaluate(()=>{ document.querySelector('link[href*="isfahan-blue.css"]').disabled=true; });
  const original=await sample();
  expect(themed).toEqual(original);
  await page.evaluate(()=>{ document.querySelector('link[href*="isfahan-blue.css"]').disabled=false; });
  await page.locator("#scaleKeyboardButton").click();
  await expect(page.locator("#scaleKeyboardDialog")).toBeVisible();
  await page.locator("#scaleKeyboardDialog").getByRole("button",{name:"2 octaves",exact:true}).click();
  await expect(page.locator(".scale-piano-key")).toHaveCount(15);
  await page.locator("#scaleKeyboardClose").click();
  await expect(page.locator("#scaleKeyboardDialog")).toBeHidden();
  await page.locator("#analysisComboToggle").click();
  await page.locator("#openAudioAnalyzer").click();
  await expect(page.locator("#audioAnalyzerDrawer")).toHaveAttribute("aria-hidden","false");
  await page.locator("#closeAudioAnalyzer").click();
  await expect(page.locator("#audioAnalyzerDrawer")).toHaveAttribute("aria-hidden","true");
});
