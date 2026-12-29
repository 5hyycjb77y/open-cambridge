import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { read } from "../bikes/model.mjs";
import { lanes, offCurb } from "../bikes/ride.mjs";
import { bikePath, buildPath, createSurfaces } from "./commute-path.mjs";
import { bikeGraph, createRouter, SPEED } from "./commute-route.mjs";
import { createWalls } from "./roam.mjs";

const SPIN = { walk: 1.3, bike: 1.1, drive: 0.9 }; // radians a second
const modes = ["walk", "drive"]; // bikes have a line of their own, tested at the end
const leg = (points, more = {}) => ({
  street: "A St", class: 0, footOnly: 0, edge: 0, reversed: false, oneWay: 0, points,
  feet: points.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0), ...more,
});
const turn = (a, b) => { const d = Math.abs(b - a) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
const box = (x0, y0, x1, y1) => [[x0, y0, x1, y0, x1, y1, x0, y1].map((v) => v * 10)];

// Every rule a path must keep, checked in the steps of a frame at 10x.
function sound(path, mode, name = "") {
  assert.ok(Number.isFinite(path.length + path.duration), name + " length");
  const dt = 10 / 60, fastest = mode === "drive" ? Math.max(...SPEED.drive) : SPEED[mode];
  let was = path.at(0);
  assert.equal(was.d, 0);
  for (let t = dt; t < path.duration + dt; t += dt) {
    const now = path.at(t), where = `${name} ${mode} at ${t.toFixed(1)} s`;
    assert.ok([now.x, now.y, now.heading, now.speed, now.d].every(Number.isFinite), where);
    assert.ok(now.d >= was.d, "backward " + where);
    assert.ok(now.speed >= 0 && now.speed <= fastest + 1e-6, "speed " + where);
    assert.ok(Math.hypot(now.x - was.x, now.y - was.y) <= Math.max(now.speed, was.speed) * dt + 0.15, "jump " + where);
    assert.ok(turn(was.heading, now.heading) <= SPIN[mode] * dt + 0.01, "spin " + where);
    was = now;
  }
  return path;
}

test("cars keep right in both directions, and one-way streets use the middle", () => {
  const surfaces = createSurfaces({ roads: [box(-15, -100, 15, 900), box(300, -100, 320, 900)] });
  for (const [from, to, right] of [[0, 800, 1], [800, 0, -1]]) {
    const { x, heading } = buildPath({ mode: "drive", legs: [leg([[0, from], [0, to]])] }, { surfaces }).at(15);
    assert.ok(x * right > 2.5 && x * right < 12, "car at " + x);
    assert.ok(turn(heading, right > 0 ? 0 : Math.PI) < 1e-6);
    // This center line runs four feet off the middle of a one-way street.
    const one = buildPath({ mode: "drive", legs: [leg([[306, from], [306, to]], { oneWay: right })] }, { surfaces }).at(15).x;
    assert.ok(Math.abs(one - 310) < 1, "middle " + one);
  }
});

test("everyone keeps to their side of a median, whichever side of it the center line is on", () => {
  // Two roads with a median from 5 to 12. The mapped line is at 0, inside the left one.
  const surfaces = createSurfaces({ roads: [box(-20, -100, 5, 900), box(12, -100, 40, 900)], walks: [box(40, -100, 48, 900), box(-28, -100, -20, 900)] });
  const at = (mode, from, to) => sound(buildPath({ mode, legs: [leg([[0, from], [0, to]])] }, { surfaces }), mode).at(15).x;
  assert.ok(at("drive", 0, 800) > 15 && at("drive", 0, 800) < 37, "north");
  assert.ok(at("drive", 800, 0) > -17 && at("drive", 800, 0) < 2, "south");
  assert.ok(at("walk", 0, 800) > 40 || at("walk", 0, 800) < -20);
});

test("without outlines each mode uses a sensible offset", () => {
  const x = (mode, more) => buildPath({ mode, legs: [leg([[0, 0], [0, 800]], more)] }).at(20).x;
  assert.deepEqual([x("drive"), x("drive", { oneWay: 1 })].map(Math.round), [6, 0]);
  assert.ok(x("walk") > 12);
  assert.ok(Math.abs(x("walk", { footOnly: 1 })) < 0.01);
});

test("walkers take the side with a sidewalk and stay on it through a turn", () => {
  const roads = [box(-15, -20, 15, 515), box(-15, 485, 900, 515)];
  const walks = [box(-23, 0, -15, 523), box(-23, 515, 900, 523)]; // outside of the turn only
  const legs = [leg([[0, 0], [0, 500]]), leg([[0, 500], [800, 500]])];
  const path = sound(buildPath({ mode: "walk", legs }, { surfaces: createSurfaces({ roads, walks }) }), "walk");
  const surfaces = createSurfaces({ walks });
  assert.ok(path.points.filter(([x, y]) => surfaces.walk(x, y)).length > 0.97 * path.points.length);
  // With sidewalks everywhere, the inside of the turn crosses nothing.
  const both = createSurfaces({ roads, walks: [...walks, box(15, 0, 23, 485), box(15, 477, 900, 485)] });
  const inner = sound(buildPath({ mode: "walk", legs }, { surfaces: both }), "walk");
  assert.ok(inner.points.every(([x, y]) => x > 15 && y < 485 && !both.road(x, y)));
});

test("offsets change gradually where the road widens", () => {
  const surfaces = createSurfaces({ roads: [box(-10, -100, 10, 400), box(-32, 400, 32, 900)] });
  const { points } = sound(buildPath({ mode: "drive", legs: [leg([[0, 0], [0, 400]]), leg([[0, 400], [0, 800]])] }, { surfaces }), "drive");
  for (let i = 1; i < points.length; i++) assert.ok(Math.abs(points[i][0] - points[i - 1][0]) < 0.35 * Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
});

test("a building on the line pushes it back toward the street", () => {
  const inside = (x, y) => x > 12 && x < 60 && y > 200 && y < 300;
  for (const mode of modes) {
    const path = sound(buildPath({ mode, legs: [leg([[0, 0], [0, 600]])] }, { inside }), mode);
    assert.ok(path.points.every((p) => !inside(...p)));
  }
  // A street can pass under a building. It is not blocked.
  assert.ok(buildPath({ mode: "drive", legs: [leg([[0, 0], [0, 600]])] }, { inside: () => true }).length > 590);
});

test("trips start and end at rest, slow for corners and clamp time", () => {
  for (const mode of modes) {
    const legs = [leg([[0, 0], [0, 500]]), leg([[0, 500], [500, 500]], { street: "B St" })], path = sound(buildPath({ mode, legs }), mode);
    assert.equal(path.at(0).speed, 0);
    assert.ok(path.at(path.duration).speed < 1e-6);
    assert.deepEqual(path.at(-5), path.at(0));
    assert.deepEqual(path.at(1e9), path.at(path.duration));
    assert.deepEqual([path.at(0).done, path.at(path.duration).done], [false, true]);
    assert.equal(path.distanceAt(path.duration), path.length);
    assert.deepEqual([path.at(1).street, path.at(path.duration - 1).street], ["A St", "B St"]);
    const speeds = [], top = mode === "drive" ? SPEED.drive[0] : SPEED[mode];
    for (let t = 0; t < path.duration; t += 0.25) speeds.push(path.at(t).speed);
    assert.ok(Math.max(...speeds) > 0.99 * top);
    const middle = speeds.slice(speeds.length * 0.3 | 0, speeds.length * 0.7 | 0);
    assert.ok(Math.min(...middle) < 0.9 * top && Math.min(...middle) > 1, `${mode} corner ${Math.min(...middle)}`);
  }
});

test("awkward routes have no jumps, spins or backward motion", () => {
  const bends = {
    "right angle": [[0, 0], [0, 300], [300, 300]],
    hairpin: [[0, 0], [0, 300], [4, 0]],
    "straight back": [[0, 0], [0, 300], [0, 0]],
    "sharp right": [[0, 0], [0, 300], [60, 20]],
    "sharp left": [[0, 0], [0, 300], [-60, 20]],
    jog: [[0, 0], [0, 300], [9, 300], [9, 600]],
    stub: [[0, 0], [0, 6], [300, 6], [300, 9]],
    doubled: [[0, 0], [0, 0], [0, 200], [0, 200], [0, 200.02], [200, 200], [200, 200]],
    staircase: Array.from({ length: 30 }, (_, i) => [12 * Math.ceil(i / 2), 12 * Math.floor(i / 2)]),
    circle: Array.from({ length: 40 }, (_, i) => [25 * Math.sin(i / 6), 25 * Math.cos(i / 6)]),
    tiny: [[0, 0], [0, 0.5]],
  };
  let seed = 5;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 150; k++) {
    const points = [[0, 0]];
    for (let i = 0; i < 12; i++) { const a = 7 * random(), d = random() < 0.4 ? 15 * random() : 250 * random(), p = points.at(-1); points.push([p[0] + d * Math.cos(a), p[1] + d * Math.sin(a)]); }
    bends["random " + k] = points;
  }
  for (const [name, points] of Object.entries(bends)) for (const mode of modes) {
    // Once as a single leg, and once with a leg for each piece, zero-length ones included.
    sound(buildPath({ mode, legs: [leg(points)] }), mode, name);
    sound(buildPath({ mode, legs: points.slice(1).map((p, i) => leg([points[i], p], { oneWay: i % 3 ? 0 : 1 })) }), mode, name + " in pieces");
  }
});

test("a route with no length stands still", () => {
  for (const legs of [[], [leg([[5, 6], [5, 6]])]]) {
    const path = buildPath({ mode: "walk", legs, start: [5, 6] }), at = path.at(3);
    assert.deepEqual([path.length, path.duration, at.x, at.y, at.done], [0, 0, 5, 6, true]);
  }
});

const file = (name) => new URL("../walk/" + name, import.meta.url), data = (name) => JSON.parse(gunzipSync(readFileSync(file(name))));

function cityWalls() {
  const { B } = data("sites.dat");
  for (const b of B) {
    b.box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [ring] of b[3]) for (let i = 0; i < ring.length; i++) { b.box[i % 2] = Math.min(b.box[i % 2], ring[i] / 10); b.box[2 + (i % 2)] = Math.max(b.box[2 + (i % 2)], ring[i] / 10); }
  }
  return createWalls(B);
}

