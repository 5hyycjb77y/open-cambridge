import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createTerrain, sampleGrid, terrainSurface } from "./terrain.js";
import { grades, greenway } from "./build-greenway.mjs";
import { walkSurface } from "./walk-surface.mjs";
import fit from "./greenway-grades.json" with { type: "json" };

const read = file => readFileSync(new URL("../" + file, import.meta.url));
const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
const data = JSON.parse(read("data/terrain.json"));
const base = createTerrain(data, water), walk = walkSurface(base);
walk.raised = true;

test("greenway grades match the City route, current terrain and bridge profiles", () => {
  assert.deepEqual(grades(data, (x, y) => sampleGrid(data, x, y), (x, y) => base.waterAt(x, y)), fit);
});

// Resample all three City lines at one foot. Use the lower surface through
// the Eliot tunnel and under Longfellow, as Walk does for those paths.
const line = [];
let next = 0;
for (let i = 1; i < greenway.length; i++) {
  const [a, b] = greenway[i - 1], [x, y] = greenway[i], length = Math.hypot(x - a, y - b);
  for (; next < length; next++) line.push([a + (x - a) * next / length, b + (y - b) * next / length]);
  next -= length;
}
test("both sides of the Charles path climb continuously, clear of the ground fill", () => {
  assert.ok(line.length > 28900);
  for (const offset of [-5, 0, 5]) {
    const profile = [];
    for (const [i, point] of line.entries()) {
      const [a, b] = line[Math.max(i - 10, 0)], [c, d] = line[Math.min(i + 10, line.length - 1)];
      const f = offset / Math.hypot(c - a, d - b);
      const x = point[0] + (d - b) * f, y = point[1] - (c - a) * f;
      const below = (x > 8990 && x < 9300) || (x < -5650 && x > -5950 && y < -2250 && y > -2600);
      const h = (below ? walk.land : walk).elevationAt(x, y);
      assert.ok(h > walk.land.floorAt(x, y), "fill over path at " + i);
      if (i) assert.ok(Math.abs(h - profile[i - 1]) < 0.1, "step at " + i);
      if (i >= 10) assert.ok(Math.abs(h - profile[i - 10]) < 0.9, "abrupt climb at " + i);
      profile.push(h);
    }
  }
});

test("worker tiles share the grade and switching off Memorial restores measured ground", () => {
  const points = [[-5363, -1409], [-1117, -5041], [7714, -6511], [-6684, -3915]];
  const original = points.map(p => base.waterAt(...p));
  for (const avenue of [false, true]) {
    base.setRoutes(avenue, true);
    for (const p of points) {
      const tile = terrainSurface(base.window(...p), base.basin);
      assert.equal(tile.elevationAt(...p), base.elevationAt(...p));
      assert.deepEqual(tile.slopeAt(...p), base.slopeAt(...p));
      assert.ok(tile.elevationAt(...p) > tile.waterAt(...p) + 1);
    }
    base.setRoutes(avenue, false);
    assert.deepEqual(points.map(p => base.elevationAt(...p)), original);
    assert.deepEqual(points.map(p => base.waterAt(...p)), original);
  }
  base.setRoutes(true, true);
});
