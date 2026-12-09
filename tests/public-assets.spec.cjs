const {test,expect}=require("@playwright/test");
test("public metadata, original favicon and installation previews are consistent",async({page})=>{
 await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
 await expect(page).toHaveTitle("Persian Music Scales – Dastgah, Microtones & Scale Analyzer");
 await expect(page.locator("head link[rel=canonical]")).toHaveAttribute("href","https://persianmusicscales.github.io/Persian-Music-Scales-App/");
 await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute("content","Persian Music Scales – Dastgah, Microtones & Scale Analyzer");
 await expect(page.locator('head meta[property="og:site_name"]')).toHaveAttribute("content","Persian Music Scales");
 await expect(page.locator('head link[rel=icon][sizes="96x96"]')).toHaveAttribute("href","assets/icons/icon-96x96.png");
 await expect(page.locator(".manual-override")).toHaveAttribute("data-nosnippet","");
 const graph=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>{const parsed=JSON.parse(n.textContent);return parsed["@graph"]||[parsed]}));
 expect(graph.some(x=>x["@type"]==="WebSite"&&x.name==="Persian Music Scales")).toBeTruthy();
 expect(graph.some(x=>x["@type"]==="WebPage"&&x.primaryImageOfPage)).toBeTruthy();
 const manifest=await (await page.request.get("/manifest.json")).json();
 expect(manifest.theme_color).toBe("#faf3e6");
 expect(manifest.background_color).toBe("#faf3e6");
 expect(manifest.icons.some(x=>x.src==="assets/icons/icon-192x192.png")).toBeTruthy();
 for(const shot of manifest.screenshots){
  const size=await page.evaluate(src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth+"x"+img.naturalHeight);img.onerror=reject;img.src=src}),"/"+shot.src);
  expect(size,shot.src).toBe(shot.sizes);
 }
 const social=await page.request.get("/assets/images/og-image.jpg");
 expect(social.ok()).toBeTruthy();
 const preview=page.locator(".project-preview img");
 await preview.scrollIntoViewIfNeeded();
 await expect.poll(()=>preview.evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
 await page.goto("/htmls/guide.html?lang=en",{waitUntil:"domcontentloaded"});
 await expect(page.locator("head link[rel=canonical]")).toHaveAttribute("href","https://persianmusicscales.github.io/Persian-Music-Scales-App/htmls/guide.html");
 await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute("content","https://persianmusicscales.github.io/Persian-Music-Scales-App/htmls/guide.html");
 await page.goto("/htmls/offline.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator('head meta[name=robots]')).toHaveAttribute("content","noindex");
});

test("publication preview never expands the mobile viewport with or without the theme",async({page})=>{
 for(const width of [320,390,412]){
  await page.setViewportSize({width,height:844});
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  const preview=page.locator(".project-preview img");
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(()=>preview.evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
  const measure=()=>page.evaluate(()=>{
   const img=document.querySelector(".project-preview img"),card=document.querySelector(".project-introduction"),r=img.getBoundingClientRect(),c=card.getBoundingClientRect(),nav=document.querySelector(".bottom-nav").getBoundingClientRect();
   return {overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,viewport:document.documentElement.clientWidth,img:r.width,card:c.width,nav:nav.width};
  });
  const themed=await measure();
  await page.evaluate(()=>{document.querySelector('link[href*="isfahan-blue.css"]').disabled=true;});
  const base=await measure();
  for(const sample of [themed,base]){
   expect(sample.overflow).toBeLessThanOrEqual(2);
   expect(sample.viewport).toBe(width);
   expect(sample.img).toBeLessThanOrEqual(290);
   expect(sample.img).toBeLessThanOrEqual(sample.card);
   expect(sample.nav).toBeCloseTo(width,0);
  }
  expect(base.img).toBeCloseTo(themed.img,1);
 }
});


test("retired foreground art is absent while the original backgrounds and icons still resolve", async ({page}) => {
  for (const asset of ["isfahan-paper.webp","isfahan-arabesque-fine.svg"]) {
    expect((await page.request.get("/assets/theme/"+asset)).ok()).toBe(true);
  }
  for (const asset of ["isfahan-katibeh-fine.svg","isfahan-crown-v2.svg","isfahan-spray-v2.svg","isfahan-footer-wide-v2.svg","isfahan-bud-v2.svg"]) {
    expect((await page.request.get("/assets/theme/"+asset)).status()).toBe(404);
  }
  for (const asset of ["images/aboutBackground.png","icons/icon-192x192.png","icons/myapp_icon.svg"]) {
    expect((await page.request.get("/assets/"+asset)).ok()).toBe(true);
  }
});
