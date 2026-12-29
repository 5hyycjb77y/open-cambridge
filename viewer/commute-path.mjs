// Turns a route's street center lines into the line one traveler follows: a lane or a sidewalk,
// with rounded corners and a speed at every foot. A bike follows the simulated bikes' line.
// No drawing and no clock here. at(t) depends only on t, so a trip is the same at any rate.
// Positions are local feet, headings clockwise from north in radians, speeds ft/s.
// Offsets are feet to the right of travel. Like traffic/lanes.py they are measured from the
// City's road and sidewalk outlines. Which part of the road someone uses is an estimate.
import { route as bikeLine, wanted } from "../bikes/ride.mjs";
import { SPEED } from "./commute-route.mjs";
import { pavement } from "./take-wheel.mjs";

const { abs, atan2, ceil, cos, floor, hypot, max, min, PI, round, sin, sqrt } = Math;
const clamp = (v, a, b) => max(a, min(b, v));

// round: feet before a corner where the turn starts.
// ease: feet over which a change of offset is spread. grip: sideways ft/s². spin: radians a second.
const MODES = {
  walk: { round: 5, ease: 14, grip: 3, spin: 1.3, gain: 2.5, brake: 2.5 },
  bike: { round: 11, grip: 6, spin: 1.1, gain: 3, brake: 4.5 },
  drive: { round: 16, ease: 50, grip: 8, spin: 0.9, gain: 5.5, brake: 7 },
};
const REACH = 60; // feet searched for a road edge
const STATION = 20; // feet between measurements
const STEP = 5; // feet between points before smoothing
const FINE = 1.5; // feet between points of the finished path
const CORNER = 28 * (PI / 180); // sharper bends than this are corners
const BACK = 2.9; // radians. A sharper bend than this is turning back
const CROSS = 60; // feet a walker would go out of the way to avoid crossing a street
// The Red Line runs down the middle of this bridge, with a roadway on each side.
const KNOWN = { "Longfellow Bridge": { walk: 49, drive: 27 } };

// Lookups from Walk's outlines, in tenths of a foot. Each index is built when it is first needed.
// Footpaths are optional. They give a walker the riverside path where a road has no sidewalk.
export function createSurfaces({ roads = [], islands = [], walks = [], footpaths = [] }) {
  let road, island, walk;
  return {
    road: (x, y) => (road ??= pavement({ roads, islands }))(x, y),
    island: (x, y) => (island ??= pavement({ roads: islands, islands: [] }))(x, y),
    walk: (x, y) => (walk ??= pavement({ roads: [...walks, ...footpaths], islands: [] }))(x, y),
  };
}

// ---- measuring one spot on a street. (rx, ry) points to the right of travel.

// Feet from `first` to where the road ends in one direction, or REACH.
function edge(road, x, y, rx, ry, first, dir) {
  const on = (by) => road(x + rx * by, y + ry * by);
  let by = 0;
  while (by < REACH && on(first + dir * by)) by += 2;
  if (!by || by >= REACH) return min(by, REACH);
  return on(first + dir * (by - 1)) ? by - 0.5 : by - 1.5;
}

// The road on the far side of a median that starts at `from`: { start, wide }, or null.
function beyond(road, x, y, rx, ry, from, dir) {
  for (let gap = 1; gap < 17; gap++) {
    const start = from + dir * gap;
    if (road(x + rx * start, y + ry * start)) return { start, wide: edge(road, x, y, rx, ry, start, dir) };
  }
  return null;
}

