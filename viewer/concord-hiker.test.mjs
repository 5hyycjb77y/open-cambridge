import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { stationWork } from "./districts.mjs";
import { concordHiker, fences, hiker, paved, lawn } from "./concord-hiker.mjs";
import { longyWall, wall, racks, cabinet } from "./longy-wall.mjs";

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
const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > -3500 && l < -2900 && n > 0 && s < 500));

test("every shape is finite, near the ground and only drawn nearby", () => {
  const g = build(concordHiker, hiker.x, hiker.y);
  assert.ok(g.children.length >= 2);
  g.traverse((m) => {
    if (!m.isMesh) return;
    m.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(m);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    const floor = terrain.elevationAt((box.min.x + box.max.x) / 2, -(box.min.z + box.max.z) / 2);
    assert.ok(box.min.y > floor - 6 && box.max.y < floor + 24, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  assert.equal(build(concordHiker, hiker.x + 2000, hiker.y).children.length, 0);
});

test("the garden wall, statue and lawn keep clear of buildings", () => {
  for (const [x, y] of [...wall, ...racks, cabinet, ...paved, ...lawn, [hiker.x, hiker.y]]) assert.ok(!buildings.inside(x, y), `${x}, ${y}`);
  const g = build(longyWall, -3090, 100);
  assert.ok(g.children.length >= 3);
});

test("only the matching City fence lines give way", () => {
  const { fences: all } = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = Object.assign(new Map(), { hiker: true });
  const hidden = all.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]);
  assert.deepEqual(hidden.sort((a, c) => a - c), [...fences.keys()]);
  const [id, kind, , path] = all.find((f) => f[0] === 9955);
  assert.equal(stationWork(null, id, kind, path), false);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});
