// Check the beach layer against the City footprints, water and walls.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { readCity } from "./context.js";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtFrames } from "./district-frames.mjs";
import { createWalls } from "./roam.mjs";
import { addBeach, ironFence, ramps, gym, furniture, fields, shellSign } from "./magazine-beach.mjs";
import { createTerrain, drapeDetails } from "./terrain.js";
import { localStreets } from "./memorial-layer.mjs";
import { beachTrees } from "./memorial-park.mjs";
import { grove } from "./district-riverside.mjs";
import { stationWork } from "./districts.mjs";
import { studies, draw } from "./district-magazine.mjs";
import beach from "../walk/magazine-beach.json" with { type: "json" };

const read = (path) => readFileSync(new URL("../" + path.split("?")[0], import.meta.url));
const request = globalThis.fetch;
globalThis.fetch = async (path) => new Response(read(path));
const { B, streets, water } = await readCity();
const b = B.find((item) => item[4] === 3504);
assert.equal(await ensureTiles(...b.box.slice(0, 2)), 0);
globalThis.fetch = request;
const river = createWalls(
  water.map((poly) => {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < poly[0].length; i++) {
      const v = poly[0][i] / 10;
      box[i % 2] = Math.min(box[i % 2], v);
      box[(i % 2) + 2] = Math.max(box[(i % 2) + 2], v);
    }
    return Object.assign([null, null, "BLDG", [poly]], { box });
  }),
);
const houses = createWalls(B.filter(({ box: [l, s, r, n] }) => r > -1200 && l < 0 && n > -9000 && s < -6900));

test("the pool keeps its surveyed size and nothing stands in a building or the river", () => {
  const ring = beach.pool.map(([x, y]) => [x / 10, y / 10]);
  const area = ring.reduce((sum, [x, y], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    return sum + (x * b - a * y) / 2;
  }, 0);
  assert.ok(Math.abs(area - 8428) < 12, String(area));
  for (const [x, y] of [...beach.pool, ...beach.benches, ...beach.tables, ...beach.trees]) {
    assert.ok(!houses.inside(x / 10, y / 10), `${x}, ${y}`);
    assert.ok(!river.inside(x / 10, y / 10), `${x}, ${y}`);
  }
});

test("the shore continues the planted bank with water on its right", () => {
  const { shore } = beach;
  assert.ok(Math.hypot(shore[0][0] + 1041.7, shore[0][1] + 7751) < 3);
  for (let i = 1; i < shore.length; i++) {
    const [[x, y], [a, b]] = [shore[i - 1], shore[i]],
      l = Math.hypot(a - x, b - y);
    assert.ok(l > 0 && l < 200, String(l));
    if (l < 3) continue;
    const at = (d) => [(x + a) / 2 + (d * (b - y)) / l, (y + b) / 2 - (d * (a - x)) / l];
    assert.ok(river.inside(...at(1.2)), `${x}, ${y}`);
    assert.ok(!river.inside(...at(-1.2)), `${x}, ${y}`);
  }
});

// Only the road outlines that reach the park.
const roads = streets.roads
  .map((r) => r[0])
  .filter((r) => {
    const xs = r.filter((_, i) => i % 2 === 0),
      ys = r.filter((_, i) => i % 2);
    const [x, X, y, Y] = [xs, ys].flatMap((v) => [v.reduce((a, b) => Math.min(a, b)), v.reduce((a, b) => Math.max(a, b))]);
    return x < 0 && X > -11000 && y < -70000 && Y > -90000;
  });
const crosses = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const [a, b, c, d] = [ring[i] / 10, ring[i + 1] / 10, ring[j] / 10, ring[j + 1] / 10];
    if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) hit = !hit;
  }
  return hit;
};
const onRoad = (x, y) => roads.some((r) => crosses(r, x, y));

test("the ramps, fence, gym and fields stay out of the road, river and buildings", () => {
  const spots = [...ironFence, ...ramps.flatMap((r) => r.path), gym, ...furniture.planters, ...furniture.chairs, furniture.hoops,
    ...fields.soccer, ...fields.goals, ...fields.diamond, ...fields.bleachers, ...fields.reeds.flat(),
    ...[-13, 13].flatMap((u) => [0, -12].map((o) => [shellSign.x + shellSign.along[0] * u + shellSign.along[1] * o, shellSign.y + shellSign.along[1] * u - shellSign.along[0] * o]))];
  for (const [x, y] of spots) {
    assert.ok(!onRoad(x, y), `${x}, ${y} is in the road`);
    assert.ok(!river.inside(x, y) && !houses.inside(x, y), `${x}, ${y}`);
  }
  // The soccer field is a true rectangle of a plausible size.
  const [a, b, c, d] = fields.soccer,
    side = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  assert.ok(Math.abs(side(a, b) - side(d, c)) < 8 && Math.abs(side(b, c) - side(a, d)) < 8);
  assert.ok(side(a, b) > 250 && side(b, c) > 100);
});

