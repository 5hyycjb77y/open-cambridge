// 25 Follen. Gambrel with a low central hip and paired sheds. The
// side elevation gives the more legible view of the sash and shutters.
import { archTrim, arched, rail } from "../district-stonework.mjs";
import { centres, pair } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const white = 0xe5e2d8, enamel = 0xefece4, shadow = 0xaaa699, recess = 0x504942;
const green = 0x1d302b, leaf = 0x344139, iron = 0x252d31, stone = 0xa6a09a;
const charcoal = 0x676769, copper = 0x82564a, gold = 0xb69250, level = 1.92;
const archGlass = 0x333e46;

export const studies = {
  9345: site(9345, "25 Follen Street", "wood", white, null, 3, 172.62, 17.96, {
    frontX: -2543.7, frontY: 350.9, minH: 5.48, minW: 4.14, seams: true,
  }),
};

function sill(p, x, y, w, d = 0.49) {
  p.box(x, y - 0.29, 0.12, w, 0.28, d, shadow);
  p.box(x, y - 0.14, 0.17, w + 0.16, 0.18, d + 0.09, enamel);
}

function sash(f, p, x, y, w, h, shutters = true) {
  panel(p, x, y - 0.23, 0.067, w + 0.87, h + 0.73, recess);
  p.box(x, y - 0.18, 0.119, w + 0.7, h + 0.64, 0.238, enamel);
  p.glass(x, y, 0.251, w, h, 0);
  p.box(x, y + h * 0.5, 0.298, w + 0.14, 0.167, 0.145, white);
  sill(p, x, y - 0.124, w + 0.87);
  if (f.dist < 329) {
    sill(p, x, y + h + 0.58, w + 1.11, 0.56);
    if (f.fine) {
      for (const a of centres(2, x, w / 3)) panel(p, a, y, 0.304, 0.064, h, enamel);
      for (const i of [1, 2, 4, 5]) panel(p, x, y + h * i / 6, 0.321, w, 0.061, enamel);
    }
  }
  if (!shutters) return;
  for (const sign of pair) {
    const a = x + sign * (w * 0.74 + 0.32), breadth = w * 0.49;
    p.box(a, y - 0.093, 0.144, breadth, h + 0.33, 0.283, green);
    if (!f.fine) continue;
    for (const k of [0.12, h / 2 + 0.23])
      panel(p, a, y + k, 0.301, breadth - 0.26, h / 2 - 0.253, 0x15241f);
    if (f.dist > (f.mobile ? 61 : 122)) continue;
    for (let b = 0.19; b < h - 0.02; b += 0.277)
      panel(p, a, y + b, 0.321, breadth - 0.28, 0.089, leaf);
  }
}

function eave(p, x, y, w) {
  p.box(x, y - 0.81, 0.08, w, 0.73, 0.52, white);
  p.box(x, y - 0.48, 0.411, w + 0.21, 0.26, 0.84, shadow);
  p.box(x, y - 0.24, 0.56, w + 0.68, 0.36, 1.24, enamel);
  p.box(x, y + 0.08, 0.46, w + 0.71, 0.113, 1.51, charcoal);
}

function base(p, w) {
  p.box(w / 2, -0.49, 0, w, 2.28, 0.34, stone);
  sill(p, w / 2, 1.97, w);
}

function gambrel(f, p, west) {
  // The hipped rear return interrupts only the west rake.
  const span = west ? 26.61 : 32.49;
  const station = x => west ? span - x : x;
  const rake = [[0, 25.83], [4.33, 33.68], [16.32, 41.81], [26.61, 34.49]];
  if (!west) rake.push([32.49, 25.83]);
  for (let i = 1; i < rake.length; i++) {
    const [a, y] = rake[i - 1], [b, t] = rake[i];
    rail(p, station(a), y - 0.26, station(b), t - 0.26, 0.34, 0.78, 0.85, enamel);
    rail(p, station(a), y + 0.092, station(b), t + 0.092, 0.41, 0.162, 1.03, charcoal);
  }
  eave(p, station(0.67), 25.83, 3.16);
  if (!west) eave(p, station(31.82), 25.83, 3.16);
  const x = station(16.32), y = 35.66;
  arched(p, x, y, 0.109, 2.07, 2.07, y - 0.11, archGlass);
  archTrim(p, x, y, 0.164, 2.01, 2.01, 0.37, enamel);
  p.box(x, y, 0.207, 0.146, 2.09, 0.163, white);
  sill(p, x, y - 0.08, 4.99);
  base(p, span);
  for (const pos of [9.54, 22.98]) {
    const u = station(pos);
    sash(f, p, u, 5.64, 3.45, 6.64);
    sash(f, p, u, 17.02, 3.26, 5.71);
    sash(f, p, u, 27.64, 2.78, 4.78);
  }
}

