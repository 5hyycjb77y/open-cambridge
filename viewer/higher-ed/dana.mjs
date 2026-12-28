// 113 Brattle Street. The house, enclosed stair, glazed link and long
// brick wing share one City model. All levels here use its ground datum.
import { centres, pair } from "../district-harvard-stone.mjs";
import { archTrim, arched, rail, stroke } from "../district-stonework.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const cedar = 0xa5584f, clapboard = 0x98524c, brick = 0x975342, granite = 0x897f76;
const sash = 0xe6c496, trim = 0xd9c4a6, light = 0xede2ca, dark = 0x563e37;
const blue = 0x57626a, groove = 0x3a4247, door = 0x3b4645, bronze = 0x9f743d;
const shingle = 0xbe776c, slate = 0x8f8a82, metal = 0x636665, pane = 0x374041;

export const studies = {
  17781: site(17781, "Edith Longfellow Dana House · Lincoln Institute", "shingle", cedar,
    0x9d988e, 3, 198.25, 51.28, {
      frontBase: 1, groundSection: true, minW: 4.94, minH: 6.1, seams: true,
    }),
};

// Clip the lead cames to each individual light. The small lights under
// the kicks repeat on either side of the central entrance.
function diamonds(p, x, y, z, w, h) {
  for (const sign of pair) {
    const m = 0.79;
    for (let a = 0.44 - Math.floor(h * m / 0.88 + 1) * 0.88; a < w; a += 0.88) {
      const bottom = Math.max(0, -a / m), top = Math.min(h, (w - a) / m);
      if (top - bottom < 0.1) continue;
      const at = b => x + sign * (a + b * m - w / 2);
      stroke(p, at(bottom), y + bottom, at(top), y + top, z, 0.061, sash);
    }
  }
}

function lightSash(f, p, x, y, w, h, lattice = false) {
  p.box(x, y - 0.14, 0.09, w + 0.39, h + 0.35, 0.25, sash);
  p.glass(x, y, 0.25, w, h, lattice ? 3 : 1);
  if (lattice) {
    if (f.dist < (f.mobile ? 143 : 238)) diamonds(p, x, y, 0.301, w, h);
  } else if (f.dist < 335) {
    panel(p, x, y + h * 0.48, 0.318, w, 0.129, sash);
    if (!f.fine) return;
    for (const a of centres(w > 2.8 ? 2 : 1, x, w / 3))
      panel(p, a, y + h * 0.5, 0.307, 0.074, h * 0.5, sash);
    panel(p, x, y + h * 0.74, 0.323, w, 0.073, sash);
  }
}

function shutter(f, p, x, y, w, h) {
  p.box(x, y, 0.114, w, h, 0.2, blue);
  if (f.dist > 297) return;
  for (const offset of [0.14, h * 0.5 + 0.09])
    panel(p, x, y + offset, 0.235, w - 0.2, h * 0.5 - 0.235, groove);
  if (!f.fine || f.dist > (f.mobile ? 73 : 143)) return;
  for (let a = 0.18; a < h - 0.15; a += 0.24)
    panel(p, x, y + a, 0.255, w - 0.18, 0.098, blue);
}

function casings(f, p, x, y, w, h, blinds = true) {
  panel(p, x, y - 0.24, 0.073, w + 0.67, h + 0.7, dark);
  lightSash(f, p, x, y, w, h);
  p.box(x, y - 0.35, 0.24, w + 0.82, 0.23, 0.58, trim);
  p.box(x, y + h + 0.17, 0.2, w + 1.04, 0.38, 0.56, trim);
  if (f.fine) p.box(x, y + h + 0.5, 0.33, w + 1.37, 0.11, 0.74, light);
  if (blinds) for (const a of pair) shutter(f, p, x + a * (w * 0.71 + 0.46), y, w * 0.43, h);
}

function belt(p, x, w, y, reach) {
  p.box(x, y - 0.41, reach * 0.41, w, 0.42, reach, trim);
  p.box(x, y, reach * 0.48, w + 0.16, 0.16, reach + 0.26, light);
}

function plinth(p, x, w) {
  p.box(x, -0.3, 0, w, 2.45, 0.29, granite);
  belt(p, x, w, 2.39, 0.3);
}

