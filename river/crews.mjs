// Which crews are out, where, and how fast. Every outing shoves off its own
// dock, keeps to the right-hand side as the Charles River traffic pattern asks,
// goes through the arches the pattern gives, turns to port, and lands where it
// started. Positions depend only on the time of day, so any moment can be drawn
// at once. Simulated: see README.md. Local feet [east, north], seconds.
import basin from "./basin.json" with { type: "json" };

const { hypot, min, max, atan2, exp } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const ease = (v, a, b) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));

export const CLUBS = {
  newell: { name: "Harvard men", house: "Newell Boathouse", blade: "harvard", kit: 0xa51c30, legs: 0x17181a, hull: 0xf0c12e },
  radcliffe: { name: "Radcliffe, Harvard's women", house: "Weld Boathouse", blade: "radcliffe", kit: 0x1d1f22, legs: 0x17181a, hull: 0xf0c12e, women: true },
  weld: { name: "Harvard recreational sculling", house: "Weld Boathouse", blade: "weld", kit: 0xdfe3e6, legs: 0x22262b, hull: 0xe9e9e4 },
  riverside: { name: "Riverside Boat Club", house: "Riverside Boat Club", blade: "riverside", kit: 0x23379b, legs: 0x1a2140, hull: 0xf3f3ef },
  cambridge: { name: "Cambridge Boat Club", house: "Cambridge Boat Club", blade: "cambridge", kit: 0x7fb4e4, legs: 0x1d2c44, hull: 0xf3f3ef },
  bu: { name: "Boston University", house: "DeWolfe Boathouse", blade: "bu", kit: 0xc8202f, legs: 0x1a1b1d, hull: 0xf6f6f2 },
  mit: { name: "MIT", house: "Richard J. Resch Boathouse", blade: "mit", kit: 0x8a1c33, legs: 0x3b4045, hull: 0xe4e6e8 },
};

// Boats by speed at a steady practice pace, and where they sit in the lane.
export const TYPES = {
  "1x": { length: 27, reach: 9.4, speed: 11.6, rate: 19, slot: -1 },
  "2x": { length: 34, reach: 9.4, speed: 11.6, rate: 19, slot: -1 },
  "4x": { length: 44, reach: 9.4, speed: 14, rate: 20, slot: 1 },
  "4+": { length: 45, reach: 10.8, speed: 14, rate: 20, slot: 1 },
  "8+": { length: 57, reach: 10.8, speed: 14, rate: 20, slot: 1 },
};

// The middle of a boat beside its float, and the way it points. Cambridge docks
// shove off and land pointing upstream. Newell, on the Boston bank, points down.
// `join` is how soon the crew must be in its lane, for a
// bridge just ahead. Taken from the floats the building studies draw; crews.test.mjs measures them.
export const DOCKS = {
  newell: [{ at: [-3564.3, -3012.8], way: [0.4305, -0.9026], join: 250 }, { at: [-3592.3, -2954.1], way: [0.4305, -0.9026], join: 315 }],
  weld: [{ at: [-2740.6, -3242.3], way: [-0.9877, -0.1564], join: 150 }, { at: [-2661.6, -3229.8], way: [-0.9877, -0.1564], join: 226 }],
  riverside: [{ at: [-1106.6, -7342.7], way: [0.1615, 0.9869], join: 85 }],
  cambridge: [{ at: [-5842.7, -2119.9], way: [-0.12, -0.9928], join: 140 }],
  bu: [{ at: [1165.6, -9095.9], way: [-0.9987, 0.0507] }],
  mit: [{ at: [4041.3, -8338.6], way: [-0.9098, -0.415] }],
};
const HOME = { newell: "newell", radcliffe: "weld", weld: "weld", riverside: "riverside", cambridge: "cambridge", bu: "bu", mit: "mit" };
export const docksOf = (club) => DOCKS[HOME[club]];

// The middle of the arch for each direction. Eliot: upstream takes the center.
// BU Bridge: upstream takes the second arch from Cambridge. Harvard Bridge:
// upstream by the race course, downstream near the middle.
export const ARCHES = [
  { name: "Eliot", up: [-5647.5, -2285], down: [-5569.7, -2236.7] },
  { name: "Anderson", up: [-2963.4, -3237.3], down: [-3046.6, -3369.3] },
  { name: "Weeks", up: [-1574.2, -3384.6], down: [-1696.8, -3541.3] },
  { name: "Western Avenue", up: [-1198.9, -4998], down: [-1386, -5016.7] },
  { name: "River Street", up: [-1153.4, -6065.2], down: [-1329, -6141.6] },
  { name: "BU Bridge", up: [560, -9168], down: [418, -9302] },
  { name: "Harvard Bridge", up: [5514.9, -8187.9], down: [5702.2, -8697.6] },
];

