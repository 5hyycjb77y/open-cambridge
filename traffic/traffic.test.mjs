// Run with: node --test traffic/*.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as m from "./model.mjs";

const city = m.read(JSON.parse(readFileSync(new URL("data.json", import.meta.url))));
const none = [];

test("the map reports the same held-out errors as the published accuracy file", () => {
  const accuracy = JSON.parse(readFileSync(new URL("accuracy.json", import.meta.url)));
  assert.deepEqual(city.accuracy, accuracy);
  assert.ok(Object.keys(accuracy.by_counter).length);
  for (const n of [...Object.values(accuracy.by_counter), ...Object.values(accuracy.median_miss_percent)]) {
    assert.ok(Number.isFinite(n) && n >= 0);
  }
});

test("every trip follows joined streets and one-way rules", () => {
  for (const { path } of city.routes) {
    assert.ok(path.length);
    for (let i = 1; i < path.length; i++) assert.equal(city.streets[path[i - 1]].to, city.streets[path[i]].from);
    const nodes = [city.streets[path[0]].from, ...path.map((k) => city.streets[k].to)];
    assert.equal(new Set(nodes).size, nodes.length, "a trip never doubles back");
  }
});

test("cars that do not park start and end where a street leaves the map", () => {
  assert.ok(!city.streets.some((s) => /footbridge/i.test(s.street)), "no cars on footbridges");
  // Such a corner has either no other street drawn, or a street cut off by the edge of the map.
  const [x0, y0, x1, y1] = city.view, ends = new Map();
  for (const r of city.routes) {
    if (!r.startsParked) ends.set(city.streets[r.path[0]].from, city.streets[r.path[0]].points[0]);
    if (!r.endsParked) ends.set(city.streets[r.path.at(-1)].to, city.streets[r.path.at(-1)].points.at(-1));
  }
  const degree = new Map();
  for (const s of city.streets) for (const [a, b] of [[s.from, s.to], [s.to, s.from]]) degree.set(a, (degree.get(a) ?? new Set()).add(b));
  for (const [n, [x, y]] of ends) {
    const margin = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    assert.ok(degree.get(n).size === 1 || margin < 900, `${n} is ${Math.round(margin)} feet inside`);
  }
});

test("no car ever disappears: each one drives until it parks or leaves the map", () => {
  for (const [day, minute] of [["weekday", 510], ["weekday", 1050], ["saturday", 780], ["sunday", 120]]) {
    const list = m.crashes(city, day, 3), cars = m.traffic(city, day, 3, list)(minute);
    assert.ok(cars.length > 50);
    for (const c of cars) {
      assert.ok(c.end - c.start < 60, "trips fit in the hour that is remembered");
      let before = m.locate(city, c, c.start);
      for (let t = c.start; t < c.end; t += 1 / 30) {
        const now = m.locate(city, c, t);
        assert.ok(now.state === "driving" || now.state === "waiting");
        assert.ok(Math.hypot(now.x - before.x, now.y - before.y) < 90, "no jumps");
        before = now;
      }
      const after = m.locate(city, c, c.end + 5), k = c.legs.at(-1).k;
      assert.equal(after.state, c.trip.endsParked ? "parked" : "gone");
      assert.equal(after.k, k);
      if (after.state === "gone") assert.deepEqual([after.x, after.y].map(Math.round), city.streets[k].points.at(-1).map(Math.round));
    }
  }
});

test("moving the clock away and back finds the same cars", () => {
  const at = m.traffic(city, "weekday", 9, none), first = at(600).map((c) => [c.id, c.end]);
  for (let t = 0; t < 1440; t += 60) at(t);
  assert.deepEqual(at(600).map((c) => [c.id, c.end]), first);
});

test("cars on the street add up to the estimated traffic", () => {
  const at = m.traffic(city, "weekday", 5, none), seen = city.streets.map(() => 0);
  for (const id of new Set([1070, 1120].flatMap((t) => at(t)))) for (const l of id.legs) if (l.start >= 1020 && l.start < 1080) seen[l.k]++;
  let cars = 0, estimate = 0;
  city.streets.forEach((s, k) => { cars += seen[k]; estimate += s.vehicles[0][17]; });
  assert.ok(Math.abs(cars / estimate - 1) < 0.15, `${cars} against ${estimate}`);
});

