import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createDailyLife, population, totals, travelPath } from "./daily-life.mjs";
import { createCommute } from "./commute.mjs";

const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/daily-life.json.gz", import.meta.url))));
const life = createDailyLife(data);

test("a weekday has an evening rush and wraps at local midnight", () => {
  assert.equal(population, 121203);
  assert.deepEqual(totals, { work: 12675, bus: 11314, visit: 54541 });
  assert.equal(data.routes.length, 2360);
  const count = hour => life.outside(hour * 3600);
  assert.ok(count(17) > count(12) && count(8) > count(3) && count(3) > 0);
  assert.equal(count(0), count(24));
  assert.equal(count(-1), count(23));
  for (let i = 0; i < 1440; i++) assert.ok(life.outside(i * 60) >= 0 && life.outside(i * 60) < population);
});

test("all active itineraries reconcile with the displayed share including overnight trips", () => {
  for (const hour of [0, 8, 12, 17, 23]) {
    const ids = new Set();
    life.nearby(0, 0, 20000, hour * 3600, (p, id) => {
      assert.ok(!ids.has(id));
      ids.add(id);
      const { name, job, legs } = p.resident;
      assert.ok(name && job && legs.length === 2);
      assert.ok(legs.every(leg => leg.title && leg.seconds > 0));
      assert.equal(legs[1].reverse, true);
      const q = travelPath(legs[p.index], p.elapsed).at(0);
      assert.ok(Math.hypot(q.x - p.x, q.y - p.y) < .001);
    });
    assert.equal(ids.size, life.outside(hour * 3600));
  }
});

test("nearby identities remain stable across blocks and following does not draw a duplicate", () => {
  const get = (x, omit) => {
    const ids = [];
    life.nearby(x, -4600, 418, 28800, (p, id) => ids.push(id), omit);
    return ids.sort();
  };
  const near = get(2400), moved = get(2410);
  assert.ok(near.length > 2 && near.some(id => moved.includes(id)));
  assert.deepEqual(get(2400, near[0]), near.slice(1));
  assert.deepEqual(get(2400), near);
});

test("the seven-leg day starts and ends at Huron, makes the 7:40, and reaches Kendall and Central", () => {
  const legs = life.story.legs;
  assert.equal(legs.length, 7);
  assert.deepEqual(legs.filter(l => l.bus).map(l => l.bus), ["75", "68"]);
  assert.equal(legs[1].start, 460 * 60);
  assert.match(legs[4].title, /Kendall/);
  assert.match(legs[5].title, /Central Square bar/);
  assert.deepEqual(legs.at(-1).line.points.at(-1), legs[0].line.points[0]);
  for (const [i, leg] of legs.entries()) {
    const path = travelPath(leg);
    const trip = createCommute(path, { mode: leg.bus ? "drive" : "walk", minute: leg.start / 60 });
    if (i) {
      const prev = legs[i - 1], [a, b] = prev.line.points.at(-1);
      assert.ok(prev.start + prev.seconds <= leg.start);
      assert.ok(Math.hypot(trip.pose.x - a, trip.pose.y - b) < 80);
    }
    trip.setRate(5);
    trip.pause();
    assert.equal(trip.advance(1), 0);
    trip.resume();
    while (!trip.arrived) {
      trip.advance(.1);
      assert.ok(Number.isFinite(trip.pose.x + trip.pose.y + trip.pose.heading + trip.pose.speed));
    }
    assert.equal(trip.pose.speed, 0);
  }
});
