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
  const panel = page.locator("#scaleKeyboardDialog");
  await panel.getByRole("button", {name:"2 octaves",exact:true}).click();
  await panel.locator(".scale-piano-key").last().click();
  await expect.poll(() => page.evaluate(() => window.scaleVoiceCalls.length)).toBe(17);
  const upper = await page.evaluate(() => window.scaleVoiceCalls[16]);
  expect(upper.piano).toBe(true);
  expect(upper.hz).toBeCloseTo(calls[0].hz * 4, 7);
  await panel.locator("#scaleKeyboardClose").click();
  await page.locator("#playScale").click();
  await expect.poll(() => page.evaluate(() => window.scaleVoiceCalls.length)).toBe(32);
  const next = await page.evaluate(() => window.scaleVoiceCalls.slice(17));
  expect(next.map(v=>v.hz)).toEqual(calls.map(v=>v.hz));
});

test("compact launcher is anchored above notation and keyboard expands to exactly two octaves", async ({ page }) => {
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  const launch = page.locator("#scaleKeyboardButton");
  const notation = page.locator("#keySignatureButton");
  await expect(page.locator("#keySignatureWidget > #scaleKeyboardButton")).toHaveCount(1);
  const a = await launch.boundingBox(), b = await notation.boundingBox();
  await expect(launch.locator(".scale-keyboard-badge")).toHaveCSS("width","34px");
  expect(a.width).toBe(44);
  expect(a.y + a.height).toBeLessThanOrEqual(b.y + 4);
  expect(a.x + a.width / 2).toBeCloseTo(b.x + b.width / 2, 0);
  await launch.click();
  const panel = page.locator("#scaleKeyboardDialog"), keys = panel.locator(".scale-piano-key");
  const desktop = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  await expect(keys).toHaveCount(8);
  await expect(panel.locator(".piano-shortcut")).toHaveCount(desktop ? 8 : 0);
  if (!desktop) await expect(page.locator("#scaleKeyboardHelp")).toHaveText("Tap the notes to play.");
  await panel.getByRole("button", {name:"2 octaves",exact:true}).click();
  await expect(keys).toHaveCount(15);
  await expect(panel.locator('[data-octaves="2"]')).toHaveAttribute("aria-pressed","true");
  const values = await keys.evaluateAll(els => els.map(el => ({cents:+el.dataset.cents,hz:+el.dataset.hz})));
  expect(values.map(v=>v.cents)).toEqual([0,150,300,500,700,800,1000,1200,1350,1500,1700,1900,2000,2200,2400]);
  for (const v of values) expect(1200*Math.log2(v.hz/values[0].hz)).toBeCloseTo(v.cents,8);
  await expect(panel.locator(".piano-tonic")).toHaveCount(3);
  await expect(panel.locator(".piano-shortcut")).toHaveCount(desktop ? 15 : 0);
  if (desktop) {
    await page.keyboard.press("q");
    await expect(keys.nth(8)).toHaveClass(/key-sounding/);
  } else {
    await keys.nth(8).tap();
    await expect(keys.nth(8)).toHaveClass(/key-sounding/);
  }
  await panel.getByRole("button", {name:"1 octave",exact:true}).click();
  await expect(keys).toHaveCount(8);
  await page.keyboard.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(launch).toBeFocused();
});


test("keyboard launcher respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/index.html?lang=en", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".scale-keyboard-badge")).toHaveCSS("animation-name", "none");
});

test("floating dock sits below controls without a modal, and updates while open", async ({page}) => {
  await page.goto("/index.html?lang=en", {waitUntil:"domcontentloaded"});
  const launch = page.locator("#scaleKeyboardButton"), panel = page.locator("#scaleKeyboardDialog");
  const controls = page.locator(".play-button-container"), circle = page.locator("#circleContainer");
  const original = await circle.boundingBox();
  await launch.click();
  await expect(launch).toHaveAttribute("aria-expanded","true");
  await expect(panel).toBeVisible();
  expect(await page.locator("dialog#scaleKeyboardDialog").count()).toBe(0);
  expect(await panel.evaluate(el => el.previousElementSibling.classList.contains("play-button-container"))).toBe(true);
  await expect(panel.locator(".scale-piano-row")).toHaveCount(1);
  await expect(panel.locator(".scale-piano-row button")).toHaveCount(8);
  const a = await controls.boundingBox(), b = await panel.boundingBox();
  expect(b.y).toBeGreaterThanOrEqual(a.y+a.height-1);
  await panel.getByRole("button",{name:"2 octaves",exact:true}).click();
  await expect(panel.locator(".scale-piano-row").first().locator("button")).toHaveCount(8);
  await expect(panel.locator(".scale-piano-row").last().locator("button")).toHaveCount(7);
  expect(await panel.locator(".scale-piano-key").last().getAttribute("data-cents")).toBe("2400");
  await page.locator("#scaleSelector").selectOption("mahur");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".scale-piano-key").nth(1)).toHaveAttribute("data-cents","200");
  const after = await circle.boundingBox();
  expect(after.width).toBeCloseTo(original.width,1);
  expect(after.height).toBeCloseTo(original.height,1);
  await launch.click();
  await expect(panel).toBeHidden();
  await expect(launch).toHaveAttribute("aria-expanded","false");
});