// Where the road lies: { left, right, apart }, null when none is mapped here, or "open" in a crossing.
function carriageway(surfaces, x, y, rx, ry, oneWay, onFoot) {
  let first = null;
  for (let by = 0; by < 40 && first === null; by += 2) {
    if (surfaces.road(x + rx * by, y + ry * by)) first = by;
    else if (oneWay && by && surfaces.road(x - rx * by, y - ry * by)) first = -by;
  }
  if (first === null) return null;
  const right = edge(surfaces.road, x, y, rx, ry, first, 1), left = edge(surfaces.road, x, y, rx, ry, first, -1);
  if (right >= REACH || left >= REACH || right + left > 95) return "open";
  if (first && right + left < 9) return null;
  if (onFoot) {
    // Sidewalks are outside the whole road, medians and all.
    const ends = [first - left, first + right].map((end, i) => {
      for (let over; (over = beyond(surfaces.road, x, y, rx, ry, end, i ? 1 : -1))?.wide >= 9;) {
        const next = over.start + (i ? over.wide : -over.wide);
        if (over.wide >= REACH || abs(next) > 75) break;
        end = next;
      }
      return end;
    });
    return { left: ends[0], right: ends[1] };
  }
  // Some two-way center lines run just left of the median. Our side of the road is past it.
  if (!oneWay && !first && right < 12 && left >= 12) {
    const over = beyond(surfaces.road, x, y, rx, ry, right, 1);
    if (over?.wide >= REACH) return "open";
    if (over?.wide >= 12) return { left: over.start, right: over.start + over.wide, apart: true };
  }
  // Where the center line is on a median, only one side of the road is ours.
  const apart = first !== 0 || surfaces.island(x - rx * (left + 1.5), y - ry * (left + 1.5));
  return { left: first - left, right: first + right, apart };
}

// The lane of a car, from the rules in traffic/lanes.py so it matches the simulated traffic.
export function lane({ left, right, apart }, oneWay) {
  if (oneWay) return clamp((left + right) / 2, left + 3.5, max(left + 3.5, right - 3.5));
  if (apart && left > 0) return left + min(7, (right - left) / 2);
  let middle = 0, half = right;
  if (min(right, -left) < 10 && right - left >= 20) { middle = (left + right) / 2; half = (right - left) / 2; }
  const drive = half >= 17 ? half - 8 : half;
  return middle + clamp(drive / 2, 4.5, 7);
}

// The sidewalk on one side (1 right, -1 left), or null. Look `strip` feet past the curb:
// farther on main roads, which can have a wide verge, than where the next thing is a front yard.
function sidewalk(surfaces, x, y, rx, ry, way, side, strip) {
  const curb = way ? (side > 0 ? way.right : -way.left) : 4;
  const on = (by) => surfaces.walk(x + rx * side * by, y + ry * side * by);
  for (let by = max(1, curb - 1); by < curb + (way ? strip : 36); by += 1.5) {
    if (!on(by)) continue;
    let end = by;
    while (end < by + 16 && on(end + 1.5)) end += 1.5;
    // The middle of the sidewalk, or six feet in where it widens into a plaza.
    if (end - by >= 2.5) return by + min(6, (end - by) / 2);
    by = end;
  }
  return null;
}

function median(list) {
  const s = [...list].sort((a, b) => a - b);
  return s[s.length >> 1];
}

// Measured offsets along one leg as [feet along, offset]. Empty when the leg says nothing.
function measure(leg, mode, surfaces, side) {
  if (leg.footOnly) return { spots: [[leg.feet / 2, 0]], missing: 0 };
  const known = KNOWN[leg.street]?.[mode];
  if (known !== undefined) return { spots: [[leg.feet / 2, known * side]], missing: 0 };
  const usual = mode === "walk" ? (leg.class === 0 ? 17 : 24) * side : leg.oneWay ? 0 : 6;
  if (!surfaces) return { spots: [[leg.feet / 2, usual]], missing: 0 };
  const spots = [], seen = [], away = min(0.3 * leg.feet, 30), count = max(1, round((leg.feet - 2 * away) / STATION));
  let bare = 0, blank = 0;
  for (let i = 0; i < count; i++) {
    const d = away + ((leg.feet - 2 * away) * (i + 0.5)) / count, { x, y, rx, ry } = leg.sample(d);
    leg.ways ??= [];
    const way = (leg.ways[i] ??= { found: carriageway(surfaces, x, y, rx, ry, !!leg.oneWay, mode === "walk") }).found;
    if (way === "open") continue;
    if (mode === "walk") {
      const by = sidewalk(surfaces, x, y, rx, ry, way, side, [14, 40, 24][leg.class] ?? 14);
      if (by === null) bare++;
      // Without a sidewalk, walk at the edge of a narrow road, or on the verge of one wide enough for parking.
      const curb = way && (side > 0 ? way.right : -way.left), verge = way ? max(2, curb < 11 ? curb - 2.5 : curb + 3) * side : usual;
      seen.push([d, by === null ? verge : by * side, by !== null]);
    } else if (way) spots.push([d, lane(way, !!leg.oneWay)]);
    else blank++;
  }
  // A gap of a station or two in the sidewalk is a driveway, so keep the line of the sidewalk around it.
  seen.forEach(([d, by, mapped], i) => { if (mapped || !seen.slice(max(0, i - 2), i + 3).some((s) => s[2])) spots.push([d, by]); });
  const missing = seen.length ? bare / seen.length : 0;
  if (!spots.length && blank) spots.push([leg.feet / 2, usual]);
  // A driveway, bump-out or parking bay should not pull the line sideways.
  return { spots: spots.map(([d], i) => [d, median(spots.slice(max(0, i - 2), i + 3).map((s) => s[1]))]), missing };
}

