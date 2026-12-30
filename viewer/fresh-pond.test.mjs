import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { createTerrain, drapeGround, sampleGrid, terrainSurface } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";
import { drawGround } from "./ground.js";
import { fitPond, paths, stations } from "./build-fresh-pond.mjs";
import fit from "./fresh-pond-grades.json" with { type: "json" };
import data from "../data/terrain.json" with { type: "json" };

const read = file => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + file, import.meta.url))));
const { water } = read("sites.dat"), streets = read("streets.json.gz");
const base = createTerrain(data, water), walk = walkSurface(base);

test("Fresh Pond grades reproduce from the shipped terrain and City paths", () => {
  assert.equal(paths.length, 2);
  assert.deepEqual(fitPond(data.grid, (x, y) => sampleGrid(data, x, y), (x, y) => base.waterAt(x, y)), fit);
});

function profile(points, height) {
  let last, slope, peak = 0, change = 0, climb = 0, steep = 0;
  for (const [x, y] of points) {
    const h = height(x, y);
    if (last !== undefined) {
      const rise = h - last;
      if (slope !== undefined) change = Math.max(change, Math.abs(rise - slope));
      peak = Math.max(peak, Math.abs(rise));
      if (Math.abs(rise) > .08) steep++;
      climb += Math.max(rise, 0);
      slope = rise;
    }
    last = h;
  }
  return { peak, change, climb, steep };
}

test("the perimeter and parkway rides are smooth along the center and both shoulders", t => {
  for (const path of paths) {
    const line = [...stations(path, 1)];
    for (const offset of [-6, 0, 6]) {
      const lane = line.map(([x, y], i) => {
        const a = line[Math.max(0, i - 12)], b = line[Math.min(i + 12, line.length - 1)];
        const u = b[0] - a[0], v = b[1] - a[1], scale = offset / Math.hypot(u, v);
        return [x + v * scale, y - u * scale];
      });
      const after = profile(lane, (x, y) => walk.elevationAt(x, y));
      assert.ok(after.peak < .08 && after.change < .015);
      assert.ok(after.climb > 30 && after.climb < 50, "keep the hills without adding artificial climbs");
      if (offset) continue;
      const before = profile(line, (x, y) => base.waterAt(x, y));
      const stats = p => `${(100 * p.peak).toFixed(2)}% peak, ${p.steep} ft over 8%, ${Math.round(p.climb)} ft climbed`;
      t.diagnostic(`${line.length} samples at 1 ft. Before ${stats(before)}. After ${stats(after)}.`);
      assert.ok(after.peak < before.peak && after.change < before.change / 4);
    }
  }
});

test("the actual pavement polygons stay smooth where they split from the bike line", () => {
  const rows = [168, 169, 170, 171, 172, 173, 174, 175, 176, 193, 194, 786, 787, 788,
    800, 801, 802, 803, 804, 812, 813, 814, 815, 816, 817, 818, 819, 820, 821,
    825, 826, 827, 828, 829, 830, 831, 832, 833, 834, 835, 836, 837, 839, 840, 841, 842];
  for (const i of rows) {
    const ring = streets.footpaths[i][0].map(v => v / 10);
    const line = stations([...ring, ...ring.slice(0, 2)], 1);
    assert.ok(profile(line, (x, y) => walk.elevationAt(x, y)).peak < .08, "footpath " + i);
  }
});

test("the rendered path follows the ride and the low ground stays beneath the water", () => {
  const m = { mat: new T.MeshLambertMaterial(), w: 1, h: 1 };
  const x = -9660, y = 1645;
  const g = new T.Group();
  drawGround(g, { footpaths: [streets.footpaths[170]], lawns: [] }, [water[8]], x, y,
    { solid: m, grass: m, pave: m, walk: m }, null, false, false, false, undefined, null, false, null, true, water);
  drapeGround(g, walk, x, y);
  const path = g.getObjectByName("Sidewalks and footpaths").geometry.attributes.position;
  assert.ok(path.count > 20);
  for (let i = 0; i < path.count; i++)
    assert.ok(Math.abs(path.getY(i) - walk.elevationAt(path.getX(i), -path.getZ(i)) - .365) < .001);
  const down = new T.Raycaster(new T.Vector3(-9700, 55, -1645), new T.Vector3(0, -1, 0));
  const surface = down.intersectObject(g.getObjectByName("Curbs, paint and water"))[0];
  const floor = down.intersectObject(g.getObjectByName("Ground and verges"))[0];
  assert.ok(Math.abs(surface.point.y - (base.waterAt(-9700, 1645) - .13)) < .001);
  assert.ok(floor.point.y < surface.point.y);
  const bank = new T.Raycaster(new T.Vector3(-9750, 5, -1645), new T.Vector3(1, 0, 0));
  assert.ok(bank.intersectObject(g.getObjectByName("Curbs, paint and water")).length, "closed bank beside the raised path");
  for (const mesh of g.children) mesh.geometry.dispose();
  m.mat.dispose();
});

test("pond grading is independent of the Charles and leaves unrelated streets and water unchanged", () => {
  const here = [-9660, 1645], height = walk.elevationAt(...here), level = base.waterAt(...here);
  const elsewhere = [[-7600, 1840], [-8900, -430], [-2900, 810], [-5860, -2410], [4220, -7900]];
  const unchanged = elsewhere.map(p => walk.elevationAt(...p));
  assert.ok(height > level + 3);
  for (const avenue of [false, true]) for (const memorial of [false, true]) {
    base.setRoutes(avenue, memorial, true);
    assert.equal(walk.elevationAt(...here), height);
    const tile = terrainSurface(base.window(...here), base.basin);
    assert.equal(tile.elevationAt(...here), height);
    assert.deepEqual(tile.slopeAt(...here), base.slopeAt(...here));
    assert.equal(tile.waterAt(...here), level);
    assert.equal(tile.floorAt(-9700, 1645), base.floorAt(-9700, 1645));
    base.setRoutes(avenue, memorial, false);
    assert.equal(walk.elevationAt(...here), level);
    if (avenue && memorial) assert.deepEqual(elsewhere.map(p => walk.elevationAt(...p)), unchanged);
  }
  base.setRoutes(true, true, true);
  walk.enabled = false;
  assert.equal(walk.elevationAt(...here), 0);
  walk.enabled = true;
});
