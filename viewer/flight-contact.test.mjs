import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { flyDrone, launch, sticks } from "./drone.mjs";
import { flightStep, sweepRod } from "./flight-contact.mjs";
import { flightContacts } from "./flight-obstacles.mjs";
import { overheadGeometry, wirePath } from "./overhead.js";
import { createTerrain } from "./terrain.js";

const file = name => readFileSync(new URL("../" + name, import.meta.url));
const read = name => JSON.parse(gunzipSync(file(name)));
const flat = { elevationAt: () => 0 }, idle = sticks(new Set());
const craft = (x, y, z, vx = 0) => ({ ...launch(x, y, 0, Math.PI / 2), z, vx, rise: null });
const world = { terrain: flat, groups: [], cars: [], parked: [] };
const line = { x: 0, y: -10, z: 26, dx: 0, dy: 20, dz: 0, radius: .087 };
const pass = (from, x, scene, dt = .1) => {
  const to = { ...from, x };
  flightContacts(from, dt, { ...world, ...scene })?.(from, to, 0, 1);
  return to;
};

test("a rotor sweep catches a thin span, its end, and vertical descent without filling the air below", () => {
  const crossing = (y, z) => sweepRod(craft(-6, y, z), craft(6, y, z), line);
  const hit = crossing(0, 26);
  assert.ok(hit.t > .37 && hit.t < .38 && hit.nx < -.999);
  assert.ok(crossing(11.3, 26).ny > .8);
  assert.equal(crossing(11.6, 26), null);
  assert.equal(crossing(0, 25.49), null);
  const down = sweepRod(craft(0, 0, 34), craft(0, 0, 14), line);
  assert.ok(down.t > .37 && down.t < .38 && down.nz > .999);
  assert.equal(sweepRod(craft(-1, 0, 26), craft(-2, 0, 26), line), null);
  assert.equal(sweepRod(craft(0, 0, 26), craft(0, 12, 26), line), null);
});

test("a glancing strike loses the normal speed only and a hard hit disables the motors", () => {
  const graze = { ...craft(1, 0, 26, 8), vy: 42 };
  flightStep(craft(-2, -3, 26), graze, [line], [], .1, 0, 1);
  assert.ok(graze.bumped && graze.x < -1.48 && !graze.damage);
  assert.ok(Math.abs(graze.vy - 42) < 1e-8);
  assert.ok(Math.abs(graze.vx) < .01);
  for (const rate of [12, 30, 60, 144]) {
    let d = craft(-4, 0, 26, 62);
    for (let i = 0; i < rate * 3 && !d.crashed; i++) {
      d = flyDrone(d, { ...idle, sport: true, ahead: 1 }, 1 / rate, () => ({ land: 0 }), true,
        (a, b, start, end) => flightStep(a, b, [line], [], 1 / rate, start, end));
    }
    assert.ok(d.failed && d.crashed && d.damage === 100 && d.x < -1.48, rate);
  }
});

test("survey supports and sag match the rendered cylinders, including terrain and visibility changes", () => {
  const terrain = createTerrain(JSON.parse(file("data/terrain.json")));
  const rows = read("grid/overhead.json.gz").rows;
  const wire = rows.find(row => row[0] === "wire" && Math.hypot(...row[9].mounts[0]) > 400 &&
    Math.hypot(row[9].mounts[0][0] - row[9].mounts[1][0], row[9].mounts[0][1] - row[9].mounts[1][1]) > 90);
  const wires = overheadGeometry([wire], null, terrain);
  const points = wirePath(wire[9].mounts, terrain), { x, y: z, z: south } = points[(points.length - 1) / 2];
  const [a, b] = wire[9].mounts, dx = b[0]-a[0], dy = b[1]-a[1], length = Math.hypot(dx, dy);
  const y = -south, along = t => craft(x + t * dy / length, y - t * dx / length, z);
  const from = along(-4), to = along(4);
  from.vx = to.vx = 40 * dy / length;
  from.vy = to.vy = -40 * dx / length;
  const scene = { ...world, terrain, groups: [wires] };
  flightContacts(from, .1, scene)(from, to, 0, 1);
  assert.ok(to.bumped && to.damage > 0);
  const high = { ...along(4), z: z + 2 };
  flightContacts({ ...from, z: z + 2 }, .1, scene)?.({ ...from, z: z + 2 }, high, 0, 1);
  assert.ok(!high.bumped);
  wires.visible = false;
  assert.equal(flightContacts(from, .1, scene), undefined);
  const pole = rows.find(row => row[0] === "pole");
  const [[east, north]] = pole[8], u = east / 10, v = north / 10, base = terrain.elevationAt(u, v);
  const hardware = { groups: [overheadGeometry([pole], null, terrain)], terrain };
  assert.ok(pass(craft(u-4, v, base + 12, 40), u+4, hardware).bumped);
  assert.ok(!pass(craft(u-4, v, base + 33, 40), u+4, hardware).bumped);
});

