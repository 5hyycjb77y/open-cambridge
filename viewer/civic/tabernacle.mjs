// Pentecostal Tabernacle. The tall wall beside Columbia meets a separate
// 14 ft tower frame. Project the two long window groups across the seam.
import { arched, archTrim, rail, disk, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { entry, board } from "./tabernacle-entry.mjs";

const brick = 0x983733,
  mortar = 0xae4e42,
  red = 0x822823,
  cream = 0xd9ceb7,
  white = 0xefede5,
  trim = 0xded7c5,
  shadow = 0x827768,
  slate = 0x4a4a4a,
  lead = 0x51483e,
  stone = 0x847c6f;
export const tabernacle = {
  name: "Pentecostal Tabernacle · Columbia Street",
  tone: cream,
  kind: "wood",
  roof: 0x565351,
  // The spire is steep enough to be split between wall and roof faces.
  crown: [55.23, 0x46484b, "metal", true],
  bearing: 111.7161,
  frontWidth: 24.906,
  floors: 3,
  groundSection: true,
  minH: 3.1,
  draw,
};
function lower(f, p, lo = 0, hi = f.w) {
  const x = (lo + hi) / 2,
    w = hi - lo,
    h = 10.11;
  p.box(x, -0.21, 0.074, w + 0.02, h + 0.21, 0.19, brick);
  p.box(x, h - 0.14, 0.15, w + 0.13, 0.17, 0.39, red);
  p.box(x, h, 0.12, w + 0.07, 0.27, 0.34, trim);
  if (f.dist > (f.mobile ? 95 : 162)) return;
  for (let j = 0; j <= 36; j++) {
    const y = j * 0.277;
    stroke(p, lo, y, hi, y, 0.179, 0.021, mortar);
    if (!f.fine || f.bearing > 180 || (f.w > 15 && !f.front) || f.dist > (f.mobile ? 36 : 66)) continue;
    // Small, low contrast painted joints are kept on the ornament batch.
    for (let a = lo + (j % 2 ? 0.46 : 0.92); a < hi - 0.03; a += 0.92)
      stroke(p, a, y, a, y + 0.278, 0.181, 0.02, mortar);
  }
}
function light(f, p, x, y, w, h, count, low = false) {
  const step = w / count,
    d = low ? 0.42 : 0.289;
  p.box(x, y - 0.17, d - 0.14, w + 0.38, h + 0.36, 0.19, shadow);
  for (let i = 0; i < count; i++) {
    const a = x + (i - (count - 1) / 2) * step,
      k = step - 0.36;
    glazing(f, p, a, y, k, h, { z: d, tint: white, bar: 0.203, transom: h > 4 ? 1.93 : undefined, kind: 4 });
    if (!low) {
      p.box(a, y + h - 1.72, d + 0.02, k, 0.2, 0.26, white);
      if (f.fine) {
        p.box(a, y + 0.08, d + 0.16, 0.084, h - 2, 0.1, lead);
        for (const b of [y + 1.68, y + 4.13]) p.box(a, b, d + 0.16, k, 0.074, 0.08, lead);
        // Vary the warm and cool panes across the two triplets. The
        // broad transom remains clear at the top of each opening.
        const t = Math.floor(a + y + f.bearing);
        for (const v of [-0.67, 0.67]) {
          const part = (t + (v > 0 ? 2 : 0)) % 4;
          const color = [0x675858, 0x576568, 0x68614d, 0x535b66][part];
          p.form(
            [
              [a + v - 0.5, y + 2.81],
              [a + v, y + 3.95],
              [a + v + 0.5, y + 2.81],
              [a + v, y + 1.78],
            ],
            d + 0.13,
            color,
          );
          disk(p, a + v, y + 2.81, d + 0.17, 0.18, 0x93805b, 8);
          if (h > 6) {
            for (const b of [y + 0.24, y + h - 2.83]) {
              const X = a + v;
              p.form(
                [
                  [X - 0.5, b],
                  [X + 0.5, b],
                  [X + 0.38, b + 0.54],
                  [X - 0.38, b + 0.54],
                ],
                d + 0.13,
                color,
              );
              stroke(p, X - 0.39, b + 0.33, X + 0.39, b + 0.33, d + 0.174, 0.049, shadow);
            }
          }
        }
      }
    }
  }
  p.box(x, y - 0.37, d - 0.03, w + 0.59, 0.32, 0.61, white);
  p.box(x, y + h + 0.08, d - 0.07, w + 0.36, 0.26, 0.51, white);
}
function vent(f, p, x, y, w, h) {
  p.box(x, y - 0.29, 0.13, w + 0.54, h + 0.59, 0.4, white);
  p.box(x, y, 0.32, w, h, 0.23, 0x2a2927);
  const count = Math.floor(h / 0.46);
  for (let i = 0; i < count; i++) {
    const a = y + (h * i) / count;
    p.box(x, a, 0.51, w - 0.07, 0.113, 0.52, slate);
    if (f.fine) p.box(x, a + 0.13, 0.56, w - 0.07, 0.071, 0.39, shadow);
  }
  p.box(x, y - 0.41, 0.37, w + 0.85, 0.39, 0.73, trim);
}
function rake(p, x, y, X, Y) {
  rail(p, x, y - 0.47, X, Y - 0.47, 0.19, 1.18, 0.61, white);
  rail(p, x, y + 0.11, X, Y + 0.11, 0.32, 0.49, 1.33, slate);
  rail(p, x, y - 0.19, X, Y - 0.19, 0.37, 0.29, 1.4, trim);
}
function spire(f, p) {
  const { w, h } = f,
    x = w / 2;
  p.box(x, -0.73, 0.37, w + 1.39, 0.46, 1.29, trim);
  p.box(x, -0.34, 0.34, w + 1.61, 0.31, 1.44, white);
  p.box(x, 0.04, 0.23, w + 0.73, 0.37, 0.81, shadow);
  for (const a of [0.21, w - 0.21]) p.box(a, 0, 0.18, 0.48, h, 0.51, white);
  vent(f, p, x, 1.86, 4.72, 5.87);
  p.box(x, h - 1.07, 0.35, w + 1.37, 0.82, 1.31, white);
  p.box(x, h - 0.39, 0.58, w + 2.07, 0.42, 1.87, trim);
  p.box(x, h, 0.61, w + 2.21, 0.2, 2.07, shadow);
}
function tower(f, p, across) {
  const { w } = f,
    x = w / 2;
  lower(f, p);
  if (across) {
    light(f, p, 6.63, 6.47, 3.51, 2.63, 1, true);
    board(f, p, 6.59);
    light(f, p, 6.67, 14.47, 3.83, 8.97, 1);
  } else {
    light(f, p, 6.23, 6.47, 3.67, 2.63, 1, true);
    light(f, p, 6.18, 14.49, 3.77, 8.94, 1);
  }
  // Pale blind panes and shallow raised gables below the belfry.
  p.box(x, 34.22, 0.13, 4.64, 5.91, 0.34, white);
  p.box(x, 34.57, 0.33, 3.84, 5.23, 0.23, 0xa9bdbe);
  p.box(x, 34.61, 0.45, 0.12, 5.07, 0.11, trim);
  for (const a of [0, w - 4.33]) {
    p.box(a + 2.16, 41.55, 0.39, 4.38, 0.93, 1.06, trim);
    p.box(a + 2.16, 42.26, 0.44, 4.36, 0.31, 1.33, white);
  }
  p.form(
    [
      [3.99, 42.31],
      [x, 44.92],
      [w - 3.99, 42.31],
    ],
    0.66,
    cream,
  );
  for (const a of [3.67, w - 3.67]) rake(p, x, 45.11, a, 42.47);
}
function front(f, p) {
  const x = 19.21;
  lower(f, p, 0, x - 4.41);
  lower(f, p, x + 4.41, f.w);
  light(f, p, 5.28, 6.49, 3.59, 2.66, 1, true);
  light(f, p, 5.56, 14.46, 3.68, 8.85, 1);
  entry(f, p, x);
  p.box(x, 13.53, 0.09, 12.44, 17.17, 0.17, trim);
  light(f, p, x, 14.08, 11.81, 7.96, 3);
  p.box(x, 22.78, 0.24, 12.22, 0.47, 0.68, white);
  light(f, p, x, 24.19, 11.69, 5.94, 3);
  // Small elliptical light and wide scroll above the upper sash.
  arched(p, x, 30.57, 0.35, 1.96, 2.19, 30.34, 0x908f85);
  archTrim(p, x, 30.57, 0.49, 1.56, 1.86, 0.46, white);
  archTrim(p, x, 30.57, 0.52, 2.04, 2.39, 0.17, shadow);
  p.box(x, 32.29, 0.54, 0.58, 0.99, 0.56, white);
  for (const d of [-1, 0, 1]) {
    const a = x + d * 2.77,
      h = d ? 2.7 : 3.71;
    p.box(a, 35.39, 0.13, 2.68, h, 0.32, white);
    p.box(a, 35.71, 0.32, 2.1, h - 0.56, 0.22, 0x968f84);
    if (!d) {
      arched(p, x, 39.05, 0.39, 1.04, 0.99, 38.92, 0x968f84);
      archTrim(p, x, 39.05, 0.42, 1.04, 0.99, 0.29, white);
    }
  }
  p.box(x, 35.38, 0.28, 8.72, 0.33, 0.69, white);
  rake(p, 0, 25.17, 19.73, 43.04);
  rake(p, 19.73, 43.04, 24.91, 38.23);
  p.box(0.72, 24.45, 0.35, 2.62, 0.99, 0.94, white);
  p.box(10.03, 18.08, 0.36, 0.53, 0.66, 0.46, red);
  p.box(10.08, 18.28, 0.51, 0.37, 0.39, 0.43, 0xbd4134);
  // Three small bright vents on the long ridge and a chimney by the rear.
  for (const z of [-11.66, -31.61, -52.49]) {
    p.column(18.21, 41.12, z, 1.18, 1.82, shadow);
    p.column(18.21, 42.82, z, 1.94, 0.51, trim);
  }
  p.box(24.69, 37.32, -58.23, 1.92, 4.48, 1.61, 0x985343);
  p.box(24.69, 41.71, -58.23, 2.14, 0.42, 1.86, stone);
}
function side(f, p, visible) {
  const { w } = f;
  lower(f, p);
  for (const [a, m] of [
    [6.81, 1],
    [20.16, 3],
    [34.23, 1],
    [44.82, 1],
  ]) {
    const x = visible ? a : w - 13.68 - a;
    light(f, p, x, 14.53, m === 1 ? 3.71 : 11.13, 8.85, m);
    light(f, p, x, 3.36, m === 1 ? 3.84 : 11.16, 6.03, m, true);
  }
  if (!visible) {
    light(f, p, 7.41, 14.53, 4.14, 8.85, 1);
    light(f, p, 7.41, 3.36, 4.31, 6.03, 1, true);
  }
  p.box(w / 2, 24.63, 0.54, w + 0.19, 0.68, 1.26, white);
  p.box(w / 2, 25.22, 0.54, w + 0.28, 0.13, 1.48, slate);
  for (const x of [0.56, w - 0.57]) {
    p.column(x, -0.19, 0.32, 0.43, 24.76, trim);
    p.box(x, 23.83, 0.41, 0.77, 0.68, 0.76, white);
  }
}
function draw(f, p) {
  const { w, base, bearing } = f;
  if (base > 42.5) return spire(f, p);
  if (base > 0) return;
  if (f.front) front(f, p);
  else if (w < 15) tower(f, p, bearing > 90);
  else if (w > 46) side(f, p, w < 55);
  else {
    lower(f, p);
    for (const a of [6.43, 19.31, 32.6]) {
      light(f, p, a, 14.53, 3.82, 8.22, 1);
      light(f, p, a, 3.7, 3.86, 5.71, 1, true);
    }
    vent(f, p, w / 2, 32.1, 3.69, 4.63);
    rake(p, 0, 25.17, 19.12, 43.02);
    rake(p, 19.12, 43.02, w, 25.17);
  }
}
