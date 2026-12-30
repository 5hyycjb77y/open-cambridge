// Local feet from the parking side of Marsh Post. The two low walks
// follow the arms of City footpath 554 to different door thresholds.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { blend } from "./ramp-rails.mjs";
import { flag } from "./flag.mjs";

const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.379;
function walk(f, p, x, z, a, b, start, width, floor) {
  const center = (t) => blend(x, a, (t - z) / (b - z));
  const level = (u, t) => blend(floor, ground(f, u, b) + 0.037, (t - z) / (b - z));
  const face = p.object ?? p.form;
  const point = (t, i) => {
    const u = center(t) + (i * width) / 2;
    return [u, level(u, t), t];
  };
  let t = start;
  for (let k = 0; k < 5; k++) {
    const d = z + (k * (b - z)) / 4;
    const [l, r] = [point(t, -1), point(t, 1)],
      [L, R] = [point(d, -1), point(d, 1)];
    const tint = k % 2 ? 0xbcb6aa : 0xb8b2a6;
    face([l, r, L], 0, tint, "plan");
    face([r, R, L], 0, tint, "plan");
    for (const [j, q] of [
      [l, L],
      [r, R],
    ])
      face([j, q, [q[0], -1.869, d], [j[0], -1.869, t]], 0, 0x958c7d, "side");
    if (k > 0 && f.fine) rail(p, L[0], L[1] + 0.012, R[0], R[1] + 0.012, d, 0.035, 0.061, 0x827f75);
    t = d;
  }
  return (u, v) => (v >= start && v <= b && Math.abs(u - center(v)) <= width / 2 ? level(u, v) : undefined);
}

function colors(f, p) {
  // Median of the four highest pole returns, measured in the eave
  // frame. Add the wall setback to the depth at the last step.
  const x = -12.87,
    z = 14.616 + 1.259,
    top = 37.491,
    h = ground(f, x, z);
  p.box(x, h - 0.66, z, 2.11, 0.938, 2.142, 0xbab8a8);
  p.column(x, h + 0.235, z, 0.599, 0.665, 0x6e7473);
  p.column(x, h + 0.758, z, 0.268, top - h - 0.758, 0xb1b1aa);
  p.column(x, top - 0.28, z, 0.414, 0.362, 0xbdb19a);
  p.column(x, top + 0.081, z, 0.476, 0.41, 0xb39954);
  if (f.dist < 178) {
    p.column(x - 0.224, h + 5.36, z, 0.049, top - h - 5.902, 0xc2b59e);
    p.box(x - 0.221, h + 4.245, z, 0.107, 1.201, 0.279, 0x989992);
  }
  flag(f, p, x, top - 1.338, z);
  // The second dark flag hangs beneath the striped one.
  const face = p.object ?? p.form;
  const point = (s, t) => [
    x + 0.185 + s * (2.774 - 1.016 * t),
    top - 5.981 - 2.326 * t - 3.612 * s ** 1.373,
    z + 0.082 + 0.375 * s * Math.sin(s * 12 + 2 * t),
  ];
  const n = f.fine ? 10 : 4;
  for (let j = 0; j < n; j++) {
    const u = j / n,
      v = (j + 1) / n;
    face([point(u, 0), point(u, 1), point(v, 1), point(v, 0)], 0, j % 3 ? 0x282828 : 0x343437);
  }
  if (f.fine)
    for (const d of [-0.061, 0.061]) {
      const corners = Array.from({ length: 16 }, (_, j) => {
        const a = (j * Math.PI) / 8;
        return point(0.365 + 0.117 * Math.cos(a), 0.51 + 0.145 * Math.sin(a));
      });
      face(corners, d, 0xa09e94);
    }
}

