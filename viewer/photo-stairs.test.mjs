import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import index from "../walk/house-details/index.json" with { type: "json" };
import stairs from "./photo-stairs.json" with { type: "json" };
import { insidePolygon } from "./footprint.mjs";
import { localCity } from "./homes/select.mjs";
import { detailFor, drawDetail, houseSeats, houseStreetView, measuredApproach, readDetail } from "./house-details.mjs";
import { pathHeight } from "./homes/grade.mjs";
import { paths } from "./homes/paths.mjs";
import { photoPaths } from "./photo-paths.mjs";
import { createNavigator } from "./navigation.mjs";
import { createWalls } from "./roam.mjs";
import { ensureTiles, hasCloseDetail, hasOpenings } from "./houses.js";
import { photoGates } from "./photo-gates.mjs";
import { buildingSite, createTerrain } from "./terrain.js";
import { Color, Group, MeshBasicMaterial } from "three";
import { wallTone } from "./building-geometry.mjs";
import { walkDetail } from "./walk-visibility.mjs";

const root = new URL("../", import.meta.url);
const { B, P, streets } = await localCity();
const byRow = new Map(stairs.map(([row]) => [row, B.find(b => b[4] === row)]));

test("the 179 Prospect link looks past the street tree toward the porch", () => {
  const house = byRow.get(5538);
  assert.deepEqual(B.filter(b => houseStreetView(b, streets)).map(b => b[4]).sort((a, b) => a - b), [5538, 18071]);
  assert.equal(houseStreetView(["other", ...house.slice(1)], streets), undefined);
  assert.equal(houseStreetView(house, { trees: [] }), undefined);
  const [x, y, tx, ty] = houseStreetView(house, streets);
  const nav = createNavigator(streets.paths), road = nav.nearest(x, y);
  assert.equal(nav.sample(road).name, "Prospect St");
  assert.ok(road.dist < .1);
  assert.ok(house[3].some(ring => insidePolygon(ring, 10 * tx, 10 * ty)));
  assert.equal(createWalls(B.filter(b => b !== house)).reach(x, y, tx - x, ty - y), 1);
  const [east, north] = streets.trees[20699];
  const clearance = Math.abs((east / 10 - x) * (ty - y) - (north / 10 - y) * (tx - x)) / Math.hypot(tx - x, ty - y);
  assert.ok(clearance > 4, "keep the trunk clear of the sight line");
});