// The centerline runs downstream. Offsets are positive toward Cambridge.
const STEP = basin.step, N = basin.center.length / 4, C = basin.center;
export const LENGTH = (N - 1) * STEP;
export function river(s) {
  const f = clamp(s / STEP, 0, N - 1.001), i = Math.floor(f), t = f - i, a = i * 4, b = a + 4, at = (k) => C[a + k] + (C[b + k] - C[a + k]) * t;
  const p = max(0, i - 1) * 4, q = min(N - 1, i + 2) * 4, dx = C[q] - C[p], dy = C[q + 1] - C[p + 1], l = hypot(dx, dy);
  return { x: at(0), y: at(1), left: at(2), right: at(3), dx: dx / l, dy: dy / l };
}
export function place(s, offset) {
  const r = river(s);
  return [r.x - r.dy * offset, r.y + r.dx * offset];
}
export function station(x, y) {
  let best = Infinity, s = 0;
  const look = (i) => {
    const d = hypot(C[i * 4] - x, C[i * 4 + 1] - y);
    if (d < best) { best = d; s = i * STEP; }
  };
  for (let i = 0; i < N; i += 6) look(i);
  for (let i = max(0, s / STEP - 6), end = min(N, i + 13); i < end; i++) look(i);
  for (let step = STEP / 2; step > 0.5; step /= 2) for (const t of [s - step, s + step]) {
    const r = river(t), d = hypot(r.x - x, r.y - y);
    if (d < best) { best = d; s = t; }
  }
  const r = river(s);
  return [s, (y - r.y) * r.dx - (x - r.x) * r.dy];
}

// Lane middles: the right-hand third in the river. In the basin upstream crews
// follow the race course off the Cambridge wall and downstream crews the middle.
const wide = (room) => ease(room, 420, 900);
const open = {
  // Below the Harvard Bridge they keep farther out, leaving the dinghies room.
  up: (r, s) => r.left - max(0.38 * r.left, (560 + 200 * ease(s, 21850, 22500)) * wide(r.left)),
  down: (r) => -0.62 * min(r.right, 280),
};
const holds = ARCHES.map((a) => ({ up: station(...a.up), down: station(...a.down) }));
export function lane(way, s) {
  const usual = open[way](river(s), s);
  let hold = 0, offset = 0;
  for (const h of holds) {
    const w = 1 - ease(Math.abs(s - h[way][0]), 95, 330);
    if (w > hold) [hold, offset] = [w, h[way][1]];
  }
  return usual + (offset - usual) * hold;
}

// Floats reach into the lanes. Crews passing another club's dock swing out
// around it and any boat waiting there.
const berths = Object.values(DOCKS).flatMap((list) => list.flatMap(({ at, way }) =>
  [-60, -30, 0, 30, 60].map((d) => ({ list, on: station(at[0] + way[0] * d, at[1] + way[1] * d) }))));
function swing(offset, s, reach, own) {
  let shift = 0;
  for (const { list, on: [b, o] } of berths) {
    if (list === own) continue;
    const w = 1 - ease(Math.abs(s - b), 40, 280), side = o > 0 ? 1 : -1, over = (offset - o) * side + reach + 15;
    if (offset * side > 0 && over * w > Math.abs(shift)) shift = -side * over * w;
  }
  return offset + shift;
}

// Smooth a dense line without moving its ends.
function soften(line, sigma) {
  const r = Math.ceil(sigma * 2.6), k = Array.from({ length: r + 1 }, (_, i) => exp(-0.5 * (i / sigma) ** 2)), n = line.length;
  return line.map((p, i) => {
    const m = min(r, i, n - 1 - i);
    let x = p[0], y = p[1], w = 1;
    for (let j = 1; j <= m; j++) {
      x += k[j] * (line[i - j][0] + line[i + j][0]);
      y += k[j] * (line[i - j][1] + line[i + j][1]);
      w += 2 * k[j];
    }
    return [x / w, y / w];
  });
}
function resample(line, step) {
  const out = [line[0]];
  let left = step;
  for (let i = 1; i < line.length; i++) {
    let [x, y] = line[i - 1];
    const [X, Y] = line[i];
    let l = hypot(X - x, Y - y);
    while (l >= left) {
      const t = left / l;
      x += (X - x) * t;
      y += (Y - y) * t;
      out.push([x, y]);
      l -= left;
      left = step;
    }
    left -= l;
  }
  return out;
}

