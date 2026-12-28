import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw } from "./district-boat-club.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 6729);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 6729, front: true, base: 0, w: 53.8, h: 17.5, dist: 60, fine: true, mobile: false, X: -5895.4, Y: -2168.3, u: 0.1323, v: 0.9912, bearing: 97.6, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[6729];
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
  for (const wall of [{ w: 18.5, X: -5884.8, Y: -2083.8 }, { w: 7.3, bearing: 121, X: -5882.3, Y: -2110.7 }, { w: 47.9, h: 19.1, bearing: 187.6 }, { w: 58.6, h: 19.1, bearing: 277.6 }, { w: 31.6, h: 5, base: 21.3 }, { w: 26.5, h: 4.6, base: 17.5 }, { w: 19.2, h: 7.8, base: 17.5 }]) assert.ok(draw({ ...front, front: false, ...wall }, near.p));
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  assert.equal(draw({ ...front, row: 6730 }, near.p), false);
});