function gable(f, p, x, right) {
  const bottom = 22.46;
  belt(p, x, 22.22, bottom, 1.29);
  for (const sign of pair) {
    const at = n => x + sign * n;
    // Dark rake, splayed near the foot. Give the cap thickness so
    // both the slope and its shadow edge read from the opposite drive.
    for (const [a, y, b, t] of [[0, 36.09, 9.64, 24.32], [9.64, 24.32, 11.86, 22.47]]) {
      rail(p, at(a), y, at(b), t, 0.53, 0.41, 1.12, dark);
      rail(p, at(a), y + 0.16, at(b), t + 0.16, 0.59, 0.17, 1.26, slate);
      if (f.fine) stroke(p, at(a), y, at(b), t, 1.113, 0.12, trim);
    }
  }
  // Bell-cast courses sweep forward above the attic window and the bay.
  for (const [y, half, depth] of [[22.55, 11.66, 1.22], [29.58, 5.41, 0.69]]) {
    const at = (a, b, c) => [[x - c, y + a, b], [x + c, y + a, b]];
    const low = at(0, depth, half), mid = at(0.64, depth * 0.34, half - 0.8);
    const top = at(1.29, 0.064, half - 1.29);
    for (const [a, b] of [[low, mid], [mid, top]]) {
      p.form([a[0], a[1], b[1], b[0]], 0, shingle);
      if (f.fine) stroke(p, ...a[0].slice(0, 2), ...a[1].slice(0, 2), a[0][2] + 0.029, 0.052, dark);
    }
  }
  p.box(x, 25.58, 0.089, 7.81, 3.9, 0.2, trim);
  for (const a of centres(2, x, 3.57))
    lightSash(f, offset(p, 0, 0, 0.12), a, 25.94, 3.08, 3.11, true);
  belt(p, x, 7.83, 25.72, 0.53);

  const q = offset(p, 0, 0, 0.61);
  p.box(x, 14.56, 0.268, 15.17, 7.44, 0.75, trim);
  belt(q, x, 15.76, 14.74, 0.64);
  const centresHere = right ? [-3.83, 3.83] : [-4.66, 0, 4.66];
  for (const dx of centresHere)
    lightSash(f, q, x + dx, 15.24, right ? 3.37 : 3.04, 5.91);
  for (const a of (right ? [-6.51, -0.98, 0.98, 6.51] : [-6.89, -2.34, 2.34, 6.89]))
    shutter(f, q, x + a, 15.22, right && Math.abs(a) < 2 ? 1.63 : 1.1, 5.89);
}

function porch(f, p) {
  const x = 25.86, level = 2.19;
  p.box(x, -0.26, 3.46, 15.32, level + 0.26, 6.98, granite);
  p.box(x, level - 0.22, 3.54, 15.75, 0.23, 7.16, trim);
  for (let i = 0; i < 4; i++) {
    const h = level * (i + 1) / 5, z = 10.88 - i * 1.085;
    p.box(x, -0.16, z, 15.68, h + 0.16, 1.12, 0xb6ada0);
    p.box(x, h - 0.123, z + 0.43, 15.72, 0.125, 0.41, 0xd0c7b9);
  }
  for (const a of pair) {
    const u = x + 6.64 * a;
    p.box(u, level, 6.09, 1.32, 0.31, 1.32, trim);
    p.column(u, level + 0.31, 6.09, 1.13, 0.22, light);
    p.column(u, level + 0.5, 6.09, 0.84, 9.21, trim);
    p.column(u, 11.89, 6.09, 1.04, 0.34, light);
    p.box(u, 12.23, 6.09, 1.36, 0.21, 1.36, trim);
    p.box(u, level, 0.26, 0.78, 10.18, 0.79, trim);
  }
  p.box(x, 12.41, 3.4, 15.36, 0.74, 6.98, trim);
  p.box(x, 12.91, 3.54, 15.65, 0.23, 7.35, dark);
  p.box(x, 13.12, 3.68, 16.28, 0.28, 7.76, light);
  if (f.fine) for (const u of centres(29, x, 0.54))
    p.box(u, 12.73, 6.981, 0.31, 0.22, 0.27, light);
  p.box(x, level, 0.11, 4.67, 7.86, 0.39, trim);
  p.box(x, level, 0.37, 3.91, 7.61, 0.18, door);
  p.glass(x, 6.63, 0.51, 2.69, 2.43, 3);
  for (const a of pair) {
    lightSash(f, p, x + a * 3.62, 5.03, 1.61, 4.26, true);
    for (const h of [2.77, 4.45]) {
      panel(p, x + a * 0.85, h, 0.49, 1.36, 1.4, 0x263535);
      panel(p, x + a * 0.85, h + 0.1, 0.51, 1.16, 1.18, door);
    }
  }
  p.box(x, 9.76, 0.23, 9.72, 0.37, 0.71, trim);
  p.box(x - 1.72, 5.13, 0.587, 0.16, 0.69, 0.19, bronze);
  p.box(x, 5.77, 0.55, 1.52, 0.33, 0.13, bronze);
  arched(p, x, 10.12, 0.19, 2.04, 2.04, 10.04, pane);
  archTrim(p, x, 10.12, 0.24, 2, 2, 0.41, trim);
  for (let i = 1; i < 4; i++) {
    const t = i * Math.PI / 4;
    stroke(p, x, 10.14, x + Math.cos(t) * 2, 10.12 + 2 * Math.sin(t), 0.28, 0.094, sash);
  }
}

