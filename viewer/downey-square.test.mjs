import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { downeySquare, bed, place, sign } from "./downey-square.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, water } = await readCity();

const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
terrain.enabled = true;
function build(add, x, y) {
  const g = new T.Group();
  add(g, x, y, terrain);
  return g;
}
const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > -6300 && l < -5800 && n > 1100 && s < 1600));

test("every shape is finite, near the ground and only drawn nearby", () => {
  const g = build(downeySquare, -6024, 1312);
  assert.ok(g.children.length >= 3);
  g.traverse((m) => {
    if (!m.isMesh) return;
    m.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(m);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    const floor = terrain.elevationAt((box.min.x + box.max.x) / 2, -(box.min.z + box.max.z) / 2);
    assert.ok(box.min.y > floor - 6 && box.max.y < floor + 16, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  assert.equal(build(downeySquare, -6024 + 2000, 1312).children.length, 0);
});

test("the bed and sign keep clear of the house behind", () => {
  for (const p of [...bed, sign]) assert.ok(!buildings.inside(...place(...p)), p.join());
});
