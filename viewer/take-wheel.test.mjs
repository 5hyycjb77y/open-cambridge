import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { read } from "../traffic/model.mjs";
import { drive, pavement, roadway, takeWheel } from "./take-wheel.mjs";

const straight = roadway([{ points: [[0, 0], [0, 4000]], lane: 6, parked: 14 }]);
const go = (car, input, seconds, road = straight, others, rate = 60) => {
  for (let i = 0; i < seconds * rate; i++) drive(car, input, 1 / rate, road, others);
  return car;
};
const start = (speed = 0) => takeWheel({ x: 6, y: 100, heading: 0 }, speed, 15);

test("gas, brake, boost and reverse use the race's pedals", () => {
  const car = go(start(), { gas: true }, 1);
  assert.ok(car.speed > 30 && car.speed < 40, `${car.speed} ft/s after a second`);
  go(car, { gas: true }, 6);
  assert.ok(car.speed < 66, "about 40 mph at most");
  const cruising = car.speed;
  go(car, { gas: true, boost: true }, 1.5);
  assert.ok(car.speed > cruising + 10, "boost is faster");
  assert.ok(car.charge < 0.75, "boost runs down");
  go(car, { brake: true }, 1.6);
  assert.ok(car.speed <= 0.5);
  go(car, { brake: true }, 2);
  assert.ok(car.speed < -5 && car.speed >= -11);
});

test("steering turns the car the right way, and backward in reverse", () => {
  const wide = roadway([{ points: [[0, 0], [0, 4000]], lane: 6, parked: 900 }]);
  assert.ok(go(start(20), { gas: true, right: true }, 0.5, wide).heading > 0.1);
  assert.ok(go(start(20), { gas: true, left: true }, 0.5, wide).heading < -0.1);
  assert.ok(go(start(), { brake: true, right: true }, 2, wide).heading < -0.05);
  assert.equal(go(start(), { right: true }, 1, wide).heading, 0, "a stopped car does not spin");
});

test("a curb changes grip without redirecting travel, even beyond the road index", () => {
  const car = takeWheel({ x: 6, y: 100, heading: Math.PI / 2 }, 50, 15);
  drive(car, { gas: true }, 7, straight, [], x => x <= 15);
  assert.ok(car.x > 250 && !straight(car.x, car.y));
  assert.ok(car.offroad && car.speed > 30 && car.speed < 45);
  assert.equal(car.bumped, false);
  assert.equal(car.y, 100);
  drive(car, { gas: true }, 3, straight, [], () => true);
  assert.ok(!car.offroad && car.speed > 50, "pavement works without a traffic lane");
});

test("driving against the direction of a street does not steer or slow the car", () => {
  const car = takeWheel({ x: 6, y: 600, heading: Math.PI }, 0, 15);
  go(car, { gas: true }, 4);
  assert.ok(car.y < 430 && car.speed > 55);
  assert.equal(car.heading, Math.PI);
});

const abs = Math.abs;

test("the car stays behind another car instead of passing through it", () => {
  const other = { x: 6, y: 260, heading: 0, size: 15 }, car = go(start(40), { gas: true }, 5, straight, [other]);
  assert.ok(Math.hypot(car.x - other.x, car.y - other.y) > 6.5);
  assert.ok(car.y < other.y || abs(car.x - other.x) > 6);
});

test("the screen's refresh rate does not change the drive", () => {
  const [slow, fast] = [30, 144].map((rate) => go(start(), { gas: true }, 3, straight, [], rate));
  assert.ok(abs(slow.y - fast.y) < 3, `${slow.y} and ${fast.y}`);
});

test("wild drives across Cambridge can leave the road and keep moving", () => {
  const city = read(JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url)))), road = roadway(city.streets);
  const paved = pavement(JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url)))));
  let off = 0, all = 0;
  for (const name of ["Massachusetts Ave", "Blanche St", "Main St", "Putnam Ave"]) {
    const s = city.streets.find((q) => q.street === name && q.length > 200), [x, y] = s.points[0], [bx, by] = s.points[1];
    const h = Math.atan2(bx - x, by - y), car = takeWheel({ x: (x + bx) / 2, y: (y + by) / 2, heading: h }, 20, 15);
    let rolled = 0, last = [car.x, car.y];
    for (let i = 0; i < 60 * 60; i++) {
      const turn = Math.sin(i / 47) + Math.sin(i / 131);
      drive(car, { gas: i % 400 < 330, brake: i % 400 > 340, right: turn > 0.6, left: turn < -0.6, boost: i % 700 < 90 }, 1 / 60, road, [], paved);
      assert.ok([car.x, car.y, car.speed, car.heading].every(Number.isFinite));
      all++;
      if (!paved(car.x, car.y)) off++;
      rolled += Math.hypot(car.x - last[0], car.y - last[1]);
      last = [car.x, car.y];
    }
    assert.ok(rolled > 400, `${name}: moved ${Math.round(rolled)} ft in a minute`);
  }
  assert.ok(off / all > 0.1, `off the mapped road ${Math.round((100 * off) / all)}% of the time`);
});

