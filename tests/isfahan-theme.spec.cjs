const { test, expect } = require("@playwright/test");
test("Isfahan theme loads locally on every app surface", async ({page}) => {
  for (const path of ["/index.html","/htmls/tuner.html","/htmls/guide.html","/htmls/about.html","/htmls/offline.html","/reference/index.html","/reference/privacy.html"]) {
    await page.goto(path+"?lang=en",{waitUntil:"domcontentloaded"});
    await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--isfahan-blue").trim())).toBe("#0d4c8c");
    expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundImage)).toContain("isfahan-");
    for (const asset of ["isfahan-katibeh-fine.svg", "isfahan-katibeh-mobile-fine.svg", "isfahan-katibeh-wing-fine.svg", "isfahan-arabesque-fine.svg", "isfahan-bud-right-v2.svg", "isfahan-bud-v2.svg", "isfahan-crown-wide-v2.svg", "isfahan-crown-v2.svg", "isfahan-footer-v2.svg", "isfahan-footer-wide-v2.svg", "isfahan-paper.webp", "isfahan-spray-right-v2.svg", "isfahan-spray-v2.svg"]) {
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
      await expect(page.locator("body > header")).toHaveCSS("background-image",/isfahan-katibeh(?:-mobile)?-fine\.svg/);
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
  expect(values.image).toMatch(/isfahan-katibeh(?:-mobile)?-fine\.svg/);
  expect(values.repeat.split(",")[0].trim()).toBe("no-repeat");
  expect(values.size.split(",")[0]).not.toBe("auto");
  expect(values.height).toBeGreaterThan(50);
  await expect(page.locator("main")).toHaveCSS("background-image",/isfahan-spray-v2\.svg/);
  const footer=await page.locator("main").evaluate(el=>{
    const s=getComputedStyle(el,"::after");return {image:s.backgroundImage,pointer:s.pointerEvents};
  });
  expect(footer.image).toMatch(/isfahan-footer(?:-wide)?-v2\.svg/);
  expect(footer.pointer).toBe("none");
});

test("capture matched baseline and candidate at requested display sizes", async ({browser}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "dedicated comparison capture");
  test.setTimeout(360000);
  const fs = require("node:fs");
  const path = require("node:path");
  const baseline = fs.readFileSync(path.join(__dirname, "fixtures", "isfahan-blue-baseline.css"), "utf8");
  const dir = path.join(__dirname, "..", "isfahan-review", "matched-comparison");
  fs.mkdirSync(dir,{recursive:true});
  for (const [name,width,height,dpr] of [["desktop",1440,960,1],["phone",390,844,1],["phone-3x",390,844,3],["narrow",320,844,1],["wide",1920,1080,1]]) {
    for (const lang of ["en","fa"]) {
      let beforeGeometry;
      for (const variant of ["before","after"]) {
        const context=await browser.newContext({baseURL:"http://127.0.0.1:4173",viewport:{width,height},deviceScaleFactor:dpr,serviceWorkers:"block",isMobile:width<=390,hasTouch:width<=390});
        try {
          const page=await context.newPage();
          if(variant==="before") await page.route("**/csss/isfahan-blue.css", route=>route.fulfill({contentType:"text/css",body:baseline}));
          await page.goto("/index.html?lang="+lang,{waitUntil:"domcontentloaded"});
          await expect(page.locator("#circleContainer .dynamic-label").first()).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute("lang",lang);
          await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0);await Promise.all([...document.querySelectorAll("header, main")].flatMap(el=>[getComputedStyle(el).backgroundImage,getComputedStyle(el,"::after").backgroundImage]).flatMap(value=>[...value.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(match=>new Promise((resolve,reject)=>{const i=new Image();i.onload=resolve;i.onerror=reject;i.src=match[1]}))));});
          const geometry=await page.evaluate(()=>Object.fromEntries(["#circleContainer",".scale-controls",".scale-reference-row",".play-button-container",".bottom-nav"].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]]})));
          if(variant==="before")beforeGeometry=geometry;
          else for(const [selector,values] of Object.entries(geometry))values.forEach((value,i)=>{
            // Header height deliberately changed; compare workspace geometry relative to the circle.
            const before=beforeGeometry[selector][i];
            const shift=i===1 && selector!==".bottom-nav" ? geometry["#circleContainer"][1]-beforeGeometry["#circleContainer"][1] : 0;
            expect(Math.abs(value-before-shift),selector).toBeLessThanOrEqual(1);
          });
          const prefix=path.join(dir,name+"-"+lang+"-"+variant);
          await page.screenshot({path:prefix+".png",animations:"disabled",scale:"device"});
          if(dpr===3)await page.screenshot({path:prefix+"-css-size.png",animations:"disabled",scale:"css"});
          await page.locator("body > header").screenshot({path:prefix+"-crown.png",animations:"disabled",scale:"device"});
        } finally {await context.close();}
      }
    }
  }
});

