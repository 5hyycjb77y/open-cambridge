import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw, roof } from "./district-skating-club.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 7713);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 7713, front: true, base: 0, w: 43.2, h: 18.8, dist: 60, fine: true, mobile: false, X: -4389.8, Y: -1225.8, u: 0.997, v: -0.0767, bearing: 184.4, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[7713];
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
  for (const wall of [{ w: 14.6, h: 11.2, X: -4404.3, Y: -1224 }, { w: 25.5, h: 11.2, bearing: 274.3 }, { w: 15.2, h: 9.8, bearing: 182.7 }, { w: 43.2, bearing: 4.4 }, { w: 4.6, h: 15.2, base: 23.6, bearing: 92.7 }, { w: 4.5, h: 6.4, base: 32 }]) assert.ok(draw({ ...front, front: false, ...wall }, near.p));
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  assert.equal(draw({ ...front, row: 7714 }, near.p), false);
});

test("the roofs step up from the wings to the main ridge", () => {
  assert.ok(roof.wingEave < roof.eave && roof.eave < roof.wing && roof.wing < roof.ridge);
  assert.ok(roof.ridge < 43.2);
});

test("the sign carries the club's name and year", () => {
  const { calls, p } = recorder();
  draw({ ...front }, p);
  const text = calls.filter((c) => c[0] === "sign").map((c) => c[6]);
  assert.ok(text.includes("CAMBRIDGE SKATING CLUB") && text.includes("1898"));
});
