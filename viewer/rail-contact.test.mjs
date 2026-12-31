import test from "node:test";
import assert from "node:assert/strict";
import { takeWheel, drive } from "./take-wheel.mjs";
import { trainBodies } from "./train-bodies.mjs";
import { railSweep } from "./rail-contact.mjs";

const across = Math.PI / 2, flat = () => 0, road = () => true;
const train = (y, z = 1.4) => ({ x: 0, y, z, heading: 0, pitch: 0, length: 80, width: 10, height: 12 });
const sedan = (x, y, heading, speed) => takeWheel({ x, y, heading }, speed, 15.5, "sedan");
const nose = (y, dt, speed) => ({ old: train(y), current: train(y + dt * speed) });

test("a rail body needs consecutive nearby drawings of the same car on the same level", () => {
  const view = trainBodies(), driver = { x: 0, y: 0, dt: .05 };
  const put = (key, y, z = 0, active = true) => {
    view.begin(active ? driver : null);
    view.add(key, 0, y, z, 0, 0, 70, 10, 12);
    return view.bodies.length;
  };
  assert.equal(put("a", 0), 0);
  assert.equal(put("a", 4), 1);
  assert.deepEqual([view.bodies[0].old.y, view.bodies[0].current.y], [0, 4]);
  assert.equal(put("b", 5), 0);
  assert.equal(put("b", 7, 24), 0);
  assert.equal(put("b", 72, 24), 0);
  assert.equal(put("b", 72, 24), 1);
  assert.equal(put("b", 72, 24, false), 0);
  assert.equal(put("b", 72, 24), 0);
  assert.equal(put("b", 200, 24), 0);
});

test("swept boxes catch a full crossing and clear bridges, sloping decks and the open end", () => {
  const from = { x: -20, y: 0, z: 0, heading: across };
  const car = { ...from, x: 20, size: 15.5, kind: "sedan" };
  const sweep = (a, b, rail) => railSweep(a, b, { old: rail, current: rail }, 0, 1);
  const hit = sweep(from, car, train(0));
  assert.ok(hit.entry > .18 && hit.entry < .19 && hit.nx < -.99 && hit.depth > 32);
  assert.equal(sweep(from, car, train(0, 21)), null);
  assert.equal(sweep({ ...from, z: 20 }, { ...car, z: 20 }, train(0)), null);
  assert.equal(sweep(from, car, train(44)), null);
  assert.equal(sweep(from, car, { ...train(-35, 3), pitch: .15 }), null);
  assert.ok(sweep(from, car, { ...train(35, 6), pitch: .15 }));
  assert.equal(sweep({ ...from, x: 0 }, car, train(0)), null);
});

test("a passing train pushes a stationary car once, never deflects or launches it, and keeps the camera step bounded", () => {
  for (const hz of [12, 30, 60, 144]) {
    const dt = 1 / hz, car = sedan(0, 0, across, 0);
    let hits = 0;
    for (let i = 0; i < 2 * hz; i++) {
      const y = -52 + 50 * i * dt;
      const rail = nose(y, dt, 50), before = car.y;
      Object.freeze(rail.old);
      Object.freeze(rail.current);
      drive(car, { brake: true }, dt, null, [], road, null, flat, [rail]);
      if (car.bumped) hits++;
      assert.ok(car.y - rail.current.y >= 43.099, hz);
      assert.ok(Math.abs(car.y - before) <= 55 * dt + .02, hz);
      assert.ok(!car.clearance && car.z === 0 && Math.abs(car.spin) <= 1.1, hz);
    }
    assert.equal(hits, 1);
    assert.ok(Math.max(...Object.values(car.damage)) > .9 && car.vy > 48);
  }
});

test("a stationary train stops a direct approach, a glancing hit preserves travel and the driver can brake clear", () => {
  const rails = [nose(0, 0, 0)], head = sedan(-18, 0, across, 30);
  const graze = sedan(-10, -10, .12, 42);
  for (let i = 0; i < 35; i++) {
    drive(head, {}, 1 / 60, null, [], road, null, flat, rails);
    drive(graze, {}, 1 / 60, null, [], road, null, flat, rails);
  }
  assert.ok(head.damage.front > .5 && head.x < -12.74 && Math.abs(head.speed) < 1);
  assert.ok(graze.vy > 30 && graze.y > 8 && graze.damage.right > 0 && graze.damage.right < .15);
  const initial = head.x;
  for (let i = 0; i < 90; i++) drive(head, { brake: true }, 1 / 60, null, [], road, null, flat, rails);
  assert.ok(head.speed < -5 && head.x < initial - 5);
});

test("a car pinned beside a wall takes the impact without being pushed through it", () => {
  const car = sedan(0, 0, across, 0), blocked = (x,y) => y > 3.25;
  for (let i = 0; i < 30; i++) drive(car, {}, .05, null, [], road, blocked, flat, [nose(-47 + i * 2, .05, 40)]);
  assert.ok(car.y < .16 && Math.abs(car.vy) < 1);
  assert.ok(car.damage.right > .8);
});
