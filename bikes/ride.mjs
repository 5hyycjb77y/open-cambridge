// Turns the bike model's trips into bikes that can be drawn on a street: in the bike lane where
// there is one, around corners, past slower riders and parked cars, and behind cars in the way.
// No drawing here. The model says where each bike should be. This keeps them apart on the way.
import { locate } from "./model.mjs";

export const LENGTH = 6; // feet, wheel to wheel
const RAISED = 0.38; // feet. Paths and sidewalk-level lanes are drawn this far above the road
const BESIDE = 2.9; // feet between two riders side by side
const SIGHT = 26; // feet ahead a rider starts to pass someone slower
const PATIENCE = 6; // seconds a bike waits for a car before it goes on, so no corner locks up
const LATE = 130; // feet behind schedule before a bike stops waiting for cars at all

const CURB = 1.5, STRAY = 25, EASE = 30; // feet a rider keeps from a curb, the most one is moved for that, and how early the move starts

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The last place in a rising list that is not past d.
function before(list, d) {
  let low = 0, high = list.length - 1;
  while (high > low + 1) { const mid = (low + high) >> 1; if (list[mid] > d) high = mid; else low = mid; }
  return low;
}
function along(points, at, d) {
  const i = before(at, d), j = Math.min(i + 1, points.length - 1), t = clamp((d - at[i]) / (at[j] - at[i] || 1), 0, 1), p = points[i], q = points[j];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
}

// Moves a line of [x, y, up] points that cuts a corner back onto the road. road(x, y) says where that is.
// Lanes at sidewalk level, paths, and places with no road mapped are left alone.
const AROUND = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
export function offCurb(points, road) {
  const fits = (x, y) => road(x, y) && AROUND.every(([u, v], i) => i % 4 || road(x + u * CURB, y + v * CURB));
  const nearest = ([x, y]) => {
    for (let by = 0.5; by <= STRAY; by += 0.5) for (const [u, v] of AROUND) if (fits(x + u * by, y + v * by)) return [u * by, v * by];
    return null;
  };
  // Easing into one move can undo part of another, so look again.
  for (let pass = 0; pass < 3; pass++) {
    const moves = [], at = [0];
    for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    for (let i = 0; i < points.length; i++) {
      const run = [];
      for (; i < points.length && !fits(...points[i]); i++) run.push([i, points[i][2] > 0 ? null : nearest(points[i])]);
      if (run.every(([, move]) => move)) moves.push(...run);
    }
    if (!moves.length) break;
    const sum = points.map(() => [0, 0, 0, 0]);
    for (const [i, [dx, dy]] of moves) {
      const ease = (j) => { const t = 1 - Math.abs(at[j] - at[i]) / EASE, w = t * t * (3 - 2 * t), s = sum[j]; s[0] += w * dx; s[1] += w * dy; s[2] += w; s[3] = Math.max(s[3], w); };
      for (let j = i; j >= 0 && at[i] - at[j] < EASE; j--) ease(j);
      for (let j = i + 1; j < points.length && at[j] - at[i] < EASE; j++) ease(j);
    }
    points = points.map(([x, y, up], i) => { const [dx, dy, all, most] = sum[i], by = all ? most / all : 0; return [x + dx * by, y + dy * by, up]; });
  }
  return points;
}

