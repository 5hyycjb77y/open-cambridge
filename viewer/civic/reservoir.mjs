// Reservoir Church, formerly Our Lady of Pity. The parcel includes
// other buildings on Middlesex St. This entrance faces Rindge Avenue.
import { pivot } from "../neighborhood-joinery.mjs";
import { archTrim, arched, disk, roundHead } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { approach } from "./reservoir-approach.mjs";
import { openings } from "./open-arches.mjs";
import { tower } from "./reservoir-towers.mjs";
import {
  wheel,
  gable,
  cornice,
  cross,
  brick,
  recess,
  trim,
  ash,
  sand,
  stone,
  slate,
  dark,
  bronze,
  glass,
} from "./reservoir-stone.mjs";

export const reservoir = {
  name: "Reservoir Church · former Our Lady of Pity",
  tone: brick,
  kind: "brick",
  roof: 0x6a766e,
  bearing: 357.972,
  frontWidth: 41.235,
  floors: 3,
  groundSection: true,
  seams: true,
  minH: 4,
  minW: 1.1,
  draw,
};
function entrances(f, p) {
  const doors = [9.56, 20.62, 31.68],
    rise = 4.06,
    r = 3.53,
    y = 10.65,
    sill = 1.89;
  openings(f, p, doors, sill, y, r, rise, 5.72, ash, 0x665445);
  for (const x of doors) {
    arched(p, x, y, -5.71, r + 0.13, rise + 0.22, sill - 0.13, dark);
    glazing(f, p, x, sill + 0.12, 6.08, 8.34, { kind: 3, z: -5.43, tint: dark, cols: 2, bar: 0.26 });
    arched(p, x, y, -5.36, 2.99, 3.34, y - 0.18, glass);
    p.box(x, y - 0.27, -5.24, 6.39, 0.48, 0.33, bronze);
    if (f.fine) for (const dir of [-1, 1]) p.box(x + dir * 0.33, 5.07, -5.14, 0.15, 1.47, 0.17, trim);
    archTrim(p, x, y, 0.12, r - 0.07, rise - 0.03, 1.34, trim);
    archTrim(p, x, y, 0.29, r - 0.07, rise - 0.03, 0.23, ash);
    archTrim(p, x, y, 0.36, r + 0.18, rise + 0.25, 0.38, stone);
    roundHead(p, x, y, 0.42, r + 0.63, rise + 0.63, 0.61, stone, trim, 17);
    for (const dir of [-1, 1]) {
      for (const [d, z, col] of [
        [0.53, 0.11, stone],
        [0.1, -0.85, trim],
        [-0.19, -1.46, ash],
      ]) {
        const a = x + dir * (r + d);
        p.column(a, sill, z, 0.92, 8.71, col);
        p.box(a, sill, z, 1.15, 0.61, 1.17, ash);
        p.box(a, y - 0.69, z, 1.22, 0.62, 1.24, ash);
        p.box(a, y - 0.14, z, 1.48, 0.27, 1.43, trim);
      }
      if (f.fine)
        for (let i = 1; i < 6; i++) p.column(x + dir * (r + 0.53), sill + i * 1.37, 0.11, 0.95, 0.062, ash);
    }
  }
  for (const x of [15.04, 26.21]) {
    p.box(x, 10.19, 0.27, 1.06, 1.39, 0.61, stone);
    disk(p, x, 10.91, 0.659, 0.38, ash, 12);
  }
}
function arcade(f, p) {
  const x = f.w / 2;
  cornice(f, p, x, f.w, 19.34, true);
  cornice(f, p, x, f.w, 34.63);
  const step = 2.22;
  p.box(x, 19.86, 0.12, 31.92, 0.45, 1.14, stone);
  p.box(x, 20.19, 0.08, 31.5, 7.79, 0.33, recess);
  // Fourteen blind arches over the porch, paired at the piers.
  for (let i = 0; i < 14; i++) {
    const a = x + (i - 6.5) * step;
    arched(p, a, 27.55, 0.31, 0.91, 1.04, 20.29, 0x63452f);
    archTrim(p, a, 27.55, 0.4, 0.94, 1.04, 0.21, ash);
  }
  for (let i = 0; i <= 14; i++) {
    const a = x + (i - 7) * step;
    p.column(a, 20.17, 0.69, i % 2 ? 0.28 : 0.42, 7.51, i % 2 ? slate : sand);
    p.box(a, 20.16, 0.62, 0.64, 0.44, 0.84, trim);
    p.box(a, 27.32, 0.69, 0.61, 0.47, 0.66, trim);
  }
  for (const [a, w] of [
    [x, 14.32],
    [x - 11.58, 7.5],
    [x + 11.58, 7.5],
  ]) {
    p.box(a, 29.83, 0.12, w, 3.33, 0.37, ash);
    p.box(a, 30.15, 0.327, w - 0.78, 2.65, 0.14, sand);
    p.box(a, 30.48, 0.431, w - 1.26, 2.06, 0.18, recess);
    p.box(a, 30.62, 0.56, w - 1.53, 1.81, 0.16, brick);
    if (f.fine)
      for (let k = -Math.floor(w / 1.41) + 1; k < Math.floor(w / 1.41); k++)
        p.box(a + k * 0.71, 30.92, 0.64, 0.15, 1.24, 0.11, sand);
  }
}

