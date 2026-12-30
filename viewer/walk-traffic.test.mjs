import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, PerspectiveCamera, Vector2 } from "three";
import { carTime, walkLink } from "../traffic/model.mjs";
import { bodyGeometry } from "./vehicles.js";
import { closeCars, commuteCar, readCars, walkTraffic } from "./walk-traffic.js";

test("traffic links reject invalid times and preserve the simulation and local minute", () => {
  for (const input of [null, "", "0", "weekday", "sunday-1440", "weekday--1", "weekday-0-0", "saturday-9-x"]) {
    assert.deepEqual(readCars(input), { on: false });
  }
  assert.deepEqual(readCars("1"), { on: true });
  assert.deepEqual(readCars(carTime("weekday", 780)), { on: true, day: "weekday", minute: 780, seed: 1 });
  const link = new URL(walkLink("sunday", 1439.9, 2, { x: 4000, y: -5946 }), "https://example.org/traffic/");
  assert.deepEqual(readCars(link.searchParams.get("cars")), { on: true, day: "sunday", minute: 1439, seed: 2 });
});

test("Walk uses nearby cars for offers, releases the driver's car and resets selections on a new day", async t => {
  const file = name => readFileSync(new URL("../" + name, import.meta.url));
  const outlines = JSON.parse(gunzipSync(file("walk/streets.json.gz")));
  const data = JSON.parse(file("traffic/data.json"));
  t.mock.method(globalThis, "fetch", async path => {
    assert.equal(path, "traffic/data.json");
    return { ok: true, json: async () => data };
  });
  const cam = new PerspectiveCamera(), scene = new Group();
  const terrain = { enabled: false, elevationAt: () => 0 };
  const cars = await walkTraffic(scene, terrain, true, outlines);
  assert.equal(cars.group.visible, false);
  const x = 4000, y = -5946;
  cam.position.set(x, 5, -y);
  const frame = () => cars.update(x, y, 1 / 30, false, cam);
  cars.setTime("weekday", 780);
  assert.ok(frame() > 0);
  const drawn = cars.group.children.flatMap(mesh => mesh.userData.cars ?? []);
  assert.ok(drawn.length > 6);
  assert.ok(drawn.every(o => o.car.appearance && !o.car.details), "drawing skips expensive origin and destination lookups");
  const [first] = cars.offers(x, y);
  assert.ok(drawn.includes(first.o));
  cars.board(first.o, true);
  assert.ok(cars.ridden());
  assert.equal(cars.takeOver(), true);
  assert.equal(cars.takeOver(), false);
  cars.steer({ gas: true }, 1 / 30);
  assert.ok(cars.ridden().at.every(Number.isFinite));
  frame();
  assert.ok(!cars.offers(x, y).some(item => item.o.id === first.o.id));
  cars.board(null, false);
  assert.equal(cars.ridden(), null);
  cars.setTime("weekday", 780, 2);
  frame();
  assert.equal(cars.chosen, null);
  assert.ok(cars.offers(x, y).every(item => item.o.car.key.startsWith("2|weekday|")));

  cars.setTime("weekday", 1439.99, 1);
  frame();
  cars.board(cars.offers(x, y)[0].o, true);
  cars.advance(1);
  frame();
  assert.ok(cars.ridden(), "an active ride continues past midnight");
  assert.equal(cars.clock(), "12:00 AM");
  cars.board(null, false);
  cars.advance(1);
  assert.ok(cars.minute < 1);
});

for (const phone of [true, false]) {
  const device = phone ? "phone" : "desktop";
  test(device + " keeps the closest cars and rider regardless of arrival order", () => {
    const limit = phone ? 5 : 14, eye = { x: 830, z: 1070 };
    const car = (id, feet, kind = "sedan") => ({ id, kind, away: 0, pose: { x: eye.x + feet, y: -eye.z } });
    const far = Array.from({ length: limit }, (_, i) => car("trip" + i, 65 + i / 3));
    const near = car("near", 10), hidden = { ...car("hidden", 5), away: 1 };
    const suv = car("suv", 35, "suv"), van = car("van", 6, "van");
    const fleet = [...far, hidden, van, suv, near];
    const winners = closeCars(fleet, eye, phone);
    assert.equal(winners.size, limit + 1);
    assert.ok(winners.has(near) && winners.has(suv));
    assert.ok(!winners.has(far.at(-1)) && !winners.has(hidden) && !winners.has(van));
    const rider = far.at(-1);
    const chosen = closeCars(fleet, eye, phone, rider);
    assert.equal(chosen.size, limit + 1);
    assert.ok(chosen.has(rider) && chosen.has(near) && !chosen.has(far.at(-2)));
    const tied = Array.from({ length: limit + 1 }, (_, i) => car("t" + i, 45));
    assert.deepEqual([...closeCars(tied, eye, phone)], [...closeCars([...tied].reverse(), eye, phone)]);
    assert.equal(closeCars([car("outside", phone ? 72 : 168)], eye, phone).size, 0);
  });
}

