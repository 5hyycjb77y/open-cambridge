import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { read } from "../bikes/model.mjs";
import { SPEED, bikeGraph, createRouter } from "./commute-route.mjs";

const near = (a, b, within = 0.5) => assert.ok(Math.abs(a - b) <= within, `${a} is not ${b}`);
const at = (x, y, street) => ({ x, y, street });
const streets = (route) => route.steps.map((s) => s.street);

// Lines are [street, corners, { way, class, foot }]. Corners are points in feet.
function town(...lines) {
  const names = [...new Set(lines.map((l) => l[0]))], corners = [];
  const corner = (p) => {
    const i = corners.findIndex((c) => c[0] === p[0] && c[1] === p[1]);
    return i < 0 ? corners.push(p) - 1 : i;
  };
  return createRouter({ names, edges: lines.map(([name, points, { way = 0, kind = 0, foot = 0 } = {}]) =>
    [names.indexOf(name), corner(points[0]), corner(points.at(-1)), way, kind, foot, points.flat().map((v) => v * 10)]) });
}
// One square block. Cars on South St may only go east.
const block = [["South St", [[0, 0], [400, 0]], { way: 1 }], ["East St", [[400, 0], [400, 400]]],
  ["North St", [[400, 400], [0, 400]]], ["West St", [[0, 400], [0, 0]]]];

test("one-way streets bind cars and bikes, not walkers", () => {
  const { route } = town(...block);
  near(route(at(300, -20), at(100, -20), "walk").feet, 200);
  for (const mode of ["bike", "drive"]) {
    near(route(at(100, -20), at(300, -20), mode).feet, 200);
    // Back along the block means all the way around it, ending on the street it began on.
    const back = route(at(300, -20), at(100, -20), mode);
    near(back.feet, 100 + 3 * 400 + 100);
    assert.deepEqual(back.legs.map((l) => l.street), ["South St", "East St", "North St", "West St", "South St"]);
    assert.ok(back.legs.every((l) => !l.oneWay || !l.reversed));
  }
});

test("a one-way street stored the other way around is read the same", () => {
  const { route } = town(["South St", [[400, 0], [0, 0]], { way: -1 }], ...block.slice(1));
  near(route(at(100, 0), at(300, 0), "drive").feet, 200);
  near(route(at(300, 0), at(100, 0), "drive").feet, 1400);
  assert.equal(route(at(100, 0), at(300, 0), "drive").legs[0].reversed, true);
});

test("a trip can start and end partway along a street, in both directions", () => {
  const { route, locate } = town(...block);
  const spot = locate(at(430, 150), "walk");
  near(spot.d, 150), near(spot.away, 30), near(spot.x, 400), near(spot.y, 150);
  for (const [a, b] of [[100, 300], [300, 100]]) {
    const r = route(at(410, a), at(390, b), "drive");
    near(r.feet, 200), assert.equal(r.legs.length, 1);
    assert.deepEqual([r.start, r.end], [[400, a], [400, b]]);
    assert.deepEqual(r.steps, [{ street: "East St", feet: r.feet, turn: null }]);
  }
  // From a corner, the first street is the one the trip leaves on.
  const corner = route(at(400, 0), at(200, 400), "drive");
  near(corner.feet, 600), assert.deepEqual(streets(corner), ["East St", "North St"]);
});

test("cars turn back only at a dead end", () => {
  // Both ends of a lone street are dead ends, so all of it can be used.
  near(town(["Quiet Ct", [[0, 0], [400, 0]]]).route(at(300, 0), at(100, 0), "drive").feet, 200);
  // Leaving one-way Lane St, a car goes around rather than turning back at the corner.
  const lane = town(["Lane St", [[0, 0], [400, 0]], { way: 1 }], ["Quiet Ct", [[400, 0], [800, 0]]],
    ["Loop Rd", [[400, 0], [400, 300], [0, 300], [0, 0]]]);
  const loop = lane.route(at(200, 0), at(100, 0), "drive");
  near(loop.feet, 200 + 1000 + 100);
  assert.ok(!streets(loop).includes("Quiet Ct"));
});

