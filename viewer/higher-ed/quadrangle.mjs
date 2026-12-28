// Quadrangle Recreational Athletic Center. The large swept roof and
// the two courts are one building in E-2, including the rear terrace.
import { centres, pair, rail, limestone } from "../district-harvard-stone.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { site } from "./site.mjs";
import { local, courses } from "./roof.mjs";
import { panel } from "./panels.mjs";

const brick = 0x844331, coping = 0x7eaba2, seam = 0x4e716a, cap = 0xba9474,
  jamb = 0xd9d4c6, aluminum = 0x998f83, dark = 0x363c37, fascia = 0x853726;

export const studies = {
  17496: site(17496, "Quadrangle Recreational Athletic Center", "brick", brick,
    0x997f68, 2, 148, 148.2, { minW: 2.51, minH: 4.1, seams: true }),
};

// Coordinates along the southeast face. The low north roof is nearly
// rectangular, with its east end set back 46 ft from the corner.
function courts(f, p) {
  const y = 18.44, l = -15.77, r = 101.67, back = -210, front = -116.96, x = (l + r) / 2;
  const paint = 0xbbb5a1, rail = 0x3c4742;
  p.box(x, y - 0.12, (back + front) / 2, r - l, 0.18, front - back, 0x985e4c);
  for (const z of [-186.1, -143.19]) {
    p.box(x, y + 0.041, z, 78.35, 0.103, 36.46, 0x65817a);
    for (const s of pair) {
      for (const stripe of [13.48, 17.96]) p.box(x, y + 0.142, z + s * stripe, 78, 0.08, 0.21, paint);
      p.box(x + s * 39, y + 0.149, z, 0.21, 0.081, 36.09, paint);
      p.box(x + s * 21, y + 0.146, z, 0.19, 0.077, 27.08, paint);
      p.column(x, y + 0.134, z + s * 20.55, 0.22, 3.67, rail);
      p.box(x, y + 3.34, z + s * 10.29, 20.62, 0.14, 0.164, jamb, 0.018 * s, -Math.PI / 2);
    }
    p.box(x, y + 0.139, z, 42.1, 0.084, 0.19, paint);
    if (f.dist < 380) {
      for (let j = 0; j < 7; j++)
        p.box(x, y + 0.52 + j * 0.419, z, 0.062, 0.064, 41, rail);
      for (const a of centres(20, z, 2.04))
        p.box(x, y + 0.21, a, 0.061, 3.16, 0.067, rail);
    }
  }
  // Keep the open roof visible through the guard. No ground fences.
  for (const z of [back, front]) {
    p.box(x, y - 0.31, z, r - l + 1, 0.79, 1.14, 0x73493e);
    for (const h of [1.12, 5.76, 9.92]) p.box(x, y + h, z, r - l, 0.095, 0.12, rail);
    for (let i = 0; i <= 12; i++) p.column(l + i * (r - l) / 12, y, z, 0.17, 10.13, rail);
  }
  for (const a of [l, r]) {
    p.box(a, y - 0.31, (back + front) / 2, 1.14, 0.79, front - back + 1, 0x73493e);
    for (const h of [1.12, 5.76, 9.92]) p.box(a, y + h, (back + front) / 2, 0.12, 0.095, front - back, rail);
    for (let i = 1; i < 10; i++) p.column(a, y, back + i * (front - back) / 10, 0.18, 10.13, rail);
  }
}

