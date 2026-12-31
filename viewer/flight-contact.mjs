// Drone contacts in local east, north and up feet. The rotor span and
// gear height match the bridge clearance and landing model.
import { impact } from "./drone-impacts.mjs";
import { vehicleSweep } from "./vehicle-sweep.mjs";

const ROTOR = 1.4, GEAR = .4;

// Sweep the craft against a pole or one short piece of hanging wire.
// In scaled space the obstacle is a capsule. Test the cylinder and
// both round ends, including the join between two differently angled spans.
// A crown is one ellipsoid (a zero-length capsule with unequal radii).
export function sweepRod(a, b, rod) {
  const rx = ROTOR + rod.radius, rz = GEAR + (rod.tall ?? rod.radius);
  const x = (a.x - rod.x) / rx, y = (a.y - rod.y) / rx, z = (a.z - rod.z) / rz;
  const dx = (b.x - a.x) / rx, dy = (b.y - a.y) / rx, dz = (b.z - a.z) / rz;
  const u = rod.dx / rx, v = rod.dy / rx, w = rod.dz / rz;
  const length = u*u + v*v + w*w;
  const start = length && (u*x + v*y + w*z) / length;
  const change = length && (u*dx + v*dy + w*dz) / length;
  let hit = null;
  function sphere(i, j, k, di, dj, dk, part) {
    const speed = di*di + dj*dj + dk*dk, approach = i*di + j*dj + k*dk;
    const disc = approach*approach - speed * (i*i + j*j + k*k - 1);
    if (approach >= 0 || disc <= 0) return;
    const t = (-approach - Math.sqrt(disc)) / speed;
    if (t < -1e-7 || t > 1 || (hit && hit.t <= t)) return;
    const along = start + t * change;
    // The end caps are hemispheres. Ignore their inward faces when
    // a block loads around a craft already beside the shaft.
    if (part === "shaft" ? along < 0 || along > 1 : part === "end" ? along < 1 : along > 0) return;
    const east = (i + di*t) / rx, north = (j + dj*t) / rx, up = (k + dk*t) / rz;
    const norm = Math.hypot(east, north, up);
    const nx = east / norm, ny = north / norm, nz = up / norm;
    const depth = .005 - (1 - t) * ((b.x-a.x)*nx + (b.y-a.y)*ny + (b.z-a.z)*nz);
    hit = { t, nx, ny, nz, depth, vx: 0, vy: 0, vz: 0, leaves: !!rod.tall };
  }
  if (length) {
    sphere(x-u*start, y-v*start, z-w*start, dx-u*change, dy-v*change, dz-w*change, "shaft");
    sphere(x-u, y-v, z-w, dx, dy, dz, "end");
  }
  sphere(x, y, z, dx, dy, dz, "start");
  return hit;
}

// Resolve at the first surface. Only the closing component damages the
// drone. A scrape keeps tangential travel. A moving car can also strike a
// hovering craft, with the impulse measured in the car's frame.
export function flightStep(a, d, rods, cars, dt, start, end) {
  let first;
  for (const rod of rods) {
    const hit = sweepRod(a, d, rod);
    if (hit && (!first || hit.t < first.t)) first = hit;
  }
  for (const { car, old, pose } of cars) {
    const at = t => ({ x: old.x + (pose.x - old.x) * t, y: old.y + (pose.y - old.y) * t, z: old.z + (pose.z - old.z) * t });
    const hit = vehicleSweep(a, d, car, {
      dt: dt * (end - start), drone: true, previous: at(start), pose: { ...at(end), heading: pose.heading },
    });
    // Never catch a craft inside traffic that just came into view.
    if (hit && hit.t >= 0 && (!first || hit.t < first.t)) first = hit;
  }
  if (!first) return;
  const { nx, ny, nz, depth, leaves } = first;
  d.x += depth * nx;
  d.y += depth * ny;
  d.z += depth * nz;
  const speed = (first.vx-d.vx)*nx + (first.vy-d.vy)*ny + (first.vz-d.vz)*nz;
  d.bumped = true;
  d.rise = null;
  if (speed <= 0) return;
  impact(d, leaves ? speed * .65 : speed);
  d.landed = false;
  if (d.failed && nz > .55) {
    d.crashed = true;
    d.vx = d.vy = d.vz = 0;
    return;
  }
  const impulse = speed * (speed > 9 ? leaves ? 1.08 : 1.22 : 1);
  d.vx += impulse * nx;
  d.vy += impulse * ny;
  d.vz += impulse * nz;
}