function latticeRail(f, p, start, end, courses) {
  const w = (end - start) / courses, y = 23.97;
  for (const level of [y, y + 2.41])
    p.box((start + end) / 2, level, -0.07, end - start + 0.22, 0.18, 0.36, trim);
  for (let i = 0; i <= courses; i++) {
    const x = start + w * i;
    p.box(x, y - 0.06, -0.06, 0.26, 2.97, 0.29, trim);
    if (!i || f.dist > 365) continue;
    for (const a of pair) {
      const low = y + 0.16, high = y + 2.5;
      stroke(p, x - w, a === 1 ? low : high, x, a === 1 ? high : low, 0.04, 0.125, trim);
    }
    if (f.fine) {
      stroke(p, x - w, y + 1.33, x - w / 2, y + 2.5, 0.05, 0.109, trim);
      stroke(p, x - w, y + 1.33, x - w / 2, y + 0.16, 0.05, 0.109, trim);
      stroke(p, x, y + 1.33, x - w / 2, y + 2.5, 0.05, 0.109, trim);
      stroke(p, x, y + 1.33, x - w / 2, y + 0.16, 0.05, 0.109, trim);
    }
  }
}

function balustrade(f, p, start, end) {
  const x = (start + end) / 2, w = end - start;
  for (const y of [2.44, 5.25]) p.box(x, y, -0.73, w, 0.23, 0.36, trim);
  if (f.dist < 370) for (let a = start + 0.45; a < end; a += 0.44)
    p.box(a, 2.63, -0.73, 0.125, 2.68, 0.13, trim);
}

function sunroom(f, p) {
  const x = f.w / 2;
  f.recess = arcade(f, 11.94, [[-Infinity, Infinity, 10]]);
  p.box(x, 11.75, -5.04, f.w + 0.1, 0.48, 10.52, trim);
  p.box(x, -0.32, -5.08, f.w + 0.14, 2.62, 10.32, granite);
  belt(p, x, f.w, 2.29, 0.27);
  belt(p, x, f.w, 12.39, 0.66);
  for (const a of [0.94, f.w - 1.02]) {
    p.column(a, 2.3, -0.75, 0.77, 9.23, trim);
    p.column(a, 11.4, -0.75, 1.03, 0.37, light);
    p.box(a, 2.29, -0.75, 1.18, 0.46, 1.18, trim);
  }
  balustrade(f, p, 0.84, f.w - 0.98);
  const q = offset(p, 0, 0, -10);
  q.box(x, 2.31, 0.09, 7.82, 8.42, 0.28, trim);
  for (const u of centres(2, x, 3.74)) {
    q.glass(u, 3.11, 0.26, 3.03, 6.76, 1);
    for (let i = 1; i < 4; i++) panel(q, u, 3.11 + i * 1.69, 0.324, 3.05, 0.12, sash);
    panel(q, u, 3.11, 0.31, 0.113, 6.76, sash);
  }
  belt(p, x, 10.77, 15.13, 0.86);
  for (const a of centres(3, x, 3.19)) {
    p.box(a, 15.2, 0.21, 3.21, 5.12, 0.83, sash);
    p.glass(a, 15.48, 0.657, 2.85, 4.57, 1);
    panel(p, a, 17.67, 0.715, 2.87, 0.114, trim);
    panel(p, a, 15.48, 0.695, 0.121, 4.57, trim);
    p.box(a, 14.03, 0.29, 0.28, 0.75, 0.52, trim);
  }
  p.box(x, 20.21, 0.19, 10.52, 0.4, 0.89, trim);
}

