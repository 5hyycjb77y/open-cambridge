// Run with: node --test bikes/*.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as m from "./model.mjs";

const raw = await m.unpack(new Uint8Array(readFileSync(new URL("data.json.gz", import.meta.url))));
const city = m.read(raw), trips = [...city.own.trips, ...city.bluebikes.trips];
const at = (day, hour) => day * 1440 + hour * 60; // Monday is 0

test("the file has every month, day, pattern and place the page needs", () => {
  assert.equal(city.months.length, 12);
  assert.equal(city.days[0], "Monday");
  assert.equal(city.patterns.top.length, 12);
  for (const row of city.patterns.share) {
    assert.equal(row.length, 12 * 7 * 96);
    assert.ok(row.every((n) => n >= 0 && n <= 9999));
  }
  assert.ok(city.own.trips.length > 1000 && city.bluebikes.trips.length > 1000 && city.places.length > 20);
  for (const p of city.places) assert.ok(m.GRADES[p.grade], p.name);
  for (const test of [city.accuracy.hidden_places, city.accuracy.places_never_used]) for (const guess of ["fitted trips", "first guess only"]) assert.ok(Number.isFinite(test[guess].typical_miss_percent));
});

test("every trip follows joined streets", () => {
  for (const t of trips) {
    assert.ok(t.feet > 0);
    for (let i = 1; i < t.links.length; i++) {
      const a = city.links[t.links[i - 1]], b = city.links[t.links[i]];
      assert.equal(a.to, b.from);
      const p = m.along(city, { links: [t.links[i - 1]], ends: [Infinity] }, 1e9), q = m.along(city, { links: [t.links[i]], ends: [Infinity] }, 0);
      assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 0.01, "the lines meet");
    }
  }
});

test("rates are never negative, and own bikes plus Bluebikes make all", () => {
  for (const w of [city.own.weights, city.bluebikes.weights]) assert.ok(w.every((n) => n >= 0));
  for (const [month, minute] of [[8, at(1, 8.25)], [0, at(6, 3)], [6, at(5, 14)]]) {
    const f = m.flows(city, m.slotOf(month, minute));
    f.all.forEach((n, k) => { assert.ok(f.own[k] >= 0 && f.bluebikes[k] >= 0); assert.ok(Math.abs(n - f.own[k] - f.bluebikes[k]) < 1e-9); });
  }
});

test("the flow on a street is the sum of the trips that use it", () => {
  const slot = m.slotOf(8, at(1, 8.25)), f = m.flows(city, slot), busiest = f.all.indexOf(Math.max(...f.all));
  let sum = 0;
  for (const kind of m.KINDS) for (const [w, path] of raw[kind]) sum += m.perHour(city, w, slot) * path.filter((k) => city.links[k].line === busiest).length;
  assert.ok(Math.abs(sum / f.all[busiest] - 1) < 1e-9);
});

test("simulated bikes stay close to the estimate at counted places in busy hours", () => {
  const misses = [];
  for (const [month, day] of [[8, 1], [0, 2], [5, 5]]) for (const p of city.places) {
    const total = p.own.map((n, i) => n + p.bluebikes[i]), sim = m.throughDay(city, total, month, day), est = m.throughDay(city, p.estimate, month, day);
    for (let h = 0; h < 24; h++) {
      const add = (x) => x.slice(4 * h, 4 * h + 4).reduce((a, b) => a + b) / 4;
      if (add(est) > 40) misses.push(Math.abs(add(sim) / add(est) - 1));
    }
  }
  misses.sort((a, b) => a - b);
  const share = (q) => misses[Math.floor(misses.length * q)];
  assert.ok(misses.length > 300);
  assert.ok(share(0.5) < 0.15, `typical miss ${share(0.5)}`);
  // A few places have turns the City did not count, which the simulated total includes.
  assert.ok(share(0.8) < 0.3, `4 in 5 are within ${share(0.8)}`);
});

