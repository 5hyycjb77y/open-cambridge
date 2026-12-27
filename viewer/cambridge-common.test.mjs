import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { stationWork } from "./districts.mjs";
import { cambridgeCommon, circle, stone, pole, hall, cobbles, lamps, words } from "./cambridge-common.mjs";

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
const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > -2700 && l < -2300 && n > -800 && s < -400));

test("every shape is finite, near the ground and only drawn nearby", () => {
  const g = build(cambridgeCommon, circle.x, circle.y);
  assert.ok(g.children.length >= 9);
  g.traverse((m) => {
    if (!m.isMesh) return;
    m.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(m);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    const floor = terrain.elevationAt((box.min.x + box.max.x) / 2, -(box.min.z + box.max.z) / 2);
    assert.ok(box.min.y > floor - 6 && box.max.y < floor + 42, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  assert.equal(build(cambridgeCommon, circle.x + 2000, circle.y).children.length, 0);
});

test("the memorials stand inside the circle, clear of each other", () => {
  const within = (x, y, r) => Math.hypot(x - circle.x, y - circle.y) + r < circle.ring[0];
  assert.ok(within(stone.x, stone.y, stone.w / 2));
  assert.ok(within(pole.x, pole.y, 0.5));
  assert.ok(within(hall.x, hall.y, hall.r));
  for (const c of cobbles) for (const [x, y] of c) assert.ok(within(x, y, 0), `${x}, ${y}`);
  assert.ok(Math.hypot(stone.x - hall.x, stone.y - hall.y) > stone.w / 2 + hall.r + 4);
  for (const [x, y] of lamps) assert.ok(!buildings.inside(x, y));
  assert.deepEqual(words, ["Your", "Friend &", "Brother", "Prince", "Hall"]);
});

test("five granite slabs leave an opening in the Prince Hall memorial", () => {
  const g = build(cambridgeCommon, circle.x, circle.y);
  const pos = g.getObjectByName("Cambridge Common memorials").geometry.attributes.position;
  const sectors = new Set();
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - hall.x, dy = -pos.getZ(i) - hall.y;
    if (Math.abs(Math.hypot(dx, dy) - hall.r) > 0.6) continue;
    if (pos.getY(i) < terrain.elevationAt(hall.x, hall.y) + 4) continue;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    sectors.add((Math.round((angle - 35) / 60) + 6) % 6);
  }
  assert.deepEqual([...sectors].sort(), [0, 1, 2, 3, 4]);
});

test("only the matching City fence lines give way", () => {
  const { fences: all } = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = Object.assign(new Map(), { common: true });
  const hidden = all.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]);
  assert.deepEqual(hidden.sort((a, c) => a - c), [10168, 10169]);
  const [id, kind, , path] = all.find((f) => f[0] === 10168);
  assert.equal(stationWork(null, id, kind, path), false);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});