test("a turn costs something, but reported distances and times are real", () => {
  // The stairway of short blocks is 10 feet shorter than the plain way around.
  const { route } = town(["Long St", [[0, 0], [1000, 0]]], ["Side St", [[1000, 0], [1000, 1010]]],
    ["A St", [[0, 0], [0, 500]]], ["B St", [[0, 500], [500, 500]]], ["C St", [[500, 500], [500, 1000]]],
    ["D St", [[500, 1000], [1000, 1010]]]);
  for (const mode of ["walk", "bike", "drive"]) {
    const r = route(at(0, 0), at(1000, 1010), mode);
    assert.deepEqual(streets(r), ["Long St", "Side St"]);
    near(r.feet, 2010);
    near(r.seconds, mode === "drive" ? 2010 / SPEED.drive[0] + 6 : 2010 / SPEED[mode], 0.01);
  }
});

test("driving prefers the quicker road, walking the shorter one", () => {
  const { route } = town(["Back St", [[0, 0], [3000, 0]]], ["Ramp St", [[0, 0], [0, 100]], { kind: 1 }],
    ["Main St", [[0, 100], [3000, 100]], { kind: 1 }], ["Exit St", [[3000, 100], [3000, 0]], { kind: 1 }]);
  assert.deepEqual(streets(route(at(0, 0), at(3000, 0), "walk")), ["Back St"]);
  assert.deepEqual(streets(route(at(0, 0), at(3000, 0), "drive")), ["Ramp St", "Main St", "Exit St"]);
});

test("only walkers use footbridges, and only cars use Route 2", () => {
  const over = town(...block, ["Weeks Footbridge", [[0, 0], [400, 400]], { foot: 1 }]);
  assert.deepEqual(streets(over.route(at(0, 0), at(400, 400), "walk")), ["Weeks Footbridge"]);
  for (const mode of ["bike", "drive"])
    assert.ok(!streets(over.route(at(0, 0), at(400, 400), mode)).includes("Weeks Footbridge"));
  assert.notEqual(over.locate(at(200, 200), "bike").edge, 4);
  const pike = town(...block, ["Concord Tpk", [[0, 0], [400, 400]], { kind: 1 }]);
  assert.deepEqual(streets(pike.route(at(0, 0), at(400, 400), "drive")), ["Concord Tpk"]);
  near(pike.route(at(0, 0), at(400, 400), "walk").feet, 800);
});

test("bikes keep off a parkway unless the detour is long, and go a little out of the way for a bike lane", () => {
  const { route } = town(["Memorial Dr", [[0, 0], [1000, 0]], { kind: "highway" }], ["River Rd", [[0, 0], [0, 400], [1000, 400], [1000, 0]], { kind: "quiet" }],
    ["Memorial Dr", [[1000, 0], [2000, 0]], { kind: "highway" }], ["Far Rd", [[1000, 0], [1000, -2000], [2000, -2000], [2000, 0]], { kind: "quiet" }]);
  assert.deepEqual(streets(route(at(0, 0), at(2000, 0), "bike")), ["River Rd", "Memorial Dr"]);
  near(route(at(0, 0), at(2000, 0), "bike").feet, 2800);
  assert.deepEqual(streets(route(at(0, 0), at(2000, 0), "walk")), ["Memorial Dr"]);
  const lane = town(["Main St", [[0, 0], [2000, 0]], { kind: "main" }], ["Lane St", [[0, 0], [0, 100], [2000, 100], [2000, 0]], { kind: "separated" }]);
  assert.deepEqual(streets(lane.route(at(0, 0), at(2000, 0), "bike")), ["Lane St"]);
});

