const { test, expect } = require("@playwright/test");
function fixture() {
  const rate=16000, notes=[0,2,4,5,7,9,11,12,7,4,2,0], frames=rate/2;
  const wav=Buffer.alloc(44+notes.length*frames*2);
  wav.write("RIFF"); wav.writeUInt32LE(wav.length-8,4); wav.write("WAVEfmt ",8); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22); wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28); wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write("data",36); wav.writeUInt32LE(wav.length-44,40);
  notes.forEach((note,n)=>{ for(let i=0;i<frames;i++) { const gain=Math.min(1,i/160,(frames-i)/160); wav.writeInt16LE(Math.round(6500*gain*Math.sin(2*Math.PI*261.63*2**(note/12)*i/rate)),44+2*(n*frames+i)); } });
  return wav;
}
async function openAnalyzer(page) {
  await page.goto("/index.html?lang=en",{waitUntil:"domcontentloaded"});
  await page.locator("#analysisComboToggle").click();
  await page.locator("#openAudioAnalyzer").click();
  await expect(page.locator("#audioAnalyzerDrawer")).toHaveAttribute("aria-hidden","false");
}
async function checkResultAndPlayback(page) {
  const drawer=page.locator("#audioAnalyzerDrawer"), play=page.locator("#trackPlayPauseButton");
  await expect(page.locator("#bestMatch")).toHaveClass(/visible/,{timeout:90000});
  // Wait for the actual autoplay outcome, not the earlier best-match render.
  // Successful autoplay schedules an automatic drawer close; a blocked
  // autoplay instead exposes the Play control with its attention class.
  const close=page.locator("#closeAudioAnalyzer");
  const results=page.locator("#analysisViewResults");
  await expect.poll(async () => {
    if(await drawer.getAttribute("aria-hidden")==="true") return "closed";
    if(await play.evaluate(el => el.classList.contains("attention"))) return "manual";
    return "pending";
  },{timeout:30000}).toMatch(/^(closed|manual)$/);
  if(await drawer.getAttribute("aria-hidden")==="false") {
    await expect(play).toBeEnabled();
    await play.click();
    await expect(play).toHaveClass(/\bplaying\b/,{timeout:15000});
    await close.click();
    await expect(drawer).toHaveAttribute("aria-hidden","true");
  }
  await expect(results).toBeInViewport();
  await results.click();
  await expect(drawer).toHaveAttribute("aria-hidden","false");
  await expect(play).toBeEnabled();
  await expect(play).toHaveClass(/\bplaying\b/,{timeout:15000});
  await close.click();
  await expect(drawer).toHaveAttribute("aria-hidden","true");
}
test("WebKit uploads WAV and plays the detected result", async ({page})=>{
  test.setTimeout(150000);
  await openAnalyzer(page);
  await page.locator("#trackFileInput").setInputFiles({name:"webkit-major.wav",mimeType:"audio/wav",buffer:fixture()});
  await expect(page.locator("#trackName")).toHaveText("webkit-major.wav");
  await checkResultAndPlayback(page);
});
test("WebKit loads and plays the built-in example", async ({page})=>{
  test.setTimeout(180000);
  await openAnalyzer(page);
  await page.locator("#loadExampleTrackButton").click();
  await expect(page.locator("#trackName")).toHaveText("Jane Oshagh.mp3",{timeout:90000});
  await checkResultAndPlayback(page);
});
