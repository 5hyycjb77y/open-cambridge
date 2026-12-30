import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { stepBike, createBikeState } from "./bike.mjs";
import { skid, trafficContact } from "./street-physics.mjs";
import { takeWheel, drive } from "./take-wheel.mjs";
import { createTerrain } from "./terrain.js";
import { walkSurface, riverCrossings } from "./walk-surface.mjs";
import { waterRecovery } from "./water-recovery.mjs";
import { createSurfaces } from "./commute-path.mjs";

const point = (x, y) => ({ x, y });
const sedan = (x, y, heading, speed) => ({
  pose: { x, y, heading, z: 0 }, age: 1, away: 0, size: 15, kind: "sedan", speed, car: {},
});
const visitor = { yaw: 0, feet: 0 };

test("a moving car pushes the visitor from either side even with no input", () => {
  const here = point(0, 0);
  for (const direction of [-1, 1]) {
    const car = sedan(-7 * direction, 0, direction * Math.PI / 2, 32);
    const push = trafficContact(here, here, .09, [car], visitor);
    assert.ok(push.dx * direction > 1.49 && push.vx * direction > 32);
    assert.ok(Math.abs(push.dy) < 1e-6 && push.impact > 31);
    assert.equal(trafficContact(here, here, .09, [car], { ...visitor, feet: 8 }), null);
    assert.equal(trafficContact(here, here, .09, [{ ...car, away: 1 }], visitor), null);
  }
});

test("a cyclist hits a parked car and rebounds, while a passing cyclist stays clear", () => {
  const car = { ...sedan(0, 0, 0, 0), parked: true };
  const rider = { ...visitor, bike: true };
  const hit = trafficContact(point(0, -11), point(0, -9), .08, [car], rider);
  assert.ok(hit.dy < -1.49 && hit.vy < -7 && hit.impact > 24);
  assert.equal(trafficContact(point(5, -11), point(5, -9), .08, [car], rider), null);
  assert.equal(trafficContact(point(0, -50), point(0, 0), .08, [car], rider), null);
  const brushed = trafficContact(point(4.3, -2), point(3.9, -1), .08, [car], visitor);
  assert.ok(brushed.dx > 0 && brushed.vx > 0 && brushed.vy > 12);
});

test("kinetic friction brings the visitor to rest at the same distance at 12 and 90 fps", () => {
  for (const rate of [12, 90]) {
    let push = { vx: 15, vy: 20, delay: .5 }, x = 0, y = 0;
    for (let i = 0; i < 2 * rate; i++) {
      push = skid(push, 1 / rate, false);
      x += push.dx;
      y += push.dy;
    }
    assert.ok(Math.abs(Math.hypot(x, y) - 625 / 52) < 1e-6);
    assert.ok(!push.delay && Math.hypot(push.vx, push.vy) < 1e-6);
  }
});

test("a bicycle coasts downhill and cannot brake or steer while airborne", () => {
  const bike = { ...createBikeState(), speed: 12 };
  const coast = grade => stepBike(bike, { dt: .08, grade }).state.speed;
  assert.ok(coast(-.12) > 12 && coast(0) < 12 && coast(.12) < coast(0));
  const flying = stepBike(bike, { dt: .08, grade: .1, held: new Set(["s", "a"]), airborne: true });
  assert.equal(flying.state.speed, 12);
  assert.equal(flying.yaw, 0);
});

test("a falling car keeps momentum, clears a car underneath, then loses grip on landing", () => {
  for (const rate of [15, 60, 144]) {
    const car = takeWheel({ x: 0, y: 0, heading: 0 }, 40, 15, "sedan");
    const below = { ...point(0, 32), heading: 0, size: 15, kind: "sedan" };
    const floor = (x, y) => y < 10 ? 35 : 0;
    let severity = 0;
    for (let i = 0; i < rate * 4; i++) {
      const flying = car.clearance > 0;
      drive(car, flying ? { brake: true, right: true } : { gas: true }, 1 / rate, null, [below], () => true, null, floor);
      if (flying && car.clearance) assert.ok(car.speed > 39 && car.heading === 0);
      severity = Math.max(severity, car.landed);
    }
    assert.ok(!below.loose && severity > 46 && severity < 49);
    assert.ok(!car.clearance && car.z === 0 && car.suspension > .9);
    assert.ok(car.damage.front > .6 && car.damage.rear > .6 && car.speed < 45);
  }
});

