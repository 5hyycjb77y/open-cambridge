import test from "node:test";
import assert from "node:assert/strict";
import { startRide, advance, travel, routePoint } from "./memorial-mobility.mjs";
import { end, segments, sector } from "./memorial-course.mjs";
import { courtWingHeight, nearMemorial, riverDistance, localStreets, illustrateBank, illustrateBankSteps } from "./memorial-layer.mjs";
import { finishNow } from "./slices.mjs";
import { atlasBytes, layerBytes } from "./memorial-buildings-finish.mjs";
import { Box3, Group } from "three";
import { studyFor } from "./avenue-catalog.mjs";
import data from "../walk/memorial-buildings.json" with { type: "json" };
import inventory from "../walk/memorial-park.json" with { type: "json" };
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

test("Bike starts on the waterfront, uses its own mileage and brakes to a stop", () => {
  const s = startRide();
  assert.equal(s.vehicle, "bike");
  assert.equal(s.offset, 0);
  assert.equal((travel(s.vehicle, end) / 5280).toFixed(2), "4.05");
  assert.equal((travel("sweeper", end) / 5280).toFixed(2), "4.03");
  const gas = { gas: true, left: false, right: false, brake: false };
  for (let i = 0; i < 300; i++) advance(s, gas, 1 / 120);
  assert.ok(s.speed > 18);
  for (let i = 0; i < 300; i++) advance(s, { ...gas, brake: true }, 1 / 120);
  assert.equal(s.speed, 0);
});

test("All three vehicles can complete both modes, with timed steering and frozen results", () => {
  for (const type of ["bike", "sweeper", "car"])
    for (const cruise of [false, true]) {
      const s = startRide(type);
      const inputs = { gas: true, left: false, right: false, brake: false };
      const seen = new Set();
      while (!s.finished && s.seconds < 850) {
        const prev = s.d;
        advance(s, inputs, 1 / 120, cruise);
        assert.ok(s.d >= prev && s.d <= end);
        assert.ok(Math.abs(s.offset) <= (type === "bike" ? 1.8 : 5.5));
        seen.add(sector(s.d));
      }
      assert.ok(s.finished);
      assert.deepEqual(
        [...seen],
        segments.map((p) => p[1]),
      );
      if (cruise) assert.equal(s.penalty, 0);
      const frozen = { ...s };
      advance(s, inputs, 0.01, cruise);
      assert.deepEqual(s, frozen);
    }
});

test("Walk's optional layer respects existing owners, the row/ID pair, and the city tree inventory", () => {
  const sites = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const byRow = new Map(sites.B.map((b) => [b[4], b]));
  for (const record of data) assert.equal(byRow.get(record[0])[0], record[7]);
  const b = data
    .filter((d) => d[1] < 300)
    .slice(0, 3)
    .map((d) => byRow.get(d[0]));
  const records = new Map(data.map((d) => [d[0], d]));
  records.set(b[0][4], [...records.get(b[0][4]).slice(0, 7), "mismatch"]);
  const obj = new Group();
  assert.equal(
    illustrateBank(obj, b, byRow, records, new Set([b[1][0]]), new Set([b[2][4]])).size,
    0,
  );
  assert.equal(obj.children.length, 0);
  const streets = { trees: [inventory.trees[0], [0, 0]], lights: [inventory.lamps[0], [0, 0]] };
  const filtered = localStreets(streets);
  assert.deepEqual(filtered.trees, [[0, 0]]);
  assert.deepEqual(filtered.lights, [[0, 0]]);
  assert.equal(streets.trees.length, 2);
  for (let d = 0; d <= end; d += 25) {
    const p = routePoint("bike", d);
    assert.ok(nearMemorial(p.x, p.y));
  }
  assert.ok(!nearMemorial(0, 0));
});

test("the river remains near on open water well past the end of Memorial Drive", () => {
  const { water } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const distance = riverDistance(water);
  assert.equal(riverDistance([])(0, 0, 1200), Infinity);
  assert.equal(distance(0, 0, 1200), 1200);
  for (const [x, y] of [[5182, -8953], [5182, -8797]]) {
    assert.ok(!nearMemorial(x, y, 1150));
    assert.equal(distance(x, y, 1200), 0);
  }
  // Run past two index boundaries, including a repeated point and
  // a closing edge that spans the entire height.
  const points = Array.from({ length: 131 }, (_, i) => [-60000 + i * 1200, -10000]).flat();
  const edge = riverDistance([[[...points, 96000, -10000, 96000, -95000, -60000, -95000]]]);
  assert.equal(edge(0, -3000, 1200), 0);
  assert.equal(edge(-6001, -3000, 1200), 1);
  assert.equal(edge(9603, -9504, 1200), 5);
  assert.equal(edge(0, -995, 1200), 5);
});

