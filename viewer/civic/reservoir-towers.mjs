// The two campaniles have different heights, widths, positions and openings.
// Each tower has a full side, a front, and two walls split at the nave roof.
import { archTrim, arched, disk } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { openings } from "./open-arches.mjs";
import { brick, recess, sand, trim, ash, slate, dark, stone, bronze, glass, cornice } from "./reservoir-stone.mjs";

function lower(f, p, x, west) {
  const { w } = f;
  cornice(f, p, w / 2, w, 19.79, true);
  cornice(f, p, w / 2, w, 34.64);
  if (west) {
    for (const dir of [-1, 1]) {
      glazing(f, p, x + dir * 1.38, 10.14, 1.24, 4.86, { kind: 4, tint: dark, z: 0.252 });
      arched(p, x + dir * 1.38, 27.33, 0.214, 1.46, 1.56, 20.54, glass);
      archTrim(p, x + dir * 1.38, 27.33, 0.322, 1.39, 1.56, 0.37, stone);
    }
    archTrim(p, x, 27.12, 0.48, 3.12, 3.69, 0.52, trim);
    disk(p, x, 29.37, 0.536, 0.73, stone, 16);
    disk(p, x, 29.37, 0.581, 0.48, slate, 16);
    for (const d of [-3.13, 0, 3.13]) p.column(x + d, 19.94, 0.42, 0.54, 7.58, trim);
    p.box(x, 19.77, 0.37, 7.51, 0.64, 1.01, stone);
    p.box(x, 37.28, 0.091, 2.36, 7.2, 0.28, stone);
    glazing(f, p, x, 37.69, 1.45, 6.42, { tint: slate, z: 0.382, kind: 4 });
  } else {
    p.box(x, 18.88, 0.13, 5.82, 14.42, 0.32, recess);
    glazing(f, p, x, 19.77, 4.98, 12.59, { kind: 4, tint: dark, z: 0.45, cols: 3 });
    for (const dir of [-1, 1]) p.box(x + dir * 4.49, 35.08, 0.15, 1.56, 14.64, 0.32, sand);
    for (let i = 0; i < 3; i++) p.box(x + 2.75 * (i - 1), 40.44, 0.23, 1.05, 3.98, 0.32, ash);
  }
  for (const dir of [-1, 1]) {
    p.box(x + dir * (west ? 5.38 : 7.23), 35.1, 0.12, 0.77, west ? 15.39 : 45.1, 0.48, brick);
  }
}
// Front and rear faces have short returns against the gable. Keep the
// opening centres in the full tower frame, even on these shorter pieces.
export function tower(f, p) {
  const { w, base, h, bearing } = f;
  const tall = h + base > 96,
    offset = tall ? 20.31 : 16.86;
  const north = bearing > 330,
    south = bearing > 145 && bearing < 205;
  const x = north
    ? tall
      ? offset / 2
      : w - offset / 2
    : south
      ? tall
        ? w - offset / 2 + 4.01
        : offset / 2
      : w / 2;
  const sill = h - (tall ? 22.46 : 15.18);
  const y = h - (tall ? 8.87 : 6.74);
  if (w < 10) {
    if (!base) for (const level of [19.79, 34.64]) cornice(f, p, w / 2, w, level, true);
    cornice(f, p, w / 2, w, sill - 0.26, true);
    cornice(f, p, w / 2, w, h - 0.48, true);
    return;
  }
  if (!base) lower(f, p, x, !tall);
  if (tall) {
    p.box(x, h - 44.2, 0.11, 8.22, 12.89, 0.35, recess);
    glazing(f, p, x, h - 43.51, 7.18, 11.64, { z: 0.46, tint: dark, kind: 4, cols: 4 });
    for (const dir of [-1, 1]) {
      const a = x + dir * 6.81;
      p.box(a, h - 46.02, 0.22, 0.86, 22.96, 0.72, sand);
      p.box(a, h - 27.08, 0.5, 1.71, 1.87, 0.17, recess);
      p.box(a, h - 26.81, 0.61, 1.22, 1.34, 0.17, sand);
    }
    p.box(x, h - 29.81, 0.19, 11.6, 0.57, 0.61, sand);
  }
  const centers = tall ? [x - 4.11, x, x + 4.11] : [x - 1.96, x + 1.96],
    r = tall ? 1.64 : 1.54;
  // A clear opening through each wall. The interior floor and the roof
  // soffit span the whole chamber, once from each outward street face.
  openings(f, p, centers, sill, y, r, r, 1.32, sand, dark);
  if (north) {
    const depth = tall ? 20.52 : 17.02;
    p.box(x, sill - 0.51, -depth / 2, offset - 0.24, 0.51, depth - 0.16, slate);
    p.box(x, h - 3.3, -depth / 2, offset - 0.19, 0.38, depth - 0.17, dark);
  }
  // Dark inner masonry makes the depth of the chamber visible from
  // below. Leave the arched openings clear from both directions.
  p.box(w / 2, y + r, -0.78, w, h - 3.04 - y - r, 1.35, dark);
  let edge = 0;
  for (const a of [...centers, w + r]) {
    const short = a - r - edge;
    if (short > 0.14) p.box(edge + short / 2, sill, -0.76, short, y + r - sill, 1.19, dark);
    edge = a + r;
  }
  for (const a of centers) {
    archTrim(p, a, y, 0.15, r, r, 0.42, trim);
    for (const dir of [-1, 1]) {
      p.box(a + dir * (r + 0.152), sill, 0.04, 0.29, y - sill, 0.44, trim);
      p.box(a + dir * (r + 0.184), y - 0.74, 0.15, 0.68, 0.73, 0.83, stone);
      p.box(a + dir * (r + 0.178), sill, 0.13, 0.63, 0.72, 0.78, ash);
    }
  }
  const outside = tall ? 6.68 : 4.37;
  for (const dir of [-1, 1]) {
    const q = x + dir * outside;
    p.box(q, sill, 0.08, 0.76, h - sill - 2.94, 0.45, sand);
    p.box(q, y + 0.62, 0.21, 1.18, 1.67, 0.37, recess);
    p.box(q, y + 0.87, 0.41, 0.84, 1.11, 0.24, sand);
  }
  p.box(x, y + r + 0.54, 0.22, outside * 2 + 0.6, 0.52, 0.63, sand);
  cornice(f, p, w / 2, w, sill - 0.3);
  cornice(f, p, w / 2, w, h - 0.43, true);
  if (f.dist < 360) {
    const n = tall ? 8 : 7;
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.5) * w) / n;
      archTrim(p, a, h - 3.41, 0.15, (w / n) * 0.396, 1.02, 0.31, ash);
      p.box(a - (w / n) * 0.418, h - 4.16, 0.26, 0.44, 0.88, 0.52, sand);
    }
  }
}