// ---- the route's center line

// Legs without doubled points, each able to give a point and the direction to its right.
function streets(route) {
  const legs = [];
  let last = null;
  for (const leg of route.legs) {
    const points = [];
    for (const [x, y] of leg.points) {
      const p = points.at(-1) ?? last;
      if (Number.isFinite(x + y) && !(p && hypot(x - p[0], y - p[1]) < 0.1)) {
        if (!points.length && last) points.push(last); // streets that meet a little apart
        points.push([x, y]);
      }
    }
    if (points.length < 2) { last ??= points[0] ?? null; continue; }
    last = points.at(-1);
    const along = [0];
    for (let i = 1; i < points.length; i++) along.push(along[i - 1] + hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const feet = along.at(-1), sample = (d) => {
      const a = pointAt(points, along, d - 6), b = pointAt(points, along, d + 6), [x, y] = pointAt(points, along, d), size = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x, y, rx: (b[1] - a[1]) / size, ry: -(b[0] - a[0]) / size };
    };
    legs.push({ street: leg.street ?? "", class: +(leg.class ?? 0), footOnly: leg.footOnly, oneWay: leg.oneWay, points, along, feet, sample });
  }
  return legs;
}

function find(at, d) {
  let low = 0, high = at.length - 1;
  while (high > low + 1) { const mid = (low + high) >> 1; if (at[mid] > d) high = mid; else low = mid; }
  return low;
}

function pointAt(points, at, d) {
  const i = find(at, d), a = points[i], b = points[i + 1] ?? a, t = clamp((d - at[i]) / (at[i + 1] - at[i] || 1), 0, 1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

const turned = (a, b) => { const d = (b - a) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
const toward = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);

// Which side of each street to walk on. Crossing costs a little, missing sidewalk costs its length,
// so a walker stays on one side through a turn and does not zigzag.
function sides(legs, measured, turns) {
  const cost = [], from = [];
  legs.forEach((leg, i) => {
    const here = [1, -1].map((side, s) => measured[i][s].missing * leg.feet * 1.5 + (side < 0 ? 1 : 0));
    if (!i) { cost.push(here); return; }
    const turn = turns[i - 1], straight = abs(turn) < CORNER;
    const pick = here.map((c, to) => {
      const options = [0, 1].map((was) => {
        // The inside of a turn crosses nothing. The outside crosses both streets.
        const inside = turn > 0 ? 0 : 1;
        const crossings = straight ? (was === to ? 0 : 1.5) : was !== to ? 1 : was === inside ? 0 : 2;
        return cost[i - 1][was] + crossings * CROSS;
      });
      const was = options[0] <= options[1] ? 0 : 1;
      return { was, cost: c + options[was] };
    });
    cost.push(pick.map((p) => p.cost));
    from.push(pick.map((p) => p.was));
  });
  let s = cost.at(-1)[0] <= cost.at(-1)[1] ? 0 : 1;
  const out = [s];
  for (let i = from.length - 1; i >= 0; i--) out.unshift((s = from[i][s]));
  return out;
}

// ---- joining the pieces

function meet(a, b, c, d) {
  const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], cross = ux * vy - uy * vx;
  if (abs(cross) < 1e-9) return null;
  const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / cross, s = ((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) / cross;
  return { t, s, x: a[0] + ux * t, y: a[1] + uy * t };
}

const extend = (p, q, feet) => { const size = hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / size) * feet, p[1] + ((p[1] - q[1]) / size) * feet, p[2]]; };