test("period changes blend trip rates and preserve the fitted daily total for every route group", () => {
  for (const day of city.days) {
    const hours = city.trips.pace[day];
    const hourly = hours.map(([p, scale]) => city.sums[p].at(-1) * scale);
    const integrated = city.sums.map(() => 0), expected = city.sums.map(() => 0);
    for (const [hour, [period]] of hours.entries()) {
      const current = hourly[hour], previous = hourly[(hour + 23) % 24];
      expected[period] += current;
      const transition = m.departureRates(city, day, 60 * hour);
      assert.equal(transition.total, (previous + current) / 2);
      assert.equal(transition.before, previous / 2);
      assert.equal(transition.after, current / 2);
      assert.equal(m.departureRates(city, day, 60 * hour + 30).total, current);
    }
    for (let minute = 0; minute < 1440; minute += 2) {
      const r = m.departureRates(city, day, minute);
      integrated[r.left] += r.before / 30;
      integrated[r.right] += r.after / 30;
    }
    for (const [period, recorded] of expected.entries()) assert.ok(Math.abs(integrated[period] - recorded) < 1e-6);
  }
});

test("simulated starts use both adjacent periods in the same two-minute interval", () => {
  // Two one-block routes with disjoint periods and equal expected departures at 7 AM.
  const entries = [[0, 3000], [1, 1000]];
  const mock = { ...city, routes: entries.map(([k]) => ({ path: [k] })), sums: [[3000, 3000], [0, 1000]],
    trips: { pace: { weekday: Array.from({ length: 24 }, (_, h) => h < 7 ? [0, 1] : [1, 3]) } } };
  const arrivals = m.traffic(mock, "weekday", 5, [])(422).filter((c) => c.start >= 420 && c.start < 422);
  assert.equal(arrivals.length, 100);
  const left = arrivals.filter((c) => c.trip === mock.routes[0]).length;
  assert.ok(left > 30 && left < 70);
});

test("simulated crashes keep every reported category, including unknown", () => {
  const tally = city.crashes.kinds;
  assert.equal(Object.values(tally).reduce((sum, n) => sum + n, 0), city.crashes.reported);
  for (const key of Object.keys(tally)) {
    const sample = { ...city, crashes: { kinds: { [key]: 1 }, clock: { weekday: [1, ...Array(23).fill(0)] }, places: [["Test", 1, 1, 1]] } };
    const [event] = m.crashes(sample, "weekday", 1);
    assert.ok(event.kind);
    assert.equal(event.kind, m.CRASH_KINDS[key]);
  }
});

test("simulated crashes come at the recorded rate", () => {
  let n = 0;
  for (let seed = 0; seed < 400; seed++) n += m.crashes(city, "weekday", seed).length;
  const share = city.crashes.clock.weekday.reduce((a, b) => a + b, 0) * city.crashes.per_year;
  assert.ok(Math.abs(n / 400 / share - 1) < 0.12, `${n / 400} a day against ${share}`);
});

test("traffic is lighter at night and every level is used at rush hour", () => {
  const total = (t) => city.streets.reduce((n, _, k) => n + m.vehiclesPerHour(city, k, "weekday", t), 0);
  assert.ok(total(180) < total(1050) / 10);
  assert.equal(new Set(city.streets.map((_, k) => m.level(m.busyness(city, k, "weekday", 1050)))).size, 4);
});

test("car details follow the records and never change", () => {
  const cars = [500, 1050, 1300].flatMap((t) => m.traffic(city, "weekday", 4, none)(t)).filter((_, i) => i % 25 === 0), makes = {};
  let people = 0, trips = 0;
  for (const c of cars) {
    const d = m.details(city, c);
    assert.ok(d.make && d.model && d.origin && d.destination);
    assert.ok(d.year >= 1990 && d.year <= 2027 && d.passengers >= 0 && d.passengers <= 4);
    const known = city.vehicles.models.find(([a, b]) => a === d.make && b === d.model);
    assert.ok(known[2][d.year], "only recorded model years appear");
    makes[d.make] = (makes[d.make] ?? 0) + 1;
    people += d.passengers + 1;
    trips++;
  }
  assert.deepEqual(m.details(city, cars[7]), m.details(city, cars[7]));
  const toyota = city.vehicles.models.filter(([a]) => a === "Toyota").flatMap(([, , y]) => Object.values(y)).reduce((a, b) => a + b, 0) / city.vehicles.used;
  assert.ok(Math.abs(makes.Toyota / trips - toyota) < 0.035);
  assert.ok(people / trips > 1.15 && people / trips < 1.45);
});

