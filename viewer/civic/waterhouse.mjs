// First Church of Christ, Scientist. Waterhouse Street faces the Common.
// The side elevations turn around two faceted bays below the drum.
import { arc, archTrim, rail, stroke } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { dome } from "./waterhouse-dome.mjs";

const stone = 0xdecfb5,
  cream = 0xf2e6cd,
  ivory = 0xf7f0db,
  shadow = 0x978977,
  ash = 0xb7a890,
  granite = 0xaaa39b,
  bronze = 0x342f2b,
  glass = 0x5e7278,
  red = 0x943e2d;
const recess = 6.57,
  deck = 4.24,
  soffit = 37.74;
export const waterhouse = {
  name: "First Church of Christ, Scientist",
  kind: "brick",
  tone: 0x9b503c,
  roof: 0x7c8077,
  bearing: 185.8004,
  frontWidth: 44.48,
  floors: 2,
  minH: 6,
  minW: 1.86,
  seams: true,
  groundSection: true,
  draw,
};

function arch(f, p, x, sill = 20.63, r = 2.91, spring = 32.64) {
  const h = spring - sill;
  p.box(x, sill - 0.46, 0.21, r * 2 + 1.15, 0.44, 0.98, stone);
  p.box(x, sill - 3.83, 0.054, r * 1.94, 2.16, 0.25, stone);
  for (const s of [-1, 1]) {
    p.box(x + s * (r + 0.12), sill - 0.04, 0.11, 0.27, h + 0.16, 0.42, cream);
    p.box(x + s * (r + 0.61), spring - 0.32, 0.12, 0.79, 0.39, 0.33, stone);
  }
  p.box(x, spring + r + 0.13, 0.11, 0.76, 1.04, 0.35, stone);
  p.glass(x, sill, 0.172, 2 * r, h, 4, 0.69);
  p.form(arc(x, spring, r, r), 0.183, glass);
  archTrim(p, x, spring, 0.252, r - 0.03, r - 0.03, 0.34, cream);
  const close = f.dist < (f.mobile ? 167 : 287);
  const rule = (a, b, c, d, w = 0.122) => stroke(p, a, b, c, d, 0.343, w, ivory);
  for (const t of [-0.6, -0.2, 0.2, 0.6]) {
    if (!close && Math.abs(t) > 0.4) continue;
    rule(x + t * r, sill, x + t * r, spring);
  }
  for (let i = close ? 1 : 2; i <= 8; i += close ? 1 : 2)
    rule(x - r, sill + (i * h) / 8, x + r, sill + (i * h) / 8);
  if (!close) return;
  for (const fraction of [0.2, 0.61]) archTrim(p, x, spring, 0.321, r * fraction, r * fraction, 0.11, ivory);
  for (let k = 1; k < 8; k++) {
    const a = (Math.PI * k) / 8,
      u = r * Math.cos(a),
      v = r * Math.sin(a);
    rule(x + u * 0.2, spring + v * 0.2, x + u, spring + v, 0.091);
  }
}

function doorway(f, p, x) {
  const w = 4.96;
  p.box(x, deck - 0.06, 0.12, 8.31, 11.42, 0.44, stone);
  p.box(x, deck, 0.37, 6.77, 9.69, 0.38, shadow);
  p.box(x, deck, 0.57, 5.98, 9.22, 0.26, cream);
  for (const s of [-1, 1]) {
    p.box(x + s * 3.14, deck - 0.09, 0.5, 0.42, 9.87, 0.43, cream);
    glazing(f, p, x + s * 1.32, deck + 1.38, 2.18, 7.33, {
      z: 0.82,
      cols: 2,
      rows: 6,
      kind: 3,
      tint: ivory,
      bar: 0.108,
    });
    p.box(x + s * 0.21, deck + 3.41, 1.006, 0.094, 0.71, 0.182, bronze);
    p.box(x + s * (w / 2 + 1.01), deck, 0.71, 0.21, 9.98, 0.28, ivory);
  }
  p.box(x, deck + 9.45, 0.28, 7.37, 0.31, 1.03, cream);
  p.box(x, deck + 10.89, 0.39, 8.58, 0.17, 1.03, shadow);
  p.box(x, deck + 11.06, 0.47, 8.95, 0.49, 1.51, cream);
}

