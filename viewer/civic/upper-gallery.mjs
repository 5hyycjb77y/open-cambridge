// Renaissance Hall. The field side, recessed round end and inner gallery
// all belong to the 36.38 ft arc. Keep the lintels continuous across its
// individual planes. Bearings run clockwise from north.
import { wallSections, arcade } from "../shopfronts/arcade.mjs";
import { stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const cap = 0x8ca19c,
  patina = 0x7d9897,
  pale = 0xa9b7ae,
  lead = 0x475555,
  night = 0x313733,
  dark = 0x2e3736,
  silver = 0xadafa2,
  crease = 0x713a2c,
  terra = 0x9b513e;
const field = [358.8, 352.5, 349.6, 346.3, 341.2, 335, 332.1, 327.1, 323.2, 318.94, 318.54, 312.2, 306.2];

function courses(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 2.88, 0.104, w + 0.084, 2.95, 0.37, cap);
  p.box(w / 2, h - 0.185, 0.13, w + 0.137, 0.236, 0.653, pale);
  if (f.dist > 345) return;
  for (const y of [12.13, 16.46, 21.36, 26.26, 31.16]) p.box(w / 2, y, 0.014, w + 0.09, 0.219, 0.178, crease);
  p.box(0, h - 2.88, 0.291, 0.107, 2.88, 0.099, lead);
}

function notch(f, p, i) {
  // The upper opening widens in two stages. The folds return onto
  // the next facets either side of the central glazed strip.
  const { w } = f;
  if (i === 8) {
    glazing(f, p, w / 2, 17.3, w + 0.02, 16.07, { cols: 2, rows: 4, kind: 5, z: 0.254, tint: lead });
    p.box(w / 2, 16.87, 0.364, w + 0.16, 0.44, 0.81, pale);
    return;
  }
  const s = i === 7 ? 1 : -1;
  const a = s > 0 ? w : 0;
  const edge = [
    [a, 17.08],
    [a - 1.95 * s, 21.25],
    [a - 4.31 * s, 21.25],
    [a - 5.91 * s, 33.53],
  ];
  glazing(f, p, a - 2.91 * s, 17.22, 5.94, 16.17, { cols: 2, rows: 4, kind: 5, z: 0.25, tint: lead });
  const b = a - 6.4 * s;
  p.form([[b, 16.95], ...edge, [b, 33.53]], 0.452, terra);
  for (let k = 1; k < edge.length; k++) stroke(p, ...edge[k - 1], ...edge[k], 0.521, 0.431, pale);
  for (const y of [21.36, 26.26, 31.16]) {
    const d = 4.31 + (1.6 * (y - 21.25)) / 12.28;
    stroke(p, b, y, a - d * s, y, 0.473, 0.211, crease);
  }
}

function fieldBay(f, p) {
  const i = field.findIndex((a) => Math.abs(a - f.bearing) < 0.18),
    x = f.w / 2;
  courses(f, p);
  if (i < 0) return;
  if (i % 2 === 0) {
    const w = Math.min(f.w - 0.31, 6.12);
    glazing(f, p, x, 3.22, w, 10.07, { kind: 5, z: 0.243, tint: silver, cols: 3, transom: 2.66 });
    p.box(x, 2.94, 0.305, w + 0.28, 0.31, 0.73, lead);
    if (f.dist < 240) p.box(x, 10.47, 0.368, w + 0.31, 0.143, 0.22, lead);
  }
  if (i >= 7 && i <= 9) notch(f, p, i);
  else if (i === 2 || i === 10 || i === 12) {
    p.box(x, 20.84, 0.122, 4.04, 12.76, 0.369, patina);
    glazing(f, p, x, 21.77, 3.26, 11.78, { kind: i === 2 ? 4 : 5, z: 0.429, tint: patina, transom: 2.36 });
    p.box(x, 21.19, 0.54, 3.9, 0.41, 0.76, pale);
  }
}

function railing(f, p, x, y, w, z) {
  p.box(x, y + 3.17, z, w + 0.07, 0.14, 0.173, dark);
  p.box(x, y + 0.39, z, w, 0.127, 0.155, lead);
  if (f.dist > 233) return;
  const n = Math.ceil(w / (f.fine ? 0.48 : 0.88));
  for (let i = 0; i < n; i++) p.box(x + w * (i / n - 0.5), y, z, 0.086, 3.21, 0.103, dark);
}

