/* Capture publication assets from the running application, never a mock interface. */
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const {spawn}=require("node:child_process");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),origin="http://127.0.0.1:4173";
const file=p=>path.join(root,p);
const write=(p,b)=>{fs.mkdirSync(path.dirname(file(p)),{recursive:true});fs.writeFileSync(file(p),b)};
const read=p=>fs.readFileSync(file(p));
const pngSize=b=>b.readUInt32BE(16)+"x"+b.readUInt32BE(20);
const data=(b,type="image/png")=>"data:"+type+";base64,"+b.toString("base64");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function startServer(){
 const server=spawn("python3",["-m","http.server","4173","--bind","127.0.0.1"],{cwd:root,stdio:"ignore"});
 try{
  for(let n=0;n<100;n++){if(server.exitCode!==null)throw Error("HTTP server exited");try{if((await fetch(origin+"/index.html")).ok)return server}catch(_){}await sleep(100)}
  throw Error("HTTP server failed to start");
 }catch(e){server.kill();throw e}
}
async function ready(page){
 await page.evaluate(async()=>{
  await document.fonts.ready;
  const styles=[document.body,...document.querySelectorAll("body > header,body > main")];
  const values=styles.flatMap(el=>[getComputedStyle(el).backgroundImage,getComputedStyle(el,"::after").backgroundImage]);
  const urls=[...new Set(values.flatMap(s=>Array.from(s.matchAll(/url\(["']?([^"')]+)["']?\)/g),m=>m[1])))];
  await Promise.all(urls.map(url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=()=>reject(Error("Cannot load "+url));img.src=url})));
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 });
}
async function openScales(page){
 await page.goto(origin+"/index.html?lang=en",{waitUntil:"domcontentloaded"});
 await page.locator("#circleContainer .dynamic-label").first().waitFor({state:"visible"});
 if(await page.locator("#desktopInstallDismiss").isVisible())await page.locator("#desktopInstallDismiss").click();
 await page.evaluate(()=>window.scrollTo(0,0));await ready(page);
}
async function crop(page,selector,margin=0){
 await page.evaluate(()=>window.scrollTo(0,0));
 const box=await page.locator(selector).boundingBox();assert(box,selector+" missing");
 const x=Math.floor(box.x-margin),y=Math.floor(box.y-margin);
 const width=Math.ceil(box.width+margin*2+box.x-Math.floor(box.x));
 const height=Math.ceil(box.height+margin*2+box.y-Math.floor(box.y));
 assert(x>=0&&y>=0&&x+width<=page.viewportSize().width&&y+height<=page.viewportSize().height,"Crop outside viewport: "+selector);
 return page.screenshot({clip:{x,y,width,height},animations:"disabled",scale:"device",type:"png"});
}
async function webp(page,buffer){
 const encoded=await page.evaluate(async src=>{
  const img=new Image();img.src=src;await img.decode();
  const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext("2d").drawImage(img,0,0);
  return c.toDataURL("image/webp",.92);
 },data(buffer));
 assert(encoded.startsWith("data:image/webp;"),"WebP encoder unavailable");return Buffer.from(encoded.split(",")[1],"base64");
}
async function selectLang(page,lang){
 await page.locator("#languageSelector").selectOption(lang);
 await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);
 await ready(page);
}
const screenshot=page=>page.screenshot({animations:"disabled",scale:"device",type:"png"});
async function main(){
 const server=await startServer();
 let browser;
 try{
  browser=await chromium.launch({channel:"chromium",args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
  const context=async options=>{
   const c=await browser.newContext({locale:"en-US",serviceWorkers:"block",...options});
   await c.route("**/www.googletagmanager.com/**",r=>r.abort());
   return c;
  };
  const manifest=JSON.parse(read("manifest.json").toString());
  const mobile=await context({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const mp=await mobile.newPage();await openScales(mp);
  const mobilePng=await screenshot(mp);
  write("assets/screenshots/screenshot-1.png",mobilePng);
  write("docs/isfahan-blue/mobile.webp",await webp(mp,mobilePng));
  manifest.screenshots[0].sizes=pngSize(mobilePng);
  await mp.locator("#scaleKeyboardButton").click();
  await mp.locator("#scaleKeyboardDialog").waitFor({state:"visible"});
  await ready(mp);
  write("docs/isfahan-blue/keyboard-mobile.webp",await webp(mp,await screenshot(mp)));
  await mobile.close();

  const desktop=await context({viewport:{width:1440,height:960},deviceScaleFactor:1,permissions:["microphone"]});
  const dp=await desktop.newPage();await openScales(dp);
  const desktopPng=await screenshot(dp);
  write("docs/isfahan-blue/desktop.webp",await webp(dp,desktopPng));
  await dp.locator("#scaleKeyboardButton").click();
  await dp.locator("#scaleKeyboardDialog").waitFor({state:"visible"});
  await dp.locator('#scaleKeyboardRange [data-octaves="2"]').click();
  await ready(dp);
  write("docs/isfahan-blue/keyboard-desktop.webp",await webp(dp,await screenshot(dp)));
  await dp.locator("#scaleKeyboardClose").click();
  await dp.locator("#analysisComboToggle").click();
  await dp.locator("#openAudioAnalyzer").click();
  await dp.waitForFunction(()=>document.querySelector("#audioAnalyzerDrawer").getAttribute("aria-hidden")==="false");
  await ready(dp);
  const analyzer=await screenshot(dp);
  write("assets/screenshots/screenshot-3.png",analyzer);
  write("docs/isfahan-blue/analyzer.webp",await webp(dp,analyzer));
  manifest.screenshots[2].sizes=pngSize(analyzer);
  await dp.goto(origin+"/htmls/tuner.html?lang=en",{waitUntil:"domcontentloaded"});
  await dp.locator(".notes-list .note").first().waitFor({state:"attached"});
  const prompt=dp.locator(".swal2-confirm");
  if(await prompt.isVisible())await prompt.click();
  await dp.locator(".swal2-container").waitFor({state:"hidden",timeout:10000});
  await ready(dp);
  const tuner=await screenshot(dp);
  write("assets/screenshots/screenshot-2.png",tuner);
  manifest.screenshots[1].sizes=pngSize(tuner);
  write("docs/isfahan-blue/tuner.webp",await webp(dp,tuner));
  for (const [url,name] of [["/htmls/about.html","about"],["/reference/index.html","reference"]]) {
   await dp.goto(origin+url+"?lang=en",{waitUntil:"domcontentloaded"});
   await ready(dp);
   write("docs/isfahan-blue/"+name+".webp",await webp(dp,await screenshot(dp)));
  }
  await desktop.close();

  const diagrams=await context({viewport:{width:1440,height:960},deviceScaleFactor:3});
  const p=await diagrams.newPage();await openScales(p);
  assert.equal((await p.locator("#labelAtZeroAngle").textContent()).trim(),"C","Default example must begin at C");
  let square;
  for(const lang of ["en","fr","fa"]){
   await selectLang(p,lang);
   const suffix=lang==="en"?"":"-"+lang;
   write("assets/images/diatonic-circle"+suffix+".png",await crop(p,"#diatonicScale"));
   const diagram=await crop(p,"#circleContainer",10);
   write("assets/images/persian-scale"+suffix+".png",diagram);
   if(lang==="en")square=diagram;
  }
  await selectLang(p,"en");
  const circle=p.locator("#circleContainer");const bounds=await circle.boundingBox();
  for(let n=0;n<24&&(await p.locator("#labelAtZeroAngle").textContent()).trim()!=="D";n++){
   await circle.click({position:{x:bounds.width*.75,y:bounds.height*.5}});
  }
  assert.equal((await p.locator("#labelAtZeroAngle").textContent()).trim(),"D","Transposed example must reach D through real click interaction");
  for(const lang of ["en","fr","fa"]){
   await selectLang(p,lang);const suffix=lang==="en"?"":"-"+lang;
   write("assets/images/example"+suffix+".png",await crop(p,"#circleContainer",10));
  }
  await diagrams.close();

  // Social artwork: title and actual unmodified Shur diagram, not a fabricated UI.
  const social=await context({viewport:{width:1200,height:630},deviceScaleFactor:1});
  const sp=await social.newPage();
  const arab=data(read("assets/theme/isfahan-arabesque-fine.svg"),"image/svg+xml");
  const paper=data(read("assets/theme/isfahan-paper.webp"),"image/webp");
  const logo=data(read("assets/icons/icon-192x192.png"));
  await sp.setContent('<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;color:#132d53;font-family:Arial,sans-serif;background:radial-gradient(ellipse at 53% 45%,#fff8edf0,#faf1df22),url('+arab+') center/260px 260px,linear-gradient(90deg,#f8ecd5aa,#fff8edf2 34%,#fff8edf2 66%,#f8ecd5aa),url('+paper+') center/94px 92px,#faf3e6;display:grid;grid-template-columns:610px 590px;align-items:center}section{padding:42px 28px 42px 48px;text-align:center}header{display:grid;place-items:center;padding:0 12px}h1{font:650 46px/1.15 system-ui,sans-serif;margin:0}p{font-size:23px;line-height:1.45;margin:22px 0;color:#3e5164}.logo{width:72px;height:72px;object-fit:contain;margin:0 auto 20px;display:block}.diagram{display:block;width:500px;height:500px;object-fit:contain;border-radius:20px;margin:auto;border:1px solid #b58b4f55;background:#fff8ed}.foot{font-size:17px;letter-spacing:.03em;color:#80582d}</style><section><img class="logo" src="'+logo+'" alt=""><header><h1>Persian Music Scales</h1></header><p>Dastgah · Microtones · Scale Explorer<br>Playback · Tuner · Audio Analysis</p><p class="foot">Interactive Persian music theory</p></section><img class="diagram" src="'+data(square)+'" alt="Actual Shur scale diagram">');
  await sp.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
  await ready(sp);
  write("assets/images/og-image.jpg",await sp.screenshot({type:"jpeg",quality:94,animations:"disabled",scale:"css"}));
  await social.close();

  // Change localized references only after all images exist.
  let guide=read("htmls/guide.html").toString();
  let panels=0;
  guide=guide.replace(/<section lang="(en|fr|fa)" class="[^"]*guide-language-panel">[\s\S]*?<\/section>/g,(block,lang)=>{
   panels++;const suffix=lang==="en"?"":"-"+lang;
   return block.replace(/(diatonic-circle|persian-scale|example)(?:-(?:fr|fa))?\.png/g,(_,name)=>name+suffix+".png");
  });
  assert.equal(panels,3,"All three Guide language panels must be updated");
  write("htmls/guide.html",guide);
  write("manifest.json",JSON.stringify(manifest,null,2)+"\n");
  // Cache revision is managed by the source release, not by screenshot generation.
  let sw=read("service-worker.js").toString();
  for(const lang of ["fr","fa"])for(const name of ["diatonic-circle","persian-scale","example"]){
   const asset="./assets/images/"+name+"-"+lang+".png";
   if(!sw.includes('"'+asset+'"'))sw=sw.replace('  "./assets/images/example.png",','  "./assets/images/example.png",\n  "'+asset+'",');
  }
  write("service-worker.js",sw);
  for(const [name,width,height,dpr,lang] of [["guide-desktop",1440,960,1,"en"],["guide-mobile",390,844,2,"en"],["guide-persian",390,844,2,"fa"]]){
   const c=await context({viewport:{width,height},deviceScaleFactor:dpr});const g=await c.newPage();
   await g.goto(origin+"/htmls/guide.html?lang="+lang,{waitUntil:"domcontentloaded"});
   await g.locator('section.guide-language-panel.active').waitFor({state:"visible"});
   await ready(g);write("docs/isfahan-blue/"+name+".webp",await webp(g,await screenshot(g)));await c.close();
  }
  console.log("Generated actual installation screenshots:",manifest.screenshots.map(x=>x.sizes).join(", "));
  console.log("Guide examples C and D captured from live controls in en, fr, fa.");
 }finally{if(browser)await browser.close();server.kill()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
