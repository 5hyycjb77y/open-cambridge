import test from "node:test";
import { createCrowns } from "./ride-camera.js";
import assert from "node:assert/strict";
import { bikeInput } from "./bike.mjs";
import { Held, turnFrom } from "./ride-controls.js";
import { drive, roadway, takeWheel } from "./take-wheel.mjs";

const wide = roadway([{ points: [[0, 0], [0, 9000]], lane: 6, parked: 900 }]);
const run = (car, input, seconds, road = wide) => {
  for (let i = 0; i < seconds * 60; i++) drive(car, input, 1 / 60, road);
  return car;
};

test("the slider is still in the middle, gentle near it and full at the ends", () => {
  assert.equal(turnFrom(0.04), 0);
  assert.ok(turnFrom(0.3) > 0 && turnFrom(0.3) < 0.2);
  assert.equal(turnFrom(1), 1);
  assert.equal(turnFrom(-0.5), -turnFrom(0.5));
});

test("letting everything go centers the slider, and keys win over it", () => {
  const held = new Held(["pedal"]);
  held.turn = 0.4;
  assert.equal(bikeInput(held).steer, 0.4);
  held.add("a");
  assert.equal(bikeInput(held).steer, -1);
  held.clear();
  assert.equal(bikeInput(held).steer, 0);
});

test("half a turn on the slider turns the car less than a key does", () => {
  const start = () => takeWheel({ x: 0, y: 100, heading: 0 }, 30, 15);
  const some = run(start(), { gas: true, steer: 0.4 }, 0.5).heading, all = run(start(), { gas: true, right: true }, 0.5).heading;
  assert.ok(some > 0.02 && some < all * 0.6, `${some} and ${all}`);
});

test("a paced car pulls away gently and holds its speed", () => {
  const pace = 25 * 1.467, car = run(takeWheel({ x: 0, y: 100, heading: 0 }, 0, 15), { gas: true, pace }, 1);
  assert.ok(car.speed > 10 && car.speed < 20, `${car.speed} ft/s after a second`);
  run(car, { gas: true, pace }, 4);
  assert.ok(Math.abs(car.speed - pace) < 1);
});

test("the driving camera stops short of a tree's leaves and passes beneath a high crown", () => {
  const leaves = createCrowns([[0, 0, 14]], () => ({ radius: 10, tall: 8, center: 18 }));
  const level = leaves(0, 60, 18, 0, -60, 0);
  assert.ok(level > 0.7 && level < 0.85, `${level}`);
  assert.equal(leaves(0, 60, 4, 0, -60, 0), 1);
  assert.equal(leaves(0, 60, 18, 0, 40, 0), 1);
});
