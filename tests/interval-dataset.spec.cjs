const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const baseline = {
  "shur": [
    0,
    45,
    90,
    150,
    210,
    240,
    300
  ],
  "nava": [
    0,
    60,
    90,
    150,
    210,
    255,
    300
  ],
  "segah": [
    0,
    60,
    105,
    150,
    210,
    255,
    300
  ],
  "homayoun": [
    0,
    45,
    120,
    150,
    210,
    240,
    300
  ],
  "esfahan": [
    0,
    60,
    90,
    150,
    210,
    255,
    330
  ],
  "chahargah": [
    0,
    45,
    120,
    150,
    210,
    255,
    330
  ],
  "mahur": [
    0,
    60,
    120,
    150,
    210,
    270,
    330
  ],
  "rast-panjgah": [
    0,
    60,
    120,
    150,
    210,
    270,
    330
  ]
};

test("published Persian intervals match the original circle model", () => {
  const root = path.join(__dirname, "..");
  const source = fs.readFileSync(path.join(root, "src/index.js"), "utf8");
  const block = source.match(/const scaleData = \{[\s\S]*?\n\};/);
  expect(block).not.toBeNull();
  const app = JSON.parse(vm.runInNewContext(block[0] + "\nJSON.stringify(scaleData)", {}, { timeout: 1000 }));
  const dataset = JSON.parse(fs.readFileSync(path.join(root, "data/persian-scales.json"), "utf8"));
  expect(dataset.octaveCents).toBe(1200);
  expect(dataset.scales.map(s => s.id).sort()).toEqual(Object.keys(baseline).sort());
  for (const scale of dataset.scales) {
    const key = ({ shur: "Shur", "rast-panjgah": "rastPanjgah" })[scale.id] || scale.id;
    const angles = baseline[scale.id];
    const cents = angles.map(a => Math.round(a * 1200 / 360));
    expect(app[key].angles).toEqual(angles);
    expect(scale.anglesDegrees).toEqual(angles);
    expect(scale.cumulativeCents).toEqual(cents);
    expect(scale.stepIntervalsCents).toEqual(cents.map((c, i) => (cents[i+1] ?? 1200) - c));
  }
  // Natural minor is a separate comparison model, not part of this dataset.
  expect(app.minor.angles).toEqual([0,60,90,150,210,240,300]);
});
