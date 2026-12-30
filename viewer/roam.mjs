// Free movement for held keys. Coordinates are local east/north feet, and yaw
// runs clockwise from grid north, matching the Walk camera.
import { pointIndex } from "./point-index.mjs";

const SOLID = new Set(["BLDG", "OUTBLDG", "MOBILE"]);
const BODY = 2; // ft kept between the eye and a footprint edge
const STRIDE = 1; // ft per collision step. Must stay below BODY.

const TURN = 0.0015; // radians per pixel of captured mouse travel

// First-person look. Right turns right and up looks up.
export function look({ yaw, tilt }, dx, dy) {
  return { yaw: yaw + dx * TURN, tilt: Math.min(1.32, Math.max(-1.05, tilt - dy * TURN)) };
}

// Movement is continuous in the frame loop. Key repeats after a pause or
// mode change must not restart it until the user releases and presses again.
export function pressMovement(held, key, repeat) {
  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "a", "s", "w", "d"].includes(key)) return false;
  if (!repeat) held.add(key);
  return true;
}

// Unit direction for the pressed keys, or null when they cancel out.
export function bearing(held, yaw) {
  const on = (...keys) => (keys.some((k) => held.has(k)) ? 1 : 0);
  const ahead = on("w", "ArrowUp") - on("s", "ArrowDown"),
    right = on("d") - on("a");
  if (!ahead && !right) return null;
  const n = Math.hypot(ahead, right),
    s = Math.sin(yaw),
    c = Math.cos(yaw);
  return [(ahead * s + right * c) / n, (ahead * c - right * s) / n];
}

// On a scenic walk the camera faces a landmark, sometimes across a bend.
// Use its authored heading for forward/back, and the overall path for strafing.
export function alongPath(path, d, [dx, dy]) {
  const { yaw } = path.sample(d),
    forward = dx * Math.sin(yaw) + dy * Math.cos(yaw);
  if (Math.abs(forward) > 0.15) return Math.sign(forward);
  const a = path.sample(0), b = path.sample(path.length),
    x = b.x - a.x, y = b.y - a.y,
    dot = (x * dx + y * dy) / (Math.hypot(x, y) || 1);
  return Math.abs(dot) < 0.15 ? 0 : Math.sign(dot);
}

// Some rear doors face the short leg of an L-shaped drive. Keep its
// corner only on the initial foot position. Free movement replaces it.
export function courtFoot(view) {
  const foot = view.slice(0, 2);
  if (view[6]) foot.via = view[6];
  return foot;
}

// Spend the step getting back to the street before advancing along it.
// Sweep both legs, even when a single button press spans a building.
export function rejoin(walls, foot, rail, feet) {
  const via = foot.via;
  if (!via) return walkTo(walls, foot, rail, feet);
  const first = walkTo(walls, foot, via, feet);
  if (first.foot) {
    first.foot.via = via;
    return first;
  }
  const corner = [via.x, via.y];
  return first.feet ? walkTo(walls, corner, rail, first.feet) : { foot: corner, feet: 0 };
}

function walkTo(walls, foot, rail, feet) {
  const dx = rail.x - foot[0], dy = rail.y - foot[1],
    dist = Math.hypot(dx, dy), budget = Math.abs(feet),
    t = dist ? Math.min(1, budget / dist) : 0,
    next = walls.move(...foot, dx * t, dy * t),
    remaining = Math.hypot(rail.x - next[0], rail.y - next[1]);
  if (remaining < 1e-5)
    return { foot: null, feet: Math.sign(feet) * Math.max(0, budget - dist) };
  return { foot: next, feet: 0, blocked: remaining >= dist - 1e-5 };
}

// Footprint records use rings of alternating east/north tenths of a foot.
export function createWalls(footprints, cell = 100) {
  const grid = pointIndex(cell);
  for (const f of footprints) {
    if (!SOLID.has(f[2])) continue;
    const [x0, y0, x1, y1] = f.box;
    grid.add(x0 - BODY, y0 - BODY, x1 + BODY, y1 + BODY, f);
  }

  // Nearest edge point, plus whether the location is inside any footprint.
  // Route planning checks many consecutive points for containment.
  // Only collision and clearance queries need the nearest point too.
  function probe(x, y, nearest = true) {
    let dist = Infinity,
      px = x,
      py = y,
      inside = false;
    for (const f of grid.at(x, y)) {
      const b = f.box;
      if (x < b[0] - BODY || x > b[2] + BODY || y < b[1] - BODY || y > b[3] + BODY) continue;
      for (const polygon of f[3]) {
        let odd = false;
        for (const r of polygon)
          for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
            const ax = r[j] / 10,
              ay = r[j + 1] / 10,
              ux = r[i] / 10 - ax,
              uy = r[i + 1] / 10 - ay;
            if (ay > y !== ay + uy > y && x < ax + (ux * (y - ay)) / uy) odd = !odd;
            if (!nearest) continue;
            const t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1)));
            const ex = ax + t * ux,
              ey = ay + t * uy,
              e = Math.hypot(x - ex, y - ey);
            if (e < dist) [dist, px, py] = [e, ex, ey];
          }
        if (odd && !nearest) return { inside: true };
        inside ||= odd;
      }
    }
    return { dist, px, py, inside };
  }

  const inside = (x, y) => probe(x, y, false).inside;

  function stride(x, y, dx, dy) {
    const from = probe(x, y);
    let u = x + dx,
      v = y + dy;
    // Mapped streets pass beneath some buildings. Never trap a walker there.
    if (from.inside) return [u, v];
    let hit = probe(u, v);
    // Push out of the nearest wall. A second pass settles inside corners.
    for (let i = 0; i < 3 && !hit.inside && hit.dist > 0 && hit.dist < BODY; i++) {
      const push = (BODY - hit.dist) / hit.dist;
      u += (u - hit.px) * push;
      v += (v - hit.py) * push;
      hit = probe(u, v);
    }
    return hit.inside || hit.dist < Math.min(BODY, from.dist) - 0.01 ? [x, y] : [u, v];
  }

  function move(x, y, dx, dy) {
    const n = Math.ceil(Math.hypot(dx, dy) / STRIDE);
    for (let i = 0; i < n; i++) [x, y] = stride(x, y, dx / n, dy / n);
    return [x, y];
  }
  // How much of a straight line stays a foot clear of every building, from 0 to 1.
  // Streets that run beneath a building start inside its footprint and are not blocked.
  function reach(x, y, dx, dy) {
    if (inside(x, y)) return 1;
    const n = Math.ceil(Math.hypot(dx, dy) / 0.5);
    for (let i = 1; i <= n; i++) {
      const hit = probe(x + (dx * i) / n, y + (dy * i) / n);
      if (hit.inside || hit.dist < 1) return (i - 1) / n;
    }
    return 1;
  }
  return { move, reach, inside };
}