test("bikes can use paths and every street of the bike map, and only in the directions it has", () => {
  const bikes = read(JSON.parse(gunzipSync(readFileSync(new URL("../bikes/data.json.gz", import.meta.url))))), map = bikeGraph(bikes);
  assert.equal(map.edges.length, bikes.lines.length);
  assert.equal(map.edges.reduce((n, e) => n + (e[3] ? 1 : 2), 0), new Set(bikes.links.map((l) => l.line + "," + l.way)).size);
  for (const { line, way, from, to } of bikes.links) {
    const [, a, b, open] = map.edges[line];
    assert.ok(!open || open === way);
    assert.deepEqual(way > 0 ? [a, b] : [b, a], [from, to]);
  }
  assert.ok(!map.names.includes("Concord Tpk"));
  const { route } = createRouter(map), river = route(at(-6040, -2280), at(-1500, -3700), "bike");
  assert.ok(streets(river).includes("Dr. Paul Dudley White Path"), "along the river: " + streets(river));
  // Between the Harvard and BU Bridges, riders get on and off at the corners of Memorial Dr.
  const middle = route(at(2397, -8586, "Memorial Dr"), at(5147, -7185, "Massachusetts Ave"), "bike");
  assert.ok(middle.steps.find((s) => s.street === "Dr. Paul Dudley White Path")?.feet > 3000, "from Audrey St: " + streets(middle));
  // The path runs under the Longfellow Bridge, so nobody can turn from one onto the other.
  for (const [a, b] of [[at(9098, -4965), at(8922, -6757)], [at(8962, -6760), at(9137, -4969)]]) {
    const names = streets(route(a, b, "bike"));
    assert.ok(!names.some((n, i) => [n, names[i + 1]].sort().join() === "Dr. Paul Dudley White Path,Longfellow Bridge"), names.join());
  }
});

test("a cut-off street hands its trips to the main network", () => {
  const { route, locate } = town(...block, ["Island Ct", [[200, 150], [200, 250]]]);
  // The island is nearer, but it leads nowhere.
  assert.notEqual(locate(at(210, 180), "walk").edge, 4);
  assert.equal(route(at(210, 180), at(400, 380), "drive").ok, true);
});

test("a one-way street over the city line can be an end but not a start", () => {
  const { route } = town(...block, ["Willow St", [[400, 400], [400, 800]], { way: 1 }]);
  const there = route(at(0, 100), at(420, 700), "drive");
  assert.equal(there.legs.at(-1).street, "Willow St"), near(there.end[1], 700);
  const back = route(at(420, 700), at(0, 100), "drive");
  assert.ok(back.ok && !streets(back).includes("Willow St"));
  assert.deepEqual(back.start, [400, 400]);
});

test("a route passes its stops in order, and only walkers and bikes turn back at one", () => {
  // Two blocks side by side, with a dead end off the far one.
  const { route } = town(["Low St", [[0, 0], [400, 0]]], ["Low St", [[400, 0], [800, 0]]], ["West St", [[0, 0], [0, 400]]], ["Mid St", [[400, 0], [400, 400]]],
    ["East St", [[800, 0], [800, 400]]], ["High St", [[0, 400], [400, 400]]], ["High St", [[400, 400], [800, 400]]], ["Dead End", [[800, 400], [800, 700]]]);
  const go = (stops, from = at(100, 0), to = at(700, 0), mode = "drive") => route(from, to, mode, stops);
  assert.deepEqual(streets(go([])), ["Low St"]);
  for (const mode of ["walk", "bike", "drive"]) {
    const r = go([at(600, 410)], undefined, undefined, mode);
    near(r.feet, 300 + 400 + 400 + 400 + 100);
    assert.ok(streets(r).includes("High St"), mode);
    near(r.stops[0].x, 600), near(r.stops[0].y, 400);
    // The distance given for a stop is where it falls along the legs.
    let left = r.stops[0].feet;
    const leg = r.legs.find((l) => left <= l.feet || ((left -= l.feet), false)), [a, b] = leg.points;
    near(a[0] + ((b[0] - a[0]) * left) / leg.feet, 600), near(a[1] + ((b[1] - a[1]) * left) / leg.feet, 400);
  }
  // Near a corner, a stop is the corner, so it does not send anyone down the side street.
  assert.deepEqual(streets(go([at(410, 25)])), ["Low St"]);
  assert.deepEqual([go([at(410, 25)]).stops[0].x, go([at(410, 25)]).stops[0].y], [400, 0]);
  // On the street already used, a stop changes nothing. Behind the start, it means going around.
  near(go([at(300, 5)]).feet, 600);
  assert.ok(go([at(50, 5)]).feet > 1000);
  // Order counts.
  const there = go([at(200, 400), at(600, 400)]), back = go([at(600, 400), at(200, 400)]);
  assert.ok(back.feet > there.feet && there.stops[0].feet < there.stops[1].feet && back.stops[0].feet < back.stops[1].feet);
  for (const r of [there, back]) for (let i = 1; i < r.legs.length; i++) assert.notEqual(r.legs[i].edge, r.legs[i - 1].edge);
  // A stop up a dead end is where it leaves the rest of the streets. A trip can still end there.
  const dead = go([at(800, 550)]);
  assert.deepEqual([dead.stops[0].x, dead.stops[0].y, streets(dead).includes("Dead End")], [800, 400, false]);
  assert.equal(streets(go([at(600, 410)], undefined, at(800, 650))).at(-1), "Dead End");
  // Out to the corner of High St and back down Mid St, or around the block by car.
  for (const [mode, feet] of [["walk", 1000], ["bike", 1000], ["drive", 1600]]) near(go([at(400, 395)], at(300, 0), at(500, 0), mode).feet, feet);
  assert.deepEqual(go([at(9000, 9000)]), { ok: false, reason: "none" });
});

