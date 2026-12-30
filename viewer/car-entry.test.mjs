import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group, MeshLambertMaterial, PerspectiveCamera, Color } from "three";
import { nearbyCar, curbCar, inCar } from "./car-entry.mjs";
import { vehicleKey } from "./vehicle-key.mjs";
import { walkTraffic } from "./walk-traffic.js";
import { avenueLife } from "./avenue-life.mjs";

const open = () => true;
const at = { x: 0, y: 0 };
const car = (x, y, heading = 0) => ({ pose: { x, y, heading }, kind: "sedan", size: 15.5, speed: 0 });

test("reach uses oriented body edges and the direction the visitor faces", () => {
  const east = car(7, 0), west = car(-7, 0);
  const find = yaw => nearbyCar(at, yaw, [east, west], [], open);
  assert.equal(find(Math.PI / 2), east);
  assert.equal(find(-Math.PI / 2), west);
  const nose = car(12, 0, Math.PI / 2);
  assert.equal(nearbyCar(at, 0, [nose], [], open), nose);
  assert.equal(nearbyCar(at, 0, [car(12, 0)], [], open), undefined);
  const corner = car(7, 12);
  assert.equal(nearbyCar(at, 0, [corner], [], open), undefined);
});

test("a wall, an off-screen departure or fast traffic rules out a car", () => {
  const near = car(0, 8);
  assert.equal(nearbyCar(at, 0, [near], [], () => false), undefined);
  const fast = { ...near, speed: 21 }, gone = { ...near, away: .5 };
  assert.equal(nearbyCar(at, 0, [gone, fast], [], open), undefined);
  const slowing = { ...near, speed: 7 };
  assert.equal(nearbyCar(at, 0, [slowing], [], open), slowing);
  const curb = { ...near.pose, id: 5, size: 15.5 };
  assert.equal(nearbyCar(at, 0, [], [curb], open), curb);
});

function street(x, y, phone) {
  const group = new Group();
  avenueLife(group, {}, x, y, { solid: { mat: new MeshLambertMaterial() } }, phone, false, 155);
  return group;
}

test("borrowing one Mass Ave car hides only its triangles and contact shade across block reloads", () => {
  for (const phone of [true, false]) {
    for (const x of [-453, -350]) {
      const group = street(x, -2568, phone), { parkedCars, borrowCar, focusFigures } = group.userData;
      const car = parkedCars.find(o => o.id === 1536);
      assert.ok(car);
      const shadow = group.children.find(o => o.name === "Mass Ave · contact shade").instanceMatrix;
      const matrices = shadow.array.slice(), i = parkedCars.indexOf(car) * 16;
      const indices = group.children.filter(o => o.geometry.attributes.automobile).map(o => o.geometry.index.array);
      const original = indices.map(a => a.slice());
      assert.equal(borrowCar(car.id), true);
      assert.equal(borrowCar(car.id), false);
      assert.equal(indices.filter((a, j) => a.some((v, k) => original[j][k] !== v)).length, 1);
      assert.deepEqual(shadow.array.slice(0, i), matrices.slice(0, i));
      assert.deepEqual(shadow.array.slice(i + 16), matrices.slice(i + 16));
      assert.ok(shadow.array.slice(i, i + 12).every(v => v === 0));
      focusFigures?.(x, -2568);
      assert.equal(borrowCar(undefined), true);
      assert.deepEqual(indices, original);
      assert.deepEqual(shadow.array, matrices);
    }
  }
});

async function simulation(t, parked) {
  const file = path => readFileSync(new URL("../" + path, import.meta.url));
  const streets = JSON.parse(gunzipSync(file("walk/streets.json.gz")));
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => JSON.parse(file("traffic/data.json")) }));
  const cars = await walkTraffic(new Group(), { enabled: false, elevationAt: () => 0 }, false, streets, parked);
  const cam = new PerspectiveCamera();
  cars.setTime("weekday", 780);
  const frame = (x, y) => {
    cam.position.set(x, 5, -y);
    cars.update(x, y, 0, false, cam);
  };
  return { cars, frame };
}

