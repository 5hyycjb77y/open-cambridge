import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { runSlices } from "./slices.mjs";
import { createDailyLife, dailyLifeSteps, localSeconds, population, totals, travelPath } from "./daily-life.mjs";
import * as T from "three";
import { streetsideLife, streetPose } from "./streetside-life.mjs";
import tracks from "../walk/streetside-life.json" with { type: "json" };
import { dogFor } from "./walk-dogs.mjs";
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

test("slicing the city schedule preserves counts and nearby walks", async () => {
  let pauses = 0;
  const sliced = await runSlices(dailyLifeSteps(data), () => true, () => pauses++, 0);
  assert.ok(pauses > 1);
  const local = (model, time) => {
    const people = [];
    model.nearby(2400, -4600, 418, time, ({ x, y, yaw, travel, resident, elapsed, index }, id) =>
      people.push([id, x, y, yaw, travel, resident.legs[index].title, elapsed]));
    return people;
  };
  for (const t of [28800, 28859.5, 61200, 0, 86400, -1, 28800]) {
    assert.equal(sliced.outside(t), life.outside(t));
    assert.deepEqual(local(sliced, t), local(life, t));
  }
});

test("nearby checks both legs at exact seconds when the clock jumps or reverses", () => {
  let morning, overnight;
  const read = (t, choose) => life.nearby(0, 0, 20000, t, choose);
  read(28859, p => {
    const start = p.resident.legs[p.index].start;
    if (start > 28800 && start < 28859) morning = p;
  });
  read(0, p => {
    const leg = p.resident.legs[p.index];
    if (leg.start > 0 && leg.start + leg.seconds > 86400) overnight = p;
  });
  assert.ok(morning && overnight);
  for (const { resident } of [morning, overnight]) {
    const at = (clock, omit) => {
      let seen;
      life.nearby(0, 0, 20000, clock, (p, id) => {
        if (id === resident.id) seen = p;
      }, omit);
      return seen;
    };
    for (const [i, leg] of resident.legs.entries()) {
      const t = leg.start, end = t + leg.seconds;
      assert.equal(at(t - 0.125), undefined);
      assert.equal(at(t).index, i);
      assert.equal(at(t + 0.25, resident.id), undefined);
      assert.equal(at(t + 0.25).elapsed, 0.25);
      assert.equal(at(end), undefined);
      const p = at(end - 0.25 - 86400);
      assert.equal(p.index, i);
      assert.equal(p.elapsed, leg.seconds - 0.25);
      const expected = travelPath(leg).at(p.elapsed);
      assert.deepEqual([p.x, p.y, p.yaw, p.travel], [expected.x, expected.y, -expected.heading, expected.d]);
      assert.equal(at(t).elapsed, 0);
    }
  }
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

test("Mass Ave walkers and Memorial walkers and runners can be picked and followed in stride", () => {
  const figures = streetsideLife(new T.Scene());
  const camera = new T.PerspectiveCamera(50, 1, .1, 500);
  const daily = { onLane: life.onLane, nearby() {} }; // isolate the existing loops
  for (const [area, role] of [["avenue", "walk"], ["memorial", "walk"], ["memorial", "jog"]]) {
    const id = tracks.routes.findIndex(([a, r]) => a === area && r === role);
    let identity, next = 0;
    const directions = new Set();
    for (let i = 0; i < 2; i++) {
      const p = streetPose(id, next);
      camera.position.set(p.x, p.h + 2.9, 5 - p.y);
      camera.lookAt(p.x, p.h + 2.9, -p.y);
      const layers = { daily, clock: 2 + next, [area]: true };
      figures.update(camera, next, layers);
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(), camera);
      const { resident, index, elapsed } = figures.pick(ray, 10);
      assert.equal(resident.id, id);
      assert.equal(resident.role, role);
      assert.ok(resident.name && resident.job && resident.legs.length === 2);
      if (identity) assert.deepEqual([resident.name, resident.job], identity);
      identity = [resident.name, resident.job];
      directions.add(index);
      const leg = resident.legs[index];
      assert.ok(leg.start >= 0 && leg.start < 86400 && leg.title);
      const path = travelPath(leg, elapsed), q = path.at(0);
      assert.ok(Math.hypot(q.x - p.x, q.y - p.y, q.heading + p.yaw, q.travel - p.travel) < .001);
      const end = path.at(path.duration);
      const [x, y] = leg.line.points.at(index ? 0 : -1);
      assert.ok(end.done && !end.speed && Math.hypot(x - end.x, y - end.y) < .001);
      figures.update(camera, next, { ...layers, omit: id });
      assert.ok(!figures.residents.some(p => p.resident.id === id));
      next += leg.seconds;
    }
    assert.equal(directions.size, 2);
  }
});

test("live and historical pedestrians move between seconds and across the boundary", () => {
  const start = Date.parse("2026-07-01T17:00:00Z");
  const leg = life.story.legs[0];
  const path = travelPath(leg, 0);
  let previous;
  for (const ms of [100, 500, 900, 1100]) {
    const time = localSeconds(start + ms);
    assert.equal(time, 46800 + ms / 1000);
    assert.equal(localSeconds(new Date(start + ms)), time);
    const p = path.at(time - 46800);
    if (previous) {
      const distance = Math.hypot(p.x - previous.x, p.y - previous.y);
      assert.ok(distance > 0 && distance < 3, distance);
    }
    previous = p;
  }
  assert.equal(localSeconds(Date.parse("2026-07-02T04:00:00.100Z")), .1);
});

test("a neighbor with a dog keeps one pickable itinerary and one moving leash attachment", () => {
  const id = 68, figures = streetsideLife(new T.Scene()), camera = new T.PerspectiveCamera(65, 1.4, .1, 900);
  const daily = { onLane: life.onLane, nearby() {} };
  let previous;
  for (const time of [0, .28]) {
    const pose = streetPose(id, time), drawn = [];
    camera.position.set(pose.x, 6, -pose.y + 20);
    camera.lookAt(pose.x, 3, -pose.y);
    const layers = { memorial: true, avenue: true, daily, clock: 43200 + time, dogFor,
      onDog: (p, owner) => { if (owner === id) drawn.push(p); } };
    figures.update(camera, time, layers);
    const owners = figures.residents.filter(p => p.resident.id === id);
    assert.equal(owners.length, 1);
    assert.equal(drawn.length, 1);
    assert.equal(owners[0], drawn[0]);
    const { grip } = owners[0];
    assert.equal(grip.length, 3);
    assert.ok(grip.every(Number.isFinite));
    if (previous) assert.notDeepEqual(previous, grip);
    previous = [...grip];
    drawn.length = 0;
    figures.update(camera, time, { ...layers, omit: id });
    assert.equal(drawn.length, 0);
    assert.ok(!figures.residents.some(p => p.resident.id === id));
  }
});
