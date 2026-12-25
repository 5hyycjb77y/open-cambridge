import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare, LEGS } from "./scenario.mjs";
const data = JSON.parse(readFileSync(new URL("../walk/counts.json", import.meta.url)));
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + " != " + b);
test("Totals on project page and report peak hours, including buses", () => {
  for (const [t, m, values] of [
    ["07:00", 120, [2512, 42, 665, 511]],
    ["16:00", 120, [2656, 27, 672, 704]],
    ["08:00", 60, [1357, 24, 455, 351]],
    ["17:00", 60, [1363, 13, 438, 481]],
  ]) {
    const { base, scenario, delta } = compare(data, t, m);
    assert.deepEqual(base, scenario);
    assert.deepEqual(
      ["motor", "buses", "bikes", "peds"].map((k) => base.totals[k]),
      values,
    );
    assert.ok(Object.values(delta.totals).every((x) => x === 0));
  }
});
test("Leg and crossing direction columns from pages 2, 8, 9", () => {
  const { base } = compare(data, "07:00", 15);
  assert.deepEqual(base.legs.N.motor, [2, 89, 5, 0, 0, 0]);
  assert.deepEqual(base.legs.N.bikes, [1, 2, 0, 0, 0, 1]);
  assert.deepEqual(base.legs.W.peds, [0, 0, 0, 0, 1, 3]);
  assert.deepEqual(data.crossDirections, {
    N: ["E", "W"],
    E: ["S", "N"],
    S: ["W", "E"],
    W: ["N", "S"],
  });
});
test("Demand and mode shift use separate counts and preserve classified subtotals", () => {
  const before = JSON.stringify(data);
  for (const r of data.intervals) {
    const { base, scenario, delta } = compare(data, r.start, 15, {
      motorPct: -10,
      bikePct: 20,
      shiftPct: 30,
    });
    const a = base.totals,
      b = scenario.totals;
    const shifted = 0.9 * 0.3 * (a.cars - a.u); // Both observed U-turns are cars.
    close(b.motor, 0.9 * a.motor - shifted);
    close(b.bikes, 1.2 * a.bikes + shifted);
    close(b.bikeCross, 1.2 * a.bikeCross);
    close(b.peds, a.peds);
    for (const d of LEGS) {
      const q = scenario.legs[d];
      for (let i = 0; i < 6; i++) {
        close(q.motor[i], q.cars[i] + q.heavy[i]);
        close(q.heavy[i], q.buses[i] + q.single[i] + q.articulated[i]);
        close(q.motor[i] - r.legs[d].motor[i], delta.legs[d].motor[i]);
      }
    }
  }
  assert.equal(JSON.stringify(data), before);
});
test("Turn change conserves approaches, nonnegative counts and car L:R proportions", () => {
  for (const row of data.intervals)
    for (const turnPct of [-100, -20, 25, 100]) {
      const { base, scenario } = compare(data, row.start, 15, { turnPct });
      for (const k of LEGS) {
        const [r, t, l, u] = base.legs[k].cars,
          [R, T, L, U] = scenario.legs[k].cars;
        close(R + T + L, r + t + l);
        close(R + L, Math.min((1 + turnPct / 100) * (r + l), r + l + t));
        close(R * l, L * r);
        assert.equal(U, u);
        assert.ok(Math.min(R, T, L) >= 0);
        assert.deepEqual(base.legs[k].heavy, scenario.legs[k].heavy);
      }
    }
});
test("Never fills missing intervals or accepts invalid values", () => {
  for (const args of [
    ["08:15", 60],
    ["09:00", 15],
    ["17:15", 60],
    ["07:00", 0],
    ["07:00", "15"],
    ["07:00", 10],
    ...[{ shiftPct: -1 }, { turnPct: 101 }, { motorPct: NaN }, { bikesPct: 5 }].map((x) => [
      "07:00",
      60,
      x,
    ]),
  ])
    assert.throws(() => compare(data, ...args), RangeError);
});

test("November 2026 southbound left restriction isolates affected trips without inventing detours", () => {
  for (const [start, observed] of [
    ["07:00", 19],
    ["08:00", 31],
    ["16:00", 15],
    ["17:00", 29],
  ]) {
    for (const settings of [{}, { motorPct: 50, shiftPct: 20, turnPct: -25 }]) {
      const old = compare(data, start, 60, settings).scenario;
      const { base, scenario, unassigned } = compare(data, start, 60, { ...settings, noLeft: true });
      close(base.legs.N.motor[2], observed);
      close(scenario.totals.motor + unassigned, old.totals.motor);
      close(unassigned, old.legs.N.motor[2]);
      for (const row of scenario.intervals)
        for (const k of ["motor", "cars", "heavy", "buses", "articulated", "single"])
          assert.equal(row.legs.N[k][2], 0);
      for (const leg of ["W", "E", "S"]) assert.deepEqual(scenario.legs[leg], old.legs[leg]);
      for (const k of ["bikes", "peds"]) assert.deepEqual(scenario.legs.N[k], old.legs.N[k]);
    }
  }
  assert.throws(() => compare(data, "08:00", 60, { noLeft: "0" }), RangeError);
});

import { peopleRows } from "./scenario.mjs";
test("people estimates count buses once and follow scenario changes", () => {
  for (const start of ["07:00","08:00","16:00","17:00"]) {
    for (const minutes of [60, ...(start === "07:00" || start === "16:00" ? [120] : [])]) {
      for (const options of [{}, {shiftPct:30,motorPct:15,turnPct:-20,noLeft:true}]) {
        const {base, scenario} = compare(data,start,minutes,options);
        const [cars,bus,bikes,walk] = peopleRows(base,scenario);
        assert.equal(cars.counted + bus.counted,base.totals.motor);
        assert.equal(cars.people,Math.round(scenario.totals.motor - scenario.totals.buses));
        assert.equal(bus.people,Math.round(scenario.totals.buses)*(start < "12:00"?12:16));
        assert.equal(bikes.people,Math.round(scenario.totals.bikes));
        assert.equal(walk.people,base.totals.peds);
      }
    }
  }
});
