// Court paving, the two wells beside the main entrance and the raised
// wooden walk on the far side of the sixth-grade building.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.382;
const wood = 0x8a6040,
  top = 0xb68454,
  metal = 0x878782,
  stone = 0xafa697;

function railing(p, x, z, a, b, y, h, solid = false) {
  const d = Math.hypot(a - x, b - z),
    q = pivot(p, x, z, Math.atan2(z - b, a - x));
  const n = Math.ceil(d / (solid ? 0.43 : 4.96));
  for (let j = 0; j <= n; j++) {
    const w = solid ? (j === n || j % 8 === 0 ? 0.228 : 0.098) : 0.114;
    q.box((d * j) / n, blend(y, h, j / n) - 0.187, 0, w, 3.318, w, solid ? wood : metal);
  }
  if (solid) rail(q, 0, y + 0.312, d, h + 0.312, 0, 0.179, 0.23, wood);
  rail(q, 0, y + 3.102, d, h + 3.102, 0, solid ? 0.211 : 0.159, solid ? 0.383 : 0.183, solid ? top : metal);
  if (!solid) for (let j = 1; j < 5; j++) rail(q, 0, y + 0.554 * j, d, h + 0.554 * j, 0, 0.026, 0.038, metal);
}

// Keep the City line for the rounded edge of the east well. The rail
// and its curb replace the tall generic wall only in this illustration.
export const sixthWall = [
  -69862, -22897, -69839, -22889, -69830, -22980, -69850, -23086, -69889, -23120, -70065, -23160, -70078, -23114,
];
function well(f, p) {
  const pts = [];
  for (let i = 0; i < sixthWall.length; i += 2) {
    const a = sixthWall[i] / 10 - f.X,
      b = sixthWall[i + 1] / 10 - f.Y;
    pts.push([a * f.u + b * f.v, a * f.v - b * f.u]);
  }
  // Walk smooths the lowered wells into the entry grade. Carry hard
  // paving all the way to each side door and leave soil under the rail.
  p.apron([...pts, [16.75, 3.36], [16.75, -11.97], [47.09, -11.97], [47.09, -12.81]], 0xded7ca);
  p.apron(
    [
      [-23, -11.98],
      [-0.04, -11.98],
      [-0.04, 0.1],
      [-23, -4.86],
    ],
    0xccc5ba,
  );
  p.apron(
    [
      [23.18, 4.27],
      [44.25, 3.64],
      [45.37, 5.66],
      [40.84, 8],
      [23.29, 7.86],
    ],
    0x69533d,
    true,
    "bed",
  );
  railing(p, 22.79, 3.36, 22.79, -7.91, ground(f, 22.79, 3.36) + 0.113, ground(f, 22.79, -7.91) - 1.31);
  railing(p, -4.11, -4.83, -4.11, -9.18, ground(f, -4.11, -4.83), ground(f, -4.11, -9.18) - 1.26);
  for (let j = 1; j < pts.length; j++) {
    const [x, z] = pts[j - 1],
      [u, v] = pts[j],
      a = ground(f, x, z),
      b = ground(f, u, v);
    const q = pivot(p, x, z, Math.atan2(z - v, u - x));
    rail(q, 0, a - 0.108, Math.hypot(u - x, v - z), b - 0.108, 0, 0.68, 0.444, stone);
    railing(p, x, z, u, v, a + 0.113, b + 0.113);
  }
}

export const deckHeight = (f) => (f.rise ? 10.016 : 6.83);