const GRAIN = 12; // Feet between points of a finished course.
// One lap from a dock: `high` and `low` are the stations where it turns.
export function course(dock, type, high, low) {
  const { length, reach: oars, slot, speed, rate } = TYPES[type], { at, way, join = 430 } = dock, [home, offset] = station(...at);
  const boston = offset < 0, line = [], own = Object.values(DOCKS).find((list) => list.includes(dock));
  // The slot nearer the shore is for the slower boats.
  const along = (dir, a, b) => {
    const side = dir === "up" ? -1 : 1, n = Math.ceil(Math.abs(b - a) / 20);
    for (let i = 0; i <= n; i++) {
      const s = a + ((b - a) * i) / n;
      line.push(place(s, swing(lane(dir, s) + side * slot * 11.8, s, oars, own)));
    }
  };
  const reach = (d) => [at[0] + way[0] * d, at[1] + way[1] * d];
  line.push(reach(0), reach(20), reach(45));
  if (join > 200) line.push(reach(length + 25));
  if (boston) {
    along("down", home + join, low);
    along("up", low - 40, high);
    along("down", high + 40, home - 430);
  } else {
    along("up", home - join, high);
    along("down", high + 40, low);
    along("up", low - 40, home + 430);
  }
  line.push(reach(-length - 45), reach(-60), reach(-30), reach(0));
  const path = soften(resample(line, GRAIN), 5.2), count = path.length, end = (count - 1) * GRAIN;
  // Time and strokes to each point. Crews ease off in turns and near the dock.
  const time = new Float64Array(count), strokes = new Float64Array(count), heading = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const a = path[max(0, i - 1)], b = path[min(count - 1, i + 1)];
    heading[i] = atan2(b[0] - a[0], b[1] - a[1]);
    if (i && heading[i] - heading[i - 1] > Math.PI) heading[i] -= 2 * Math.PI;
    while (i && heading[i] - heading[i - 1] < -Math.PI) heading[i] += 2 * Math.PI;
    while (i && heading[i] - heading[i - 1] > Math.PI) heading[i] -= 2 * Math.PI;
  }
  for (let i = 1; i < count; i++) {
    const m = (i - 0.5) * GRAIN;
    let turn = 0;
    for (let j = max(1, i - 5); j <= min(count - 1, i + 5); j++) turn = max(turn, Math.abs(heading[j] - heading[j - 1]) / GRAIN);
    const bend = clamp(1.12 - turn * 62, 0.3, 1), start = 0.16 + 0.84 * ease(m, 0, 260), stop = 0.1 + 0.9 * ease(end - m, 0, 330);
    const share = min(bend, start, stop), dt = GRAIN / (speed * share);
    time[i] = time[i - 1] + dt;
    // Slower boats also row at a lower rate.
    strokes[i] = strokes[i - 1] + (dt * rate * (0.55 + 0.45 * share)) / 60;
  }
  // End on a whole stroke, so the crew sits as it did at the start.
  const fit = Math.round(strokes[count - 1]) / strokes[count - 1];
  for (let i = 0; i < count; i++) strokes[i] *= fit;
  return { path, time, strokes, heading, total: time[count - 1], length: end, type };
}

export const WAIT = 80; // Seconds a crew sits at the dock before it leaves and after it lands.
// The last seconds at the dock. Everyone leans out, puts a hand on the float and
// pushes; the boat slides out and the crew comes up to its first catch. `u` runs
// 0 to 1 through the shove, and `out` is how many feet the boat has moved off.
export const SHOVE = 6;
export function shoveOff(t, far = 5) {
  const u = clamp((t + SHOVE) / SHOVE);
  return { u: t < 0 ? u : 1, shoving: t > -SHOVE && t < 0, out: far * ease(u, 0.24, 0.92) * (1 - ease(t, 10, 45)) };
}
export const REST = 0.47; // Sitting easy: just past the finish, blades flat.
// Where the boat is, `t` seconds after it leaves the dock.
export function along(c, t) {
  const n = c.path.length;
  if (t <= 0 || t >= c.total) {
    const i = t <= 0 ? 0 : n - 1;
    return { x: c.path[i][0], y: c.path[i][1], heading: c.heading[i], speed: 0, stroke: t <= 0 ? 0 : c.strokes[n - 1], still: true };
  }
  let a = 0, b = n - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (c.time[m] <= t) a = m;
    else b = m;
  }
  const f = (t - c.time[a]) / (c.time[b] - c.time[a]), mix = (p, q) => p + (q - p) * f;
  return {
    x: mix(c.path[a][0], c.path[b][0]), y: mix(c.path[a][1], c.path[b][1]), heading: mix(c.heading[a], c.heading[b]),
    speed: GRAIN / (c.time[b] - c.time[a]), stroke: mix(c.strokes[a], c.strokes[b]), still: false,
  };
}

