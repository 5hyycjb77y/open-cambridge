import test from "node:test";
import assert from "node:assert/strict";
import timetable from "./timetable.json" with { type: "json" };
import { crewsAt, station, river, TYPES } from "./crews.mjs";
import { berth, boatSpeed, createSailing, describeSailor, STRONG, wanted } from "./sailing.mjs";
import { lookConditions } from "./conditions.mjs";
import { moored } from "../viewer/memorial-river.mjs";

const { abs, hypot, sin, cos, PI } = Math;
const winds = [["day", lookConditions("day"), 13], ["golden", lookConditions("golden"), 17], ["west", { wind: 7, from: 270 }, 14], ["light", { wind: 2, from: 20 }, 15], ["fresh", { wind: 9, from: 200 }, 12]];
const runs = winds.map(([name, wind, hour]) => {
  const fleet = createSailing(moored), frames = [];
  for (let t = 0; t < 900; t += 0.5) frames.push(fleet.update(hour * 3600 + t, wind));
  return { name, wind, hour, frames };
});

test("nobody sails straight into the wind, and across it is fastest", () => {
  assert.equal(boatSpeed(0, 6), 0);
  assert.equal(boatSpeed(0.5, 6), 0);
  assert.ok(boatSpeed(1.7, 6) > boatSpeed(0.8, 6) && boatSpeed(1.7, 6) > boatSpeed(PI, 6));
  assert.ok(boatSpeed(1.7, 9) < 8 && boatSpeed(1.7, 3) < boatSpeed(1.7, 6));
});

test("boats stay on the water and clear of each other, the moorings and the crews", () => {
  for (const { name, hour, frames } of runs) frames.forEach((boats, k) => {
    const crews = k % 4 ? [] : crewsAt(timetable, hour * 3600 + k / 2).filter((c) => c.x > 5800);
    boats.forEach((b, i) => {
      if (b.state === "dock") return;
      const [s, o] = station(b.x, b.y);
      assert.ok(o < river(s).left - 25, `${name}: ashore`);
      for (const c of boats.slice(0, i)) if (c.state !== "dock") assert.ok(hypot(b.x - c.x, b.y - c.y) > 13, `${name}: two dinghies ${hypot(b.x - c.x, b.y - c.y)}`);
      for (const [x, y, r] of moored) assert.ok(hypot(b.x - x, b.y - y) > r + 6, `${name}: a mooring`);
      for (const c of crews) {
        const dx = b.x - c.x, dy = b.y - c.y, T = TYPES[c.type], along = dx * sin(c.heading) + dy * cos(c.heading), across = dx * cos(c.heading) - dy * sin(c.heading);
        assert.ok(abs(along) > T.length / 2 + 8 || abs(across) > T.reach + 8, `${name}: a ${c.type}`);
      }
    });
  });
});

test("they tack upwind, carry the sail to leeward and lean away from the wind", () => {
  for (const { name, frames } of runs) {
    let tacks = 0, drawing = 0, stalled = 0, count = 0;
    const last = [];
    for (const boats of frames) for (const b of boats) if (b.state === "sail") {
      const side = Math.sign(b.rel);
      if (last[b.i] && last[b.i] !== side) tacks++;
      last[b.i] = side;
      count++;
      if (abs(b.rel) < 0.5 || b.speed < 0.8) stalled++;
      if (!b.slack && abs(b.boom) > 0.3) { drawing++; assert.ok(b.boom * b.rel < 0 || abs(b.rel) > 2.6 || abs(b.rel) < 0.95, name); }
    }
    assert.ok(tacks > 8 && drawing > count * 0.4, `${name}: ${tacks} ${drawing / count}`);
    assert.ok(stalled < count * 0.2, `${name}: stuck ${stalled / count}`);
  }
});

test("boats leave the pavilion, come back to it, and stay in at night or in a gale", () => {
  const states = new Set(runs.flatMap((r) => r.frames.flatMap((f) => f.map((b) => b.state))));
  assert.deepEqual([...states].sort(), ["dock", "home", "land", "leave", "sail"]);
  for (const b of createSailing(moored).update(3 * 3600, lookConditions("day"))) assert.ok(b.state === "dock" && hypot(b.x - berth(b.i)[0], b.y - berth(b.i)[1]) < 0.1);
  assert.equal(wanted(14, STRONG + 1), 0);
});

test("motion is smooth and repeats exactly", () => {
  const [{ name, wind, hour, frames }] = runs;
  for (let k = 1; k < frames.length; k++) frames[k].forEach((b, i) => {
    const a = frames[k - 1][i];
    assert.ok(hypot(a.x - b.x, a.y - b.y) < 4.5 && abs(sin((a.heading - b.heading) / 2)) < 0.2, name);
  });
  const again = createSailing(moored);
  let last;
  for (let t = 0; t < 900; t += 0.5) last = again.update(hour * 3600 + t, wind);
  assert.deepEqual(last, frames.at(-1));
  assert.ok(describeSailor(last[0], wind).rows.every(([a, b]) => a && b));
});