// lanes.json.gz, made by lanes.py, as the line a bike rides on each link of the model.
// With road(x, y), trips also keep off the corners of sidewalks.
export function lanes(city, data, road = null) {
  if (data.links.length !== city.links.length) throw Error("The bike lanes do not match these streets. Run bikes/lanes.py again.");
  const wide = new Map(), next = new Map(), made = [];
  const spots = data.links.map((flat) => {
    const at = [], off = [], up = [];
    for (let i = 0; i < flat.length; i += 3) { at.push(flat[i]); off.push(flat[i + 1] / 10); up.push(flat[i + 2] * RAISED); }
    return { at, off, up };
  });
  city.links.forEach(({ from, to }, k) => {
    const { off } = spots[k];
    for (const [n, m, o] of [[from, to, off[0]], [to, from, off.at(-1)]]) {
      wide.set(n, Math.max(wide.get(n) ?? 0, Math.min(30, Math.abs(o))));
      next.set(n, (next.get(n) ?? new Set()).add(m));
    }
  });
  // Where one street just carries on, there is no corner to turn.
  for (const [n, others] of next) if (others.size < 3) wide.set(n, 0);
  const beside = (k, d) => {
    const { at, off, up } = spots[k], i = before(at, d), j = Math.min(i + 1, at.length - 1), t = clamp((d - at[i]) / (at[j] - at[i] || 1), 0, 1);
    return [off[i] + (off[j] - off[i]) * t, t < 0.5 ? up[i] : up[j]];
  };
  return {
    road,
    beside,
    // A piece inside a junction is too short to reach the lane and leave it again, so a turn covers it.
    short: ({ line, from, to }) => city.lines[line].length < 1.3 * (wide.get(from) + wide.get(to)) + 8,
    // The line between the corners at each end. Each trip adds its own turns.
    line(k) {
      if (made[k]) return made[k];
      const { line, way, from, to } = city.links[k], { points, along: at, length: L } = city.lines[line];
      const ground = points.map(([x, y]) => [x, y, 0]);
      const spot = (d) => along(ground, at, way > 0 ? d : L - d), room = (n) => Math.min(0.38 * L, wide.get(n) + 6);
      const put = (d) => {
        const [x, y] = spot(d), a = spot(Math.max(0, d - 6)), b = spot(Math.min(L, d + 6)), size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [o, up] = beside(k, d);
        return [x + ((b[1] - a[1]) / size) * o, y - ((b[0] - a[0]) / size) * o, up];
      };
      const first = room(from), last = L - room(to), steps = Math.max(1, Math.ceil((last - first) / 9));
      return (made[k] = Array.from({ length: steps + 1 }, (_, i) => put(first + ((last - first) * i) / steps)));
    },
  };
}

// One trip's whole line of travel. legs[i] ends where link i hands over to the next one.
export function route(city, paths, trip) {
  const points = [], at = [], ends = [];
  const add = (p) => {
    const q = points.at(-1), step = q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0;
    if (q && step < 0.05) return;
    at.push(q ? at.at(-1) + step : 0);
    points.push(p);
  };
  const feet = trip.links.map((k) => city.lines[city.links[k].line].length), last = trip.links.length - 1;
  let skipped = [], over = 0;
  trip.links.forEach((k, i) => {
    if (i && i < last && over + feet[i] < 110 && paths.short(city.links[k])) { skipped.push(feet[i]); over += feet[i]; return; }
    const line = paths.line(k);
    if (points.length > 1) {
      // Swing through the corner on a curve that leaves one lane and joins the next.
      const p = points.at(-1), q = points.at(-2), first = line[0], second = line[1], start = at.at(-1);
      const ux = p[0] - q[0], uy = p[1] - q[1], vx = second[0] - first[0], vy = second[1] - first[1], cross = ux * vy - uy * vx;
      const gx = first[0] - p[0], gy = first[1] - p[1], reach = Math.hypot(gx, gy), size = Math.hypot(ux, uy) || 1;
      const t = clamp(Math.abs(cross) > 0.2 * size * Math.hypot(vx, vy) ? ((gx * vy - gy * vx) / cross) * size : reach / 2, 0, reach);
      const mx = p[0] + (ux / size) * t, my = p[1] + (uy / size) * t, parts = Math.max(2, Math.min(12, Math.ceil(reach / 5)));
      for (let j = 1; j < parts; j++) { const f = j / parts, g = 1 - f; add([g * g * p[0] + 2 * g * f * mx + f * f * first[0], g * g * p[1] + 2 * g * f * my + f * f * first[1], g * p[2] + f * first[2]]); }
      add(first);
      // The turn is shared out between the streets it leaves, crosses and joins.
      const turn = at.at(-1) - start, edge = skipped.length ? 0.15 : 0.5;
      ends.push(start + turn * edge);
      for (let sum = 0, n = 0; n < skipped.length; n++) { sum += skipped[n]; ends.push(start + turn * (edge + ((1 - 2 * edge) * sum) / over)); }
    } else if (points.length) ends.push(at.at(-1));
    skipped = [];
    over = 0;
    line.forEach(add);
  });
  ends.push(at.at(-1));
  const kept = paths.road ? offCurb(points, paths.road) : points;
  if (kept === points) return { points, at, ends, length: at.at(-1) };
  const feetAt = [0];
  for (let i = 1; i < kept.length; i++) feetAt.push(feetAt[i - 1] + Math.hypot(kept[i][0] - kept[i - 1][0], kept[i][1] - kept[i - 1][1]));
  const moved = ends.map((d) => { const i = before(at, d), j = Math.min(i + 1, at.length - 1); return feetAt[i] + (feetAt[j] - feetAt[i]) * clamp((d - at[i]) / (at[j] - at[i] || 1), 0, 1); });
  return { points: kept, at: feetAt, ends: moved, length: feetAt.at(-1) };
}

