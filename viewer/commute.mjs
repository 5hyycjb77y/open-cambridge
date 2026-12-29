// My commute: the trip clock, and the plain arithmetic Walk needs to follow a path at any speed.
// No drawing here. Positions are local feet, headings radians clockwise from north.
import { clockText } from "../traffic/model.mjs";
import { CRUISE_SPEED, MAX_LEAN, MAX_STEER_ANGLE, WHEEL_RADIUS } from "./bike.mjs";
import { HALF, longfellow } from "./longfellow-bridge.mjs";
import { dayBounds, instants, localFields } from "./sky-clock.mjs";

export const RATES = { walk: [1, 2, 5, 10], bike: [1, 2, 5, 10], drive: [1, 2, 5] };
const DAY = 1440, MPH = 22 / 15;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// Memorial Drive and the riverside path pass under the Longfellow Bridge, where Walk's surface is
// the deck above.
const BELOW = ["Memorial Dr", "Dr. Paul Dudley White Path"];
export function underBridge({ street }, x, y) {
  if (!BELOW.includes(street)) return false;
  const [s, o] = longfellow.station(x, y);
  return s > -52 && s < 260 && Math.abs(o) < HALF + 12;
}
// How far a camera at x, y has to duck for that deck: 0 well clear of it, 1 beneath it.
export function duck({ street }, x, y) {
  if (!BELOW.includes(street)) return 0;
  const [s, o] = longfellow.station(x, y), t = s > -52 && s < 260 ? clamp((HALF + 90 - Math.abs(o)) / 70, 0, 1) : 0;
  return t * t * (3 - 2 * t);
}

// The path depends only on time, so a faster rate moves the clock and nothing else.
export function createCommute(path, { mode, day = "weekday", minute = 0, rate = 1 }) {
  const rates = RATES[mode];
  if (!rates) throw Error("Unknown way to travel: " + mode);
  let t = 0, paused = false, speed = rates.includes(rate) ? rate : 1, pose = path.at(0);
  return {
    mode, day, rates, path,
    // Move on by dt real seconds. Returns the trip seconds that passed.
    advance(dt) {
      if (paused || !(dt > 0) || t >= path.duration) return 0;
      const before = t;
      t = Math.min(path.duration, t + dt * speed);
      pose = path.at(t);
      return t - before;
    },
    pause() { paused = true; },
    resume() { paused = false; },
    restart() {
      t = 0;
      paused = false;
      pose = path.at(0);
    },
    setRate(n) {
      if (!rates.includes(n)) return false;
      speed = n;
      return true;
    },
    // Where the traveler will be after this many real seconds at the current rate.
    ahead: (seconds) => path.at(Math.min(path.duration, t + seconds * speed)),
    get rate() { return speed; },
    get pose() { return pose; },
    get paused() { return paused; },
    get arrived() { return t >= path.duration; },
    get elapsed() { return t; },
    get fraction() { return path.duration ? t / path.duration : 1; },
    get secondsLeft() { return path.duration - t; },
    get minute() { return (minute + t / 60) % DAY; },
  };
}

// Blocks take a third to half a second to build, and Walk stops drawing 310 ft from the last one.
// Ask for the next block early, centered on the road ahead but near enough to cover the traveler now.
const STRIDE = 155, NOTICE = 0.9, LIMIT = 285, EASE = 70;
const away = (p, [x, y]) => Math.hypot(p.x - x, p.y - y);
export function nextBlock(trip, anchor) {
  const here = trip.pose;
  if (away(here, anchor) > 2 * STRIDE) return [here.x, here.y];
  if (away(trip.ahead(NOTICE), anchor) < STRIDE) return null;
  const pace = Math.max(1, here.speed * trip.rate), reach = Math.min(230, 145 + pace * 0.35);
  // Step along the path until it leaves the circle around the traveler.
  let to = here;
  for (let i = 1, step = 20 / pace; i <= 40; i++) {
    const p = trip.ahead(i * step);
    if (away(p, [here.x, here.y]) > reach) break;
    to = p;
    if (p.done) break;
  }
  // A path that doubles back can end near the old block. Then center on the traveler.
  const center = [to, here].find((p) => away(p, anchor) >= STRIDE);
  return center ? [center.x, center.y] : null;
}

