// Rindge Avenue. The high wheel and blind arches that follow both
// rakes of the front gable are visible from well across the street.
import { arc, archTrim, disk, rail, stroke } from "../district-stonework.mjs";

export const brick = 0x97764f,
  recess = 0x724936,
  sand = 0xb59870,
  trim = 0xc1b092,
  ash = 0x998d7c,
  slate = 0x494447,
  dark = 0x37302a,
  stone = 0xdacbb1,
  bronze = 0x496a64,
  glass = 0x263342;
const pi = Math.PI;

export function cornice(f, p, x, w, y, small = false) {
  const scale = small ? 0.58 : 1;
  p.box(x, y - 0.46 * scale, 0.12, w + 0.15, 0.72 * scale, 0.72 * scale, slate);
  p.box(x, y + 0.16 * scale, 0.25, w + 0.34, 0.27 * scale, 1.28 * scale, ash);
  p.box(x, y + 0.42 * scale, 0.27, w + 0.38, 0.21 * scale, 1.32 * scale, bronze);
  if (f.dist > 240 || small) return;
  const n = Math.round(w / 1.28);
  for (let i = 0; i < n; i++) p.box(x + w * ((i + 0.5) / n - 0.5), y - 1.09, 0.28, 0.47, 0.91, 0.63, sand);
}
export function cross(p, x, y, z, h) {
  p.box(x, y - 0.19, z, 0.143 * h, h + 0.27, 0.136 * h, bronze);
  p.box(x, y + 0.59 * h, z, 0.702 * h, 0.135 * h, 0.146 * h, bronze);
  p.box(x, y + 0.51 * h, z, 0.201 * h, 0.31 * h, 0.163 * h, bronze);
}
function ring(p, x, y, z, r, s, color, n = 60) {
  const path = [...arc(x, y, r, r, n, 0, 2 * pi), ...arc(x, y, r - s, r - s, n, 2 * pi, 0)];
  p.form(path, z, color);
}
export function wheel(f, p, x, y) {
  const r = 7.32;
  p.box(x, y - r - 0.08, 0.089, 2 * r + 0.16, 2 * r + 0.16, 0.32, ash);
  if (f.dist < 260)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const cx = x + 6.09 * a,
          cy = y + 6.09 * b;
        disk(p, cx, cy, 0.31, 0.93, trim, 16);
        disk(p, cx, cy, 0.38, 0.41, ash, 12);
        for (let i = 0; i < 8; i++)
          disk(p, cx + 0.64 * Math.cos((i * pi) / 4), cy + 0.64 * Math.sin((i * pi) / 4), 0.4, 0.152, ash, 7);
      }
  disk(p, x, y, 0.344, r + 0.08, slate, 64);
  ring(p, x, y, 0.479, r, 0.54, stone);
  ring(p, x, y, 0.53, r - 0.19, 0.092, ash);
  disk(p, x, y, 0.55, 6.77, trim, 64);
  ring(p, x, y, 0.64, 6.51, 0.19, ash);
  // Sixteen tapered lights, each rounded at the rim and narrowed to
  // the centre. The spokes are the masonry left between the lights.
  for (let i = 0; i < 16; i++) {
    const a = (i * pi) / 8,
      dx = Math.cos(a),
      dy = Math.sin(a);
    const at = (u, v) => [x + u * dx - v * dy, y + u * dy + v * dx];
    const light = (s, d, tint) => {
      const path = [[1.41, -0.18 * s], ...arc(5.16, 0, 0.92 * s, 0.83 * s, 10, -pi / 2, pi / 2), [1.41, 0.18 * s]];
      p.form(
        path.map(([u, v]) => at(u, v)),
        d,
        tint,
      );
    };
    light(1.1, 0.705, slate);
    light(0.908, 0.76, [glass, 0x2f3e53, 0x27344a, 0x394353][i % 4]);
    if (f.dist < 265) {
      const u = pi / 16,
        [a, b] = at(4.78 * Math.cos(u), 4.78 * Math.sin(u)),
        [c, d] = at(1.25 * Math.cos(u), 1.25 * Math.sin(u));
      stroke(p, c, d, a, b, 0.873, 0.15, stone);
      disk(p, a, b, 0.925, 0.21, stone, 8);
      if (f.fine)
        for (const phi of [-0.13, 0, 0.13]) {
          const [s, t] = at(6.61 * Math.cos(phi), 6.61 * Math.sin(phi));
          disk(p, s, t, 0.67, 0.082, dark, 6);
        }
    }
  }
  disk(p, x, y, 0.84, 1.68, ash, 32);
  disk(p, x, y, 0.876, 1.46, stone, 32);
  disk(p, x, y, 0.936, 1.17, slate, 32);
  disk(p, x, y, 0.974, 0.96, glass, 32);
}
function pair(f, p, x, y, bottom, w) {
  for (const d of [-1, 1]) {
    const u = x + (d * w) / 4;
    archTrim(p, u, y, 0.385, w * 0.209, w * 0.227, 0.31, recess);
    archTrim(p, u, y, 0.447, w * 0.219, w * 0.227, 0.17, sand);
    if (f.dist < 252) p.box(u, y - 0.59, 0.279, w * 0.398, 0.24, 0.55, recess);
  }
  p.box(x, y - 1.08, 0.26, 0.45, 1.22, 0.65, sand);
  p.box(x - w / 2, bottom, 0.16, 0.59, y - bottom, 0.58, brick);
  p.box(x - w / 2, y - 0.35, 0.29, 0.77, 0.36, 0.66, sand);
}
export function gable(f, p, x) {
  const { w } = f;
  const ridge = 65.47;
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? 0 : w;
    rail(p, x, ridge, edge, f.h, 0.17, 0.66, 0.56, bronze);
    rail(p, x, ridge - 0.68, edge, f.h - 0.68, 0.19, 0.69, 0.59, slate);
    for (let i = 0; i < 4; i++) {
      const u = x + dir * (i * 4.28 + 2.14);
      pair(f, p, u, 60.74 - i * 2.45, 51.81, 4.28);
    }
    for (let i = 0; i < 2; i++) pair(f, p, x + dir * (9.54 + i * 4.15), 48.66, 35.83, 4.15);
    if (f.fine)
      for (let i = 1; i <= 16; i++) {
        const y = ridge + ((f.h - ridge) * i) / 17 - 1.43;
        p.box(x + ((edge - x) * i) / 17, y, 0.28, 0.56, 0.63, 0.48, ash);
      }
    p.box(x + dir * 16.01, 35.89, 0.16, 0.66, 12.92, 0.64, brick);
  }
  p.box(x, 51.15, 0.13, 34.12, 0.48, 0.68, recess);
  p.box(x, 50.88, 0.25, 34.62, 0.27, 0.69, sand);
  cross(p, x, ridge, -0.26, 3.42);
}
