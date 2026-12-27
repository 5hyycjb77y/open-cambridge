// Run in viewer/campus/inside with node --test rooms.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { barrierField, project } from "./navigation.mjs";
import { makeMorss, morssPlan } from "./morss.mjs";
import { makeAtrium, atriumPlan } from "./atrium.mjs";
import { makePool, poolPlan } from "./pool.mjs";

const close = (v, goal, tol = 0.006) => assert(Math.abs(v - goal) < tol, v + " should be near " + goal);
function checkRoom(build, plan) {
  const room = build(T),
    p = plan();
  assert.deepEqual(room.userData.walls, p.walls);
  assert.deepEqual(room.userData.start, p.start);
  const [x, z] = p.start;
  assert(p.start.every(Number.isFinite));
  for (const [a, b, u, v] of p.walls) {
    assert([a, b, u, v].every(Number.isFinite));
    const [X, Z] = project([x, z], [a, b], [u, v]);
    assert(Math.hypot(x - X, z - Z) > 0.34, "clear start");
  }
  for (const child of room.children) {
    const mesh = child.geometry;
    assert(mesh.attributes.position.array.every(Number.isFinite));
    assert(mesh.index.array.every((i) => i < mesh.attributes.position.count));
    if (mesh.attributes.color) assert(mesh.attributes.color.array.every(Number.isFinite));
  }
  const move = barrierField(p.walls);
  return { p, step: (x, z, dx, dz) => move([x, z, "room"], dx, dz) };
}

test("50 · mural-to-mural aisle, two galleries and table clearances", () => {
  const { p, step } = checkRoom(makeMorss, morssPlan);
  const end = p.d / 2 - 0.21 - 0.34;
  const [x, z] = p.start;
  close(step(x, z, 0, -34)[1], -end);
  close(step(x, -end, 0, 34)[1], end);
  for (const s of [-1, 1]) {
    close(step(0, 0, 16 * s, 0)[0], s * (p.w / 2 - 0.16 - 0.34));
    close(step(s * 10.544, 0, 0, -21)[1], -end);
    close(step(s * 10.544, 0, 0, 21)[1], end);
    const [cx, cz] = p.columns[2];
    const col = step(s * 6, cz, s * 1.83, 0);
    close(Math.abs(col[0]), Math.abs(cx) - p.base - 0.34, 0.024);
  }
  assert(step(0, p.tables[0].z, -7, 0)[0] > -2.514, "chair or table stops crossing");
});

test("46 · central path, both oblique bays and the lobby rail", () => {
  const { p, step } = checkRoom(makeAtrium, atriumPlan);
  const [x, z] = p.start;
  close(step(x, z, 0, -15)[1], z - 15);
  close(step(5, 0, 0, 20)[1], p.d / 2 - 0.34);
  close(step(6.234, -5, 0, -18)[1], -17.5 + 0.34);
  close(step(3, 7, 19, 0)[0], 13.84 - 0.34);
  close(step(2, 1.1, 13, 0)[0], p.w / 2 - 0.34);
  assert(step(1.7, 2.04, -2.2, 0)[0] > 0.08, "café seating stops crossing");
});

test("57 · both side decks, the cross deck, end walls and water boundaries", () => {
  const { p, step } = checkRoom(makePool, poolPlan);
  const [x, z] = p.start;
  close(step(x, z, 40, 0)[0], p.w / 2 - 0.34);
  close(step(14, -7.72, -39, 0)[0], -p.w / 2 + 0.34);
  const mid = (p.teaching[1] + p.lap[0]) / 2;
  close(step(mid, z, 0, -15.5)[1], z - 15.5);
  for (const [a, b] of [p.teaching, p.lap]) {
    const x = (a + b) / 2;
    for (const s of [-1, 1]) close(step(x, s * 8, 0, -s * 5)[1], s * (p.width / 2 + 0.34));
  }
  close(step(mid, 0, 4, 0)[0], p.lap[0] - 0.34);
  close(step(mid, 0, -4, 0)[0], p.teaching[1] + 0.34);
});
