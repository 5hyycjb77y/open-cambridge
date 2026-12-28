// Fletcher Maynard. A curved corner is a set of short, irregular facets
// in the City model. Work from each adjoining long wall to keep the
// three tall panels and alternating pilasters in continuous arcs.
import { arc, archTrim, disk, stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";
import { yard, playRoof, windsorRoof } from "./fletcher-yard.mjs";

const trim = 0xefe3cd,
  stone = 0xdacbb4,
  gray = 0x968e85,
  black = 0x353536,
  brick = 0xa7614f,
  deep = 0x72483d,
  steel = 0x717270;
export const fletcher = {
  name: "Fletcher Maynard Academy",
  floors: 4,
  use: "academic",
  kind: "brick",
  tone: 0x9e5f50,
  roof: 0xd7d5ca,
  bearing: 208.7538,
  frontWidth: 108.3062,
  minH: 6.8,
  groundSection: true,
  paintedYard: true,
  draw,
};

function sash(f, p, x, y, w, h, z = 0.26, air = false) {
  p.box(x, y - 0.07, z - 0.206, w + 0.64, h + 0.44, 0.34, deep);
  glazing(f, p, x, y, w, h, { tint: black, z, bar: 0.21 });
  if (f.dist < 264) stroke(p, x - w / 2, y + h * 0.32, x + w / 2, y + h * 0.32, z + 0.085, 0.16, black);
  p.box(x, y - 0.38, z - 0.071, w + 0.65, 0.34, 0.62, stone);
  if (air && f.dist < 237) {
    p.box(x, y - 0.25, z + 0.46, 2.25, 1.59, 1.39, 0xb3afaa);
    p.box(x, y - 0.05, z + 1.18, 1.92, 1.18, 0.06, black);
    for (let j = 0; j < 4; j++)
      stroke(p, x - 0.98, y + 0.11 + j * 0.27, x + 0.98, y + 0.11 + j * 0.27, z + 1.25, 0.073, steel);
  }
}
function courses(f, p) {
  const { w, h } = f;
  for (const [y, height, d, tint] of [
    [-1.71, 3.67, 0.27, gray],
    [1.86, 9.13, 0.23, stone],
    [10.8, 1.11, 0.66, trim],
    [h - 5.31, 1.27, 0.63, trim],
    [h - 0.14, 0.58, 0.68, trim],
  ])
    p.box(w / 2, y, 0.021, w, height, d, tint);
  if (f.fine) for (let i = 0; i < 4; i++) stroke(p, 0, 3.31 + 2.1 * i, w, 3.31 + 2.1 * i, 0.18, 0.092, gray);
}
function group(f, p, left, width, n, offset) {
  for (let j = 0; j < n; j++) {
    const x = left + (width * (j + 0.5)) / n;
    sash(f, p, x, 3.44, 4.25, 5.87, 0.44);
    for (let i = 0; i < 3; i++) {
      const y = 14.36 + i * 11.81;
      sash(f, p, x, y, 5.03, 7.82, 0.291, (j + offset + i * 2) % 7 === 1);
      if (i < 2 && j === 1) p.box(x, y + 9.05, 0.158, 1.69, 0.81, 0.24, black);
    }
  }
}
function pier(f, p, x, w, tint) {
  p.box(x, 11.8, 0.13, w, 35.11, 0.51, tint);
  if (f.dist < 233) {
    for (let i = 0; i < 23; i++) p.box(x, 12.27 + i * 1.52, 0.384, w + 0.045, 1.21, 0.27, tint);
  }
  p.box(x, 46.77, 0.19, w + 0.15, 0.46, 0.7, trim);
}
function entrance(f, p, x) {
  const y = (f.rise?.(x, 0.8) ?? 0) + 0.66;
  p.box(x, y - 0.77, 0.08, 12.71, 14.44 - y, 0.34, trim);
  p.box(x, y - 0.64, 0.81, 9.19, 0.66, 2.31, gray);
  p.box(x, y, 0.31, 7.66, 10.89, 0.52, black);
  glazing(f, p, x, y + 0.34, 6.81, 10.21, { cols: 2, kind: 3, z: 0.646, tint: steel, bar: 0.18, transom: 3.14 });
  p.box(x, y + 3.6, 0.73, 6.93, 0.39, 0.24, black);
  for (const s of [-1, 1]) {
    p.box(x + s * 0.54, 3.17 + y, 0.938, 0.19, 1.53, 0.19, steel);
    pier(f, p, x + s * 5.71, 2.71, trim);
    p.box(x + s * 1.92, 42.17, 0.24, 0.44, 2.79, 0.6, trim);
    disk(p, x + s * 1.92, 44.88, 0.66, 0.41, trim, 12);
  }
  disk(p, x, 12.23, 0.382, 1.05, gray, 18);
  disk(p, x, 12.23, 0.447, 0.87, stone, 18);
  for (const i of [0, 1]) {
    sash(f, p, x, 15.19 + i * 12.95, 4.12, 9.02);
    p.box(x, 24.51 + i * 12.95, 0.16, 0.61, 1.09, 0.32, trim);
  }
  const festoon = arc(x, 44.77, 1.91, 1.11, 10, Math.PI, Math.PI * 2);
  p.form([...festoon, ...festoon.toReversed().map(([a, b]) => [a, b - 0.44])], 0.382, trim);
  p.box(x, 46.72, 0.4, 14.32, 0.74, 1.21, gray);
  p.box(x, 47.32, 0.43, 14.21, 3.91, 1.37, trim);
  p.form(arc(x, 51.14, 7.1, 2.29), 1.12, trim);
  archTrim(p, x, 51.1, 1.19, 7.02, 2.28, 0.28, stone);
  disk(p, x, 50.02, 1.19, 2.18, stone, 20);
  for (const s of [-1, 1]) archTrim(p, x + s * 4.36, 49.02, 1.19, 1.48, 1.21, 0.28, stone);
}

function roundCorner(f, p, cx, cz, start, span, inscription) {
  const pieces = 12,
    step = (span * Math.PI) / (180 * pieces),
    r = 17.52,
    chord = r * 2 * Math.tan(step / 2);
  const turn = (a) => pivot(p, cx + r * Math.sin(a), cz + r * Math.cos(a), a);
  const base = (start * Math.PI) / 180;
  for (let j = 0; j < pieces; j++) {
    const q = turn(base + (j + 0.5) * step);
    for (const [y, h, d, tone] of [
      [-1.52, 3.48, 1.78, gray],
      [1.89, 10.18, 1.89, stone],
      [11.68, 0.72, 2.51, trim],
      [25.1, 0.48, 1.24, trim],
      [34.98, 1.73, 1.78, trim],
      [36.56, 0.51, 2.61, stone],
      [46.61, 1.14, 1.28, trim],
      [51.73, 0.83, 1.63, trim],
    ])
      q.box(0, y, -0.012, chord + 0.32, h, d, tone);
    if (f.fine) for (const h of [4, 6, 8, 10]) stroke(q, -chord / 2, h, chord / 2, h, 0.958, 0.097, gray);
  }
  for (let k = 0; k < 3; k++) {
    const a = base + step * (k * 4 + 2),
      q = turn(a);
    sash(f, q, 0, 3.77, 3.49, 4.09, 1.18);
    q.box(0, 12.33, -0.03, 6.73, 14.07, 1.57, trim);
    q.form(arc(0, 26.36, 3.36, 3.22), 0.769, trim);
    archTrim(q, 0, 26.36, 0.839, 3.31, 3.19, 0.39, deep);
    sash(f, q, 0, 13.54, 4.98, 12.87, 1.013);
    sash(f, q, 0, 39.67, 4.61, 5.89, 0.83);
    if (inscription) q.sign(0, 35.1, 1.18, chord * 3.81, 1.48, ["FLETCHER", "MAYNARD", "ACADEMY"][k], null, black);
  }
  for (let k = 0; k <= 3; k++) {
    const q = turn(base + 4 * k * step);
    q.box(0, 12, 0, 1.55, 22.49, 1.73, trim);
    q.box(0, 34.49, 0, 2.19, 0.55, 2.02, trim);
    q.box(0, 37.04, 0, 1.69, 9.72, 1.34, brick);
    if (f.fine) for (let j = 0; j < 4; j++) q.box(-0.63 + j * 0.42, 37.21, 0.71, 0.19, 9.11, 0.22, deep);
  }
}

function draw(f, p) {
  const { w, h, bearing: a, base } = f;
  if (base > 0) {
    if (Math.abs(base - 38.94) < 0.2) {
      p.box(w / 2, 12.56, 0.11, w, 0.54, 0.55, trim);
      const n = Math.round(w / 13.6);
      for (let i = 0; i < n; i++)
        glazing(f, p, ((i + 0.5) * w) / n, 9.58, w / n - 2, 2.44, { cols: 4, tint: trim });
      if (a > 200 && a < 215) glazing(f, p, 12, 0.29, 6.32, 8.05, { kind: 3, cols: 2, tint: trim });
    } else if (base < 55 && h < 10) {
      f.kind = "stone";
      f.tone = 0x86837f;
      if (w > 8) glazing(f, p, w / 2, 2.19, w * 0.59, 3.21, { rows: 5, tint: steel, kind: 4 });
    }
    return true;
  }
  if (f.front) {
    courses(f, p);
    for (let j = 0; j < 3; j++) {
      group(f, p, 1.88 + j * 30.64, 28.29, 4, j * 4);
      if (j < 2) pier(f, p, 31.31 + j * 30.64, 2.43, brick);
    }
    entrance(f, p, 100.41);
    roundCorner(f, p, 111.36, -17.17, -9, 111.2, true);
    yard(f, p);
    playRoof(f, p);
  } else if (w > 180) {
    courses(f, p);
    for (let j = 0; j < 6; j++) {
      group(f, p, 1.35 + j * 30.19, 27.27, 4, j);
      if (j < 5) pier(f, p, 30.17 + j * 30.19, 2.54, brick);
    }
    windsorRoof(f, p);
  } else if (a < 30 && w > 65) {
    courses(f, p);
    entrance(f, p, 8.07);
    group(f, p, 16.14, 23.09, 3, 1);
    pier(f, p, 40.7, 2.69, brick);
    group(f, p, 42.1, 22.91, 3, 4);
    roundCorner(f, p, -4.62, -17.41, -90, 103, false);
  } else if (a > 292 && w > 20) {
    courses(f, p);
    group(f, p, 0.61, w - 1.17, 3, 2);
  }
  return true;
}
