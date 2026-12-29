import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import index from "../walk/house-details/index.json" with { type: "json" };
import houses from "../walk/house-models/index.json" with { type: "json" };
import { detailFor, detailsNear, drawDetail, drawDetailSteps, houseSeats, isMeasured, readDetail } from "./house-details.mjs";
import { createTerrain } from "./terrain.js";
import { wallTone } from "./building-geometry.mjs";
import { modelNote } from "./house-models.mjs";

const root = new URL("../", import.meta.url);
const bytes = (row) => {
  const f = readFileSync(new URL("walk/house-details/" + row + ".bin", root));
  return f.buffer.slice(f.byteOffset, f.byteOffset + f.length);
};
const rows = Object.entries(index.rows);

// A small house for the loader: one wall, one step and one pane, packed as walk_details.py does.
const [row, [id]] = Object.entries(houses.rows).find(([r]) => !index.rows[r]);
const sample = (() => {
  const s = index.scale ?? 200;
  const shape = new Int16Array([[0, 0, 0], [0, 20, 0], [0, 20, 9], [0, 0, 9], [-3, 4, .5], [-3, 8, .5], [0, 8, .5]].flat().map((v) => v * s));
  const corners = new Uint32Array([0, 1, 2, 0, 2, 3, 4, 5, 6]), glass = new Float32Array([-.1, 10, 3, -1, 0, 3, 5]);
  const start = Math.ceil(shape.byteLength / 4) * 4, data = new Uint8Array(start + corners.byteLength + glass.byteLength);
  data.set(new Uint8Array(shape.buffer));
  data.set(new Uint8Array(corners.buffer), start);
  data.set(new Uint8Array(glass.buffer), start + corners.byteLength);
  const entry = { id, file: row + ".bin?v=sample", bytes: data.length, origin: [90000, 90000], bbox: [89997, 90000, 90000, 90020],
    vertices: 7, panes: 1, footing: "#8b877d", groups: [["paint", "#777777", 1], ["wall", "#aabbcc", 2]] };
  return { data: data.buffer, entry };
})();

test("Every measured house is complete and sits on its packed shape", () => {
  assert.deepEqual(readdirSync(new URL("walk/house-details/", root)).sort(), [...rows.map(([r]) => r + ".bin"), "index.json"].sort());
  for (const [row, entry] of rows) {
    assert.equal(entry.id, houses.rows[row]?.[0], row);
    const { groups, panes } = readDetail(bytes(row), entry), [a, b, c, d] = entry.bbox;
    for (const { kind, paint, faces } of groups) {
      assert.ok(["wall", "roof", "brick", "paint"].includes(kind));
      assert.match(paint, /^#[0-9a-f]{6}$/i);
      for (const p of faces.flat()) assert.ok(p.every(Number.isFinite) && p[0] > a - .1 && p[0] < c + .1 && p[1] > b - .1 && p[1] < d + .1, row);
    }
    assert.equal(panes.length, entry.panes, row);
    for (const g of panes) {
      assert.ok(Math.abs(Math.hypot(g.u, g.v) - 1) < 1e-5 && g.width > .2 && g.height > .2, row);
      assert.ok(g.X > a - .1 && g.X < c + .1 && g.Y > b - .1 && g.Y < d + .1, row);
    }
  }
  assert.throws(() => readDetail(sample.data.slice(4), sample.entry), /Incomplete/);
});

test("The six stair mouths meet Walk's grade at both ends of the bottom tread", () => {
  const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))));
  terrain.enabled = true;
  const targets = [18042, 18107, 18112, 18185, 18226];
  const byRow = new Map(targets.map(r => [r, [index.rows[r].id, , "BLDG", , r]]));
  const ordinary = Object.freeze({ base: 30, bottom: 28 });
  const seats = houseSeats(byRow, () => true, terrain, () => ordinary);
  assert.equal(seats.size, targets.length);
  let flights = 0;
  for (const [row, b] of byRow) {
    const { base, bottom } = seats.get(b);
    assert.equal(bottom, Math.min(base, ordinary.bottom));
    const detail = readDetail(bytes(row), index.rows[row]);
    const vertices = detail.groups.flatMap(g => g.faces.flat());
    const { spec, frame } = JSON.parse(readFileSync(new URL("building-models/specs/" + row + ".json", root)));
    const a = frame.x_axis_deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    for (const flight of spec.parts.filter(p => p.type === "steps")) {
      flights++;
      const reach = flight.run * (flight.count - 1);
      for (const end of flight.span) {
        const [x, y] = flight.wall === "front" ? [flight.at - reach, end] : [end, flight.at + reach];
        const X = detail.X + x * c - y * s, Y = detail.Y + x * s + y * c;
        const edge = vertices.filter(([u, v]) => Math.hypot(X - u, Y - v) < .01);
        const top = Math.max(...edge.map(p => p[2]));
        const rise = base + top - terrain.elevationAt(X, Y);
        const expected = (flight.z - top) / (flight.count - 1);
        assert.ok(rise > .25 && rise < .8 && Math.abs(rise - expected) < .22, row + " bottom rise " + rise);
      }
    }
  }
  assert.equal(flights, 6);
});