function east(f, p) {
  f.recess = arcade(f, 11.94, [[-Infinity, 10.05, null], [10.05, Infinity, 0]]);
  balustrade(f, p, 0.71, 10.23);
  const wall = corner(p, 10.06, 0.08, -1);
  wall.box(-7.47, 2.31, -0.01, 15.11, 9.66, 0.2, clapboard);
  belt(p, 5.1, 10.2, 2.29, 0.24);
  plinth(p, (f.w + 10) / 2, f.w - 10);
  belt(p, f.w / 2, f.w, 12.39, 0.38);
  for (const x of [15.51, 26.18, 36.95, 47.4]) {
    casings(f, p, x, 4.98, 3.17, 5.39);
    casings(f, p, x, 15.32, 3.12, 5.32);
  }
  for (const a of centres(2, 5.14, 3.87)) lightSash(f, p, a, 15.32, 3.35, 5.32);
}

function west(f, p) {
  plinth(p, 21.91, 43.82);
  belt(p, 21.91, 43.82, 12.69, 0.42);
  for (const x of [3.99, 15.77, 29.69, 39.73])
    casings(f, p, x, 15.64, 3.13, 4.69, false);
  casings(f, p, 15.77, 5.11, 3.54, 5.27, false);
  for (const x of [5.65, 30.39]) {
    for (const a of centres(2, x, 3.79)) lightSash(f, p, a, 5.08, 3.18, 5.43);
    belt(p, x, 8.33, 4.94, 0.46);
    belt(p, x, 8.67, 10.98, 0.62);
  }
  for (const [x, w] of [[14.25, 28.52], [36.12, 15.77]])
    belt(p, x, w, 22.46, 1.31);
  for (const a of centres(2, 24.31, 2.83))
    lightSash(f, p, a, 24.74, 2.38, 3.73, true);
  belt(p, 24.31, 8.26, 29.62, 1.19);
  for (const x of [0.17, 43.62])
    p.box(x, 2.42, 0.12, 0.5, 19.71, 0.36, trim);
}

function steel(f, p, x, y, n) {
  const h = 5.24, w = n * 2.92;
  p.box(x, y - 0.27, 0.117, w + 0.54, h + 0.52, 0.29, metal);
  p.box(x, y - 0.51, 0.13, w + 0.78, 0.27, 0.57, brick);
  p.box(x, y + h + 0.21, 0.121, w + 0.73, 0.59, 0.28, brick);
  for (const a of centres(n, x, 2.92)) {
    p.glass(a, y, 0.292, 2.69, h, 0);
    if (f.dist > 302) continue;
    panel(p, a, y + 2.58, 0.367, 2.71, 0.18, metal);
    if (!f.fine) continue;
    panel(p, a, y + 3.83, 0.363, 2.71, 0.089, metal);
    for (const u of centres(2, a, 0.88)) panel(p, u, y + 2.68, 0.354, 0.094, 2.55, metal);
  }
  if (f.fine) for (let a = x - w / 2; a < x + w / 2 + 0.13; a += 0.39)
    panel(p, a, y + h + 0.24, 0.289, 0.046, 0.56, 0xc08769);
}

