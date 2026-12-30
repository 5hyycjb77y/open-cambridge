import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import index from "../walk/house-details/index.json" with { type: "json" };
import stairs from "./photo-stairs.json" with { type: "json" };
import { insidePolygon } from "./footprint.mjs";
import { localCity } from "./homes/select.mjs";
import { detailFor, drawDetail, houseSeats, houseStreetView, readDetail } from "./house-details.mjs";
import { createNavigator } from "./navigation.mjs";
import { createWalls } from "./roam.mjs";
import { ensureTiles, hasCloseDetail, hasOpenings } from "./houses.js";
import { photoGates } from "./photo-gates.mjs";
import { buildingSite, createTerrain } from "./terrain.js";
import { Color } from "three";
import { wallTone } from "./building-geometry.mjs";
import { walkDetail } from "./walk-visibility.mjs";

const root = new URL("../", import.meta.url);
const { B, streets } = await localCity();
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
      assert.equal(surface, lift(X, Y), row + " surface");
      const edge = vertices.filter(([u, v]) => Math.hypot(X - u, Y - v) < .01);
      const top = Math.max(...edge.map(p => p[2]));
      const rise = base + top - terrain.elevationAt(X, Y) - surface;
      assert.ok(rise > .25 && rise < .8 && Math.abs(rise - (top - z)) < .22, row + " rise " + rise);
    }
  }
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

test("33 Hancock keeps both painted courses in its clapboard batch", () => {
  const bytes = readFileSync(new URL("walk/house-details/5079.bin", root));
  const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const entry = index.rows[5079];
  const draw = record => {
    const lists = {};
    const surfaces = Object.fromEntries(["wall", "paint", "brick", "roof"].map(k =>
      [k, { batch: { mat: { uuid: k }, extend(list) { lists[k] = list; } }, tint: [1, 1, 1] }]));
    const detail = readDetail(data, record);
    drawDetail(detail, 5079, { surfaces, linear: hex => new Color(hex).toArray(), pane() {} });
    return lists;
  };
  const { wall, paint } = draw(entry);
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
    const fallback = draw({ ...entry, ...stale });
    assert.equal(wall.xyz.length - fallback.wall.xyz.length, 3 * (heights[0].length + heights[1].length));
    assert.equal(fallback.paint.xyz.length - paint.xyz.length, wall.xyz.length - fallback.wall.xyz.length);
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
