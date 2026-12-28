// MIT's Tech Dinghies, sailing from the Sailing Pavilion on whatever wind the
// river has. Each boat looks a few seconds ahead along every heading and takes
// the one that brings it closest to its next mark, which makes it tack upwind
// by itself. Simulated: see README.md. Local feet [east, north], seconds,
// headings in radians clockwise from north.
import { lane, place, river, station } from "./crews.mjs";

const { sin, cos, PI, abs, min, max, hypot, atan2, exp } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI));
const rad = PI / 180;

export const LENGTH = 12; // Tech Dinghy: 12 ft long, 4 ft 8 in wide, 72 sq ft of sail.
export const CALM = 1, STRONG = 10.5; // m/s. Outside this nobody rigs a boat.

// Boat speed in feet a second for the angle off the wind, for a small dinghy
// with one sail: nothing within about 35 degrees of the wind, fastest across it.
const CURVE = [[0, 0], [30, 0], [38, 0.42], [46, 0.64], [60, 0.8], [90, 0.97], [110, 1], [135, 0.93], [160, 0.8], [180, 0.74]];
export function boatSpeed(angle, wind) {
  const d = abs(wrap(angle)) / rad;
  let i = 1;
  while (i < CURVE.length - 1 && d > CURVE[i][0]) i++;
  const [a, p] = CURVE[i - 1], [b, q] = CURVE[i];
  // A 12-foot hull stops gaining much above about four and a half knots.
  return 7.6 * (p + ((q - p) * (d - a)) / (b - a)) * (1 - exp(-wind / 3.6));
}

// The water they use: off the Cambridge wall, clear of the upstream crews.
export const REACH = [22120, 25250];
export const HOME = { s: 22985, offset: 905 };
const FAR = 770; // Outer moorings and the wall lie beyond this.
export const berth = (i) => place(HOME.s + 14 + (i - 3.5) * 15, HOME.offset);
export function inside(x, y) {
  const [s, o] = station(x, y);
  if (abs(s - HOME.s) < 62 && o > 600 && o < HOME.offset + 6) return true;
  return s > REACH[0] && s < REACH[1] && o < FAR && o > lane("up", s) + 60;
}
// station() is slow, so answer from a grid.
const CELL = 14;
let known;
function open(x, y) {
  known ??= new Map();
  const i = Math.round(x / CELL), j = Math.round(y / CELL), k = i * 100000 + j;
  let v = known.get(k);
  if (v === undefined) known.set(k, (v = inside(i * CELL, j * CELL)));
  return v;
}

// How many boats are out, by hour. Sailing classes and free sailing run from
// late morning. An estimate.
export const wanted = (hour, wind) => (wind < CALM || wind > STRONG ? 0 : hour < 9.5 || hour > 18.3 ? 0 : hour < 11 ? 4 : hour < 13 ? 6 : 8);