function addition(f, p) {
  const right = f.bearing < 170;
  p.box(f.w / 2, 22.46, 0.29, f.w + 1.51, 0.91, 1.31, trim);
  p.box(f.w / 2, 23.31, 0.37, f.w + 1.83, 0.2, 1.55, slate);
  p.box(f.w / 2, -0.48, 0.01, f.w, 1.56, 0.31, granite);
  f.kind = "brick";
  f.tone = brick;
  if (right) {
    for (const a of centres(5, f.w / 2, 11.72)) steel(f, p, a, 15.67, 2);
    for (const a of [5.48, f.w - 5.12]) {
      p.box(a, 1, 0.17, 4.05, 9.22, 0.43, metal);
      p.glass(a, 1.43, 0.42, 3.47, 8.29, 3);
      p.box(a - 1.47, 4.41, 0.54, 0.17, 1.25, 0.17, light);
    }
    for (const a of centres(5, f.w / 2, 5.32)) {
      steel(f, p, a, 5.37, 1);
      p.box(a, 0.75, 0.23, 2.79, 1.49, 0.3, groove);
    }
  } else {
    for (const a of centres(6, f.w / 2, 9.89)) {
      steel(f, p, a, 15.67, 2);
      if (a < 50.48) steel(f, p, a, 5.37, 2);
    }
    p.box(f.w - 9.38, 0.94, 0.24, 0.34, 21.59, 0.39, brick);
  }
}

function glassLink(p, w) {
  for (const x of centres(4, w / 2, w / 4)) {
    for (const [y, h] of [[9.41, 1.78], [11.42, 8.58], [20.24, 1.63]])
      p.glass(x, y, 0.139, w / 4 - 0.09, h, 3);
  }
  for (let i = 0; i <= 4; i++) p.box(i * w / 4, 9.2, 0.171, 0.147, 12.8, 0.22, metal);
  for (const y of [9.13, 11.2, 20.03, 21.92]) p.box(w / 2, y, 0.193, w, 0.19, 0.23, metal);
  p.box(w / 2, 22.11, 0.071, w, 1.76, 0.33, 0x95999a);
  p.box(w / 2, 23.74, 0.07, w + 0.35, 0.19, 0.47, light);
}

// The connector's low roof runs across two solids. Its west edge has
// no separate exterior district frame. Draw against that surveyed edge.
function canopy(p) {
  const q = corner(p, 19.24, -68.62, -1);
  q.box(12.43, 0.26, -0.12, 24.94, 8.13, 0.72, metal);
  for (const a of centres(5, 12.43, 4.95)) {
    q.glass(a, 0.57, 0.293, 4.76, 7.57, 3);
    q.box(a + 2.47, 0.51, 0.29, 0.13, 7.77, 0.27, metal);
  }
  p.box(24.09, 8.16, -56.33, 14.37, 0.99, 26.56, trim);
  p.box(24.09, 9.07, -56.33, 14.62, 0.23, 26.78, metal);
  p.box(22.61, 9.23, -58.24, 3.34, 3.48, 4.22, metal);
  p.box(22.61, 12.68, -58.24, 3.45, 0.21, 4.37, light);
  for (let i = 0; i < 7; i++)
    p.box(22.61, 9.49 + i * 0.43, -58.24, 3.48, 0.12, 4.33, 0x94918b);
}

function rear(f, p) {
  // Northern pair of gables. A string of attic windows sits between
  // the lower cornice and the two smaller peaks of the house.
  belt(p, 33.12, 36.88, 23.71, 0.92);
  for (const x of [25.65, 40.16]) {
    for (const a of centres(2, x, 3.5)) {
      lightSash(f, p, a, 25.02, 3.05, 3.21);
      if (f.fine) for (const u of centres(2, a, 1.01))
        panel(p, u, 25.05, 0.316, 0.078, 1.56, sash);
    }
    belt(p, x, 10.13, 29.55, 0.83);
    for (const a of pair)
      rail(p, x, 36.11, x + a * 5.17, 29.58, 0.39, 0.48, 0.87, trim);
    for (let i = 0; i < 4; i++)
      panel(p, x, 30.77 + i * 0.65, 0.191, 4.18 - i * 0.92, 0.36, dark);
  }
}

