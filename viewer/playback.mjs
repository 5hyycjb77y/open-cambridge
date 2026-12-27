// A repeatable illustration of counted movements. Timing, queues, paths and speeds are hypothetical.
// Positions in local feet, x east and y north. One tick is 1/20 of a simulated second.
import { hampshire, axis, eastWest, point, sign } from "./junctions.mjs";

const LEGS = "NESW";
const CLASSES = {
  cars: "car",
  buses: "bus",
  single: "truck",
  articulated: "articulated",
  bikes: "bike",
  peds: "ped",
};
const SIZES = {
  car: [15.5, 6.15],
  bus: [40, 8.5],
  truck: [25, 8.25],
  articulated: [55, 8.5],
  bike: [6, 2.1],
  ped: [1.8, 2],
};
const TICK = 0.05;
const clamp = (x, lo, hi) => Math.min(Math.max(lo, x), hi);
const mix = (a, b, t) => a + (b - a) * t;
const mod = (a, m) => ((a % m) + m) % m;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const shift = (a, v, s) => [a[0] + v[0] * s, a[1] + v[1] * s];
const scale = (v, s) => [v[0] * s, v[1] * s];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const direction = (site, d) => scale(axis(site, d), sign(d));
export const exitLeg = (leg, move) => LEGS[mod(LEGS.indexOf(leg) - 1 - move, 4)];

export function signalAt(seconds, site = hampshire) {
  const t = mod(seconds, site.phases.at(-1)[0]);
  for (const [end, phase] of site.phases)
    if (t < end) return { phase, remaining: end - t };
}