const STEP = 0.25, LOOK = [4, 8, 13], FLEET = 8;
export function createSailing(moored = []) {
  let boats = [], seed = 1, clock = null, last = null;
  const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  // Alternate ends of the reach, so the fleet spreads out and crosses.
  function mark(b) {
    b.end = !b.end;
    const s = b.end ? 23500 + random() * 1600 : 22250 + random() * 650, low = lane("up", s) + 100;
    b.goal = place(s, low + random() * (FAR - 60 - low));
  }
  function reset(seconds, conditions) {
    seed = 1916 + Math.floor(seconds / 60);
    boats = Array.from({ length: FLEET }, (_, i) => {
      const [x, y] = berth(i);
      return { i, x, y, heading: atan2(...riverWay()), speed: 0, state: "dock", wait: 5 + i * 38, tacked: -99, end: i % 2 === 0, aim: 0, rel: 0, boom: 0, heel: 0 };
    });
    clock = seconds - 700;
    advance(seconds, conditions);
  }
  const riverWay = () => { const r = river(HOME.s); return [-r.dx, -r.dy]; };

  function think(b, wind, from) {
    let best = -Infinity, aim = b.heading;
    const buoys = moored.filter((m) => abs(m[0] - b.x) < 170 && abs(m[1] - b.y) < 170), others = boats.filter((o) => o !== b && o.state !== "dock" && abs(o.x - b.x) < 280 && abs(o.y - b.y) < 280);
    const toGoal = atan2(b.goal[0] - b.x, b.goal[1] - b.y), side = Math.sign(wrap(from - b.heading));
    for (let k = 0; k < 48; k++) {
      const h = (k * PI) / 24, rel = wrap(from - h), v = boatSpeed(rel, wind);
      let score = v * cos(h - toGoal);
      if (v < 0.5) score -= 6;
      // Changing sides costs speed, so do it only when it pays.
      if (Math.sign(rel) !== side) score -= clock - b.tacked < 22 ? 3 : 0.9;
      score -= abs(wrap(h - b.heading)) * 0.12;
      const u = sin(h), w = cos(h), pace = max(v, 2);
      for (const t of LOOK) {
        const x = b.x + u * pace * t, y = b.y + w * pace * t;
        if (!open(x, y)) score -= 40 / t;
        for (const [a, c, r] of buoys) if (hypot(a - x, c - y) < r + 16) score -= 30 / t;
        for (const o of others) {
          const d = hypot(o.x + sin(o.heading) * o.speed * t - x, o.y + cos(o.heading) * o.speed * t - y), room = o.state === "sail" ? 46 : 62;
          if (d < room) score -= ((room - d) / room) * (80 / t);
        }
      }
      if (score > best) { best = score; aim = h; }
    }
    b.aim = aim;
  }
  function step({ wind, from }, hour) {
    const target = wanted(hour, wind), bearing = from * rad;
    for (const b of boats) {
      // Gusts drift down the river, so neighbors do not feel the same wind.
      const puff = wind * (1 + 0.16 * sin(clock * 0.11 + b.x * 0.006 + b.i) + 0.08 * sin(clock * 0.37 + b.i * 2)), veer = bearing + 0.09 * sin(clock * 0.047 + b.x * 0.002);
      const rel = wrap(veer - b.heading);
      if (b.state === "dock") {
        b.speed = 0;
        b.wait -= STEP;
        if (b.i < target && b.wait < 0 && boats.every((o) => o === b || o.state === "dock" || o.state === "home" || hypot(o.x - b.x, o.y - b.y) > 75)) {
          b.state = "leave";
          b.goal = place(HOME.s + (b.i - 3.5) * 8, FAR - 95);
          b.until = clock + 1300 + random() * 900;
        }
      } else if (b.state === "land" || b.state === "leave") {
        // Paddle off the float, or the last yards in.
        const [X, Y] = b.state === "land" ? berth(b.i) : b.goal, d = hypot(X - b.x, Y - b.y), way = d > 6 ? atan2(X - b.x, Y - b.y) : atan2(...riverWay());
        const ux = d ? (X - b.x) / d : 0, uy = d ? (Y - b.y) / d : 0;
        const blocked = boats.some((o) => o !== b && o.state !== "dock" && hypot(o.x - b.x, o.y - b.y) < 40 && (o.x - b.x) * ux + (o.y - b.y) * uy > 0);
        const pace = blocked ? 0 : min(3.4, 0.4 + d * 0.2);
        b.speed += clamp(pace - b.speed, -1.2 * STEP, 0.9 * STEP);
        b.heading += clamp(wrap(way - b.heading), -0.5 * STEP, 0.5 * STEP);
        const go = min(d, b.speed * STEP);
        if (d > 0.01) { b.x += ((X - b.x) / d) * go; b.y += ((Y - b.y) / d) * go; }
        if (b.state === "leave" && d < 30) { b.state = "sail"; mark(b); think(b, wind, bearing); }
        if (b.state === "land" && d < 0.3 && abs(wrap(way - b.heading)) < 0.05) { b.state = "dock"; b.wait = 100 + random() * 200; }
      } else {
        const d = hypot(b.goal[0] - b.x, b.goal[1] - b.y);
        if (b.state === "sail" && (clock > b.until || b.i >= target)) { b.state = "home"; b.goal = place(HOME.s + (b.i - 3.5) * 8, FAR - 75); }
        else if (b.state === "home" && d < 55) {
          if (boats.every((o) => o === b || (o.state !== "land" && o.state !== "leave"))) b.state = "land";
          else mark(b), (b.until = clock + 40), (b.state = "sail");
        } else if (d < 45) mark(b);
        if ((b.tick = (b.tick ?? b.i) + 1) % 4 === 0) think(b, puff, veer);
        const turn = wrap(b.aim - b.heading), rate = 0.42 * STEP, before = Math.sign(rel);
        b.heading = wrap(b.heading + clamp(turn, -rate, rate));
        const now = wrap(veer - b.heading);
        if (Math.sign(now) !== before && abs(now) < 2) b.tacked = clock;
        const want = max(boatSpeed(now, puff), 1.1);
        b.speed += (want - b.speed) * (want > b.speed ? 0.22 : 0.3) * STEP;
        b.x += sin(b.heading) * b.speed * STEP;
        b.y += cos(b.heading) * b.speed * STEP;
      }
      // Trim: the boom swings out as the boat turns away from the wind, always
      // to leeward, and flaps when it points too close.
      const r = wrap(veer - b.heading), a = abs(r), lee = -Math.sign(r) || 1, drawing = b.state === "sail" || b.state === "home";
      const slack = !drawing || a < 0.5, set = slack ? lee * min(a, 1.35) + 0.12 * sin(clock * 7 + b.i) : lee * clamp((a - 0.35) * 0.62, 0.12, 1.42);
      b.boom += clamp(set - b.boom, -3 * STEP, 3 * STEP);
      const push = slack ? 0 : -lee * min(0.4, 0.0052 * puff * puff * clamp(1.5 - a * 0.55, 0.1, 1));
      b.heel += (push - b.heel) * 0.9 * STEP;
      b.rel = r;
      b.slack = slack;
    }
    clock += STEP;
  }
  function advance(seconds, conditions) {
    while (clock + STEP <= seconds) {
      for (const b of boats) { b.px = b.x; b.py = b.y; b.ph = b.heading; b.pb = b.boom; }
      step(conditions, ((clock / 3600) % 24 + 24) % 24);
    }
  }
  return {
    get boats() { return boats; },
    // Move to a time. A jump, or a real change of wind, starts a new session.
    update(seconds, conditions) {
      const { wind, from } = conditions;
      const moved = clock === null || seconds < clock - 1 || seconds > clock + 30 || abs(wind - last.wind) > 2.5 || abs(wrap((from - last.from) * rad)) > 0.6;
      if (moved) { last = { wind, from }; reset(seconds, conditions); }
      else advance(seconds, conditions);
      const f = clamp((seconds - clock) / STEP, 0, 1), mix = (a, b) => (a === undefined ? b : a + (b - a) * f);
      return boats.map((b) => ({ ...b, x: mix(b.px, b.x), y: mix(b.py, b.y), heading: b.ph === undefined ? b.heading : b.ph + wrap(b.heading - b.ph) * f, boom: mix(b.pb, b.boom) }));
    },
  };
}

const POINTS = [[0.6, "Pointing too close to the wind"], [1.0, "Sailing close to the wind"], [1.9, "Sailing across the wind"], [2.75, "Sailing with the wind behind one side"], [4, "Running before the wind"]];
export function describeSailor(b, { wind }) {
  const doing = b.state === "dock" ? "At the dock" : b.state === "land" ? "Coming in to the dock" : b.state === "leave" ? "Pushing off from the dock" : POINTS.find(([a]) => abs(b.rel) < a)[1];
  return {
    title: "Tech Dinghy, MIT Sailing",
    rows: [["Now", doing], ["Speed", `about ${(b.speed / 1.467).toFixed(0)} mph`], ["Wind", `about ${Math.round(wind * 2.237)} mph`], ["Boathouse", "MIT Sailing Pavilion"]],
  };
}