test("real routes stay on the pavement and sidewalks, and out of buildings", { skip: !existsSync(file("commute-graph.json.gz")) }, () => {
  const streets = data("streets.json.gz"), router = createRouter(data("commute-graph.json.gz"));
  const walls = cityWalls(), surfaces = createSurfaces(streets), walks = createSurfaces({ walks: streets.walks });
  surfaces.road(0, 0); surfaces.island(0, 0); surfaces.walk(0, 0);
  const places = [];
  for (let i = 0; i < streets.paths.length; i += 97) places.push({ x: streets.paths[i][1][0] / 10, y: streets.paths[i][1][1] / 10 });
  for (const mode of modes) {
    let on = 0, all = 0, routes = 0, seconds = 0, expected = 0, longest = 0;
    for (let i = 0; i + 9 < places.length; i++) {
      const route = router.route(places[i], places[i + 9], mode);
      if (!route.ok) continue;
      const began = performance.now(), path = buildPath(route, { surfaces, inside: walls.inside });
      if (route.feet > 15000) longest = Math.max(longest, (performance.now() - began) / (route.feet / 26400));
      sound(path, mode, "route " + i);
      routes++; seconds += path.duration; expected += route.seconds;
      // Some streets pass under buildings, so those places are allowed.
      const under = route.legs.flatMap((l) => l.points.flatMap(([x, y], k) => { const [a, b] = l.points[k + 1] ?? [x, y]; return [0, 0.25, 0.5, 0.75].map((t) => [x + (a - x) * t, y + (b - y) * t]); })).filter((p) => walls.inside(...p));
      for (const [x, y] of path.points) {
        all++;
        if (mode === "walk" ? walks.walk(x, y) : surfaces.road(x, y)) on++;
        if (walls.inside(x, y)) assert.ok(under.some((p) => Math.hypot(p[0] - x, p[1] - y) < 60), `${mode} in a building at ${x | 0}, ${y | 0}`);
      }
    }
    assert.ok(routes > 12, mode + " routes " + routes);
    assert.ok(on / all > (mode === "walk" ? 0.78 : 0.98), `${mode} on its own surface ${(on / all).toFixed(3)}`);
    // Drivers do not stop at corners here, so their trips are shorter than the router's estimate.
    const ratio = seconds / expected;
    assert.ok(ratio > (mode === "drive" ? 0.5 : 0.95) && ratio < 1.08, `${mode} time ${ratio.toFixed(3)}`);
    assert.ok(longest < 400, `${mode} five miles in ${longest.toFixed(0)} ms`);
  }
});