// Feet along the route where the model wants this bike now.
export function wanted(trip, path, feet) {
  let i = 0, high = trip.ends.length - 1;
  while (i < high) { const mid = (i + high) >> 1; if (trip.ends[mid] >= feet) high = mid; else i = mid + 1; }
  const from = i ? trip.ends[i - 1] : 0, start = i ? path.ends[i - 1] : 0;
  return start + (path.ends[i] - start) * clamp((feet - from) / (trip.ends[i] - from || 1), 0, 1);
}

export function pose(path, d, shift = 0) {
  const a = along(path.points, path.at, clamp(d - 4, 0, path.length)), b = along(path.points, path.at, clamp(d + 4, 0, path.length));
  const heading = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return { x: (a[0] + b[0]) / 2 + Math.cos(heading) * shift, y: (a[1] + b[1]) / 2 - Math.sin(heading) * shift, heading, up: (a[2] + b[2]) / 2 };
}
const turned = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// Bikes near one place.
export function riders(city, laneData, road) {
  const paths = lanes(city, laneData, road), near = new Map(), gone = new Set();
  let last = null, month = null, listed = -Infinity, listedAt = [0, 0], lastRange;

  function take(ride, minute) {
    const path = route(city, paths, ride.trip), spread = (Number(ride.id.split(".").at(-1)) * 0.618) % 1;
    const o = { id: ride.id, ride, path, d: wanted(ride.trip, path, locate(city, ride, minute).feet), speed: ride.pace / 60, lean: 1.5 * spread - 0.75, dodge: 0, waited: 0 };
    o.pose = pose(path, o.d, o.lean);
    near.set(ride.id, o);
  }

  // cars are {x, y, heading, size, parked, speed} from the car simulation, if it is on.
  function step(minute, dt, cars) {
    const list = [...near.values()];
    for (const o of list) {
      const { ride, path } = o, pace = ride.pace / 60;
      const want = wanted(ride.trip, path, locate(city, ride, minute).feet), late = want - o.d;
      const { x, y, heading } = o.pose, sin = Math.sin(heading), cos = Math.cos(heading);
      // How far ahead, and how far right of this bike's own line, something is.
      const from = (q) => { const dx = q.x - x, dy = q.y - y; return [dx * sin + dy * cos, dx * cos - dy * sin + o.dodge]; };
      let left = 0, room = Infinity;
      for (const q of list) {
        if (q === o || Math.abs(q.pose.x - x) > 40 || Math.abs(q.pose.y - y) > 40 || Math.abs(turned(q.pose.heading, heading)) > 0.8) continue;
        const [ahead, side] = from(q.pose);
        // Pass on the left, and keep left until clear.
        if (ahead > -8 && ahead < SIGHT && Math.abs(side) < BESIDE - 0.3 && (q.ride.pace < ride.pace || (q.ride.pace === ride.pace && q.id < o.id))) left = Math.min(left, side - BESIDE);
      }
      for (const c of cars) {
        if (Math.abs(c.x - x) > 60 || Math.abs(c.y - y) > 60) continue;
        const [ahead, side] = from(c), turn = c.heading - heading, s = Math.abs(Math.sin(turn)), t = Math.abs(Math.cos(turn));
        const deep = (t * c.size) / 2 + s * 3.1, across = (s * c.size) / 2 + t * 3.1;
        if (c.parked) {
          if (Math.abs(ahead) < deep + 18 && Math.abs(side) < across + 1.3) left = Math.min(left, side - across - 1.3);
        } else if (Math.abs(side - o.dodge) < across + 1 && ahead > 0 && ahead - deep - LENGTH / 2 > -2) room = Math.min(room, Math.max(0, ahead - deep - LENGTH / 2 - 3));
      }
      if (room < 1 && o.speed < 2) o.waited += dt;
      else if (room > 12) o.waited = 0;
      if (o.waited > PATIENCE || late > LATE) room = Infinity;
      // Catch up gently after a wait, and brake for whatever is ahead.
      const goal = Math.min(late > 4 ? pace * 1.3 : pace, Math.sqrt(2 * 9 * room));
      o.speed += clamp(goal - o.speed, -16 * dt, 5 * dt);
      const moved = clamp(o.speed * dt, 0, Math.max(0, late));
      o.d = Math.min(path.length, o.d + moved);
      const shift = clamp(left, -5.5, 0) - o.dodge;
      o.dodge += clamp(shift, -3 * dt, 2 * dt);
      const was = heading;
      o.next = pose(path, o.d, o.lean + o.dodge);
      // The bike points where it is going, so passing someone turns it a little.
      o.next.heading -= clamp(moved > 0.01 ? -clamp(shift, -3 * dt, 2 * dt) / moved : 0, -0.25, 0.25) * 0.6;
      if (dt) o.bend = (o.bend ?? 0) + (clamp((turned(o.next.heading, was) / dt) * o.speed / 32, -0.35, 0.35) - (o.bend ?? 0)) * Math.min(1, dt * 5);
    }
    for (const o of list) o.pose = o.next;
  }

  // riding(month, minute) is fleet() from the model. dt is in seconds. Returns the bikes to draw.
  function update(riding, nextMonth, minute, x, y, range, dt, cars = []) {
    if (nextMonth !== month || last === null || minute < last || minute - last > Math.max(0.12, (dt / 60) * 3)) { near.clear(); gone.clear(); listed = -Infinity; }
    month = nextMonth;
    last = minute;
    if (range !== lastRange || Math.abs(minute - listed) > 0.02 || Math.hypot(x - listedAt[0], y - listedAt[1]) > 60) {
      listed = minute;
      listedAt = [x, y];
      lastRange = range;
      for (const ride of riding(month, minute)) {
        if (near.has(ride.id) || gone.has(ride.id)) continue;
        const p = locate(city, ride, minute);
        if (Math.hypot(p.x - x, p.y - y) < range) take(ride, minute);
      }
      for (const [id, o] of near) if (Math.hypot(o.pose.x - x, o.pose.y - y) > range + 150) near.delete(id);
    }
    for (let left = Math.max(dt, 0), n = 0; n === 0 || (left > 1e-6 && n < 12); n++) {
      const by = n === 11 ? left : Math.min(left, 0.1);
      left -= by;
      step(minute - left / 60, by, cars);
    }
    for (const [id, o] of near) if (o.d >= o.path.length - 0.5 && minute >= o.ride.end) near.delete(id);
    return [...near.values()];
  }
  // Take a bike out of the simulation, once someone else is riding it.
  const release = (id) => { near.delete(id); gone.add(id); };
  return { update, release, near, paths };
}