test("street speeds stay within 40 mph and 60 mph with boost", () => {
  const car = go(start(), { gas: true }, 5);
  assert.ok(car.speed <= 40 * 1.467);
  go(car, { gas: true, boost: true }, 2);
  assert.ok(car.speed > 50 * 1.467 && car.speed <= 60 * 1.467);
  go(car, { gas: true }, 2);
  assert.ok(car.speed <= 40 * 1.467);
});

const target = (options = {}) => ({ x: 6, y: 116, heading: 0, size: 15, ...options });

test("physical contact transfers momentum, scales with mass and preserves the damaged panels", () => {
  const hit = kind => {
    const other = target({ kind }), car = start(50);
    drive(car, {}, .1, straight, [other]);
    assert.ok(other.loose && other.y > 116 && other.vy > 0);
    assert.ok(car.bumped && car.damage.front > .4 && other.damage.rear > .1);
    assert.equal(other.damage.front, 0);
    assert.equal(car.damage.rear, 0);
    return { car, other };
  };
  const light = hit("sedan"), heavy = hit("truck");
  assert.ok(light.other.vy > heavy.other.vy && light.car.speed > heavy.car.speed);
  const damage = { ...light.car.damage };
  go(light.car, { brake: true }, .3, straight, [light.other]);
  go(light.car, {}, 3, straight, [light.other]);
  assert.deepEqual(light.car.damage, damage);
  assert.equal(light.other.vy, 0);
  assert.ok(light.other.y > 125 && light.other.y - light.car.y >= 14.99);
});

test("head-on impacts use both speeds and corner hits produce bounded spin", () => {
  const opposing = target({ heading: Math.PI, speed: 40 });
  const car = go(start(50), {}, .1, straight, [opposing]);
  assert.equal(car.damage.front, 1);
  assert.equal(opposing.damage.front, 1);
  assert.ok(car.speed < 0 && opposing.vy > 0);
  const offset = target({ x: 10.5 }), glancing = go(start(50), {}, .1, straight, [offset]);
  assert.ok(glancing.damage.right > 0 && offset.damage.left > 0);
  assert.ok(abs(offset.spin) > .1 && abs(offset.spin) <= 2.4 && abs(glancing.heading) > .01);
  go(glancing, {}, 4, straight, [offset]);
  assert.equal(offset.spin, 0);
  assert.equal(glancing.spin, 0);
});

test("a broadside dents the correct door and a wall catches the opposite side", () => {
  const other = target({ heading: Math.PI / 2 }), car = start(50);
  const wall = (x, y) => y >= 128;
  drive(car, {}, .2, straight, [other], null, wall);
  assert.ok(other.damage.right > 0 && !other.damage.left);
  drive(car, {}, 1, straight, [other], null, wall);
  assert.ok(other.y <= 124.9 && other.damage.left > 0);
  assert.ok(car.y + car.size / 2 <= other.y - 3.09);
});

test("a hit can push a parked car into the next one and damage both", () => {
  const first = target(), second = target({ y: 134 });
  const car = go(start(58), {}, 3, straight, [second, first]);
  assert.ok(first.damage.rear > .5 && first.damage.front > .1 && second.damage.rear > .1);
  assert.ok(first.y - car.y >= 14.99 && second.y - first.y >= 14.99);
  assert.ok(second.y > 139 && !second.vy);
});

test("hard obstacles stop the hull, allow reversing and let an overlapping car escape", () => {
  const wall = (x, y) => y > 125, car = start(58);
  drive(car, { gas: true }, 1, straight, [], null, wall);
  assert.ok(car.y <= 117.5 && car.y > 115 && car.damage.front > .5);
  drive(car, { brake: true }, 2, straight, [], null, wall);
  assert.ok(car.y < 105);
  const trapped = start(20);
  drive(trapped, { gas: true }, 1, straight, [], null, (x, y) => y < 110);
  assert.ok(trapped.y > 130 && !trapped.damage.front);
});

test("scenery stays put, and a bike stops the player without becoming a wreck", () => {
  for (const bike of [false, true]) {
    const obstacle = target({ fixed: true, bike });
    const car = go(start(48), { gas: true }, 1.5, straight, [obstacle]);
    assert.equal(obstacle.y, 116);
    assert.ok(!obstacle.loose && !obstacle.damage && car.y <= 101.01);
    assert.equal(car.damage.front > 0, !bike);
  }
});

test("a car that drives on by itself keeps a steady pace, and a slider turns it by degrees", () => {
  const run = (input) => {
    const car = takeWheel({ x: 0, y: 0, heading: 0 }, 0, 15);
    for (let i = 0; i < 480; i++) drive(car, { gas: true, pace: 36, ...input }, 1 / 60, () => ({ over: 0 }));
    return car;
  };
  const straight = run({}), slight = run({ steer: 0.2 }), full = run({ steer: 1 });
  assert.ok(Math.abs(straight.speed - 36) < 1);
  assert.equal(straight.heading, 0);
  assert.ok(slight.heading > 0.05 && slight.heading < full.heading);
});
