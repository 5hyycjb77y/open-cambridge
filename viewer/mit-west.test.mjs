import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group } from "three";
import { sharedPeak } from "./shared-peak.mjs";
import { Draw } from "./campus/west-geometry.mjs";
import { architecture } from "./campus/west-architecture.mjs";
import roofs from "./campus/west-roofs.json" with { type: "json" };
import { createWalls } from "./roam.mjs";
import { drawWestWalk } from "./campus/west-site.mjs";
import {
  world,
  plan,
  schedule,
  westBuilding,
  towerBarrier,
  unit,
  oval,
  metres,
  paintWest,
  pavilions,
  tennis,
  trackRing,
  replacedFence,
} from "./campus/west-plan.mjs";

const data = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../" + name, import.meta.url))));
const { B, P } = data("walk/sites.dat");
const byRow = new Map(B.map((b) => [b[4], b]));
const illustrated = B.filter(westBuilding);

test("MIT West checks both footprint identifiers, preserves overlaps and leaves W18 unmeasured in the city layer", () => {
  assert.equal(illustrated.length, Object.keys(schedule).length);
  for (const b of illustrated) {
    const [id, , , polygons, row] = b;
    assert.equal(westBuilding([id + "x", null, "BLDG", polygons, row]), null);
    assert.equal(westBuilding([id, null, "OUTBLDG", polygons, row]), null);
  }
  const linde = byRow.get(17981);
  assert.equal(linde[0], "708-3");
  assert.equal(linde[1], null);
  assert.ok(!linde[6]);
  assert.equal(linde[5].length, 2);
  assert.equal(P[linde[5][0][0]][1], "57-173");
  assert.equal(P[byRow.get(3922)[5][0][0]][1], "57-169");
  assert.equal(pavilions.length, 3);
  assert.ok(westBuilding(byRow.get(3505))[1] < westBuilding(byRow.get(17186))[1] / 2);
});

test("the running line is 400 m, the track has eight lanes and field surfaces have finite coordinates", () => {
  const { half, radius, lanes, lane } = oval;
  assert.ok(Math.abs((4 * half + 2 * Math.PI * radius) * metres + 2 * Math.PI * 0.3 - 400) < 0.001);
  assert.equal(lanes, 8);
  assert.equal(tennis.length, 12);
  assert.ok(Math.abs(trackRing(lanes)[0][1] - trackRing(0)[0][1] + lane * 8) < 1e-6);
  for (const atlas of [false, true]) {
    let count = 0;
    paintWest(
      (ring, color, level) => {
        assert.ok(ring.length >= 3 && ring.flat().every(Number.isFinite));
        assert.ok(Number.isFinite(color) && Number.isFinite(level));
        count++;
      },
      () => true,
      atlas,
    );
    assert.ok(count > 1000);
  }
  const { fences } = data("walk/ancillaries.json.gz");
  assert.deepEqual(
    fences.filter(([id, kind, , path]) => replacedFence(id, kind, path)).map((r) => r[0]),
    [3761, 3762, 3772],
  );
});

test("the walk builds each illustrated footprint once with finite geometry and its own picking ID", () => {
  const ground = new Group(),
    solids = new Group();
  drawWestWalk(ground, solids, illustrated, { enabled: false, elevationAt: () => 0 }, ...world(1463, 1063));
  const rows = solids.children.map((m) => m.userData.landmarkRow);
  assert.deepEqual(
    rows.sort((a, b) => a - b),
    illustrated.map((b) => b[4]).sort((a, b) => a - b),
  );
  assert.equal(ground.children.length, 2);
  for (const mesh of [...ground.children, ...solids.children]) {
    const attr = mesh.geometry.attributes;
    const { index } = mesh.geometry;
    const vertices = index?.count ?? attr.position.count;
    assert.ok(vertices >= 3 && vertices % 3 === 0, mesh.name);
    if (index) assert.ok(index.array.every((i) => i < attr.position.count), mesh.name);
    for (const a of Object.values(attr)) {
      assert.equal(a.count, attr.position.count, mesh.name);
      assert.ok(a.array.every(Number.isFinite), mesh.name);
    }
    mesh.geometry.dispose();
  }
});