test("ornamental title clears crown and desktop workspace fits above navigation", async ({page},testInfo) => {
  test.skip(testInfo.project.name === "mobile-chromium", "explicit desktop and mobile viewport cases");
  test.setTimeout(120000);
  const fs=require("node:fs"), path=require("node:path");
  const dir=path.join(__dirname,"..","isfahan-review",testInfo.project.name,"header-viewport");
  fs.mkdirSync(dir,{recursive:true});
  for (const [width,height] of [[1585,839],[1440,760],[1920,900],[1280,720],[1440,960],[390,844],[320,844]]) {
    await page.setViewportSize({width,height});
    await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
    for(const lang of ["en","fr","fa"]){
      await page.locator("#languageSelector").selectOption(lang);
      await page.evaluate(async()=>{await document.fonts.ready;window.scrollTo(0,0)});
      const m=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
        const header=rect("body > header"),title=rect("body > header h1"),selector=rect("#languageSelector"); const range=document.createRange();range.selectNodeContents(document.querySelector("body > header h1"));const ink=range.getBoundingClientRect().toJSON();
        return {header,title,selector,ink,art:parseFloat(getComputedStyle(document.querySelector("body > header")).getPropertyValue("--isfahan-header-art-height")),nav:rect(".bottom-nav"),meta:rect(".scale-meta"),deck:rect(".play-button-container"),staff:rect("#keySignatureButton"),analyzer:rect("#analysisComboToggle"),play:rect("#playScale")};
      });
      // The title now sits inside the cartouche, not below the crown.
      // Measure rendered text rather than the padded grid cell.
      const centreY=(m.header.top+m.header.bottom)/2;
      expect(m.ink.top).toBeGreaterThanOrEqual(centreY-m.art*.29);
      expect(m.ink.bottom).toBeLessThanOrEqual(centreY+m.art*.29);
      expect(m.ink.left).toBeGreaterThanOrEqual(m.title.left+m.title.width*.065);
      expect(m.ink.right).toBeLessThanOrEqual(m.title.right-m.title.width*.065);
      expect(Math.abs((m.title.left+m.title.right)/2-(m.header.left+m.header.right)/2)).toBeLessThanOrEqual(2);
      expect(m.selector.left>=m.title.right-1 || m.selector.right<=m.title.left+1, `${width}x${height} ${lang}: selector ${JSON.stringify(m.selector)}, title ${JSON.stringify(m.title)}`).toBeTruthy();
      expect(m.selector.left).toBeGreaterThanOrEqual(m.header.left-1);
      expect(m.selector.right).toBeLessThanOrEqual(m.header.right+1);
      if(width>=769 && height>=760) {
        for(const key of ["deck","staff","analyzer","play","meta"]) expect(m[key].bottom,key+" "+width+"x"+height+" "+lang).toBeLessThanOrEqual(m.nav.top-6);
      } else if(width>=769) {
        for(const key of ["staff","analyzer","play"]) expect(m[key].bottom,key).toBeLessThanOrEqual(m.nav.top-6);
      }
      await page.screenshot({path:path.join(dir,width+"x"+height+"-"+lang+".png"),animations:"disabled",scale:"css"});
    }
  }
  for(const file of ["guide","about"]){
    await page.setViewportSize({width:390,height:844});
    await page.goto("/htmls/"+file+".html?lang=en",{waitUntil:"domcontentloaded"});
    const m=await page.evaluate(()=>{const h=document.querySelector("body > header"),t=h.querySelector("h1"),r=h.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(t);const ink=range.getBoundingClientRect();return {offset:Math.abs((ink.top+ink.bottom-r.top-r.bottom)/2),height:ink.height,art:parseFloat(getComputedStyle(h).getPropertyValue("--isfahan-header-art-height"))}});
    expect(m.offset+m.height/2).toBeLessThanOrEqual(m.art*.29);
    await page.screenshot({path:path.join(dir,file+"-390.png"),animations:"disabled",scale:"css"});
  }
});