test("Mass Ave keeps its named studies and Building 1 while the rest of Killian Court retains the dome", () => {
  const sites = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const byRow = new Map(sites.B.map((b) => [b[4], b]));
  const records = new Map(data.map((d) => [d[0], d]));
  const nearby = [3741, 3800, 17064, 17066, 17067, 17068, 17172].map((r) => byRow.get(r));
  const reserved = new Set(nearby.filter(studyFor).map((b) => b[4]));
  assert.deepEqual(reserved, new Set([3741, 3800, 17064, 17066]));
  const obj = new Group(), otherWings = new Set([17067, 17068, 17172, 17173]);
  assert.deepEqual(illustrateBank(obj, nearby, byRow, records, new Set(), reserved), otherWings);
  assert.equal(obj.children.length, 1);
  const court = obj.children[0];
  assert.deepEqual(new Set(court.userData.rows), otherWings);
  assert.ok(Math.abs(new Box3().setFromObject(court).max.y - 149.1) < 0.01);
  // No hidden second shell behind the real Building 1 wall or its pavilion.
  const { index, attributes: { position } } = court.geometry;
  for (let i = 0; i < court.userData.rows.length * 3; i++) {
    const v = index.getX(i);
    assert.ok(position.getX(v) > -250);
    if (position.getX(v) < -165) assert.ok(position.getZ(v) < 470);
  }
});

test("Walk uploads just the missing waterfront layers once, after a real match and before publishing", async t => {
  const prior = globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas = class {};
  t.after(() => {
    if (prior === undefined) delete globalThis.OffscreenCanvas;
    else globalThis.OffscreenCanvas = prior;
  });
  const records = new Map(data.filter(d => [18211, 18213].includes(d[0])).map(d => [d[0], d]));
  const nearby = [...records.values()].map(d => [d[7], 0, "BLDG", [], d[0]]);
  const byRow = new Map(nearby.map(b => [b[4], b]));
  let worker, uploads = 0, launches = 0, terminated = 0;
  let pixels, requested, atlas;
  const renderer = {
    initTexture(map) {
      atlas = map;
      assert.deepEqual([...map.layerUpdates], requested);
      assert.ok(requested.length > 0 && pixels.length < atlasBytes);
      for (const id of requested) assert.equal(map.image.data[id * layerBytes], id + 1);
      map.clearLayerUpdates();
      assert.equal(map.image.depth * map.image.width * map.image.height * 4, atlasBytes);
      uploads++;
    },
  };
  function draw(group, rows = nearby, previous) {
    return illustrateBankSteps(group, rows, byRow, records, new Set(), new Set(), renderer, ids => {
      requested = ids;
      pixels = new Uint8Array(ids.length * layerBytes);
      ids.forEach((id, i) => pixels.fill(id + 1, i * layerBytes, (i + 1) * layerBytes));
      launches++;
      worker = { terminate() { terminated++; } };
      return worker;
    }, false, previous);
  }
  assert(draw(new Group(), []).next().done);
  assert.equal(launches, 0);
  const first = new Group(), second = new Group();
  const stale = draw(first), active = draw(second);
  const job = stale.next().value;
  assert.equal(active.next().value, job);
  stale.return();
  worker.onmessage({ data: pixels });
  assert.equal(active.next(await job).done, false);
  assert.equal(uploads, 1);
  assert.equal(terminated, 1);
  assert.equal(first.children.length + second.children.length, 0);
  assert.deepEqual(active.next().value, new Set([18211, 18213]));
  assert(second.children.length > 0);
  const used = new Set(second.children.flatMap(o => [...o.geometry.getAttribute("surfaceIndex").array]));
  assert.deepEqual(used, new Set(requested));
  const next = new Group();
  assert(draw(next).next().done);
  assert.equal(next.children[0].material, second.children[0].material);
  assert.equal(launches, 1);
  assert.equal(uploads, 1);

  // A moving block can reuse the raw sectors even after seating the
  // original meshes. Abandoning a replacement must leave them intact.
  const mesh = second.children[0];
  const y = mesh.geometry.attributes.position.getY(0);
  mesh.geometry.attributes.position.setY(0, y + 7);
  const abandoned = draw(new Group(), nearby, second);
  assert(!abandoned.next().done);
  abandoned.return();
  assert.equal(mesh.parent, second);
  const warmed = new Group();
  assert.deepEqual(finishNow(draw(warmed, nearby, second)), new Set([18211, 18213]));
  assert.equal(warmed.children[0].userData.rows, mesh.userData.rows);
  assert.equal(warmed.children[0].geometry.attributes.position.getY(0), y);
  assert.equal(mesh.geometry.attributes.position.getY(0), y + 7);
  const owner = mesh.userData.rows[0];
  records.set(owner, records.get(owner).slice());
  const changed = new Group();
  finishNow(draw(changed, nearby, warmed));
  assert.notEqual(changed.children[0].userData.rows, mesh.userData.rows);
  assert.deepEqual(changed.children[0].userData.rows, mesh.userData.rows);
  assert.equal(uploads, 1);

  // A different group of buildings adds layers in place. Never rewrite
  // the slots still being sampled by the previous block.
  const bank = data.find(d => d[0] === 5036);
  const west = [bank[7], 0, "BLDG", [], bank[0]];
  records.set(bank[0], bank);
  byRow.set(west[4], west);
  const later = draw(new Group(), [...nearby, west]);
  const fill = later.next().value;
  assert.ok(requested.every(id => !used.has(id)));
  worker.onmessage({ data: pixels });
  later.next(await fill);
  assert.equal(uploads, 2);
  for (const id of used) assert.equal(atlas.image.data[id * layerBytes], id + 1);
  assert(later.next().done);
});

