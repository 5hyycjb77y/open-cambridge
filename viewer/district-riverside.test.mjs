// Fit the boathouse to the City solid and to the ground that Walk draws.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readCity } from "./context.js";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtFrames } from "./district-frames.mjs";
import { openPorch, stationWork } from "./districts.mjs";
import { stripVertices } from "./district-gravel.mjs";
import { createWalls } from "./roam.mjs";
import { buildingSite, createTerrain } from "./terrain.js";
import { dockApproach, float, gangway, landingHeight, landingStep, toStudy, toWorld } from "./riverside-landing.mjs";
import { studies, draw, dock, grove, porchDepth, posts, ramps } from "./district-riverside.mjs";

const read = (path) => readFileSync(new URL("../" + path.split("?")[0], import.meta.url));
const request = globalThis.fetch;
globalThis.fetch = async (path) => new Response(read(path));
const { B, streets, water } = await readCity();
const b = B.find((item) => item[4] === 3751);
assert.equal(await ensureTiles(...b.box.slice(0, 2)), 0);
globalThis.fetch = request;
const study = studies[3751];
const terrain = createTerrain(JSON.parse(read("data/terrain.json")), water);
const { base } = buildingSite(b, terrain, streets);
const walls = () => {
  const { model } = shellInputs([b], 1e5, 1e5).houses[0];
  const { faces } = wallPlanes(model, dimensions(model), null, null, null, () => {});
  return { faces, frames: districtFrames(b, faces, study, streets) };
};
function polygons(polys) {
  return createWalls(
    polys.map((poly) => {
      const xs = poly[0].filter((_, i) => i % 2 === 0).map((x) => x / 10),
        ys = poly[0].filter((_, i) => i % 2).map((y) => y / 10);
      const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      return Object.assign([null, null, "BLDG", [poly]], { box });
    }),
  );
}
const world = ({ X, Y, u, v }, x, z) => [X + x * u + z * v, Y + x * v - z * u];

function trace({ dist = 45, mobile = false, hills = true, photoGroup } = {}) {
  const ops = [],
    { frames } = walls();
  for (const { f } of frames) {
    Object.assign(f, { dist, mobile, fine: dist < (mobile ? 105 : 195) });
    if (hills) f.rise = (x, z = 0) => terrain.elevationAt(...world(f, x, z)) - base;
    const p = {};
    for (const name of ["box", "column", "glass", "form", "object", "sign", "apron", "gravel"])
      p[name] = (...args) => ops.push({ f, name, args });
    if (photoGroup) study.photoDetails(f, photoGroup);
    assert.equal(draw(f, p, study), true);
  }
  return ops;
}

test("the study matches one current record and faces Memorial Drive", () => {
  assert.equal(b[0], study.id);
  const [{ f }] = walls().frames;
  assert.ok(f.front && Math.abs(f.bearing - 99) < 1 && Math.abs(f.w - 53) < 0.1);
});

test("every part has a finite, positive size at each level of detail", () => {
  for (const hills of [true, false]) {
    const close = trace({ hills }),
      far = trace({ hills, dist: 380, mobile: true });
    assert.ok(far.length < close.length && close.length < 4000, String(close.length));
    for (const { name, args } of [...close, ...far]) {
      if (["form", "object", "apron", "gravel"].includes(name)) {
        assert.ok(args[0].flat().every(Number.isFinite));
        continue;
      }
      assert.ok(args.slice(0, 5).every(Number.isFinite), name);
      if (name === "glass") assert.ok(args[3] >= 0.25 && args[4] >= 0.25);
      if (name === "box") assert.ok(Math.min(...args.slice(3, 6)) > 0);
    }
  }
});

