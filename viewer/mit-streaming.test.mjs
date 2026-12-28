import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { BufferGeometry, Group } from "three";
import { dispose, publishReused } from "./dispose.js";
import { finishNow } from "./slices.mjs";
import { eastWalkSteps } from "./campus/east-site.mjs";
import { westWalkSteps } from "./campus/west-site.mjs";
import { architecture } from "./campus/west-architecture.mjs";
import { plan, westBuilding } from "./campus/west-plan.mjs";
import { inTowerRange } from "./campus/walk-priority.mjs";
import { districtLayer } from "./districts.mjs";
import { Draw, glass } from "./campus/west-geometry.mjs";

const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
const byRow = new Map(B.map((b) => [b[4], b]));
const flat = { enabled: false, elevationAt: () => 0 };

function prepare(rows, center, previous, terrain = flat) {
  const ground = new Group(), solids = new Group();
  function* build() {
    for (const steps of [eastWalkSteps, westWalkSteps])
      yield* steps(ground, solids, rows, terrain, ...center, previous);
  }
  return { ground, solids, steps: build() };
}

function publish(next) {
  finishNow(next.steps);
  publishReused(next.solids);
  dispose(next.ground);
  return next.solids;
}

test("a block return keeps the fine window drawing on both sides of the old Ashdown cutoff", () => {
  const row = byRow.get(3906);
  const before = publish(prepare([row], [2706, -6943]));
  const after = publish(prepare([row], [2836, -6856]));
  const mesh = after.children[0];
  assert.equal(mesh.userData.landmarkRow, 3906);
  const { position } = mesh.geometry.attributes;
  const rings = row[3][0].map((ring) =>
    Array.from({ length: ring.length / 2 }, (_, k) => plan(ring[k * 2] / 10, ring[k * 2 + 1] / 10)),
  );
  const reference = new Draw(null, null, flat);
  architecture(reference, row[4], rings, westBuilding(row), true);
  const source = reference.build("Reference").geometry;
  const expanded = mesh.geometry.toNonIndexed();
  assert.ok(position.count > 100);
  assert.ok(mesh.geometry.index.count > position.count);
  assert.deepEqual(before.children[0].geometry.index.array, mesh.geometry.index.array);
  for (const name of ["position", "color", "detail", "normal"]) {
    assert.deepEqual(before.children[0].geometry.getAttribute(name).array, mesh.geometry.getAttribute(name).array);
    assert.deepEqual(expanded.getAttribute(name).array, source.getAttribute(name).array);
  }
  source.dispose();
  expanded.dispose();
  dispose(before);
  dispose(after);
});

test("a cancelled Walk rebuild leaves published models visible until the next block commits", () => {
  const rows = [byRow.get(3906), byRow.get(17054)];
  const visible = publish(prepare(rows, [4406, -7355]));
  const [east, west] = visible.children;
  assert.deepEqual([east, west].map((m) => m.userData.landmarkRow), [17054, 3906]);
  let disposed = 0;
  for (const m of [east, west]) m.geometry.addEventListener("dispose", () => disposed++);
  const aborted = prepare(rows, [4520, -7300], visible);
  while (!aborted.solids.children.length) assert.equal(aborted.steps.next().done, false);
  assert.ok(aborted.solids.children[0].isGroup);
  aborted.steps.return();
  dispose(aborted.ground);
  dispose(aborted.solids);
  assert.equal(east.parent, visible);
  assert.equal(west.parent, visible);
  assert.equal(disposed, 0);
  const next = prepare(rows, [4600, -7300], visible);
  finishNow(next.steps);
  assert.equal(visible.children.length, 2);
  const committed = publish(next);
  dispose(visible);
  assert.equal(disposed, 0);
  assert.equal(east.parent, committed);
  assert.equal(west.parent, committed);
  const last = publish(prepare([rows[1]], [4900, -7300], committed));
  dispose(committed);
  assert.equal(disposed, 1);
  assert.equal(east.parent, last);
  dispose(last);
  assert.equal(disposed, 2);
});