export function forecourt(f, p) {
  colors(f, p);
  const post = walk(f, p, -3.466, 9.046, -2.734, 21.806, 0.12, 5.599, 0.893);
  const green = walk(f, p, -26.401, 4.168, -23.421, 17.011, -0.083, 4.51, 0.862);
  f.walkLevel = (x, z) => post(x, z) ?? green(x, z);
  // Fix the edges of the lawn along the asphalt and at the side exit.
  p.apron(
    [
      [-20.881, 0.141],
      [-8.104, 0.141],
      [-8.362, 2.902],
      [-20.356, 3.192],
    ],
    0x654a36,
    false,
    "bed",
  );
  p.apron(
    [
      [47.02, 0.31],
      [47.191, -35.046],
      [77.041, -35.171],
      [77.113, -0.348],
      [53.322, 0.31],
    ],
    0xb7ab97,
  );
  if (f.dist < 170)
    for (let j = 0; j < 4; j++) {
      const t = -6.922 - j * 7.115;
      p.apron(
        [
          [47.32, t],
          [76.805, t],
          [76.805, t + 0.074],
          [47.32, t + 0.074],
        ],
        0x968b78,
        true,
      );
    }
}

// Two tables on the patio in the 2021 aerial and laser survey.
// They are movable. The edge profile and bracing are estimates.
export function tables(f, p) {
  if (f.dist > (f.mobile ? 169 : 294)) return;
  for (const [x, z] of [
    [62.156, -26.162],
    [70.037, -25.827],
  ]) {
    const y = ground(f, x, z),
      q = pivot(p, x, z, Math.PI / 2, y);
    for (let j = 0; j < 6; j++) q.box(0, 2.37, (j - 2.5) * 0.476, 6.214, 0.172, 0.455, j % 2 ? 0x876146 : 0x8b684e);
    for (const side of [-1, 1]) {
      for (const k of [-1, 1]) q.box(0, 1.241, side * 2.063 + 0.236 * k, 6.133, 0.144, 0.456, 0x815d43);
      const r = pivot(q, side * 1.796, 0, -Math.PI / 2);
      r.box(0, 1.016, 0, 4.872, 0.237, 0.218, 0x4b493e);
      for (const d of [-1, 1]) rail(r, d * 1.87, -0.239, d * 0.752, 2.378, 0, 0.241, 0.307, 0x594b39);
    }
  }
}

// The near pickets and short solid return share their survey endpoints
// with the two replacement sections in neighborhood-gates.
function fence(f, p, x, z, a, b, height, solid = false) {
  const span = Math.hypot(a - x, b - z),
    runs = Math.ceil(span / 7.895);
  const q = pivot(p, x, z, Math.atan2(z - b, a - x));
  const h = (t) => ground(f, x + (a - x) * t, z + (b - z) * t);
  const plank = solid ? 0x834f3e : 0x623f31,
    bar = solid ? 0x663f33 : 0x523627;
  for (let j = 0; j <= runs; j++) {
    const t = j / runs,
      y = h(t),
      u = t * span;
    q.box(u, y - 0.387, 0, 0.417, height + 0.536, 0.443, bar);
    q.box(u, y + height + 0.129, 0, 0.534, 0.132, 0.555, plank);
    if (j === runs) continue;
    const v = (j + 1) / runs;
    for (const level of [0.474, height - 0.525])
      rail(q, u, y + level, v * span, h(v) + level, -0.088, 0.198, 0.177, bar);
    const n = Math.round(span / runs / (solid ? 0.482 : 0.584));
    for (let k = 0; k < n; k++) {
      const at = t + (k + 0.5) / n / runs;
      q.box(
        at * span,
        h(at) + 0.085,
        0.084,
        span / runs / n - (solid ? 0.015 : 0.105),
        height - 0.127,
        0.108,
        k % 3 ? plank : solid ? 0x875442 : 0x684434,
      );
    }
  }
}
export function postFence(f, p) {
  fence(f, p, 11.79, 47.259, 4.11, 4.939, 3.878);
  fence(f, p, 4.11, 4.939, 1.13, 4.719, 3.878);
  fence(f, p, -41.61, 0.059, -34.229, -0.073, 5.76, true);
}