test("someone who goes out to a stop and turns back gets all the way there", () => {
  const router = createRouter(data("commute-graph.json.gz")), surfaces = createSurfaces(data("streets.json.gz"));
  // Harvard St, Concord Ave, Green St and Binney St. The way back uses the same sidewalk.
  for (const [x, y, dx, dy] of [[1396, -2879, 900, -480], [-4805, 1326, 600, -500], [711, -3708, 500, -330], [9156, -4631, -900, 200]]) {
    const route = router.route({ x: x + dx, y: y + dy }, { x: x + 0.8 * dx, y: y + 0.8 * dy }, "walk", [{ x, y }]);
    assert.ok(route.legs.some((l, i) => l.edge === route.legs[i - 1]?.edge), "turns back");
    const path = sound(buildPath(route, { surfaces }), "walk"), [stop] = route.stops;
    assert.ok(Math.min(...path.points.map((p) => Math.hypot(p[0] - stop.x, p[1] - stop.y))) < 80, `reaches ${x}, ${y}`);
    assert.ok(Math.abs(path.length / route.feet - 1) < 0.12, `${path.length.toFixed(0)} of ${route.feet.toFixed(0)} ft`);
  }
});

test("bike lane offsets clear the courts and avoid weaving between adjacent buildings", () => {
  const model = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../bikes/" + name, import.meta.url))));
  const bikes = read(model("data.json.gz")), paths = lanes(bikes, model("lanes.json.gz")), router = createRouter(bikeGraph(bikes));
  const walls = cityWalls();
  for (const [street, x, y, u, v] of [
    ["Marcella Ct", 6145.3, -2276, 6105.7, -2373.1],
    ["Tyler Ct", -5304.3, 7449.8, -5636.7, 7292],
  ]) {
    const route = router.route({ x, y }, { x: u, y: v }, "bike");
    assert.ok(route.ok && route.legs.some(l => l.street === street));
    const path = sound(bikePath(route, bikes, paths, walls), "bike", street);
    assert.ok(path.points.every(([x, y]) => !walls.inside(x, y)), street);
  }
  // Repeated corrections in the short gaps along Cogswell used to send
  // the rider through two complete turns on a nearly straight block.
  const street = "Cogswell Ave";
  const ride = router.route({ x: -3828.25, y: 4317.3, street }, { x: -4105.6, y: 4363.6, street }, "bike");
  assert.ok(ride.ok && ride.legs.length === 1 && ride.legs[0].street === street);
  const path = sound(bikePath(ride, bikes, paths, walls), "bike", street);
  let angle = 0;
  for (let t = 0.1; t < path.duration; t += 0.1) angle += turn(path.at(t - 0.1).heading, path.at(t).heading);
  assert.ok(angle < Math.PI && path.duration < 30, "Cogswell turns " + angle + " in " + path.duration + " s");
});

