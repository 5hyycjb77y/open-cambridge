import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group } from "three";
import { readCity } from "./context.js";
import { districtLayer, districtSites } from "./districts.mjs";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { ensureTiles, hasModel, modelFor } from "./houses.js";
import { riverRows, riverSightlines, riverTile, retainRiverStudies } from "./summer-sightlines.mjs";
import { stride, walkDetail } from "./walk-visibility.mjs";

const read = file => readFileSync(new URL("../" + file.split("?")[0], import.meta.url));

test("the seven Charles models are exact copies of their survey rows", () => {
  const rows = new Map();
  for (const tile of ["D-3","E-3","E-4","F-4"]) {
    const data = read("walk/tiles/" + tile + ".bin");
    let at = 4;
    for (let i = 0; i < data.readUInt32LE(0); i++) {
      const row = data.readUInt32LE(at);
      const end = at + 16 + 12 * (data.readUInt32LE(at+8) + data.readUInt32LE(at+12));
      if (riverRows.includes(row)) rows.set(row, data.subarray(at,end));
      at = end;
    }
  }
  const count = Buffer.alloc(4);
  count.writeUInt32LE(riverRows.length);
  const packed = Buffer.concat([count, ...riverRows.map(row => rows.get(row))]);
  assert.equal(packed.length, riverTile.bytes);
  assert.deepEqual(read("walk/" + riverTile.file), packed);
});

test("DeWolfe stays on the authored model beyond the skyline with no second shell", async t => {
  t.mock.method(globalThis, "fetch", async file => new Response(read(file)));
  const { B, streets } = await readCity();
  const byRow = new Map(B.map(b => [b[4], b]));
  const b = byRow.get(5);
  const [west, south] = b.box;
  const x = west, y = south - 4500 - stride;
  const selected = riverSightlines(byRow, x, y, false, stride);
  assert.ok(selected.has(5));
  assert.ok(!riverSightlines(byRow, x, y-1, false, stride).has(5));
  assert.ok(!riverSightlines(byRow, x, y, true, stride).has(5));
  assert.ok(riverSightlines(byRow, x, south-2550-stride, true, stride).has(5));
  assert.ok(riverSightlines(byRow, -1043, -7211, false, stride).has(5));
  assert.ok(south - y > walkDetail.skyline);
  assert.equal(await ensureTiles(x, y, false, riverTile), 0);
  for (const row of riverRows) {
    assert.ok(hasModel(row));
    const site = byRow.get(row);
    const [east, north] = site.box;
    const at = north - 4500;
    const retained = riverSightlines(byRow, east, at, false, stride);
    const paint = new Map();
    const active = districtSites([site], east, at, false, hasModel, null, paint, true, walkDetail.district);
    retainRiverStudies(retained, active, paint);
    assert.ok(active.has(row) && !paint.has(row), "active study for row " + row);
  }
  const distant = new Map();
  const sites = districtSites([b], x, y, false, hasModel, null, distant, true, walkDetail.district);
  assert.ok(distant.has(5) && !sites.has(5));
  retainRiverStudies(selected, sites, distant);
  assert.ok(sites.has(5) && !distant.has(5));
  const model = modelFor(5);
  const roof = [];
  const { faces } = wallPlanes(model, dimensions(model), null, null, null, pts => roof.push(pts));
  const layer = districtLayer({ group: new Group(), near: [b], x, y, streets, field: {}, sites,
    drawRange: walkDetail.district, overlap: stride + 125, riseAt: () => 21 });
  assert.ok(layer.draw(b, faces, roof));
  assert.equal(faces.length, 0, "open galleries still replace the extruded wall");
  assert.ok(layer.affected.has(5));
  for (const [has, owned, terrain] of [[false, false, true], [true, true, true], [true, false, false]]) {
    const far = new Map();
    const excluded = districtSites([b], x, y, false, () => has, () => owned, far, terrain, walkDetail.district);
    retainRiverStudies(selected, excluded, far);
    assert.equal(excluded.size, 0);
  }
});
