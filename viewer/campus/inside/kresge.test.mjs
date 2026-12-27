// Run in viewer/campus/inside with node --test kresge.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { barrierField } from "./navigation.mjs";
import { makeKresge, kresgePlan } from "./kresge.mjs";

const plan = kresgePlan(),
  move = barrierField(plan.walls);
const at = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
const near = (a, b) => assert(Math.abs(a - b) < 0.003, a + " expected near " + b);
function walk(p, [x, z]) {
  const q = move([p[0], p[1], "kresge"], x - p[0], z - p[1]);
  near(q[0], x);
  near(q[1], z);
  return q;
}
test("W16 · room, rake and seating count agree", () => {
  const room = makeKresge(T),
    geometry = room.children[0].geometry;
  assert.deepEqual(room.userData.walls, plan.walls);
  assert.deepEqual(room.userData.start, plan.start);
  assert.equal(room.userData.grade, plan.grade);
  assert.equal(plan.seats.length, 1069);
  assert(geometry.attributes.position.array.every(Number.isFinite));
  assert(geometry.attributes.color.array.every(Number.isFinite));
  assert(geometry.index.array.every((i) => i < geometry.attributes.position.count));
  const [x, z, yaw] = plan.start;
  near(plan.grade(x, z), 3.468);
  const p = move([x, z, "kresge"], 21 * Math.cos(yaw), 21 * Math.sin(yaw));
  near(Math.hypot(...p.slice(0, 2)), Math.hypot(x, z) - 21);
  near(plan.grade(...p), 0);
});

test("W16 · four radial aisles, cross aisle and front passage remain clear", () => {
  for (const a of plan.aisles) {
    const p = at(30, a),
      q = walk(p, at(8.81, a));
    walk(q, p);
    let y = 0;
    for (let i = 0; i <= 220; i++) {
      const next = plan.grade(...at(8.8 + i * 0.096, a));
      assert(next >= y && next - y < 0.04);
      y = next;
    }
  }
  for (const [r, end] of [
    [9.16, 0.986],
    [23.87, 0.764],
    [30, 0.646],
  ]) {
    let p = at(r, -end);
    for (let i = 1; i <= 200; i++) p = walk(p, at(r, -end + (2 * i * end) / 200));
  }
  const q = move([0, 9.131, "kresge"], 0, 1.5);
  assert(q[1] < 9.8, "front row stops straight movement into a seat bank");
});

test("W16 · both stairs reach the stage, the lectern and apron are solid", () => {
  for (const sign of [-1, 1]) {
    let p = walk(at(9.16, sign * 0.986), [sign * 8.27, 4.65]);
    let y = plan.grade(...p);
    near(y, 0);
    for (let j = 1; j <= 56; j++) {
      p = walk(p, [sign * 8.27, 4.65 - j * 0.063]);
      const Y = plan.grade(...p);
      assert(Y >= y && Y - y < 0.033);
      y = Y;
    }
    near(y, 0.886);
    p = walk(p, [sign * 7.39, 0.85]);
    p = walk(p, [0, 2.5]);
    p = walk(p, [0, 4.741]);
    const blocked = move(p, -5, 0);
    assert(blocked[0] > -1.48);
    const apron = move(p, 0, 3.7);
    assert(apron[1] < 7.07);
    near(plan.grade(...apron), 0.886);
  }
});
