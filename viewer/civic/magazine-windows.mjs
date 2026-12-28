// 35 Magazine. Three lancets under blind roundels, two wheels at the
// capped corner and long narrow lights in both galleries. The small
// shapes in the leadwork are an original colour study.
import { arc, archTrim, arched, disk, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
export const white = 0xece8df,
  paint = 0xd7d3cc,
  shade = 0x969189,
  bronze = 0x70553a,
  slate = 0x39383b;
const lead = 0x49443b,
  pane = 0x495355,
  light = 0x979684,
  dark = 0x3a3f45;
function jewel(p, x, y, r, h, z, tone) {
  p.form(
    [
      [x - r, y],
      [x, y + h],
      [x + r, y],
      [x, y - h],
    ],
    z,
    tone,
  );
}
function petal(p, x, y, r, h, a, z, tone) {
  const cos = Math.cos(a),
    sin = Math.sin(a);
  const shape = arc(0, 0, r, h, 10, 0, Math.PI * 2).slice(1);
  p.form(
    shape.map(([u, v]) => [x + u * cos - v * sin, y + v * cos + u * sin]),
    z,
    tone,
  );
}
export function wheel(f, p, x, y) {
  // Eight paired heart shapes surround a small boss on each face.
  const far = f.dist > (f.mobile ? 167 : 397);
  for (const [r, d, c] of [
    [5.41, 0.22, shade],
    [5.12, 0.31, white],
    [4.58, 0.43, paint],
    [4.39, 0.53, dark],
    [4.18, 0.62, white],
  ])
    disk(p, x, y, d, r, c, far ? 18 : 36);
  for (let j = 0; j < 8; j++) {
    const a = ((j + 0.5) * Math.PI) / 4,
      s = Math.sin(a),
      c = Math.cos(a);
    const point = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    p.form([point(0.44, 0), point(3.02, 0.88), point(3.33, 0), point(3.02, -0.88)], 0.68, bronze);
    for (const d of [-1, 1]) {
      const [X, Y] = point(3.02, d * 0.49);
      disk(p, X, Y, 0.704, 0.57, dark, 9);
      if (far) continue;
      const [A, B] = point(2.56, d * 0.43);
      petal(p, A, B, 0.82, 0.23, a + d * 0.25, 0.726, lead);
      disk(p, X, Y, 0.761, 0.21, d > 0 ? light : pane, 8);
    }
    if (!far) {
      stroke(p, ...point(0.89, 0), ...point(3.17, 0), 0.784, 0.13, white);
      disk(p, ...point(1.39, 0), 0.809, 0.2, white, 8);
    }
  }
  disk(p, x, y, 0.83, 0.65, paint);
  disk(p, x, y, 0.88, 0.38, lead);
  archTrim(p, x, y - 0.49, 0.31, 6.68, 7.12, 0.96, white);
  archTrim(p, x, y - 0.49, 0.47, 6.68, 7.12, 0.19, shade);
  jewel(p, x, y + 7.89, 0.73, 1.48, 0.55, bronze);
  for (const d of [-1, 1]) {
    petal(p, x + d * 0.88, y + 7.29, 0.76, 0.42, -d * 0.64, 0.617, bronze);
    if (!far) disk(p, x + d * 1.28, y + 6.86, 0.677, 0.33, lead, 10);
  }
}
function paintGlass(p, x, y, w, h, seed) {
  const mid = y + h * 0.42;
  for (let k = 0; k < 5; k++) {
    const a = y + ((k + 0.53) * h) / 5;
    jewel(p, x, a, w * 0.39, h * 0.095, 0.39, [0x657977, 0x88695a, 0x64747a, 0x898672, 0x70616b][(k + seed) % 5]);
    if (k % 2) for (const d of [-1, 1]) petal(p, x + w * d * 0.21, a, w * 0.17, h * 0.032, d * 0.59, 0.41, light);
    disk(p, x, a, 0.446, w * 0.084, seed % 2 ? 0x968c62 : 0xa79d7f, 8);
  }
  const r = w * 0.37;
  for (const side of [-1, 1]) {
    const s = x + side * r;
    stroke(p, s, y + 0.2, s, y + h, 0.481, 0.059, bronze);
    for (let j = 1; j < 6; j++) {
      const a = y + (j * h) / 6;
      stroke(p, s, a - 1, s - side * r * 0.29, a, 0.46, 0.051, light);
      stroke(p, s, a + 1, s - side * r * 0.29, a, 0.46, 0.051, light);
    }
  }
  jewel(p, x, mid, w * 0.28, 0.73, 0.52, 0x92826c);
  jewel(p, x, mid, w * 0.18, 0.5, 0.55, 0x714a46);
}
// The painted openings rest just in front of a deep grey recess.
export function lancet(f, p, x, y, w, h, seed, top = w * 0.5, central = false) {
  const r = w / 2,
    spring = y + h - top;
  arched(p, x, spring, 0.21, r + 0.21, top + 0.22, y - 0.13, lead);
  arched(p, x, spring, 0.32, r - 0.11, top - 0.1, y + 0.12, pane);
  archTrim(p, x, spring, 0.45, r + 0.15, top + 0.21, central ? 0.29 : 0.48, white);
  for (const d of [-1, 1])
    p.box(x + d * (r + 0.29), y - 0.22, 0.19, central ? 0.37 : 0.53, spring - y + 0.31, 0.52, white);
  if (!central) p.box(x, y - 0.48, 0.19, w + 1.27, 0.49, 0.73, paint);
  if (f.dist > (f.mobile ? 138 : 295)) return;
  archTrim(p, x, spring, 0.48, r - 0.14, top - 0.07, 0.18, shade);
  paintGlass(p, x, y + 0.31, w - 0.27, spring - y - 0.31, seed);
  for (let i = 1; i < 5; i++) {
    const Y = y + ((spring - y) * i) / 4;
    p.box(x, Y, 0.55, w + 0.18, 0.12, 0.14, lead);
  }
  if (f.fine) {
    for (const d of [-1, 1]) p.box(x + d * (r - 0.27), y, 0.553, 0.118, spring - y, 0.13, lead);
    petal(p, x, spring + 0.42, r * 0.6, 0.57, 0, 0.441, light);
    disk(p, x, spring + 0.41, 0.5, 0.29, bronze, 9);
    p.box(x, spring - 0.13, 0.541, w, 0.13, 0.11, lead);
  }
}
export function triplet(f, p, x) {
  const y = 28.87,
    w = 14.12,
    spring = 44.31;
  arched(p, x, spring, 0.113, w / 2 + 1.09, 13.37, y - 0.27, paint, true);
  archTrim(p, x, spring, 0.413, w / 2 + 0.57, 12.68, 0.68, white, true);
  archTrim(p, x, spring, 0.433, w / 2 + 0.29, 11.88, 0.38, shade, true);
  archTrim(p, x, spring, 0.457, w / 2 + 0.37, 9.77, 0.26, white);
  archTrim(p, x, spring, 0.522, w / 2 + 0.17, 9.52, 0.21, bronze);
  jewel(p, x, 55.67, 1.4, 2.49, 0.593, white);
  p.form(
    [
      [x - 1.07, 57.22],
      [x - 0.64, 54.27],
      [x + 0.64, 54.27],
      [x + 1.07, 57.22],
      [x, 57.66],
    ],
    0.612,
    bronze,
  );
  for (const d of [-1, 0, 1]) {
    const X = x + 4.91 * d,
      Y = d ? 48.19 : 50.57,
      r = d ? 1.82 : 2.15;
    disk(p, X, Y, 0.426, r + 0.29, shade);
    disk(p, X, Y, 0.52, r + 0.12, white);
    jewel(p, X, Y + 0.31, 0.15, 0.85, 0.56, bronze);
    disk(p, X, Y + 0.91, 0.59, 0.18, bronze, 8);
    if (d && f.fine) {
      petal(p, x + 2.78 * d, 54.78, 1, 0.47, -d * 0.61, 0.54, bronze);
      disk(p, x + 2.78 * d, 54.78, 0.59, 0.26, paint, 9);
    }
    lancet(f, p, x + 4.84 * d, y, d ? 3.82 : 4.64, d ? 16.74 : 18.7, d + 2, d ? 2.38 : 2.66, true);
  }
  p.box(x, y - 0.45, 0.32, w + 1.47, 0.49, 0.89, white);
  for (const a of [-7.71, -2.66, 2.66, 7.71]) {
    const X = x + a,
      end = Math.abs(a) < 3 ? 44.15 : 43.58;
    p.column(X, y, 0.499, 0.48, end - y, white);
    p.box(X, end - 0.36, 0.48, 0.94, 0.46, 0.88, shade);
    p.box(X, end + 0.05, 0.48, 1.09, 0.28, 1, paint);
    p.box(X, y, 0.48, 0.74, 0.93, 0.75, paint);
  }
}
export function sash(f, p, x, y = 5.12) {
  glazing(f, p, x, y, 4.23, 7.23, { cols: 2, rows: 2, bar: 0.32, tint: white, z: 0.321 });
  p.box(x, y + 3.77, 0.39, 4.29, 1.39, 0.27, paint);
  p.box(x, y - 0.41, 0.22, 4.91, 0.39, 0.76, white);
  p.box(x, y + 7.48, 0.22, 4.89, 0.24, 0.68, white);
}
