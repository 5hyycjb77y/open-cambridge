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

test("a curb slows the car and keeps it on the street", () => {
  const car = start(50);
  let bumps = 0;
  for (let i = 0; i < 240; i++) { drive(car, { gas: true, right: true }, 1 / 60, straight); bumps += car.bumped; assert.ok(abs(car.x) <= 15.01); }
  assert.ok(bumps >= 1);
});
const abs = Math.abs;

test("the car stops behind another car instead of passing through it", () => {
  const other = { x: 6, y: 260, heading: 0, size: 15 }, car = go(start(40), { gas: true }, 5, straight, [other]);
  assert.ok(Math.hypot(car.x - other.x, car.y - other.y) > 6.5);
  assert.ok(car.y < other.y || abs(car.x - other.x) > 6);
});

test("the screen's refresh rate does not change the drive", () => {
  const [slow, fast] = [30, 144].map((rate) => go(start(), { gas: true }, 3, straight, [], rate));
  assert.ok(abs(slow.y - fast.y) < 3, `${slow.y} and ${fast.y}`);
});

test("wild drives stay on Cambridge's mapped roads and never get stuck", () => {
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
      assert.ok(road(car.x, car.y).over < 1 && Number.isFinite(car.heading));
      all++;
      if (!paved(car.x, car.y)) off++;
      rolled += Math.hypot(car.x - last[0], car.y - last[1]);
      last = [car.x, car.y];
    }
    assert.ok(rolled > 400, `${name}: moved ${Math.round(rolled)} ft in a minute`);
  }
  assert.ok(off / all < 0.03, `off the mapped road ${Math.round((100 * off) / all)}% of the time`);
});

test("street speeds stay within 40 mph and 60 mph with boost", () => {
  const car = go(start(), { gas: true }, 5);
  assert.ok(car.speed <= 40 * 1.467);
  go(car, { gas: true, boost: true }, 2);
  assert.ok(car.speed > 50 * 1.467 && car.speed <= 60 * 1.467);
  go(car, { gas: true }, 2);
  assert.ok(car.speed <= 40 * 1.467);
});
