import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { compare, LEGS } from "./scenario.mjs";
import { createPlayback, demandEvents, signalAt } from "./playback.mjs";

const source = new URL("../walk/counts.json", import.meta.url);
const data = JSON.parse(
  readFileSync(existsSync(source) ? source : new URL("counts.json", import.meta.url)),
);
const CLASS = {
  car: "cars",
  bus: "buses",
  truck: "single",
  articulated: "articulated",
  bike: "bikes",
  ped: "peds",
};

test("Attempted arrivals exactly reproduce every baseline class, leg, movement and quarter hour", () => {
  for (const start of ["07:00", "16:00"]) {
    const { base } = compare(data, start, 120);
    const events = demandEvents(base);
    const left = structuredClone(base.intervals);
    assert.equal(events.length, base.totals.motor + base.totals.bikes + base.totals.peds);
    let prev = 0;
    for (const event of events) {
      assert.ok(event.time >= prev && event.time < 7200);
      prev = event.time;
      left[Math.floor(event.time / 900)].legs[event.leg][CLASS[event.kind]][event.move]--;
    }
    for (const row of left)
      for (const d of LEGS)
        for (const key of Object.values(CLASS)) {
          assert.deepEqual(row.legs[d][key], [0, 0, 0, 0, 0, 0]);
        }
  }
});

test("Illustrative cycle, zero demand, repeatability and speed controls", () => {
  assert.deepEqual(
    [0, 32, 40, 72, 80, 94, 102].map((t) => signalAt(t).phase),
    ["NS", "clear", "EW", "clear", "walk", "clear", "NS"],
  );
  const { base } = compare(data);
  const a = createPlayback(base),
    b = createPlayback(base, { speed: 4 });
  assert.deepEqual(a.advance(17), b.advance(4.25));
  a.setSpeed(0);
  assert.deepEqual(a.advance(1), a.advance(0));
  a.setSpeed(2);
  assert.equal(a.advance(1.5).seconds, 20);
  assert.throws(() => a.advance(-0.2), RangeError);
  assert.throws(() => a.setSpeed(121), RangeError);
  const empty = structuredClone(base);
  for (const r of empty.intervals)
    for (const d of LEGS) for (const counts of Object.values(r.legs[d])) counts.fill(0);
  assert.deepEqual(createPlayback(empty).advance(120).agents, []);
});

test("Selected scenarios round playback by independent class without mutating the comparison", () => {
  const { scenario } = compare(data, "17:15", 45, {
    motorPct: -10,
    bikePct: 20,
    shiftPct: 12,
    turnPct: -20,
  });
  const before = JSON.stringify(scenario);
  const events = demandEvents(scenario);
  for (const [type, k] of Object.entries(CLASS)) {
    for (const [index, interval] of scenario.intervals.entries()) {
      assert.equal(
        events.filter((e) => Math.floor(e.time / 900) === index && e.kind === type).length,
        Math.round(interval.totals[k]),
      );
    }
  }
  assert.equal(JSON.stringify(scenario), before);
});

test("Unit headings, visible queues and crossings, stable IDs, plausible local bounds", () => {
  const sim = createPlayback(compare(data, "17:00").base);
  let movingPeds = 0,
    stoppedMotors = 0;
  for (let i = 0; i < 210; i++) {
    const { agents, queues, phase } = sim.advance(0.5);
    assert.equal(new Set(agents.map((x) => x.id)).size, agents.length);
    for (const a of agents) {
      assert.ok(Number.isFinite(a.velocity) && a.velocity >= 0);
      assert.ok(Math.abs(Math.hypot(a.dx, a.dy) - 1) < 1e-6);
      assert.ok(Math.hypot(a.x - 3531.8, a.y + 2085.4) < 275);
      assert.ok(CLASS[a.kind] && a.move >= 0 && a.move < 6 && LEGS.includes(a.leg));
      if (a.kind === "ped" && !a.stopped) {
        assert.ok(phase === "walk" || phase === "clear");
        movingPeds++;
      }
    }
    stoppedMotors += Object.values(queues).reduce((x, y) => x + y, 0);
  }
  assert.ok(movingPeds > 0 && stoppedMotors > 0);
});

// Optional full baseline sweep. This is a display regression, not a physical or safety test.
function overlap(a, b) {
  const x = a.x - b.x,
    y = a.y - b.y;
  const u = Math.abs(a.dx * b.dx + a.dy * b.dy),
    v = Math.abs(a.dx * b.dy - a.dy * b.dx);
  const wa = a.width / 2,
    wb = b.width / 2,
    la = a.length / 2,
    lb = b.length / 2;
  return Math.min(
    la + u * lb + v * wb - Math.abs(x * a.dx + y * a.dy),
    wa + u * wb + v * lb - Math.abs(x * a.dy - y * a.dx),
    lb + u * la + v * wa - Math.abs(x * b.dx + y * b.dy),
    wb + u * wa + v * la - Math.abs(x * b.dy - y * b.dx),
  );
}
if (process.env.CHECK_ALL_FRAMES === "1")
  for (const start of ["07:00", "08:00", "16:00", "17:00"]) {
    test("No rendered rectangle intersections over 0.01 ft at 10 Hz, default " + start, () => {
      const sim = createPlayback(compare(data, start).base);
      for (let frame = 0; frame < 36000; frame++) {
        const { agents, seconds } = sim.advance(0.1);
        for (let i = 0; i < agents.length; i++)
          for (let j = 0; j < i; j++) {
            const a = agents[i],
              b = agents[j];
            if (Math.abs(a.x - b.x) > 60 || Math.abs(a.y - b.y) > 60) continue;
            if (overlap(a, b) > 0.01)
              assert.fail("Visual overlap " + start + " +" + seconds + " s, ids " + a.id + ", " + b.id);
          }
      }
    });
  }
