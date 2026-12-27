import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import index from "../walk/house-models/index.json" with { type: "json" };
import { averageColor, chimneyRow, houseLook, paintOver, tiles } from "./house-models.mjs";
import { ensureTiles, hasHouse, houses, shellInputs } from "./houses.js";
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
function draw(b, plain) {
  const mats = {}, group = new T.Group(), [x, y] = centerOf(b[4]);
  for (const key of ["shingle", "boards", "brick", "solid", "glass"]) mats[key] = { mat: new T.MeshLambertMaterial() };
  houses(group, [b], new Set(), mats, plain, {}, x + 300, y);
  let top = -Infinity;
  const colors = new Set(), maps = [];
  for (const mesh of group.children) {
    if (!mesh.userData.rows) continue;
    const { position: p, color } = mesh.geometry.attributes;
    maps.push(mesh.material.map);
    for (let i = 0; i < p.count; i++) {
      top = Math.max(top, p.getY(i));
      const [r, g, blue] = [color.getX(i), color.getY(i), color.getZ(i)];
      colors.add(r < g && g < blue ? "modeled" : "other");
    }
  }
  return { top, colors: [...colors], maps: maps.filter(Boolean) };
}

test("Every packed building has a shape, a finish and a chimney numbered after it", () => {
  assert.ok(Object.keys(index.rows).length > 600);
  for (const [row, [id, kind, ...colors]] of Object.entries(index.rows)) {
    assert.ok(packed.has(+row), row);
    const look = houseLook([id, , , , +row]);
    assert.ok([...FACADE_KINDS, "shingle"].includes(look.kind), row + " " + kind);
    for (const c of colors.slice(0, 4)) assert.match(c, /^#[0-9a-f]{6}$/i, row);
  }
  for (const [row, { at, index: faces }] of packed) {
    assert.ok(row in index.rows || row - index.chimney in index.rows, String(row));
    assert.ok(faces.every((i) => i * 3 < at.length) && at.every(Number.isFinite), String(row));
  }
});

test("A model never replaces a building with its own drawing", async () => {
  const custom = await customRows();
  assert.ok(custom.size > 2000);
  assert.deepEqual(Object.keys(index.rows).filter((row) => custom.has(+row)).map((row) => [row, custom.get(+row)]), []);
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

test("Every view uses the model and Geometry leaves it unpainted", async (t) => {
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
  assert.ok(Math.abs(plain.top - top) < .1, "Geometry follows the model");
  assert.deepEqual(plain.maps, [], "Geometry has no texture");
  // Geometry's gray blue for a real shape, not its tan for a guessed box, and none of the photo's paint.
  assert.deepEqual(plain.colors, ["modeled"]);
});

test("Paint averages out to the chosen color", () => {
  const map = new T.DataTexture(new Uint8Array([200, 180, 160, 255]), 1, 1);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshLambertMaterial({ map }), tint = paintOver("#6b6b6d", mat);
  const got = averageColor(mat).clone().multiply(tint), want = new T.Color("#6b6b6d");
  for (const k of ["r", "g", "b"]) assert.ok(Math.abs(got[k] - want[k]) < 1e-6);
});
