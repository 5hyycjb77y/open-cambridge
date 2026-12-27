import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, PerspectiveCamera } from "three";
import { carTime, walkLink } from "../traffic/model.mjs";
import { readCars, walkTraffic } from "./walk-traffic.js";

test("traffic is opt-in, and map links preserve the simulation and local minute", () => {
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
