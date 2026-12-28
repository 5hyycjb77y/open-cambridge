// The quad waiting at Riverside Boat Club with one seat free, and the outing a
// visitor takes in it. river/sculling.mjs moves the boat. This file knows where
// it may go: the banks, floats, bridge piers and the other crews.
import { CLUBS, DOCKS, LENGTH, river, SHOVE, shoveOff, station, TYPES } from "../river/crews.mjs";
import { apart, createQuad, REST, rowQuad, split } from "../river/sculling.mjs";
import { eliot, arches as eliotArches } from "./eliot-bridge.mjs";
import { anderson, arches as andersonArches } from "./anderson-bridge.mjs";
import { weeks, arches as weeksArches } from "./weeks-bridge.mjs";
import { western, arches as westernArches } from "./western-bridge.mjs";
import { riverStreet, arches as riverStreetArches } from "./river-street-bridge.mjs";
import { railPiers, station as buStation } from "./bu-bridge.mjs";
import { BOSTON, piers as harvardPiers, station as harvardStation } from "./harvard-deck.mjs";
import { float, landingHeight, toStudy, toWorld } from "./riverside-landing.mjs";

const { sin, cos, abs, min, max, hypot } = Math;
const L = TYPES["4x"].length, WAY = DOCKS.riverside[0].way;
// Beside the drawbridge, pointing upstream like every boat at this float.
export const BERTH = { at: toWorld(-10, float.far + 3), heading: Math.atan2(...WAY) };
export const BOW = 3; // The free seat. The bow rower steers a boat with no coxswain.
const SPANS = [[eliot, eliotArches, 34], [anderson, andersonArches, 34], [weeks, weeksArches, 14], [western, westernArches, 34], [riverStreet, riverStreetArches, 34]];
const FLOATS = Object.entries(DOCKS).filter(([club]) => club !== "riverside").flatMap(([, list]) => list).map(({ at, way }) => {
  const land = station(at[0] + way[1] * 9, at[1] - way[0] * 9)[1], here = station(...at)[1];
  return { at, way, side: abs(land) > abs(here) ? 1 : -1 };
});

// What stops a hull at this point, or "" for open water.
export function obstacle(x, y) {
  const [s, offset] = station(x, y);
  if (s < 40 || s > LENGTH - 40) return "edge";
  const r = river(s), [a, b] = toStudy(x, y);
  if (offset > r.left - 10 || -offset > r.right - 10) return "bank";
  if (a > float.from - 1 && a < float.to + 1 && b < float.far + 1 && b > 0) return "dock";
  for (const { at, way, side } of FLOATS) {
    const dx = x - at[0], dy = y - at[1];
    if (abs(dx * way[0] + dy * way[1]) < 75 && (dx * way[1] - dy * way[0]) * side > 1.8 && (dx * way[1] - dy * way[0]) * side < 70) return "dock";
  }
  for (const [bridge, arches, half] of SPANS) {
    const [t, o] = bridge.station(x, y);
    if (abs(o) > half || t < arches[0].a || t > arches.at(-1).b) continue;
    if (!arches.some((q) => t > q.a + 2 && t < q.b - 2)) return "pier";
  }
  const [t, o] = harvardStation(x, y);
  if (t > 0 && t < BOSTON && abs(o) < 48 && harvardPiers.some((q) => abs(q - t) < 5)) return "pier";
  const [u, v] = buStation(x, y);
  if (abs(v) < 34 && [180, 484].some((q) => abs(q - u) < 9)) return "pier";
  for (const [[p, q], [e, f]] of railPiers) {
    const l = hypot(e - p, f - q), k = min(1, max(0, ((x - p) * (e - p) + (y - q) * (f - q)) / l / l));
    if (hypot(x - p - k * (e - p), y - q - k * (f - q)) < 5) return "pier";
  }
  return "";
}
export function hullHits(boat) {
  for (const k of [0.5, -0.5, 0.25, -0.25, 0]) {
    const hit = obstacle(boat.x + sin(boat.heading) * L * k, boat.y + cos(boat.heading) * L * k);
    if (hit) return hit;
  }
  return "";
}

const BUMPS = {
  bank: "You touched the bank. Hold S to back away.", dock: "You touched a dock. Hold S to back away.",
  pier: "You touched a bridge pier. Hold S to back away.", edge: "The mapped river ends here. Turn around to keep rowing.",
};
const CALLS = { bank: "Bank ahead", dock: "Dock ahead", pier: "Bridge pier ahead", edge: "Turn around, end of the river", crew: "Crew ahead" };