test("grade, footprint and City identity changes cannot reuse a stale drawing", () => {
  const row = structuredClone(byRow.get(3906)), pt = [2836, -6856];
  const raised = { enabled: false, elevationAt: () => 7 };
  const original = publish(prepare([row], pt));
  const higher = publish(prepare([row], pt, original, raised));
  assert.notEqual(original.children[0], higher.children[0]);
  const y = (g) => g.children[0].geometry.attributes.position.getY(0);
  assert.ok(Math.abs(y(higher) - y(original) - 7) < 1e-4);
  row[3][0][0][2] += 2;
  const changed = publish(prepare([row], pt, higher, raised));
  assert.equal(higher.children.length, 1);
  assert.notEqual(changed.children[0], higher.children[0]);
  row[0] += "-other";
  const missing = publish(prepare([row], pt, changed, raised));
  assert.equal(missing.children.length, 0);
  for (const group of [original, higher, changed, missing]) dispose(group);
});

test("indexed panels preserve every corner of the flat-shaded triangles, including seams", () => {
  const g = new Draw(null, null, flat);
  const a = [1011, 1222, 0], b = [1017.125, 1222, 0], c = [1017.125, 1222, 6], d = [1011, 1222, 6];
  function panels() {
    g.quad(a, b, c, d, 0x374a56, glass);
    g.tri(a, b, c, 0x77462b);
    g.tri(a, c, d, 0x5e3d26);
    g.tri(a, b, c, 0x77462b, glass);
    g.tri(a, c, d, 0x77462b);
    g.tri(a, b, c, 0x77462b);
    g.tri(a, c, [1011, 1223, 6], 0x77462b);
    g.tri(a, a, a, 0x413426);
  }
  panels();
  const full = g.build("Reference").geometry;
  const source = new BufferGeometry();
  source.setAttribute("position", full.attributes.position.clone());
  source.computeVertexNormals();
  const normals = Int8Array.from(source.attributes.normal.array, (x) => Math.round(127 * x));
  panels();
  const { geometry } = g.build("Wall", 1);
  assert.equal(geometry.index.count, source.attributes.position.count);
  const expanded = geometry.toNonIndexed();
  const attr = expanded.attributes;
  for (const name of ["position", "color", "detail"])
    assert.deepEqual(attr[name].array, full.attributes[name].array);
  assert.deepEqual(attr.normal.array, normals);
  assert.ok(attr.normal.normalized && attr.color.normalized);
  for (const geo of [full, geometry, expanded, source]) geo.dispose();
});

test("the First Street block handoff keeps 165 Main within the illustrated skyline", () => {
  const tower = byRow.get(17471).slice();
  const ring = tower[3][0][0];
  const xs = ring.filter((_, i) => i % 2 === 0).map(x => x / 10);
  const ys = ring.filter((_, i) => i % 2 === 1).map(y => y / 10);
  tower.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  assert.ok(inTowerRange(tower, 8981, -5698));
  assert.ok(inTowerRange(tower, 9001, -5543));
  assert.ok(!inTowerRange(tower, 9800, -5543));
  tower[0] = "other";
  assert.ok(!inTowerRange(tower, 9001, -5543));
});

test("the district reflection field includes campus roofs without drawing their walls", t => {
  const doc = globalThis.document;
  t.after(() => {
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  });
  const starts = [];
  const ctx = { setTransform() {}, beginPath() {}, lineTo() {}, closePath() {}, fill() {},
    moveTo(x, y) { starts.push([x, y]); } };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const luke = byRow.get(14062), tower = byRow.get(17471);
  const sites = new Map([[14062, { height: 79.1 }]]);
  const layer = districtLayer({ sites, group: new Group(), near: [luke], roofRows: [luke, tower],
    x: 8008, y: -5763, mobile: true });
  const [x, y] = tower[3][0][0];
  assert.ok(starts.some(([u, v]) => u === x / 10 && v === y / 10));
  assert.ok(!layer.sites.has(17471));
  layer.field.texture.dispose();
});
