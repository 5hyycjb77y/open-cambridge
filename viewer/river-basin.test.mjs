import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import data from "../walk/river-basin.json" with { type: "json" };
import paths from "../walk/memorial-paths.json" with { type: "json" };
import { readCity } from "./context.js";
import { createTerrain } from "./terrain.js";
import { joinEast, joinNorth, place, riverWall, splitFloor } from "./harvard-deck.mjs";
import { overBridge } from "./bu-bridge.mjs";
import { EAST, WEST, landFloor, offset, pathAt, riverBank } from "./river-level.mjs";
import { isShelter, sheltersAt, matchingRailings, railingRest, railingRun, riverPath, shelterFrame } from "./river-path.mjs";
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
  const hidden = runs.filter(([id, kind, , path]) => railingRun(id, kind, path));
  assert.equal(hidden.length, 4);
  for (const [, , , line] of hidden) assert.ok(line[0] > 34000 && line[1] < -76000);
  let cut = 0;
  for (const [id, kind, , line] of runs) {
    const parts = railingRest(id, kind, line);
    if (!parts?.length) continue;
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
    const shelters = sheltersAt(x, pathAt(x)[0], new Map(B.map(b => [b[4], b])), () => true);
    riverPath(g, x, pathAt(x)[0], terrain, false, shelters);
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

test("the two studies share one uninterrupted path and street grade up to the bridge", () => {
  for (const o of [-10, 0, 25]) {
    let previous;
    for (let x = 4500; x <= 5300; x++) {
      const [py, c] = pathAt(x);
      const h = terrain.elevationAt(x, py + o / c);
      // The path rises to meet the measured 14–15 ft Cambridge approach.
      assert.ok(x <= EAST ? h > 5 && h < 12 : h > 10 && h < 15, "height at " + x);
      if (previous !== undefined) assert.ok(Math.abs(h - previous) < 0.08, "step at " + x);
      previous = h;
    }
  }
});

test("the basin and Harvard wall and land surfaces meet without covering each other", () => {
  const x = 4930, y = pathAt(x)[0], group = new T.Group();
  riverBank(group, x, y, terrain, true);
  riverWall(group, x, y, terrain, true);
  assert.equal(group.children.length, 2);
  const [bank, wall] = group.children.map(mesh => mesh.geometry);
  for (const g of [bank, wall]) g.computeBoundingBox();
  assert.ok(Math.abs(bank.boundingBox.max.x - joinEast) < 0.001);
  assert.ok(Math.abs(wall.boundingBox.min.x - joinEast) < 1);
  const [strip] = landFloor(x, terrain.basin, true);
  assert.ok(strip.every((v, i) => i % 2 || v / 10 <= joinEast + 1e-6));
  assert.ok(strip.some((v, i) => !(i % 2) && Math.hypot(v / 10 - joinEast, strip[i + 1] / 10 - joinNorth) < 0.001));
  const land = splitFloor(x, y, 925, true).filter(piece => piece.land).flatMap(piece => piece.poly);
  assert.ok(land.length && land.every(([e]) => e >= joinEast - 1e-6));
  assert.ok(land.some(([e, n]) => Math.hypot(e - joinEast, n - joinNorth) < 0.001));
});

test("Geometry, terrain and individual corridor switches restore the right ground", () => {
  const view = overBridge(createTerrain(terrain.data, water));
  const deck = place(500, 2), path = [4000, pathAt(4000)[0]], both = [4930, pathAt(4930)[0]];
  const read = () => [deck, path, both].map(p => view.elevationAt(...p));
  const illustrated = read();
  const measured = [deck, path, both].map(p => view.waterAt(...p));
  assert.ok(illustrated.every((h, i) => h > measured[i]));
  assert.ok(view.setRoutes(false, false));
  assert.deepEqual(read(), measured);
  assert.ok(!view.setRoutes(false, false));
  view.setRoutes(true, false);
  assert.deepEqual(read().slice(0, 2), [illustrated[0], measured[1]]);
  view.setRoutes(false, true);
  assert.deepEqual(read().slice(0, 2), [measured[0], illustrated[1]]);
  view.enabled = false;
  view.setRoutes(true, true);
  assert.deepEqual(read(), [0, 0, 0]);
  view.enabled = true;
  assert.deepEqual(read(), illustrated);
});

test("an updated survey, a cleared lot or a replacement plan keeps the shelter study out", () => {
  const byRow = new Map(B.map(b => [b[4], b]));
  for (const [row, , a] of data.shelters) {
    const x = a / 10, y = pathAt(x)[0], b = byRow.get(row);
    const select = keep => sheltersAt(x, y, byRow, keep).has(row);
    assert.ok(select(() => true));
    assert.ok(!select(other => other[4] !== row));
    if (b[5].length) assert.ok(!select(other => other[5][0]?.[0] !== b[5][0][0]));
    assert.ok(!sheltersAt(x + 741, y, byRow, () => true).has(row));
    assert.ok(!sheltersAt(x, y + 900, byRow, () => true).has(row));
    const change = b[3][0][0].with(0, 0);
    for (const revised of [b.with(0, "changed"), b.with(1, 0), b.with(3, [[change]]), b.with(3, [])]) {
      byRow.set(row, revised);
      assert.ok(!select(() => true));
    }
    byRow.set(row, b);
  }
});

test("the path replaces only intact, unique copies of the four surveyed runs", () => {
  const original = streets.perimeters;
  assert.ok(matchingRailings(original));
  for (const key of ["fences", "walls"]) for (const run of original[key]) {
    const [id, kind, , line] = run;
    if (!railingRun(id, kind, line)) continue;
    const changed = line.with(0, 0);
    assert.equal(railingRest(id, kind, changed), undefined);
    assert.equal(railingRest(id, kind, line).length, data.cut.runs.includes(kind + " " + id) ? 1 : 0);
    const without = original[key].filter(item => item !== run);
    for (const extra of [[], [run.with(3, changed)], [run, run]]) {
      assert.ok(!matchingRailings({ ...original, [key]: [...without, ...extra] }));
    }
  }
});