export function quadOuting() {
  const berth = () => createQuad(BERTH);
  const outing = {
    boat: berth(), rowing: false, clock: 0, call: "", bridge: Infinity,
    // Drawn by walk-crews.mjs with the other boats.
    guest: { guest: true, type: "4x", club: CLUBS.riverside, id: 4, marks: [], people: [undefined, undefined, undefined, "empty"] },
  };
  let wait = 0;
  const place = () => {
    const { boat, guest } = outing;
    Object.assign(guest, { x: boat.x, y: boat.y, heading: boat.heading, phase: boat.phase, speed: boat.speed, turn: boat.turn, still: !boat.rate, shove: !outing.rowing ? 0 : outing.clock < 0 ? shoveOff(outing.clock).u : undefined });
  };
  place();
  // Close enough to step aboard: on the float, beside the boat.
  outing.beside = (x, y) => {
    if (outing.rowing || landingHeight(x, y) === null) return false;
    const [a, b] = toStudy(x, y);
    return b > float.near && abs(a + 10) < L / 2 + 3;
  };
  outing.home = () => hypot(outing.boat.x - BERTH.at[0], outing.boat.y - BERTH.at[1]) < 48 && abs(outing.boat.speed) < 6;
  outing.board = (person) => {
    outing.rowing = true;
    outing.clock = -SHOVE;
    outing.boat = berth();
    outing.guest.people[BOW] = person;
    outing.call = "";
    place();
  };
  // Back at the berth, with the seat free again. Returns where the visitor stands.
  outing.land = () => {
    outing.rowing = false;
    outing.boat = berth();
    outing.guest.people[BOW] = "empty";
    outing.guest.marks.length = 0;
    outing.bridge = Infinity;
    place();
    return toWorld(-13, float.far - 3.5);
  };
  // One frame. Returns a message when the boat touches something.
  outing.step = (keys, dt, drive, crews = []) => {
    const { guest } = outing;
    if (outing.clock < 0) {
      // Everyone pushes off the float before anyone rows.
      outing.clock = min(0, outing.clock + dt);
      const { out } = shoveOff(outing.clock, 10);
      outing.boat = { ...berth(), x: BERTH.at[0] - WAY[1] * out, y: BERTH.at[1] + WAY[0] * out, phase: outing.clock < 0 ? REST : 0 };
      place();
      return "";
    }
    let before = outing.boat, message = "";
    const next = rowQuad(before, keys, dt, drive), hit = hullHits(next), stuck = hit && hullHits(before);
    if (hit && !stuck) {
      message = BUMPS[hit];
      // Stop where the hull was still clear, and drift off gently.
      outing.boat = { ...next, x: before.x, y: before.y, heading: before.heading, turn: 0, speed: -0.25 * max(-3, min(6, next.speed)) };
    } else outing.boat = next;
    let boat = outing.boat;
    for (const c of crews) {
      if (c.guest || hypot(c.x - boat.x, c.y - boat.y) > 80) continue;
      const { gap, away } = apart(boat, L, c, TYPES[c.type].length);
      if (gap > 9) continue;
      // Slide clear of the other crew. Theirs cannot stop.
      const moved = { ...boat, x: boat.x + away[0] * (9 - gap), y: boat.y + away[1] * (9 - gap), speed: boat.speed * (1 - min(0.9, dt * 1.5)) };
      if (!hullHits(moved)) outing.boat = boat = moved;
      message ||= "Another crew is close. Keep right.";
    }
    // Blades leave a puddle at the finish of each stroke.
    for (const m of guest.marks) m.age += dt;
    while (guest.marks[0]?.age > 11) guest.marks.shift();
    const out = drive * 0.97;
    if (before.mode === "row" && before.phase < out && boat.phase >= out && boat.phase < 0.6) guest.marks.push({ x: boat.x, y: boat.y, heading: boat.heading, age: 0 });
    if ((wait -= dt) <= 0) {
      wait = 0.25;
      outing.call = look(boat, crews);
      const [s] = station(boat.x, boat.y);
      outing.bridge = min(...bridges.map((q) => abs(q - s)));
    }
    place();
    return message;
  };
  outing.reading = () => ({ split: split(outing.boat.pace), rate: Math.round(outing.boat.rate), meters: Math.round(outing.boat.distance * 0.3048), strokes: outing.boat.strokes });
  return outing;
}
// What the bow would call out, a few seconds ahead of the boat.
function look(boat, crews) {
  if (boat.speed < 2) return "";
  const ux = sin(boat.heading), uy = cos(boat.heading), far = 40 + boat.speed * 6;
  for (let d = L / 2 + 6; d < far; d += 9) {
    const x = boat.x + ux * d, y = boat.y + uy * d, hit = obstacle(x, y);
    if (hit) return CALLS[hit];
    if (crews.some((c) => !c.guest && hypot(c.x - x, c.y - y) < 22)) return CALLS.crew;
  }
  return "";
}
const middle = (bridge, arches) => station(...bridge.place((arches[0].a + arches.at(-1).b) / 2, 0))[0];
const bridges = [...SPANS.map(([b, arches]) => middle(b, arches)), station(560, -9168)[0], station(5608, -8440)[0]];