// Stable seeded shuffle and spacing within each source interval. Individual timestamps are unknown.
function randomizer(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function laneFor(site, leg, move, kind) {
  if (move >= 4) return leg + "cross" + move;
  if (kind === "bike") return leg + "bike";
  return leg + (leg === site.rightPocket && move === 0 ? "right" : "motor");
}
/** All attempted arrivals, each with a time in simulated seconds from window start. */
export function demandEvents(result, seed = 42, site = hampshire) {
  const rng = randomizer(seed),
    interval = (result.intervalMinutes ?? 15) * 60,
    events = [];
  result.intervals.forEach((row, i) => {
    const lanes = new Map();
    for (const [key, kind] of Object.entries(CLASSES)) {
      const cells = [];
      for (const leg of LEGS)
        row.legs[leg][key].forEach((v, move) => {
          if (!Number.isFinite(v) || v < 0) throw new RangeError("Invalid demand");
          if (v > 0)
            cells.push({
              leg,
              move,
              kind,
              lane: laneFor(site, leg, move, kind),
              count: Math.floor(v),
              frac: v % 1,
            });
        });
      // Largest remainder within each class and interval. Exact for all source counts.
      let extra = Math.round(cells.reduce((s, c) => s + c.frac, 0));
      cells.sort((a, b) => b.frac - a.frac);
      for (const c of cells) {
        const n = c.count + (extra-- > 0 ? 1 : 0);
        if (!lanes.has(c.lane)) lanes.set(c.lane, []);
        const lane = lanes.get(c.lane);
        for (let j = 0; j < n; j++) lane.push(c);
      }
    }
    for (const lane of lanes.values()) {
      for (let k = lane.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [lane[j], lane[k]] = [lane[k], lane[j]];
      }
      const offset = rng();
      lane.forEach(({ leg, move, kind, lane: laneId }, j) => {
        const time = i * interval + mod((j + offset + (rng() - 0.5) * 0.72) / lane.length, 1) * interval;
        events.push({ leg, move, kind, lane: laneId, time });
      });
    }
  });
  return events.sort((a, b) => a.time - b.time);
}

// s along positive axis, t to its left. These paths approximate the surveyed marking bands.
function lanePoint(site, d, r, inbound, bike, right) {
  const s = sign(d) * r;
  return point(site, d, s, site.offset(d, s, inbound, bike, right));
}
function crossing(site, d, move) {
  const dir = (move === 4 ? -1 : 1) * sign(d),
    [station, slope, half, first = 1.6, second = 1.6] = site.crossings[d],
    offset = (move === 4 ? first : second) * dir;
  const span = 2 * half * Math.hypot(1, slope);
  return {
    start: -8.5,
    finish: span + 3.2,
    span,
    at(s) {
      const t = dir * (s / Math.hypot(1, slope) - half);
      return point(site, d, station + slope * t + offset, t);
    },
  };
}
export function route(site, d, move, bike) {
  if (move >= 4) return crossing(site, d, move);
  const dest = exitLeg(d, move),
    right = d === site.rightPocket && move === 0;
  const incoming = (r) => lanePoint(site, d, r, true, bike, right);
  const outgoing = (r) => lanePoint(site, dest, r, false, bike, false);
  const r0 = bike && site.bikeStop ? site.bikeStop : site.stops[d],
    setback = bike ? site.arms?.[d]?.bikeSetback ?? 0 : 0,
    r1 = move === 0 && !bike ? (right ? 24 : site.rightExit ?? 44) : 44,
    p = incoming(r0),
    q = outgoing(r1);
  const u = scale(direction(site, d), -1),
    v = direction(site, dest);
  // Cubic controls follow approach tangents. Shallow and acute turns need different radii.
  const vec = [q[0] - p[0], q[1] - p[1]];
  const tangent = (a, b) =>
    clamp(
      ((right && !bike ? 1.1 : move === 0 && bike ? 1.08 : 0.76) * cross(a, b)) / cross(u, v),
      7,
      49,
    );
  const straight = move === 1,
    turnBack = move === 3;
  const [a, b] = site.controls?.[d + dest + (bike ? "b" : "")] ?? [
    shift(p, u, straight ? 31 : turnBack ? 54 : tangent(vec, v)),
    shift(q, v, straight ? -31 : turnBack ? -54 : -tangent(u, vec)),
  ];
  if (turnBack) {
    // Loop at the median for the two reported car U-turns.
    const w = axis(site, d);
    a[0] -= w[1] * sign(d) * 7;
    a[1] += w[0] * sign(d) * 7;
    b[0] += w[1] * sign(d) * 7;
    b[1] -= w[0] * sign(d) * 7;
  }
  const path = [p],
    arc = [0],
    n = 112;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      h = 1 - t;
    path.push(
      [0, 1].map(
        (k) => h * h * h * p[k] + 3 * h * h * t * a[k] + 3 * h * t * t * b[k] + t * t * t * q[k],
      ),
    );
    arc.push(arc[i - 1] + dist(path[i - 1], path[i]));
  }
  const span = arc[n];
  function at(s) {
    s -= setback;
    if (s <= 0) return incoming(r0 - s);
    if (s >= span) return outgoing(r1 + s - span);
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1;
      if (arc[mid] <= s) lo = mid;
      else hi = mid;
    }
    const f = (s - arc[lo]) / (arc[hi] - arc[lo]);
    return [mix(path[lo][0], path[hi][0], f), mix(path[lo][1], path[hi][1], f)];
  }
  return {
    at,
    start: r0 + setback - site.reach[d],
    finish: span + setback + site.reach[dest] - r1,
    span: span + setback,
  };
}
// Supply the same illustrative turn curve to the comparison overlay.
export function southboundLeftPath() {
  const path = route(hampshire, "N", 2, false);
  return Array.from({ length: 65 }, (_, i) => path.at(-22 + ((path.span + 44) * i) / 64));
}
function newActor(e, id, site, routes) {
  const { leg, move, kind } = e,
    bike = kind === "bike",
    walk = move >= 4;
  const key = leg + move + (bike ? "b" : "a");
  if (!routes.has(key)) routes.set(key, route(site, leg, move, bike));
  const path = routes.get(key),
    [length, width] = SIZES[kind];
  const cruise = walk
    ? 4.6
    : bike
      ? move === 0
        ? 10
        : 15
      : move === 1
        ? 24
        : move === 3
          ? 10
          : leg === site.rightPocket && move === 0 ? 15 : 19;
  const accel = walk ? 5 : bike ? 6 : kind === "car" ? 9 : 6.5;
  const s = walk ? -length / 2 : path.start + length / 2;
  return {
    id,
    leg,
    move,
    kind,
    length,
    width,
    path,
    s,
    v: walk ? 0 : cruise,
    cruise,
    accel,
    walk,
    half: length / 2,
  };
}
function pose(a, s) {
  const [x, y] = a.path.at(s);
  const h = Math.min(a.half * 0.62, 8);
  const before = a.path.at(s - h),
    after = a.path.at(s + h);
  const d = dist(before, after) || 1;
  return { x, y, dx: (after[0] - before[0]) / d, dy: (after[1] - before[1]) / d };
}
function snapshot(a) {
  const { id, leg, move, kind, length, width } = a;
  return { id, leg, move, kind, length, width, ...pose(a, a.s), stopped: a.v < 0.25, velocity: a.v };
}