test("the footbridge clears both carriageways and its ramps climb gently", () => {
  const scene = new T.Scene();
  addBeach(scene);
  const p = scene.getObjectByName("Magazine Street footbridge").geometry.attributes.position;
  // The highest fittings cannot fail, so only low points need the road test.
  for (let i = 0; i < p.count; i++)
    if (p.getY(i) <= 13.5 && onRoad(p.getX(i), -p.getZ(i))) assert.fail(`${p.getX(i)}, ${-p.getZ(i)}: ${p.getY(i)}`);
  for (const { path } of ramps) {
    const run = path.slice(1).reduce((sum, q, i) => sum + Math.hypot(q[0] - path[i][0], q[1] - path[i][1]), 0);
    assert.ok(17.5 / run < 1 / 12, String(run / 17.5));
  }
});

test("every beach mesh has finite geometry at a sensible height", () => {
  const scene = new T.Scene();
  addBeach(scene);
  assert.equal(scene.children.length, 11);
  for (const { geometry, name } of scene.children) {
    const p = geometry.attributes.position;
    assert.ok(p.array.every(Number.isFinite), name);
    if (geometry.index) assert.ok(geometry.index.array.every((i) => i < p.count), name);
    for (let i = 0; i < p.count; i++) assert.ok(p.getY(i) > -1.6 && p.getY(i) < (/Shell/.test(name) ? 64 : 25), name);
  }
});

test("the building studies fit their current records", async () => {
  for (const row of [3504, 3619]) {
    const b = B.find((item) => item[4] === row),
      study = studies[row];
    assert.equal(b[0], study.id);
    const { model } = shellInputs([b], 1e5, 1e5).houses[0];
    const { faces } = wallPlanes(model, dimensions(model), null, null, null, () => {});
    const frames = districtFrames(b, faces, study, streets);
    assert.ok(frames[0].f.front && Math.abs(frames[0].f.w - study.frontWidth) < 0.2);
    for (const dist of [40, 600]) {
      let count = 0;
      for (const { f } of frames) {
        Object.assign(f, { dist, mobile: false, fine: dist < 195 });
        const box = (x, y, z, w, h, d) => {
          count++;
          assert.ok([x, y, z].every(Number.isFinite) && Math.min(w, h, d) > 0, `${f.bearing} ${w} ${h} ${d}`);
          assert.ok(x - w / 2 > -1.5 && x + w / 2 < f.w + 1.5, `${f.bearing} ${x} ${w}`);
        };
        const glass = (x, y, z, w, h) => box(x, y, z, w, h, 0.1);
        assert.equal(draw(f, { box, glass, sign: glass }, study), true);
      }
      assert.ok(count > 20 && count < 1200, String(count));
    }
  }
});

test("the outdated survey fences are replaced only while their outlines match", () => {
  const sites = new Map([[3504, studies[3504]], [3619, studies[3619]]]);
  const { fences } = JSON.parse(gunzipSync(read("walk/ancillaries.json.gz")));
  for (const id of [3995]) {
    const [, kind, , path] = fences.find((f) => f[0] === id);
    assert.ok(stationWork(sites, id, kind, path));
    assert.ok(!stationWork(sites, id, kind, path.slice(2)));
    assert.ok(!stationWork(new Map(), id, kind, path));
  }
});

test("chain link replaces both matching runs only in the waterfront copy", () => {
  const { fences } = streets.perimeters;
  const pool = fences.filter(([id]) => id === 12794 || id === 3366);
  assert.equal(pool.length, 2);
  const sites = new Map([[3619, studies[3619]]]);
  const local = localStreets(streets);
  assert.equal(local.perimeters.fences.length, fences.length - 2);
  for (const run of pool) {
    const [id, kind, , path] = run;
    assert.ok(!local.perimeters.fences.includes(run));
    assert.ok(streets.perimeters.fences.includes(run));
    assert.ok(!stationWork(sites, id, kind, path));
    const changed = run.with(3, path.with(0, 0));
    assert.deepEqual(localStreets({ trees: [], perimeters: { fences: [changed] } }).perimeters.fences, [changed]);
  }
});

test("pool water stays level above the sloping park, with the skirt reaching grade", () => {
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")), water);
  const scene = new T.Scene();
  addBeach(scene);
  const p = scene.getObjectByName("Magazine Beach pool").geometry.attributes.position;
  const before = Array.from({ length: p.count }, (_, i) => p.getY(i));
  drapeDetails(scene, terrain);
  const levels = new Set();
  before.forEach((v, i) => {
    const ground = terrain.elevationAt(p.getX(i), -p.getZ(i));
    if (v < 0) assert.ok(p.getY(i) < ground);
    if (Math.abs(v - 0.42) < 0.001) {
      levels.add(p.getY(i));
      assert.ok(p.getY(i) > ground + 0.31);
    }
  });
  assert.equal(levels.size, 1);
});

test("illustrative beach trees leave the boat club grove clear", () => {
  assert.ok(beachTrees.length > 60 && beachTrees.length < beach.trees.length);
  for (const [x, y] of beachTrees)
    for (const [east, north] of grove) assert.ok(Math.hypot(x / 10 - east, y / 10 - north) >= 20);
});
