import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Vector3 } from "three";
import { fleet, locate, read } from "../bikes/model.mjs";
import { pose, riders, route, wanted } from "../bikes/ride.mjs";
import { drivers } from "../traffic/drive.mjs";
import { cambridgeTime, carDay, readRiders, riderTime, walkRiders } from "./walk-riders.js";

const file = (name) => readFileSync(new URL("../" + name, import.meta.url));
const unzip = (name) => JSON.parse(gunzipSync(file(name)));
const city = read(unzip("bikes/data.json.gz")), lanes = unzip("bikes/lanes.json.gz"), riding = fleet(city);
const TUESDAY = 1440, SEPTEMBER = 8, places = [[3109, -1623], [-1874, -1426], [2949, -5116]];
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test("simulated bike links reject invalid times and keep the month, day and time", () => {
  for (const input of [null, "", "0", "9-tuesday", "13-tuesday-495", "0-tuesday-495", "9-weekday-495", "9-tuesday-1440", "9-tuesday--1"]) assert.deepEqual(readRiders(input), { on: false });
  assert.deepEqual(readRiders("1"), { on: true });
  assert.deepEqual(readRiders(riderTime({ month: 8, day: 1, minute: 495.7 })), { on: true, month: 8, day: 1, minute: 495 });
  assert.deepEqual([4, 5, 6].map(carDay), ["weekday", "saturday", "sunday"]);
  assert.deepEqual(cambridgeTime(Date.parse("2026-07-04T16:30:00Z")), { month: 6, day: 5, minute: 750 });
});

test("the lane file fits the bike map, and riders keep to the lane on the right", () => {
  assert.equal(lanes.links.length, city.links.length, "run bikes/lanes.py after bikes/build.py");
  assert.ok(lanes.links.every((flat) => flat.length && flat.length % 3 === 0 && flat.every(Number.isFinite)));
  // Hampshire St has a lane at each curb. Each direction rides on its own right.
  const { paths } = riders(city, lanes), hampshire = city.links.flatMap((l, k) => (city.lines[l.line].street === "Hampshire St" && city.lines[l.line].length > 150 ? [k] : []));
  assert.ok(hampshire.length > 10);
  for (const k of hampshire) assert.ok(paths.beside(k, 75)[0] > 8, "a rider is out in the car lanes on Hampshire St");
  // Paths have no curb. Two directions share them.
  const path = city.links.findIndex((l) => city.lines[l.line].kind === "path" && city.lines[l.line].length > 200);
  assert.ok(Math.abs(paths.beside(path, 50)[0]) < 4);
});

test("a ride's line on the street is smooth and follows the whole trip", () => {
  const { paths } = riders(city, lanes);
  let steps = 0, sharp = 0;
  for (const trip of city.own.trips.filter((_, i) => i % 40 === 0)) {
    const path = route(city, paths, trip);
    assert.equal(path.ends.length, trip.links.length);
    assert.ok(path.ends.every((end, i) => !i || end >= path.ends[i - 1]));
    assert.ok(path.points.every((p) => p.every(Number.isFinite)));
    assert.equal(wanted(trip, path, 0), 0);
    assert.ok(Math.abs(wanted(trip, path, trip.feet) - path.length) < 0.01);
    for (let d = 10; d < path.length - 10; d += 6, steps++) {
      const turn = pose(path, d + 6).heading - pose(path, d).heading;
      if (Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > 1.6) sharp++;
    }
  }
  assert.ok(sharp < steps / 2000, `${sharp} sharp bends in ${steps} steps`);
});

test("bikes keep apart, keep moving and stay close to the bike map", () => {
  for (const [x, y] of places) {
    const crowd = riders(city, lanes), before = new Map();
    let near, touching = 0;
    for (let i = 0; i < 300; i++) {
      const minute = TUESDAY + 495 + i / 900;
      near = crowd.update(riding, SEPTEMBER, minute, x, y, 700, 1 / 15);
      for (const o of near) {
        if (before.has(o.id)) assert.ok(apart(before.get(o.id), o.pose) < 2.6, "a bike jumped");
        before.set(o.id, o.pose);
        assert.ok(wanted(o.ride.trip, o.path, locate(city, o.ride, minute).feet) - o.d < 80, "a bike fell behind");
      }
      if (i > 60) near.forEach((a, n) => near.slice(n + 1).forEach((b) => { if (Math.cos(a.pose.heading - b.pose.heading) > 0.7 && apart(a.pose, b.pose) < 1.5) touching++; }));
    }
    assert.ok(near.length > 5);
    assert.ok(touching < 10, `${touching} times two riders overlapped`);
  }
});