test("minor drops and changing the terrain setting leave the suspension intact", () => {
  const car = takeWheel({ x: 0, y: 0, heading: 0 }, 35, 15, "sedan");
  for (const altitude of [100, 0]) {
    drive(car, { gas: true }, 2, null, [], () => true, null, (x, y) => altitude + (y < 15 ? .8 : 0));
    assert.ok(!car.suspension && !car.damage.front && !car.damage.rear && !car.clearance);
  }
});

test("a car leaving a Charles deck falls through the actual terrain gap before splashdown", () => {
  const read = file => readFileSync(new URL("../" + file, import.meta.url));
  const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
  const terrain = walkSurface(createTerrain(JSON.parse(read("data/terrain.json")), water));
  terrain.enabled = terrain.raised = true;
  const surfaces = createSurfaces(JSON.parse(gunzipSync(read("walk/streets.json.gz"))));
  const recovery = waterRecovery({ water, surfaces, blocked: () => false });
  for (const [span] of riverCrossings) {
    const t = (span.from + span.to) / 2, [x, y] = span.place(t, 0), [a, b] = span.place(t, 1);
    const car = takeWheel({ x, y, heading: Math.atan2(a - x, b - y) }, 36, 15, "sedan");
    let high = 0;
    for (let i = 0; i < 240; i++) {
      drive(car, { gas: true }, 1 / 60, null, [], () => false, null, terrain.elevationAt);
      high = Math.max(high, car.clearance);
      if (car.landed) break;
    }
    assert.ok(high > 16 && car.suspension > .5, span.name);
    assert.ok(recovery.open(car.x, car.y), span.name);
    assert.ok(recovery.ashore(car, { x, y }), span.name);
  }
});

test("a late cut-in at Central Square lets approaching traffic hit a stationary driver", async () => {
  const { drivers } = await import("../traffic/drive.mjs");
  const { read, traffic, crashes } = await import("../traffic/model.mjs");
  const city = read(JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url))));
  const fleet = drivers(city), trips = traffic(city, "weekday", 1, crashes(city, "weekday", 1));
  const tick = i => fleet.update(trips, 780 + i / 1800, 1500, -5200, 700, i ? 1 / 30 : 0);
  for (let i = 0; i < 90; i++) tick(i);
  const other = [...fleet.cars.values()].filter(o => !o.parked && o.speed > 17).sort((a, b) => b.speed - a.speed)[0];
  const { x, y, heading } = other.pose, ahead = (other.size + 15) / 2 + 1;
  const car = takeWheel({ x: x + Math.sin(heading) * ahead, y: y + Math.cos(heading) * ahead, heading }, 0, 15, "sedan");
  car.dynamic = true;
  fleet.inTheWay.push(car);
  for (let i = 90; i < 96 && !car.bumped; i++) {
    tick(i);
    const body = { ...other.pose, speed: other.speed, size: other.size, kind: other.kind };
    drive(car, {}, 1 / 30, null, [body]);
  }
  assert.ok(car.bumped && car.speed > 6 && car.damage.rear > 0);
});

test("default traffic leaves an idle viewpoint and address jumps alone", async () => {
  const { movingInTraffic } = await import("./street-physics.mjs");
  const here = point(10, 5);
  assert.equal(movingInTraffic(here, here), false);
  assert.equal(movingInTraffic(here, point(11, 6)), true);
  assert.equal(movingInTraffic(here, point(80, 5)), false);
});
