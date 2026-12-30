import { roofPrint } from "./skyline-finish.mjs";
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

function neighborhood() {
  const group = new Group();
  const positions = [100, 2700, 5300, 7900, 15700];
  const buildings = positions.map((x, row) => {
    const b = ["site " + row, 25, "BLDG", [[box(x, 100, 30, 40)]], row, []];
    b.box = [x, 100, x + 30, 140];
    return b;
  });
  const args = {
    buildings, group, trees: positions.map(x => [x * 10, 900, 12]), from: [100, 100],
    heightOf: b => b[1], colorOf: () => 0x996655, terrain: { elevationAt: () => 7 },
  };
  const steps = farCitySteps(args);
  assert.equal(steps.next().done, false);
  return { group, steps, city: group.userData.city, args };
}

test("visibility keeps its exact reach inside the prefetch margin, with unchanged buildings and trees", () => {
  const { city, group, steps, args } = neighborhood();
  city.hide([0]);
  city.see(100, 100, 2300);
  finishNow(steps);
  assert.deepEqual(city.tiles.map(t => t.x), [1300, 3900]);
  assert.equal(group.children.length, 4);
  const tile = city.tiles[1];
  assert(tile.meshes.every(m => !m.visible));
  city.see(300, 100, 2300);
  assert(tile.meshes.every(m => !m.visible));
  city.see(301, 100, 2300);
  assert(tile.meshes.every(m => m.visible));
  const reference = finishNow(farCitySteps({ ...args, group: new Group() }));
  for (const [i, built] of city.tiles.entries()) {
    const original = reference.tiles[i];
    for (const [name, attribute] of Object.entries(original.meshes[0].geometry.attributes)) {
      assert.deepEqual(built.meshes[0].geometry.attributes[name].array, attribute.array);
    }
    assert.deepEqual(built.meshes[1].instanceMatrix.array, original.meshes[1].instanceMatrix.array);
    assert.deepEqual(built.meshes[1].instanceColor.array, original.meshes[1].instanceColor.array);
  }
});

test("a new view while a tile is being drawn drops the old queue and never publishes duplicates", () => {
  const { city, group, steps } = neighborhood();
  city.see(15700, 100, 2300);
  finishNow(steps);
  assert.deepEqual(city.tiles.map(t => t.x), [16900]);
  assert.equal(group.children.length, 2);
  assert(group.children.every(mesh => mesh.visible));
});

test("a round trip releases remote buffers, keeps shared assets, and can grow the view for flight", async () => {
  const { city, group, steps } = neighborhood();
  city.see(100, 100, 2300);
  finishNow(steps);
  const [house, tree] = city.tiles[0].meshes;
  let released = 0, assets = 0;
  for (const item of [tree, house.geometry]) item.addEventListener("dispose", () => released++);
  for (const item of [tree.material, tree.geometry, house.material]) item.addEventListener("dispose", () => assets++);
  await city.see(15700, 100, 2300);
  assert.equal(released, 2);
  assert.equal(assets, 0);
  assert.equal(house.parent, null);
  assert.equal(tree.parent, null);
  await city.see(100, 100, 2300);
  assert.equal(city.tiles.length, 2);
  assert.equal(group.children.length, 4);
  assert.notEqual(city.tiles[0].meshes[0], house);
  assert.equal(city.tiles[0].meshes[0].material, house.material);
  assert.equal(city.tiles[0].meshes[1].geometry, tree.geometry);
  await city.see(100, 100, 9000);
  assert.equal(city.tiles.length, 4);
  assert.equal(new Set(city.tiles.map(t => t.x)).size, 4);
  assert(group.children.every(mesh => mesh.visible));
});

