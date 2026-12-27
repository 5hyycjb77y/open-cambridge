import test from "node:test";
import assert from "node:assert/strict";
import { axis, cambridge, point, sign } from "./junctions.mjs";
import { createPlayback, demandEvents, signalAt } from "./playback.mjs";
import { compare, LEGS } from "./scenario.mjs";
import { movementRows, studies, studySettings } from "./studies.mjs";
import data from "../walk/cambridge-prospect.json" with { type: "json" };
import { studies as pins } from "./traffic-studies.js";

test("PDI 249928 A, PDF pages 2–3: motor AM peak and entering legs", () => {
  assert.equal(data.date, "2024-04-09");
  assert.equal(data.timezone, "America/New_York");
  assert.deepEqual(data.intervals.map((r) => r.start), ["08:15", "08:30", "08:45", "09:00"]);
  assert.deepEqual(data.intervals.map((r) => r.totals.motor), [318, 313, 326, 325]);
  const { base } = compare(data, "08:15");
  assert.deepEqual(compare(studies.cambridge.data, "08:15").base, base);
  assert.deepEqual(LEGS.map((d) => base.legs[d].motor.slice(0, 4)), [
    [74, 296, 36, 0], [18, 200, 64, 0], [115, 196, 33, 0], [11, 197, 42, 0],
  ]);
  assert.deepEqual(base.totals, {
    motor: 1282, cars: 1203, heavy: 79, buses: 33, single: 42, articulated: 4,
    bikes: 143, bikeRoad: 138, bikeCross: 5, peds: 307,
    right: 218, through: 889, left: 175, u: 0,
  });
  assert.deepEqual(base.totals, data.periods[0].totals);
  assert.deepEqual(data.intervals[0].legs.W.bikes, [0, 25, 0, 0, 1, 2]);
  assert.deepEqual(data.intervals[0].legs.N.peds, [0, 0, 0, 0, 19, 29]);
  assert.throws(() => compare(data, "08:00"), RangeError);
  assert.throws(() => compare(data, "08:30"), RangeError);
});

test("Only supported study windows and Hampshire-specific deep links apply", () => {
  const options = (s) => studySettings(new URLSearchParams(s));
  const legacy = options("at=17:00&noLeft=1&design=1&park=1");
  assert.equal(legacy.id, "hampshire");
  assert.equal(legacy.window, "17:00");
  assert.ok(legacy.noLeft && legacy.design && legacy.park);
  assert.equal(options("site=constructor").id, "hampshire");
  const other = options("site=cambridge&at=19:00&noLeft=1&design=1&park=1");
  assert.equal(other.id, "cambridge");
  assert.equal(other.window, "08:15");
  assert.equal(other.noLeft || other.design || other.park, false);
  assert.equal(options("site=cambridge&at=17:00").window, "17:00");
  for (const [id, study] of Object.entries(studies)) {
    for (const [key] of study.windows) {
      const [start, len = 60] = options(`site=${id}&at=${key}`).window.split(",");
      const { base } = compare(study.data, start, +len);
      assert.equal(base.minutes, +len);
      assert.equal(base.start, start);
    }
  }
});

test("Class totals stay disjoint and counted values stay fixed under what-ifs", () => {
  const { base, scenario } = compare(data, "08:15", 60, { shiftPct: 10, turnPct: 25 });
  assert.equal(base.totals.motor, 1282);
  assert.ok(Math.abs(scenario.totals.motor - 1161.7) < 1e-8);
  assert.ok(Math.abs(scenario.totals.bikeRoad - 258.3) < 1e-8);
  const rows = movementRows(base, scenario);
  assert.deepEqual(rows.map((r) => r.counted), [1203, 33, 42, 4, 138, 5, 307]);
  assert.ok(rows.every((r) => !("people" in r)));
  assert.equal(scenario.totals.peds, 307);
  assert.equal(scenario.totals.heavy, 79);
  assert.equal(scenario.totals.bikeCross, 5);
});

test("Each Cambridge movement generates exactly its classified quarter-hour demand", () => {
  const { base } = compare(data, "08:15");
  const events = demandEvents(base, 42, cambridge);
  assert.equal(events.length, 1282 + 143 + 307);
  const classes = { car: "cars", truck: "single", articulated: "articulated", bus: "buses", bike: "bikes", ped: "peds" };
  const rows = structuredClone(base.intervals);
  for (const event of events) {
    assert.notEqual(event.lane, "Sright");
    rows[Math.floor(event.time / 900)].legs[event.leg][classes[event.kind]][event.move]--;
  }
  for (const row of rows)
    for (const d of LEGS)
      for (const k of Object.values(classes)) assert.deepEqual(row.legs[d][k], [0, 0, 0, 0, 0, 0]);
});