test("the packed bottom treads meet the mapped surface, including both corners", async t => {
  const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))));
  terrain.enabled = true;
  const site = b => buildingSite(b, terrain, streets);
  const seats = houseSeats(byRow, () => true, terrain, site);
  assert.equal(seats.size, stairs.length);
  assert.equal(houseSeats(byRow, () => false, terrain, site), undefined);
  // Rendered openings decide this even after a retry filled the cache.
  const shown = new Set();
  const block = { userData: { measuredHouses: shown } };
  const seatsForBlock = () => houseSeats(byRow, (b, closeOnly) =>
    !closeOnly || hasOpenings(b, block), terrain, site);
  // The highest overlapping map surface supports the tread. Check
  // both ends, even where an approach runs close to a lawn edge.
  const surfaces = [["walks", .39], ["parking", .34], ["drives", .33], ["lawns", .31]];
  const lift = (x, y) => surfaces.find(([layer]) =>
    streets[layer].some(poly => insidePolygon(poly, x * 10, y * 10)))?.[1];
  const fetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = fetch; });
  globalThis.fetch = async file => new Response(readFileSync(new URL(file, root)));
  for (const [row, version, ends, surface] of stairs) {
    const b = byRow.get(row);
    const entry = index.rows[row];
    assert.equal(entry.id, b[0]);
    assert.equal(entry.file, row + ".bin?v=" + version);
    const stale = new Map([[row, b.with(0, "another building")]]);
    assert.equal(houseSeats(stale, () => true, terrain, site), undefined);
    const [x, y] = entry.origin;
    assert.equal(await ensureTiles(x, y), 0);
    const range = walkDetail.entry;
    assert.ok(hasCloseDetail(b, x, y, range));
    assert.equal(seatsForBlock(), undefined);
    shown.add(row);
    assert.deepEqual([...seatsForBlock().keys()], [b]);
    shown.delete(row);
    assert.ok(!hasCloseDetail(b, b.box[2] + range + 1, y, range));
    const previous = { userData: { fallbackHouses: new Set([row]) } };
    assert.ok(!hasCloseDetail(b, x, y, range, previous));
    const { base } = seats.get(b);
    const vertices = detailFor(b).groups.flatMap(g => g.faces.flat());
    assert.ok(ends.length >= 2 && ends.length % 2 === 0);
    for (const [X, Y, z] of ends) {
      const path = photoPaths.find(([n]) => n === row)?.[1];
      const pad = path?.patio ?? path?.pavers[0];
      const paved = path?.onCourt(streets) && insidePolygon([pad.flat()], X, Y);
      assert.equal(surface, paved ? Math.max(pathHeight, lift(X, Y)) : lift(X, Y), row + " surface");
      const edge = vertices.filter(([u, v]) => Math.hypot(X - u, Y - v) < .01);
      const top = Math.max(...edge.map(p => p[2]));
      const rise = base + top - terrain.elevationAt(X, Y) - surface;
      assert.ok(rise > .25 && rise < .8 && Math.abs(rise - (top - z)) < .22, row + " rise " + rise);
    }
  }
});

test("brick walks at Lee and Clinton and concrete at Acorn and Spring meet their mapped pavement", () => {
  for (const [row, layer, id, type] of [
    [3696, "walks", 45, 1], [5191, "walks", 2467, 2], [5259, "walks", 4759, 2], [5565, "drives", 1510, 1],
  ]) {
    const house = byRow.get(row);
    const [, , ends, surface] = stairs.find(([n]) => n === row);
    assert.equal(surface, pathHeight);
    const [x, y] = ends[0];
    function pathFor(data, b = house) {
      const material = { w: 5, h: 5, mat: new MeshBasicMaterial() };
      const pavement = paths(data, P, new Group(), material, x, y, 150);
      let ring;
      measuredApproach(b, { paving: { add(...args) {
        const study = args[3];
        ring = study.patio ?? study.pavers[0];
        return pavement.add(...args);
      } } });
      const mesh = pavement.finish();
      if (!mesh) return;
      assert.deepEqual([...mesh.geometry.attributes.pavingType.array], Array(ring.length).fill(type));
      return ring;
    }
    const ring = pathFor(streets);
    assert.ok(ring.filter(([u, v]) => insidePolygon(streets[layer][id], u * 10, v * 10)).length >= 2, row + " connection");
    for (const [u, v] of ends) assert.ok(insidePolygon([ring.flat()], u, v), row + " tread");
    assert.equal(pathFor({ ...streets, [layer]: [] }), undefined);
    assert.equal(pathFor(streets, house.with(0, "another house")), undefined);
  }
});

