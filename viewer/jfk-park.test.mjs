import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { stationWork } from "./districts.mjs";
import { back, basin, fences, fountain, jfkPark, nearPark, pillars, place, quotes, walls } from "./jfk-park.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, water } = await readCity();
const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
terrain.enabled = true;
function build(x, y) {
  const g = new T.Group();
  jfkPark(g, x, y, terrain);
  return g;
}

test("every shape is finite, near the ground and only drawn nearby", () => {
  const g = build(fountain.x, fountain.y);
  assert.ok(g.children.length >= 8, String(g.children.length));
  g.traverse((m) => {
    if (!m.isMesh) return;
    m.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(m);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    const floor = terrain.elevationAt((box.min.x + box.max.x) / 2, -(box.min.z + box.max.z) / 2);
    assert.ok(box.min.y > floor - 8 && box.max.y < floor + 16, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  assert.equal(build(fountain.x + 2000, fountain.y).children.length, 0);
  assert.ok(nearPark(fountain.x, fountain.y) && !nearPark(fountain.x + 2000, fountain.y));
});

test("the fountain and gate pillars stand on open ground", () => {
  const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > -3500 && l < -2700 && n > -3000 && s < -2300));
  for (const [s, t] of [[0, 0], [basin.s, basin.t], [-basin.s, basin.t], [back.s, back.far], [-back.s, back.far]]) assert.ok(!buildings.inside(...place(s, t)));
  for (const { x, y } of pillars) assert.ok(!buildings.inside(x, y));
  // The back walls stand behind the basin, away from the river.
  assert.ok(back.far < back.near && back.near < -basin.t && basin.floor < basin.h);
});

test("each side of the basin has its own quotation", () => {
  assert.match(quotes.front[0], /^When at some future date/);
  assert.match(quotes.east[0], /^The enduring qualities/);
  assert.match(quotes.west[0], /^Today the eyes/);
});

test("only the matching City wall and fence lines give way", () => {
  const all = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = Object.assign(new Map(), { park: true });
  const hidden = (rows) => rows.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]).sort((a, c) => a - c);
  assert.deepEqual(hidden(all.walls), [...walls.keys()].sort((a, c) => a - c));
  assert.deepEqual(hidden(all.fences), [...fences.keys()].sort((a, c) => a - c));
  const [id, kind, , path] = all.fences.find((f) => f[0] === 10171);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});
