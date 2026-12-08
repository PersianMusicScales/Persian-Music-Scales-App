const { test, expect } = require("@playwright/test");
test("piano sequence preserves exact scale cents and returns to tonic", async ({ page }) => {
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  const result = await page.evaluate(() => {
    const pitches = PersianScalePiano.notes([0,45,90,150,210,240,300], 440);
    return PersianScalePiano.roundTrip(pitches);
  });
  expect(result.map(p => p.cents)).toEqual([0,150,300,500,700,800,1000,1200,1000,800,700,500,300,150,0]);
  for (const p of result) expect(1200*Math.log2(p.hz/440)).toBeCloseTo(p.cents, 8);
});
test("keyboard uses selected scale and transposition without changing circle", async ({ page }) => {
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  const circle = page.locator("#circleContainer");
  const original = await circle.boundingBox();
  const launch = page.locator("#scaleKeyboardButton"), dialog = page.locator("#scaleKeyboardDialog");
  await launch.click();
  await expect(dialog).toBeVisible();
  const keys = dialog.locator(".scale-piano-key");
  await expect(keys).toHaveCount(8);
  expect(await keys.evaluateAll(els => els.map(el => +el.dataset.cents))).toEqual([0,150,300,500,700,800,1000,1200]);
  const root = Number(await keys.first().getAttribute("data-hz"));
  await keys.nth(1).click();
  await expect(keys.nth(1)).toHaveClass(/key-sounding/);
  await dialog.locator("#scaleKeyboardClose").click();
  await expect(dialog).not.toBeVisible();
  await expect(launch).toBeFocused();
  const after = await circle.boundingBox();
  expect(after.width).toBeCloseTo(original.width, 1);
  expect(after.height).toBeCloseTo(original.height, 1);
  await page.locator("#scaleSelector").selectOption("mahur");
  await circle.click({position:{x:original.width-10,y:original.height/2}});
  await launch.click();
  expect(await keys.evaluateAll(els => els.map(el => +el.dataset.cents))).toEqual([0,200,400,500,700,900,1100,1200]);
  expect(Number(await keys.first().getAttribute("data-hz"))).not.toBe(root);
});

test("Play Scale schedules the same piano voice on all fifteen exact pitches", async ({ page }) => {
  await page.addInitScript(() => {
    window.scaleVoiceCalls = [];
    const C = window.AudioContext || window.webkitAudioContext;
    const original = C.prototype.createOscillator;
    C.prototype.createOscillator = function () {
      const oscillator = original.call(this);
      const event = { hz: null, at: null, piano: false };
      const schedule = oscillator.frequency.setValueAtTime.bind(oscillator.frequency);
      oscillator.frequency.setValueAtTime = (hz, at) => {
        event.hz = hz; event.at = at;
        return schedule(hz, at);
      };
      const setWave = oscillator.setPeriodicWave.bind(oscillator);
      oscillator.setPeriodicWave = wave => {
        event.piano = true;
        window.scaleVoiceCalls.push(event);
        return setWave(wave);
      };
      return oscillator;
    };
  });
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  await page.locator("#playScale").click();
  await expect.poll(() => page.evaluate(() => window.scaleVoiceCalls.length), {timeout: 10000}).toBe(15);
  const calls = await page.evaluate(() => window.scaleVoiceCalls);
  const expected = [0,150,300,500,700,800,1000,1200,1000,800,700,500,300,150,0];
  calls.forEach((v, i) => {
    expect(v.piano).toBe(true);
    expect(1200*Math.log2(v.hz/calls[0].hz)).toBeCloseTo(expected[i], 7);
    expect(v.at-calls[0].at).toBeCloseTo(i*.5, 6);
  });
  await page.locator("#scaleKeyboardButton").click();
  await page.locator("#scaleKeyboardKeys button").nth(1).click();
  await expect.poll(() => page.evaluate(() => window.scaleVoiceCalls.length)).toBe(16);
  const played = await page.evaluate(() => window.scaleVoiceCalls[15]);
  expect(played.hz).toBeCloseTo(calls[1].hz, 7);
});
