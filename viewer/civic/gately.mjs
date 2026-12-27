// Gately Youth Center. The entrances on this lot belong to three
// different solids. The court and the three dormers face south.
import { glazing } from "./glazing.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
const brick = 0x984e3a,
  tile = 0xb37159,
  coping = 0xcdbba2,
  gray = 0x777d78,
  steel = 0x477778,
  deep = 0x284c50,
  pale = 0xe6dece,
  stucco = 0xcaa891;
export const gately = {
  name: "Gately Youth Center",
  kind: "brick",
  tone: brick,
  roof: 0x675f59,
  bearing: 180.6441,
  frontWidth: 71.84,
  minH: 5.45,
  floors: 2,
  paintedYard: true,
  draw,
};

function dormer(f, p) {
  const { w, h } = f;
  p.box(w / 2, -0.08, 0.051, w + 0.12, h + 0.14, 0.23, gray);
  p.box(w / 2, h - 0.32, 0.21, w + 0.71, 0.38, 0.81, deep);
  const sill = 0.76,
    top = h - 0.83;
  p.box(w / 2, sill - 0.33, 0.22, w - 0.77, 0.28, 0.66, pale);
  p.box(w / 2, sill, 0.24, w - 1.22, top - sill, 0.29, deep);
  const pitch = (top - sill) / 9;
  if (f.dist < 320)
    for (let j = 1; j < 9; j++) p.box(w / 2, sill + pitch * j, 0.43, w - 1.42, pitch * 0.42, 0.18, steel);
}
function court(f, p) {
  // Work inside the City's low wall returns. Walk's terrain smooths
  // over the sunken court, so the paving follows the display grade.
  const outline = [
    [28.93, 0],
    [44.66, 0],
    [48.23, 5.89],
    [61.1, 5.31],
    [71.65, 5.41],
    [44.84, 49.4],
    [0.53, 23.08],
    [0.1, 9.12],
    [23.51, 9.28],
  ];
  p.apron(outline, tile);
  p.apron(
    [
      [30, 0],
      [43.23, 0],
      [43.23, 40],
      [30, 32.4],
    ],
    0xb36550,
    true,
  );
  p.apron(
    [
      [-8.8, 30],
      [0, 30.4],
      [0.53, 23.08],
      [44.84, 49.4],
      [41.41, 55.85],
      [0, 59],
      [-8.8, 50],
    ],
    coping,
  );
  p.apron(
    [
      [72.55, 5.21],
      [89.38, 5.18],
      [89.49, 37.51],
      [70.23, 37.76],
      [70.21, 44.72],
      [60.95, 44.8],
      [60.79, 60.11],
      [42.06, 55.99],
    ],
    coping,
  );
  // The six tread edges run diagonally from the west fence toward
  // wall 4794. Keep the compressed rise within the smoothed surface.
  const q = pivot(p, 0.16, 30.48, -Math.atan2(25.22, 41.05));
  const level = (x, z) => (f.rise?.(0.16 + 0.852 * x - 0.523 * z, 30.48 + 0.523 * x + 0.852 * z) ?? 0) + 0.49;
  const mark = (a, b, z, h, d, color) => {
    rail(q, a, level(a, z) + h, b, level(b, z) + h, z, d, d, color);
  };
  for (let i = 0; i < 6; i++) mark(0.32, 47.42, -i * 1.19 - 0.61, 0.008, 0.1, gray);
  for (const x of [0.47, 12.31, 35.98, 47.36]) {
    const r = pivot(q, x, 0, -Math.PI / 2);
    for (const z of [-7.48, -3.46, 0.73]) q.box(x, level(x, z) - 0.39, z, 0.14, 3.61, 0.14, gray);
    for (const h of [1.69, 3.16])
      rail(r, -7.48, level(x, -7.48) + h, 0.73, level(x, 0.73) + h, 0, 0.14, 0.14, gray);
  }
  const x = 36.64,
    y = (f.rise?.(x, 0.5) ?? 0) + 0.48;
  p.box(x, y - 0.23, 0.41, 13.87, 0.25, 1.32, coping);
  p.box(x, y, 0.16, 13.18, 9.62, 0.34, deep);
  glazing(f, p, x, y + 0.43, 6.12, 6.7, { tint: steel, z: 0.46, cols: 2, kind: 3, bar: 0.26 });
  for (const s of [-1, 1]) {
    glazing(f, p, x + s * 4.83, y + 0.72, 2.82, 6.43, { tint: steel, z: 0.44 });
    p.box(x + s * 3.16, y + 0.12, 0.51, 0.24, 9.31, 0.32, steel);
    p.box(x + s * 0.57, y + 2.79, 0.71, 0.143, 1.3, 0.15, pale);
    p.box(x + s * 7.27, 7, 0.29, 0.71, 1.44, 0.51, deep);
    p.box(x + s * 7.27, 7.15, 0.54, 0.54, 1.07, 0.27, pale);
  }
  glazing(f, p, x, y + 7.48, 12.52, 1.85, { tint: steel, z: 0.51, cols: 4 });
  p.box(x, 9.61, 1.27, 14.36, 0.29, 3.34, deep);
  p.box(x, 9.87, 1.21, 14.48, 1.41, 3.64, steel);
  p.sign(x, 10.14, 3.13, 12.81, 0.91, "GATELY YOUTH CENTER", null, pale);
}
function sash(f, p, x, y, width, height) {
  p.box(x, y - 0.31, 0.082, width + 0.45, height + 0.62, 0.233, deep);
  glazing(f, p, x, y, width, height, { z: 0.31, tint: steel, bar: 0.214, cols: 3, transom: 1.64 });
  p.box(x, y - 0.54, 0.22, width + 0.98, 0.39, 0.91, coping);
  p.box(x, y + height + 0.18, 0.139, width + 0.69, 0.61, 0.42, 0x863d2c);
}
function draw(f, p) {
  const { w, h, bearing: a } = f;
  if (f.base) {
    if (f.base > 26.8 && Math.abs(w - 5.52) < 0.05 && Math.abs(a - 180.64) < 0.07) dormer(f, p);
    return true;
  }
  p.box(w / 2, h - 0.51, 0.15, w + 0.27, 0.55, 0.85, gray);
  if (f.front) {
    court(f, p);
    p.box(w / 2, h - 0.94, 0.15, w + 0.26, 0.43, 1.66, pale);
    p.box(w / 2, h - 1.43, 0.19, w + 0.03, 0.49, 1.06, coping);
    p.box(w / 2, 11.46, 0.08, w + 0.09, 0.34, 0.58, coping);
    for (const x of [7.76, 21.84, 35.99, 49.93, 64.07]) {
      sash(f, p, x, 14.19, 7.31, 6.54);
      if (Math.abs(x - 36) > 5) sash(f, p, x, 3.27, 7.29, 6.02);
    }
  } else if (w > 31 && w < 34 && h > 30) {
    if (a < 91 || a > 265) {
      const bottom = a > 265 ? 17.19 : 24.31;
      p.box(w / 2, bottom, 0.09, w, h - bottom - 0.51, 0.24, stucco);
      p.box(w / 2, bottom, 0.22, w, 0.31, 0.71, coping);
      if (a > 265) for (const x of [6.26, 16.21, 26.16]) sash(f, p, x, 20.04, 5.17, 6.36);
    }
  } else if (a < 2 && w > 68) {
    for (const x of [9, 23, 37, 51, 65]) sash(f, p, x, 17.23, 6.51, 4.1);
  } else if (w > 19 && a > 269 && h < 18) {
    for (const x of [5.76, 16.55]) sash(f, p, x, 5.51, 6.31, 7.57);
  }
  return true;
}