// Bring two pieces together where their lines cross: short of the corner on the inside of a turn,
// beyond it on the outside. Returns "before" or "after" when that piece is too short to reach.
function corner(a, b) {
  const wide = max(a.wide, b.wide), far = 2.4 * wide + 12, look = ceil((4 * wide + 40) / STEP);
  const A = [...a.points, extend(a.points.at(-1), a.points.at(-2), far)], B = [extend(b.points[0], b.points[1], far), ...b.points];
  const p = a.points.at(-1), q = b.points[0], turn = abs(turned(toward(a.points.at(-2), p), toward(q, b.points[1])));
  let best = null;
  if (turn < BACK) for (let i = A.length - 2; i >= max(0, A.length - 2 - look); i--) for (let j = 0; j < min(B.length - 1, look + 1); j++) {
    const m = meet(A[i], A[i + 1], B[j], B[j + 1]);
    if (!m || m.t < 0 || m.t > 1 || m.s < 0 || m.s > 1) continue;
    const score = abs(A.length - 2 - i) + abs(j);
    if (!best || score < best.score) best = { score, i, j, x: m.x, y: m.y };
  }
  if (best) {
    a.points = [...A.slice(0, best.i + 1), [best.x, best.y, A[best.i][2]]];
    b.points = [[best.x, best.y, B[best.j + 1][2]], ...B.slice(best.j + 1)];
    return null;
  }
  if (turn < 2.3) {
    const m = meet(a.points.at(a.feet < far ? 0 : -6) ?? a.points[0], p, q, b.points[b.feet < far ? b.points.length - 1 : 5] ?? b.points.at(-1));
    if (m?.t < 0 && a.feet < far) return "before";
    if (m?.s > 1 && b.feet < far) return "after";
  }
  // Turning back: go a little past the end and around.
  if (turn > 1.9 && hypot(p[0] - q[0], p[1] - q[1]) > 4) {
    a.points.push(extend(p, a.points.at(-2), min(12, wide)));
    b.points.unshift(extend(q, b.points[1], min(12, wide)));
  }
  return null;
}

// The part of a line before its nearest place to a point.
function upTo(points, [x, y]) {
  let best = Infinity, out = points;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay, d] = points[i - 1], [bx, by] = points[i], t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1), 0.05, 1);
    const p = [ax + (bx - ax) * t, ay + (by - ay) * t, d], far = hypot(p[0] - x, p[1] - y);
    if (far < best) { best = far; out = [...points.slice(0, i), p]; }
  }
  return out;
}

// Cut out small loops, where a line set to the inside of a tight bend crosses itself, but not
// where the route turned back in between.
function unloop(points, turnedBack) {
  const out = [];
  for (const p of points) {
    const q = out.at(-1);
    if (!q) { out.push(p); continue; }
    if (hypot(p[0] - q[0], p[1] - q[1]) < 0.05) continue;
    const x0 = min(p[0], q[0]), x1 = max(p[0], q[0]), y0 = min(p[1], q[1]), y1 = max(p[1], q[1]);
    for (let i = out.length - 3; i >= max(0, out.length - 24); i--) {
      const a = out[i], b = out[i + 1];
      if (turnedBack?.(a, p)) break;
      if (max(a[0], b[0]) < x0 || min(a[0], b[0]) > x1 || max(a[1], b[1]) < y0 || min(a[1], b[1]) > y1) continue;
      const m = meet(a, b, q, p);
      if (!m || m.t < 0 || m.t > 1 || m.s < 0 || m.s > 1) continue;
      out.length = i + 1;
      out.push([m.x, m.y, p[2]]);
      break;
    }
    out.push(p);
  }
  return out;
}

// Average each point with the line `reach` feet either way. This rounds corners and leaves straights alone.
function soften(xs, ys, reach) {
  const n = xs.length, sx = new Float64Array(n + 1), sy = new Float64Array(n + 1), w = reach / FINE;
  for (let i = 0; i < n; i++) { sx[i + 1] = sx[i] + xs[i]; sy[i + 1] = sy[i] + ys[i]; }
  const sum = (s, v, p) => { const i = clamp(floor(p), 0, n - 1); return s[i] + (p - i) * v[i]; };
  const ox = new Float64Array(n), oy = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const r = min(w, i, n - 1 - i), low = i + 0.5 - r - 0.5, high = i + 0.5 + r + 0.5;
    ox[i] = (sum(sx, xs, high) - sum(sx, xs, low)) / (high - low);
    oy[i] = (sum(sy, ys, high) - sum(sy, ys, low)) / (high - low);
  }
  return [ox, oy];
}