test("the illustrated skyline keeps the Great Dome peak off the four wings", () => {
  for (const [row, id] of [[17066, "668-1"], [17068, "668-2"], [17067, "668-3"], [17172, "668-4"]]) {
    const b = [id, 146.8, "BLDG", [], row];
    assert.equal(courtWingHeight(b), 62);
    assert.equal(b[1], 146.8);
    assert.equal(courtWingHeight(["stale", 146.8, "BLDG", [], row]), undefined);
  }
  assert.equal(courtWingHeight(["668-10", 146.8, "BLDG", [], 17173]), undefined);
});

test("the skyline keeps the same court while the detailed block moves along the river", () => {
  const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const byRow = new Map(B.map(b => [b[4], b])), renderer = {};
  const wings = new Set([17068, 17067, 17172, 17173]);
  function view({ close = false, distant = true, skip = new Set(), reserved = new Set([17066]) } = {}) {
    const group = new Group(), near = close ? [byRow.get(17067)] : [];
    const result = illustrateBankSteps(group, near, byRow, new Map(), skip, reserved, renderer, null, distant).next();
    assert.ok(result.done);
    if (!result.value.size) return assert.equal(group.children.length, 0);
    const [mesh] = group.children;
    assert.deepEqual(new Set(mesh.userData.rows), result.value);
    return mesh;
  }
  assert.equal(view({ distant: false }), undefined);
  assert.equal(view({ skip: new Set([byRow.get(17173)[0]]) }), undefined);
  assert.equal(view({ reserved: new Set([17067]) }), undefined);
  const a = view(), b = view({ close: true, distant: false });
  assert.deepEqual(new Set(a.userData.rows), wings);
  assert.notEqual(a.geometry, b.geometry);
  assert.notEqual(a.material, b.material);
  const x = a.geometry.attributes.position, y = b.geometry.attributes.position;
  assert.deepEqual(x.array, y.array);
  x.setY(0, y.getY(0) + 20);
  assert.notEqual(x.getY(0), y.getY(0));
  a.geometry.dispose();
  a.material.dispose();
  const c = view(), full = view({ reserved: new Set() });
  assert.deepEqual(c.geometry.attributes.position.array, y.array);
  assert.deepEqual(new Set(full.userData.rows), new Set([...wings, 17066]));
  for (const mesh of [b, c, full]) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});
