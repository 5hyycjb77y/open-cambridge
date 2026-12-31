// East, north, up in feet. A small body travels from "from" to "to"
// during the same interval that the vehicle moves from its previous
// position to its rendered pose. Project both displacements onto the
// vehicle axes and clip to the time all three intervals overlap.
import { vehicleWidth } from "./car-contact.mjs";
const { abs, cos, sin, min } = Math;

// Cars under traffic control have a previous rendered pose. A change
// of clock or road level can replace that pose without driving the gap.
export function previousVehicle(car, dt, still) {
  const p = car.pose;
  if (still || car.parked) return p;
  if (car.previous === undefined) {
    const distance = (car.speed ?? 0) * dt;
    return { x: p.x - distance * sin(p.heading), y: p.y - distance * cos(p.heading), z: p.z };
  }
  const last = car.previous;
  if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 120 * dt + 1 || abs(p.z - last.z) > 7) return null;
  return last;
}

// A baked-in parked car has a position and optional driveway lift
// instead of a traffic pose. Use only the instances the street is showing.
export function parkedPose(p, terrain) {
  return { ...p, z: p.z ?? terrain.elevationAt(p.x, p.y) + (p.lift?.(p.x, p.y) ?? 0) };
}

export function vehicleSweep(from, to, car, { dt, bike, yaw, drone, previous: old, pose: p = car.pose ?? car }) {
  if (!(dt > 0) || !old) return null;
  const s = sin(p.heading), c = cos(p.heading), z = p.z ?? 0;
  const vx = (p.x - old.x) / dt, vy = (p.y - old.y) / dt, vz = (z - (old.z ?? z)) / dt;
  const truck = car.kind === "truck", ambulance = (car.service ?? car.car?.service) === "ambulance";
  const height = truck ? 11 : ambulance ? 9 : car.kind === "suv" ? 6 : 5;
  const size = drone ? 1.4 : 1;
  const wide = vehicleWidth(ambulance ? { kind: car.kind, service: "ambulance" } : car) + size + (bike ? 2 * abs(sin(yaw - p.heading)) : 0);
  const long = car.size / 2 + size + (bike ? 2 * abs(cos(yaw - p.heading)) : 0);
  const side = (to.x - p.x) * c - (to.y - p.y) * s, end = (to.x - p.x) * s + (to.y - p.y) * c;
  const a = (from.x - old.x) * c - (from.y - old.y) * s;
  const b = (from.x - old.x) * s + (from.y - old.y) * c;
  const center = drone ? height / 2 : (height - 5) / 2;
  const up = to.z - z - center, tall = height / 2 + (drone ? .4 : 2.5);
  let enter = -Infinity, leave = Infinity, axis, sign;
  function slab(start, finish, span, i) {
    const d = finish - start;
    if (abs(d) < 1e-8) return abs(start) < span;
    const face = d < 0 ? 1 : -1;
    const first = (face * span - start) / d;
    if (first > enter) { enter = first; axis = i; sign = face; }
    leave = min(leave, (-face * span - start) / d);
    return leave > enter;
  }
  if (!slab(a, side, wide, 0) || !slab(b, end, long, 1) ||
      !slab(from.z - (old.z ?? z) - center, up, tall, 2) || enter >= 1 || leave <= 0) return null;
  if (enter < 0) {
    // A vehicle may be admitted already overlapping a rider. Only
    // correct remaining penetration, never pull them back after an exit.
    if (abs(side) >= wide || abs(end) >= long || abs(up) >= tall) return null;
    axis = wide - abs(side) < long - abs(end) ? 0 : 1;
    sign = (axis ? end : side) < 0 ? -1 : 1;
  }
  const nx = sign * (axis === 0 ? c : axis === 1 ? s : 0);
  const ny = sign * (axis === 0 ? -s : axis === 1 ? c : 0);
  const nz = axis === 2 ? sign : 0;
  const depth = (axis === 0 ? wide - side * sign : axis === 1 ? long - end * sign : tall - up * sign) + .005;
  return { t: enter, nx, ny, nz, depth, vx, vy, vz, side, wide };
}