// A line of [x, y, where] points, `at` feet along it, with its corners rounded.
function smooth(raw, at, rule) {
  const n = max(2, round(at.at(-1) / FINE) + 1), xs = new Float64Array(n), ys = new Float64Array(n), where = new Float64Array(n);
  for (let i = 0, k = 0; i < n; i++) {
    const d = (at.at(-1) * i) / (n - 1);
    while (k < raw.length - 2 && at[k + 1] < d) k++;
    const t = (d - at[k]) / (at[k + 1] - at[k] || 1), a = raw[k], b = raw[k + 1];
    xs[i] = a[0] + (b[0] - a[0]) * t; ys[i] = a[1] + (b[1] - a[1]) * t; where[i] = a[2] + (b[2] - a[2]) * t;
  }
  // The second pass eases into and out of each turn.
  const [x, y] = soften(...soften(xs, ys, rule.round), rule.round / 3);
  // Remove samples that pile up at a stop. Compact in place, keeping
  // both endpoints if the entire line fits within a quarter foot.
  let keep = 1;
  for (let i = 1; i < n; i++) {
    const gap = hypot(x[i] - x[keep - 1], y[i] - y[keep - 1]);
    if (gap > 0.25 || (keep === 1 && i === n - 1)) {
      if (i !== keep) {
        x[keep] = x[i];
        y[keep] = y[i];
        where[keep] = where[i];
      }
      keep++;
    }
  }
  return { x: x.subarray(0, keep), y: y.subarray(0, keep), where: where.subarray(0, keep) };
}

// ---- the path

// A bike rides the line that simulated bikes ride (bikes/ride.mjs), so both keep to the bike lanes.
// city comes from read() in bikes/model.mjs, and paths from lanes() in bikes/ride.mjs.
export function bikePath({ legs }, city, paths, { inside } = {}) {
  const linkOf = ({ edge, reversed }) => city.links.findIndex((l) => l.line === edge && l.way === (reversed ? -1 : 1));
  const trip = { links: legs.map(linkOf), ends: [] };
  let feet = 0;
  for (const { edge } of legs) trip.ends.push(feet += city.lines[edge].length);
  const line = bikeLine(city, paths, trip), last = legs.at(-1);
  // A trip starts and ends partway along a street.
  const from = wanted(trip, line, legs[0].from), to = wanted(trip, line, (trip.ends.at(-2) ?? 0) + last.from + last.feet);
  const at = [0, ...line.at.map((d) => d - from).filter((d) => d > 0 && d < to - from), to - from];
  const raw = at.map((d) => [...pointAt(line.points, line.at, from + d), from + d]);
  const made = smooth(raw, at, MODES.bike), ends = [0, ...line.ends];
  if (inside) clearBikeWalls(made, legs, city, ends, inside);
  return timed(made, legs, ends.slice(0, -1), line.length, "bike");
}

// A modeled lane offset can put a rider through a building on a narrow street.
// Ease back toward the mapped street at those points only. A centerline that
// itself goes under a building (for example a passage) is not a safe correction.
function clearBikeWalls({ x, y, where }, legs, city, ends, inside) {
  function center(d) {
    const k = find(ends, d), { edge, reversed } = legs[k], street = city.lines[edge];
    const t = (d - ends[k]) / (ends[k + 1] - ends[k] || 1);
    return pointAt(street.points, street.along, street.length * (reversed ? 1 - t : t));
  }
  // Stay on the mapped line for 30 feet on either side, then taper for
  // another 30. Otherwise a row of buildings can make the rider slalom.
  const reach = 60;
  for (let pass = 0; pass < 4; pass++) {
    let weight;
    for (let i = 0; i < x.length; i++) {
      if (!inside(x[i], y[i]) || inside(...center(where[i]))) continue;
      weight ??= new Float64Array(x.length);
      for (let j = find(where, where[i] - reach); j < x.length && where[j] <= where[i] + reach; j++) {
        const t = clamp(2 * (1 - abs(where[j] - where[i]) / reach), 0, 1);
        weight[j] = max(weight[j], t * t * (3 - 2 * t));
      }
    }
    if (!weight) return;
    for (let i = 0; i < x.length; i++) if (weight[i]) {
      const [a, b] = center(where[i]);
      x[i] += (a - x[i]) * weight[i];
      y[i] += (b - y[i]) * weight[i];
    }
  }
}

