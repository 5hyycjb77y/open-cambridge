import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy, stationWork } from "./districts.mjs";
import { studies, draw, fences } from "./district-longfellow.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 8639);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 8639, front: true, base: 0, w: 20.4, h: 28, dist: 60, fine: true, mobile: false, X: -3900.4, Y: -426.5, u: 0.9466, v: -0.3223, bearing: 198.8, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[8639];
  assert.equal(study.id, b[0]);
  assert.equal(districtStudy(b), study);
  assert.ok(faces.vertices.length > 100);
  // A different survey of this building must not inherit the drawing.
  assert.equal(districtStudy(b.with(0, b[0] + "x")), undefined);
});

test("every wall is finite, and lighter from far away", () => {
  const near = recorder(),
    far = recorder();
  assert.ok(draw({ ...front }, near.p));
  draw({ ...front, dist: 620, fine: false }, far.p);
  assert.ok(near.calls.length > 60, String(near.calls.length));
  assert.ok(far.calls.length < near.calls.length, `${far.calls.length} of ${near.calls.length}`);
  // The other walls, from frames the City solid gives this building.
  for (const wall of [{ w: 19.8, X: -3918.7, Y: -418.6 }, { w: 19.2, X: -3880.6, Y: -431.6 }, { w: 57.6, h: 16.5, bearing: 108.8 }, { w: 44, h: 16.5, bearing: 288.8 }, { w: 27.1, h: 26.8, bearing: 288.8 }, { w: 43.6, h: 10, bearing: 108.9 }, { w: 47, h: 8.9, base: 19.1, bearing: 108.8 }, { w: 3.3, h: 5.9, base: 28.6 }, { w: 5.7, h: 7, base: 39.6, bearing: 199.4 }]) assert.ok(draw({ ...front, front: false, ...wall }, near.p));
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  assert.equal(draw({ ...front, row: 8640 }, near.p), false);
});

test("the older exterior record keeps its name and source", () => {
  assert.equal(b[9].name, "Longfellow House");
  assert.ok(b[9].source.startsWith("https://www.nps.gov/"));
  // A record under another name still takes precedence over this study.
  assert.equal(districtStudy(b.with(9, { name: "Another house" })), undefined);
  assert.equal(districtStudy(b.with(9, {})), undefined);
});

test("only the matching City fence lines give way", () => {
  const { fences: all } = JSON.parse(gunzipSync(readFileSync(new URL("walk/ancillaries.json.gz", root))));
  const sites = new Map([[8639, studies[8639]]]);
  const hidden = all.filter(([id, kind, , path]) => stationWork(sites, id, kind, path)).map((f) => f[0]);
  assert.deepEqual(hidden.sort((a, c) => a - c), [...fences.keys()].sort((a, c) => a - c));
  const [id, kind, , path] = all.find((f) => f[0] === 12399);
  assert.equal(stationWork(new Map(), id, kind, path), false);
  assert.equal(stationWork(sites, id, kind, path.with(0, 0)), false);
});
