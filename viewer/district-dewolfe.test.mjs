import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { studies, outline, walls, floor, draw } from "./district-dewolfe.mjs";
import { seatDrop } from "./building-seats.mjs";
import { districtLayer, districtSites, districtStudy, stationWork } from "./districts.mjs";
import { gateOpenings, gates } from "./neighborhood-gates.mjs";
import { buildingSite, createTerrain, seatBuildings } from "./terrain.js";
import { readCity } from "./context.js";
import { Group, MeshBasicMaterial } from "three";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { districtFrames } from "./district-frames.mjs";
import { ensureTiles, shellInputs } from "./houses.js";
import { levelSurfaces } from "./walker-footing.mjs";
import { waterMask } from "./water-recovery.mjs";
import { docksOf } from "../river/crews.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, streets, water } = await readCity();
const ancillaries = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
const b = B.find((i) => i[4] === 5);
const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form"].map((k) => [k, keep(k)])) };
}
const frame = { front: true, dist: 60, fine: true, mobile: false, X: 0, Y: 0, u: 1, v: 0, roof: [], rise: () => floor - 1 };

test("the boathouse floor, not its river wall, meets Memorial Drive", () => {
  assert.equal(studies[5].id, b[0]);
  terrain.enabled = true;
  const { base, bottom, street } = buildingSite(b, terrain, streets);
  assert.ok(Math.abs(base + floor - street) < 3, `floor ${base + floor}, street ${street}`);
  assert.ok(bottom <= base);
  assert.equal(seatDrop(B.find((i) => i[4] === 6)), 0);
  assert.equal(seatDrop([b[0] + "x", 0, 0, 0, 5]), 0);
});

test("every new wall stays beneath the surveyed eaves", () => {
  const inside = (x, z) => {
    let hit = false;
    outline.forEach(([a, c], i) => {
      const [A, C] = outline[(i + 1) % outline.length];
      if (c > z !== C > z && x < a + ((A - a) * (z - c)) / (C - c)) hit = !hit;
    });
    return hit;
  };
  for (const [x, z, t, w] of walls)
    for (const s of [0.2, w / 2, w - 0.2]) assert.ok(inside(x + Math.cos(t) * s, z - Math.sin(t) * s), [x, z, s].join());
});

test("drawing uses finite shapes and declines without terrain", () => {
  const { p, calls } = recorder();
  assert.equal(draw({ ...frame, rise: undefined }, p), false);
  assert.equal(calls.length, 0);
  assert.equal(draw({ ...frame, front: false }, p), true);
  assert.equal(calls.length, 0);
  assert.ok(draw(frame, p));
  for (const call of calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  const words = calls.filter(([k]) => k === "sign").map((c) => c[6]);
  assert.deepEqual(words, ["DEWOLFE", "BOATHOUSE"]);
  const far = recorder();
  draw({ ...frame, dist: 500, fine: false }, far.p);
  assert.ok(far.calls.length < calls.length / 2, `${far.calls.length} of ${calls.length}`);
});

test("only the matching survey walls and fence end give way", () => {
  const sites = new Map([[5, studies[5]]]);
  let hidden = 0;
  for (const [id, kind, , path] of ancillaries.walls) if (stationWork(sites, id, kind, path)) hidden++;
  assert.equal(hidden, 5);
  const [, , , wall] = ancillaries.walls.find((w) => w[0] === 962);
  assert.ok(!stationWork(new Map(), 962, "RETWALL", wall));
  assert.ok(!stationWork(sites, 962, "RETWALL", wall.with(0, 0)));
  const fence = ancillaries.fences.find((w) => w[0] === 18371);
  const parts = gateOpenings(sites, gates)(18371, "FENCE", fence[3]);
  assert.equal(parts.length, 1);
  assert.deepEqual(parts[0].slice(0, -2), fence[3].slice(0, -2));
});

test("a flat view restores the City walls and the complete fence", () => {
  const sites = (enabled) => districtSites([b], 1108, -8930, false, () => true, null, new Map(), enabled);
  assert.equal(sites(true).get(5), studies[5]);
  const flat = sites(false);
  assert.equal(flat.size, 0);
  assert.equal(gateOpenings(flat, gates), undefined);
  for (const [id, kind, , path] of ancillaries.walls) assert.equal(stationWork(flat, id, kind, path), false);
  for (const changed of [b.with(6, null), b.with(6, b[6].with(0, "new survey")), b.with(6, b[6].with(4, 60))]) {
    assert.equal(seatDrop(changed), 0);
    assert.equal(districtStudy(changed), undefined);
  }
});

test("BU floats meet both river levels and the boards support visitors all the way down", async (t) => {
  assert.equal(await ensureTiles(...b.box.slice(0, 2)), 0);
  const { model } = shellInputs([b], 1e5, 1e5).houses[0];
  const wet = waterMask(water);
  t.after(() => terrain.setRoutes(true, true));
  for (const memorial of [true, false]) {
    terrain.setRoutes(true, memorial);
    const { base } = buildingSite(b, terrain, streets);
    const { faces } = wallPlanes(model, dimensions(model), null, null, null, () => {});
    const { f } = districtFrames(b, faces, studies[5], streets).find(({ f }) => f.front);
    const world = (x, z) => [f.X + x * f.u + z * f.v, f.Y + x * f.v - z * f.u];
    const group = new Group(), ground = new Group();
    const waterOffset = memorial ? 4.5 : 0.13;
    ground.userData.waterOffset = waterOffset;
    const river = terrain.waterAt(...world(66, -116)) - waterOffset;
    const layer = districtLayer({
      sites: new Map([[5, studies[5]]]), group, ground, streets, terrain,
      near: [b], field: {}, sky: {}, x: f.X, y: f.Y, fineRange: 0, mobile: !memorial,
      riseAt: (_, x, y) => terrain.elevationAt(x, y) - base,
    });
    assert.ok(layer.draw(b, faces, []));
    // Stop once the deck and ramp instances are mounted, before the glass
    // and lettering need a browser canvas.
    for (const _ of layer.finishSteps()) if (group.getObjectByName("District masonry and trim")) break;
    const finish = { mat: new MeshBasicMaterial(), w: 1, h: 1 };
    seatBuildings(group, terrain, { find: () => b, streets, mats: { solid: finish, brick: finish } });
    const close = (a, b) => assert.ok(a != null && Math.abs(a - b) < 0.045, a + " vs " + b);
    for (const [start, end, at] of [
      [77, 124.5, d => world(66, -d)],
      [119, 169, d => world(d, -77)],
      [119, 169, d => world(d, -101)],
    ]) {
      const surface = levelSurfaces([group], ...at((start + end) / 2), river);
      let previous = layer.dockHeight(...at(start));
      for (let d = start; d <= end; d += 0.5) {
        const p = at(d), top = layer.dockHeight(...p);
        assert.ok(wet(...p) && top !== null && top > river && top <= previous + 0.001 && previous - top < 0.16, p.join());
        close(surface.under(...p, base + 12), top);
        previous = top;
      }
      close(previous, river + 1.05);
      close(surface.under(...at(end), river), river - 0.25);
    }
    close(layer.dockHeight(...world(66, -75)), base + 11.7);
    assert.equal(layer.dockHeight(...world(145, -89)), null);
    const { at, way } = docksOf("bu")[0];
    for (const d of [-28, 0, 28]) {
      const p = n => [at[0] + d * way[0] + n * way[1], at[1] + d * way[1] - n * way[0]];
      assert.equal(layer.dockHeight(...p(2.8)), null);
      close(layer.dockHeight(...p(3)), river + 1.05);
    }
    layer.dispose();
  }
});
