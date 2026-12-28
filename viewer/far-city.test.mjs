import assert from "node:assert/strict";
import test from "node:test";
import { Group } from "three";
import { farCitySteps, shell, simplify } from "./far-city.mjs";
import { finishNow } from "./slices.mjs";

const box = (x, y, w, d) => [x * 10, y * 10, (x + w) * 10, y * 10, (x + w) * 10, (y + d) * 10, x * 10, (y + d) * 10];
const faces = (polygons, height) => {
  const out = [];
  shell(polygons, height, (x, y, z, n, part) => out.push({ at: [x, y, z], n, part }));
  return out;
};

test("outlines lose survey noise and keep their corners", () => {
  const noisy = [0, 0, 200, 3, 400, 0, 402, 200, 400, 300, 200, 298, 0, 300, -4, 150];
  assert.deepEqual(simplify(noisy), [0, 0, 400, 0, 400, 300, 0, 300]);
  const ell = [0, 0, 600, 0, 600, 200, 200, 200, 200, 600, 0, 600];
  assert.deepEqual(simplify(ell), ell);
});

test("walls and roofs face outward whichever way the survey ring runs", () => {
  const ring = box(0, 0, 40, 30), back = [];
  for (let i = ring.length - 2; i >= 0; i -= 2) back.push(ring[i], ring[i + 1]);
  for (const r of [ring, back]) for (const height of [25, 80]) {
    const f = faces([[r]], height);
    assert.equal(f.length % 3, 0);
    for (let i = 0; i < f.length; i += 3) {
      const [a, b, c] = f.slice(i, i + 3).map((v) => v.at), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
      const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], n = f[i].n;
      assert.ok(cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] > 0, "winding agrees with the normal");
      const mid = [a, b, c].reduce((s, v) => s.map((q, k) => q + v[k] / 3), [0, 0, 0]);
      if (f[i].part === "wall") assert.ok((mid[0] - 20) * n[0] + (mid[2] + 15) * n[2] > 0);
      else assert.ok(n[1] > 0);
    }
    assert.equal(Math.max(...f.map((v) => v.at[1])), height);
    assert.equal(f.some((v) => v.part === "hip"), height === 25);
  }
});

test("the city builds in tiles, and hides what the block already draws", () => {
  const building = (row, x, y) => ["b" + row, 30, "BLDG", [[box(x, y, 40, 30)]], row, []];
  const buildings = [building(3, 0, 0), building(700, 5000, 0), ["shed", 9, "OUTBLDG", [[box(9, 9, 9, 9)]], 5, []]];
  for (const b of buildings) {
    const r = b[3][0][0];
    b.box = [r[0] / 10, r[1] / 10, r[2] / 10, r[5] / 10];
  }
  const group = new Group();
  const city = finishNow(farCitySteps({ buildings, trees: [[100, 200, 12]], from: [0, 0], heightOf: (b) => b[1], colorOf: () => 0x996655, terrain: { elevationAt: () => 7 }, group }));
  assert.equal(city.tiles.length, 2);
  const [near, far] = city.tiles;
  assert.equal(near.meshes.length, 2);
  const rows = new Set(near.meshes[0].geometry.attributes.row.array);
  assert.deepEqual([...rows], [3], "sheds are left out");
  near.meshes[0].geometry.computeBoundingBox();
  assert.equal(near.meshes[0].geometry.boundingBox.max.y, 37);
  city.see(0, 0, 2000);
  assert.deepEqual([near.meshes[0].visible, far.meshes[0].visible], [true, false]);
  city.hide(new Set([3]));
  city.see(0, 0, 9000);
  assert.equal(far.meshes[0].visible, true);
});
