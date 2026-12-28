import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import index from "../walk/house-models/index.json" with { type: "json" };
import { averageColor, chimneyRow, houseLook, modelNote, paintOver, tiles } from "./house-models.mjs";
import { ensureTiles, hasHouse, houses, shellInputs } from "./houses.js";
import { eastSchedule } from "./campus/east-plan.mjs";
import { schedule as westSchedule } from "./campus/west-plan.mjs";
import { customRows } from "./custom-rows.mjs";
import { FACADE_KINDS, setCanvasFactory } from "./facades.js";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (path) => new Response(readFileSync(new URL(path.split("?")[0], root)));
const packed = new Map();
for (const tile of tiles) {
  const data = readFileSync(new URL("walk/house-models/" + tile.file.split("?")[0], root));
  const u = new Uint32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length)), f = new Float32Array(u.buffer);
  let o = 1;
  for (let i = 0; i < u[0]; i++) {
    const [row, , n, m] = u.subarray(o, o += 4);
    packed.set(row, { at: f.slice(o, o + n * 3), index: u.slice(o + n * 3, o + n * 3 + m * 3), tile });
    o += n * 3 + m * 3;
  }
  assert.equal(o, u.length, tile.id);
}

// Rows from the City snapshot, as shapes with only the fields houses() needs.
function lot(row, id, [x, y]) {
  const ring = [x - 15, y - 15, x + 15, y - 15, x + 15, y + 15, x - 15, y + 15].map((n) => n * 10);
  const b = [id, 24, "BLDG", [[ring]], row];
  b.box = [x - 15, y - 15, x + 15, y + 15];
  return b;
}
function centerOf(row) {
  const { at } = packed.get(row);
  let x = 0, y = 0;
  for (let i = 0; i < at.length; i += 3) { x += at[i]; y += at[i + 1]; }
  return [x / at.length * 3, y / at.length * 3];
}
function fakeCanvas(t) {
  const noop = () => {}, gradient = () => ({ addColorStop: noop });
  const pixels = () => ({ data: new Uint8ClampedArray(384 * 512 * 4) });
  const ctx = new Proxy({ createImageData: pixels, getImageData: pixels, createLinearGradient: gradient, createRadialGradient: gradient },
    { get: (o, k) => o[k] ?? noop, set: () => true });
  setCanvasFactory((width, height) => ({ width, height, getContext: () => ctx }));
  t.after(() => setCanvasFactory(null));
}
function draw(b, plain, group = new T.Group(), detail) {
  const mats = {}, [x, y] = centerOf(b[4]);
  for (const key of ["shingle", "boards", "brick", "solid", "glass"]) mats[key] = { mat: new T.MeshLambertMaterial() };
  houses(group, [b], new Set(), mats, plain, {}, x + 300, y, null, null, null, null, detail);
  let top = -Infinity;
  const colors = new Set(), maps = [], positions = [];
  for (const mesh of group.children) {
    if (!mesh.userData.rows) continue;
    const { position: p, color } = mesh.geometry.attributes;
    maps.push(mesh.material.map);
    positions.push(p.array);
    for (let i = 0; i < p.count; i++) {
      top = Math.max(top, p.getY(i));
      const [r, g, blue] = [color.getX(i), color.getY(i), color.getZ(i)];
      colors.add(r < g && g < blue ? "modeled" : "other");
    }
  }
  return { top, positions, colors: [...colors], maps: maps.filter(Boolean) };
}