test("a parked simulation car absent from passenger offers can be driven at its exact location", async t => {
  const { cars, frame } = await simulation(t);
  frame(4000, -5946);
  const parked = cars.streetCars.find(o => o.parked && !o.away);
  assert.ok(parked);
  const { x, y, heading } = parked.pose;
  assert.ok(!cars.offers(x, y).some(({ o }) => o.id === parked.id));
  const walker = { x: x + 6 * Math.cos(heading), y: y - 6 * Math.sin(heading) };
  const selected = nearbyCar(walker, heading - Math.PI / 2, cars.streetCars, [], open);
  assert.equal(selected, parked);
  cars.board(selected, true);
  assert.equal(cars.takeOver(), true);
  assert.deepEqual(cars.ridden().at, [x, y]);
  assert.equal(cars.ridden().heading, heading);
  frame(x, y);
  assert.ok(cars.streetCars.every(o => o.id !== parked.id));
  cars.board(null, false);
  assert.equal(cars.ridden(), null);
});

test("a curb car keeps its model, color and bearing and can drive out of its own parking space", async t => {
  const { parkedCars } = street(-453, -2568, false).userData;
  const curb = parkedCars.find(o => o.id === 1536), { x, y } = curb;
  const { cars, frame } = await simulation(t, () => parkedCars);
  frame(x, y);
  const target = curbCar(curb);
  cars.board(target, true);
  assert.deepEqual(cars.ridden().at, [x, y]);
  assert.ok(cars.card());
  assert.equal(cars.takeOver(), true);
  cars.board(cars.chosen, false);
  frame(x, y);
  assert.equal(cars.ridden().heading, curb.heading);
  const body = cars.group.children.find(o => o.userData.cars?.[0]?.id === target.id);
  assert.equal(body.name, "Simulated " + curb.kind);
  assert.equal(new Color().fromBufferAttribute(body.geometry.attributes.tint, 0).getHex(), curb.color);
  assert.equal(body.geometry.attributes.tint.getW(0), 1);
  const state = cars.steer({ gas: true }, 1 / 30);
  assert.ok(state.speed > 0 && !state.bumped);
  assert.ok(Math.hypot(state.x - x, state.y - y) < 1);
  cars.board(null, false);
  cars.choose(null);
  assert.equal(cars.ridden(), null);
});

test("F gets out of cars, including a passenger ride and a commute, without taking over other rides", () => {
  for (const state of [{}, {wheel: true}, {seat: false}, {trip: {mode: "drive"}, route: {}}]) {
    assert.equal(inCar({car:true, ...state}), true);
  }
  for (const ride of [null, {drone:true}, {layer:"trains"}, {car:true, boat:true},
    {car:true, rider:{}}, {car:true, trip:{mode:"walk"}}, {car:true, trip:{mode:"bike"}},
    {car:true, trip:{mode:"drive"}, route:{bus:true}}]) {
    assert.equal(inCar(ride), false);
  }
});

test("F activates once per press, outside editors and browser shortcuts", () => {
  assert.ok(vehicleKey({key:"f"}));
  assert.ok(vehicleKey({key:"F", shiftKey:true}));
  for (const key of ["repeat", "defaultPrevented", "isComposing", "metaKey", "ctrlKey", "altKey"])
    assert.equal(vehicleKey({key:"f", [key]:true}), false);
  for (const selector of ["input","textarea","select","[contenteditable]","[role=textbox]"])
    assert.equal(vehicleKey({key:"f", target:{closest: query => query.includes(selector)}}), false);
  assert.equal(vehicleKey({key:"Escape"}), false);
});

test("a bike and car within reach share one prompt, including ties and a change of heading", async () => {
  const { carCandidate } = await import("./car-entry.mjs");
  const { nearbyBike } = await import("./bike-entry.mjs");
  const { closestVehicle } = await import("./vehicle-key.mjs");
  const origin = { x: 0, y: 0 }, car = { x: 5, y: 0, size: 14, heading: 0 };
  const bike = { x: -3, y: 0, heading: 0 };
  for (const yaw of [-Math.PI / 2, Math.PI / 2]) {
    const c = carCandidate(origin, yaw, [], [car], () => true);
    const b = nearbyBike(origin, yaw, [], [bike], [], () => true);
    assert.equal(c.body, car);
    assert.equal(b.point, bike);
    assert.equal(closestVehicle(c, b), yaw > 0 ? c : b);
    assert.equal(closestVehicle({ ...c, score: b.score }, b), b);
    assert.equal(closestVehicle(undefined, b), b);
    assert.equal(closestVehicle(c, undefined), c);
  }
  assert.equal(closestVehicle(), undefined);
});