function capital(f, p, x, z, pier = false) {
  const w = pier ? 3.14 : 3.69;
  if (pier) {
    p.box(x, deck - 0.1, z, w - 0.12, soffit - deck + 0.14, 0.84, stone);
    for (const h of [5.15, 34.99, 37.17]) p.box(x, h, z, w + 0.27, 0.28, 1.12, cream);
    return;
  }
  p.box(x, deck - 0.13, z, 4.29, 0.59, 4.35, stone);
  p.column(x, deck + 0.43, z, 4.01, 0.29, ash);
  p.column(x, deck + 0.69, z, 3.65, 0.34, ivory);
  p.column(x, deck + 0.98, z, 3.31, 29.94, cream);
  p.column(x, 34.66, z, 3.54, 0.24, ash);
  p.column(x, 34.88, z, 3.67, 0.19, ivory);
  p.column(x, 35.04, z, 3.41, 2.12, stone);
  p.column(x, 36.87, z, 3.91, 0.51, cream);
  p.box(x, 37.31, z, 4.04, 0.27, 4.04, stone);
  p.box(x, 37.58, z, 4.35, 0.25, 4.35, ivory);
  if (f.dist > (f.mobile ? 135 : 249)) return;
  for (let j = 0; j < 12; j++) {
    const q = pivot(p, x, z, (Math.PI * j) / 6);
    q.box(0, 35.94, 1.74, 0.39, 1.21, 0.34, cream);
    q.form(
      [
        [-0.42, 35.08],
        [0.42, 35.08],
        [0.36, 35.68],
        [0, 36.22],
        [-0.36, 35.68],
      ],
      1.817,
      ash,
    );
    q.form(
      [
        [-0.34, 35.11],
        [0.34, 35.11],
        [0.29, 35.68],
        [0, 36.13],
        [-0.29, 35.68],
      ],
      1.858,
      cream,
    );
    const dx = 0.35;
    q.column(dx, 35.87, 1.72, 0.35, 0.42, ivory);
  }
}

function steps(f, p, mid) {
  const floor = (f.rise?.(mid, 1.29) ?? 0.74) + 0.39;
  p.box(mid, floor - 1.24, -5.97, 44.79, deck - floor + 1.24, 2.39, stone);
  for (let k = 0; k < 6; k++) {
    const y = floor + ((deck - floor) * (6 - k)) / 6;
    p.box(mid, floor - 1.13, -4.28 + k * 1.16, 44.52, y - floor + 1.13, 1.19, granite);
    p.box(mid, y - 0.13, -3.72 + k * 1.16, 44.55, 0.13, 0.22, stone);
  }
  for (let j = 0; j < 4; j++) {
    const x = mid + (j - 1.5) * 12.99,
      outer = j === 0 || j === 3;
    const width = outer ? 4.39 : 4.19;
    p.box(x, floor - 1.27, -2.64, width, deck - floor + 1.31, 6.76, stone);
    if (outer) {
      p.box(x, floor - 0.9, 1.54, width, deck - floor + 0.92, 1.77, stone);
      const r = pivot(p, x + (j === 0 ? 2.13 : -2.13), 0, -Math.PI / 2);
      for (let k = 0; k <= 9; k++) {
        const z = -4.53 + k * 0.755,
          y = deck + ((floor - deck) * k) / 9;
        r.box(z, y - 0.21, 0, 0.082, 3.4, 0.082, bronze);
      }
      rail(r, -4.53, deck + 3.17, 2.27, floor + 3.17, 0, 0.151, 0.153, bronze);
    }
    capital(f, p, x, -2.83);
  }
}