function palladian(f, p) {
  const x = f.w / 2;
  for (const [a, w] of [[x, 4.48], [x - 3.66, 1.59], [x + 3.66, 1.59]])
    lightSash(f, p, a, 10.31, w, 8.27, a !== x);
  arched(p, x, 18.94, 0.13, 2.46, 2.46, 18.83, pane);
  archTrim(p, x, 18.94, 0.18, 2.39, 2.39, 0.69, trim);
  archTrim(p, x, 18.94, 0.218, 2.65, 2.65, 0.12, dark);
  belt(p, x, 10.36, 18.98, 0.63);
  panel(p, x, 18.94, 0.269, 0.124, 2.41, sash);
  belt(p, x, f.w, 23.72, 0.83);
}

function oriel(f, p) {
  const x = f.w / 2;
  belt(p, x, f.w + 0.48, 23.78, 0.89);
  belt(p, x, f.w + 0.19, 22.96, 0.61);
  belt(p, x, f.w + 0.13, 13.97, 0.56);
  lightSash(f, p, x, 15.09, f.w < 6 ? 2.66 : 3.66, 6.34);
}

function roofWorks(f, p) {
  for (const [x, z, w, d, h, base] of [
    [11, -23.66, 4.91, 1.58, 41.16, 36.08],
    [48.73, -10.83, 2.35, 5.39, 40.18, 26.22],
    [42.98, -120.25, 2.07, 2.37, 34.27, 0.5],
  ]) {
    p.box(x, base, z, w + 0.12, h - base - 0.35, d + 0.13, brick);
    p.box(x, h - 1.79, z, w + 0.32, 0.32, d + 0.35, 0x7e4133);
    p.box(x, h - 0.42, z, w + 0.56, 0.43, d + 0.51, trim);
    if (f.fine) for (let y = Math.max(base, h - 11.4); y < h - 0.61; y += 0.32)
      panel(p, x, y, z + d / 2 + 0.086, w + 0.09, 0.044, 0xb4775f);
  }
  // Membrane over the flat sunroom wing and terrace.
  for (const outline of [
    [[51.28, -5.92], [66.37, -5.53], [67.08, -58.02], [51.28, -38.51]],
    [[51.28, -38.51], [67.08, -58.02], [31.34, -58.5], [31.08, -43.54]],
  ]) p.form(outline.map(([x, z]) => [x, 23.85, z]), 0, 0x5e5e60, "plan");
  const eastDormer = corner(p, 50.8, -14.98, 1);
  belt(eastDormer, 3.88, 8.45, 30.14, 0.74);
  for (const x of [2.36, 5.39]) lightSash(f, eastDormer, x, 25.36, 2.61, 3.89, true);
  if (f.dist > 390) return;
  for (const [x, z, w, d] of [[36.9, -41.69, 2.93, 3.09], [36.9, -46.91, 3.22, 2.62],
    [37.1, -52.65, 3.09, 3.09], [42.62, -45.1, 3.94, 2.92], [42.61, -51.41, 4.08, 5.29]]) {
    p.box(x, 23.74, z, w + 0.11, 5.31, d + 0.12, metal);
    p.box(x, 28.96, z, w + 0.2, 0.21, d + 0.22, 0xb3b1a7);
    p.column(x, 29.15, z, 2.22, 0.08, groove);
    p.column(x, 29.2, z, 0.81, 0.09, metal);
  }
}

function house(f, p) {
  plinth(p, 25.64, 51.28);
  belt(p, 25.64, 51.28, 12.69, 0.51);
  for (const x of [5.92, 13.95, 37.17, 45.2])
    casings(f, p, x, 5.08, 3.46, 5.46);
  casings(f, p, 25.86, 15.19, 3.59, 5.92);
  gable(f, p, 11.12, false);
  gable(f, p, 40.73, true);
  belt(p, 25.85, 7.84, 22.44, 1.36);
  porch(f, p);
  west(f, corner(p, 0, -43.82, -1));
  if (f.dist < 203) {
    for (let y = 2.53; y < 12.29; y += 0.48)
      panel(p, 25.64, y, 0.05, 51.27, 0.051, 0x82473d);
  }
  const returnWall = corner(p, 51.28, 0, 1);
  casings(f, returnWall, 3.11, 15.31, 3.51, 5.23, false);
  casings(f, returnWall, 10.58, 5.19, 3.13, 5.26, false);
  belt(returnWall, 3.02, 6.04, 12.69, 0.45);
  plinth(returnWall, 3.01, 6.02);
  returnWall.box(0.22, 2.42, 0.09, 0.46, 19.72, 0.41, trim);
  const north = corner(p, 67.3, -119.48, 2);
  rail(north, -0.67, 23.07, 18.2, 32.49, 0, 0.64, 1.4, trim);
  rail(north, 18.2, 32.49, 36.94, 23.07, 0, 0.64, 1.4, trim);
  canopy(p);
  roofWorks(f, p);
}

