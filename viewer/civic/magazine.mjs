// First Korean Church, 35 Magazine St at Cottage St. Both wheels are
// on the larger tower. A much narrower blind pier ends the other bay.
import { flight } from "../neighborhood-chapel.mjs";
import { arc, arched, archTrim, disk, rail, stroke } from "../district-stonework.mjs";
import { openings } from "./open-arches.mjs";
import { wheel, triplet, lancet, sash, white, paint, shade, bronze, slate } from "./magazine-windows.mjs";
const siding = 0xbab4b0,
  red = 0x862d30,
  ox = 0x631d27,
  dark = 0x351d25,
  iron = 0x302d2b,
  stone = 0x8e867d;
export const korean = {
  name: "First Korean Church in Cambridge",
  kind: "wood",
  tone: siding,
  roof: 0x48454a,
  frontWidth: 36.93,
  bearing: 129.0002,
  groundSection: true,
  floors: 2,
  displayShape: capTower,
  keepSilhouette: true,
  shapeNote:
    "The 2010 model includes a belfry removed by July 2018. The illustrated tower ends at the surviving cap.",
  draw,
};

// The 2010 model has a closed 19 ft box over the full, intact cap.
// Discard just the ten triangles of this box in the displayed index.
// The triangles at 61.92 ft remain, along with the taller nave roof.
function capTower(shape, { base }) {
  const { vertices: v, index } = shape;
  if (index.length !== 180 || v.length !== 105) return shape;
  const selected = new Set(),
    top = new Set();
  for (let j = 0; j < v.length; j += 3) {
    const X = v[j] - 1457.1639,
      Y = v[j + 1] + 5362.0591,
      h = v[j + 2] - base;
    const x = 0.6293 * X + 0.7771 * Y,
      z = 0.7771 * X - 0.6293 * Y;
    if (x < -16.02 || x > -2.71 || z < -16.77 || z > -2.66) continue;
    const highest = Math.abs(h - 80.917) < 0.01;
    if (!highest && Math.abs(h - 61.92) > 0.02) continue;
    selected.add(j / 3);
    if (highest) top.add(j / 3);
  }
  if (selected.size !== 8 || top.size !== 4) return shape;
  const kept = [];
  for (let j = 0; j < index.length; j += 3) {
    const tri = [index[j], index[j + 1], index[j + 2]];
    if (!tri.some((t) => top.has(t))) kept.push(...tri);
    else if (!tri.every((t) => selected.has(t))) return shape;
  }
  return kept.length === 150 ? { ...shape, index: Uint32Array.from(kept) } : shape;
}