// Outings each club makes: boat, crew, and the two turning stations.
const HIGH = 2150, NEWELL = 7050, POWDER = 14150, HYATT = 18900, EAST = 25100;
export const OUTINGS = [
  { club: "newell", type: "8+", turns: [HIGH, POWDER] }, { club: "newell", type: "8+", turns: [HIGH, EAST] },
  { club: "newell", type: "4+", turns: [HIGH, POWDER] },
  { club: "radcliffe", type: "8+", turns: [HIGH, POWDER] }, { club: "radcliffe", type: "8+", turns: [HIGH, EAST] },
  { club: "radcliffe", type: "4+", turns: [HIGH, POWDER] },
  { club: "weld", type: "1x", turns: [HIGH, POWDER] }, { club: "weld", type: "2x", turns: [HIGH, POWDER] },
  { club: "riverside", type: "1x", turns: [NEWELL, HYATT] }, { club: "riverside", type: "2x", turns: [HIGH, HYATT] },
  { club: "riverside", type: "4x", turns: [HIGH, HYATT] }, { club: "riverside", type: "1x", turns: [HIGH, EAST], women: true },
  { club: "cambridge", type: "1x", turns: [HIGH, POWDER], women: true }, { club: "cambridge", type: "2x", turns: [HIGH, POWDER] },
  { club: "cambridge", type: "4x", turns: [HIGH, POWDER], women: true },
  { club: "bu", type: "8+", turns: [POWDER, EAST] }, { club: "bu", type: "8+", turns: [NEWELL, EAST], women: true },
  { club: "bu", type: "4+", turns: [POWDER, EAST], women: true },
  { club: "mit", type: "8+", turns: [POWDER, EAST] }, { club: "mit", type: "8+", turns: [POWDER, EAST], women: true },
  { club: "mit", type: "4+", turns: [POWDER, EAST] },
];
const made = new Map();
export function courseOf(outing, dock) {
  const key = outing * 4 + dock;
  if (!made.has(key)) {
    const o = OUTINGS[outing];
    made.set(key, course(docksOf(o.club)[dock], o.type, ...o.turns));
  }
  return made.get(key);
}

// The timetable lists [outing, dock, seconds after midnight], sorted by start.
export function crewsAt(timetable, seconds) {
  const out = [];
  timetable.forEach(([outing, dock, start], id) => {
    if (seconds < start - WAIT) return;
    const c = courseOf(outing, dock), t = seconds - start;
    if (t > c.total + WAIT) return;
    const o = OUTINGS[outing], p = along(c, t);
    out.push({
      ...p, id, outing: o, course: c, type: o.type, start, end: start + c.total,
      club: o.women === undefined ? CLUBS[o.club] : { ...CLUBS[o.club], women: o.women },
      // Appear and leave quietly at the dock.
      seen: min(1, (t + WAIT) / 3, (c.total + WAIT - t) / 3),
    });
  });
  return out;
}

const NAMES = { "1x": "Single scull", "2x": "Double scull", "4x": "Quad", "4+": "Four with coxswain", "8+": "Eight" };
export function describeCrew(c, seconds) {
  const { club, type, women } = c.outing, t = seconds - c.start, team = ["bu", "mit"].includes(club) ? (women ? " women" : " men") : "";
  const mph = (c.speed / 1.467).toFixed(0), rate = Math.round(TYPES[type].rate * (0.55 + 0.45 * min(1, c.speed / TYPES[type].speed)));
  return {
    title: CLUBS[club].name + team,
    rows: [
      ["Boat", NAMES[type]],
      ["Boathouse", CLUBS[club].house],
      ["Now", t < 0 ? "Getting ready to shove off" : c.still ? "Back at the dock" : `Rowing about ${mph} mph at ${rate} strokes a minute`],
      ["Back in", t < 0 ? `${Math.round(c.course.total / 60)} minutes` : c.still ? "Landed" : `${max(1, Math.round((c.end - seconds) / 60))} minutes`],
      ["Lap", `${(c.course.length / 5280).toFixed(1)} miles`],
    ],
  };
}