function gallery(f, p) {
  const { w, h, bearing: a } = f;
  const x = w / 2;
  const bay = [128.32, 139.5, 152.23, 166.21].some((angle) => Math.abs(angle - a) < 0.6);
  p.box(x, h - 3.29, 0.14, w + 0.141, 3.35, 0.406, cap);
  p.box(x, h - 0.24, 0.18, w + 0.17, 0.314, 0.737, pale);
  if (!bay) return;
  // Paired lights at the lower levels, narrow French windows above.
  for (const y of [2.27, 13.59]) {
    glazing(f, p, x, y, w - 0.32, 8.64, { z: 0.283, kind: 5, tint: silver, cols: 3, transom: 1.39 });
    p.box(x, y - 0.192, 0.247, w + 0.13, 0.236, 0.664, pale);
  }
  glazing(f, p, x, 25.14, 3.47, 8.22, { z: 0.24, kind: 4, cols: 2, tint: silver });
  p.box(x, 24.81, 0.38, 3.98, 0.283, 1.11, pale);
  railing(f, p, x, 25.01, 3.92, 0.856);
}

function bow(f, p) {
  const { w } = f;
  p.box(w / 2, 33.14, 0.13, w + 0.17, 3.29, 0.47, cap);
  f.recess = arcade(f, 11.32, [
    [-Infinity, 2.09, 0],
    [2.09, 9.57, 4.17],
    [9.57, Infinity, 0],
  ]);
  glazing(f, p, 5.84, 2.43, 7.31, 8.9, { kind: 4, cols: 3, z: -4.031 });
  for (const t of [2.08, 9.57]) p.box(t, 0, -2.08, 0.34, 11.64, 4.31, terra);
  p.box(5.86, 11.27, -1.27, 7.62, 0.84, 5.86, lead);
  const x = 5.83;
  p.box(x, 12.06, 0.581, 7.52, 1.69, 1.55, cap);
  for (const s of [-1, 1]) {
    const q = pivot(p, x + s * 1.885, 0.9, 0.268 * s);
    glazing(f, q, 0, 13.67, 3.847, 8.62, { z: 0.26, kind: 5, tint: silver, transom: 1.44 });
    for (const y of [13.47, 22.35]) q.box(0, y, 0.05, 3.98, 0.27, 0.77, pale);
  }
  glazing(f, p, x, 25.11, 3.54, 8.17, { z: 0.29, kind: 4, cols: 2, tint: silver });
  railing(f, p, x, 25.04, 3.94, 0.852);
}

function loggia(f, p) {
  const { w } = f,
    x = w / 2;
  f.recess = wallSections(f, [
    [-Infinity, Infinity, -Infinity, 11.89, 4.14],
    [-Infinity, Infinity, 11.89, 23.83, 0],
    [-Infinity, Infinity, 23.83, 33.31, 4.14],
    [-Infinity, Infinity, 33.31, Infinity, 0],
  ]);
  p.box(x, 1.41, -4.113, w + 0.61, 10.74, 0.24, lead);
  p.box(x, 23.82, -4.115, w + 0.55, 9.72, 0.25, night);
  p.box(x, 11.72, -2.04, w + 0.18, 0.327, 4.56, dark);
  p.box(x, 23.6, -2.08, w + 0.29, 0.36, 4.62, patina);
  p.box(x, 33.24, -2.08, w + 0.22, 0.41, 4.62, lead);
  p.box(x, 21.53, 0.125, w + 0.16, 2.38, 0.44, patina);
  p.box(x, 33.27, 0.132, w + 0.152, 3.16, 0.46, cap);
  for (const y of [15.54, 19.81]) p.box(x, y, 0.04, w + 0.09, 0.216, 0.15, crease);
  railing(f, p, x, 23.91, w, -0.51);
  const pier = [139.1, 101.3, 57.5].some((angle) => Math.abs(angle - f.bearing) < 0.49);
  for (const [y, h, tone] of [
    [0, 11.86, terra],
    [23.8, 9.68, patina],
  ]) {
    if (pier) p.box(0, y, -1.37, 1.45, h, 3.12, tone);
    if (f.bearing < 40) p.box(w, y, -1.99, 1.31, h, 4.43, tone);
  }
}

export function renaissance(f, p) {
  const a = f.bearing;
  if (a > 300) fieldBay(f, p);
  else if (f.w > 10) bow(f, p);
  else if ((a > 124 && a < 141 && f.w < 5.1) || (a < 125 && Math.abs(a - 92.88) > 0.15)) loggia(f, p);
  else gallery(f, p);
}