test("the porch opens on a copy of the walls and leaves the City solid alone", () => {
  const { faces, frames } = walls(),
    before = JSON.stringify(faces.map((face) => face[0])),
    original = [...faces],
    opened = new Map();
  const silent = Object.fromEntries(["box", "column", "glass", "form", "sign"].map((name) => [name, () => {}]));
  for (const { f, tris } of frames) {
    f.dist = 45;
    draw(f, silent, study);
    if (f.omit || f.recess) for (const face of tris) opened.set(face, f);
  }
  const river = [...opened.values()].find((f) => f.recess);
  assert.ok(river && Math.abs(river.w - 52.1) < 0.1);
  const omitted = original.filter((face) => opened.get(face)?.omit);
  assert.equal(omitted.length, 4);
  openPorch(faces, opened);
  assert.equal(faces.length, original.length - omitted.length);
  assert.equal(JSON.stringify(original.map((face) => face[0])), before);
  const depth = ([x, y]) => (x - river.X) * river.v - (y - river.Y) * river.u;
  const moved = faces.filter((face) => !original.includes(face));
  assert.equal(moved.length, 2);
  for (const [points] of moved) for (const p of points) assert.ok(Math.abs(depth(p) + porchDepth) < 0.05);
});

test("ramps clear the posts and reach a dock that floats in open water", () => {
  const { f } = walls().frames.find(({ f }) => f.h > 24 && f.h < 28 && f.bearing > 270);
  const river = polygons(water);
  for (const [x, w] of ramps)
    for (const post of posts) assert.ok(Math.abs(x - post) > w / 2 + 0.2, `${x} meets ${post}`);
  assert.ok(ramps.every(([x, w]) => x - w / 2 > dock.from && x + w / 2 < dock.to));
  for (let x = dock.from; x <= dock.to; x += 7)
    for (const z of [dock.near, dock.far, dock.far + 7]) assert.ok(river.inside(...world(f, x, z)), `${x}, ${z}`);
  // The water is 4.5 feet below the local ground, with or without hills.
  for (const hills of [true, false]) {
    const long = trace({ hills }).find(({ name, args }) => name === "box" && args[3] === dock.to - dock.from);
    const deck = long.args[1] + long.args[4] + (hills ? base : 0);
    assert.ok(deck > -4.5 && deck < -3, String(deck));
  }
});

test("gravel and trees stay on dry land, clear of the building", () => {
  const river = polygons(water),
    house = polygons(b[3]);
  const strips = trace().filter(({ name }) => name === "gravel");
  assert.ok(strips.length > 8);
  for (const { f, args } of strips) {
    const { points, index } = stripVertices(args[0], args[2]);
    assert.ok(index.every((i) => i >= 0 && i < points.length));
    for (const [x, z, edge, height] of points) {
      assert.ok(edge > -1e-9);
      // Only the landing leaves the bank, and it ends at the drawn water.
      assert.ok(height > -4.8);
      if (height === 0.36 && x < 85.01) assert.ok(!river.inside(...world(f, x, z)), `${x}, ${z} is in the river`);
    }
  }
  for (const [x, y] of grove) assert.ok(!river.inside(x, y) && !house.inside(x, y), `${x}, ${y}`);
});

test("the lowered drawbridge joins the bank to the float", () => {
  const { f } = walls().frames.find(({ f }) => f.h > 24 && f.h < 28 && f.bearing > 270), river = polygons(water);
  for (const [x, z] of [[0, 0], [150, 32], [-14, 6]]) world(f, x, z).forEach((v, i) => assert.ok(Math.abs(v - toWorld(x, z)[i]) < 0.02));
  // The bank end stands on dry ground, and no step along the way is higher than a stair.
  const { x, line } = gangway, start = toWorld(x, line[0][0] - 0.2);
  assert.ok(Math.abs(terrain.elevationAt(...start) - line[0][1]) < 0.6);
  let last = line[0][1];
  for (let z = line[0][0] + 0.1; z < 31; z += 0.25) {
    const y = landingHeight(...toWorld(x, z));
    assert.ok(Math.abs(y - last) < 0.25, `${z}: ${last} to ${y}`);
    last = y;
  }
  assert.equal(last, float.top);
  assert.equal(landingHeight(...toWorld(x + 6, 14)), null);
  assert.ok(river.inside(...toWorld(x, 18)));
});

test("the drawbridge boards are drawn under the walker's feet", () => {
  const boards = trace().filter(({ name, args }) => name === "box" && Math.abs(args[0] - gangway.x) < 0.01 && Math.abs(args[5] - gangway.wide + 0.3) < 1e-6);
  assert.equal(boards.length, 2);
  for (const { args: [x, y, z] } of boards) assert.ok(Math.abs(y + base - landingHeight(...toWorld(x, z))) < 0.3, `${z}: ${y + base}`);
});

