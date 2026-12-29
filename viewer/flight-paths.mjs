// Local east, north, altitude in feet, time in seconds. These are synthetic
// passes, driven by aggregate Logan movement counts. See walk/AIR-TRAFFIC.md.
import counts from "../walk/air-traffic.json" with { type: "json" };
import { local } from "./rail.js";

const day = 86400;
const rad = Math.PI / 180;
const phase = t => ((t % day) + day) % day;
const hash = n => {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

// Length, span, body radius and speed in feet and seconds. Representative
// proportions rather than a specific airline, airframe or individual.
export const fleet = {
  jet: { name: "Passenger jet", length: 129, span: 117, radius: 6.3, speed: 338 },
  helicopter: { name: "Helicopter", length: 42, span: 37, radius: 3.7, speed: 156 },
  heavy: { name: "Widebody", length: 208, span: 198, radius: 10, speed: 364 },
  turboprop: { name: "Twin turboprop", length: 82, span: 89, radius: 4.1, speed: 242 },
  cargo: { name: "Four-engine freight jet", length: 229, span: 211, radius: 10.5, speed: 378 },
  piston: { name: "Light airplane", length: 27, span: 36, radius: 2, speed: 174 },
  executive: { name: "Business jet", length: 66, span: 63, radius: 3.7, speed: 321 },
  regional: { name: "Regional jet", length: 96, span: 85, radius: 4.5, speed: 312 },
};

// The airport total is much larger than the share visible from Cambridge.
// Fractions, supplemental traffic, aircraft mix and timing jitter are estimates.
function schedule() {
  const events = [];
  for (const [hour, pair] of counts.hourly.entries()) {
    for (const [flow, total] of pair.entries()) {
      const estimate = total / counts.days * (flow ? .32 : .18);
      const n = Math.floor(estimate + hash(1300 + 2 * hour + flow));
      for (let i = 0; i < n; i++) {
        const id = (hour * 2 + flow) * 100 + i + 1;
        const at = 3600 * (hour + (i + .12 + .76 * hash(17 * id)) / n);
        const r = hash(31 * id);
        const type = r < .17 ? "regional" : r < .23 ? "heavy" : "jet";
        events.push({ id, at, type, route: flow ? "departure" : "arrival" });
      }
    }
    const daytime = hour >= 6 && hour < 21;
    const extra = daytime ? ["helicopter", "executive", hour % 2 ? "turboprop" : "piston"]
      : hour === 1 || hour === 4 ? ["cargo"] : hour === 23 ? ["helicopter"] : [];
    for (const [i, type] of extra.entries()) {
      const id = 5000 + 10 * hour + i;
      events.push({ id, type, at: 3600 * (hour + (i + .15 + .7 * hash(id)) / extra.length), route: "local" });
    }
  }
  return events.sort((a, b) => a.at - b.at);
}
export const timetable = schedule();

// 33L rollout end, the opposite 15R threshold in the OurAirports inventory.
// Follow the centerline then bend onto an illustrative westerly heading.
const [east, north] = local(-71.01789855957031, 42.374298095703125);
function departure(id, s) {
  const heading = -45 * rad, turn = (42 + hash(id) * 32) * rad;
  const radius = 13600 + hash(id + 57) * 3600;
  const arc = Math.min(turn, Math.max(0, s / radius)), tail = s - arc * radius;
  const yaw = heading - arc;
  return [east + radius * (Math.cos(yaw) - Math.cos(heading)) + Math.sin(yaw) * tail,
    north + radius * (Math.sin(heading) - Math.sin(yaw)) + Math.cos(yaw) * tail,
    640 + s * (.082 + hash(id + 16) * .04)];
}

function point(event, age) {
  const { type, route, id } = event, speed = fleet[type].speed;
  if (route === "departure") return departure(id, 26700 + speed * age);
  const helicopter = type === "helicopter";
  const yaw = rad * (route === "arrival" ? 32 + 85 * hash(id) : 45 + 230 * hash(id));
  const s = age * speed, bend = (helicopter ? 1650 : 2600) * Math.sin(s / (helicopter ? 5200 : 11000));
  const altitude = route === "arrival" ? 3700 - .038 * s : helicopter ? 1250 : type === "piston" ? 1950 : 3300;
  return [6000 * (hash(id + 715) - .5) + Math.sin(yaw) * s + Math.cos(yaw) * bend,
    8500 * (hash(id + 1103) - .67) + Math.cos(yaw) * s - Math.sin(yaw) * bend,
    altitude + 510 * hash(id + 43)];
}
const heading = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
export function pose(event, age) {
  const speed = fleet[event.type].speed;
  const a = point(event, age - .5), p = point(event, age), b = point(event, age + .5);
  const delta = heading(p, b) - heading(a, p);
  return { at: p, yaw: heading(a, b), pitch: Math.atan2(b[2] - a[2], speed) + (event.type === "helicopter" ? -.05 : .026),
    roll: Math.atan(2 * speed * Math.sin(delta) / 32.174) };
}

// Two range searches handle midnight without allocating a second day.
export function passes(seconds, visit) {
  const now = phase(seconds), radius = 240;
  function range(t) {
    let lo = 0, hi = timetable.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (timetable[mid].at < t - radius) lo = mid + 1;
      else hi = mid;
    }
    for (let k = lo; k < timetable.length && timetable[k].at <= t + radius; k++) {
      const event = timetable[k], age = t - event.at;
      if (Math.abs(age * fleet[event.type].speed) < 34000 && (event.route !== "departure" || age * fleet[event.type].speed > -23600))
        visit(event, age);
    }
  }
  range(now);
  if (now < radius) range(now + day);
  if (now > day - radius) range(now - day);
}