test("Clinton opens at the walk, Acorn ends at the porch and Seventh keeps its fence", () => {
  const path = id => streets.perimeters.fences.find(([key]) => key === id)[3];
  const gate = photoGates(row => row === 3696 || row === 5259 || row === 5565);
  const [left, right] = gate(18190, "FENCE", path(18190));
  const [x, y] = left.slice(-2), [u, v] = right;
  const width = Math.hypot(x - u, y - v) / 10;
  assert.ok(width > 5 && width < 5.6);
  const [[a, b], [c, d]] = stairs.find(([row]) => row === 5259)[2];
  const offset = ((x + u) / 20 - (a + c) / 2) * (c - a) + ((y + v) / 20 - (b + d) / 2) * (d - b);
  assert.ok(Math.abs(offset) < .15 * Math.hypot(c - a, d - b));
  assert.deepEqual(left.slice(0, 4), path(18190).slice(0, 4));
  assert.deepEqual(right.slice(2), path(18190).slice(4));
  const [rail] = gate(14661, "FENCE", path(14661));
  assert.deepEqual(rail.slice(2), path(14661).slice(2));
  const trim = Math.hypot(rail[0] - path(14661)[0], rail[1] - path(14661)[1]) / 10;
  assert.ok(trim > 1.7 && trim < 1.9);
  for (const id of [18190, 14661]) {
    assert.equal(gate(id, "FENCE", path(id).with(0, 0)), undefined);
    assert.equal(gate(id, "WALL", path(id)), undefined);
  }
  assert.equal(gate(535, "FENCE", path(535)), undefined);
});

test("the two Gore gates follow separate close models on one continuous survey line", () => {
  const lines = streets.perimeters.fences;
  const path = lines.find(([id]) => id === 2647)[3];
  const other = () => "other gate";
  const gate = (...rows) => photoGates(row => rows.includes(row), other);
  assert.equal(gate(), other);
  const both = gate(6732, 6741);
  const [left, middle, right] = both(2647, "FENCE", path);
  assert.deepEqual(left.slice(0, -2), path.slice(0, -2));
  assert.deepEqual(right.slice(-2), path.slice(-2));
  assert.deepEqual(gate(6732)(2647, "FENCE", path), [left, [...middle.slice(0, 2), ...path.slice(-2)]]);
  assert.deepEqual(gate(6741)(2647, "FENCE", path), [[...path.slice(0, -2), ...middle.slice(-2)], right]);
  assert.equal(both(2647, "HEDGE", path), other());
  assert.equal(both(2647, "FENCE", path.with(0, path[0] + 1)), other());
  assert.equal(both(2523, "FENCE", path), other());
});

test("Thorndike and Gore entrances line up with the gaps, Trowbridge keeps both hedge runs", () => {
  const gate = photoGates(() => true);
  const lines = streets.perimeters.fences;
  const path = key => lines.find(([id]) => id === key)[3];
  const gore = gate(2647, "FENCE", path(2647));
  for (const [row, [before, after]] of [[5711, gate(2523, "FENCE", path(2523))], [6732, gore], [6741, gore.slice(1)]]) {
    const [[x, y], [u, v]] = stairs.find(([n]) => n === row)[2];
    const [a, b] = before.slice(-2), [c, d] = after;
    const width = Math.hypot(c - a, d - b) / 10;
    assert.ok(width > 3 && width < 5, row + " gate span");
    const offset = ((a + c) / 20 - (x + u) / 2) * (u - x) + ((b + d) / 20 - (y + v) / 2) * (v - y);
    assert.ok(Math.abs(offset) < .6 * Math.hypot(u - x, v - y), row + " alignment");
  }
  const [south] = gate(20016, "HEDGE", path(20016));
  const [north] = gate(20181, "HEDGE", path(20181));
  assert.deepEqual(south.slice(2), path(20016).slice(4));
  assert.deepEqual(north.slice(0, -2), path(20181).slice(0, -2));
  assert.equal(gate(20016, "FENCE", path(20016)), undefined);
});

function drawPack(row, record = index.rows[row], extras = []) {
  const bytes = readFileSync(new URL(`walk/house-details/${row}.bin`, root));
  const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const lists = {};
  const surfaces = Object.fromEntries(["wall", "paint", "brick", "roof", ...extras].map(k =>
    [k, { batch: { mat: { uuid: k }, extend(list) { lists[k] = list; } }, tint: [1, 1, 1] }]));
  const detail = readDetail(data, record);
  drawDetail(detail, row, { surfaces, linear: hex => new Color(hex).toArray(), pane() {} });
  return lists;
}