test("a walker cannot step off the float, and can walk back ashore", () => {
  let at = toWorld(-14, 26);
  const go = (dx, dz, n) => { for (let i = 0; i < n; i++) { const [x, z] = toStudy(...at); at = landingStep(at, toWorld(x + dx, z + dz)); } return toStudy(...at); };
  assert.ok(go(0, 0.3, 60)[1] < float.far);
  assert.ok(go(0.3, 0.3, 700)[0] < float.to);
  assert.ok(go(0.1, -0.3, 60)[1] > float.near);
  at = toWorld(-14, 26);
  assert.ok(go(0, -0.3, 90)[1] < 3);
});

test("the coaching launches lie clear of the ramps and the crews' edge", () => {
  const hulls = trace().filter(({ name, args }) => name === "box" && args[3] === 17 && args[5] === 4.7).map(({ args }) => args);
  assert.equal(hulls.length, 2);
  for (const [x, , z] of hulls) {
    assert.ok(z + 2.5 < dock.near && z - 2.5 > 5);
    assert.ok(ramps.every(([at, w]) => Math.abs(at - x) > w / 2 + 10));
  }
});

test("the City lists 769 Memorial Drive at this building, and only its absent fence is hidden", () => {
  const rows = readFileSync(new URL("../data/addresses.csv", import.meta.url), "utf8").split("\n");
  assert.ok(rows.some((row) => row.includes(`,${study.address},`) && row.includes(`,${study.id},`)));
  const run = streets.perimeters.fences.find(([id]) => id === 3368),
    sites = new Map([[3751, study]]);
  assert.equal(stationWork(sites, run[0], run[1], run[3]), true);
  assert.equal(stationWork(new Map(), run[0], run[1], run[3]), false);
  assert.equal(stationWork(sites, run[0], run[1], run[3].slice(2)), false);
});

test("Riverside’s forward button and guided walk stop beside the free seat", () => {
  const start = [-1043.5, -7211.2], yaw = 279.3 * Math.PI / 180;
  for (const stride of [0.17, 28, 112]) {
    let p = start;
    for (let i = 0; i < 200; i++) {
      const { dir, feet, arrived } = dockApproach(p, yaw, stride);
      p = landingStep(p, p.map((v, j) => v + dir[j] * feet));
      if (arrived) break;
    }
    const [x, z] = toStudy(...p);
    assert.ok(Math.abs(x - gangway.x) < 1 && z > float.near && z < float.far);
    assert.equal(landingHeight(...p), float.top);
    assert.equal(dockApproach(p, yaw, -28), null);
  }
  assert.equal(dockApproach(start, yaw, -28), null);
  assert.equal(dockApproach(start, yaw + Math.PI, 28), null);
  assert.equal(dockApproach(toWorld(gangway.x + 5, 6), yaw, 28), null);
});

test("nearby photographic paint follows both doorways without adding distant geometry", async (t) => {
  const { Group, Texture, TextureLoader } = await import("three");
  const loader = t.mock.method(TextureLoader.prototype, "load", () => new Texture());
  const sample = (fine) => {
    const group = new Group();
    trace({ dist: fine ? 45 : 380, photoGroup: group });
    return group.children;
  };
  assert.equal(sample(false).length, 0);
  assert.equal(loader.mock.callCount(), 0);
  const near = sample(true);
  assert.equal(loader.mock.callCount(), 1);
  assert.equal(loader.mock.calls[0].arguments[0], "walk/summer-photos/riverside/doors.jpg");
  assert.deepEqual(near.map((m) => m.geometry.index.count / 3).sort((a, b) => a - b), [4, 16]);
  for (const mesh of near) {
    assert.equal(mesh.userData.rows.length, mesh.geometry.index.count / 3);
    assert.ok(mesh.userData.rows.every((row) => row === 3751));
    assert.ok(mesh.geometry.attributes.uv.array.every((v) => v > 0 && v < 1));
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  }
});
