import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw } from "./district-taylor-square.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 11030);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 11030, front: true, base: 0, w: 66, h: 33, dist: 60, fine: true, mobile: false, X: -4800, Y: 2200, u: 0.866, v: 0.5, bearing: 150, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[11030];
  assert.equal(study.id, b[0]);
  assert.equal(districtStudy(b), study);
  assert.ok(faces.vertices.length > 100);
  // A different survey of this building must not inherit the drawing.
  assert.equal(districtStudy(b.with(0, b[0] + "x")), undefined);
});

test("the front is finite, and lighter from far away", () => {
  const near = recorder(),
    far = recorder();
  assert.ok(draw({ ...front }, near.p, studies[11030]));
  draw({ ...front, dist: 520, fine: false }, far.p, studies[11030]);
  assert.ok(near.calls.length > 60, String(near.calls.length));
  assert.ok(far.calls.length < near.calls.length, `${far.calls.length} of ${near.calls.length}`);
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
});