test("trips that cannot be made say why", () => {
  const { route, locate } = town(...block);
  assert.equal(locate(at(5000, 0), "walk"), null);
  assert.deepEqual(route(at(5000, 0), at(0, 0), "walk"), { ok: false, reason: "start" });
  assert.deepEqual(route(at(0, 0), at(5000, 0), "bike"), { ok: false, reason: "end" });
  assert.deepEqual(route(at(200, 30), at(205, -30), "drive"), { ok: false, reason: "same" });
  // With no way on or back there is nothing to join the two ends.
  const apart = town(["One St", [[0, 0], [400, 0]], { way: 1 }], ["Two St", [[0, 300], [400, 300]], { way: 1 }]);
  assert.equal(apart.route(at(300, 0), at(100, 0), "drive").ok, false);
});

test("the street in the address wins when it is reasonably close", () => {
  const { locate } = town(...block);
  assert.equal(locate(at(350, 180), "walk").edge, 1);
  assert.equal(locate(at(350, 180, "North Street"), "walk").edge, 2);
  assert.equal(locate(at(350, 180, "Elsewhere Rd"), "walk").edge, 1);
  const wide = town(["Near St", [[0, 0], [2000, 0]]], ["Join St", [[2000, 0], [2000, 900]]], ["Far St", [[2000, 900], [0, 900]]]);
  assert.equal(wide.locate(at(500, 20, "Far St"), "walk").edge, 0);
});

test("directions name each street once and call the turns", () => {
  const { route } = town(["Mass Ave", [[0, 0], [0, 500]]], ["Mass Ave", [[0, 500], [0, 530]]], ["Mass Ave", [[0, 530], [0, 1000]]],
    ["Left St", [[0, 1000], [-500, 1000]]], ["Right St", [[-500, 1000], [-500, 1500]]], ["Bend St", [[-500, 1500], [-200, 1800]]]);
  const r = route(at(0, 0), at(-200, 1800), "walk");
  assert.deepEqual(r.steps.map((s) => [s.street, Math.round(s.feet), s.turn]),
    [["Mass Ave", 1000, null], ["Left St", 500, "left"], ["Right St", 500, "right"], ["Bend St", 424, "slight right"]]);
});

const graph = JSON.parse(gunzipSync(readFileSync(new URL("../walk/commute-graph.json.gz", import.meta.url))));
const city = createRouter(graph);
const places = { alewife: at(-8076, 6353), porter: at(-1933, 3793), harvard: at(-1881, -1674),
  central: at(2266, -4534), inman: at(2982, -1506), kendall: at(7001, -5605) };

test("the City file has every corner in one place", () => {
  assert.ok(graph.edges.length > 2600);
  const corners = new Map();
  for (const [name, from, to, way, kind, foot, points] of graph.edges) {
    assert.ok(graph.names[name] && [-1, 0, 1].includes(way) && [0, 1, 2].includes(kind) && [0, 1].includes(foot));
    assert.ok(points.length >= 4 && points.length % 2 === 0 && points.every(Number.isInteger));
    for (const [node, p] of [[from, points.slice(0, 2)], [to, points.slice(-2)]]) {
      if (!corners.has(node)) corners.set(node, p);
      assert.deepEqual(corners.get(node), p, graph.names[name]);
    }
  }
  assert.equal(new Set([...corners.values()].map(String)).size, corners.size);
  assert.deepEqual(graph.edges.filter((e) => e[5]).map((e) => graph.names[e[0]]), ["Weeks Footbridge"]);
});

