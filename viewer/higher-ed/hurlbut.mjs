// Hurlbut Hall, between Prescott Street and Pennypacker. Keep the
// entrance on the north court. The flight on Harvard descends to a
// light well. It is not the entrance under the white entablature.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { archTrim, arched, roundHead } from "../district-stonework.mjs";
import { panel } from "./panels.mjs";
import { site } from "./site.mjs";
import { sash } from "./union.mjs";

const brick = 0x95503e, header = 0x7f3e30, accent = 0xaf604e, limestone = 0xd2c3ac;
const trim = 0xe3dece, white = 0xefebe1, lead = 0x788088, ink = 0x293034;
const black = 0x352422, roof = 0x474546, red = 0x934936;

export const studies = {
  6686: site(6686, "Hurlbut Hall", "brick", brick, roof, 4, 19.58, 8.9,
    { frontX: -488.3, frontY: -2103.5, minH: 3.1, minW: 2.2, groundSection: true }),
};

function portico(f, p) {
  // Set back just the illustrated wall. It closes the original solid at
  // the inside edge of the surveyed roof, between two copied jambs.
  const x = f.w / 2, edge = -8.86;
  const y = Math.max(...[0, f.w].flatMap(a => [0, edge].map(d => f.rise?.(a, d) ?? 0.37))) + 0.58;
  f.recess = -edge;
  p.box(x, y - 1.18, -4.18, f.w + 0.34, 1.17, 9.54, 0xa59185);
  p.box(x, y - 0.2, -4.19, f.w - 0.06, 0.21, 9.22, 0xc9bfb0);
  p.box(x, 15.31, -4.39, 9.07, 2.46, 8.99, trim);
  p.box(x, 15.14, -4.4, 9.26, 0.23, 9.14, white);
  p.box(x, 17.08, -4.38, 9.34, 0.24, 9.21, white);
  p.box(x, 17.32, -4.37, 9.21, 1, 9.14, lead);
  if (f.dist < 266) p.sign(x, 15.86, 0.152, 6.31, 0.94, "HURLBUT HALL", trim, ink, 0, false, 0);
  for (const a of [x - 3.43, x + 3.43]) for (const z of [-0.97, -7.82]) {
    p.box(a, y, z, 1.89, 2.61, 1.89, red);
    if (f.fine) for (let j = 1; j <= 9; j++)
      p.box(a, y + 0.268 * j, z, 1.92, 0.034, 1.92, limestone);
    p.box(a, y + 2.59, z, 1.98, 0.32, 1.98, white);
    p.column(a, y + 2.89, z, 1.58, 0.34, trim);
    p.column(a, y + 3.22, z, 1.36, 0.19, white);
    p.column(a, y + 3.39, z, 1.18, 11.01 - y, white);
    p.column(a, 14.11, z, 1.31, 0.18, trim);
    p.column(a, 14.35, z, 1.59, 0.44, white);
    p.box(a, 14.75, z, 1.8, 0.48, 1.8, trim);
  }
  const spring = 9.88;
  arched(p, x, spring, edge + 0.049, 2.94, 3.04, y, black);
  roundHead(p, x, spring, edge + 0.081, 2.77, 2.78, 0.99, red, header, 21);
  archTrim(p, x, spring, edge + 0.178, 2.32, 2.32, 0.51, white);
  arched(p, x, spring, edge + 0.21, 2.26, 2.24, spring - 0.09, limestone);
  archTrim(p, x, spring, edge + 0.264, 1.48, 1.54, 0.17, trim);
  p.form([[x - 0.21, 11.88], [x + 0.21, 11.88], [x + 0.42, 12.78], [x - 0.42, 12.78]], edge + 0.331, trim);
  p.box(x, spring - 0.28, edge + 0.33, 5.66, 0.34, 0.38, white);
  for (const s of pair) {
    p.box(x + 2.56 * s, y, edge + 0.24, 0.48, spring - y, 0.45, white);
    p.box(x + 1.14 * s, y, edge + 0.21, 2.23, spring - y - 0.23, 0.21, ink);
    p.glass(x + 1.14 * s, y + 1.56, edge + 0.38, 1.68, spring - y - 2.27, 3);
    p.box(x + 0.34 * s, y + 3.31, edge + 0.62, 0.093, 1.29, 0.14, 0xba9e6b);
  }
  p.column(x, 14.7, -4.4, 1.17, 0.48, 0xf8dcaa);
}

function span(f, p, x, width = 2.94, parts = 1, start = 0) {
  if (f.dist < 258 && !start) sash(f, p, x, 2.48, Math.min(width, 3.54), 2.62, 1, "base");
  for (let j = start; j < 4; j++) {
    const sill = [8.23, 18.94, 29.52, 39.84][j];
    sash(f, p, x, sill - f.base, width, j === 3 ? 5.75 : 6.14, parts, "one");
  }
}

