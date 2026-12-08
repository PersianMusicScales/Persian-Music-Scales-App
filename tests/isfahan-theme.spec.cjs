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

test("capture the actual Isfahan interface for visual review", async ({page},testInfo) => {
  const fs = require("node:fs");
  const path = require("node:path");
  const output = path.join(__dirname,"..","isfahan-review",testInfo.project.name);
  fs.mkdirSync(output,{recursive:true});
  async function capture(name) {
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:path.join(output,name+".png"),animations:"disabled",scale:"css"});
  }
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  await expect(page.locator("#circleContainer .dynamic-label").first()).toBeVisible();
  await capture("01-scales");
  await page.locator("#scaleKeyboardButton").click();
  await capture("02-one-octave");
  await page.locator("#scaleKeyboardDialog").getByRole("button",{name:"2 octaves",exact:true}).click();
  await capture("03-two-octaves");
  await page.locator("#scaleKeyboardClose").click();
  await capture("04-restored-position");
  await page.locator("#analysisComboToggle").click();
  await page.locator("#openAudioAnalyzer").click();
  await expect(page.locator("#audioAnalyzerDrawer")).toHaveAttribute("aria-hidden","false");
  await capture("05-analyzer");
  for (const [file,name] of [["tuner","06-tuner"],["guide","07-guide"],["about","08-about"]]) {
    await page.goto("/htmls/"+file+".html?lang=en",{waitUntil:"domcontentloaded"});
    await capture(name);
  }
  await page.goto("/index.html?lang=fa",{waitUntil:"domcontentloaded"});
  await expect(page.locator("html")).toHaveAttribute("lang","fa");
  await capture("09-persian");
  await page.goto("/reference/index.html?lang=en",{waitUntil:"domcontentloaded"});
  await capture("10-reference");
});