test("random trips across Cambridge are whole, legal and honest", () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const point = () => {
    const line = graph.edges[Math.floor(random() * graph.edges.length)][6], i = 2 * Math.floor(random() * (line.length / 2));
    return at(line[i] / 10 + 200 * (random() - 0.5), line[i + 1] / 10 + 200 * (random() - 0.5));
  };
  const length = (line) => line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
  for (const mode of ["walk", "bike", "drive"]) {
    let made = 0, worst = 0;
    for (let i = 0; i < 400; i++) {
      const began = performance.now(), r = city.route(point(), point(), mode);
      if (i) worst = Math.max(worst, performance.now() - began);
      if (!r.ok) continue;
      made++;
      r.legs.forEach((leg, j) => {
        const label = `${mode} ${leg.street}`;
        if (j) assert.ok(Math.hypot(leg.points[0][0] - r.legs[j - 1].points.at(-1)[0], leg.points[0][1] - r.legs[j - 1].points.at(-1)[1]) < 0.1, label);
        near(length(leg.points), leg.feet, 0.1);
        assert.ok(leg.points.length >= 2 && leg.feet > 0, label);
        if (mode === "walk") return;
        assert.ok(!leg.footOnly, label);
        assert.ok(!leg.oneWay || (leg.oneWay === -1) === leg.reversed, label);
      });
      // Nobody turns back on the street just used unless it is a dead end.
      for (let j = 1; j < r.legs.length; j++) if (r.legs[j].edge === r.legs[j - 1].edge) {
        const e = graph.edges[r.legs[j].edge], end = r.legs[j].reversed ? e[2] : e[1];
        const on = graph.edges.filter((o) => o !== e && !o[5] && ((o[1] === end && o[3] !== -1) || (o[2] === end && o[3] !== 1)));
        assert.ok(mode === "walk" || on.length === 0, `${mode} turned back on ${r.legs[j].street}`);
      }
      near(r.feet, r.legs.reduce((sum, l) => sum + length(l.points), 0), 0.5);
      near(r.feet, r.steps.reduce((sum, s) => sum + s.feet, 0), 0.01);
      assert.ok(r.feet >= Math.hypot(r.end[0] - r.start[0], r.end[1] - r.start[1]) - 0.01);
      assert.ok(r.seconds >= r.feet / Math.max(...[SPEED[mode]].flat()) - 0.01);
      assert.deepEqual([r.start, r.end], [r.legs[0].points[0], r.legs.at(-1).points.at(-1)]);
      assert.equal(r.steps[0].turn, null);
      assert.ok(r.steps.slice(1).every((s) => s.turn));
    }
    assert.ok(made > 380, `${mode} made ${made} of 400 trips`);
    assert.ok(worst < 250, `${mode} took ${worst} ms`); // usually 2 to 10
  }
});

test("known trips have sensible lengths and no zigzags", () => {
  const miles = (a, b, mode) => city.route(places[a], places[b], mode).feet / 5280;
  // Checked against another router in December 2026.
  near(miles("porter", "central", "walk"), 2.04, 0.15);
  near(miles("central", "harvard", "walk"), 1.01, 0.1);
  near(miles("inman", "kendall", "walk"), 1.21, 0.1);
  near(miles("alewife", "kendall", "walk"), 4.04, 0.2);
  assert.deepEqual(streets(city.route(places.porter, places.central, "walk")), ["Somerville Ave", "Massachusetts Ave"]);
  assert.ok(city.route(places.porter, places.central, "drive").steps.length <= 7);
  assert.ok(!streets(city.route(places.alewife, places.kendall, "walk")).includes("Concord Tpk"));
});

test("repairs to the City file hold", () => {
  // Beacon St and Walden St each run through a corner that had two numbers.
  assert.deepEqual(streets(city.route(at(886, 809), at(2776, -1259), "drive")), ["Beacon St"]);
  assert.deepEqual(streets(city.route(at(-3796, 3593), at(-4650, 3204), "drive")), ["Walden St"]);
  // River St runs all the way in to Central Square, and Memorial Dr runs both ways past MIT.
  const river = city.route(at(1248, -4973), at(1951, -4651, "River St"), "drive");
  assert.deepEqual(streets(river), ["River St"]);
  const east = city.route(at(3700, -8260), at(7000, -6800), "drive"), west = city.route(at(7000, -6700), at(3700, -8180), "drive");
  for (const r of [east, west]) assert.deepEqual(streets(r), ["Memorial Dr"]);
});
