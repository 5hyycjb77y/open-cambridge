import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { bostonSteps, material } from "./boston.mjs";
import { clear, haze } from "./river-haze.mjs";
import { REPLACED } from "./boston-landmarks.mjs";
import { finishNow } from "./slices.mjs";

const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/boston.json.gz", import.meta.url))));
const boston = finishNow(bostonSteps({ data }));
const top = (x, y) => boston.topAt(x, y);

test("the data covers the riverfront and the skyline", () => {
  assert.ok(data.buildings.length > 9000 && data.buildings.length < 11000);
  assert.ok(data.trees.length / 3 > 3000);
  assert.ok(Math.max(...data.tris) < data.points.length / 3);
  for (const [, steps] of data.buildings) for (const [height, rings] of steps) {
    assert.ok(height > 0 && height < 820);
    for (const ring of rings) assert.ok(ring.length >= 6 && ring.length % 2 === 0);
  }
});

test("landmarks stand where they should, at about their real heights", () => {
  for (const [name, x, y, low, high] of [
    ["200 Clarendon", 10020, -10430, 770, 820],
    ["Prudential Tower", 8023, -11187, 740, 780],
    ["One Dalton", 7615, -11686, 700, 790],
    ["Custom House", 15828, -6815, 420, 520],
    ["State House dome", 13050, -7090, 200, 240],
    ["WHOOP", 4160, -10440, 100, 145],
    ["Citgo sign", 4390, -10402, 200, 220],
    ["BU's stacked tower", 2446, -10172, 300, 330],
    ["Winthrop Center", 15188, -8290, 690, 715],
  ]) {
    const h = top(x, y);
    assert.ok(h > low && h < high, `${name}: ${Math.round(h)} ft`);
  }
});

test("hand-drawn landmarks replace the measured shells under them", () => {
  const inside = (ring, x, y) => {
    let hit = false;
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2)
      if (ring[i + 1] > y !== ring[j + 1] > y && x < ring[i] + (y - ring[i + 1]) * (ring[j] - ring[i]) / (ring[j + 1] - ring[i + 1])) hit = !hit;
    return hit;
  };
  const found = REPLACED.filter(([x, y]) => data.buildings.some(([, steps]) => inside(steps[0][1][0], 2 * x, 2 * y)));
  assert.ok(found.length >= REPLACED.length - 5, `${found.length} of ${REPLACED.length}`);
});

test("Boston ends at the river", () => {
  assert.ok(boston.on(8000, -10500)); // Back Bay
  assert.ok(boston.on(-3950, -4600)); // Allston
  assert.ok(!boston.on(4200, -8600)); // MIT's riverfront
  assert.ok(!boston.on(5700, -8900)); // the middle of the basin
  assert.ok(!boston.on(0, 0));
});

test("every surface has finite points, and nothing can be clicked", () => {
  const hits = [];
  boston.group.traverse((m) => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position.array;
    assert.ok(p.every(Number.isFinite), m.name);
    m.raycast(null, hits);
  });
  assert.equal(hits.length, 0);
});

test("clear days open the view and rain closes it", () => {
  boston.update(0.001, true);
  assert.equal(clear.value, 1);
  const far = haze.value;
  boston.update(0.001, false);
  assert.equal(clear.value, 0);
  assert.ok(haze.value > 3 * far);
});

test("a building keeps its paint between visits", () => {
  assert.deepEqual(material(12, 9000, -9000, 60, 2000), material(12, 9000, -9000, 60, 2000));
});