export function buildPath(route, { surfaces = null, inside = null } = {}) {
  const mode = MODES[route.mode] ? route.mode : "walk", rule = MODES[mode], legs = streets(route);
  if (!legs.length) return still(route);
  const starts = [], line = [], along = [];
  let total = 0;
  for (const leg of legs) {
    starts.push(total);
    leg.points.forEach((p, i) => { if (i || !line.length) { line.push(p); along.push(total + leg.along[i]); } });
    total += leg.feet;
  }
  const center = (d) => pointAt(line, along, d);
  const bend = (d) => turned(toward(center(max(0, d - 10)), center(d)), toward(center(d), center(min(total, d + 10))));

  // Corners split the route into pieces that each follow one gentle line.
  const cuts = [];
  for (let i = 1; i < line.length - 1; i++) {
    const sharp = abs(bend(along[i])), before = cuts.at(-1);
    if (sharp < CORNER || along[i] < 1 || total - along[i] < 1) continue;
    if (before && along[i] - before.d < 10) { if (sharp > before.sharp) Object.assign(before, { d: along[i], sharp }); } else cuts.push({ d: along[i], sharp });
  }

  // Offsets, and for walkers the side of each street.
  let offsets, chosen = null;
  if (mode === "walk") {
    const both = legs.map((leg) => [measure(leg, mode, surfaces, 1), measure(leg, mode, surfaces, -1)]);
    chosen = sides(legs, both, legs.slice(1).map((_, i) => bend(starts[i + 1])));
    offsets = both.map((m, i) => m[chosen[i]].spots);
    // Cross to the other side just before a corner, not in the middle of it.
    for (let i = 1; i < legs.length; i++) {
      if (chosen[i] === chosen[i - 1] || cuts.some((c) => abs(c.d - starts[i]) < 10)) continue;
      const back = cuts.findLast((c) => !c.swap && c.d < starts[i])?.d ?? 0;
      cuts.push({ d: max(starts[i] - min(26, 0.4 * legs[i - 1].feet), (back + starts[i]) / 2), swap: true, node: starts[i] });
    }
    cuts.sort((a, b) => a.d - b.d);
  } else offsets = legs.map((leg) => measure(leg, mode, surfaces, 1).spots);

  // Most routes have no U-turns. Only those bends can protect a shared
  // stretch of sidewalk when removing small loops.
  const reversals = cuts.filter((c) => c.sharp > BACK).map((c) => c.d);
  const pieces = [];
  for (let i = 0; i <= cuts.length; i++) {
    const from = i ? cuts[i - 1].d : 0, to = cuts[i]?.d ?? total;
    if (to - from < 0.5) continue;
    pieces.push(piece(from, to, cuts[i - 1]));
  }

  if (!pieces.length) return still(route);

  // One stretch between corners: center points, directions to the right, and eased offsets.
  function piece(from, to, cut) {
    const count = max(1, ceil((to - from) / STEP)), base = [], right = [], spots = [];
    // The few feet between crossing over and the corner belong to the next street's side.
    const begin = cut?.swap ? min(cut.node, to - 0.1) : from, at = (j) => from + ((to - from) * j) / count;
    const shared = legs.map((leg, i) => min(to, starts[i] + leg.feet) - max(begin, starts[i])), most = shared.indexOf(max(...shared));
    legs.forEach((leg, i) => {
      if (i !== most && (shared[i] < min(12, 0.6 * leg.feet) || (chosen && chosen[i] !== chosen[most]))) return;
      for (const [d, by] of offsets[i]) spots.push([starts[i] + d, by]);
    });
    if (!spots.length) spots.push([from, mode === "walk" ? (chosen[most] ? -17 : 17) : legs[most].oneWay ? 0 : 6]);
    const raw = new Float64Array(count + 1), eased = new Float64Array(count + 1), width = ceil(rule.ease / STEP);
    for (let j = 0, k = 0; j <= count; j++) {
      const d = at(j), a = center(max(from, d - 7)), b = center(min(to, d + 7)), size = hypot(b[0] - a[0], b[1] - a[1]) || 1;
      base.push(center(d));
      right.push([(b[1] - a[1]) / size, -(b[0] - a[0]) / size]);
      while (k < spots.length - 1 && spots[k + 1][0] <= d) k++;
      const s = spots[k], e = spots[k + 1];
      raw[j] = !e || d <= s[0] ? s[1] : s[1] + ((e[1] - s[1]) * (d - s[0])) / (e[0] - s[0] || 1);
    }
    for (let j = 0; j <= count; j++) {
      let sum = 0, weight = 0;
      for (let k = max(0, j - width); k <= min(count, j + width); k++) { const w = 1 + width - abs(k - j); sum += raw[k] * w; weight += w; }
      eased[j] = sum / weight;
    }
    let narrowed = false;
    for (let j = 0; j <= count; j++) { const by = clear(base[j], right[j], eased[j]); if (by !== eased[j]) { eased[j] = by; narrowed = true; } }
    // Lead into and out of a narrowed spot gradually.
    const near = (j, k) => { const most = abs(eased[k]) + STEP * 0.3; if (abs(eased[j]) > most) eased[j] = Math.sign(eased[j]) * most; };
    if (narrowed) { for (let j = 1; j <= count; j++) near(j, j - 1); for (let j = count - 1; j >= 0; j--) near(j, j + 1); }
    return { from, to, at, count, base, right, eased, swap: !!cut?.swap };
  }

  // Nearer the street where the line would go into a building, or over a curb on wheels.
  function clear(p, r, by) {
    const wheels = mode !== "walk" && surfaces?.road(p[0], p[1]), side = Math.sign(by);
    const ok = (o) => { const x = p[0] + r[0] * o, y = p[1] + r[1] * o; return !inside?.(x, y) && (!wheels || surfaces.road(x, y)); };
    if ((ok(by) && ok(by + side * 1.5)) || !ok(0)) return by;
    for (let o = abs(by) - 1; o > 0; o--) if (ok(o * side) && ok((o + 1.5) * side)) return o * side;
    return 0;
  }

  let made, squeeze = 0;
  for (; ; squeeze++) {
    made = trace();
    if (!inside || squeeze > 7 || !pull(made)) break;
  }

  function trace() {
    const done = [];
    for (const s of pieces) {
      const points = s.base.map((p, j) => [p[0] + s.right[j][0] * s.eased[j], p[1] + s.right[j][1] * s.eased[j], s.at(j)]);
      let next = { points: unloop(points), wide: s.eased.reduce((m, v) => max(m, abs(v)), 0), feet: s.to - s.from, swap: s.swap };
      if (next.points.length < 2) next.points = [points[0], points.at(-1)];
      while (next && done.length && !next.swap) {
        const short = corner(done.at(-1), next);
        if (short === "after") {
          if (s === pieces.at(-1)) done.at(-1).points = upTo(done.at(-1).points, next.points.at(-1));
          next = null;
        } else if (short === "before") {
          const gone = done.pop();
          if (!done.length) next.points = upTo(next.points.reverse(), gone.points[0]).reverse();
        } else break;
      }
      if (next) done.push(next);
    }
    const raw = unloop(unspike(done.flatMap((d) => d.points)), reversals.length ? turnedBack : null);
    if (raw.length < 2) raw.push([raw[0][0], raw[0][1] + 0.1, raw[0][2]]);
    const at = [0];
    for (let i = 1; i < raw.length; i++) at.push(at[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    return smooth(raw, at, rule);
  }

  // Does the route turn back on itself between two points of the line? Then the way out and the way
  // back share a sidewalk, and both are kept.
  function turnedBack(a, b) {
    for (const d of reversals) if (a[2] < d && d < b[2]) return true;
    return false;
  }

  // Drop points that double back where the street itself does not.
  function unspike(points) {
    const out = [];
    for (const p of points) {
      while (out.length > 1 && !turnedBack(out.at(-1), p)) {
        const a = out.at(-2), b = out.at(-1);
        if (hypot(p[0] - b[0], p[1] - b[1]) > 0.05) {
          if (abs(turned(toward(a, b), toward(b, p))) < 1.9) break;
          const d = b[2];
          if (abs(turned(toward(center(max(0, d - 30)), center(max(0, d - 15))), toward(center(min(total, d + 15)), center(min(total, d + 30))))) > 1.7) break;
        }
        out.pop();
      }
      out.push(p);
    }
    return out;
  }

  // Narrow the offset beside any point still in a building. True when something moved.
  function pull({ x, y, where }) {
    let moved = false;
    const shrink = new Map();
    for (let i = 0; i < x.length; i++) {
      if (!inside(x[i], y[i]) || inside(...center(where[i]))) continue;
      for (const s of pieces) if (where[i] >= s.from - 20 && where[i] <= s.to + 20) {
        const j = round(((where[i] - s.from) / (s.to - s.from)) * s.count);
        for (let k = max(0, j - 4); k <= min(s.count, j + 4); k++) shrink.set(s, (shrink.get(s) ?? new Set()).add(k));
      }
    }
    for (const [s, set] of shrink) for (const k of set) if (abs(s.eased[k]) > 0.2) { s.eased[k] *= squeeze > 5 ? 0 : 0.7; moved = true; }
    return moved;
  }

  return timed(made, legs, starts, total, mode);
}

// Distances, headings and speeds for a finished line.
function timed({ x, y, where }, legs, starts, total, mode) {
  const rule = MODES[mode];
  const n = x.length, D = new Float64Array(n), H = new Float64Array(n), V = new Float64Array(n), T = new Float64Array(n), leg = new Uint16Array(n);
  for (let i = 1; i < n; i++) D[i] = D[i - 1] + hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
  const ends = starts.concat(total);
  for (let i = 0; i < n; i++) {
    leg[i] = min(legs.length - 1, find(ends, where[i]));
    const a = max(0, i - 1), b = min(n - 1, i + 1), still = D[b] - D[a] < 1e-6;
    const h = still ? H[i - 1] ?? 0 : atan2(x[b] - x[a], y[b] - y[a]);
    H[i] = i ? H[i - 1] + turned(H[i - 1], h) : h; // unwound, so nothing jumps at south
  }
  for (let i = 0; i < n; i++) V[i] = SPEED[mode][legs[leg[i]].class] ?? SPEED[mode][0] ?? SPEED[mode];
  for (let i = 1; i < n; i++) {
    const step = D[i] - D[i - 1], curve = abs(H[i] - H[i - 1]) / (step || 1e-6);
    const top = curve ? min(sqrt(rule.grip / curve), rule.spin / curve) : Infinity;
    V[i] = min(V[i], max(0.03, top)); V[i - 1] = min(V[i - 1], max(0.03, top));
  }
  V[0] = V[n - 1] = 0;
  for (let i = 1; i < n; i++) V[i] = min(V[i], sqrt(V[i - 1] ** 2 + 2 * rule.gain * (D[i] - D[i - 1])));
  for (let i = n - 2; i >= 0; i--) V[i] = min(V[i], sqrt(V[i + 1] ** 2 + 2 * rule.brake * (D[i + 1] - D[i])));
  for (let i = 1; i < n; i++) { const step = D[i] - D[i - 1]; T[i] = T[i - 1] + (step ? (2 * step) / max(0.02, V[i] + V[i - 1]) : 0); }
  const length = D[n - 1], duration = T[n - 1], points = Array.from(x, (v, i) => [v, y[i]]);

  function spot(t) {
    const i = min(n - 2, find(T, t)), span = T[i + 1] - T[i], s = clamp(t - T[i], 0, span), gain = span ? (V[i + 1] - V[i]) / span : 0;
    const gone = min(D[i + 1] - D[i], V[i] * s + (gain * s * s) / 2);
    return { i, d: D[i] + gone, f: D[i + 1] > D[i] ? gone / (D[i + 1] - D[i]) : 0, speed: max(0, V[i] + gain * s) };
  }
  return {
    length, duration, points,
    distanceAt: (t) => spot(clamp(t, 0, duration)).d,
    at(t) {
      t = clamp(+t || 0, 0, duration);
      const { i, d, f, speed } = spot(t), h = H[i] + (H[i + 1] - H[i]) * f;
      return {
        x: x[i] + (x[i + 1] - x[i]) * f, y: y[i] + (y[i + 1] - y[i]) * f,
        heading: atan2(sin(h), cos(h)), speed, street: legs[leg[f < 0.5 ? i : i + 1]].street, d, done: t >= duration,
      };
    },
  };
}

// A route with no length: stand at its start.
function still(route) {
  const [x, y] = route.start ?? route.legs?.[0]?.points?.[0] ?? [0, 0], street = route.legs?.[0]?.street ?? "";
  return { length: 0, duration: 0, points: [[x, y]], distanceAt: () => 0, at: () => ({ x, y, heading: 0, speed: 0, street, d: 0, done: true }) };
}