function roof(f, p) {
  courts(f, p);
  // Follow the actual clipped corners and ridge. The long back pitch is
  // markedly darker in the orthophoto than the face above the entry.
  for (const t of f.roof ?? []) {
    const a = t.map(([x, y, z]) => local(f, x, y, z + 0.122));
    const centre = a.reduce((v, pt) => v + pt[2], 0) / 3;
    if (centre < -117 && a.every(pt => pt[1] < 19)) continue;
    p.form(a, 0, centre < -74 ? 0x685c53 : 0x9d8976, "plan");
    if (f.dist < 325)
      courses(p, a, 0.71, 0.054, centre < -74 ? 0x5c524b : 0x887666, 0.058);
  }
  p.box(62, 42.16, -73.29, 127.5, 0.29, 1.21, 0x8e7766);
  // Rear exhaust curbs. The 2018 model resolves a circular stem near
  // the east end. The remaining housings are located from the aerial.
  for (const a of [6.8, 15.2, 24.3, 55.9]) {
    p.box(a, 25.3, -111.45, a < 10 ? 6 : 3.49, 3.59, 3.87, dark);
    p.box(a, 28.74, -111.45, a < 10 ? 6.5 : 3.99, 0.42, 4.3, aluminum);
  }
  for (const x of [38, 74.16]) {
    p.column(x, 27.81, -108.83, 1.87, 4.59, 0x99958a);
    p.column(x, 32.23, -108.83, 3.01, 0.48, jamb);
  }
}

function door(f, p, x, height, z, wide) {
  const w = wide ? 6.21 : 5.51;
  p.box(x, height, z, w + 0.62, 8.64, 0.4, wide ? aluminum : fascia);
  for (const a of pair) {
    if (wide) p.glass(x + a * w / 4, height + 0.56, z + 0.25, w / 2 - 0.29, 7.83, 3);
    else p.box(x + a * w / 4, height + 0.27, z + 0.26, w / 2 - 0.15, 8.08, 0.12, 0x743324);
    p.box(x + a * w / 4, height + 3.64, z + 0.44, w / 2 - 0.24, 0.19, 0.21, jamb);
    if (f.fine) p.box(x + a * 0.42, height + 3.02, z + 0.52, 0.097, 1.45, 0.18, dark);
  }
}

// The pavement is lower at Garden Street. Seat the shallow recessed
// lobby against the local grade. The opposite flight follows the steps
// footprint on the municipal basemap, with an estimated tread count.
function entrance(f, p) {
  const { w, h } = f;
  const y = Math.min(-0.29, (f.rise?.(w - 6, 2.2) ?? -2.2) + 0.26);
  const left = w - 24.1, right = w - 1.67, width = right - left, x = (right + left) / 2;
  f.recess = arcade(f, y + 9.58, [
    [-Infinity, left, 0], [left, right, 3.35], [right, Infinity, 0],
  ]);
  p.box(x, y - 0.69, -0.87, width, 0.81, 5.18, 0x925138);
  p.box(x, y + 9.03, -1.29, width + 0.26, 0.58, 4.65, jamb);
  p.box(x, y + 9.52, 0.24, width + 1.15, h - y - 10.19, 0.82, fascia);
  for (const s of pair) p.box(x + s * width / 2, y - 0.5, -1.45, 0.74, 10.11, 3.97, brick);
  const win = width - 8.12;
  for (const s of pair) {
    p.glass(left + 0.85 + win / 2 + s * win / 4, y + 1.85, -2.71, win / 2 - 0.17, 6.68, 1);
    p.box(left + 0.85 + (s + 1) * win / 2, y, -2.65, 0.24, 8.71, 0.36, jamb);
  }
  p.box(left + 0.85 + win / 2, y + 0.07, -2.91, win + 0.35, 1.61, 0.88, 0x905340);
  p.box(left + 0.85 + win / 2, y + 1.63, -2.79, win + 0.35, 0.26, 1.01, limestone);
  door(f, p, right - 3.84, y, -2.85, true);
  p.box(x, y + 8.85, 0.18, width, 0.16, 0.49, 0xffe8bb);
  door(f, p, 6.53, 0.72, 0.27, false);
  for (let i = 0; i < 4; i++) p.box(6.53, -1.98, i * 1.28 + 0.72, 10.84, 2.78 - i * 0.49, 1.36, cap);
  for (const s of pair) {
    p.box(6.53 + 5 * s, 2.84, 2.63, 5.87, 0.15, 0.16, dark, -0.349, -Math.PI / 2);
    for (const z of [0.91, 4.52])
      p.column(6.53 + 5 * s, 0.86 - 0.37 * z, z, 0.14, 3.0, dark);
  }
}

