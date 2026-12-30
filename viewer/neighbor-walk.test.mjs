import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { Group } from "three";
import { createCommute } from "./commute.mjs";
import { storyResident, travelPath } from "./daily-life.mjs";
import { addNeighbor, walkBeside } from "./neighbor-walk.mjs";
import { companionAt } from "./walk-dogs.mjs";
import { figureBatch } from "./streetside-life.mjs";
import { streetFigure } from "./streetside-figure.mjs";
import { defaultLook, gaitOf, createMotion } from "./walker.mjs";

const path = { duration: 60, at: t => ({ x: 0, y: 4 * t, heading: 0, d: 4 * t }) };
const open = { clear: () => true, walk: () => true, road: () => false };
const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

test("the visitor takes the open sidewalk, stays still on pause and starts afresh on replay", () => {
  const trip = createCommute(path, { mode: "walk" });
  const pair = walkBeside(trip, { ...open, walk: x => x > 0, road: x => x < 0 });
  const start = pair();
  assert.ok(start.x > 3 && Math.abs(start.y) < .01);
  trip.setRate(5);
  trip.advance(1);
  const next = pair();
  assert.equal(next.y, 20);
  assert.equal(next.x, start.x);
  trip.pause();
  trip.advance(1);
  assert.equal(pair(), next);
  trip.restart();
  assert.deepEqual(pair(), start);
});

test("the visitor falls behind at a bottleneck and changes sides without crossing through the resident", () => {
  const trip = createCommute(path, { mode: "walk" });
  const free = (x, y) => y < 12 ? x <= 1 : y < 24 ? Math.abs(x) <= 1 : x >= -1;
  const pair = walkBeside(trip, { ...open, clear: (x, y, dx, dy) => free(x + dx, y + dy) });
  let previous = pair();
  assert.ok(previous.x < -3);
  for (let i = 0; i < 300; i++) {
    trip.advance(1 / 30);
    const p = pair();
    assert.ok(distance(p, trip.pose) > 3 && distance(p, previous) < .4);
    assert.ok(free(p.x, p.y), JSON.stringify(p));
    if (i === 150) assert.ok(p.y < trip.pose.y - 3);
    previous = p;
  }
  assert.ok(previous.x > 3);
});

test("joining any of Ari’s walks mid-leg leaves the itinerary intact through turns and arrival", () => {
  const { story } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/daily-life.json.gz", import.meta.url))));
  for (const leg of storyResident(story).legs.filter(leg => !leg.bus)) {
    const route = travelPath(leg, leg.seconds * .1);
    const trip = createCommute(route, { mode: "walk" });
    const pair = walkBeside(trip, open);
    let previous = pair();
    while (!trip.arrived) {
      trip.advance(.2);
      const p = pair();
      assert.ok(distance(p, trip.pose) > 3 && distance(p, previous) < 2.3);
      assert.equal(distance(trip.pose, route.at(trip.elapsed)), 0);
      previous = p;
    }
  }
});

test("a walker keeps the leash clear of the other person", () => {
  const point = { x: 0, y: 0, yaw: 0 };
  const avoid = { x: -3.3, y: 0 };
  const [x, y] = companionAt({ ...point, avoid });
  assert.ok(distance({ x, y }, avoid) > 1.8);
});

test("the selected resident and a custom visitor keep distinct outfits and contact shadows", () => {
  const group = new Group(), draws = figureBatch(group, true);
  const [mesh, shadow] = group.children;
  const trip = createCommute(path, { mode: "walk" });
  const resident = { id: 42, role: "jog" };
  const visitor = streetFigure("walk", 0, true, false, { ...defaultLook, hat: "cap", topColor: 0xe2694c });
  const jogger = streetFigure("jog", (resident.id * 37) % 31 + 97, true);
  const here = walkBeside(trip, open)();
  draws.begin();
  assert.ok(addNeighbor(draws, resident, trip, () => 0));
  assert.ok(draws.add({ ...here, h: 0, ground: 0, yaw: 0, role: "walk", gait: gaitOf(createMotion(), 0), fade: 1 }, 0, true, visitor));
  draws.finish();
  assert.equal(shadow.count, 2);
  const colors = mesh.geometry.attributes.color.array;
  const a = jogger.geometry.attributes.color.array, b = visitor.geometry.attributes.color.array;
  assert.deepEqual(colors.slice(0, a.length), a);
  assert.deepEqual(colors.slice(a.length, a.length + b.length), b);

  // The other walker stays visible from the visitor's first-person camera.
  draws.begin();
  addNeighbor(draws, resident, trip, () => 0);
  draws.finish();
  assert.equal(shadow.count, 1);
  assert.deepEqual(colors.slice(0, a.length), a);
});