test("bikes go straight past the mouth of a side street", () => {
  const model = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../bikes/" + name, import.meta.url))));
  const { roads, islands } = data("streets.json.gz"), { road } = createSurfaces({ roads, islands });
  const bikes = read(model("data.json.gz")), paths = lanes(bikes, model("lanes.json.gz"), road), router = createRouter(bikeGraph(bikes));
  const street = "Massachusetts Ave";
  // Northbound at State Street, where riders used to follow the curb around the corner and over the sidewalk.
  const route = router.route({ x: 3823, y: -5807, street }, { x: 3384, y: -5458, street }, "bike");
  const { points } = sound(bikePath(route, bikes, paths), "bike", "State St"), near = points.filter(([x, y]) => Math.hypot(x - 3555, y + 5560) < 75);
  assert.ok(near.length > 20 && near.every(([x, y]) => road(x, y)));
  const [a, b] = [near[0], near.at(-1)], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (const [x, y] of near) assert.ok(Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / length < 4, "swerves");
  // All the way to Main Street, the sidewalk corners included.
  const on = sound(bikePath(router.route({ x: 4700, y: -6450, street }, { x: 2400, y: -4690, street }, "bike"), bikes, paths), "bike", "Mass Ave").points;
  assert.ok(on.filter(([x, y]) => !road(x, y)).length < 0.02 * on.length);
});

