// Run in viewer/campus/inside with node --test music.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { barrierField } from "./navigation.mjs";
import { makeMusic, musicPlan } from "./music.mjs";

const plan = musicPlan(),
  move = barrierField(plan.walls);
const at = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
const point = (r, k, u) => at(r, (k * Math.PI) / 2 + Math.asin(u / r));
const near = (a, b) => assert(Math.abs(a - b) < 0.003, a + " expected near " + b);
function walk(p, [x, z]) {
  const q = move([p[0], p[1], "music"], x - p[0], z - p[1]);
  near(q[0], x);
  near(q[1], z);
  return q;
}

test("W18 · seat count, grade and room geometry agree", () => {
  const room = makeMusic(T),
    geometry = room.children[0].geometry;
  assert.deepEqual(room.userData.walls, plan.walls);
  assert.deepEqual(room.userData.start, plan.start);
  assert.equal(room.userData.grade, plan.grade);
  assert.equal(plan.seats.length, 327);
  assert.equal(new Set(plan.seats.map((s) => s[2])).size, 5);
  for (const attr of ["position", "color"]) assert(geometry.attributes[attr].array.every(Number.isFinite));
  assert(geometry.index.array.every((i) => i < geometry.attributes.position.count));
  near(plan.grade(...plan.start), 2.55);
  const [x, z, yaw] = plan.start;
  const p = move([x, z, "music"], 2 * Math.cos(yaw), 2 * Math.sin(yaw));
  assert(Math.hypot(p[0], p[1]) > plan.rear, "gallery rail keeps walkers behind the top row");
});

test("W18 · the gallery and piano floor each allow a full turn", () => {
  for (const [r, y] of [
    [10.81, plan.upper],
    [4.61, 0],
    [2.573, 0],
  ]) {
    let p = at(r, 0);
    for (let j = 1; j <= 200; j++) {
      p = walk(p, at(r, (j * Math.PI) / 100));
      near(plan.grade(...p), y);
    }
  }
  const yaw = -Math.PI / 4;
  const [x, z] = at(3.72, yaw);
  const blocked = move([x, z, "music"], -x, -z);
  assert(Math.hypot(blocked[0], blocked[1]) > 0.52, "piano rim stops movement");
  const p = move([x, z, "music"], x, z);
  assert(Math.hypot(p[0], p[1]) < plan.front, "seats block movement from the front");
  const bench = move([-3, -3, "music"], 3, 3);
  assert(Math.hypot(bench[0], bench[1]) > 2.05, "piano bench stops movement");
});

test("W18 · the six flights connect the gallery and performance floor", () => {
  assert.equal(plan.stairRuns.length, 6);
  for (const [k, u, v] of plan.stairRuns) {
    const x = (u + v) / 2;
    const top = point(10.81, k, x),
      foot = point(4.61, k, x);
    let p = walk(top, foot),
      y = plan.grade(...p);
    near(y, 0);
    for (let j = 1; j <= 124; j++) {
      p = walk(p, point(4.61 + 0.05 * j, k, x));
      const h = plan.grade(...p);
      assert(h >= y && h - y < 0.031, "slope must rise smoothly toward the gallery");
      y = h;
    }
    near(y, plan.upper);
    walk(p, top);
  }
});

test("W18 · both entry bays end below the gallery, with no drop from the sides", () => {
  for (const k of [0, 3]) {
    const p = walk(point(4.61, k, 0), point(8.29, k, 0));
    near(plan.grade(...p), 0);
    const end = move(p, ...at(2, (k * Math.PI) / 2));
    assert(Math.hypot(...end.slice(0, 2)) < 8.9);
    const top = point(10.81, k, 0);
    const rail = move(top, ...at(-2, (k * Math.PI) / 2));
    near(plan.grade(...rail), plan.upper);
    for (const sign of [-1, 1]) {
      const side = point(9.58, k, sign * 1.704);
      const toward = point(9.48, k, 0);
      const q = move(side, toward[0] - side[0], toward[1] - side[1]);
      assert(plan.grade(...q) > 2.13, "stepping sideways must not drop through the gallery");
    }
  }
});