test("Stair placement skips a fallback, a changed building or mesh, and a district seat", () => {
  const row = 18226, entry = index.rows[row], b = [entry.id, , "BLDG", , row];
  const byRow = new Map([[row, b]]);
  const unexpected = () => assert.fail("should not sample the site");
  const place = (active, seats) => houseSeats(byRow, () => active, {}, unexpected, seats);
  assert.equal(place(false), undefined);
  const prior = new Map([[b, { base: 15 }]]);
  assert.equal(place(true, prior), prior);
  assert.equal(prior.get(b).base, 15);
  byRow.set(row, ["other", , "BLDG", , row]);
  assert.equal(place(true), undefined);
  byRow.set(row, b);
  try {
    index.rows[row] = { ...entry, file: "18226.bin?v=another" };
    assert.equal(place(true), undefined);
  } finally {
    index.rows[row] = entry;
  }
});

test("Drawing keeps every triangle and pane, and reuses the prepared house", () => {
  const { data, entry } = sample, detail = readDetail(data, entry), lists = [];
  const batch = { mat: { uuid: "m" }, extend: (list) => lists.push(list) };
  const surfaces = Object.fromEntries(["wall", "roof", "brick", "paint"].map((k) => [k, { batch, tint: [1, 1, 1] }]));
  let panes = 0;
  const draw = () => drawDetail(detail, +row, { surfaces, pane: () => panes++, linear: () => [1, 1, 1] });
  assert.equal(draw(), entry.panes);
  assert.equal(panes, entry.panes);
  const triangles = entry.groups.reduce((n, g) => n + g[2], 0);
  assert.equal(lists.reduce((n, l) => n + l.xyz.length / 9, 0), triangles);
  for (const l of lists) assert.ok(l.xyz.length === l.cols.length && l.uv.length * 3 === l.xyz.length * 2 && [...l.uv, ...l.cols].every(Number.isFinite));
  const first = lists.splice(0);
  draw();
  assert.deepEqual(lists.map((l, i) => l === first[i]), first.map(() => true));
});

test("A house without glass is drawn as modeled, with no openings added", () => {
  // The same house as walk_details.py packs it when the photo shows only blank walls.
  const data = sample.data.slice(0, -7 * 4), entry = { ...sample.entry, bytes: data.byteLength, panes: 0 };
  const detail = readDetail(data, entry), whole = readDetail(sample.data, sample.entry);
  assert.deepEqual(detail.panes, []);
  assert.deepEqual(detail.groups.map((g) => g.faces), whole.groups.map((g) => g.faces));
  let triangles = 0;
  const batch = { mat: { uuid: "m" }, extend: (list) => { triangles += list.xyz.length / 9; } };
  const surfaces = Object.fromEntries(["wall", "roof", "brick", "paint"].map((k) => [k, { batch, tint: [1, 1, 1] }]));
  assert.equal(drawDetail(detail, +row, { surfaces, pane: () => assert.fail("drew a pane"), linear: () => [1, 1, 1] }), 0);
  assert.equal(triangles, detail.triangles);
  assert.throws(() => readDetail(data, { ...entry, panes: 1 }));
});