test("picking follows the same sedan across distance and rooftop batch changes", async t => {
  const data = JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url)));
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => data }));
  const scene = new Group(), camera = new PerspectiveCamera(), solids = new Group();
  const traffic = await walkTraffic(scene, { enabled: false, elevationAt: () => 0 }, true);
  const x = 4000, y = -5946;
  traffic.setTime("weekday", 780);
  camera.position.set(x, 5, -y);
  traffic.update(x, y, 0, false, camera);
  const batches = traffic.group.children.filter(m => m.name === "Simulated sedan")
    .sort((a, b) => a.geometry.index.count - b.geometry.index.count);
  const [far, near] = batches;
  assert.ok(near.geometry.index.count > far.geometry.index.count);
  const target = [...far.userData.cars, ...near.userData.cars].find(o =>
    !o.away && Math.hypot(o.pose.x - x, o.pose.y - y) < 350);
  assert.ok(target);
  traffic.choose(target);
  for (const [offset, roof, expected] of [[10, false, near], [85, false, far], [10, true, far], [10, false, near]]) {
    const {x: a, y: b} = target.pose;
    camera.position.set(a + offset, 120, -b);
    camera.lookAt(a, 2, -b);
    camera.updateMatrixWorld();
    traffic.update(x, y, 0, roof, camera);
    if (roof) assert.equal(near.count, 0);
    assert.ok(expected.userData.cars.includes(target));
    assert.equal(traffic.pick(new Vector2(), camera, solids), target);
    traffic.settle();
    assert.equal(traffic.chosen, target);
  }
});

test("My commute uses the detailed sedan with working wheel, brake and night attributes", () => {
  const visitor = commuteCar(), [body] = visitor.group.children;
  const expected = bodyGeometry("sedan", true);
  assert.equal(body.geometry.index.count, expected.index.count);
  expected.dispose();
  visitor.place({ at:[120, 54], heading:.6, lift:12, climb:.08 }, 156, true, .75);
  assert.equal(body.geometry.attributes.roll.getX(0), 156);
  assert.equal(body.geometry.attributes.roll.getY(0), 1);
  assert.equal(body.material.userData.night.value, .75);
  assert.ok(body.instanceMatrix.array.every(Number.isFinite));
});

test("struck traffic keeps its new pose and damage across traffic updates", async t => {
  const data = JSON.parse(readFileSync(new URL("../traffic/data.json", import.meta.url)));
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => data }));
  const camera = new PerspectiveCamera(), x = 4000, y = -5946;
  camera.position.set(x, 5, -y);
  const cars = await walkTraffic(new Group(), { enabled: false, elevationAt: () => 0 }, true);
  cars.setTime("weekday", 780);
  const frame = () => cars.update(x, y, 1 / 30, false, camera);
  const drawn = () => cars.group.children.flatMap(mesh => mesh.userData.cars ?? []);
  frame();
  const [{ o: driver }] = cars.offers(x, y);
  const target = drawn().find(o => o.parked && !o.away);
  assert.ok(target);
  // Stage a rear-end collision in a gap between the real trips.
  const gap = Array.from({ length: 11 }, (_, i) => x - 500 + i * 100)
    .find(a => drawn().every(o => Math.hypot(o.pose.x - a, o.pose.y - y - 20) > 60));
  assert.ok(gap);
  driver.pose = { x: gap, y, heading: 0 };
  driver.speed = 48;
  const start = y + (driver.size + target.size) / 2 + 1;
  target.pose = { x: gap, y: start, heading: 0 };
  cars.board(driver, false);
  assert.ok(cars.takeOver());
  const w = cars.steer({}, .1);
  assert.ok(w.damage.front > 0 && target.damage.rear > 0);
  assert.equal(cars.chosen.damage, w.damage);
  for (let i = 0; i < 15; i++) {
    cars.advance(1 / 30);
    cars.steer({ brake: true }, 1 / 30);
    frame();
  }
  assert.ok(target.pose.y > start + 3 && target.pose.y < start + 40);
  assert.equal(drawn().filter(o => o.id === target.id).length, 1);
  const mesh = cars.group.children.find(m => m.userData.cars?.includes(target));
  assert.ok(mesh.geometry.attributes.damage.getY(mesh.userData.cars.indexOf(target)) > 0);
  assert.ok(!cars.offers(x, y).some(({ o }) => o.id === target.id));
  cars.board(null, false);
  frame();
  assert.ok(!drawn().includes(target));
});
