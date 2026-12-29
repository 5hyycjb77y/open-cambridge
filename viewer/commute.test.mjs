import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { cambridgeClock } from "../traffic/model.mjs";
import { createBikeState, MAX_LEAN } from "./bike.mjs";
import { read as readBikes } from "../bikes/model.mjs";
import { lanes } from "../bikes/ride.mjs";
import { bikePath, buildPath, createSurfaces } from "./commute-path.mjs";
import { bikeGraph, createRouter } from "./commute-route.mjs";
import { Group, PerspectiveCamera } from "three";
import { walkTraffic } from "./walk-traffic.js";
import { allowance, createCommute, drawnSpeed, nextBlock, RATES, rollBike, substeps, tripInstant, tripStatus, turnRate, duck, underBridge } from "./commute.mjs";
import { HALF, longfellow } from "./longfellow-bridge.mjs";
import { createTerrain } from "./terrain.js";
import { walkSurface } from "./walk-surface.mjs";

// North along one street for 400 s, then east along another, at a steady speed.
function corner(speed = 20, duration = 800) {
  const at = (t) => {
    t = Math.min(duration, Math.max(0, t));
    const d = t * speed, turn = (duration / 2) * speed, north = Math.min(d, turn);
    return { x: d - north, y: north, heading: d > turn ? Math.PI / 2 : 0, speed, street: d > turn ? "Second St" : "First St", d, done: t >= duration };
  };
  return { length: duration * speed, duration, points: [], at, distanceAt: (t) => at(t).d };
}

test("driving has no 10x, and a rate that is not offered changes nothing", () => {
  assert.deepEqual(RATES.drive, [1, 2, 5]);
  const trip = createCommute(corner(), { mode: "drive", minute: 480, rate: 10 });
  assert.equal(trip.rate, 1);
  assert.equal(trip.setRate(5), true);
  assert.equal(trip.setRate(10), false);
  assert.equal(trip.rate, 5);
  assert.throws(() => createCommute(corner(), { mode: "ferry" }));
});

test("a faster rate reaches the same places sooner", () => {
  const slow = createCommute(corner(), { mode: "bike", minute: 480 }), fast = createCommute(corner(), { mode: "bike", minute: 480, rate: 10 });
  for (let i = 0; i < 300; i++) slow.advance(0.1);
  for (let i = 0; i < 30; i++) assert.ok(Math.abs(fast.advance(0.1) - 1) < 1e-9);
  assert.ok(Math.abs(slow.pose.d - fast.pose.d) < 1e-6);
  assert.ok(Math.abs(slow.minute - 480.5) < 1e-9);
  assert.ok(Math.abs(fast.ahead(2).d - fast.pose.d - 400) < 1e-6, "ahead is in real seconds");
});

test("a trip pauses, restarts and stops exactly at its end", () => {
  const trip = createCommute(corner(), { mode: "walk", minute: 1435, rate: 10 });
  trip.advance(1);
  trip.pause();
  assert.equal(trip.advance(1), 0);
  assert.equal(trip.elapsed, 10);
  trip.resume();
  assert.equal(trip.advance(1000), 790);
  assert.equal(trip.arrived, true);
  assert.equal(trip.fraction, 1);
  assert.equal(trip.secondsLeft, 0);
  assert.ok(trip.minute < 9, "the clock goes past midnight");
  assert.equal(trip.advance(1), 0);
  trip.pause();
  trip.restart();
  assert.deepEqual([trip.elapsed, trip.paused, trip.arrived, trip.rate], [0, false, false, 10]);
});

test("the light is for the chosen kind of day nearest to today, through a clock change", () => {
  const now = Date.parse("2026-12-28T20:00:00Z"); // a Monday
  for (const day of ["weekday", "saturday", "sunday"]) for (const minute of [0, 480, 1290, 1439]) {
    const ms = tripInstant(now, day, minute), clock = cambridgeClock(ms);
    assert.equal(clock.day, day);
    assert.equal(Math.round(clock.minute), minute);
    assert.ok(Math.abs(ms - now) < 6 * 86400000);
  }
  assert.ok(Number.isFinite(tripInstant(Date.parse("2026-03-08T17:00:00Z"), "sunday", 150)), "2:30 is skipped that night");
});