test("Another building ID or a failed request keeps Walk's own openings, then retries", async (t) => {
  const { data, entry } = sample, b = [id, , , , +row], [x, y] = entry.origin;
  index.rows[row] = entry;
  t.after(() => { delete index.rows[row]; });
  assert.ok(isMeasured(b) && !isMeasured(["another", , , , +row]));
  const real = globalThis.fetch;
  t.after(() => { globalThis.fetch = real; });
  globalThis.fetch = async () => new Response("", { status: 503 });
  assert.ok((await Promise.allSettled(detailsNear(x, y))).every((r) => r.status === "rejected"));
  assert.equal(detailFor(b), undefined);
  globalThis.fetch = async (path) => {
    assert.equal(path, "walk/house-details/" + entry.file);
    return new Response(data);
  };
  await Promise.all(detailsNear(x, y));
  assert.equal(detailFor(b).panes.length, entry.panes);
  assert.equal(detailFor(["another", , , , +row]), undefined);
  assert.equal(detailsNear(x + 5000, y).length, 0);
});

test("The building panel separates measured openings from Walk's estimates", () => {
  const b = [id, , , , +row];
  assert.match(modelNote(b, true), /Street details use photo measurements/);
  assert.match(modelNote(b, true), /Hidden openings.*estimates/);
  assert.doesNotMatch(modelNote(b, true), /Walk estimates/);
  assert.match(modelNote(b), /Walk estimates the openings/);
});

test("a broken corner index rejects the entire drawing before it can replace a house", () => {
  const data = sample.data.slice(0), { entry } = sample;
  new Uint32Array(data, Math.ceil(entry.vertices * 6 / 4) * 4, 1)[0] = entry.vertices;
  assert.throws(() => readDetail(data, entry), /index/);
});

test("measured paint keeps winding, UVs, tint and selection through overlapping blocks", () => {
  const { data, entry } = sample;
  const detail = readDetail(data, entry);
  const batch = { mat: { uuid: "m" }, extend() {} };
  const surfaces = Object.fromEntries(["wall", "roof", "brick", "paint"].map((k) => [k, { batch, tint: [1, 1, 1] }]));
  const linear = () => [.24, .32, .86];
  function draw(group, previous) {
    let painted;
    drawDetail(detail, +row, {
      surfaces, group, previous, linear, pane() {},
      paintMesh(list, owner) {
        assert.equal(owner, +row);
        painted = list;
      },
    });
    return painted;
  }
  const a = {}, b = {}, c = {};
  const first = draw(a);
  const points = detail.groups.flatMap(({ faces }) => faces).filter((_, i) => i !== 1).flat();
  // The first triangle is joinery. The horizontal cap in the wall group
  // also belongs to the painted batch, in source order.
  assert.deepEqual(first.xyz, new Float32Array(points.flatMap(([x, y, z]) => [x, z, -y])));
  assert.deepEqual(first.uv, new Float32Array(points.flatMap(([x, y]) => [x / 8, y / 8])));
  assert.deepEqual(first.cols, new Float32Array(points.flatMap(([, , z]) => linear().map(v => v * wallTone(z)))));
  assert.equal(draw(b, a), first);
  assert.equal(draw(c, b), first);
  assert.notEqual(draw({}, {}), first, "do not pin an expanded mesh to its downloaded source");
  surfaces.wall.tint = [.5, 1, 1];
  assert.notEqual(draw({}, c), first, "a finish change replaces the prepared data");
});

test("an interrupted paint pass never publishes partial arrays", () => {
  const { data, entry } = sample;
  const detail = readDetail(data, entry);
  const group = {}, work = detail.groups[0];
  const count = 5000;
  const indices = new Uint32Array(count * 3);
  for (let i = 0; i < count; i++) indices.set(work.indices, i * 3);
  detail.groups = [{ kind: "paint", paint: work.paint, indices }];
  detail.triangles = count;
  let painted;
  const options = {
    group, surfaces: { paint: { batch: { mat: { uuid: "paint" } } } },
    linear: () => [1, 1, 1], pane() {}, paintMesh(list) { painted = list; },
  };
  const steps = drawDetailSteps(detail, +row, options);
  assert.equal(steps.next().done, false);
  steps.return();
  assert.equal(painted, undefined);
  drawDetail(detail, +row, options);
  assert.equal(painted.xyz.length, count * 9);
});
