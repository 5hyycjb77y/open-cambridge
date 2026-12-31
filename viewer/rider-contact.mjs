// A local correction to one simulated rider. The underlying trip still
// uses the same path and timetable. Brake, slide, then ease back onto it.
import { skid } from "./street-physics.mjs";
import { vehicleSweep } from "./vehicle-sweep.mjs";

export function riderContact(o, driver, dt, terrain) {
  const p = o.pose, slide = o.slide;
  if (slide) {
    const move = skid(slide, dt, false);
    const keep = slide.blocked || move.delay || Math.hypot(move.vx, move.vy) > .1 ? 1 : Math.exp(-2.4 * dt);
    slide.blocked = false;
    slide.x = (slide.x + move.dx) * keep;
    slide.y = (slide.y + move.dy) * keep;
    Object.assign(slide, move);
    p.x += slide.x;
    p.y += slide.y;
    if (keep < 1 && Math.hypot(slide.x, slide.y) < .01) o.slide = null;
  }
  // Only test bodies present in consecutive frames. The camera can jump
  // and an admitted ride may already be in the driver's space.
  const from = o.previous;
  if (!driver || !from || !(dt > 0) || !driver.previous || o.fade <= 0 ||
      (!slide && Math.hypot(p.x - from.x, p.y - from.y) > 12)) return;
  const to = { x: p.x, y: p.y, z: terrain.elevationAt(p.x, p.y) + p.up };
  const hit = vehicleSweep(from, to, driver, { dt, bike: true, yaw: p.heading, previous: driver.previous });
  if (!hit || hit.nz || (hit.t < 0 && !slide)) return;

  const { nx, ny, depth } = hit;
  const vx = (p.x - from.x) / dt, vy = (p.y - from.y) / dt;
  const speed = Math.max(0, (hit.vx - vx) * nx + (hit.vy - vy) * ny);
  const push = o.slide ??= { x: 0, y: 0, vx: 0, vy: 0, delay: 0 };
  // A rider caught on the bumper slides toward the nearer edge. End
  // the push as soon as they clear that edge, even halfway through a
  // fast frame. Don't let route recovery pull them back under pressure.
  const s = Math.sin(driver.heading), c = Math.cos(driver.heading);
  const bumper = Math.abs(nx * s + ny * c) > .7;
  const side = hit.side < 0 ? -1 : 1;
  const room = Math.max(0, hit.wide + .02 - Math.abs(hit.side));
  const forward = bumper ? Math.min(depth, room * 2) : depth;
  const slip = bumper ? side * forward * .5 : 0;
  const dx = forward * nx + slip * c, dy = forward * ny - slip * s;
  push.blocked = true;
  push.x += dx;
  push.y += dy;
  p.x += dx;
  p.y += dy;
  if (slide || speed < 1) return;

  // The rider takes most of the impulse. Bound free sliding even at
  // race speeds and retain the component along the passing car.
  const car = driver.wheel;
  const recoil = Math.min(5, speed * (driver.kind === "truck" ? .015 : .05));
  car.vx -= nx * recoil;
  car.vy -= ny * recoil;
  car.speed = car.vx * Math.sin(car.heading) + car.vy * Math.cos(car.heading);
  car.race.player.speed = Math.max(0, car.speed);
  car.back = Math.max(0, -car.speed);
  car.bumped = true;
  if (speed > 7) o.speed = 0;
  const kick = speed * 1.2 - recoil;
  const aside = bumper ? side * speed * .4 : 0;
  const x = vx + kick * nx - o.speed * Math.sin(p.heading) + aside * c;
  const y = vy + kick * ny - o.speed * Math.cos(p.heading) - aside * s;
  const scale = Math.min(1, 25 / (Math.hypot(x, y) || 1));
  push.vx = x * scale;
  push.vy = y * scale;
  push.delay = Math.min(.85, .1 + speed / 48);
}
