// Expected movement counts, not a traffic forecast. See COUNTS.md.
export const LEGS = Object.freeze(["N", "E", "S", "W"]);
const modes = ["motor", "cars", "heavy", "buses", "single", "articulated", "bikes", "peds"];
const series = (keys, f) => Object.fromEntries(keys.map((k) => [k, f(k)]));
const sum = (a) => a.reduce((v, n) => v + n, 0);
const add = (arrays) => arrays[0].map((_, i) => sum(arrays.map((a) => a[i])));
function describe(legs) {
  const all = series(modes, (k) => add(LEGS.map((d) => legs[d][k])));
  const [right, through, left, u] = all.motor;
  const bikeRoad = sum(all.bikes.slice(0, 4)),
    bikeCross = sum(all.bikes.slice(4));
  return { ...series(modes, (k) => sum(all[k])), bikeRoad, bikeCross, right, through, left, u };
}
function mapLegs(fn) {
  return series(LEGS, (d) => series(modes, (k) => fn(d, k)));
}
function bundle(intervals) {
  const legs = mapLegs((d, k) => add(intervals.map((r) => r.legs[d][k])));
  return {
    start: intervals[0].start,
    minutes: intervals.length * 15,
    legs,
    totals: describe(legs),
    intervals,
  };
}
function difference(x, y) {
  const legs = mapLegs((d, k) => x.legs[d][k].map((n, i) => n - y.legs[d][k][i]));
  return { start: x.start, legs, totals: describe(legs) };
}
function parameters(input) {
  const args = { noLeft: false, motorPct: 0, bikePct: 0, shiftPct: 0, turnPct: 0 };
  for (const [k, v] of Object.entries(input)) {
    if (!Object.hasOwn(args, k)) throw new RangeError("Unknown scenario parameter " + k);
    if (k === "noLeft") {
      if (typeof v !== "boolean") throw new RangeError("noLeft must be true or false");
      args.noLeft = v;
      continue;
    }
    if (!Number.isFinite(v) || v < (k === "shiftPct" ? 0 : -100) || v > 100)
      throw new RangeError("Invalid percent for " + k);
    args[k] = v;
  }
  return args;
}
function change(leg, { motorPct, bikePct, shiftPct, turnPct }, through) {
  const motor = 1 + motorPct / 100;
  const bikes = leg.bikes.map((n) => n * (1 + bikePct / 100));
  const cars = leg.cars.map((n, i) => {
    const before = n * motor;
    const shifted = i < 3 ? (before * shiftPct) / 100 : 0;
    bikes[i] += shifted;
    return before - shifted;
  });
  // Adjust car turns relative to remaining turns. Keep L:R, volume and U-turns fixed.
  const turns = cars[0] + cars[2];
  if (through && turns > 0 && turnPct !== 0) {
    const inc = Math.min(cars[1], (turns * turnPct) / 100);
    const ratio = 1 + inc / turns;
    cars[0] *= ratio;
    cars[2] *= ratio;
    cars[1] -= inc;
  }
  const trucks = series(["buses", "single", "articulated"], (k) => leg[k].map((n) => n * motor));
  const heavy = add(Object.values(trucks));
  return { motor: add([cars, heavy]), cars, heavy, ...trucks, bikes, peds: leg.peds.slice() };
}
function time(t) {
  if (typeof t !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t))
    throw new RangeError("Expected local HH:MM");
  return Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
}
export function compareHour(start, movements, options) {
  const settings = parameters(options);
  const bundleHour = (adjust) => {
    const legs = series(LEGS, (d) => {
      const cars = Array(4).fill(0);
      for (const turn of movements)
        if (turn.from === d && !turn.held) cars[turn.move] += turn.count;
      const empty = [0, 0, 0, 0];
      return change({ cars, bikes: empty, peds: [], buses: empty, single: empty, articulated: empty },
        adjust, cars[1] > 0);
    });
    const row = { start, legs, totals: describe(legs) };
    return { ...row, minutes: 60, intervalMinutes: 60, intervals: [row] };
  };
  return { base: bundleHour(parameters({})), scenario: bundleHour(settings) };
}
/** Compare a complete contiguous observation window. All percentages are relative. */
export function compare(data, start = "08:00", minutes = 60, options = {}) {
  const settings = parameters(options);
  const begin = time(start),
    n = minutes / 15;
  const i = data.intervals.findIndex((r) => r.start === start);
  if (i < 0 || !Number.isInteger(n) || n < 1 || n > 8 || typeof minutes !== "number")
    throw new RangeError("Choose 15–120 minutes of observed data in 15-minute steps");
  const rows = data.intervals.slice(i, i + n);
  if (rows.length !== n || rows.some((r, j) => time(r.start) !== begin + j * 15))
    throw new RangeError("Observation window crosses an uncounted interval");
  let unassigned = 0;
  const modified = rows.map((r) => {
    const legs = series(LEGS, (d) => {
      const through = data.reportedMovements?.[d]?.includes("through") ?? !data.absentMovements?.[d]?.includes(1);
      return change(r.legs[d], settings, through);
    });
    // The November 2026 restriction affects motor traffic entering from the north.
    // Retain displaced trips separately. An intersection count gives no alternate route.
    if (settings.noLeft) {
      unassigned += legs.N.motor[2];
      for (const k of ["motor", "cars", "heavy", "single", "articulated", "buses"]) legs.N[k][2] = 0;
    }
    return { start: r.start, legs, totals: describe(legs) };
  });
  return {
    unassigned,
    base: bundle(rows),
    scenario: bundle(modified),
    delta: bundle(modified.map((x, j) => difference(x, rows[j]))),
  };
}

// Use disjoint modes. The raw motor total already includes buses.
// See walk/COUNTS.md for the source stops and the two occupancy proxies.
export function peopleRows(base, scenario) {
  const busOccupants = (Number(base.start.slice(0, 2)) < 12 ? 11 : 15) + 1;
  return [
    ["Cars & trucks", "#43677d", t => t.motor - t.buses, 1],
    ["Buses", "#874f61", t => t.buses, busOccupants],
    ["Bikes", "#176e7b", t => t.bikes, 1],
    ["Pedestrians", "#be7145", t => t.peds, 1],
  ].map(([name, color, count, occupancy]) => {
    const whatIf = Math.round(count(scenario.totals));
    return { name, color, counted: count(base.totals), whatIf, people: whatIf * occupancy };
  });
}