test("a bike stops behind a car, goes on in time, and steers around parked cars", () => {
  const start = TUESDAY + 495, [x, y] = places[0], alone = riders(city, lanes);
  const o = alone.update(riding, SEPTEMBER, start, x, y, 700, 0).find((b) => b.path.length - b.d > 600 && b.d > 50);
  const run = (car, seconds) => {
    const crowd = riders(city, lanes);
    let bike, slowest = Infinity, left = 0;
    for (let i = 0; i <= seconds * 15; i++) {
      bike = crowd.update(riding, SEPTEMBER, start + i / 900, x, y, 3000, i ? 1 / 15 : 0, [car]).find((b) => b.id === o.id);
      slowest = Math.min(slowest, bike.speed);
      left = Math.min(left, bike.dodge);
    }
    return { bike, slowest, left };
  };
  const ahead = { ...pose(o.path, o.d + 90), size: 15.5, parked: false };
  const stopped = run(ahead, 8);
  assert.ok(stopped.slowest < 1 && stopped.bike.d < o.d + 85, "the bike rode into the car");
  assert.ok(run(ahead, 40).bike.d > o.d + 120, "the bike never went on");
  const p = pose(o.path, o.d + 90), parked = { ...p, x: p.x + Math.cos(p.heading) * 3.5, y: p.y - Math.sin(p.heading) * 3.5, size: 15.5, parked: true };
  assert.ok(run(parked, 10).left < -0.7, "the bike did not steer around the parked car");
});

test("a simulated car brakes for a bike in its lane and passes one at the side", () => {
  const street = { street: "Test St", major: "0", from: 0, to: 1, points: [[0, 0], [0, 900]], along: [0, 900], length: 900, lane: 6, inner: null, parked: 14, spaces: [] };
  const car = { id: 1, trip: { startsParked: false, endsParked: false }, start: 0, end: 1, shade: 0, legs: [{ k: 0, a: 0, b: 1, start: 0, arrive: 1, leave: 1 }] };
  const far = (bikeX) => {
    const crowd = drivers({ streets: [street] });
    crowd.bikes.push({ x: bikeX, y: 400, size: 6 });
    let shown;
    for (let i = 0; i < 40 * 30; i++) shown = crowd.update(far.carsAt, i / 1800, 0, 300, 2000, 1 / 30);
    return shown[0].d;
  };
  far.carsAt = () => [car];
  assert.ok(far(6) < 390, "the car drove through the bike");
  assert.ok(far(13) > 500, "the car waited behind a bike in the bike lane");
});

test("A stale lane file can be retried without reloading Walk", async (t) => {
  const { bikeCity } = await import("./walk-riders.js?retry");
  const requests = [];
  t.mock.method(globalThis, "fetch", async (name, options) => {
    requests.push([name, options?.cache]);
    if (name === "bikes/lanes.json.gz" && requests.length === 2) return Response.json({ links: [] });
    return new Response(file(name));
  });
  const pending = bikeCity();
  assert.equal(bikeCity(), pending, "simulated riders and My commute share a request");
  await assert.rejects(pending, /bike lanes do not match/);
  const fresh = await bikeCity();
  assert.equal(fresh.lanes.links.length, fresh.city.links.length);
  assert.equal(await bikeCity(), fresh);
  const pair = [["bikes/data.json.gz", "no-cache"], ["bikes/lanes.json.gz", "no-cache"]];
  assert.deepEqual(requests, [...pair, ...pair]);
});