test("pedals and spokes stay readable at 10x, and a rider at rest stops", () => {
  let bike = createBikeState(), turned = 0;
  for (let i = 0; i < 60; i++) {
    const next = rollBike(bike, { speed: 17.6, rate: 10, turn: 1, dt: 1 / 60 });
    const step = (next.wheelPhase - bike.wheelPhase + 2 * Math.PI) % (2 * Math.PI);
    assert.ok(step > 0 && step < Math.PI / 4, "less than one tread a frame");
    turned += step;
    bike = next;
  }
  assert.ok(turned / (2 * Math.PI) < 4.6);
  assert.ok(bike.lean > 0 && bike.lean <= MAX_LEAN);
  for (let i = 0; i < 200; i++) bike = rollBike(bike, { speed: 0, rate: 1, turn: 0, dt: 1 / 60 });
  const { phase, wheelPhase, effort } = bike;
  bike = rollBike(bike, { speed: 0, rate: 1, turn: 0, dt: 1 / 60 });
  assert.deepEqual([bike.phase, bike.wheelPhase], [phase, wheelPhase]);
  assert.ok(effort < 0.01);
  assert.equal(drawnSpeed("walk", 4.4, 10), 14.6);
  assert.equal(drawnSpeed("walk", 4.4, 2), 8.8);
});

test("sped-up traffic moves in short steps", () => {
  assert.equal(substeps(0), 1);
  assert.equal(substeps(1 / 60), 1);
  assert.ok(0.93 / substeps(0.93) <= 0.1);
});

test("status has what the panel shows, at the traveler's own speed", () => {
  const trip = createCommute(corner(22), { mode: "drive", minute: 480, rate: 5 });
  trip.advance(12);
  const status = tripStatus(trip, { seat: true, traffic: "None here." });
  assert.deepEqual(Object.keys(status).sort(), ["arrived", "clock", "fraction", "mode", "mph", "paused", "rate", "rates", "seat", "secondsLeft", "slowed", "street", "traffic"]);
  assert.deepEqual([status.mph, status.clock, status.street, status.seat, status.slowed], [15, "8:01 AM", "First St", true, false]);
  trip.pause();
  assert.equal(tripStatus(trip).mph, 0);
});

// Run a whole trip against a pretend loader that takes `load` seconds a block.
function drive(trip, load) {
  let anchor = [trip.pose.x, trip.pose.y], pending = null, slow = 0, far = 0, blocks = 0, clock = 0;
  const dt = 1 / 60;
  while (!trip.arrived && clock < 3600) {
    clock += dt;
    if (pending && clock >= pending.at) { anchor = pending.to; pending = null; blocks++; }
    if (!pending) {
      const to = nextBlock(trip, anchor);
      if (to) {
        assert.ok(Math.hypot(to[0] - anchor[0], to[1] - anchor[1]) >= 155, "Walk ignores a block closer than a stride");
        pending = { to, at: clock + load };
      }
    }
    const share = allowance(trip, anchor, dt, pending?.to);
    if (share < 1) slow += dt;
    trip.advance(dt * share);
    far = Math.max(far, Math.hypot(trip.pose.x - anchor[0], trip.pose.y - anchor[1]));
  }
  assert.equal(trip.arrived, true, "never waits forever");
  assert.ok(far < 310, "never leaves the picture behind: " + far);
  return { slow, blocks };
}

test("blocks load ahead in time at top speed, and a slow loader slows the trip instead", () => {
  const trip = () => createCommute(corner(36.7, 400), { mode: "drive", rate: 5 });
  assert.equal(drive(trip(), 0.55).slow, 0);
  assert.ok(drive(trip(), 4).slow > 5);
  assert.equal(drive(createCommute(corner(17.6), { mode: "bike", rate: 10 }), 0.55).slow, 0);
  assert.equal(drive(createCommute(corner(4.4), { mode: "walk", rate: 1 }), 0.55).slow, 0);
});

test("a path that doubles back past the edge of a block never waits forever", () => {
  // Out 700 ft and straight back again.
  const at = (t) => { t = Math.min(140, Math.max(0, t)); const d = t * 10; return { x: 0, y: d < 700 ? d : 1400 - d, heading: d < 700 ? 0 : Math.PI, speed: 10, street: "", d, done: t >= 140 }; };
  for (const load of [0.5, 6]) drive(createCommute({ duration: 140, length: 1400, points: [], at }, { mode: "bike", rate: 10 }), load);
});

test("a trip that starts far from the loaded block waits for its own", () => {
  const trip = createCommute(corner(), { mode: "walk" });
  assert.deepEqual(nextBlock(trip, [5000, 5000]), [0, 0]);
  assert.equal(allowance(trip, [0, 5000], 0.1), 0, "even when the route leads toward the old block");
  assert.equal(allowance(trip, [0, 0], 0.1), 1);
});