test("Site paths, phases and route caches remain independent", () => {
  const first = createPlayback(compare(studies.hampshire.data).base).advance(6);
  const sim = createPlayback(compare(data, "08:15").base, { site: cambridge });
  assert.equal(signalAt(34).phase, "clear");
  assert.equal(signalAt(34, cambridge).phase, "NS");
  const arrivals = new Set();
  let movingPeds = 0;
  for (let i = 0; i < 216; i++) {
    const { agents, phase } = sim.advance(0.5);
    for (const a of agents) {
      const x = a.x - 3755.5, y = a.y + 1655.2;
      assert.ok(Math.hypot(x, y) < 237);
      assert.ok(Math.abs(Math.hypot(a.dx, a.dy) - 1) < 1e-6);
      if (a.kind === "ped" && !a.stopped) {
        assert.ok(phase === "walk" || phase === "clear");
        movingPeds++;
      }
      if (a.kind !== "car" || Math.hypot(x, y) < 90 || a.dx * x + a.dy * y >= 0) continue;
      const [dx, dy] = { N: [0.46, 0.89], E: [0.99, -0.17], S: [-0.46, -0.89], W: [-0.99, 0.17] }[a.leg];
      assert.ok(dx * a.dx + dy * a.dy < -0.99);
      arrivals.add(a.leg);
    }
  }
  assert.deepEqual(arrivals, new Set(LEGS));
  assert.ok(movingPeds > 0);
  assert.deepEqual(first, createPlayback(compare(studies.hampshire.data).base).advance(6));
});

test("Staggered arms override the local axis and origin independently", () => {
  const site = {
    origin: [10, 20], north: [0, 1], east: [1, 0],
    arms: { S: { axis: [0.6, 0.8], origin: [15, 17] }, W: { origin: [10, 21] } },
  };
  assert.deepEqual(axis(site, "N"), [0, 1]);
  assert.deepEqual(point(site, "S", sign("S") * 10, 0), [9, 9]);
  assert.deepEqual(point(site, "W", sign("W") * 10, 2), [0, 23]);
  assert.deepEqual(point(site, "E", 10, 2), [20, 22]);
});

test("every playable map link resolves to the matching report, block and count legs", () => {
  const centers = new Set();
  for (const pin of pins) {
    if (!pin.playback) {
      assert.ok(!Object.hasOwn(studies, pin.id));
      continue;
    }
    const params = new URLSearchParams(pin.playback.split("#")[1]);
    const { id, study: { data, site, source } } = studySettings(params);
    assert.equal(id, pin.id);
    assert.equal(params.get("view"), "plan");
    assert.equal(pin.source.toLowerCase(), source.periods[0].href.toLowerCase());
    const [x, y] = site.origin;
    assert.ok(Math.hypot(x - pin.east, y - pin.north) < (id === "broadway-hampshire" ? 75 : 5), id);
    centers.add(site.origin.join());
    for (const field of ["reach", "crossings", "stops"])
      assert.deepEqual(Object.keys(site[field]).sort(), Object.keys(data.approaches).sort(), id);
  }
  assert.equal(centers.size, 16);
});

test("attempts reproduce all disjoint classes by leg, turn and quarter without sending traffic to absent arms", () => {
  let quarters = 0;
  for (const [id, { data, site, coverage }] of Object.entries(studies)) {
    const classes = { car: "cars", bus: "buses", truck: "single", articulated: "articulated", bike: "bikes", ped: "peds" };
    for (const row of data.intervals) {
      quarters++;
      const { base, scenario } = compare(data, row.start, 15, { turnPct: -25 });
      const remaining = structuredClone(base.legs);
      for (const e of demandEvents(base, 42, site)) {
        assert.ok(coverage[e.leg].includes(data.movements[e.move]), id);
        remaining[e.leg][classes[e.kind]][e.move]--;
      }
      for (const leg of LEGS)
        for (const k of Object.values(classes)) assert.ok(remaining[leg][k].every(n => n === 0), id);
      if (!data.approaches.N) {
        assert.equal(scenario.legs.S.motor[1], 0);
        assert.deepEqual(scenario.legs.S.cars, base.legs.S.cars);
        assert.equal(scenario.legs.E.motor[0], 0);
        assert.equal(scenario.legs.W.motor[2], 0);
      }
    }
  }
  assert.equal(quarters, 656);
});