export function draw(f, pen) {
  const p = offset(pen, 0, -f.base, 0), x = f.w / 2, b = f.bearing;
  if (f.front) {
    house(f, p);
    slateRoof(f, pen, 0.66, 0x736d66, 0xb6aca0, 11.6);
  } else if (f.base > 2.1 && f.base < 2.3) f.omit = true;
  else if (f.base > 21) {
    f.kind = "brick";
    f.tone = brick;
  } else if (f.w > 59) addition(f, p);
  else if (f.w > 36 && f.w < 37) {
    f.kind = "brick";
    f.tone = brick;
    rail(p, 0, 23.3, 18.02, 32.51, 0.14, 0.42, 0.69, trim);
    rail(p, 18.02, 32.51, f.w, 23.21, 0.14, 0.42, 0.69, trim);
  } else if (f.w > 50 && b < 35) rear(f, p);
  else if ((f.w > 51 && b < 113) || (f.w > 14 && f.w < 16 && b > 199 && b < 201)) {
    const side = f.w > 51;
    if (side) east(f, p);
    else sunroom(f, p);
    belt(p, x, f.w + 0.8, 23.74, 1.11);
    latticeRail(f, p, 0.46, f.w - 0.46, side ? 9 : 3);
  } else if (f.w > 18.8 && f.w < 20 && b > 190) {
    for (const a of [-3.84, -1.53, 1.53, 3.84])
      lightSash(f, p, x + a, 25.21, 1.93, 3.11, true);
    belt(p, x, 10.26, 24.99, 0.48);
    belt(p, x, f.w, 29.4, 0.71);
  } else if (b < 21 && f.h > 21 && (f.w > 17 || f.w < 11)) {
    f.kind = "brick";
    f.tone = brick;
    p.box(x, -0.51, 0.02, f.w, 1.57, 0.33, granite);
    if (f.w > 10) for (const a of f.w > 15 ? [4.96, 13.99] : [5.34])
      for (const y of [5.37, 15.67]) steel(f, p, a, y, 2);
  } else if (b < 21 && f.w > 15 && f.w < 16) {
    f.kind = "wood";
    f.tone = clapboard;
    plinth(p, x, f.w);
    belt(p, x, f.w + 1.26, 12.63, 0.94);
    belt(p, x, 13.72, 11.79, 0.72);
    for (const a of centres(3, x, 4.11)) lightSash(f, p, a, 4.72, 3.64, 6.48);
    for (const a of pair) p.box(x + a * 6.67, 2.46, 0.26, 0.54, 9.06, 0.61, trim);
  } else if (b < 21 && f.h > 21 && f.w < 13) palladian(f, p);
  else if (b < 21 && f.h < 9) {
    p.box(x, 0.21, 0.12, f.w + 0.14, 8.03, 0.48, metal);
    for (const u of centres(3, x, 3.51)) p.glass(u, 0.53, 0.429, 3.27, 7.36, 3);
    p.box(x + 1.18, 3.33, 0.57, 0.17, 1.64, 0.17, light);
  } else if (b > 288.9 && b < 290 && f.w > 14 && f.w < 15.2) glassLink(p, f.w);
  else if (f.h > 22 && (b > 325 || (b > 63 && b < 70))) oriel(f, p);
  else if (b > 190 && f.w > 8 && f.w < 8.3) oriel(f, corner(p, f.w, 0, 2));
  return true;
}