// How much of this frame's time the trip may use: all of it with a block nearby, less while leaving
// one behind, and none at the point where the picture would freeze. A block still being built counts
// too, or a trip that turns back could be far from it when it arrives.
export function allowance(trip, anchor, dt, pending = null) {
  if (pending) return Math.min(allowance(trip, anchor, dt), allowance(trip, pending, dt));
  const now = away(trip.pose, anchor), next = away(trip.ahead(dt), anchor);
  if (now > LIMIT) return 0;
  if (next <= LIMIT - EASE || next < now) return 1;
  return clamp((LIMIT - next) / EASE, 0, 1);
}

// The moment to light the scene for: the chosen kind of day nearest to today, so the season is right.
const kinds = (day) => { const n = new Date(day + "T12:00Z").getUTCDay(); return n === 0 ? "sunday" : n === 6 ? "saturday" : "weekday"; };
export function tripInstant(now, day, minute) {
  const [start] = dayBounds(localFields(now).day);
  for (const n of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
    const date = localFields(start + (n * 24 + 12) * 3600000).day;
    if (kinds(date) !== day) continue;
    const m = Math.floor(minute), time = [Math.floor(m / 60), m % 60].map((v) => String(v).padStart(2, "0")).join(":");
    // An hour is skipped each spring. Use the hour after it.
    return instants(date, time)[0] ?? dayBounds(date)[0] + minute * 60000;
  }
}

// Split a sped-up frame so simulated cars brake and turn in steps they were written for.
export const substeps = (seconds) => Math.max(1, Math.ceil(seconds / 0.1));

// Pedals, wheels and bars for the bike, in the shape bike.mjs draws. Sped up, the pedals and spokes
// stop at a rate that still reads as turning forward.
const PEDALS = 1.9, WHEEL = 4.5; // turns a second
export function rollBike(bike, { speed, rate, turn, dt }) {
  if (!(dt > 0)) return bike;
  const moving = speed > 0.35, full = 2 * Math.PI, ease = (from, to, k) => from + (to - from) * (1 - Math.exp(-k * dt));
  const cadence = moving ? Math.min(PEDALS, (0.8 + (speed / CRUISE_SPEED) * 0.65) * rate) : 0;
  const wheel = Math.min(WHEEL * full, (speed * rate) / WHEEL_RADIUS);
  const phase = (bike.phase + cadence * full * dt) % full, effort = ease(bike.effort, moving ? 0.45 : 0, 5);
  // turn is radians for each second of the trip. Lean as that turn needs, within bike.mjs's limit.
  const lean = ease(bike.lean, clamp((turn * speed) / 32.2 * 0.35, -MAX_LEAN, MAX_LEAN), 8);
  return {
    ...bike, speed, phase, effort, lean,
    wheelPhase: (bike.wheelPhase + wheel * dt) % full,
    steer: ease(bike.steer, clamp(turn / 1.2, -1, 1), 8),
    steerAngle: ease(bike.steerAngle, clamp(turn / 1.2, -1, 1) * MAX_STEER_ANGLE, 8),
    sway: Math.cos(phase) * effort, bob: 0, brakeDip: 0,
  };
}

// The speed a walker's legs and a car's wheels are drawn at. Fifty feet a second is a blur.
export const drawnSpeed = (mode, speed, rate) => Math.min(speed * rate, mode === "walk" ? 14.6 : 45);

// Radians for each second of the trip that the path is turning now.
export function turnRate(trip) {
  const span = 0.6, t = trip.elapsed;
  return wrap(trip.path.at(t + span).heading - trip.path.at(t - span).heading) / (2 * span);
}

// What the panel shows. Speeds are the traveler's own, not the sped-up ones.
export function tripStatus(trip, { seat = false, slowed = false, traffic = "" } = {}) {
  const { paused, arrived, mode, pose, fraction, secondsLeft, minute, rate, rates } = trip;
  return {
    paused, arrived, mode, street: pose.street ?? "", mph: paused || arrived ? 0 : Math.round(pose.speed / MPH),
    fraction, secondsLeft, clock: clockText(minute), rate, rates, seat, slowed, traffic,
  };
}