test("Walk draws, picks and describes simulated bikes", async (t) => {
  t.mock.method(globalThis, "fetch", async (path) => ({ ok: true, arrayBuffer: async () => { const b = file(path); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } }));
  const scene = new Group(), bikes = await walkRiders(scene, { elevationAt: () => 0 }, false), [x, y] = places[1], cam = new PerspectiveCamera(61, 1, 0.35, 1450);
  assert.equal(bikes.group.visible, false);
  cam.position.set(x, 300, -y + 1);
  cam.lookAt(x, 0, -y);
  bikes.setTime(SEPTEMBER, 1, 495);
  assert.equal(bikes.clock(), "8:15 AM");
  assert.ok(bikes.update(x, y, 0, true, cam) > 10);
  assert.ok(bikes.group.children[0].geometry.drawRange.count > 0);
  const { x: bx, y: by } = bikes.bodies.sort((a, b) => apart(a, { x, y }) - apart(b, { x, y }))[0], at = new Vector3(bx, 2.8, -by).project(cam);
  const size = { width: 800, height: 800 }, point = { x: (at.x + 1) * 400, y: (1 - at.y) * 400 };
  const found = bikes.pick(point, cam, new Group(), size);
  assert.ok(found);
  assert.equal(found.pose.x, bx);
  assert.ok(bikes.pick({ ...point, x: point.x + 9 }, cam, new Group(), size), "a near miss still selects a bike");
  assert.equal(bikes.pick(point, cam, new Group(), { ...size, car: 20 }), null, "a car in front hides the bike");
  assert.equal(bikes.pick(point, cam, new Group(), { ...size, car: 2000 }), found, "a bike in front of a car is selected");
  // A wall between the camera and the street hides every bike.
  const roof = new Mesh(new PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new MeshBasicMaterial()), wall = new Group().add(roof);
  roof.position.set(x, 100, -y);
  wall.updateMatrixWorld(true);
  assert.equal(bikes.pick(point, cam, wall, size), null);
  const seen = bikes.inView(cam, new Group());
  assert.ok(seen.length > 0);
  assert.equal(bikes.inView(cam, wall).length, 0);
  assert.equal(bikes.inView(cam, new Group(), () => true).length, 0);
  // The list has those in view first, then the nearest, and any of them can be selected.
  const list = bikes.nearby(x, y, cam, seen.slice(-1), 5);
  assert.equal(list.length, 5);
  assert.equal(list[0].o, seen.at(-1));
  assert.deepEqual(list.map(({ where }) => where === "in view"), [true, false, false, false, false]);
  assert.ok(list[1].feet <= list[2].feet && list[2].feet <= list[3].feet);
  assert.ok(list.every(({ name, to }) => /^(Own bike|Bluebike)$/.test(name) && to));
  bikes.choose(found);
  const card = bikes.card();
  assert.match(card.status, /^Riding, about \d+ mph$/);
  assert.deepEqual(card.rows.map(([name]) => name), ["Bike", "On", "From", "To", "Trip"]);
  assert.ok(card.rows.every(([, words]) => words && !/undefined|NaN/.test(words)));
  // Ride along with it: it moves in real time, is not drawn twice, and keeps to its own route.
  bikes.board(found);
  const start = bikes.ridden(), drawn = bikes.group.children[0].geometry.drawRange.count;
  for (let i = 0; i < 60; i++) { bikes.advance(1 / 15); bikes.update(...bikes.ridden().at, 1 / 15, false, cam); }
  const went = Math.hypot(bikes.ridden().at[0] - start.at[0], bikes.ridden().at[1] - start.at[1]);
  assert.ok(went > 20 && went < 100, `went ${went} ft in 4 seconds`);
  assert.ok(bikes.route.length > 2 && start.street && start.to && drawn >= 0);
  assert.match(bikes.card().status, /^(You're riding along|Waiting)/);
  assert.equal(bikes.pick({ x: 400, y: 400 }, cam, new Group(), { ...size, reach: 5000 }) === bikes.chosen, false, "you cannot select the bike you are on");
  // Steering it yourself takes it out of the simulation, and the rest ride on.
  const { id } = bikes.chosen;
  assert.ok(bikes.streetBikes.some(o => o.id === id));
  bikes.release();
  for (let i = 0; i < 40; i++) { bikes.advance(1 / 15); bikes.update(...start.at, 1 / 15, true, cam); }
  assert.equal(bikes.ridden(), null);
  assert.ok(bikes.streetBikes.every(o => o.id !== id));
  assert.ok(bikes.near > 5 && bikes.nearby(...start.at, cam, [], 999).every(({ o }) => o.id !== id));
  // Everyone else's trip ends in time, and so does a ride along.
  const other = bikes.nearby(...start.at, cam, [], 999).sort((a, b) => a.minutes - b.minutes)[0];
  bikes.board(other.o);
  let seconds = 0;
  for (; bikes.ridden() && seconds < 1200; seconds++) { const { at } = bikes.ridden(); bikes.advance(1); bikes.update(...at, 1, false, cam); }
  assert.ok(seconds < other.minutes * 60 + 60, "the ride never ended");
  bikes.board(null);
  bikes.setTime(SEPTEMBER, 1, 495);
  bikes.update(x, y, 0, true, cam);
  const busy = bikes.near;
  bikes.setTime(0, 6, 240);
  bikes.update(x, y, 0, true, cam);
  bikes.settle();
  assert.equal(bikes.chosen, null, "a bike that has gone is not selected");
  assert.ok(bikes.near < busy / 3, "a January Sunday at 4 AM is quiet");
  // The week wraps from Sunday night to Monday morning.
  bikes.setTime(0, 6, 1439.99);
  bikes.advance(60);
  assert.deepEqual([bikes.time.day, bikes.time.month], [0, 0]);
});
