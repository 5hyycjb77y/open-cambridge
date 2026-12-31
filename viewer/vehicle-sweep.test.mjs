import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group, PerspectiveCamera } from "three";
import { movingInTraffic, trafficContact } from "./street-physics.mjs";
import { vehicleSweep } from "./vehicle-sweep.mjs";
import { riderContact } from "./rider-contact.mjs";
import { takeWheel } from "./take-wheel.mjs";
import { walkRiders } from "./walk-riders.js";

const zero = { x: 0, y: 0, z: 0 }, terrain = { elevationAt: () => 0 };
const bike = { bike: true, yaw: 0, feet: 0 };
const sedan = (x, y, z = 0) => ({ x, y, z, heading: 0, size: 15, kind: "sedan" });

test("an active cyclist can be struck at a stop without enabling idle-camera or address-jump hits", () => {
  assert.equal(movingInTraffic(zero, zero), false);
  assert.equal(movingInTraffic(zero, zero, true), true);
  assert.equal(movingInTraffic(zero, { x: 13, y: 0 }, true), false);
  const car = { pose: sedan(0, -9), previous: sedan(0, -13), speed: 40, size: 15, age: 1, away: 0 };
  const hit = trafficContact(zero, zero, .1, [car], bike);
  assert.ok(hit.dy > 1.5 && hit.vy > 40 && hit.impact === 40);
  for (const override of [{ previous: sedan(0, -9) }, { previous: sedan(0, -8) }, { age: .1 }, { away: .6 }])
    assert.equal(trafficContact(zero, zero, .1, [{ ...car, ...override }], bike), null);
  assert.equal(trafficContact(zero, zero, .1, [car], { ...bike, still: true }), null);
  assert.equal(trafficContact(zero, zero, .1, [{ ...car, previous: sedan(0, -100) }], bike), null);
  assert.equal(trafficContact(zero, zero, .1, [{ ...car, previous: sedan(0, -13, 18) }], bike), null);
  assert.equal(trafficContact(zero, zero, .1, [car], { ...bike, feet: 15 }), null);
});

test("a turning vehicle uses its actual motion and a fast pass cannot tunnel through a cyclist", () => {
  const driver = sedan(3, 0);
  const side = vehicleSweep(zero, zero, driver, { ...bike, dt: .1, previous: sedan(7, 0) });
  assert.ok(side.nx < -.99 && side.vx === -40 && side.vy === 0);
  const pass = vehicleSweep(zero, zero, sedan(0, 13), { ...bike, dt: .1, previous: sedan(0, -16) });
  assert.ok(pass.ny > .99 && pass.t > .18 && pass.t < .2 && pass.depth > 23);
  assert.equal(vehicleSweep(zero, zero, sedan(0, 13, 12), {
    ...bike, dt: .1, previous: sedan(0, -16, 12),
  }), null);
});

test("a driver gives up a small normal impulse and the rider slides, brakes and rejoins the path", () => {
  for (const rate of [12, 30, 60, 144]) for (const speed of [2, 6, 12, 24, 48, 97, 293]) {
    const dt = 1 / rate;
    const wheel = takeWheel(sedan(0, -12), speed, 15, "sedan");
    const rider = { speed: 0, pose: { ...zero, heading: 0, up: 0 }, fade: 1 };
    let hit = false, maximum = 0, y = -12;
    for (let i = 0; i < rate * 18; i++) {
      const previous = sedan(0, y);
      y += wheel.speed * dt;
      rider.previous = { ...rider.pose, z: 0 };
      rider.pose = { ...zero, heading: 0, up: 0 };
      riderContact(rider, { ...sedan(0, y), previous, wheel }, dt, terrain);
      if (rider.slide) {
        hit = true;
        maximum = Math.max(maximum, rider.pose.y);
        assert.ok(Math.abs(rider.pose.y - y) >= 10.5 || Math.abs(rider.pose.x) >= 4.1);
      }
    }
    const context = speed + " ft/s at " + rate + " Hz";
    assert.ok(hit && wheel.bumped && Math.abs(wheel.speed - speed + Math.min(5, speed * .05)) < .01, context);
    assert.ok(maximum > 5 && maximum < 23 && !rider.slide && Math.hypot(rider.pose.x, rider.pose.y) < .02, context);
  }
});

test("the real rider layer updates the struck body and leaves its trip usable", async t => {
  t.mock.method(globalThis, "fetch", async name => new Response(readFileSync(new URL("../" + name, import.meta.url))));
  const camera = new PerspectiveCamera(), riders = await walkRiders(new Group(), terrain, false);
  const x = -1874, y = -1426;
  camera.position.set(x, 300, -y);
  camera.lookAt(x, 0, -y);
  riders.setTime(8, 1, 495);
  riders.update(x, y, 0, true, camera);
  const rider = riders.streetBikes.find(o => o.fade === 1 && o.d > 50 && o.path.length - o.d > 200);
  const { x: a, y: b, heading } = rider.pose;
  const place = d => ({ ...sedan(a - d * Math.sin(heading), b - d * Math.cos(heading)), heading });
  const wheel = takeWheel(place(11), 48, 15, "sedan"), at = rider.d;
  riders.advance(.1);
  riders.update(x, y, .1, true, camera, { cars: [{ ...place(6.2), previous: place(11), wheel }] });
  assert.ok(wheel.bumped && rider.slide && rider.speed === 0);
  const body = riders.bodies.find(p => p.x === rider.pose.x && p.y === rider.pose.y);
  assert.ok(body && Math.hypot(body.x - place(6.2).x, body.y - place(6.2).y) >= 10);
  for (let i = 0; i < 60; i++) {
    riders.advance(.1);
    riders.update(x, y, .1, true, camera);
  }
  assert.ok(!rider.slide && rider.speed > 0 && rider.d > at && riders.streetBikes.includes(rider));
});

test("a rider crossing a stationary car brushes the side without a second hit on a separate deck", () => {
  const wheel = takeWheel(sedan(0, 0), 0, 15, "sedan");
  const driver = { ...sedan(0, 0), previous: sedan(0, 0), wheel };
  const heading = Math.PI / 2;
  const rider = (up) => ({ speed: 18, pose: { x: -5, y: 1, heading, up }, previous: { x: -6.6, y: 0, z: up }, fade: 1 });
  const above = rider(15);
  riderContact(above, driver, .1, terrain);
  assert.ok(!wheel.bumped && !above.slide);
  const crossing = rider(0);
  riderContact(crossing, driver, .1, terrain);
  assert.ok(wheel.bumped && crossing.slide && crossing.pose.x < -6.1);
  assert.ok(crossing.slide.vx < 0 && crossing.slide.vy > 9);
  assert.ok(wheel.vx > 0 && wheel.vx < 1 && Math.abs(wheel.vy) < 1e-6);
});