test("real tree positions use separate trunk and crown envelopes on the current terrain", () => {
  const tree = read("walk/streets.json.gz").trees.find(p => p[2] >= 12);
  const x = tree[0] / 10, y = tree[1] / 10;
  const scene = { points: [tree], terrain: { elevationAt: () => 11 },
    dimensions: () => ({ radius: 10, center: 20, tall: 10 }) };
  const trunk = pass(craft(x-5, y, 15, 45), x+5, scene);
  assert.ok(trunk.bumped && trunk.vx < 0 && trunk.damage > 40);
  assert.ok(!pass(craft(x-5, y+5, 15, 45), x+5, scene).bumped);
  const crown = pass(craft(x-12, y+5, 31, 45), x+5, scene, .25);
  assert.ok(crown.bumped && crown.damage > 0 && crown.damage < trunk.damage);
  assert.ok(!pass(craft(x-12, y, 41, 45), x+5, scene, .25).bumped);
});

test("a moving car can hit a hovering craft while clearances, parked vehicles and clock pauses are respected", () => {
  const pose = { x: -7, y: 0, z: 4, heading: Math.PI / 2 };
  const car = { pose, kind: "sedan", speed: 40, size: 15, age: 1, away: 0, previous: { ...pose, x: -11 } };
  const hovering = craft(0, 0, 7), cars = [car];
  const pushed = pass(hovering, 0, { cars });
  assert.ok(pushed.damage > 40 && pushed.x > 1.8 && pushed.vx > 40);
  assert.ok(!pass(craft(0, 0, 9.5), 0, { cars }).bumped);
  assert.ok(!pass(craft(0, 0, 3.5), 0, { cars }).bumped);
  assert.ok(!pass(hovering, 0, { cars, still: true }).bumped);
  assert.ok(!pass(hovering, 0, { cars: [{ ...car, age: .1 }] }).bumped);
  assert.ok(!pass(hovering, 0, { cars: [{ ...car, previous: { ...pose, x: -100 } }] }).bumped);
  const parked = [{ ...pose, x: 10, size: 15 }];
  assert.ok(pass(craft(0, 0, 6, 30), 3, { parked }).bumped);
});

test("a hidden hardware group and a light switched to a new block leave no stale obstacle", () => {
  const group = { visible: true, children: [], userData: { lampPosts: [[0, 0, 6.3, 0, 22.82]] } };
  const lamp = { groups: [group] };
  assert.ok(pass(craft(-5, 0, 6, 30), 1, lamp).bumped);
  assert.ok(pass(craft(3, 0, 23, 30), 8, lamp).bumped);
  assert.ok(!pass(craft(-5, 0, 25, 30), 1, lamp).bumped);
  group.visible = false;
  assert.ok(!pass(craft(-5, 0, 6, 30), 1, lamp).bumped);
  assert.ok(!pass(craft(-5, 0, 6, 30), 1, {}).bumped);
});

test("three seconds of continued pressure against a pole don't repeatedly take health", () => {
  for (const rate of [12, 30, 60, 144]) {
    let d = craft(-3, 0, 26, 34), first;
    const pole = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 31, radius: .41 };
    for (let i = 0; i < 3 * rate; i++) {
      d = flyDrone(d, { ...idle, ahead: 1 }, 1 / rate, () => ({ land: 0 }), true,
        (a, b, start, end) => flightStep(a, b, [pole], [], 1 / rate, start, end));
      if (d.bumped && !first) first = d.damage;
    }
    assert.ok(first > 0 && d.x < -1.81 && !d.failed && d.damage === first, rate);
  }
});