function air(f, p, x, y, width) {
  p.box(x, y - 0.2, 0.095, width + 0.49, 3.02, 0.33, 0x562d20);
  panel(p, x, y, 0.34, width, 2.64, dark);
  if (f.dist < 280) for (let i = 0; i < 7; i++)
    p.box(x, y + i * 0.376, 0.4, width, 0.14, 0.25, 0x767972);
}

export function draw(f, p) {
  const { left, right, w, h, bearing } = f;
  const m = w / 2, court = w > 92 && h > 18 && h < 19;
  if (f.front) {
    roof(f, p);
    entrance(f, p);
    p.box(m, h - 0.69, 0.28, w + 0.33, 0.88, 1.39, seam);
    p.box(m, h - 0.41, 1.77, w + 0.33, 0.37, 4.05, coping);
    p.box(m, h - 0.08, 1.63, w + 0.36, 0.16, 3.87, coping);
    if (f.dist < 345) for (const x of centres(31, m, w / 31))
      p.box(x, h - 0.31, 1.73, 0.093, 0.45, 4.03, seam);
    // A sheltered ribbon beneath the long low eave, interrupted by brick
    // piers and the service leaves. No residential sashes on the gym.
    const n = 7, start = 14.8, pitch = (w - start - 28.2) / n;
    for (let i = 0; i < n; i++) {
      const x = start + pitch * (i + 0.5);
      p.box(x, 7.37, 0.071, pitch - 1.69, 2.67, 0.23, dark);
      for (const a of pair) p.glass(x + a * (pitch - 2.02) / 4, 7.59, 0.218, (pitch - 2.36) / 2, 2.22, 4);
      p.box(x, 7.21, 0.27, pitch - 1.27, 0.27, 0.83, 0x915438);
    }
    return true;
  }
  if (w < 5) {
    f.kind = "concrete";
    f.tone = 0x965b42;
    p.box(m, h - 0.41, 0.07, w + 0.5, 0.45, 0.42, cap);
    return true;
  }
  if (h < 7.6) {
    const slope = Math.atan2(right - left, w);
    p.box(m, (left + right) / 2 - 0.31, 0.54, Math.hypot(right - left, w) + 0.3, 0.47, 1.29, coping, slope);
    panel(p, m, -4.81, 0.34, w, 4.9, 0x723525);
    p.box(m, 0.16, 0.23, w + 0.23, 0.24, 0.61, 0x9b5843);
    if (f.fine) for (let i = 0; i < 19; i++)
      panel(p, m, -4.65 + i * 0.249, 0.43, w, 0.035, 0x95614a);
  }
  const steep = Math.abs(left - right) > 2;
  rail(p, -0.15, left - 0.47, w + 0.15, right - 0.47, 0.16, 0.81, 0.73, 0x68483a);
  rail(p, -0.18, left - 0.13, w + 0.18, right - 0.13, 0.39, 0.44, 0.88,
    h < 10 ? coping : 0x886a58);
  if (court) {
    p.box(m, 12.08, 0.19, w, 0.61, 0.58, 0x763e2c);
    p.box(m, h - 2, 0.19, w + 0.66, 1.16, 0.68, 0x984e37);
    for (const x of centres(Math.round(w / 20), m, w / Math.round(w / 20))) air(f, p, x, 13.05, 6.97);
    if (bearing > 310) door(f, p, 7.48, 6.19, 0.29, false);
  } else if (steep && w > 22) {
    const n = Math.ceil(w / 15);
    for (const x of centres(n, m, w / n)) {
      const top = left + x / w * (right - left);
      p.box(x, -0.4, 0.078, 0.52, top - 0.65, 0.64, 0x793d2b);
      if (top > 31 && h > 14) air(f, p, x + 3.73, top - 8.67, 4.55);
    }
  }
  return true;
}
