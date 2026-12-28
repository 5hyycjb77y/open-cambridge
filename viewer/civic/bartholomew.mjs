// St. Bartholomew's, 239 Harvard. The front bay is 4.49 ft forward
// of both aisles. The building across the street has pointed openings.
import { arc, archTrim, arched, disk, rail, stroke } from "../district-stonework.mjs";
import { openings } from "./open-arches.mjs";
import { glazing } from "./glazing.mjs";
import { panel } from "./solar-field.mjs";

const brick = 0xa55e49,
  dark = 0x713b31,
  sun = 0xb96b53,
  trim = 0x562f28,
  wood = 0x722b22,
  cream = 0xf2e4cd,
  buff = 0xd8b789,
  stone = 0xbaaa92,
  slate = 0x403c3a,
  ebony = 0x312c2a;
export const bart = {
  name: "St. Bartholomew’s Episcopal Church",
  tone: brick,
  roof: 0x595554,
  kind: "brick",
  frontWidth: 21.02,
  bearing: 205.68,
  floors: 2,
  groundSection: true,
  seams: true,
  draw,
};

// Follow the east slope to the two corners cut out around the vent.
export function arrayEast(f, p) {
  const zones = [
    [11.97, 37.83, -89.88, -54.15],
    [11.97, 24.9, -54.15, -32.72],
    [11.97, 37.83, -32.72, -11.29],
  ];
  for (const tri of f.roof ?? []) {
    const points = tri.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      (x - f.X) * f.v - (y - f.Y) * f.u,
      h,
    ]);
    if (points.every(([x, , h]) => x > 10.37 && h >= 39.99))
      panel(f, p, points, 0x2b394c, 0, zones, 4.31, 3.572, 11.97);
  }
  // Position comes from the interrupting shadow. Height is illustrative.
  p.box(28.7, 49.23, -44, 1.22, 6.11, 1.49, slate);
  p.box(28.7, 55.28, -44, 1.63, 0.38, 1.99, ebony);
}
function keys(p, x, y, r) {
  for (const a of [0, Math.PI / 2, Math.PI]) {
    const pair = (R, T) => [x + R * Math.cos(a) - T * Math.sin(a), y + R * Math.sin(a) + T * Math.cos(a)];
    p.form([pair(r, -0.37), pair(r + 0.75, -0.55), pair(r + 0.75, 0.55), pair(r, 0.37)], 0.165, buff);
  }
}
function blind(p, x, y, w, h) {
  const r = w / 2,
    Y = y + h - r;
  arched(p, x, Y, 0.068, r, r, y, dark);
  arched(p, x + 0.19, Y - 0.12, 0.088, r - 0.18, r - 0.12, y, brick);
  archTrim(p, x, Y, 0.13, r, r, 0.21, sun);
  keys(p, x, Y, r + 0.16);
}
function inset(p, x, y, w, h) {
  const l = x - w / 2,
    r = x + w / 2,
    Y = y + h;
  for (const side of [-1, 1]) {
    const a = x + (side * w) / 2;
    p.box(a - side * 0.22, y, 0.075, 0.46, h - 1, 0.122, side < 0 ? dark : sun);
    const b = a - side * 1.45,
      angle = side < 0 ? Math.PI / 2 : 0;
    p.form(
      [
        ...arc(b, Y - 1.45, 1.45, 1.45, 6, angle, angle + Math.PI / 2),
        ...arc(b, Y - 1.45, 0.99, 0.99, 6, angle + Math.PI / 2, angle),
      ],
      0.14,
      side < 0 ? dark : sun,
    );
  }
  p.box(x, Y - 0.45, 0.12, r - l - 2.86, 0.43, 0.17, dark);
  p.box(x, Y, 0.27, w - 4.56, 0.21, 0.7, trim);
  p.box(x, Y + 0.21, 0.21, w - 4.3, 0.25, 0.53, sun);
}
function lancet(f, p, x, y, w, h, three = false) {
  const r = w / 2,
    Y = y + h - r;
  arched(p, x, Y, 0.158, r + 0.03, r + 0.04, y, trim);
  archTrim(p, x, Y, 0.201, r + 0.08, r + 0.09, 0.48, sun);
  keys(p, x, Y, r + 0.53);
  p.box(x, y - 0.34, 0.29, w + 0.5, 0.34, 0.62, stone);
  p.box(x, y - 0.14, 0.43, w + 0.51, 0.19, 0.36, slate);
  const parts = three ? [-1, 0, 1] : [0];
  for (const s of parts) {
    const a = x + s * w * 0.3125,
      b = three ? (s ? w * 0.088 : w * 0.148) : r - 0.25;
    const top = Y + (three ? (s ? 0.14 : 1.34) : 0);
    arched(p, a, top, 0.232, b, b, y, 0x424044);
    archTrim(p, a, top, 0.343, b + 0.04, b + 0.02, three ? 0.18 : 0.13, three ? wood : slate);
    glazing(f, p, a, y + 0.23, b * 2 - 0.21, top - y - 0.23, {
      z: 0.302,
      bar: 0.094,
      cols: three ? 1 : 2,
      rows: 3,
      kind: 4,
      tint: slate,
    });
    if (!f.fine) continue;
    for (const e of [-1, 1]) {
      const c = a + e * (b + 0.14);
      p.box(c, y, 0.372, 0.18, top - y, 0.22, three ? wood : trim);
      if (three) for (const m of [y + 0.16, top - 0.32, top - 1.53]) p.box(c, m, 0.41, 0.28, 0.2, 0.26, sun);
    }
    if (!s) {
      for (let t = y + 0.65; t < top - 1; t += 1.33) {
        const c = Math.min(b * 0.56, 0.54);
        for (const e of [-1, 1]) {
          stroke(p, a, t, a + c * e, t + 0.65, 0.466, 0.044, stone);
          stroke(p, a + c * e, t + 0.65, a, t + 1.31, 0.466, 0.044, stone);
        }
      }
    }
  }
}
function shield(p, x, y, d, r) {
  p.form(
    [
      [x - r, y],
      [x + r, y],
      [x + r * 0.85, y - r],
      [x + r * 0.55, y - r * 1.59],
      [x, y - 2 * r],
      [x - r * 0.55, y - r * 1.59],
      [x - r * 0.85, y - r],
    ],
    d,
    cream,
  );
  p.box(x, y - r * 1.94, d + 0.044, 0.15 * r, 1.92 * r, 0.051, wood);
  p.box(x, y - r * 0.83, d + 0.048, 1.84 * r, 0.15 * r, 0.052, wood);
  p.box(x - 0.52 * r, y - 0.69 * r, d + 0.045, 0.85 * r, 0.657 * r, 0.04, 0x455776);
}
function doors(f, p) {
  const x = f.w / 2,
    y = (f.rise?.(x, 1) ?? 0) + 1.29,
    Y = 10.18,
    r = 4.67;
  openings(f, p, [x], y, Y, r, r, 1.86, brick, trim);
  archTrim(p, x, Y, 0.15, r, r, 0.6, sun);
  archTrim(p, x, Y, 0.17, r + 0.61, r + 0.61, 0.16, dark);
  keys(p, x, Y, r + 0.57);
  arched(p, x, Y, -1.855, r + 0.1, r + 0.11, y, 0xbf9463);
  p.box(x, 9.18, -1.788, 0.61, 4.36, 0.15, cream);
  p.box(x, 11.58, -1.754, 2.43, 0.56, 0.15, cream);
  p.box(x, 8.58, -1.71, 7.91, 0.52, 0.33, trim);
  p.box(x, y, -1.716, 7.52, 8.58 - y, 0.26, wood);
  p.box(x, y, -1.491, 0.085, 8.59 - y, 0.11, stone);
  for (const s of [-1, 1]) {
    p.box(x + s * 4.09, y, -1.77, 0.83, 8.61 - y, 0.31, dark);
    p.box(x + s * r, y, 0.16, 0.26, Y - y, 0.32, sun);
    p.box(x + s * 1.88, y, -1.5, 3.64, 0.57, 0.127, stone);
    shield(p, x + s * 1.85, 7.37, -1.477, 0.69);
    p.box(x + s * 0.29, y + 2.96, -1.38, 0.135, 0.74, 0.24, buff);
  }
  const a = y - 0.96;
  p.box(x, a, -0.18, 10.54, 0.96, 4.19, stone);
  p.box(x, a, 2.41, 11.11, 0.46, 1.05, stone);
  p.box(x, 15.96, 0.56, 1.43, 0.5, 1.28, ebony);
  p.box(x, 16.04, 1.13, 1.14, 0.31, 0.21, cream);
  p.sign(x - 7.8, 4.9, 0.24, 1.37, 0.6, "239", null, ebony);
  p.box(x + 7.96, 4.18, 0.32, 4.19, 3.73, 0.55, cream);
  p.box(x + 7.96, 4.38, 0.57, 3.87, 3.34, 0.25, ebony);
  p.sign(x + 7.96, 6.14, 0.748, 3.33, 0.41, "ST. BARTHOLOMEW’S", null, cream);
  p.sign(x + 7.96, 5.49, 0.749, 2.86, 0.37, "EPISCOPAL CHURCH", null, cream);
  for (const d of [-1, 1]) p.box(x + d * (r + 2.93), -0.41, 0.14, 5.83, 2.86, 0.39, stone);
}
function sideGarden(f, p, left) {
  const w = f.w,
    z = 4.74,
    y = (f.rise?.(w / 2, z) ?? 0) + 1.41;
  p.box(w / 2, y - 1.52, z, w, 1.52, 0.83, stone);
  p.box(w / 2, y - 0.79, 2.39, w, 0.61, 3.95, 0x604f40);
  for (const h of [0.24, 2.43]) p.box(w / 2, y + h, z, w, 0.116, 0.114, ebony);
  for (let i = 0; i <= 32; i++) {
    if (!f.fine && i % 2) continue;
    p.box(0.16 + (i * (w - 0.32)) / 32, y, z, i % 8 ? 0.073 : 0.153, i % 8 ? 2.72 : 3.04, 0.127, ebony);
  }
  if (!left) return;
  const x = 10.17,
    d = 4.99,
    Y = y + 2;
  for (const t of [-1, 1]) p.box(x + 3.79 * t, y - 0.48, d, 0.34, 6.5, 0.37, ebony);
  p.box(x, Y, d, 7.64, 3.04, 0.39, wood);
  p.form(
    [
      [x - 3.82, Y + 3],
      [x, Y + 4.19],
      [x + 3.82, Y + 3],
    ],
    d + 0.15,
    wood,
  );
  shield(p, x, Y + 4.1, d + 0.24, 0.57);
  p.sign(x, Y + 1.87, d + 0.249, 6.47, 0.82, "St. Bartholomew’s", null, cream);
  p.sign(x, Y + 0.95, d + 0.25, 5.57, 0.5, "EPISCOPAL CHURCH", null, cream);
}
function draw(f, p) {
  const { w, h, bearing } = f,
    x = w / 2;
  if (f.front) {
    arrayEast(f, p);
    doors(f, p);
    inset(p, x, 18.2, 13.41, 31.92);
    p.box(x, 17.89, 0.12, w, 0.46, 0.43, dark);
    lancet(f, p, x, 20.06, 7.49, 15.27, true);
    for (const offset of [-2.54, 0, 2.54]) blind(p, x + offset, 40.64, 1.78, 6.74);
    p.box(x, 40.35, 0.29, 7.56, 0.29, 0.72, stone);
    p.box(x, 38.68, 0.16, 13.38, 0.36, 0.56, trim);
    if (f.dist < 210) for (let k = -9; k <= 9; k++) p.box(x + k * 0.673, 38.26, 0.29, 0.31, 0.43, 0.48, dark);
    for (const a of [0, w]) {
      rail(p, a, 55.33, x, 62.6, 0.85, 0.98, 2.48, trim);
      rail(p, a, 55.88, x, 63.13, 0.89, 0.25, 2.62, slate);
    }
  } else if (w > 21 && w < 23 && bearing > 202 && bearing < 208) {
    const left = f.right > f.left;
    inset(p, x, 15.84, 15.61, 21);
    lancet(f, p, x, 17.62, 4.17, 15.56);
    p.box(x, 14.81, 0.17, w, 0.29, 0.48, dark);
    p.box(x, -0.59, 0.098, w, 2.76, 0.27, stone);
    const a = x + (left ? -2.11 : 2.11);
    for (const offset of [-1.31, 1.31]) blind(p, a + offset, 5.27, 1.95, 5.24);
    disk(p, x + (left ? 5.06 : -5.06), 8.38, 0.13, 1.55, dark);
    disk(p, x + (left ? 5.06 : -5.06), 8.38, 0.19, 1.27, ebony);
    p.box(x, 39.22, 0.98, w + 0.56, 0.97, 2.38, trim);
    rail(p, 0, f.left - 0.38, w, f.right - 0.38, 0.78, 0.81, 2.46, trim);
    sideGarden(f, p, left);
  } else if (w > 59) {
    const count = w > 80 ? 5 : 4;
    p.box(x, 0, 0.177, w, 2, 0.41, stone);
    p.box(x, h - 0.85, 0.84, w + 0.43, 0.76, 2.16, trim);
    for (let i = 0; i < count; i++) {
      const a = ((i + 0.5) * w) / count;
      lancet(f, p, a, 17.71, 5.19, 14.85);
      glazing(f, p, a, 4.09, 4.18, 5.4, { kind: 4, cols: 2 });
    }
  } else if (w > 52) {
    for (const a of [9.52, w - 9.52]) lancet(f, p, a, 17.73, 4.58, 15.42);
  } else if (w > 17 && h < 20) {
    p.box(x, h - 0.43, 0.17, w + 0.36, 0.43, 0.6, slate);
    for (let a = 5; a < w; a += 10) glazing(f, p, a, 5.28, 4.78, 5.63, { cols: 2, rows: 2 });
    if (w > 25) glazing(f, p, 10, 0.64, 3.7, 7.61, { kind: 3 });
  } else if (w > 6 && w < 7) glazing(f, p, x, 0.62, 4.09, 7.74, { kind: 3 });
}