function dormers(f, p) {
  const shed = (a, z, w, y, h) => {
    const q = offset(p, a, 0, z);
    q.box(0, y, -0.31, w, h, 0.76, white);
    q.box(0, y + h - 0.28, -0.014, w + 0.57, 0.31, 0.91, enamel);
    q.box(0, y + h + 0.02, -0.054, w + 0.69, 0.14, 1.02, charcoal);
    const r = offset(q, 0, 0, 0.117);
    for (const x of w > 7 ? [-2.14, 2.14] : [0])
      sash(f, r, x, y + 0.38, w > 7 ? 3.36 : 2.99, h - 1.26, false);
  };
  shed(10.06, -1.63, 4.87, 28.88, 3.17);
  shed(24.57, -0.91, 9.53, 27.58, 3.96);
  shed(38.95, -1.91, 4.46, 29.42, 2.63);
  const back = corner(p, 48.53, -31.58, 2);
  for (const [x, w, y, h] of [[9.65, 5.12, 27.41, 4.23], [23.99, 9.04, 26.65, 5.46]]) {
    back.box(x, y, 0.166, w, h, 0.38, white);
    for (const u of centres(w > 7 ? 2 : 1, x, 4.07))
      sash(f, offset(back, 0, 0, 0.31), u, y + 0.5, 3.09, h - 1.21, false);
    eave(back, x, y + h, w);
  }
}

function entry(f, p) {
  const x = 24.58;
  p.box(x, -0.51, 3.43, 13.13, 2.39, 6.99, stone);
  p.box(x, level - 0.31, 3.44, 13.34, 0.33, 7.13, shadow);
  for (let i = 0; i < 3; i++) {
    const h = level * (3 - i) / 4, z = 7.41 + 0.86 * i;
    p.box(x, -0.32, z, 11.72, h + 0.32, 0.91, stone);
    p.box(x, h - 0.17, z + 0.052, 11.93, 0.19, 1.01, 0xc7c2b7);
  }
  p.box(x, 14.38, 3.33, 13.17, 1.41, 6.93, white);
  p.box(x, 14.74, 3.32, 13.52, 0.21, 7.29, shadow);
  p.box(x, 15.41, 3.51, 13.91, 0.42, 7.61, enamel);
  p.box(x, 15.84, 3.52, 14.12, 0.19, 7.81, copper);
  if (f.fine) for (const a of centres(20, x, 0.66))
    p.box(a, 15.12, 6.94, 0.36, 0.33, 0.48, white);
  for (const a of pair) {
    const u = x + 5.36 * a;
    p.box(u, level, 5.83, 1.62, 0.55, 1.62, white);
    p.column(u, level + 0.55, 5.83, 1.51, 0.28, enamel);
    p.column(u, level + 0.79, 5.83, 1.16, 10.96, white);
    p.column(u, 13.59, 5.83, 1.43, 0.54, enamel);
    p.box(u, 14.12, 5.83, 1.73, 0.31, 1.81, white);
    p.box(u, level, 0.19, 1.21, 12.51, 0.69, enamel);
    if (f.dist < 304) {
      const side = corner(p, u, 0, 1);
      for (const y of [2.29, 4.88])
        side.box(-2.78, y, 0, 4.83, 0.19, 0.31, white);
      for (let d = 0.76; d < 5.17; d += 0.435)
        side.box(-d, 2.45, 0, 0.121, 2.46, 0.13, white);
    }
  }
  // A restrained estimate within the recorded porch. The inset
  // belongs to the display copy of the 13.16 ft wall.
  p.box(x, level, 0.121, 8.11, 10.09, 0.55, enamel);
  p.box(x, level, 0.37, 4.53, 8.59, 0.27, recess);
  p.box(x, level, 0.511, 4.17, 8.28, 0.19, green);
  for (const a of pair) {
    const u = x + 2.99 * a;
    p.glass(u, 4.83, 0.452, 1.01, 5.17, 3);
    for (let k = 1; k < 5; k++) panel(p, u, 4.83 + 1.03 * k, 0.534, 1.04, 0.099, white);
    for (const [y, h] of [[2.53, 2.41], [5.53, 2.44], [8.62, 1.11]]) {
      panel(p, x + a * 0.91, y, 0.628, 1.43, h, 0x101b19);
      panel(p, x + a * 0.91, y + 0.131, 0.652, 1.21, h - 0.261, leaf);
    }
  }
  p.glass(x, 10.71, 0.526, 7.17, 1.04, 3);
  for (const u of centres(6, x, 1.01)) panel(p, u, 10.7, 0.609, 0.093, 1.07, white);
  p.box(x, 12.02, 0.34, 8.78, 0.39, 1.03, enamel);
  p.box(x + 1.78, 5.08, 0.689, 0.166, 0.69, 0.162, gold);
  p.box(x, 5.08, 0.68, 1.26, 0.31, 0.153, gold);
  p.column(x, 13.26, 3.98, 0.11, 1.21, iron);
  p.box(x, 12.49, 3.98, 0.64, 0.87, 0.64, 0xe7d5b6);
  for (const y of [12.41, 13.23]) p.box(x, y, 3.98, 0.78, 0.16, 0.78, iron);
}