test("High releases each crown's own instance data and preserves the shared leaf material", async () => {
  const { args } = neighborhood();
  const group = new Group();
  const steps = farCitySteps({ ...args, group, summer: true });
  assert.equal(steps.next().done, false);
  const city = group.userData.city;
  city.see(100, 100, 2300);
  finishNow(steps);
  const tree = city.tiles[0].meshes[1];
  const leaf = tree.material;
  const disposed = [];
  for (const item of [tree, tree.geometry, leaf, leaf.map]) {
    item.addEventListener("dispose", () => disposed.push(item));
  }
  await city.see(15700, 100, 2300);
  assert.equal(disposed.length, 2);
  assert(disposed.includes(tree));
  assert(disposed.includes(tree.geometry));
  await city.see(100, 100, 2300);
  const back = city.tiles[0].meshes[1];
  assert.equal(back.material, leaf);
  assert.notEqual(back.geometry, tree.geometry);
  for (const name of ["crownRoot", "crownType"]) {
    assert.deepEqual(back.geometry.attributes[name].array, tree.geometry.attributes[name].array);
  }
});

test("a finish change mid-build cannot mix old walls with new roofs and trees", () => {
  let style = false;
  const { args } = neighborhood();
  const group = new Group();
  const steps = farCitySteps({
    ...args, group, range: 2300, settings: () => style,
    colorOf: () => style ? 0x0000ff : 0xff0000,
    heightOf: () => style ? 59 : 25,
    terrain: { elevationAt: () => style ? 20 : 7 },
  });
  // The first building is ready, but its trees are not.
  assert.equal(steps.next().done, false);
  style = true;
  const city = finishNow(steps);
  assert.equal(city.tiles.length, 2);
  for (const { meshes: [walls, trees] } of city.tiles) {
    walls.geometry.computeBoundingBox();
    assert.equal(walls.geometry.boundingBox.max.y, 79);
    assert.equal(walls.geometry.attributes.color.getX(0), 0);
    assert.ok(walls.geometry.attributes.color.getZ(0) > .7);
    assert.ok(Math.abs(trees.instanceMatrix.array[13] - 38.6) < .001);
  }
});

test("switching a finish twice during a redraw retains the original tiles until one coherent replacement", async (t) => {
  let style = 0, changes = 0;
  const { args } = neighborhood();
  const group = new Group();
  const city = finishNow(farCitySteps({
    ...args, group, range: 2300, settings: () => style, onChange: () => changes++,
    heightOf: () => 28 + style,
  }));
  const before = group.children.slice();
  assert.equal(before.length, 4);
  const drawn = changes;
  let now = 0;
  t.mock.method(performance, "now", () => now += 4);
  style = 15;
  const update = city.see(100, 100, 2300);
  assert.ok(update);
  assert.deepEqual(group.children, before);
  style = 29;
  city.see(100, 100, 2300);
  assert.deepEqual(group.children, before);
  await update;
  assert.equal(changes, drawn + 1);
  assert.equal(group.children.length, before.length);
  assert(before.every(mesh => mesh.parent === null));
  for (const tile of city.tiles) {
    const g = tile.meshes[0].geometry;
    g.computeBoundingBox();
    assert.equal(g.boundingBox.max.y, 64);
  }
});

test("indexed walls retain both triangles, per-face normals, row numbers and roof geometry", () => {
  for (const height of [25, 70]) {
    const { args } = neighborhood();
    const [b] = args.buildings;
    const city = finishNow(farCitySteps({ ...args, group: new Group(), range: 1200, heightOf: () => height }));
    const g = city.tiles[0].meshes[0].geometry;
    const expected = [];
    shell(b[3], height, (x, y, z, n, part, u, v) => expected.push({ x, y, z, n, u, v }));
    assert.equal(g.index.count, expected.length);
    assert.ok(g.attributes.position.count < g.index.count);
    const { position, normal, uv, row } = g.attributes;
    for (const [i, ref] of expected.entries()) {
      const j = g.index.getX(i);
      assert.equal(row.getX(j), b[4]);
      assert.deepEqual(position.array.slice(3*j, 3*j + 3), new Float32Array([ref.x, ref.y + 7, ref.z]));
      // Only the flat roof gets a print. The 40 ft north edge is the
      // long direction and the 30 ft west edge is the cross direction.
      const expectedUV = ref.n[1] === 1 ? [(-ref.z - 100) / 40 + roofPrint(b[4]), (130 - ref.x) / 30] : [ref.u, ref.v];
      assert.deepEqual(uv.array.slice(2*j, 2*j + 2), new Float32Array(expectedUV));
      assert.deepEqual(normal.array.slice(4*j, 4*j + 3), new Int8Array(ref.n.map(x => Math.round(127 * x))));
    }
  }
});

