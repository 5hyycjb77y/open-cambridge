// White replacement sash within the original paired brick openings.
// The bottom three storeys have a flared lintel with three stone keys.
import { screenedGlass } from "../screened-glass.mjs";
import { glazing } from "./glazing.mjs";

export const brick = 0x80483b,
  stone = 0xb6a38b,
  cream = 0xefece1,
  ledge = 0xd2cec2,
  red = 0x6f3d32;
const key = 0xd0b798,
  returnBrick = 0x874b3b;
const openings = [
  [11.07, 6.39],
  [21.88, 6.43],
  [32.47, 6.38],
  [42.31, 4.25],
];

function lintel(f, p, x, y, w) {
  const span = w / 2 + 0.19;
  // Mortar and joints angle toward the sill. Keep the three
  // contrasting stones and lose the individual headers in the distance.
  const segment = (a, b, z, tint) =>
    p.form(
      [
        [x + a * span, y],
        [x + b * span, y],
        [x + b * (span + 0.44), y + 1.08],
        [x + a * (span + 0.44), y + 1.08],
      ],
      z,
      tint,
    );
  segment(-1, 1, 0.144, f.fine ? stone : red);
  if (f.fine) for (let i = -5; i < 5; i++) segment(i * 0.2 + 0.014, i * 0.2 + 0.192, 0.16, returnBrick);
  if (f.dist > 305) return;
  for (const a of [-0.884, 0, 0.884]) segment(a - 0.105, a + 0.105, 0.188, key);
}

export function sash(f, p, x, floor, w = 2.96, keys = true) {
  const [y, h] = openings[floor];
  const narrow = w < 1.8;
  glazing(f, p, x, y, w, h, { z: 0.217, kind: screenedGlass, tint: cream, bar: narrow ? 0.149 : 0.199 });
  if (f.dist < 352)
    p.form(
      [
        [x - w / 2, y + h * 0.5],
        [x + w / 2, y + h * 0.5],
        [x + w / 2, y + h * 0.5 + 0.19],
        [x - w / 2, y + h * 0.5 + 0.19],
      ],
      0.311,
      cream,
    );
  p.box(x, y - 0.35, 0.196, w + 0.578, 0.234, 0.622, ledge);
  if (!keys) return;
  if (floor === 3) p.box(x, y + h + 0.18, 0.074, w + 0.376, 0.718, 0.17, red);
  else lintel(f, p, x, y + h + 0.207, w);
}

export function stack(f, p, x, base = true) {
  for (let i = 0; i < 4; i++) sash(f, p, x, i);
  if (base) {
    glazing(f, p, x, 4.54, 2.93, 3.21, { tint: ledge, kind: 4, z: 0.23 });
    p.box(x, 4.276, 0.21, 3.39, 0.202, 0.55, stone);
  } else if (f.fine) {
    p.box(x, 8.74, 0.186, 3.31, 2.11, 0.228, ledge);
    p.box(x, 9.06, 0.328, 2.869, 1.56, 0.11, cream);
  }
}

export function courses(f, p, ends = true) {
  const w = f.w;
  p.box(w / 2, 8.04, 0.137, w + 0.31, 0.69, 0.411, stone);
  p.box(w / 2, 8.71, 0.04, w, 0.25, 0.258, red);
  p.box(w / 2, 10.31, 0.051, w, 0.49, 0.297, stone);
  for (const y of [20.02, 30.61, 41.18, 48.01]) p.box(w / 2, y, 0.05, w, 0.21, 0.257, red);
  if (!ends) return;
  // The projecting blocks are brick, with shadows between courses.
  for (const x of [2.54, w - 2.54]) {
    p.box(x, 8.83, 0.053, 4.97, 39.45, 0.281, red);
    if (f.dist < 303) for (let i = 0; i < 30; i++) p.box(x, 8.89 + i * 1.311, 0.215, 4.88, 1.11, 0.208, brick);
  }
}

export function cornice(f, p, x, w, y = 49.6) {
  p.box(x, y - 1.33, 0.37, w + 0.47, 0.433, 0.9, ledge);
  p.box(x, y - 0.73, 0.451, w + 0.99, 0.652, 1.38, cream);
  p.box(x, y - 0.141, 0.548, w + 1.35, 0.325, 1.756, ledge);
  if (f.dist > 213) return;
  const n = Math.ceil(w / 1.16);
  for (let i = 0; i < n; i++) p.box(x + w * ((i + 0.5) / n - 0.5), y - 1.23, 0.894, 0.476, 0.58, 0.558, cream);
}

// The flat wings have a parapet well above the roof surface. Each
// stretch of white balusters has a real opening behind it.
export function parapet(f, p, spans = []) {
  const w = f.w;
  cornice(f, p, w / 2, w);
  const y = f.h - 0.066;
  p.box(w / 2, y, -0.42, w, 0.767, 1.06, ledge);
  p.box(w / 2, 53.21, -0.41, w + 0.22, 0.35, 1.27, cream);
  const panel = (a, b) => {
    if (b - a < 0.1) return;
    const mid = (a + b) / 2;
    p.box(mid, y + 0.538, -0.45, b - a, 3.18, 1.016, brick);
    if (f.dist < 276 && b - a > 2) {
      p.box(mid, y + 0.961, 0.106, b - a - 1.03, 2.37, 0.181, red);
      p.box(mid, y + 1.168, 0.214, b - a - 1.55, 1.93, 0.117, returnBrick);
    }
  };
  let a = 0;
  for (const [x, width] of spans) {
    panel(a, x - width / 2);
    const count = Math.ceil(width / 0.84),
      step = width / count;
    for (let j = 0; j <= count; j++) {
      const b = x - width / 2 + step * j;
      p.box(b, y + 0.52, -0.419, j === 0 || j === count ? 0.41 : 0.231, 3.24, 0.572, cream);
      if (f.dist < 210 && j && j < count) {
        p.box(b, y + 1.014, -0.42, 0.46, 1.013, 0.654, ledge);
        p.box(b, y + 2.603, -0.42, 0.425, 0.198, 0.655, cream);
      }
    }
    p.box(x, y + 3.273, -0.39, width, 0.36, 0.838, cream);
    a = x + width / 2;
  }
  panel(a, w);
}
