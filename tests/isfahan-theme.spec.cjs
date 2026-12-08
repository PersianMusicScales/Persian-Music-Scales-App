const { test, expect } = require("@playwright/test");
test("Isfahan theme loads locally on every app surface", async ({page}) => {
  for (const path of ["/index.html","/htmls/tuner.html","/htmls/guide.html","/htmls/about.html","/htmls/offline.html","/reference/index.html","/reference/privacy.html"]) {
    await page.goto(path+"?lang=en",{waitUntil:"domcontentloaded"});
    await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--isfahan-blue").trim())).toBe("#0d4c8c");
    expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundImage)).toContain("isfahan-");
    for (const asset of ["isfahan-bud-right.webp", "isfahan-bud.webp", "isfahan-crown-wide.webp", "isfahan-crown.webp", "isfahan-footer.webp", "isfahan-footer-wide.webp", "isfahan-paper.webp", "isfahan-spray-right.webp", "isfahan-spray.webp"]) {
      const result = await page.request.get("/assets/theme/"+asset);
      expect(result.ok()).toBe(true);
    }
  }
});
test("visual theme does not change musical colors, geometry or navigation dimensions", async ({page})=>{
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  const sample=()=>page.evaluate(()=>{
    const origin=document.querySelector("#circleContainer").getBoundingClientRect();
    const read=selector=>Array.from(document.querySelectorAll(selector),el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return {x:r.x-origin.x,y:r.y-origin.y,w:r.width,h:r.height,background:s.backgroundImage,bg:s.backgroundColor,transform:s.transform};
    });
    const dimensions=selector=>read(selector).map(({x,y,w,h})=>({x,y,w,h}));
    return {circle:read("#circleContainer .outer-scale,#circleContainer .diatonic-scale,#circleContainer .line,#circleContainer .line-diatonic,#circleContainer .label,#circleContainer .dynamic-label"),
      legend:Array.from(document.querySelectorAll(".legend .color-box"),el=>getComputedStyle(el).backgroundColor),
      deck:dimensions(".play-button-container,#keySignatureButton,#playScale,#analysisComboToggle"),
      nav:Array.from(document.querySelectorAll(".bottom-nav,.bottom-nav > a"),el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})};
  });
  const themed=await sample();
  expect(themed.circle.length).toBeGreaterThan(10);
  await page.evaluate(()=>{ document.querySelector('link[href*="isfahan-blue.css"]').disabled=true; });
  const original=await sample();
  expect(themed.legend).toEqual(original.legend);
  expect(themed.nav).toEqual(original.nav);
  for (const key of ["circle","deck"]) {
    expect(themed[key].length).toBe(original[key].length);
    themed[key].forEach((value,i)=>{
      for(const field of ["x","y","w","h"]) expect(Math.abs(value[field]-original[key][i][field])).toBeLessThanOrEqual(1);
      if(key==="circle") for(const field of ["background","bg","transform"]) expect(value[field]).toBe(original[key][i][field]);
    });
  }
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


test("reference-inspired header is present and all 24 transpositions keep the layout fixed",async ({page})=>{
  test.setTimeout(120000);
  for(const size of [{width:390,height:844},{width:1280,height:850}]){
    await page.setViewportSize(size);
    await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
    for(const lang of ["en","fr","fa"]){
      await page.locator("#languageSelector").selectOption(lang);
      await page.evaluate(()=>window.scrollTo(0,0));
      const snapshot=()=>page.evaluate(()=>{
        const selectors=[".scale-controls",".scale-reference-row","#circleContainer",".play-button-container","#keySignatureButton","#playScale","#analysisComboToggle",".scale-meta"];
        return Object.fromEntries(selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]];}));
      });
      const first=await snapshot(), circle=page.locator("#circleContainer");
      const b=await circle.boundingBox();
      const names=new Set();
      for(let n=0;n<24;n++){
        await circle.click({position:{x:b.width*.75,y:b.height*.5}});
        names.add(await page.locator("#labelAtZeroAngle").textContent());
        const now=await snapshot();
        for(const s of Object.keys(first)) for(let j=0;j<4;j++) expect(Math.abs(now[s][j]-first[s][j]),s+" rotation "+n).toBeLessThanOrEqual(1);
      }
      expect(names.size).toBeGreaterThan(10);
      await expect(page.locator("body > header")).toHaveCSS("background-image",/isfahan-crown(?:-wide)?\.webp/);
      expect(await page.locator("#outerScale").evaluate(el=>getComputedStyle(el,"::before").backgroundImage)).toBe("none");
      expect(await page.locator("#diatonicScale").evaluate(el=>getComputedStyle(el,"::before").backgroundImage)).toBe("none");
    }
  }
});

test("full crown artwork is not a repeating ribbon and does not intercept interaction", async ({page}) => {
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  const header = page.locator("body > header");
  const values = await header.evaluate(el => {
    const s = getComputedStyle(el);
    return {image:s.backgroundImage,size:s.backgroundSize,repeat:s.backgroundRepeat,height:el.getBoundingClientRect().height};
  });
  expect(values.image).toMatch(/isfahan-crown(?:-wide)?\.webp/);
  expect(values.repeat.split(",")[0].trim()).toBe("no-repeat");
  expect(values.size.split(",")[0]).toContain("100%");
  expect(values.height).toBeGreaterThan(50);
  await expect(page.locator("main")).toHaveCSS("background-image",/isfahan-spray.webp/);
  const footer=await page.locator("main").evaluate(el=>{
    const s=getComputedStyle(el,"::after");return {image:s.backgroundImage,pointer:s.pointerEvents};
  });
  expect(footer.image).toMatch(/isfahan-footer(?:-wide)?\.webp/);
  expect(footer.pointer).toBe("none");
});