function rake(f, p, x, y, X, Y) {
  rail(p, x, y - 1.13, X, Y - 1.13, 0.33, 2.51, 0.79, paint);
  rail(p, x, y - 0.28, X, Y - 0.28, 0.53, 0.59, 1.29, white);
  rail(p, x, y - 0.81, X, Y - 0.81, 0.79, 0.19, 0.51, shade);
  if (!f.fine) return;
  const count = Math.round(Math.hypot(X - x, Y - y) / 2.61);
  for (let j = 0; j < count; j++) {
    const k = (j + 0.5) / count,
      u = x + (X - x) * k,
      v = y + (Y - y) * k;
    p.box(u, v - 2.22, 0.74, 0.38, 1.33, 0.61, white);
    p.box(u, v - 1.31, 1, 0.37, 0.41, 0.52, paint);
  }
}
function bracket(f, p, lo, hi, y) {
  const w = hi - lo,
    x = (lo + hi) / 2;
  p.box(x, y - 0.59, 0.21, w + 0.33, 0.44, 0.87, paint);
  p.box(x, y - 0.18, 0.48, w + 0.57, 0.36, 1.39, white);
  p.box(x, y + 0.11, 0.55, w + 0.83, 0.19, 1.42, slate);
  if (f.dist > 332) return;
  const n = Math.max(2, Math.round(w / 2.62));
  for (let j = 0; j < n; j++) {
    const a = lo + (w * (j + 0.5)) / n;
    p.box(a, y - 1.49, 0.29, 0.38, 0.99, 0.86, paint);
    p.box(a, y - 0.94, 0.51, 0.46, 0.41, 1.04, white);
  }
}
function pier(f, p, x, w, y, top) {
  p.box(x, y, 0.203, w, top - y, 0.53, paint);
  p.box(x, y, 0.486, w - 0.87, top - y, 0.14, siding);
  for (const d of [-1, 1]) {
    p.box(x + d * (w / 2 - 0.18), y, 0.52, 0.35, top - y, 0.39, white);
    if (f.fine) p.box(x + d * (w / 2 - 0.49), y, 0.55, 0.082, top - y, 0.19, shade);
  }
  p.box(x, y, 0.61, w + 0.19, 0.38, 0.54, white);
  p.box(x, top - 0.48, 0.58, w + 0.22, 0.47, 0.68, white);
}
function tower(f, p) {
  const { w, h } = f,
    x = w / 2;
  const high = 40.14;
  for (const a of [2.19, w - 2.19]) {
    pier(f, p, a, 4.17, 15.62, high);
    bracket(f, p, a - 2.46, a + 2.46, high);
    p.box(a, high, 0.29, 4.47, 1.35, 0.91, paint);
    p.box(a, high + 1.29, 0.39, 4.71, 0.33, 1.16, white);
  }
  p.box(x, 15.02, 0.21, w, 0.66, 0.84, white);
  p.box(x, 15.79, 0.27, w, 0.19, 0.91, shade);
  sash(f, p, x);
  lancet(f, p, x, 20.71, 5.29, 19.29, 4, 3.39);
  wheel(f, p, x, 49.23);
  for (const a of [0.51, w - 0.51]) p.box(a, high, 0.22, 1.08, h - high, 0.58, white);
  // Low parapet and a pair of tiny square corner caps, below the
  // silhouette of the original belfry.
  p.box(x, h - 1.82, 0.18, w, 1.83, 0.64, paint);
  p.box(x, h - 0.35, 0.4, w + 0.65, 0.57, 0.98, white);
  p.box(x, h + 0.2, 0.41, w + 0.83, 0.21, 1.04, slate);
  for (const a of [1.15, w - 1.15]) p.box(a, h - 1.8, -0.15, 2.41, 2.53, 1.98, white);
  if (f.fine)
    for (let j = 0; j < 5; j++) {
      const u = x + (j - 2) * 2.41;
      disk(p, u, h - 0.96, 0.54, 0.46, shade, 12);
      disk(p, u, h - 0.96, 0.58, 0.32, white, 12);
    }
}
function doors(f, p) {
  const centers = [6.57, 23.83],
    sill = 1.89,
    y = 13.88,
    r = 4.38;
  openings(f, p, centers, sill, y, r, 1.94, 1.47, paint, shade);
  for (const x of centers) {
    arched(p, x, y, -1.48, r + 0.09, 2.04, sill - 0.09, dark);
    arched(p, x, y, -1.27, r - 0.48, 1.48, sill - 0.04, red);
    p.box(x, sill - 0.39, -0.71, 8.94, 0.42, 1.57, stone);
    p.box(x, 12.96, -1.14, 8.09, 0.23, 0.25, ox);
    p.box(x, sill, -1.18, 0.14, 11.22, 0.29, dark);
    for (const d of [-1, 1]) {
      const q = x + d * (r + 0.47);
      p.box(q, sill, 0.18, 1.03, y - sill + 0.06, 0.69, paint);
      p.box(q, sill, 0.41, 0.61, y - sill - 0.29, 0.51, white);
      p.column(q, sill, 0.59, 0.43, y - sill - 0.4, paint);
      p.box(q, sill, 0.39, 0.89, 1.12, 0.94, shade);
      p.box(q, y - 1.09, 0.39, 1.33, 0.97, 0.93, paint);
      p.box(q, y - 0.42, 0.45, 1.61, 0.38, 1.43, white);
      p.box(x + d * 0.34, sill + 4.94, -1.05, 0.19, 1.12, 0.28, bronze);
      if (f.fine) {
        const a = x + d * 2.01;
        for (const t of [sill + 0.68, sill + 5.29]) {
          const h = t > sill + 1 ? 4.84 : 3.79;
          for (const k of [-1, 1]) p.box(a + k * 1.41, t, -1.15, 0.13, h, 0.18, ox);
          for (const b of [t, t + h]) p.box(a, b, -1.15, 2.91, 0.15, 0.18, ox);
        }
      }
    }
    archTrim(p, x, y, 0.53, r, 1.92, 0.41, white);
    p.form(
      [
        [x - r - 0.9, y],
        ...arc(x, y, r, 1.94, 20).reverse(),
        [x + r + 0.9, y],
        [x + r + 0.86, y + 1.06],
        [x, y + 4.77],
        [x - r - 0.86, y + 1.06],
      ],
      0.351,
      white,
    );
    for (const d of [-1, 1]) {
      const points = [
        [0.97, 1.94],
        [1.19, 3.16],
        [4.41, 0.91],
      ].map(([a, b]) => [x + d * a, y + b]);
      p.form(points, 0.481, bronze);
      rail(p, x, y + 4.72, x + d * 5.33, y + 1.04, 0.55, 0.32, 0.63, paint);
    }
    p.form(
      [
        [x - 0.86, y + 4.09],
        [x - 0.48, y + 1.99],
        [x + 0.48, y + 1.99],
        [x + 0.86, y + 4.09],
        [x, y + 4.59],
      ],
      0.57,
      bronze,
    );
    p.box(x, y - 0.76, -1.04, 0.15, 1.42, 0.28, iron);
    p.box(x, y - 0.14, -1.03, 0.91, 0.16, 0.29, iron);
    flight(f, p, x, 10.59, sill, 2.6, 3.14, 3, stone, iron);
  }
  p.box(15.16, 6.89, 0.39, 3.92, 5.14, 0.73, iron);
  p.box(15.16, 7.09, 0.76, 3.53, 4.76, 0.19, paint);
  p.sign(15.16, 10.93, 0.91, 3.15, 0.64, "예배안내", null, iron);
  if (f.fine)
    for (let i = 0; i < 6; i++) p.box(15.14, 7.76 + i * 0.49, 0.88, 2.81 - 0.11 * (i % 3), 0.063, 0.08, shade);
}
function street(f, p) {
  const x = 15.48;
  doors(f, p);
  triplet(f, p, x);
  for (const d of [-1, 1]) {
    const a = x + 4.1 * d,
      b = d === -1 ? 0 : 30.94;
    for (const [y, t, c] of [
      [24.16, 1.12, white],
      [24.68, 0.25, slate],
    ]) {
      rail(p, x, y + 4.83, a, y, 0.34, t, 0.69, c);
      rail(p, a, y, b, y, 0.34, t, 0.69, c);
    }
  }
  for (const [z, w, h, c] of [
    [0.19, 4.39, 5.81, paint],
    [0.37, 3.72, 4.91, white],
    [0.44, 3.41, 4.48, slate],
    [0.51, 3.18, 4.13, 0x56666c],
    [0.59, 2.73, 3.68, 0x76838a],
  ]) {
    p.form(
      [
        [x - w, 21.89],
        [x, 21.89 + h],
        [x + w, 21.89],
        [x, 21.89 - h],
      ],
      z,
      c,
    );
  }
  if (f.fine)
    for (let j = -3; j <= 3; j++)
      stroke(
        p,
        x + j * 0.63,
        21.89 + (3.41 - 0.73 * Math.abs(j)),
        x + j * 0.63,
        21.89 - (3.41 - 0.73 * Math.abs(j)),
        0.627,
        0.081,
        shade,
      );
  const peak = 74.78;
  for (const [b, h] of [
    [0, 58.84],
    [36.93, 52.03],
  ])
    rake(f, p, x, peak, b, h);
  // White border drops below the rake at both shoulders of the gable.
  p.box(1.51, 24.64, 0.18, 2.22, 31.84, 0.53, paint);
  p.box(29.46, 24.64, 0.18, 2.38, 31.88, 0.53, paint);
  for (const d of [-1, 1]) {
    const a = x + d * 13.38;
    p.form(
      [
        [a - d * 1.4, 53.7],
        [a + d * 1.48, 53.7],
        [a + d * 1.48, 57.81],
        [x, 73.67],
        [x, 69.54],
        [a - d * 1.37, 57.37],
      ],
      0.41,
      paint,
    );
  }
  const X = 33.84;
  pier(f, p, X, 5.59, 15.33, 40.32);
  bracket(f, p, X - 3.13, X + 3.08, 40.18);
  p.box(X, 14.96, 0.24, 6.21, 0.39, 0.79, white);
  // The small, shallow tower on the opposite side is not picked up
  // by the 2010 model. Its elevation is inferred from the two views.
  p.box(X, 40.46, -2.41, 5.46, 20.26, 5.09, siding);
  pier(f, p, X, 5.49, 41.67, 60.2);
  p.box(X, 60.14, -2.02, 5.98, 0.78, 5.61, white);
  p.box(X, 60.92, -2.37, 5.33, 1.84, 5.05, paint);
  p.box(X, 62.67, -2.28, 5.48, 0.29, 5.32, slate);
  p.apron(
    [
      [-5.9, 0.54],
      [30.93, 0.53],
      [30.88, 5.58],
      [-5.87, 5.71],
    ],
    0xab9c8a,
  );
}
function side(f, p, left) {
  const { w } = f;
  const start = left ? 0 : 20.67;
  p.box(w / 2, 14.83, 0.16, w, 0.43, 0.62, white);
  for (const x of [0.36, w - 0.36]) p.box(x, -0.2, 0.18, 0.61, 40.37, 0.57, white);
  if (!left) {
    rake(f, p, 0, 40.16, 9.51, 52.03);
    rake(f, p, 9.51, 52.03, 20.41, 40.16);
    lancet(f, p, 9.7, 19.86, 5.69, 18.1, 2, 3.69);
    sash(f, p, 9.7);
  }
  bracket(f, p, start, w, 40.01);
  const count = left ? 7 : 6,
    step = (w - start - 4) / count;
  for (let j = 0; j < count; j++) {
    const x = start + 2 + (j + 0.5) * step;
    if (!left && j === 2) {
      // A third small opening sits alongside a downpipe.
      p.box(x, 17, 0.13, 2.81, 12.26, 0.42, shade);
      p.box(x, 17.9, 0.38, 2.24, 10.74, 0.33, paint);
    } else lancet(f, p, x, 18.48, 5.26, 16.69, j, 0.78);
    if (!left || j !== 2) sash(f, p, x, 4.38);
  }
  if (left) {
    const x = 24.16;
    p.box(x, -0.17, 0.13, 6.13, 11.33, 0.42, slate);
    p.box(x, 0.79, 0.36, 5.47, 9.39, 0.28, red);
    p.box(x, 0.83, 0.58, 0.11, 9.39, 0.11, ox);
    bracket(f, p, x - 4.59, x + 4.59, 11.56);
    p.box(x, 11.23, 1.97, 9.43, 0.46, 4.21, slate);
    p.box(x, 10.79, 1.97, 9.23, 0.44, 4.11, white);
    for (const a of [x - 3.71, x + 3.71]) {
      p.box(a, 7.91, 0.27, 0.61, 3.15, 0.73, white);
      p.box(a, 10.26, 1.23, 0.56, 0.69, 2.29, paint);
    }
    p.apron(
      [
        [14.49, 0.08],
        [25.51, 0.08],
        [25.51, 9.12],
        [11.56, 11.26],
        [7.72, 11.26],
        [7.79, 8.63],
      ],
      0xb3a499,
    );
    flight(f, p, x, 6.32, 1.27, 2.84, 2.36, 2, stone, iron);
  }
}
function draw(f, p) {
  const { w, h } = f;
  if (f.base > 0) return;
  if (f.front) street(f, p);
  else if (h > 60 && w < 20) tower(f, p);
  else if (w < 12) {
    bracket(f, p, 0, w, 40.13);
    p.box(w / 2, 14.87, 0.22, w, 0.49, 0.74, white);
    lancet(f, p, w / 2, 20.09, 5.15, 16.04, 1, 2.9);
    sash(f, p, w / 2);
    for (const a of [0.24, w - 0.28]) p.box(a, 0, 0.19, 0.44, 39.8, 0.61, white);
  } else if (w > 78) side(f, p, w < 90);
  else if (w > 63 && w < 70) {
    // Rear window arrangement is approximate.
    rake(f, p, 0, h, 32.64, 74.78);
    rake(f, p, 32.64, 74.78, w, h);
    for (const a of [0.37, w - 0.37]) p.box(a, 0, 0.19, 0.68, h, 0.71, paint);
    for (let j = 0; j < 5; j++) {
      const a = (w * (j + 0.7)) / 5.4;
      sash(f, p, a);
      lancet(f, p, a, 18.72, 4.94, 15.48, j, 0.63);
    }
  }
}