function courses(f, p) {
  const x = f.w / 2;
  p.box(x, f.h - 0.24, 0.053, f.w + 0.33, 0.52, 0.57, roof);
  p.box(x, f.h - 0.47, 0.092, f.w + 0.27, 0.24, 0.49, header);
  for (const top of [6.21, 16.93, 27.49, 37.98, 48.69]) {
    const y = top - f.base;
    if (y < 0) continue;
    panel(p, x, y - 0.97, 0.038, f.w, 0.96, header);
    p.box(x, y - 0.14, 0.092, f.w + 0.16, 0.25, 0.32, accent);
    if (f.fine && f.dist < (f.mobile ? 41 : 99) && top < (f.mobile ? 18 : 29)) {
      // A course of upright headers spans between adjacent projections.
      const n = Math.round(f.w / 0.35);
      for (const a of centres(n, x, f.w / n))
        panel(p, a, y - 0.92, 0.08, 0.049, 0.73, 0xc28369);
    }
  }
}

function well(f, p) {
  // The GIS grade fills the areaway. Represent only its upper lip and
  // the exposed coping. Do not cut the ground or change the street hedge.
  const low = Math.max(0.04, (f.rise?.(6, 2.1) ?? 0) + 0.46);
  p.box(6.22, low - 0.21, 2.07, 11.82, 0.23, 3.89, ink);
  p.box(10.23, low - 0.1, 2.12, 4.02, 0.26, 4.07, 0xa19585);
  p.box(6.26, low - 0.2, 4.04, 12.46, 0.54, 0.51, limestone);
  for (let i = 0; i < 4; i++)
    p.box(4.83 + i * 0.96, low + i * 0.031, 2.04, 0.89, 0.087, 3.45, 0x766e63);
  for (const a of [0.4, 4.21, 8.45]) p.box(a, low + 0.14, 4.04, 0.093, 2.84, 0.094, ink);
  rail(p, 0.4, low + 2.96, 8.46, low + 2.96, 4.04, 0.102, 0.132, ink);
}

function vents(f, p) {
  if (f.dist > 354) return;
  // Four chimney centres register the 2018 aerial to the Harvard St face.
  for (const [a, z] of [[-16.11, -38.62], [1.01, -27.73], [29.97, -7.32]]) {
    p.box(a, 50.07, z, 2.81, 0.46, 2.8, ink);
    p.column(a, 50.51, z, 1.91, 0.71, lead);
    p.column(a, 51.22, z, 2.31, 0.43, trim);
  }
  for (const d of [-20.4, -24.03]) {
    p.column(9, 50.1, d, 0.89, 2.19, red);
    p.column(9, 52.28, d, 1.06, 0.24, lead);
  }
  for (const [a, z] of [[-18.14, -30.83], [-25.24, -30.68], [-18.45, -12.73], [28.07, -27.21]]) {
    p.box(a, 50.07, z, 3.14, 0.57, 2.42, 0x66635c);
    p.box(a, 50.64, z, 2.67, 0.11, 1.99, 0x40484b);
    p.box(a, 50.74, z, 0.124, 0.13, 2.16, lead);
  }
}

export function draw(f, p) {
  const { w, h, base, bearing } = f, x = w / 2;
  if (f.front) portico(f, p);
  else if (Math.abs(h - 18.27) < 0.1 && w < 9.1) f.omit = true;
  else if (h + base > 54) {
    p.box(x, h - 1.22, 0.08, w + 0.16, 0.28, 0.39, header);
    p.box(x, h - 0.36, 0.02, w + 0.43, 0.42, 0.51, limestone);
    if (base < 1) for (const y of [6.21, 16.93, 27.49, 37.98, 48.69])
      p.box(x, y - 0.35, 0.061, w + 0.11, 0.37, 0.27, header);
  } else if (base > 18) {
    courses(f, p);
    if (w > 8) span(f, p, x, 3.11, 1, 2);
  } else if (h < 22) {
    if (w > 5) sash(f, p, x, 8.23, 2.86, 6.14, 1, "one");
  } else {
    courses(f, p);
    if (w > 29) {
      // Five separate sashes between the two bows facing Harvard Street.
      for (const a of centres(5, x, 5.74)) span(f, p, a, 2.96);
      well(f, p);
      vents(f, p);
    } else if (w > 23) {
      for (const a of centres(2, x, 10.53)) span(f, p, a, 8.04, 3);
    } else if (w > 21) {
      for (const a of centres(bearing < 45 ? 1 : 3, x, 6.86)) span(f, p, a, 2.73);
    } else if (w > 14.5) {
      // The two broad blind stacks stand proud of these short returns.
      span(f, p, bearing > 150 ? 2.61 : w - 2.54, 1.84);
    } else if (w > 13) {
      for (const a of centres(2, x, 6.34)) span(f, p, a);
    } else if (w <= 10.1 && w > 4.4) {
      const broad = w >= 7 && w < 9;
      span(f, p, x, broad ? 3.91 : w > 5 ? 2.95 : 2.59);
    }
  }
  return true;
}
