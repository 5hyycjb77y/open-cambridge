import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, shellInputs } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studies, draw, FLOOR, gardenWall, greenFence } from "./district-st-john.mjs";

const root = new URL("../", import.meta.url);
globalThis.fetch = async (p) => new Response(readFileSync(new URL(String(p).split("?")[0], root)));
const { B } = await readCity();

const b = B.find((i) => i[4] === 6831);
await ensureTiles(...b.box.slice(0, 2));
const faces = shellInputs([b], 1e5, 1e5).houses[0].model;

function recorder() {
  const calls = [];
  const keep = (kind) => (...args) => calls.push([kind, ...args]);
  return { calls, p: Object.fromEntries(["box", "column", "glass", "sign", "form", "object", "apron", "gravel"].map((k) => [k, keep(k)])) };
}
const front = { row: 6831, front: true, base: 0, w: 26.8, h: 38.2, dist: 60, fine: true, mobile: false, X: -3492.1, Y: -2086.4, u: 0.818, v: -0.575, bearing: 234.9, roof: [], walls: [] };

test("the drawing belongs to one dated City building", () => {
  const study = studies[6831];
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
  for (const wall of [{ w: 14, h: 30, X: -3510, Y: -2074 }, { w: 30, h: 27, bearing: 145 }, { w: 60, h: 27, bearing: 325 }, { w: 14, h: 50, base: 38, bearing: 55 }]) assert.ok(draw({ ...front, front: false, ...wall }, near.p));
  for (const call of near.calls) assert.ok(call.flat(3).every((v) => typeof v !== "number" || Number.isFinite(v)), call[0]);
  assert.equal(draw({ ...front, row: 6832 }, near.p), false);
});

test("the garden wall and green fence stand on either side of the church front", () => {
  for (const line of [gardenWall, greenFence]) assert.ok(line.flat().every(Number.isFinite));
  assert.ok(Math.max(...gardenWall.map(([x]) => x)) < 0 && Math.min(...greenFence.map(([x]) => x)) > 26.8);
  assert.ok(FLOOR > 2 && FLOOR < 6);
});