test("a line that cuts a corner is moved back onto the road", () => {
  const road = (x, y) => x < 0 || y > 0, line = (up) => Array.from({ length: 81 }, (_, i) => [i - 37, i - 43, up]);
  const moved = offCurb(line(0), road);
  assert.ok(moved.every(([x, y]) => road(x, y)));
  assert.deepEqual(moved[0], line(0)[0]);
  assert.deepEqual(offCurb(line(0.38), road), line(0.38), "a lane at sidewalk level stays");
  assert.deepEqual(offCurb(line(0), () => false), line(0), "so does a lane where no road is mapped");
});

test("bikes ride the simulated bikes' line, in the bike lanes", () => {
  const model = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../bikes/" + name, import.meta.url))));
  const { roads, islands, walks, footpaths } = data("streets.json.gz"), { road } = createSurfaces({ roads, islands }), paved = createSurfaces({ roads: [...roads, ...walks, ...footpaths], islands });
  const bikes = read(model("data.json.gz")), paths = lanes(bikes, model("lanes.json.gz"), road), router = createRouter(bikeGraph(bikes));
  const walls = cityWalls();
  // The lanes near a spot that go the same way, from the line that simulated bikes follow.
  const lanesBy = new Map(), cell = (x, y) => Math.floor(x / 40) + "," + Math.floor(y / 40);
  bikes.links.forEach(({ line }, k) => {
    if (!["lane", "separated"].includes(bikes.lines[line].kind)) return;
    const points = paths.line(k);
    for (let i = 1; i < points.length; i++) {
      const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
      for (const c of new Set([cell(ax, ay), cell(bx, by)])) lanesBy.set(c, [...(lanesBy.get(c) ?? []), [ax, ay, bx, by, k]]);
    }
  });
  let on = 0, all = 0, kept = 0, laned = 0, seconds = 0, expected = 0, routes = 0;
  for (let i = 0; i < bikes.lines.length - 700; i += 41) {
    const spot = (l) => ({ x: l.points[0][0], y: l.points[0][1] }), route = router.route(spot(bikes.lines[i]), spot(bikes.lines[i + 700]), "bike");
    if (!route.ok) continue;
    const path = sound(bikePath(route, bikes, paths, walls), "bike", "bike route " + i), last = path.at(path.duration);
    assert.ok(Math.hypot(last.x - route.end[0], last.y - route.end[1]) < 80, "arrives");
    routes++; seconds += path.duration; expected += route.seconds;
    const taken = new Set(route.legs.map((l) => bikes.links.findIndex((k) => k.line === l.edge && k.way === (l.reversed ? -1 : 1))));
    for (const [x, y] of path.points) {
      all++;
      if (paved.road(x, y)) on++;
      const misses = (lanesBy.get(cell(x, y)) ?? []).filter((s) => taken.has(s[4])).map(([ax, ay, bx, by]) => {
        const dx = bx - ax, dy = by - ay, t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
        return t < 0 || t > 1 ? Infinity : Math.abs((x - ax) * dy - (y - ay) * dx) / Math.hypot(dx, dy);
      });
      const miss = Math.min(...misses);
      if (miss < 20) { laned++; if (miss < 1.5) kept++; }
    }
  }
  assert.ok(routes > 40, "routes " + routes);
  assert.ok(on / all > 0.95, "on the pavement " + (on / all).toFixed(3));
  assert.ok(laned > 0.2 * all && kept / laned > 0.9, "in the lane " + (kept / laned).toFixed(3));
  assert.ok(seconds / expected > 0.95 && seconds / expected < 1.1, "time " + (seconds / expected).toFixed(3));
});

test("a tiny nonzero segment with no usable stretch stands still at its start", () => {
  for (const mode of modes) {
    const path = buildPath({ mode, legs: [leg([[3, -2], [3.2, -2]])] });
    assert.deepEqual(path.points, [[3, -2]]);
    assert.equal(path.length, 0);
    assert.equal(path.duration, 0);
    assert.ok(path.at(1).done);
  }
});

test("a walk keeps the out-and-back spur between ordinary corners", () => {
  const line = [[0, 0], [0, 100], [50, 100], [50, 185], [50, 100], [0, 100], [0, 170]];
  const path = buildPath({ mode: "walk", legs: [leg(line, { footOnly: 1 })] });
  const turn = path.points.findIndex(([x, y]) => x > 45 && y > 180);
  assert.ok(turn > 0);
  assert.ok(path.points.slice(turn).some(([x, y]) => x > 45 && y < 110));
  assert.deepEqual(path.points.at(-1), [0, 170]);
  assert.ok(path.at(path.duration).done);
});
