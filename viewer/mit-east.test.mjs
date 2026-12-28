import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group } from "three";
import { Draw, metres } from "./campus/west-geometry.mjs";
import { eastArchitecture } from "./campus/east-architecture.mjs";
import roofs from "./campus/east-roofs.json" with { type: "json" };
import { plan, westBuilding, unit } from "./campus/west-plan.mjs";
import { eastSchedule, eastBuilding, paintEast } from "./campus/east-plan.mjs";

const data = (file) => JSON.parse(gunzipSync(readFileSync(new URL("../" + file, import.meta.url))));
const { B, P } = data("walk/sites.dat");
const byRow = new Map(B.map((b) => [b[4], b]));

test("East Campus drawings match cambridge-2026-12-23 rows, IDs and parcel relationships", () => {
  const rows = B.filter(eastBuilding);
  assert.equal(rows.length, Object.keys(eastSchedule).length);
  for (const b of rows) {
    const [id, , , polys, row, links] = b;
    assert.ok(P[links[0][0]], id);
    assert.equal(westBuilding(b), null);
    assert.equal(eastBuilding([id + "X", null, "BLDG", polys, row]), null);
    assert.equal(eastBuilding([id, null, "OUTBLDG", polys, row]), null);
    if (roofs[row]) assert.equal(roofs[row][0], id);
  }
  for (const row of [17064, 17067, 17173, 17172, 17071]) {
    const b = byRow.get(row);
    assert.equal(P[b[5][0][0]][1], "52A-21");
  }
  for (const row of [18211, 18213]) {
    const b = byRow.get(row);
    assert.equal(b[1], null);
    assert.deepEqual(
      b[5].map(([i]) => P[i][1]),
      ["48-159", "48-160"],
    );
  }
  assert.equal(P[byRow.get(15492)[5][0][0]][1], "48-157");
});

test("Illustrated elevations, court surfaces and tiered meshes are finite and pickable", () => {
  let count = 0;
  for (const [id, , , [poly], row] of B.filter(eastBuilding)) {
    const rings = poly.map(r => Array.from({length:r.length / 2}, (_, i) => plan(r[2*i]/10, r[2*i+1]/10)));
    const s = eastSchedule[row];
    if (!s || s[0] !== id) continue;
    const g = new Draw(new Group(), null);
    eastArchitecture(g, row, rings, s, true);
    const mesh = g.build(s[4], row);
    assert.equal(mesh.userData.landmarkRow, row);
    const { position, color, detail } = mesh.geometry.attributes;
    for (const attr of [position, color, detail]) assert.ok(attr.array.every(Number.isFinite), id);
    assert.equal(position.count % 3, 0);
    assert.equal(position.count, color.count);
    mesh.geometry.computeBoundingBox();
    const peak = (mesh.geometry.boundingBox.max.y / metres) * unit;
    if ([17173, 17064, 4091, 15492, 18213].includes(row)) assert.ok(Math.abs(peak - s[1]) < 1.8, id + " " + peak);
    count++;
  }
  assert.equal(count, Object.keys(eastSchedule).length);
  let surfaces = 0;
  paintEast((ring, c, level) => {
    assert.ok(ring.length >= 3 && ring.flat().every(Number.isFinite));
    assert.ok(c && level);
    surfaces++;
  });
  assert.ok(surfaces >= 20);
});