test("Every packed building has a shape, a finish and a chimney numbered after it", () => {
  assert.ok(Object.keys(index.rows).length > 600);
  for (const [row, [id, kind, ...colors]] of Object.entries(index.rows)) {
    assert.ok(packed.has(+row), row);
    const look = houseLook([id, , , , +row]);
    const saved = JSON.parse(readFileSync(new URL("building-models/specs/" + row + ".json", root)));
    assert.equal(saved.snapshot, index.snapshot, row);
    assert.equal(saved.building_id, id, row);
    assert.equal(look.passed, saved.gate.pass, row);
    assert.equal(look.roofError, saved.check.model.median_ft, row);
    assert.ok([...FACADE_KINDS, "shingle"].includes(look.kind), row + " " + kind);
    for (const c of colors.slice(0, 4)) assert.match(c, /^#[0-9a-f]{6}$/i, row);
  }
  for (const [row, { at, index: faces }] of packed) {
    assert.ok(row in index.rows || row - index.chimney in index.rows, String(row));
    assert.ok(faces.every((i) => i * 3 < at.length) && at.every(Number.isFinite), String(row));
  }
});

test("An uncertain roof stays flagged even when a shape is available", () => {
  for (const [row, [id]] of Object.entries(index.rows)) {
    const b = [id, , , , +row], note = modelNote(b);
    const error = houseLook(b).roofError;
    assert.equal(note.includes("Check the roof"), error > 0.5, row);
    assert.match(note, /estimates the openings/);
    assert.equal(modelNote(["wrong", , , , +row]), "");
  }
});

test("A model never replaces a protected drawing", async () => {
  const custom = await customRows();
  assert.ok(custom.size > 2000);
  for (const schedule of [eastSchedule, westSchedule])
    for (const row of Object.keys(schedule)) assert.ok(custom.has(+row), "Campus illustration " + row);
  const studies = JSON.parse(readFileSync(new URL("viewer/homes/links.json", root)));
  for (const row of Object.keys(studies)) assert.equal(custom.get(+row), "residential elevation", row);
  const equipment = JSON.parse(readFileSync(new URL("viewer/commercial-roofs.json", root)));
  for (const row of Object.keys(equipment)) assert.ok(custom.has(+row), "City roof " + row);
  const ordinary = JSON.parse(readFileSync(new URL("viewer/homes/rows.json", root)));
  const cityWalls = JSON.parse(readFileSync(new URL("viewer/homes/city-walls.json", root)));
  for (const row of Object.keys(cityWalls)) {
    assert.ok(custom.has(+row), "City walls " + row);
    assert.ok(ordinary.includes(+row), "Keep the residential frontage available on row " + row);
  }
  // These holds protect another building. A held model itself may be ineligible.
  const held = JSON.parse(readFileSync(new URL("viewer/homes/neighbor-walls.json", root)));
  for (const [row, id] of Object.entries(held)) {
    assert.ok(custom.has(+row), "Protect the neighboring home beside " + row);
    const saved = JSON.parse(readFileSync(new URL("building-models/specs/" + row + ".json", root)));
    assert.equal(saved.building_id, id);
    assert.equal(index.rows[row], undefined);
  }
  // 5093 needs the primary homes on both overlapping lots to remain eligible.
  for (const row of [5093, 5086, 5117]) assert.ok(ordinary.includes(row), "Green Street wing " + row);
  assert.ok(ordinary.some(row => !custom.has(row)), "defaults remain open to a model");
  assert.deepEqual(Object.keys(index.rows).filter((row) => custom.has(+row)).map((row) => [row, custom.get(+row)]), []);
});

test("a failed illustrated tile and its retry keep the same palette in Illustrated", async t => {
  fakeCanvas(t);
  const row = 13103, [id] = index.rows[row], [x, y] = centerOf(row);
  const b = lot(row, id, [x, y]), original = globalThis.fetch;
  const { wall, trim } = houseLook(b);
  let unavailable = true;
  t.mock.method(globalThis, "fetch", path => unavailable && path.startsWith("walk/house-models/")
    ? Promise.resolve(new Response(null, { status: 404 })) : original(path));
  assert.ok(await ensureTiles(x, y));
  assert.ok(!hasHouse(b));
  const reference = draw(b, true);
  const current = new T.Group();
  const before = draw(b, false, current);
  assert.deepEqual(current.userData.fallbackHouses, new Set([row]));
  assert.equal(b.entryHint.trim, trim);
  assert.ok(before.colors.includes("modeled"), wall);
  unavailable = false;
  assert.equal(await ensureTiles(x, y), 0);
  assert.ok(hasHouse(b));
  assert.equal(hasHouse(b, current), false);
  const next = new T.Group(), keepFallback = current.userData.fallbackHouses;
  const walking = draw(b, false, next, { entry: 449, windows: 210, keepFallback });
  assert.deepEqual(walking.positions, before.positions);
  assert.equal(hasHouse(b, next), false);
  assert.notEqual(next.userData.fallbackHouses, keepFallback);
  const after = draw(b, false);
  assert.notDeepEqual(after.positions, before.positions);
  const distant = new T.Group();
  assert.deepEqual(draw(b, false, distant, { entry: 250, windows: 210, keepFallback }).positions,
    after.positions);
  assert.ok(hasHouse(b, distant));
  assert.ok(after.colors.includes("modeled"), wall);
  assert.equal(b.entryHint.trim, trim);
  assert.deepEqual(draw(b, true), reference);
});

test("A row with another building ID keeps the City's shape", async () => {
  const row = 13103, [id] = index.rows[row], [x, y] = centerOf(row);
  assert.equal(await ensureTiles(x, y), 0);
  assert.ok(hasHouse(lot(row, id, [x, y])));
  assert.ok(!hasHouse(lot(row, "another", [x, y])));
  const own = shellInputs([lot(row, id, [x, y])], x + 300, y).houses[0].model;
  const other = shellInputs([lot(row, "another", [x, y])], x + 300, y).houses[0].model;
  assert.equal(own.vertices.length, packed.get(row).at.length);
  assert.notEqual(own.vertices.length, other?.vertices.length);
});

test("Illustrated draws the packed model, Geometry keeps the source after switching", async (t) => {
  fakeCanvas(t);
  const row = +Object.keys(index.rows).find((r) => {
    const { at } = packed.get(+r);
    let top = 0;
    for (let i = 2; i < at.length; i += 3) top = Math.max(top, at[i]);
    return packed.has(chimneyRow(+r)) && top > 30;
  });
  const [x, y] = centerOf(row), b = lot(row, index.rows[row][0], [x, y]);
  await ensureTiles(x, y);
  const { at } = packed.get(row);
  let top = 0;
  for (const v of [at, packed.get(chimneyRow(row)).at]) for (let i = 2; i < v.length; i += 3) top = Math.max(top, v[i]);
  assert.ok(Math.abs(draw(b, false).top - top) < 1.5, "Illustrated follows the model");
  const plain = draw(b, true);
  const sourceOnly = lot(row, "unmodeled", [x, y]);
  assert.deepEqual(plain, draw(sourceOnly, true), "Geometry uses the same City vertices as a row with no overlay");
  assert.deepEqual(plain.maps, [], "Geometry has no texture");
  assert.ok(plain.positions.length && Number.isFinite(plain.top));
  assert.ok(Math.abs(draw(b, false).top - top) < 1.5, "switching back still shows the model");
});

test("Distant geometry keeps both official tiles and fallback footprints after the model loads", async () => {
  const cases = new Set();
  for (const key of Object.keys(index.rows)) {
    const row = Number(key), [x, y] = centerOf(row);
    const b = lot(row, index.rows[row][0], [x, y]);
    await ensureTiles(x, y);
    const far = (b, plain) => shellInputs([b], x + 400, y, undefined, undefined, plain).houses[0];
    const source = far(lot(row, "unmodeled", [x, y]), true);
    const kind = source.model ? "City mesh" : "footprint";
    if (cases.has(kind)) continue;
    assert.deepEqual(far(b, true), source, kind);
    assert.deepEqual(far(b, false).model.vertices, packed.get(row).at);
    cases.add(kind);
    if (cases.size === 2) break;
  }
  assert.equal(cases.size, 2);
});

test("Paint averages out to the chosen color", () => {
  const map = new T.DataTexture(new Uint8Array([200, 180, 160, 255]), 1, 1);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshLambertMaterial({ map }), tint = paintOver("#6b6b6d", mat);
  const got = averageColor(mat).clone().multiply(tint), want = new T.Color("#6b6b6d");
  for (const k of ["r", "g", "b"]) assert.ok(Math.abs(got[k] - want[k]) < 1e-6);
});