function pediment(f, p, m) {
  const l = -0.48,
    r = f.w + 0.48;
  p.box(m, soffit, -2.69, f.w + 0.38, 1.34, 7.79, stone);
  p.box(m, 38.09, 1.21, f.w + 0.74, 0.32, 0.43, cream);
  p.box(m, 38.93, 0.48, f.w + 0.52, 0.37, 1.88, cream);
  p.box(m, 39.19, 0.42, f.w + 0.06, 3.39, 0.96, stone);
  p.sign(m, 39.56, 1.01, 41.31, 2.04, "FIRST CHURCH OF CHRIST, SCIENTIST", null, 0x806e5d, 0, false, 0);
  p.box(m, 42.16, 0.41, f.w + 0.38, 0.68, 1.34, ash);
  p.box(m, 42.79, 0.57, f.w + 1.13, 0.69, 2.32, cream);
  p.box(m, 43.45, 0.79, f.w + 1.89, 0.31, 2.76, stone);
  if (f.fine) for (let k = 0; k < 81; k++) p.box((f.w * (k + 0.5)) / 81, 42.28, 1.2, 0.29, 0.53, 0.54, cream);
  p.form(
    [
      [l, 43.44],
      [r, 43.44],
      [22.59, 54.37],
    ],
    0.19,
    stone,
  );
  for (const [x, y] of [
    [l - 0.25, 43.48],
    [r + 0.27, 43.68],
  ]) {
    rail(p, x, y - 0.79, 22.59, 53.62, 0.56, 0.49, 0.91, ash);
    rail(p, x, y - 0.31, 22.59, 54.14, 0.68, 0.58, 1.72, cream);
    rail(p, x, y, 22.59, 54.41, 0.71, 0.19, 1.93, shadow);
    if (f.fine)
      for (let i = 2; i < 42; i++) {
        const k = i / 42;
        p.box(
          x + (22.59 - x) * k,
          y + (54.37 - y) * k - 1.28,
          0.87,
          0.25,
          0.56,
          0.38,
          cream,
          Math.atan((54.37 - y) / (22.59 - x)),
        );
      }
  }
}

function board(f, p) {
  // The oblique view and the aerial show a two-post notice case at
  // the corner. Leave its changing announcements blank.
  const q = pivot(p, 48.72, -5.17, 1.18),
    y = (f.rise?.(48.72, -5.17) ?? 0) + 0.24;
  for (const x of [-2.86, 2.86]) q.box(x, y - 0.3, 0, 0.28, 4.67, 0.34, bronze);
  q.box(0, y + 1.12, 0, 8.37, 3.33, 0.74, 0x69443d);
  q.box(0, y + 1.38, 0.41, 7.98, 2.78, 0.21, bronze);
  q.box(0, y + 1.58, 0.56, 7.58, 2.39, 0.16, stone);
  q.sign(0, y + 2.59, 0.73, 4.42, 0.67, "Christian Science", null, bronze);
  q.box(0, y + 2.29, 0.697, 5.43, 0.062, 0.07, shadow);
}
function front(f, p) {
  const mid = f.w / 2;
  f.recess = arcade(f, soffit, [[-Infinity, Infinity, recess]]);
  const q = pivot(p, 0, -recess, 0);
  q.box(mid, 15.51, 0.14, f.w, 0.59, 0.71, stone);
  for (const x of [mid - 12.99, mid, mid + 12.99]) {
    doorway(f, q, x);
    arch(f, q, x, 20.65, 2.89, 32.34);
  }
  for (const x of [mid - 19.49, mid - 6.495, mid + 6.495, mid + 19.49]) capital(f, q, x, 0.36, true);
  for (const x of [0.56, f.w - 0.56]) p.box(x, deck - 0.39, -5.64, 2.64, soffit - deck + 0.69, 1.98, stone);
  board(f, p);
  steps(f, p, mid);
  pediment(f, p, mid);
  dome(f, p);
}