test("33 Hancock keeps both painted courses in its clapboard batch", () => {
  const entry = index.rows[5079];
  const { wall, paint } = drawPack(5079);
  const colors = ["#a59a90", "#bcc2bc"].map(hex => new Color(hex).toArray());
  const heights = [[], []];
  for (let i = 0; i < wall.xyz.length; i += 3) {
    const z = wall.xyz[i + 1];
    const band = colors.findIndex(rgb => rgb.every((v, j) => Math.abs(wall.cols[i + j] - v * wallTone(z)) < 1e-6));
    if (band >= 0) heights[band].push(z);
  }
  assert.ok(heights[0].length && heights[1].length);
  assert.ok(Math.abs(Math.max(...heights[0]) - 11.4) < .01);
  assert.ok(Math.abs(Math.min(...heights[1]) - 11.4) < .01);
  for (const stale of [{ id: "different house" }, { file: "5079.bin?v=other" }]) {
    const fallback = drawPack(5079, { ...entry, ...stale });
    assert.equal(wall.xyz.length - fallback.wall.xyz.length, 3 * (heights[0].length + heights[1].length));
    assert.equal(fallback.paint.xyz.length - paint.xyz.length, wall.xyz.length - fallback.wall.xyz.length);
  }
});

test("secondary siding keeps the measured colors and changes courses at the recorded heights", () => {
  const extras = ["boards", "cedar", "scallop", "buffBrick"];
  for (const [row, bands] of [
    [3696, [["brick", "#8a4a3a", -1.695, 2.6]]],
    [5565, [["buffBrick", "#a08a70", -1.835, 9.62]]],
    [5029, [["brick", "#70403a", -2.275, 1.5], ["cedar", "#8a908b", 1.5, 4.6], ["boards", "#8b7d74", 4.6, 34.295]]],
    [5561, [["boards", "#7f8766", 4.1, 13.6]]],
    [6140, [["scallop", "#adb091", 25.4, 32.6]]],
    [6527, [["cedar", "#c49f75", 3.1, 26.68]]],
  ]) {
    const entry = index.rows[row];
    const drawn = drawPack(row, entry, extras);
    let moved = 0;
    for (const [kind, hex, low, high] of bands) {
      const { xyz, cols, uv } = drawn[kind];
      const color = new Color(hex).toArray(), heights = [];
      assert.ok(uv.every(Number.isFinite) && uv.length * 3 === xyz.length * 2);
      for (let i = 0; i < xyz.length; i += 3) {
        const z = xyz[i + 1], shade = kind === "brick" || kind === "buffBrick" ? 1 : wallTone(z);
        if (color.every((v, j) => Math.abs(cols[i + j] - v * shade) < 1e-6)) heights.push(z);
      }
      assert.ok(Math.abs(Math.min(...heights) - low) < .01, `${row} ${kind} base`);
      assert.ok(Math.abs(Math.max(...heights) - high) < .01, `${row} ${kind} top`);
      moved += heights.length * 3;
    }
    const size = lists => Object.values(lists).reduce((n, { xyz }) => n + xyz.length, 0);
    for (const stale of [{ id: "other" }, { file: row + ".bin?v=new" }]) {
      const fallback = drawPack(row, { ...entry, ...stale }, extras);
      assert.equal(size(drawn), size(fallback));
      assert.equal(fallback.paint.xyz.length - drawn.paint.xyz.length, moved);
      for (const key of extras) assert.equal(fallback[key], undefined);
    }
    assert.equal(size(drawPack(row)), size(drawn));
  }
});

test("149 Hamilton keeps its timber bay on the brick building", () => {
  const entry = index.rows[3925];
  assert.equal(entry.id, "710-13");
  assert.equal(entry.siding, "#718578");
  assert.deepEqual(entry.groups.filter(([k]) => k === "wall" || k === "brick"), [
    ["brick", "#7a4a3f", 188], ["wall", "#718578", 198],
  ]);
});
