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
import park from "../walk/alden-park.json" with { type: "json" };
import { summerTurfSteps } from "./summer-turf.mjs";
import { aldenLift, aldenPark, fences, middle, nearAlden, parkFiles, readPark, walls } from "./alden-park.mjs";

const root = new URL("../", import.meta.url);
let offline = false;
globalThis.fetch = async (p) => offline && String(p).includes("alden") ? new Response("", { status: 503 })
  : new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B, water } = await readCity();
const terrain = createTerrain(JSON.parse(readFileSync(new URL("data/terrain.json", root))), water);
terrain.enabled = true;
const [X, Y] = middle;
const packed = readFileSync(new URL("walk/alden-park.bin.gz", root));
function build(x, y) {
  const g = new T.Group();
  aldenPark(g, x, y, terrain);
  return g;
}

test("a missing file leaves the City's lines and is tried again", async () => {
  offline = true;
  await assert.rejects(parkFiles(X, Y)[0]);
  assert.equal(nearAlden(X, Y), false);
  assert.equal(build(X, Y).children.length, 0);
  assert.equal(aldenLift(X - 25, Y - 60, terrain, 0), 0);
  offline = false;
  await parkFiles(X, Y)[0];
  assert.ok(nearAlden(X, Y) && !nearAlden(X + 2000, Y));
  assert.equal(parkFiles(X + 2000, Y).length, 0);
  assert.equal(build(X + 2000, Y).children.length, 0);
});

test("the index describes the packed shapes", () => {
  assert.equal(createHash("sha256").update(packed).digest("hex").slice(0, 12), park.version);
  const raw = gunzipSync(packed), buffer = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
  const { position, color, index } = readPark(buffer);
  assert.equal(index.length, park.triangles * 3);
  assert.ok(index.every((i) => i < park.vertices));
  assert.ok(position.every(Number.isFinite) && color.every((c) => c >= 0 && c <= 1));
  assert.throws(() => readPark(buffer.slice(4)), /Incomplete park/);
});

test("every shape stands inside the block, on the ground", () => {
  const g = build(X, Y), floor = terrain.elevationAt(X, Y);
  g.updateMatrixWorld(true);
  const names = new Set();
  g.traverse((m) => {
    if (!m.isMesh) return;
    names.add(m.name);
    const box = new T.Box3().setFromObject(m);
    for (const v of [...box.min, ...box.max]) assert.ok(Number.isFinite(v), m.name);
    assert.ok(box.min.x > X - 45 && box.max.x < X + 45, m.name);
    assert.ok(-box.max.z > Y - 90 && -box.min.z < Y + 90, m.name);
    assert.ok(box.min.y > floor - 4 && box.max.y < floor + 26, `${m.name} ${box.min.y - floor} ${box.max.y - floor}`);
  });
  for (const part of ["", " paving", " chain", " lattice", " park sign"]) assert.ok(names.has("Edward Alden Park" + part), part);
  const buildings = createWalls(B.filter(({ box: [l, s, r, n] }) => r > X - 200 && l < X + 200 && n > Y - 200 && s < Y + 200));
  for (const [e, n] of [[0, 0], park.court, [-25, -60], [30, 60], [-30, 60]]) assert.ok(!buildings.inside(X + e, Y + n));
});

test("the paving clears the City's lawn", () => {
  // The lawn is drawn 0.31 ft above the terrain. The turf looks this name up.
  const g = build(X, Y), rise = park.raised.rise;
  assert.equal(g.children[0].name, "Edward Alden Park paving");
  for (const [e, n, raised] of [[...park.court, 0], [-15, 40, rise], [15, 60, rise], [-33, -60, rise]])
    assert.ok(g.children[0].position.y + raised > terrain.elevationAt(X + e, Y + n) + 0.32, `${e} ${n}`);
});

test("a walker stands on the terrace and stays down on the court", () => {
  const at = (e, n) => aldenLift(X + e, Y + n, terrain, terrain.elevationAt(X + e, Y + n));
  assert.ok(at(0, 30) > 0.3 && at(0, 30) < 2.5, String(at(0, 30)));
  assert.equal(at(...park.court), 0);
  assert.equal(at(300, 0), 0);
});

test("only the matching City wall and fence lines give way", () => {
  const all = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = Object.assign(new Map(), { alden: true });
  const hidden = (rows) => rows.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]);
  assert.deepEqual(hidden(all.walls), [...walls.keys()]);
  assert.deepEqual(hidden(all.fences), [...fences.keys()]);
  const [id, kind, , path] = all.fences.find((f) => f[0] === 9993);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});

test("no grass grows through the paving", () => {
  const lawn = (e, w, s, n) => new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(
    [[w, s], [e, s], [e, n], [w, s], [e, n], [w, n]].flatMap(([x, y]) => [X + x, 0.31, -(Y + y)]), 3));
  const level = { elevationAt: () => 0 }, grass = (paved) => {
    const g = new T.Group();
    g.add(new T.Mesh(lawn(12, -20, -70, -30), new T.MeshBasicMaterial()));
    g.children[0].name = "Ground and verges";
    if (paved) aldenPark(g, X, Y, level);
    for (const _ of summerTurfSteps(g, level, X, Y)) ;
    return g.children.some((m) => m.name === "Summer lawn blades");
  };
  assert.equal(grass(false), true);
  assert.equal(grass(true), false);
});