// Displacement under constant acceleration up to cruise speed.
function travel(a, t) {
  const u = Math.min(t, (a.cruise - a.v) / a.accel);
  return u * (a.v + 0.5 * a.accel * u) + (t - u) * a.cruise;
}
function freeStep(a) {
  a.s += travel(a, TICK);
  a.v = Math.min(a.cruise, a.v + TICK * a.accel);
}
function stopStep(a, gap, v) {
  const brake = a.walk ? 7 : a.kind === "bike" ? 8 : 13;
  // Limit the front bumper to the available gap and the leader's stopping distance.
  const space = Math.max(0, gap);
  const safe = Math.sqrt(2 * brake * space + v * v + (brake * TICK) ** 2) - brake * TICK;
  a.v = Math.max(0, Math.min(a.cruise, a.v + a.accel * TICK, safe, space / TICK));
  a.s += a.v * TICK;
}
function intersects(a, p, b, q) {
  const x = p.x - q.x,
    y = p.y - q.y;
  if (x * x + y * y > (a.half + b.half + 6) ** 2) return false;
  const u = Math.abs(p.dx * q.dx + p.dy * q.dy),
    v = Math.abs(p.dx * q.dy - p.dy * q.dx);
  const wa = a.width / 2,
    wb = b.width / 2;
  return (
    Math.abs(x * p.dx + y * p.dy) < a.half + u * b.half + v * wb + 2.5 &&
    Math.abs(x * p.dy - y * p.dx) < wa + u * wb + v * b.half + (a.walk && b.walk ? 0.14 : 0.84) &&
    Math.abs(x * q.dx + y * q.dy) < b.half + u * a.half + v * wa + 2.5 &&
    Math.abs(x * q.dy - y * q.dx) < wb + u * wa + v * a.half + (a.walk && b.walk ? 0.14 : 0.84)
  );
}
// Short-horizon test for visual overlap of the illustrated paths, never a safety metric.
function canEnter(a, current) {
  if (!current.length) return true;
  const predictions = [];
  for (const b of current) {
    if (
      b.s > b.path.span + b.half + 5 &&
      (a.walk || b.walk || exitLeg(a.leg, a.move) !== exitLeg(b.leg, b.move))
    )
      continue;
    for (let j = 0; j <= 410; j++) {
      const t = j * 0.1,
        sa = a.s + travel(a, t),
        sb = b.s + travel(b, t);
      if (sa > a.path.finish - a.half || sb > b.path.finish - b.half) break;
      if (!predictions[j]) predictions[j] = pose(a, sa);
      if (intersects(a, predictions[j], b, pose(b, sb))) return false;
    }
  }
  return true;
}

function eligible(a, state) {
  if (a.walk) {
    if (state.phase !== "walk") return false;
  } else if (state.phase !== (eastWest(a.leg) ? "EW" : "NS")) return false;
  // Do not release if the front would still be waiting as the green interval ends.
  const t = state.remaining;
  return a.s + travel(a, t) + a.half > 0 && a.s + travel(a, t + 8) > a.path.span + a.half;
}

