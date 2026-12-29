// How the kaiju's arms find footing and bend around buildings. Points are [east, up, north] in feet.
// `surface` gives the height of the highest thing at a place: a roof, or else the ground.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (x) => x * x * (3 - 2 * x);
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const COMPASS = Array.from({ length: 8 }, (_, i) => [Math.sin(i * Math.PI / 4), Math.cos(i * Math.PI / 4)]);

// The highest surface within r of a place, so that something r thick can rest there.
export function widest(surface, x, y, r) {
  let h = surface(x, y);
  for (const [a, b] of COMPASS) h = Math.max(h, surface(x + a * r, y + b * r));
  return h;
}

// Move a joint out of whatever it is in, sideways past a wall or up onto a roof, whichever is
// nearer. Returns how far it moved.
export function clear(p, r, surface, most = 40) {
  const rise = widest(surface, p[0], p[2], r) + r - p[1];
  if (rise <= 0) return 0;
  for (let d = 2; d < Math.min(rise, most); d += 2) for (const [a, b] of COMPASS) {
    const x = p[0] + a * d, y = p[2] + b * d;
    if (widest(surface, x, y, r) + r > p[1]) continue;
    p[0] = x;
    p[2] = y;
    return d;
  }
  p[1] += rise;
  return rise;
}

// Forward and backward reaching inverse kinematics (FABRIK), with the joints pushed out of buildings
// on every pass. Starts from the joints as they are and changes them in place. An arm is soft, so it
// stretches when the way around a building is longer than the arm. The first joint is in the body.
export function bendArm(joints, base, hand, { length, radius, surface, passes = 4 }) {
  const n = joints.length - 1, link = Math.max(length, apart(base, hand) * 1.02) / n;
  const pull = (from, to) => {
    const d = apart(joints[from], joints[to]) || 1e-6, k = link / d;
    for (let i = 0; i < 3; i++) joints[to][i] = joints[from][i] + (joints[to][i] - joints[from][i]) * k;
  };
  const ends = () => {
    for (let i = 0; i < 3; i++) {
      joints[0][i] = base[i];
      joints[n][i] = hand[i];
    }
  };
  for (let pass = 0; pass < passes; pass++) {
    ends();
    for (let i = n; i > 1; i--) pull(i, i - 1);
    ends();
    for (let i = 0; i < n - 1; i++) pull(i, i + 1);
    for (let i = 1; i < n; i++) clear(joints[i], radius(i), surface);
  }
  ends();
  // Even out the bends, then make sure of the clearance again.
  for (let i = 1; i < n; i++) for (let a = 0; a < 3; a++)
    joints[i][a] = mix(joints[i][a], (joints[i - 1][a] + joints[i + 1][a]) / 2, 0.35);
  for (let i = 1; i < n; i++) clear(joints[i], radius(i), surface);
  return joints;
}

// The best place to put an arm down near where the walk wants it: open and level, not across the
// edge of a roof, and no further from the body than the arm can go.
export function foothold([x, y], { base, reach, radius, surface, ground, size = 1 }) {
  let best = null, least = Infinity;
  for (const ring of [0, 8, 16, 25]) for (const [a, b] of ring ? COMPASS : [[0, 0]]) {
    const px = x + a * ring * size, py = y + b * ring * size, high = widest(surface, px, py, radius);
    let low = high;
    for (const [c, d] of COMPASS) low = Math.min(low, surface(px + c * radius, py + d * radius));
    const spot = [px, high + radius, py], far = Math.max(0, apart(base, spot) - reach);
    const cost = ring * size + 2 * (high - low) + (high - ground(px, py) > 4 ? 22 * size : 0) + 4 * far;
    if (cost < least) [best, least] = [spot, cost];
  }
  // Nothing in reach, as beside a tower. Hang on partway.
  const d = apart(base, best);
  if (d > reach * 1.25) {
    best = best.map((v, i) => mix(base[i], v, reach / d));
    clear(best, radius, surface, 80);
  }
  return best;
}

// How high a swinging arm must lift to pass over what lies between two footholds.
export function hurdle(from, to, radius, surface) {
  let lift = 0;
  for (let i = 1; i < 8; i++) {
    const t = i / 8, x = mix(from[0], to[0], smooth(t)), y = mix(from[2], to[2], smooth(t));
    lift = Math.max(lift, (widest(surface, x, y, radius) + 2 * radius - mix(from[1], to[1], t)) / Math.sin(Math.PI * t));
  }
  return lift;
}

// The loose end past the foothold lies along the ground, hangs over a roof's edge and creeps up a wall.
export function layTip(tip, from, angle, step, radius, surface, curl = 0) {
  let last = from;
  for (let i = 0; i < tip.length; i++) {
    const r = radius(i), way = angle + curl * (i + 1), x = last[0] + Math.sin(way) * step, y = last[2] + Math.cos(way) * step;
    const top = widest(surface, x, y, r) + r;
    if (top > last[1] + step) {
      tip[i][0] = last[0];
      tip[i][2] = last[2];
      tip[i][1] = last[1] + step * 0.8;
    } else {
      tip[i][0] = x;
      tip[i][2] = y;
      tip[i][1] = Math.max(top, last[1] - step);
    }
    last = tip[i];
  }
  return tip;
}

// The direction, near the arm's own, in which the tip has the most level place to lie.
export function tipWay(from, angle, length, radius, surface) {
  let best = angle, least = Infinity;
  for (const turn of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
    let cost = Math.abs(turn) * 3;
    for (const t of [0.35, 0.7, 1]) {
      const h = widest(surface, from[0] + Math.sin(angle + turn) * length * t, from[2] + Math.cos(angle + turn) * length * t, radius);
      cost += clamp(Math.abs(h + radius - from[1]), 0, 40);
    }
    if (cost < least) [best, least] = [angle + turn, cost];
  }
  return best;
}

// The curve a limb is drawn along. Joints clear of a building can still cut its corner on the way
// from one to the next, so every point drawn is moved out, and the bends evened out around that.
export function drape(points, radius, surface, first = 0) {
  const n = points.length;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = first; i < n; i++) clear(points[i], radius(i), surface);
    if (pass < 2) for (const start of [1, 2]) for (let i = start; i < n - 1; i += 2) for (let a = 0; a < 3; a++)
      points[i][a] = mix(points[i][a], (points[i - 1][a] + points[i + 1][a]) / 2, 0.5);
  }
  return points;
}