export function backSteps(f, p) {
  const level = deckHeight(f),
    start = 31.27,
    end = 41.19,
    lower = ground(f, end, -51.73);
  const levelAt = (x) => blend(level, lower, (x - start) / (end - start));
  const mid = -51.76;
  f.walkLevel = (x, z) => {
    if (z >= -59.05 && z <= -53.27 && x >= -0.04 && x <= 22.16) return level;
    if (z >= -54.43 && z <= -49.08 && x >= -12.32 && x <= end) return levelAt(x);
  };
  for (const [a, b, c, d] of [
    [-12.32, -54.43, 0, -49.08],
    [16.71, -54.43, start, -49.08],
    [0, -54.43, 16.71, -53.33],
    [-0.04, -59.05, 22.16, -54.43],
  ]) {
    p.box((a + c) / 2, level - 0.659, (b + d) / 2, c - a, 0.673, d - b, top);
    for (const x of [a + 0.19, c - 0.19, (a + c) / 2])
      for (const z of [b + 0.168, d - 0.168]) p.box(x, -0.02, z, 0.412, level - 0.522, 0.412, wood);
    if (f.dist < 127)
      for (let u = a + 0.625; u < c; u += 0.625) p.box(u, level - 0.014, (b + d) / 2, 0.028, 0.031, d - b, wood);
  }
  // Slatted screen below the upper deck.
  const count = Math.floor((level - 0.87) / 0.558);
  for (let i = 0; i < count; i++) {
    p.box(11.07, 0.41 + i * 0.558, -58.92, 22.12, 0.34, 0.122, wood);
    p.box(22.045, 0.41 + i * 0.558, -56.73, 0.134, 0.34, 4.62, wood);
  }
  const n = 10,
    w = (end - start) / n;
  for (let i = 0; i < n; i++) {
    const y = blend(level, lower, (i + 1) / (n + 1)),
      x = start + (i + 0.5) * w;
    p.box(x, y - 0.712, mid, w, 0.72, 5.16, wood);
    p.box(x + 0.058, y - 0.124, mid, w + 0.141, 0.139, 5.25, top);
  }
  for (const z of [-54.22, -49.25]) {
    rail(p, start, level - 0.417, end, lower - 0.412, z, 0.854, 0.237, metal);
    railing(p, start, z, end, z, level, lower, true);
    railing(p, z < -52 ? 22.06 : 17.19, z, start, z, level, level, true);
  }
  for (const [x, z, a, b] of [
    [-12.18, -49.18, -12.18, -54.32],
    [-12.18, -54.32, 0.119, -54.32],
    [0.119, -54.32, 0.119, -58.96],
    [0.119, -58.96, 22.06, -58.96],
    [22.06, -58.96, 22.06, -54.22],
  ]) {
    railing(p, x, z, a, b, level, level, true);
  }
  // Narrow footpath to the bend in the mapped retaining wall.
  p.apron(
    [
      [27, -54.19],
      [40.02, -62.32],
      [45.98, -50.97],
      [45.7, -49.22],
      [31.11, -49.35],
    ],
    0xafa996,
  );
}
// The large red chair stands next to the tree at the west edge of the
// brick court. Set the back at a rake and round off the top of the boards.
function chair(f, p) {
  const x = -10.35,
    z = 19.24;
  const q = pivot(p, x, z, 1.31, ground(f, x, z)),
    red = 0xb6362a,
    shadow = 0x8b2b23;
  for (const a of [-1, 1]) {
    q.box(a * 1.653, -0.152, 1.346, 0.31, 3.03, 0.367, red);
    const side = pivot(q, a * 1.482, 0, Math.PI / 2);
    rail(side, -1.631, 1.921, 2.267, 0.093, 0, 0.429, 0.252, shadow);
    rail(side, -1.671, 1.965, 1.601, 1.127, 0, 0.238, 0.24, red);
    q.box(a * 1.664, 2.829, 0.093, 0.734, 0.175, 3.974, red);
  }
  q.box(0, 2.596, -1.536, 3.959, 0.228, 0.268, shadow);
  for (let j = 0; j < 9; j++) q.box(0, 1.213 + 0.093 * j, -1.361 + 0.355 * j, 3.193, 0.143, 0.333, red);
  for (let i = -3; i <= 3; i++) {
    const h = 5.75 - 0.069 * i * i;
    const side = pivot(q, i * 0.43, -1.178, Math.PI / 2);
    rail(side, 0, 1.143, (h - 1.143) * 0.353, h, 0, 0.178, 0.397, i % 2 === 0 ? red : 0xb23229);
  }
}

export function court(f, p, y) {
  for (const x of [2.86, f.w - 2.86]) {
    p.box(x, y - 0.163, 1.523, 4.754, 1.445, 2.276, 0xa16c39);
    for (let i = 0; i < 6; i++) p.box(x, y + 1.28, 0.532 + 0.399 * i, 4.82, 0.117, 0.375, 0xcf9958);
    for (let i = 1; i < 5; i++) p.box(x, y + 0.286 * i, 2.668, 4.751, 0.033, 0.027, wood);
  }
  // Paved threshold between the benches meets the brick at the inlay.
  p.apron(
    [
      [-0.4, -0.9],
      [17.68, -0.9],
      [17.68, 5.14],
      [-0.4, 5.14],
    ],
    0xd9cdbc,
    true,
  );
  well(f, p);
  railing(p, -22.76, -4.87, -4.11, -4.83, ground(f, -22.76, -4.87), ground(f, -4.11, -4.83));
  // Turn around the slab at the entrance and the two trees on the west.
  p.apron(
    [
      [-14.63, 3.99],
      [-4.1, 7.88],
      [-3.21, 12.75],
      [-5.82, 16.14],
      [-7.32, 16.75],
      [-7.13, 25.39],
      [-3.24, 26.07],
      [-0.5, 29.5],
      [-0.49, 33.36],
      [-3.19, 36.5],
      [-9.87, 36.43],
      [-9.99, 44.54],
      [18.62, 44.86],
      [18.84, 24.73],
      [45.36, 24.95],
      [45.46, 8.88],
      [18.43, 8.45],
      [18.44, -0.43],
      [17.75, -0.46],
      [17.68, 5.14],
      [-0.4, 5.14],
      [-0.47, -0.39],
      [-3.42, -0.39],
      [-14.63, -4.09],
    ],
    0xb1735b,
    true,
    "brick",
  );
  for (const x of [3.7, 11.53])
    for (const z of [15.92, 24.65, 33.38, 42.11]) {
      const ux = x + (z === 24.65 || z === 42.11 ? 3.859 : 0);
      p.box(ux, ground(f, ux, z) - 0.12, z, 1.694, 0.164, 1.698, 0xc5bcb0);
    }
  for (const [x, z, a] of [
    [-7.92, 14.35, 0.11],
    [-4.44, 16.31, -0.917],
    [-5.14, 23.32, 0.711],
    [-8.46, 25.47, -0.13],
  ]) {
    p.box(x, ground(f, x, z) - 0.247, z, 3.49, 1.448, 1.75, 0xc1b7aa, 0, a);
  }
  chair(f, p);
}
