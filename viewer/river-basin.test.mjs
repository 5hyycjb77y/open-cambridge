import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import data from "../walk/river-basin.json" with { type: "json" };
import paths from "../walk/memorial-paths.json" with { type: "json" };
import { readCity } from "./context.js";
import { createTerrain } from "./terrain.js";
import { EAST, WEST, offset, pathAt, riverBank } from "./river-level.mjs";
import { isShelter, railingRest, railingRun, riverPath, shelterFrame } from "./river-path.mjs";
import { deck, floor, path, resch } from "./district-mit-boathouse.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, streets, water } = await readCity();
const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
const at = (x, o) => {
  const [y, c] = pathAt(x);
  return [x - Math.sqrt(1 - c * c) * o, y + c * o];
};
const inside = (x, y, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [a, b, c, d] = [ring[i] / 10, ring[i + 1] / 10, ring[j] / 10, ring[j + 1] / 10];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
};
const within = (polys, x, y) => polys.some((p) => p.reduce((n, ring) => n ^ inside(x, y, ring), 0));

test("the river path and the near lanes run level instead of dipping to the water", () => {
  for (const o of [0, 25]) {
    let last = null;
    for (let x = WEST + 170; x <= EAST - 170; x += 25) {
      const h = terrain.elevationAt(...at(x, o));
      assert.ok(h > 5 && h < 12, `${x} ${o}: ${h}`);
      if (last !== null) assert.ok(Math.abs(h - last) < 0.8, `step at ${x} ${o}: ${h - last}`);
      last = h;
    }
  }
});

test("the water keeps its level and ground away from the basin is unchanged", () => {
  for (let x = WEST + 200; x < EAST; x += 100) assert.equal(terrain.elevationAt(...at(x, -170)), terrain.waterAt(...at(x, -170)));
  assert.equal(terrain.basin.level(WEST - 200, -9000, 3.25), 3.25);
  assert.equal(terrain.basin.level(EAST + 200, -7600, 3.25), 3.25);
  assert.equal(terrain.basin.level(...at(3000, 260), 3.25), 3.25);
});

test("shelters match the City's outlines", () => {
  assert.equal(data.shelters.length, 6);
  for (const record of data.shelters) {
    const b = B.find((i) => i[4] === record[0]);
    assert.ok(isShelter(b) && b[1] === record[1]);
    const f = shelterFrame(record);
    assert.ok(f.long > 11 && f.long < 14 && f.half > 3 && f.half < 5);
    assert.ok(Math.abs(Math.hypot(...f.dir) - 1) < 1e-9 && f.dir[0] > 0.8);
    assert.ok(offset(f.x, f.y) > terrain.basin.bank(f.x));
  }
  assert.equal(B.filter(isShelter).length, 6);
});

test("benches, pads and granite setts stay on land and off the roads", () => {
  const spots = [
    ...data.benches.map(([x, y]) => [x / 10, y / 10]),
    ...data.pads.flatMap((p) => p.filter((_, i) => i % 2 === 0).map((x, i) => [x / 10, p[2 * i + 1] / 10])),
    ...data.setts.flatMap(([a, b, c, d]) => [[a / 10, b / 10], [c / 10, d / 10]]),
  ];
  const near = (streets.roads || []).filter((p) => p[0].some((n, i) => i % 2 === 0 && n > 13000 && n < 52000));
  for (const [x, y] of spots) {
    assert.ok(!within(water, x, y), `${x},${y} in the river`);
    assert.ok(!within(near, x, y), `${x},${y} in the road`);
  }
});

test("the railing stands on land, replaces the City's picket run and leaves the rest", () => {
  for (const line of data.rails)
    for (let i = 0; i < line.length; i += 2) assert.ok(terrain.elevationAt(line[i] / 10, line[i + 1] / 10) > 4, `${line[i]}`);
  const runs = [...streets.perimeters.fences, ...streets.perimeters.walls];
  // Fences and walls elsewhere share these numbers and must stay.
  const hidden = runs.filter(([id, kind]) => railingRun(id, kind));
  assert.equal(hidden.length, 4);
  for (const [, , , line] of hidden) assert.ok(line[0] > 34000 && line[1] < -76000);
  let cut = 0;
  for (const [id, kind, , line] of runs) {
    const parts = railingRest(id, kind, line);
    if (!parts) continue;
    const [rest] = parts;
    assert.deepEqual(rest.slice(0, 2), data.cut.from);
    assert.deepEqual(rest.slice(2), line.slice(line.length - rest.length + 2));
    cut++;
  }
  assert.equal(cut, 2);
  assert.equal(railingRest(1, "FENCE", [0, 0, 1, 1]), undefined);
});

test("the scenery is finite and near the ground", () => {
  for (const x of [1500, 2170, 3225, 3700, 4100, 4670, 5000]) {
    const g = new T.Group();
    riverBank(g, x, pathAt(x)[0], terrain);
    riverPath(g, x, pathAt(x)[0], terrain);
    assert.ok(g.children.length >= 1);
    for (const m of g.children) {
      if (m.isInstancedMesh) continue;
      const p = m.geometry.attributes.position;
      for (let i = 0; i < p.array.length; i += 3) assert.ok(p.array[i + 1] > -8 && p.array[i + 1] < 26);
    }
  }
  const away = new T.Group();
  riverPath(away, 0, 0, terrain);
  assert.equal(away.children.length, 0);
});

test("the boathouse entrance rises from the real path", () => {
  const h = terrain.elevationAt(4119, -8171);
  assert.ok(Math.abs(h - path) < 0.8, `${h}`);
  assert.ok(floor > path + 4 && deck < path - 6);
});

test("the boathouse steps reach the ground with and without terrain", () => {
  for (const rise of [undefined, () => path]) {
    const steps = [];
    const ignore = () => {};
    const p = { box: (x, y, z, w, h, d) => d < 1.3 && w > 6 && w < 14 && z > 9.4 && z < 18 && steps.push(y + h), glass: ignore, column: ignore, sign: ignore };
    resch({ w: 107.8, h: 28.2, front: true, bearing: 335, dist: 10, fine: true, rise }, p);
    const low = Math.min(...steps);
    assert.ok(steps.length >= 9 && low - (rise ? path : 0) < 1.2 && low > (rise ? path : 0), `${low}`);
  }
});

test("the stored center line matches the river path", () => {
  assert.equal(data.path.from, WEST - 240);
  assert.equal(data.path.step, 10);
  const line = paths.bikePath.filter(([x]) => x > WEST - 200 && x < EAST + 200);
  assert.ok(line.length > 300);
  for (const [x, y] of line) assert.ok(Math.abs(offset(x, y)) < 0.5, `${x}: ${offset(x, y)}`);
});