/** Deterministic looping illustration. Speed is simulated seconds per wall-clock second. */
export function createPlayback(result, { speed = 1, seed = 42, site = hampshire } = {}) {
  const events = demandEvents(result, seed, site),
    duration = result.minutes * 60;
  if (!(duration > 0 && duration === result.intervals.length * (result.intervalMinutes ?? 15) * 60))
    throw new RangeError("Invalid time window");
  const lanes = new Map(), routes = new Map();
  for (const e of events) if (!lanes.has(e.lane)) lanes.set(e.lane, { waiting: [], approach: [] });
  const moving = [];
  const cycle = site.phases.at(-1)[0];
  const warmTicks = Math.round(cycle / TICK);
  let tick = -warmTicks,
    index = 0,
    nextId = 1,
    balance = 0,
    multiplier = 1;
  // Prime the scene with one synthetic signal cycle at the first slot's demand rate.
  const warm = events.filter((e) => e.time < cycle).map((e) => ({ ...e, time: e.time - cycle }));
  let warmIndex = 0;
  function add(e) {
    lanes.get(e.lane).waiting.push(e);
  }
  function step() {
    const seconds = tick * TICK,
      state = signalAt(seconds, site);
    if (tick < 0) {
      while (warmIndex < warm.length && warm[warmIndex].time <= seconds) add(warm[warmIndex++]);
    } else {
      const t = mod(seconds, duration);
      if (t === 0) index = 0;
      const through = (tick + 1) % (duration / TICK) === 0 ? duration : t;
      while (index < events.length && events[index].time <= through) add(events[index++]);
    }
    const entrants = [];
    for (const stream of lanes.values()) {
      const { waiting, approach } = stream;
      const tail = approach[approach.length - 1] || stream.last;
      if (waiting.length) {
        const a = newActor(waiting[0], nextId, site, routes);
        if (!tail || tail.s - tail.half > a.s + a.half + (a.walk ? 0.6 : 2)) {
          if (tail)
            a.v = Math.min(
              a.v,
              tail.v + Math.sqrt(12 * Math.max(0, tail.s - tail.half - a.s - a.half - 2)),
            );
          nextId++;
          approach.push(a);
          waiting.shift();
        }
      }
      if (!approach.length) continue;
      const first = approach[0];
      const gap = -first.s - first.half;
      // Choose a free traversal while there is still enough distance to stop.
      const braking = first.walk ? 7 : first.kind === "bike" ? 8 : 13;
      const look = Math.max(1, (first.v * first.v) / (2 * braking) + first.v * TICK + 1);
      const ready = gap <= look && eligible(first, state);
      if (ready && tick >= (first.retry ?? -Infinity)) {
        if (canEnter(first, moving) && canEnter(first, entrants)) {
          approach.shift();
          stream.last = first;
          entrants.push(first);
        } else first.retry = tick + 4;
      }
      let leader = stream.last;
      for (const a of approach) {
        const gap = leader
          ? leader.s - leader.half - a.s - a.half - (a.walk ? 0.7 : a.kind === "bike" ? 1.8 : 3.1)
          : -a.s - a.half;
        if (gap >= -a.s - a.half) stopStep(a, -a.s - a.half, 0);
        else stopStep(a, gap, leader ? leader.v : 0);
        leader = a;
      }
    }
    moving.push(...entrants);
    for (let i = moving.length - 1; i >= 0; i--) {
      const a = moving[i];
      freeStep(a);
      if (a.s >= a.path.finish - (a.walk ? 3.2 : a.half)) moving.splice(i, 1);
    }
    tick++;
  }
  function frame() {
    const seconds = tick * TICK;
    const agents = moving.map(snapshot),
      queues = { N: 0, E: 0, S: 0, W: 0 };
    for (const { approach } of lanes.values())
      for (const a of approach) {
        const actor = snapshot(a);
        if (actor.stopped && !a.walk && a.kind !== "bike") queues[a.leg]++;
        agents.push(actor);
      }
    return { seconds, ...signalAt(seconds, site), agents, queues };
  }
  function setSpeed(x) {
    if (!Number.isFinite(x) || x < 0 || x > 120) throw new RangeError("Speed outside 0–120");
    multiplier = x;
  }
  function advance(realDeltaSeconds) {
    if (!Number.isFinite(realDeltaSeconds) || realDeltaSeconds < 0)
      throw new RangeError("Expected seconds >= 0");
    balance += realDeltaSeconds * multiplier;
    const n = Math.floor((balance + 1e-9) / TICK);
    for (let j = 0; j < n; j++) step();
    balance -= n * TICK;
    return frame();
  }
  setSpeed(speed);
  while (tick < 0) step();
  return { setSpeed, advance };
}
