import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw, turrets, tower } from "./district-epworth.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 8952);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 8952, front: true, base: 0, w: 13.5, h: 25.9, dist: 60, fine: true, mobile: false, X: -2131.6, Y: -30.4, u: -0.0576, v: -0.9983, bearing: 273.3, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[8952];
  assert.equal(study.id, b[0]);
  assert.equal(districtStudy(b), study);
  assert.ok(faces.vertices.length > 100);
  // A different survey of this building must not inherit the drawing.
  assert.equal(districtStudy(b.with(0, b[0] + "x")), undefined);
});

test("the front is finite, and lighter from far away", () => {
  const near = recorder(),
    far = recorder();
  assert.ok(draw({ ...front }, near.p, studies[8952]));
  draw({ ...front, dist: 520, fine: false }, far.p, studies[8952]);
  assert.ok(near.calls.length > 60, String(near.calls.length));
  assert.ok(far.calls.length < near.calls.length, `${far.calls.length} of ${near.calls.length}`);
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
});

test("the red caps sit on the surveyed turret tips", () => {
  const v = faces.vertices;
  let low = Infinity;
  for (let i = 2; i < v.length; i += 3) low = Math.min(low, v[i]);
  for (const [x, y] of turrets) {
    let tip = 0;
    for (let i = 0; i < v.length; i += 3) if (Math.hypot(v[i] - x, v[i + 1] - y) < 0.3) tip = Math.max(tip, v[i + 2] - low);
    assert.ok(Math.abs(tip - 98) < 0.3, `${x} ${y} ${tip}`);
    assert.ok(tower.top < tip);
  }
});