test("a planned trip across the city runs from start to end in every mode", () => {
  const read = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name, import.meta.url))));
  const router = createRouter(read("commute-graph.json.gz")), surfaces = createSurfaces(read("streets.json.gz"));
  const bikes = readBikes(read("../bikes/data.json.gz")), paths = lanes(bikes, read("../bikes/lanes.json.gz"));
  for (const mode of ["walk", "bike", "drive"]) {
    const biking = mode === "bike", route = (biking ? createRouter(bikeGraph(bikes)) : router).route({ x: 1117, y: -1500 }, { x: 6750, y: -5600 }, mode);
    assert.equal(route.ok, true);
    const path = biking ? bikePath(route, bikes, paths) : buildPath(route, { surfaces }), trip = createCommute(path, { mode, minute: 480, rate: RATES[mode].at(-1) });
    assert.ok(path.length > 5280);
    let last = trip.pose, spin = 0;
    drive(trip, 0.55);
    trip.restart();
    while (!trip.arrived) {
      trip.advance(1 / 30);
      assert.ok(Math.hypot(trip.pose.x - last.x, trip.pose.y - last.y) < 60, "no jumps");
      spin = Math.max(spin, Math.abs(turnRate(trip)));
      last = trip.pose;
    }
    assert.ok(spin < 3, mode + " never spins: " + spin);
    assert.ok(Math.hypot(last.x - route.end[0], last.y - route.end[1]) < 80);
  }
});

test("simulated cars stop behind the traveler, at 5x too, and drive on afterward", async (t) => {
  const file = (name) => readFileSync(new URL("../" + name, import.meta.url));
  const data = JSON.parse(file("traffic/data.json")), outlines = JSON.parse(gunzipSync(file("walk/streets.json.gz")));
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => data }));
  const cars = await walkTraffic(new Group(), { enabled: false, elevationAt: () => 0 }, false, outlines), cam = new PerspectiveCamera();
  const x = 4000, y = -5946, dt = 5 / 60;
  let minute = 480;
  const frame = () => {
    minute += dt / 60;
    cars.setTime("weekday", minute);
    cars.update(x, y, dt, false, cam, substeps(dt));
    return cars.group.children.flatMap((mesh) => mesh.userData.cars ?? []);
  };
  for (let i = 0; i < 60; i++) frame();
  const car = frame().find((o) => !o.parked && o.speed > 15 && o.path.legs[o.leg].end - o.d > 120);
  assert.ok(car, "a car is driving down a block");
  const { heading } = car.pose, self = { x: car.pose.x + 70 * Math.sin(heading), y: car.pose.y + 70 * Math.cos(heading), size: 6 };
  cars.yieldTo(self);
  for (let i = 0; i < 180; i++) frame();
  const gap = () => Math.hypot(car.pose.x - self.x, car.pose.y - self.y);
  assert.ok(gap() >= (car.size + self.size) / 2 && gap() < 30, "stopped short of the traveler: " + gap());
  assert.ok(car.speed < 1);
  const stopped = car.d;
  cars.yieldTo(null);
  for (let i = 0; i < 120; i++) frame();
  assert.ok(car.d > stopped + 20, "and goes on once the traveler has left");
});

test("Memorial Drive goes under the Longfellow Bridge, not over it", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url)), unpack = (path) => JSON.parse(gunzipSync(read(path)));
  const surface = walkSurface(createTerrain(JSON.parse(read("../data/terrain.json"))));
  surface.enabled = surface.raised = true;
  const { edges, names } = unpack("../walk/commute-graph.json.gz");
  const ground = (street, x, y) => (underBridge({ street }, x, y) ? surface.land : surface).elevationAt(x, y);
  let below = 0;
  for (const [name, , , , , , line] of edges) {
    const street = names[name];
    if (!["Memorial Dr", "Longfellow Bridge", "Main St"].includes(street)) continue;
    let before = null;
    for (let i = 2; i < line.length; i += 2) {
      const [ax, ay, bx, by] = line.slice(i - 2, i + 2).map((v) => v / 10), steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 2) || 1;
      for (let j = 0; j <= steps; j++) {
        const x = ax + ((bx - ax) * j) / steps, y = ay + ((by - ay) * j) / steps, [s, o] = longfellow.station(x, y);
        if (s < -100 || s > 400 || Math.abs(o) > 300) { before = null; continue; }
        const height = ground(street, x, y);
        if (street !== "Memorial Dr") assert(!underBridge({ street }, x, y), "the deck and Main St stay on top");
        // The road has a two-foot step of its own where the dip below the bridge begins.
        else if (before !== null) assert(Math.abs(height - before) < 2.5, `a ${Math.abs(height - before).toFixed(1)} ft jump ${s.toFixed()} ft along, ${o.toFixed()} ft across`);
        if (surface.elevationAt(x, y) - height > 12) below++;
        before = height;
      }
    }
  }
  assert(below > 40, "both roadways pass well below the deck");
  const at = (s, o, street = "Memorial Dr") => duck({ street }, ...longfellow.place(s, o));
  assert.deepEqual([at(18, 0), at(137, -HALF - 10), at(18, 200), at(18, 0, "Main St")], [1, 1, 0, 0]);
  assert.equal(at(18, 0, "Dr. Paul Dudley White Path"), 1, "the riverside path goes under too");
  assert(at(18, 100) > 0 && at(18, 100) < 1, "the camera eases down");
});
