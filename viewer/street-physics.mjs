// Walk uses local feet and seconds. Heights here are on the same vertical
// datum as the street, not heights above the current patch of terrain.
const { abs, cos, sin, max, min, hypot } = Math;
const GRAVITY = 32.2;
const clamp = (x, cap) => min(cap, max(-cap, x));

// Carry the velocity of the last supported step across a crest. A change
// of terrain setting between frames moves the datum with the car.
export function startHeight(body, ground) {
  body.z = ground + (body.clearance ?? 0);
  body.vz ??= 0;
  body.ground = ground;
  body.landed = 0;
}

export function rollHeight(body, ground, dt) {
  const slopeSpeed = clamp((ground - body.ground) / dt, 28);
  const flight = body.z + body.vz * dt - .5 * GRAVITY * dt ** 2;
  body.ground = ground;
  // Ignore tiny seams between adjoining terrain triangles.
  if (flight > ground + (body.clearance ? 0 : .04 * dt)) {
    body.z = flight;
    body.clearance = flight - ground;
    body.vz -= GRAVITY * dt;
    return;
  }
  if (body.clearance) {
    // Closing speed relative to the grade at touchdown. Small bumps
    // and curb drops stay within the simulated suspension's tolerance.
    const speed = max(0, slopeSpeed - (body.vz - GRAVITY * dt));
    const severity = min(1, max(0, (speed ** 2 - 15 ** 2) / (40 ** 2 - 15 ** 2)));
    if (severity) {
      body.landed = speed;
      body.bumped = true;
      body.suspension = min(1, (body.suspension ?? 0) + severity);
      const damage = body.damage;
      for (const panel of ["front", "rear"]) damage[panel] = min(1, damage[panel] + severity * .8);
      body.vx *= 1 - severity * .48;
      body.vy *= 1 - severity * .48;
    }
  }
  // Project gravity along the slope. Keep a stopped car parked.
  const speed = hypot(body.vx, body.vy);
  if (speed > 1) {
    const grade = clamp(slopeSpeed / speed, .35);
    const scale = max(0, 1 - GRAVITY * grade / (1 + grade ** 2) * dt / speed);
    body.vx *= scale;
    body.vy *= scale;
  }
  body.clearance = 0;
  body.z = ground;
  body.vz = slopeSpeed;
}

export function movingInTraffic(from, to) {
  // Cars run on first visit. A parked camera or a jump to another address
  // must never start a collision at the new viewpoint.
  const travel = Math.hypot(to.x - from.x, to.y - from.y);
  return travel > 0.001 && travel <= 12;
}

// A swept visitor against the visible vehicle hulls. Transform both
// displacements into the car's frame to handle hits from either side even
// between slow frames. The visitor is light relative to a scripted vehicle,
// which keeps its scheduled trip. The visitor takes the impulse.
export function trafficContact(from, to, dt, vehicles, { bike, yaw, feet, still }) {
  if (!(dt > 0) || hypot(to.x - from.x, to.y - from.y) > 12) return null;
  let x = to.x, y = to.y, vx = (x - from.x) / dt, vy = (y - from.y) / dt;
  let hit = false, impact = 0;
  for (const o of vehicles) {
    const p = o.pose;
    if (abs(x - p.x) > 32 || abs(y - p.y) > 32 || o.away > .5 || o.age < .35) continue;
    if (feet > p.z + (o.kind === "truck" ? 11 : 5) || feet + 5 < p.z) continue;
    const s = sin(p.heading), c = cos(p.heading), speed = still || o.parked ? 0 : o.speed;
    const wide = (o.kind === "truck" ? 4.1 : o.car.service === "ambulance" ? 3.75 : 3.1)
      + (bike ? 1 + 2 * abs(sin(yaw - p.heading)) : 1);
    const long = o.size / 2 + (bike ? 1 + 2 * abs(cos(yaw - p.heading)) : 1);
    const side = (x - p.x) * c - (y - p.y) * s, end = (x - p.x) * s + (y - p.y) * c;
    const a = (from.x - p.x) * c - (from.y - p.y) * s;
    const b = (from.x - p.x) * s + (from.y - p.y) * c + speed * dt;
    // Clip the relative segment to the box. Resolve at the entry face,
    // retaining all travel along that face, including past a corner.
    let enter = -Infinity, leave = Infinity, sideHit = false, sign;
    function slab(start, finish, span, lateral) {
      const d = finish - start;
      if (abs(d) < 1e-8) return abs(start) < span;
      const face = d < 0 ? 1 : -1;
      const first = (face * span - start) / d;
      if (first > enter) { enter = first; sideHit = lateral; sign = face; }
      leave = min(leave, (-face * span - start) / d);
      return leave > enter;
    }
    if (!slab(a, side, wide, true) || !slab(b, end, long, false) || enter >= 1 || leave <= 0) continue;
    if (enter < 0) {
      // A car may come into view already overlapping the visitor.
      if (abs(side) >= wide || abs(end) >= long) continue;
      sideHit = wide - abs(side) < long - abs(end);
      sign = (sideHit ? side : end) < 0 ? -1 : 1;
    }
    const nx = sign * (sideHit ? c : s), ny = sign * (sideHit ? -s : c);
    const depth = (sideHit ? wide - side * sign : long - end * sign) + .005;
    x += depth * nx;
    y += depth * ny;
    const closing = max(0, (speed * s - vx) * nx + (speed * c - vy) * ny);
    impact = max(impact, closing);
    const push = closing * (bike ? 1.36 : 1.2);
    vx += push * nx;
    vy += push * ny;
    hit = true;
  }
  if (!hit) return null;
  const scale = min(1, 52 / (hypot(vx, vy) || 1));
  return { dx: x - to.x, dy: y - to.y, vx: vx * scale, vy: vy * scale, impact };
}

// A short uncontrolled skid followed by a return to normal controls.
// Integrate constant ground friction exactly, including the final frame.
export function skid(push, dt, flying) {
  const speed = hypot(push.vx, push.vy), drag = flying ? 1.5 : 26;
  const time = min(dt, speed / drag), fraction = speed ? time * drag / speed : 0;
  const dx = push.vx * time * (1 - fraction / 2), dy = push.vy * time * (1 - fraction / 2);
  return { dx, dy, vx: push.vx * (1 - fraction), vy: push.vy * (1 - fraction), delay: max(0, push.delay - dt) };
}
