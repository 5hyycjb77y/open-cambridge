import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import * as T from "three";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { stationWork } from "./districts.mjs";
import field from "../walk/sacramento-field.json" with { type: "json" };
import { summerTurfSteps } from "./summer-turf.mjs";
import { fences, fieldFiles, fieldLift, middle, nearField, readField, sacramentoField } from "./sacramento-field.mjs";

const root = new URL("../", import.meta.url);
let offline = false;
globalThis.fetch = async (p) => offline && String(p).includes("sacramento") ? new Response("", { status: 503 })
  : new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, water } = await readCity();
const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
terrain.enabled = true;
const [X, Y] = middle;
const packed = readFileSync(new URL("walk/sacramento-field.bin.gz", root));
function build(x, y, land = terrain) {
  const g = new T.Group();
  sacramentoField(g, x, y, land);
  return g;
}
// Offsets from the middle: court, entry, plaza, toddler area, path and garden.
const paved = [[-100, 40], [-105, -5], [-68, -5], [-20, -20], [125, -90], [-64.6, 93.1], [50, 107], [137, 60]];

test("a missing file leaves the City's lines and is tried again", async () => {
  offline = true;
  await assert.rejects(fieldFiles(X, Y)[0]);
  assert.equal(nearField(X, Y), false);
  assert.equal(build(X, Y).children.length, 0);
  assert.equal(fieldLift(X - 110, Y + 105), 0);
  offline = false;
  await fieldFiles(X, Y)[0];
  assert.ok(nearField(X, Y) && !nearField(X + 2000, Y));
  assert.equal(fieldFiles(X + 2000, Y).length, 0);
  assert.equal(build(X + 2000, Y).children.length, 0);
});

test("the index describes the packed shapes", () => {
  assert.equal(createHash("sha256").update(packed).digest("hex").slice(0, 12), field.version);
  const raw = gunzipSync(packed), buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
  const { position, color, worn, index } = readField(buffer);
  assert.equal(index.length, field.triangles * 3);
  assert.equal(field.parts.reduce((a, b) => a + b), field.triangles);
  assert.ok(index.every((i) => i < field.vertices));
  assert.ok(position.every(Number.isFinite) && color.every((c) => c >= 0 && c <= 1) && worn.every((w) => w >= 0 && w <= 1));
  assert.throws(() => readField(buffer.slice(4)), /Incomplete field/);
});

test("every shape stands inside the block, on the ground", () => {
  const g = build(X, Y), floor = terrain.elevationAt(X, Y);
  g.updateMatrixWorld(true);
  const names = new Set();
  g.traverse((m) => {
    if (!m.isMesh) return;
    names.add(m.name);
    const box = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position).applyMatrix4(m.matrixWorld);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    assert.ok(box.min.x > X - 130 && box.max.x < X + 235, m.name);
    assert.ok(-box.max.z > Y - 136 && -box.min.z < Y + 136, m.name);
    assert.ok(box.min.y > floor - 6 && box.max.y < floor + 24, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  for (const part of ["", " ground", " thin grass", " pavers", " chain link", " toddler sign letters"]) assert.ok(names.has("Sacramento Field" + part), part);
  const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > X - 250 && l < X + 250 && n > Y - 250 && s < Y + 250));
  for (const [e, n] of paved) assert.ok(!buildings.inside(X + e, Y + n), `${e} ${n}`);
});

// Highest ground under a point, or nothing.
function groundAt(g, x, y) {
  const ray = new T.Raycaster(new T.Vector3(x, 200, -y), new T.Vector3(0, -1, 0));
  const floor = g.children.filter((m) => /ground$|pavers$/.test(m.name));
  return ray.intersectObjects(floor)[0]?.point.y;
}

test("the ground follows Walk's terrain and clears the City's lawn", () => {
  // The lawn is drawn 0.31 ft above the terrain and the City's path a little more.
  const g = build(X, Y);
  g.updateMatrixWorld(true);
  for (const [e, n] of paved) {
    const over = groundAt(g, X + e, Y + n) - terrain.elevationAt(X + e, Y + n) - fieldLift(X + e, Y + n);
    assert.ok(over > 0.38 && over < 0.55, `${e} ${n} ${over}`);
  }
});

test("a walker climbs the slide hill and stays down elsewhere", () => {
  const top = fieldLift(X - 105, Y + 112);
  assert.ok(top > 1.5 && top < 3, String(top));
  for (const [e, n] of [[-90, 40], [0, 30], [-60, 88], [125, -90], [300, 0], [-135, 100]]) assert.equal(fieldLift(X + e, Y + n), 0);
  // No step is higher than a stair, apart from the wall along the court.
  for (let n = 86; n < 128; n += 1) for (let e = -126; e < -40; e += 1)
    assert.ok(Math.abs(fieldLift(X + e, Y + n) - fieldLift(X + e + 1, Y + n)) < 0.7, `${e} ${n}`);
});

test("only the matching City fence lines give way", () => {
  const all = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = Object.assign(new Map(), { field: true });
  const hidden = (rows) => rows.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]);
  assert.deepEqual(hidden(all.walls), []);
  assert.deepEqual(hidden(all.fences).sort((a, b) => a - b), [...fences.keys()].sort((a, b) => a - b));
  const [id, kind, , path] = all.fences.find((f) => f[0] === 9409);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});

test("no grass grows through the paving", () => {
  const lawn = (w, e, s, n) => new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(
    [[w, s], [e, s], [e, n], [w, s], [e, n], [w, n]].flatMap(([x, y]) => [X + x, 0.31, -(Y + y)]), 3));
  const level = { elevationAt: () => 0 }, grass = (drawn) => {
    const g = new T.Group();
    g.add(new T.Mesh(lawn(-115, -85, 20, 70), new T.MeshBasicMaterial()));
    g.children[0].name = "Ground and verges";
    if (drawn) sacramentoField(g, X, Y, level);
    for (const _ of summerTurfSteps(g, level, X, Y)) ;
    return g.children.some((m) => m.name === "Summer lawn blades");
  };
  assert.equal(grass(false), true);
  assert.equal(grass(true), false);
});