function main(f, p) {
  const x = f.w / 2;
  approach(f, p);
  // At the east tower the clerestory joins another surface. Use
  // the two endpoints of its roof seam for the missing long frame.
  high({ ...f, w: 92.96, h: 15.89 }, pivot(p, 0, -120.76, -Math.PI / 2, 38.31));
  entrances(f, p);
  arcade(f, p);
  wheel(f, p, x, 43.02);
  gable(f, p, x);
  // Crosses centered at the recorded pyramidal cap peaks.
  for (const [a, b, h] of [
    [-7.1, -17.8, 113.94],
    [48, -10.7, 76.04],
  ])
    cross(p, a, h, b, 5.03);
  for (const [a, b, w, d, h] of [
    [-7.53, -17.53, 20.37, 20.58, 106.26],
    [47.91, -10.39, 16.84, 17.05, 70.5],
  ]) {
    p.box(a, h - 0.32, b, w + 1.42, 0.43, d + 1.41, bronze);
  }
}

function aisle(f, p) {
  const { w } = f;
  cornice(f, p, w / 2, w, 19.79, true);
  cornice(f, p, w / 2, w, 32.04, true);
  const n = Math.round(w / 12.32),
    unit = (w - 0.56) / n;
  for (let j = 0; j < n; j++) {
    const x = 0.28 + (j + 0.5) * unit;
    archTrim(p, x, 23.16, 0.194, unit * 0.397, 5.54, 0.52, recess);
    archTrim(p, x, 23.16, 0.319, unit * 0.413, 5.52, 0.41, sand);
    for (const dir of [-1, 1]) {
      const a = x + dir * unit * 0.396;
      p.box(a, 1.49, 0.13, 0.62, 21.79, 0.5, recess);
      p.box(a + dir * 0.32, 1.54, 0.28, 0.53, 21.71, 0.53, brick);
    }
    arched(p, x, 21.05, 0.232, 2.78, 3.79, 9.53, dark);
    archTrim(p, x, 21.05, 0.334, 2.64, 3.64, 0.37, ash);
    glazing(f, p, x, 9.91, 4.92, 11.17, { cols: 2, rows: 4, z: 0.48, tint: bronze, bar: 0.145, kind: 4 });
    p.box(x, 9.32, 0.51, 5.85, 0.53, 0.92, ash);
    glazing(f, p, x, 1.4, 5.23, 3.73, { cols: 3, rows: 2, tint: dark });
  }
}
function high(f, p) {
  const { w, h } = f;
  cornice(f, p, w / 2, w, h - 0.62, true);
  const n = Math.round(w / 18.3);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n;
    p.box((i * w) / n + 0.48, 0, 0.17, 0.92, h - 0.73, 0.54, sand);
    for (const d of [-1, 1]) {
      arched(p, x + 1.28 * d, 6.28, 0.16, 0.89, 1.28, 1.53, glass);
      archTrim(p, x + 1.28 * d, 6.28, 0.23, 0.89, 1.28, 0.24, trim);
    }
  }
}
function annex(f, p) {
  const { w, h } = f;
  f.tone = 0xab8560;
  cornice(f, p, w / 2, w, h - 0.5, true);
  const n = Math.max(Math.round(w / 10.84), 1);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n;
    for (const y of [3.08, 14.48]) {
      if (y + 7 > h) continue;
      const door = y < 4 && i === Math.floor(n / 2) && w > 33;
      const s = door ? 0.62 : y;
      glazing(f, p, x, s, door ? 5.9 : 4.09, y + 6.86 - s, {
        cols: 2,
        rows: door ? 1 : 3,
        z: 0.28,
        tint: dark,
        kind: door ? 3 : 1,
      });
      p.box(x, s - 0.43, 0.34, door ? 6.58 : 4.86, 0.44, door ? 2 : 0.95, trim);
      p.box(x, y + 6.87, 0.31, door ? 6.6 : 4.9, 0.57, 0.83, sand);
    }
  }
}
function draw(f, p) {
  const { w, h, base } = f;
  if (f.front) main(f, p);
  else if (h + base > 69.9) tower(f, p);
  else if (base > 0) {
    if (base > 36 && w > 87) high(f, p);
    else if (base > 34 && h > 16 && w < 10) arched(p, w / 2, 9.16, 0.13, 0.85, 1.11, 3.27, glass);
  } else if (h > 31 && w > 12) aisle(f, p);
  else if (h > 27.5 && h < 28.05) {
    // Keep the short tangent walls along both semicircular apses.
    p.box(w / 2, h - 0.81, 0.19, w + 0.06, 0.74, 0.48, ash);
    p.box(w / 2, 9.44, 0.11, w + 0.04, 0.41, 0.34, sand);
    p.box(w / 2, 2.16, 0.15, w + 0.08, 0.63, 0.42, slate);
    if (w < 2.1 && f.dist < 274) {
      const a = f.bearing > 188 ? 268 : 88;
      const d = Math.abs(f.bearing - a);
      if (d < 7 || Math.abs(d - 50) < 7) {
        arched(p, w / 2, 19.51, 0.241, 1.29, 1.78, 10.73, glass);
        archTrim(p, w / 2, 19.51, 0.33, 1.29, 1.78, 0.34, sand);
        for (const sign of [-1, 1]) p.box(w / 2 + sign * 1.42, 10.43, 0.21, 0.26, 9.14, 0.35, sand);
        p.box(w / 2, 10.33, 0.22, 3.3, 0.44, 0.63, trim);
      }
    }
  } else if (h > 23 && h < 28 && w > 9) annex(f, p);
  else if (h < 18 && w > 12) {
    const n = Math.max(1, Math.floor(w / 9.12));
    for (let i = 0; i < n; i++)
      glazing(f, p, ((i + 0.5) * w) / n, 4.86, 4.37, 6.99, { rows: 2, cols: 2, tint: slate });
  }
}