test("towns suit the direction a car is going", () => {
  const spots = new Map(city.commutes.zones.map(([name, x, y]) => [name, [x, y]])), [x0, y0, x1, y1] = city.view;
  const cars = m.traffic(city, "weekday", 6, none)(1050).filter((c) => !c.trip.startsParked && !c.trip.endsParked).filter((_, i) => i % 10 === 0);
  let sensible = 0;
  for (const c of cars) {
    const d = m.details(city, c), a = spots.get(d.origin), b = spots.get(d.destination), start = m.locate(city, c, c.start), end = m.locate(city, c, c.end);
    assert.ok(a && b && d.origin !== d.destination);
    // Coming from the far side of the map would mean driving past the way in.
    sensible += (end.x - start.x) * (b[0] - a[0]) + (end.y - start.y) * (b[1] - a[1]) > 0;
    for (const [x, y] of [a, b]) assert.ok(x < x0 || x > x1 || y < y0 || y > y1 || d.origin.includes("Cambridge") || d.destination.includes("Cambridge"));
  }
  assert.ok(sensible / cars.length > 0.85, `${sensible} of ${cars.length}`);
});

test("all displayed volumes are estimates, even at an instrumented intersection", () => {
  for (const basis of new Set(city.streets.map(s => s.basis))) assert.match(m.basisLabel(basis), /^Estimated /);
  const garden = city.streets.findIndex(s => s.from === 958 && s.to === 983);
  const counts = JSON.parse(readFileSync(new URL("inputs/turns.json", import.meta.url)));
  const measured = counts["Garden Street and Massachusetts Avenue"].iW.weekday.slice(32, 36).reduce((a, b) => a + b);
  assert.equal(city.streets[garden].basis, "counter");
  assert.notEqual(Math.round(measured), m.vehiclesPerHour(city, garden, "weekday", 510));
  assert.match(m.basisLabel("counter"), /sensor/);
});

test("Walk links carry the chosen minute and simulated day across midnight", () => {
  const point = { x: 4000, y: -5946 };
  assert.equal(m.walkLink("weekday", 780.9, 1, point), "../walk.html?cars=weekday-780#point=4000,-5946");
  assert.equal(m.walkLink("sunday", 1440, 3, point), "../walk.html?cars=sunday-0-3#point=4000,-5946");
  assert.deepEqual(m.cambridgeClock(Date.parse("2026-12-27T04:55:00Z")), { day: "saturday", minute: 1435 });
  assert.deepEqual(m.cambridgeClock(Date.parse("2026-06-22T04:00:00Z")), { day: "weekday", minute: 0 });
});

test("local departures cover parking approaches and restore identical citywide trips after a jump", () => {
  const road = (from, to, x, y, spaces) => [
    from + " St", "0", 480, "", from, to, true, [x * 10, 0, y * 10, 0],
    [Array(24).fill(120)], 6, 14, spaces ? [70, 130] : [],
  ];
  // On the first trip the central block has no legal curb. A departing
  // car starts on A and the same car ultimately parks on C.
  const sample = m.read({
    days: ["weekday"],
    streets: [
      road("A", "B", -1000, 0, true), road("B", "C", 0, 2000, false),
      road("C", "D", 2000, 3000, true), road("E", "F", 7000, 8800, true),
    ],
    trips: {
      periods: ["morning", "midday"],
      pace: { weekday: Array.from({ length: 24 }, (_, h) => [h % 2, 1]) },
      routes: [[1, 1, [90, 150], [1]], [1, 1, [180, 60], [3]]],
    },
  });
  const all = m.traffic(sample, "weekday", 17, []);
  const local = m.traffic(sample, "weekday", 17, []);
  for (const [minute, x] of [[480, -700], [481, 2720], [481, 1010], [481, 7240], [1438, -700], [2, 2620], [480, 7480]]) {
    const here = c => {
      const p = m.locate(sample, c, minute);
      return p.state !== "gone" && Math.hypot(p.x - x, p.y) < 250;
    };
    const whole = all(minute, 10), candidates = local(minute, 10, x, 0, 250);
    assert.ok(candidates.length < whole.length);
    assert.deepEqual(candidates.filter(here), whole.filter(here));
    if (x < 0 || x > 2200) assert.ok(candidates.some(here), String(x));
  }
  assert.deepEqual(local(480, 10), all(480, 10));
  // A previous unbounded call must not limit a later search either.
  assert.deepEqual(local(728, 10, 1000, 0, 10000), all(728, 10));
});
