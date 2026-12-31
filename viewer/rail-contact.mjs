// Relative motion of a driven car and an individual rendered train car.
// The train stays on its prescribed path. All distances are local feet.
import { dentVehicle, shiftVehicle, vehicleWidth } from "./car-contact.mjs";

const { abs, cos, max, min, sin } = Math;
const clip = (x, r) => max(-r, min(r, x));
const mix = (a, b, t) => a + (b - a) * t;

function box(p, length, width) {
  return { x: p.x, y: p.y, z: p.z, s: sin(p.heading), c: cos(p.heading), l: length / 2, w: width / 2 };
}
function carriage({ old, current }, t) {
  const turn = current.heading - old.heading, pitch = mix(old.pitch, current.pitch, t);
  const p = box({
    x: mix(old.x, current.x, t), y: mix(old.y, current.y, t), z: mix(old.z, current.z, t),
    heading: old.heading + Math.atan2(sin(turn), cos(turn)) * t,
  }, current.length * cos(pitch), current.width);
  p.slope = Math.tan(pitch);
  return p;
}
const project = (a, b, x, y) => (a.x - b.x) * x + (a.y - b.y) * y;
const span = (a, x, y) => a.l * abs(a.s * x + a.c * y) + a.w * abs(a.c * x - a.s * y);
const floor = (a, train) => train.z + train.slope * clip(project(a, train, train.s, train.c), train.l);

// Clip the relative path against both boxes' axes. Reproject the two
// footprints at each end of the short driving step to allow for turns.
// Ignore a train that first appears around a car. It must leave and enter
// again before it can impart momentum.
export function railSweep(from, car, rail, start, end) {
  const a = box(from, car.size, 2 * vehicleWidth(car)), b = box(car, car.size, 2 * vehicleWidth(car));
  const head = carriage(rail, start), tail = carriage(rail, end);
  let entry = -Infinity, leave = Infinity, nx, ny, depth;
  function axis(x, y) {
    const d0 = project(a, head, x, y), d1 = project(b, tail, x, y);
    const r0 = span(a, x, y) + span(head, x, y), r1 = span(b, x, y) + span(tail, x, y);
    for (const sign of [-1, 1]) {
      const u = d0 * sign - r0, v = d1 * sign - r1;
      if (u > 0 && v > 0) return false;
      if (u >= -1e-6 && v < u) {
        const t = u / (u - v);
        if (t > entry) {
          entry = t;
          nx = sign * x;
          ny = sign * y;
          depth = .01 - v;
        }
      } else if (v > 0) leave = min(leave, u / (u - v));
    }
    return true;
  }
  if (!axis(tail.s, tail.c) || !axis(tail.c, -tail.s) ||
      !axis(b.s, b.c) || !axis(b.c, -b.s) || entry < -1e-6 || entry > 1 || entry >= leave) return null;
  // Test grade at the part of the train that actually crosses the car.
  // A sloping deck can differ substantially from its center elevation.
  const above = mix(a.z - floor(a, head), b.z - floor(b, tail), entry);
  if (!Number.isFinite(above) || above > rail.current.height || above < -(car.kind === "truck" ? 11 : 5)) return null;
  const offset = project(tail, b, ny, -nx), r = span(b, ny, -nx), h = span(tail, ny, -nx);
  const arm = (max(-r, offset - h) + min(r, offset + h)) / 2;
  return { entry, nx, ny, depth, arm, dx: tail.x - head.x, dy: tail.y - head.y };
}

export function railContact(from, car, rails, start, end, dt, blocked, height) {
  let first;
  for (const rail of rails) {
    const hit = railSweep(from, car, rail, start, end);
    if (hit && (!first || hit.entry < first.entry)) first = hit;
  }
  if (!first) return;
  const { nx, ny, depth, arm, dx, dy } = first;
  const vx = dx / dt - car.vx, vy = dy / dt - car.vy;
  const closing = max(0, vx * nx + vy * ny);
  const ground = height?.(car.x + nx * depth, car.y + ny * depth, car);
  const clear = (!height || car.clearance || abs(ground - car.ground) <= 3) &&
    shiftVehicle(car, nx * depth, ny * depth, blocked);
  if (clear && height && !car.clearance) car.ground = car.z = ground;

  // A glancing scrape keeps speed along the train. Bound restitution
  // and yaw to avoid catapulting the car or spinning the chase camera.
  // If the car is pinned against masonry, don't drive it through the wall.
  const normal = clear ? closing + (car.railPressure ? 0 : min(5, closing * .08)) : -(car.vx * nx + car.vy * ny);
  const friction = clip(vx * ny - vy * nx, closing * .2);
  car.vx += normal * nx + friction * ny;
  car.vy += normal * ny - friction * nx;
  if (!clear) car.spin = 0;
  if (closing > 3 && !car.hit && !car.railPressure) {
    if (clear) car.spin = clip(car.spin - arm * normal / (car.size * car.size), 1.1);
    dentVehicle(car, -nx, -ny, closing, -arm);
  }
  car.railPressure = .8;
}