test("hiding the skyline cancels work, and returning to the displayed finish can reuse its buffers", async (t) => {
  const { args } = neighborhood();
  let style = "old", calls = 0;
  const group = new Group();
  const steps = farCitySteps({
    ...args, group, range: 9000, settings: () => style,
    heightOf: () => { calls++; return style === "old" ? 25 : 55; },
  });
  steps.next();
  steps.next();
  const city = group.userData.city;
  const first = group.children.slice();
  assert.equal(first.length, 2);
  city.pause();
  finishNow(steps);
  assert.equal(calls, 1);
  assert.deepEqual(group.children, first);
  await city.see(100, 100, 9000);
  assert.equal(calls, 4);
  const all = group.children.slice();
  assert.equal(all.length, 8);
  let now = 0;
  t.mock.method(performance, "now", () => now += 4);
  style = "new";
  const updating = city.see(100, 100, 9000);
  const interrupted = calls;
  assert.ok(interrupted < 8);
  city.pause();
  style = "old";
  await updating;
  await city.see(100, 100, 9000);
  assert.deepEqual(group.children, all);
  assert.equal(calls, interrupted);
  style = "new";
  await city.see(100, 100, 9000);
  assert.equal(calls, interrupted + 4);
  assert.ok(all.every(mesh => !mesh.parent));
  assert.equal(group.children.length, 8);
});

test("changing the viewpoint or style before indexing finishes never draws rows from a stale plan", () => {
  const { args } = neighborhood();
  const trees = Array.from({ length: 3000 }, (_, i) => [157000 + i, 100, 8]);
  let level = 1;
  const group = new Group();
  const steps = farCitySteps({
    ...args, trees, group, range: 1000, settings: () => level,
    terrain: { elevationAt: () => level },
  });
  steps.next();
  const city = group.userData.city;
  city.pause();
  city.see(15700, 100, 1000);
  steps.next();
  steps.next();
  level = 10;
  finishNow(steps);
  assert.equal(group.children.length, 2);
  assert.equal(city.tiles.length, 1);
  const [wall, tree] = group.children;
  wall.geometry.computeBoundingBox();
  assert.equal(wall.geometry.boundingBox.max.y, 35);
  assert.equal(tree.count, trees.length);
  for (let i = 0; i < tree.count; i++) assert.ok(Math.abs(tree.instanceMatrix.array[16 * i + 13] - 24.4) < .001);
});

test("a dense tile keeps all wall and roof corners beyond a 16-bit index", () => {
  const { args } = neighborhood();
  const group = new Group();
  // The 50 by 50 grid fits in a single 2,600 foot tile.
  const buildings = Array.from({ length: 2500 }, (_, i) => {
    const x = i % 50 * 50, y = Math.floor(i / 50) * 50;
    const b = ["house", 25, "BLDG", [[box(x, y, 30, 40)]], i, []];
    b.box = [x, y, x + 30, y + 40];
    return b;
  });
  const city = finishNow(farCitySteps({ ...args, buildings, group, trees: [] }));
  const g = city.tiles[0].meshes[0].geometry;
  assert.ok(g.index.array instanceof Uint32Array);
  assert.equal(g.index.count, 36 * buildings.length);
  const last = g.index.getX(g.index.count - 1);
  assert.ok(last > 65535);
  assert.equal(g.attributes.row.getX(last), buildings.length - 1);
});
