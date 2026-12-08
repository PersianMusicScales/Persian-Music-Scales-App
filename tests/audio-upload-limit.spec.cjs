const { test, expect } = require("@playwright/test");
test("oversized replacement is rejected before reading and keeps the previous track", async ({ page }) => {
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  const file = page.locator("#trackFileInput");
  const rate = 16000, samples = rate * 4;
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write("RIFF"); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write("data", 36); wav.writeUInt32LE(samples * 2, 40);
  for (let i=0; i<samples; i++) wav.writeInt16LE(Math.round(6000 * Math.sin(2*Math.PI*440*i/rate)), 44+i*2);
  await file.setInputFiles({ name: "valid.wav", mimeType: "audio/wav", buffer: wav });
  await expect(page.locator("#trackName")).toHaveText("valid.wav");
  await expect(page.locator("#analysisAudio > source")).toHaveAttribute("src", /^blob:/);
  await expect(page.locator("#analyzeTrackButton")).toBeEnabled({ timeout: 30000 });
  await page.evaluate(() => {
    const original = Object.getOwnPropertyDescriptor(Blob.prototype, "size").get;
    Object.defineProperty(Blob.prototype, "size", { configurable: true, get() { return this.name === "huge.wav" ? 51*1024*1024 : original.call(this); } });
    const read = Blob.prototype.arrayBuffer;
    window.oversizedRead = false;
    Blob.prototype.arrayBuffer = function () { if (this.name === "huge.wav") window.oversizedRead = true; return read.call(this); };
  });
  await file.setInputFiles({ name: "huge.wav", mimeType: "audio/wav", buffer: wav });
  await expect(page.locator("#analysisStatus")).toContainText("exceeds 50 MiB");
  await expect(page.locator("#trackName")).toHaveText("valid.wav");
  expect(await page.evaluate(() => window.oversizedRead)).toBe(false);
});
