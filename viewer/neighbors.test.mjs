import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { away, neighborhood, neighborSteps, paintFor } from "./neighbors.mjs";
import { finishNow } from "./slices.mjs";

const at = (path) => new URL("../" + path, import.meta.url);
const read = (path) => JSON.parse(gunzipSync(readFileSync(at(path))));
const towns = readdirSync(at("neighbors")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));

test("distance to a town is zero inside it and measured to its nearest edge", () => {
  const ring = [0, 0, 100, 0, 100, 100, 0, 100];
  assert.equal(away(ring, 50, 50), 0);
  assert.equal(away(ring, 130, 50), 30);
  assert.ok(Math.abs(away(ring, 103, 104) - 5) < 1e-9);
});

test("a building keeps its paint between visits", () => {
  assert.deepEqual(paintFor(0.9)(12, 100, 200, 34, 1500), paintFor(0.9)(12, 100, 200, 34, 1500));
});

test("a town loads once, when the visitor comes near, and leaves when they go", async () => {
  let loads = 0;
  const scene = { add(g) { g.parent = scene; } }, group = { parent: null, removeFromParent() { this.parent = null; } };
  const made = { group, tint() {}, on: (x) => x < 100, groundAt: () => 12, roofAt: (x) => (x < 20 ? 60 : -Infinity) };
  const list = neighborhood([{ name: "A", near: [0, 0, 100, 0, 100, 100, 0, 100] }], async () => { loads++; return made; });
  const step = (x) => list.update({ x, y: 50, reach: 900, show: true, scene, density: 0.001, river: 0.0001, leaves: 0xffffff });
  step(5000);
  assert.equal(loads, 0);
  step(600);
  step(500);
  await new Promise((r) => setTimeout(r));
  step(500);
  assert.equal(loads, 1);
  assert.equal(list.shown().length, 1);
  assert.deepEqual(list.survey(10, 50, { land: 3, water: 3, top: 3 }), { land: 12, water: 12, top: 60 });
  assert.deepEqual(list.survey(400, 50, { land: 3, water: 3, top: 9 }), { land: 3, water: 3, top: 9 });
  step(5000);
  assert.equal(list.shown().length, 0);
});

for (const name of towns) test(name + " is complete, off the map and clear of Cambridge", () => {
  const data = read(`walk/neighbors/${name}.json.gz`), town = finishNow(neighborSteps({ data, air: { value: 0.001 } }));
  assert.ok(existsSync(at(`walk/neighbors/${name}-ground.webp`)));
  assert.ok(existsSync(at(`neighbors/${name}.md`)));
  assert.ok(data.buildings.length > 1000 && data.trees.length > 300);
  for (const [, steps] of data.buildings) for (const [height, rings] of steps) {
    assert.ok(height > 0 && height < 820);
    for (const ring of rings) assert.ok(ring.length >= 6 && ring.length % 2 === 0);
  }
  const hits = [];
  town.group.traverse((m) => {
    if (!m.isMesh) return;
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite), m.name);
    m.raycast(null, hits);
  });
  assert.equal(hits.length, 0); // nothing opens a record
  for (const [x, y] of [[0, 0], [2600, -5200], [8000, -4500], [-9000, 4000]]) assert.ok(!town.on(x, y), `${x}, ${y} is Cambridge`);
});