function courses(f, p) {
  const { w, h } = f,
    trim = h > 50 ? 43.22 : h - 0.47;
  p.box(w / 2, -2.27, 0.052, w + 0.23, 6.36, 0.26, stone);
  p.box(w / 2, 4.02, 0.14, w + 0.34, 0.31, 0.54, ash);
  p.box(w / 2, 15.47, 0.12, w + 0.32, 0.72, 0.46, stone);
  p.box(w / 2, 37.96, 0.09, w + 0.17, 0.51, 0.42, red);
  p.box(w / 2, trim - 2.19, 0.15, w + 0.37, 0.25, 0.6, stone);
  p.box(w / 2, trim - 1.97, 0.2, w + 0.48, 0.79, 0.77, shadow);
  p.box(w / 2, trim - 1.19, 0.43, w + 0.68, 1.1, 1.42, stone);
  p.box(w / 2, trim - 0.19, 0.59, w + 0.87, 0.29, 1.82, cream);
  if (h > 50) p.box(w / 2, h - 0.55, 0.14, w + 0.46, 0.68, 0.63, stone);
  if (f.dist < (f.mobile ? 91 : 171)) {
    const n = Math.floor(w / 0.63);
    for (let k = 0; k < n; k++) p.box(((k + 0.45) * w) / n, trim - 1.89, 0.753, 0.31, 0.68, 0.54, cream);
  }
}

function flank(f, p, east) {
  const m = f.w / 2;
  for (const x of [m - 6.38, m + 6.38]) arch(f, p, x, 20.12, 2.87, 32.27);
  const y = (f.rise?.(m, 0.9) ?? 0) + 0.43;
  if (east && f.w > 27.8) {
    p.box(m, y - 0.22, 0.17, 5.74, 10.48, 0.41, cream);
    p.box(m, y - 0.08, 0.29, 4.72, 9.94, 0.38, bronze);
    glazing(f, p, m, y + 0.43, 4.19, 8.91, { z: 0.59, tint: stone, transom: 2.2, kind: 3, cols: 3, rows: 4 });
    for (const s of [-1, 1]) p.box(m + s * 7.69, 6.31, 0.19, 1.62, 4.95, 0.42, stone);
  } else {
    for (const x of [m - 6.38, m + 6.38])
      glazing(f, p, x, 2.11, 5.43, 6.21, { cols: 3, rows: 2, tint: bronze, z: 0.35 });
  }
}

function draw(f, p) {
  const { w, h, bearing: a, base } = f;
  if (f.front) {
    front(f, p);
    return true;
  }
  if (base) {
    if (base > 54 && w > 16) {
      p.box(w / 2, h - 0.91, 0.16, w + 0.69, 0.54, 0.74, stone);
      p.box(w / 2, h - 0.39, 0.49, w + 0.91, 0.46, 1.38, cream);
    }
    return true;
  }
  // Only the narrow end walls down to the outer columns are open.
  if (h < 45 && w < 5.23 && a > 88 && a < 280) {
    f.recess = arcade(f, soffit, [[-Infinity, Infinity, null]]);
    f.tone = stone;
    f.kind = "stone";
    return true;
  }
  if (h < 36) return true;
  courses(f, p);
  if (w > 50) {
    // The left half as seen from Waterhouse meets the neighboring
    // building at 1558 Massachusetts Ave. This view faces the other way.
    for (let k = 0; k < 2; k++) {
      const x = (w * (k + 0.5)) / 5;
      arch(f, p, x, 20.27, 2.64, 32.12);
      glazing(f, p, x, 4.71, 4.63, 6.89, { cols: 3, rows: 3, tint: bronze });
    }
  } else if (w > 24) flank(f, p, a < 180);
  else if (h > 53 && w > 6 && (a < 130 || a > 228)) {
    // Space out three openings around each curved bay. Keep the short
    // returns between them as brick, including the one behind the lamp.
    if ((a > 90 && a < 93) || (a > 264 && a < 270) || (a > 284 && a < 290)) {
      p.box(w / 2, 47.67, 0.19, w - 0.65, 2.21, 0.36, stone);
      return true;
    }
    const r = Math.min(2.91, w / 2 - 1.19),
      offset = a > 101 && a < 105 ? 0.83 : 0;
    arch(f, p, w / 2 + offset, 20.15, r, 32.39);
    if (w > 7.78) {
      glazing(f, p, w / 2 + offset, 1.79, 2 * r - 0.11, 5.82, { cols: 3, rows: 2, tint: bronze, z: 0.44 });
      p.box(w / 2 + offset, 7.56, 0.32, 2 * r + 0.54, 0.56, 0.8, stone);
    }
  }
  return true;
}