function crown(f, p) {
  for (const [x, d, w, h] of [[10.2, -16.24, 4.57, 46.68], [38.91, -16.69, 4.32, 47.51]]) {
    p.box(x, 40.98, d, w + 0.23, h - 41.14, 2.36, white);
    p.box(x, h - 1.14, d, w + 0.31, 0.28, 2.52, shadow);
    p.box(x, h - 0.42, d, w + 0.57, 0.46, 2.68, enamel);
    for (const u of centres(2, x, 1.77))
      p.box(u, h + 0.02, d, 1.24, 0.07, 1.32, charcoal);
  }
  // Flat rear extension and its two small projections, below the hip.
  p.form([[0.05, 15.25, -39.46], [29.11, 15.25, -39.46],
    [29.79, 15.25, -75.74], [0.39, 15.25, -75.74]], 0, 0x48484b, "plan");
  p.box(1.91, 15.07, -37.75, 12.11, 0.27, 11.4, 0x504e49);
  p.box(-1.86, -0.41, -37.72, 4.61, 15.45, 11.28, white);
  p.box(30.66, 15, -41.83, 6.46, 0.3, 7.76, charcoal);
  p.box(31.45, -0.33, -41.83, 4.79, 15.32, 7.43, white);
  sash(f, corner(p, -4.18, -43.21, -1), 5.48, 5.27, 3.43, 6.14, false);
  sash(f, corner(p, 33.86, -38.13, 1), 3.71, 5.27, 3.43, 6.14, false);
  p.column(16.48, 15.21, -44.13, 2.03, 0.93, shadow);
  p.column(16.48, 16.12, -44.13, 2.52, 0.26, enamel);
}

function facade(f, p) {
  eave(p, 24.26, 25.83, 49.41);
  base(p, 48.53);
  for (const x of [0.29, 48.24]) p.box(x, 1.92, 0.09, 0.62, 23.17, 0.43, enamel);
  for (const x of [4.88, 13.68, 35.26, 43.81]) {
    sash(f, p, x, 5.63, 3.47, 6.63);
    sash(f, p, x, 17.02, 3.26, 5.71);
  }
  sash(f, p, 24.57, 17.02, 3.54, 5.71);
  entry(f, p);
  gambrel(f, corner(p, 48.53, 0, 1), false);
  gambrel(f, corner(p, 0, -26.61, -1), true);
  dormers(f, p);
  crown(f, p);
  // Use Walk’s existing asphalt courses. Add only ridges and valleys.
  slateRoof(f, p, 0, 0x606368, 0x9c9b95, 21);
}

export function draw(f, p) {
  const b = f.bearing, w = f.w, x = w / 2;
  if (f.front) facade(f, p);
  else if (f.base > 40) f.tone = white;
  else if (f.h > 15.91 && f.h < 16.02) {
    if (w < 7) f.omit = true;
    else f.recess = 6.67;
  } else if (b > 350 && w > 17 && w < 19) {
    base(p, w);
    for (const a of centres(2, x, 8.37)) {
      sash(f, p, a, 5.62, 3.43, 6.63);
      sash(f, p, a, 17.02, 3.21, 5.72);
    }
    eave(p, x, 25.83, w);
  } else if (w > 12 && w < 13 && b > 260) {
    eave(p, x, 24.84, w);
    sash(f, p, x, 16.71, 3.17, 5.06);
  } else if (f.base > 15 && w > 18) {
    eave(p, x, f.h, w);
    for (const a of centres(2, x, 8.47)) sash(f, p, a, 1.99, 3.26, 5.59);
  } else if (w > 29 && !f.base && f.h < 15.35) {
    base(p, w);
    eave(p, x, 15.14, w);
    for (const a of centres(3, x + (b > 350 ? 0 : b > 240 ? -3 : 6.45), 9.34))
      sash(f, p, a, 5.28, 3.3, 6.17, false);
  }
  return true;
}