test("no bike appears or vanishes mid-street, and none jumps", () => {
  const riding = m.fleet(city, 3);
  for (const [month, minute] of [[8, at(1, 8.25)], [0, at(6, 0.1)], [6, at(5, 14)]]) {
    const some = riding(month, minute).filter((_, i) => i % 8 === 0);
    assert.ok(some.length);
    for (const r of some) {
      const first = m.locate(city, r, r.start), last = m.locate(city, r, r.end), at = (n) => city.links.filter((l) => l.from === n || l.to === n);
      for (const [p, n] of [[first, city.links[r.trip.links[0]].from], [last, city.links[r.trip.links.at(-1)].to]]) {
        // Every line at that corner ends exactly there.
        for (const l of at(n)) { const pts = city.lines[l.line].points, q = (l.from === n) === (l.way > 0) ? pts[0] : pts.at(-1); assert.ok(Math.hypot(q[0] - p.x, q[1] - p.y) < 0.01); }
      }
      assert.equal(last.state, "done");
      let before = first;
      for (let t = r.start; t < r.end; t += 1 / 30) {
        const now = m.locate(city, r, t);
        assert.equal(now.state, "riding");
        assert.ok(Math.hypot(now.x - before.x, now.y - before.y) <= r.pace / 30 + 0.01, "no jumps");
        before = now;
      }
    }
  }
});

test("a bike stays on the map from its first minute to its last", () => {
  const riding = m.fleet(city, 4), minute = at(1, 23.95), some = riding(8, minute).filter((r) => r.end > at(2, 0));
  assert.ok(some.length, "some rides cross midnight");
  for (const r of some.slice(0, 40)) for (const t of [r.start, (r.start + r.end) / 2, r.end - 0.01]) assert.ok(riding(8, t).some((o) => o.id === r.id));
  for (const r of some.slice(0, 40)) for (const t of [r.start - 0.01, r.end + 0.01]) assert.ok(!riding(8, t).some((o) => o.id === r.id));
});

test("moving the clock away and back finds the same bikes", () => {
  const riding = m.fleet(city, 9), list = () => riding(8, at(1, 8.25)).map((r) => [r.id, r.end]), first = list();
  for (let h = 0; h < 168; h += 5) riding(3, h * 60);
  assert.deepEqual(list(), first);
  assert.deepEqual(m.fleet(city, 9)(8, at(1, 8.25)).map((r) => [r.id, r.end]), first);
  assert.notDeepEqual(m.fleet(city, 10)(8, at(1, 8.25)).map((r) => [r.id, r.end]), first);
});

test("bikes set off at the fitted rate", () => {
  const riding = m.fleet(city, 5), seen = { own: new Set(), bluebikes: new Set() }, want = { own: 0, bluebikes: 0 };
  for (let t = at(1, 7); t < at(1, 10); t += 0.5) for (const r of riding(8, t)) if (r.start >= at(1, 7)) seen[r.kind].add(r.id);
  for (let t = at(1, 7); t < at(1, 10); t += 15) for (const kind of m.KINDS) for (const [w] of raw[kind]) want[kind] += m.perHour(city, w, m.slotOf(8, t)) / 4;
  for (const kind of m.KINDS) assert.ok(Math.abs(seen[kind].size / want[kind] - 1) < 0.06, `${kind}: ${seen[kind].size} against ${want[kind]}`);
});

test("the address keeps the month, day, time and choice", () => {
  const state = { month: 0, day: 6, minute: 1439, show: "bluebikes" };
  assert.deepEqual(m.fromHash(city, m.toHash(city, state)), state);
  const usual = m.fromHash(city, "#method");
  assert.deepEqual([city.months[usual.month], city.days[usual.day], m.clockText(usual.minute), usual.show], ["September", "Tuesday", "8:15 AM", "all"]);
  assert.deepEqual(m.fromHash(city, "#month=13&day=x&time=25:00&show=toString"), usual);
});