test("closing the dock restores the original circle and scroll position after either octave", async ({page}) => {
  await page.goto("/index.html?lang=en", {waitUntil:"domcontentloaded"});
  const launch = page.locator("#scaleKeyboardButton");
  const dock = page.locator("#scaleKeyboardDialog");
  const circle = page.locator("#circleContainer");
  const measure = () => circle.evaluate(el => {
    const r = el.getBoundingClientRect();
    return { top:r.top, left:r.left, width:r.width, height:r.height, scroll:window.scrollY };
  });
  async function checkReturn(before) {
    await expect(dock).toBeHidden();
    await expect(launch).toBeFocused();
    await expect.poll(async () => {
      const after = await measure();
      return Math.max(...Object.keys(before).map(key => Math.abs(after[key] - before[key])));
    }).toBeLessThanOrEqual(1);
  }
  await page.evaluate(() => window.scrollTo(0,0));
  const initial = await measure();
  await launch.click();
  await expect(dock).toBeVisible();
  await dock.locator("#scaleKeyboardClose").click();
  await checkReturn(initial);
  await launch.click();
  await dock.getByRole("button",{name:"2 octaves",exact:true}).click();
  await dock.getByRole("button",{name:"1 octave",exact:true}).click();
  await dock.getByRole("button",{name:"2 octaves",exact:true}).click();
  await page.keyboard.press("Escape");
  await checkReturn(initial);
  // Preserve a nonzero starting scroll too, rather than always jumping to top.
  await page.evaluate(() => window.scrollTo(0,35));
  await launch.scrollIntoViewIfNeeded();
  const scrolled = await measure();
  await launch.click();
  await dock.locator("#scaleKeyboardClose").click();
  await checkReturn(scrolled);
});


test("manual keyboard prevents text selection and highlights the matching outer-circle degree", async ({page}) => {
  await page.goto("/index.html?lang=en", {waitUntil:"domcontentloaded"});
  const dock = page.locator("#scaleKeyboardDialog"), labels = page.locator("#outerScale .dynamic-label");
  await page.locator("#scaleKeyboardButton").click();
  const keys = dock.locator(".scale-piano-key");
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const note = keys.nth(1).locator(".piano-note");
  for (const target of [keys.nth(1), note, keys.nth(1).locator(".piano-cents")]) {
    expect(await target.evaluate(el => getComputedStyle(el).userSelect || getComputedStyle(el).webkitUserSelect)).toBe("none");
  }
  expect(await note.evaluate(el => !el.dispatchEvent(new Event("contextmenu", {bubbles:true,cancelable:true})))).toBe(true);
  expect(await note.evaluate(el => !el.dispatchEvent(new Event("selectstart", {bubbles:true,cancelable:true})))).toBe(true);
  if (touch) await note.tap(); else await note.click();
  await expect(labels.nth(1)).toHaveClass(/piano-note-active/);
  expect(await labels.nth(1).evaluate(el => getComputedStyle(el).backgroundColor)).toBe("rgb(255, 225, 232)");
  expect(await page.evaluate(() => getSelection().toString())).toBe("");
  await expect(page.locator("#outerScale .piano-note-active")).toHaveCount(0);
  await dock.getByRole("button",{name:"2 octaves",exact:true}).click();
  // Upper-octave degree 8 maps to degree 1, just like the lower octave.
  if (touch) await keys.nth(8).tap(); else await keys.nth(8).click();
  await expect(labels.nth(1)).toHaveClass(/piano-note-active/);
  await expect(page.locator("#outerScale .piano-note-active")).toHaveCount(0);
  if (touch) await keys.last().tap(); else await keys.last().click();
  await expect(labels.first()).toHaveClass(/piano-note-active/);
  await expect(page.locator("#outerScale .piano-note-active")).toHaveCount(0);
  // Synchronous dispatch makes the overlapping-note check deterministic.
  const active = await page.evaluate(() => {
    const pads = document.querySelectorAll("#scaleKeyboardKeys button");
    for (const i of [1,8,2]) pads[i].dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true,button:0,pointerType:"touch"}));
    return [...document.querySelectorAll("#outerScale .dynamic-label")].flatMap((el,i) => el.classList.contains("piano-note-active") ? [i] : []);
  });
  expect(active).toEqual([1,2]);
  await page.locator("#scaleSelector").selectOption("mahur");
  await expect(page.locator("#outerScale .piano-note-active")).toHaveCount(0);
  await expect(dock.locator(".key-sounding")).toHaveCount(0);
  await dock.locator("#scaleKeyboardClose").click();
  await expect(page.locator("#outerScale .piano-note-active")).toHaveCount(0);
});