test("Endicott addition stands clear of the original shell, with its own illustrated collision boundary", () => {
  const b = byRow.get(15699);
  const copy = structuredClone(b);
  const barrier = createWalls([towerBarrier()]);
  const [x, y] = world(1290, 1175);
  assert.ok(barrier.inside(x, y));
  assert.ok(!barrier.inside(...world(1298, 1175)));
  const [u, v] = world(1290, 1168);
  const end = barrier.move(u, v, x - u, y - v);
  assert.ok(!barrier.inside(...end));
  assert.ok(plan(...end)[1] < 1172.02);
  const rings = b[3][0].map(r => Array.from({length:r.length / 2}, (_, i) => plan(r[2*i]/10, r[2*i+1]/10)));
  assert.ok(rings[0].every(([, z]) => z > 1178));
  const g = new Draw(null, null);
  architecture(g, b[4], rings, westBuilding(b), true);
  let crown = 0,
    shutters = 0;
  const { position, color } = g.build("Study").geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / metres + 1180, z = position.getZ(i) / metres + 1030;
    if (z < 1178 && x > 1287 && x < 1295) crown = Math.max(crown, position.getY(i) / metres);
    if (x > 1299.35 && z > 1182 && color.getZ(i) > color.getX(i) * 4) shutters++;
  }
  assert.ok(crown > 22 && crown < 23);
  assert.ok(shutters > 100);
  assert.deepEqual(b, copy);
});

test("the modeled dorms retain their stepped roofs and original mesh identities", () => {
  for (const [row, [id, tiers]] of Object.entries(roofs)) {
    const b = byRow.get(+row);
    assert.equal(b[0], id);
    assert.equal(b[6][3], "F-4");
    assert.ok(Math.abs(tiers.at(-1)[0] * unit - b[6][4]) < 0.24, id);
    let base = 0;
    for (const [h, polys] of tiers) {
      assert.ok(h > base && polys.length > 0, id);
      for (const polygon of polys)
        for (const r of polygon) assert.ok(r.length >= 3 && r.flat().every(Number.isFinite), id);
      base = h;
    }
  }
  assert.equal(roofs[3666][1][1][1].length, 2); // McCormick
  assert.equal(roofs[3659][1][2][1].length, 3); // Simmons
  assert.ok(roofs[17186][1].find(([h]) => h === 54.1)[1][0][0].every(([, z]) => z < 1176));
  assert.ok(sharedPeak(byRow.get(16847)));
});

import { useCampusModel } from "./campus/walk-priority.mjs";
import { districtStudy } from "./districts.mjs";
import { higherEd } from "./higher-ed/index.mjs";

test("active higher education drawings take priority over campus treatments", () => {
  const w36 = byRow.get(3838);
  assert.equal(w36[0], "708-2");
  assert.equal(P[w36[5][0][0]][2], "F_765607_2956345");
  assert.ok(westBuilding(w36));
  assert.ok(useCampusModel(3838, westBuilding(w36), undefined));
  for (const group of higherEd) for (const study of Object.values(group.studies)) {
    // Exercise a future overlap without changing the registered survey or its row.
    assert.equal(useCampusModel(3838, westBuilding(w36), study), false);
    assert.equal(useCampusModel(17920, false, study), false);
  }
  const west = byRow.get(4006);
  assert.ok(districtStudy(west));
  assert.ok(useCampusModel(4006, westBuilding(west), districtStudy(west)));
  assert.equal(useCampusModel(3979, false, districtStudy(byRow.get(3979))), false);
  assert.ok(useCampusModel(17920, false, districtStudy(byRow.get(17920))));
});
