// Wooden double door, gates, lights and notice cases on Columbia St.
import { arc, archTrim, arched, disk, stroke } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
const white = 0xeee7d9,
  cream = 0xb9ab99,
  stone = 0x8a8177,
  light = 0xfdd59a,
  oak = 0x964f2c,
  grain = 0xb76b39,
  recess = 0x4e291d,
  steel = 0x302b29,
  brass = 0xb58a4e,
  navy = 0x394760;
function panel(p, x, y, w, h) {
  p.box(x, y, -2.71, w, h, 0.17, recess);
  p.box(x, y + 0.12, -2.623, w - 0.24, h - 0.24, 0.1, grain);
  p.box(x, y + 0.15, -2.565, w - 0.32, h - 0.31, 0.06, oak);
}
function leaf(f, p, x, y, d) {
  p.box(x, y, -2.91, 3.3, 7.8, 0.31, oak);
  p.box(x - d * 1.52, y + 0.14, -2.68, 0.21, 7.47, 0.18, recess);
  p.box(x, y, -2.67, 3.31, 0.62, 0.18, brass);
  p.box(x, y + 0.57, -2.64, 3.32, 0.13, 0.24, recess);
  const A = y + 4.59,
    B = y + 6.05;
  arched(p, x, B, -2.69, 1.24, 1.34, A, recess);
  arched(p, x, B, -2.61, 1.09, 1.21, A + 0.1, grain);
  arched(p, x, B, -2.52, 0.58, 0.77, A - 0.03, steel);
  archTrim(p, x, B, -2.49, 0.6, 0.85, 0.18, recess);
  p.box(x, y + 4.47, -2.47, 2.49, 0.11, 0.14, recess);
  const k = x - 1.19 * d;
  p.box(k, y + 2.94, -2.49, 0.3, 1.11, 0.18, brass);
  p.box(k, y + 3.19, -2.32, 0.13, 0.53, 0.26, brass);
  if (!f.fine) return;
  for (const i of [-1, 0, 1]) {
    panel(p, x + 0.94 * i, y + 0.87, i ? 0.71 : 0.89, 2.49);
    panel(p, x + 0.94 * i, y + 3.57, i ? 0.71 : 0.89, 0.59);
  }
  for (const a of [-0.87, 0.87]) p.box(x + a, A, -2.54, 0.39, 1.61, 0.12, oak);
  p.box(x, B - 0.27, -2.41, 0.067, 1.19, 0.11, brass);
  p.box(x, B + 0.28, -2.38, 0.53, 0.073, 0.11, brass);
  disk(p, k, y + 3.91, -2.31, 0.103, steel, 10);
}
function gate(f, p, x, d, y) {
  const q = pivot({ ...p, form: p.object ?? p.form }, x, -1.48, -Math.PI / 2);
  q.box(0, y + 6.33, 0, 2.26, 0.18, 0.14, steel);
  q.box(0, y + 0.16, 0, 2.26, 0.16, 0.14, steel);
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.51;
    q.box(x, y + 0.1, 0, 0.096, 6.64, 0.14, steel);
    if (f.fine) q.box(x, y + 6.59, 0, 0.174, 0.19, 0.16, steel, 0.74);
  }
  p.box(x + d * 0.67, y + 6.8, 0.68, 0.52, 1, 0.47, brass);
  p.box(x + d * 0.67, y + 6.88, 0.91, 0.39, 0.75, 0.33, light);
  p.box(x + d * 0.67, y + 7.65, 0.89, 0.57, 0.21, 0.52, brass);
}
function pot(p, x, y) {
  const flower = 0xa15639;
  p.column(x, y, 0.92, 1.42, 1.13, flower);
  p.column(x, y + 0.96, 0.92, 1.64, 0.34, 0xc88355);
  p.column(x, y + 1.26, 0.92, 1.48, 0.11, recess);
  p.column(x, y + 1.36, 0.92, 0.16, 1.96, recess);
  for (let j = 0; j < 19; j++) {
    const a = j * 2.4,
      r = Math.sqrt((19 - j) / 19);
    p.column(
      x + 0.53 * r * Math.cos(a),
      y + 1.3 + j * 0.114,
      0.92 + 0.53 * r * Math.sin(a),
      0.78 * r + 0.21,
      0.48,
      [0x617140, 0x495b36, 0x42562e][j % 3],
    );
  }
}
export function entry(f, p, x) {
  const y = (f.rise?.(x) ?? 0) + 0.99,
    top = 9.09,
    w = 8.62,
    depth = 3.14;
  f.recess = arcade(f, top, [
    [-Infinity, x - w / 2, 0],
    [x - w / 2, x + w / 2, depth],
    [x + w / 2, Infinity, 0],
  ]);
  p.box(x, y - 0.84, -0.74, 11.2, 0.86, 4.9, stone);
  p.box(x, y - 0.12, 1.28, 11.27, 0.17, 1.84, cream);
  p.box(x, top - 0.14, -1.37, 9.06, 0.33, 3.59, cream);
  p.column(x, top - 0.46, -1.37, 0.91, 0.37, light);
  p.box(x, y, -3.04, 8.64, top - y, 0.26, recess);
  p.box(x, y, -2.67, 0.11, 7.8, 0.19, recess);
  for (const d of [-1, 1]) {
    const a = x + d * 4.38;
    p.box(a, y, -1.34, 0.26, top - y, 3.41, cream);
    p.box(a + d * 0.45, y, 0.39, 1.11, top - y, 0.84, white);
    p.box(a + d * 0.44, y + 0.86, 0.82, 0.39, 5.69, 0.09, 0x903a32);
    p.box(a + d * 0.39, y, 0.47, 1.24, 0.74, 0.89, white);
    leaf(f, p, x + 1.66 * d, y, d);
    gate(f, p, a - d * 0.24, d, y);
    if (f.fine) pot(p, x + 8.21 * d, (f.rise?.(x + 8.21 * d, 0.93) ?? 0) + 0.36);
  }
  p.box(x, top, 0.24, 10.99, 1.13, 0.93, white);
  p.box(x, top + 0.79, 0.49, 11.47, 0.37, 1.26, cream);
  p.box(x, top + 1.13, 0.43, 11.66, 0.21, 1.26, white);
  p.box(x, top - 0.12, 0.54, 11.31, 0.33, 0.93, white);
  // The name survives at a distance. Avoid publishing any hours from
  // older photographs on the little white board underneath.
  p.box(x, 10.51, 0.19, 8.14, 2.89, 0.38, navy);
  p.box(x, 10.56, 0.42, 8.08, 0.77, 0.13, white);
  p.sign(x, 12.31, 0.46, 6.12, 0.73, "PENTECOSTAL", null, white);
  p.sign(x, 11.55, 0.46, 6.06, 0.74, "TABERNACLE", null, white);
}
export function board(f, p, x) {
  p.box(x, 9.12, 0.41, 4.67, 3.76, 0.87, stone);
  p.box(x, 9.25, 0.91, 4.34, 3.43, 0.21, navy);
  p.box(x, 9.36, 1.06, 4.04, 2.55, 0.13, white);
  p.sign(x, 12.02, 1.1, 4.12, 0.51, "PENTECOSTAL TABERNACLE", null, white);
  p.form(arc(x, 10.69, 1.68, 0.82, 20, 0, Math.PI * 2).slice(1), 1.17, 0xcab067);
  p.box(x + 4.05, 11.06, 0.22, 3.48, 0.082, 0.12, steel);
  if (f.fine)
    for (let j = 0; j < 3; j++)
      stroke(p, x - 1.03, 10.36 + j * 0.31, x + 1.03, 10.36 + j * 0.31, 1.22, 0.04, stone);
  p.box(x + 4.24, 6.16, 0.19, 2.31, 1.42, 0.39, stone);
  p.box(x + 4.24, 6.21, 0.41, 2.17, 1.31, 0.15, steel);
  p.sign(x + 4.24, 6.39, 0.52, 1.93, 0.63, "1903", null, cream);
}
