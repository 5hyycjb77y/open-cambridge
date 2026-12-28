// Putnam Avenue entrance court. Use the tangent of the north wing's
// street wall for the open space between the two classroom buildings.
import { arcade } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { steel, ash, cream, dark, charcoal, ebony } from "./king-details.mjs";

const slab = 0xb0a99f,
  bench = 0x9ca7ab,
  metal = 0x677279,
  masonry = 0x874333,
  door = 0x817363,
  pavement = 0xbeaaa2,
  top = 20.73;
function level(f, x, z) {
  const approach = Math.max(0, Math.min(1, (z + 42) / 46));
  return (f.rise?.(x, z) ?? 0) + 0.45 + approach * 2.57;
}
function entry(f, p) {
  // The City mesh extrudes the canopy's nine curves down across
  // the doors. Keep the curved fascia and put the lobby behind it.
  const back = -86.7,
    x = 69.01,
    y = level(f, x, back);
  const q = pivot(p, 0, back, 0);
  q.box(x, y - 3.46, -0.12, 60.39, top - y + 3.68, 0.86, cream);
  q.box(x, y + 0.05, 0.37, 34.42, 16.87, 0.59, dark);
  glazing(f, q, 74.31, y + 0.37, 21.58, 10.41, { z: 0.81, kind: 3, tint: door, bar: 0.34, cols: 6 });
  glazing(f, q, 74.31, y + 11.26, 21.51, 5.22, { z: 0.81, tint: door, cols: 6, bar: 0.29 });
  glazing(f, q, 57.78, y + 1.81, 10.41, 14.62, { z: 0.81, tint: door, cols: 3, transom: 5.11, bar: 0.27 });
  q.box(74.31, y + 3.81, 0.95, 21.62, 0.42, 0.33, door);
  q.box(x, y - 0.24, 0.83, 34.86, 0.51, 1.63, slab);
  if (f.fine)
    for (let j = 0; j < 6; j++) {
      q.box(65.38 + 3.59 * j + (j % 2 ? -1.1 : 1.1), y + 3.32, 1.12, 0.17, 2.08, 0.24, steel);
    }
  for (const a of [39.14, 96.03]) p.box(a, -2.41, -79, 0.97, top + 2.57, 15.91, cream);
  const lip = [
    [38.71, -72.8],
    [40.2, -72.91],
    [44.28, -75.78],
    [50.62, -78.88],
    [55.2, -80.45],
    [59.93, -81.8],
    [66.72, -77.78],
    [73.23, -75],
    [83.21, -72.35],
    [92.92, -71.51],
    [95.7, -71.59],
    [96.46, -87.42],
    [38.7, -87.42],
  ];
  p.form(
    lip.map(([a, z]) => [a, top, z]),
    0,
    steel,
    "plan",
  );
  // Pair of forked columns. A second V carries the Magee canopy.
  fork(p, 57.73, y, -82.56, top);
  p.box(75.58, 18.32, -78.86, 30.83, 2.62, 6.79, metal);
  p.sign(75.58, 18.69, -75.37, 28.4, 1.83, "Dr. Martin Luther King, Jr. School", null, cream);
}

export function fork(p, x, y, z, h) {
  p.box(x, y - 0.32, z, 2.47, 3.17, 2.1, charcoal);
  p.box(x, y + 2.74, z, 2.18, 1.61, 1.93, ebony);
  for (const s of [-1, 1]) {
    rail(p, x, y + 3.39, x + s * 6.44, h, z, 1.51, 1.92, dark);
    rail(p, x, y + 3.39, x + s * 6.44, h, z + 0.94, 1.68, 0.18, charcoal);
  }
}

export function canopy(f, p) {
  const { w, h } = f;
  f.kind = "concrete";
  f.tone = cream;
  f.recess = arcade(f, top, [[-Infinity, Infinity, null]]);
  p.box(w / 2, top - 0.26, 0.18, w + 0.31, 0.48, 0.91, metal);
  p.box(w / 2, top + 0.19, 0.079, w + 0.37, 1.08, 0.73, steel);
  p.box(w / 2, h - 0.19, 0.12, w + 0.22, 0.29, 0.68, ash);
}

export function upperHall(f, p) {
  f.kind = "concrete";
  f.tone = cream;
  const { w, h } = f;
  for (let i = 0; i < 22; i++) {
    const x = (i * w) / 22;
    if ([2, 7, 13, 16, 21].includes(i)) p.box(x + 1.31, 0, 0.022, 2.68, h, 0.18, 0xdbccb9);
    p.box(x, 0, 0.11, 0.083, h, 0.117, ash);
  }
  p.box(w / 2, h - 0.62, 0.18, w, 0.72, 0.93, steel);
  for (const [x, width] of [
    [22.43, 5.12],
    [32.97, 6.14],
    [49.25, 14.71],
    [63.32, 5.7],
    [78.24, 12.8],
  ]) {
    const cols = Math.max(2, Math.round(width / 2.83));
    glazing(f, p, x, 13.02, width, 10.96, { z: 0.42, tint: dark, transom: 4.16, bar: 0.24, cols });
    for (let i = 0; i <= cols; i++) p.box(x + width * (i / cols - 0.5), 12.83, 1.06, 0.219, 11.76, 2.18, charcoal);
    for (const y of [13.1, 19.37, 23.98]) p.box(x, y, 0.729, width + 0.31, 0.28, 1.71, dark);
  }
  p.box(23.11, 1, 0.19, 8.56, 8.91, 0.26, charcoal);
  if (f.fine)
    for (let i = 0; i < 22; i++) stroke(p, 18.87, 1.31 + i * 0.39, 27.18, 1.31 + i * 0.39, 0.369, 0.116, steel);
  p.box(35.37, 3.51, 0.527, 25.18, 2.9, 0.34, cream);
  p.sign(35.37, 3.79, 0.81, 24.68, 2.29, "Putnam Avenue Upper School", null, ebony);
}

function seat(f, p, x, z, angle, length) {
  const q = pivot(p, x, z, angle),
    y = level(f, x, z);
  q.box(0, y + 1.51, 0, length, 0.24, 2.46, bench);
  q.box(0, y + 1.72, 0, length - 0.17, 0.09, 2.41, cream);
  for (const a of [-0.38, 0.38]) {
    const m = a * length;
    for (const d of [-0.86, 0.86])
      for (const s of [-1, 1]) {
        rail(q, m, y - 0.34, m + s * 1.01, y + 1.52, d, 0.157, 0.17, metal);
      }
  }
}

function walk(f, p) {
  // Taper the display-only rise from the five front steps into Walk's
  // smoother terrain so the eye stays above the court on approach.
  const sides = [
    [38.73, -87.31],
    [38.74, -65.41],
    [49.12, -49.91],
    [54.56, -36],
    [54.63, -19.68],
    [50.09, -2.64],
    [46.7, 4.65],
  ];
  const banks = [
    [95.8, -87.31],
    [96.88, -65.41],
    [98.42, -49.91],
    [86.23, -36],
    [85.49, -19.68],
    [85.81, -2.64],
    [85.78, 4.65],
  ];
  p.apron(
    [
      [46.7, 4.65],
      [86.1, 4.65],
      [92.01, 21.3],
      [49.6, 21.69],
      [55.02, 6.1],
    ],
    pavement,
  );
  p.apron(
    [
      [86.23, -36],
      [98.42, -49.91],
      [99.71, -34],
      [91.89, -26.17],
      [85.49, -19.68],
    ],
    pavement,
  );
  const pt = ([x, z]) => [x, level(f, x, z), z];
  for (let i = 1; i < sides.length; i++) {
    const poly = [sides[i - 1], banks[i - 1], banks[i], sides[i]];
    // Keep the pavers just above the terrain. Tessellate the broad
    // strips to keep the sloping court from intersecting the ground.
    const [a, b, c, d] = poly;
    const point = (u, v) => {
      const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v;
      return pt([x, a[1] * (1 - v) + c[1] * v]);
    };
    const nr = Math.max(1, Math.round((d[1] - a[1]) / 5.18));
    for (let k = 0; k < nr; k++)
      for (let j = 0; j < 9; j++) {
        const s = j / 9,
          t = (j + 1) / 9,
          l = k / nr,
          r = (k + 1) / nr;
        const tile = [point(s, l), point(t, l), point(t, r), point(s, r)];
        p.form(tile, 0, (k + j) % 3 === 0 ? 0xbda89d : pavement, "plan");
        if (f.dist < 146)
          for (const pos of [1, 3]) {
            const side = pos === 1 ? 3 : 1;
            p.form(
              [
                tile[0],
                tile[pos],
                tile[pos].map((v, t) => v + (tile[2][t] - v) * 0.014),
                tile[0].map((v, t) => v + (tile[side][t] - v) * 0.014),
              ].map(([x, y, z]) => [x, y + 0.025, z]),
              0,
              0x95817a,
              "plan",
            );
          }
      }
    for (const [a, b] of [
      [0, 3],
      [1, 2],
    ]) {
      const A = pt(poly[a]),
        B = pt(poly[b]);
      p.form([A, B, [B[0], B[1] - 3.15, B[2]], [A[0], A[1] - 3.15, A[2]]], 0, masonry, "side");
    }
  }
  const w = 31.16,
    m = 70.18,
    finish = level(f, m, 4.65),
    street = (f.rise?.(m, 11.3) ?? 0) + 0.397;
  for (let i = 0; i < 5; i++) {
    const y = finish + ((street - finish) * i) / 5;
    p.box(m, street - 0.76, 5.32 + i * 1.31, w, 0.76 + y - street, 1.36, slab);
    p.box(m, y - 0.11, 5.89 + i * 1.31, w, 0.116, 0.28, cream);
  }
  for (const x of [54.87, 70.12, 85.47]) {
    const q = pivot(p, x, 0, -Math.PI / 2);
    q.box(4.11, finish - 0.27, 0, 0.12, 3.46, 0.13, steel);
    q.box(11.31, street - 0.27, 0, 0.12, 3.46, 0.13, steel);
    rail(q, 4.11, finish + 3.14, 11.31, street + 3.14, 0, 0.131, 0.143, steel);
  }
  seat(f, p, 69.2, -13.78, 1.39, 12.92);
  seat(f, p, 68.39, -28.82, 1.64, 15.21);
  seat(f, p, 71.87, -44.43, 1.87, 15.42);
}
export function court(f, p) {
  walk(f, p);
  entry(f, p);
  const sign = (x, z, angle, width, text) => {
    const q = pivot(p, x, z, angle),
      y = (f.rise?.(x, z) ?? 0) + 0.17;
    q.box(0, y - 0.66, 0, width + 1.3, 3.96, 0.87, masonry);
    q.box(0, y + 3.28, 0, width + 1.48, 0.31, 1.36, slab);
    q.box(0, y + 1.07, 0.64, width, 1.86, 0.33, cream);
    q.sign(0, y + 1.31, 0.93, width - 0.39, 1.31, text, null, ebony);
  };
  sign(40.58, 21.51, 0.04, 16.14, "Putnam Avenue Upper School");
  sign(101.7, 20.46, -0.031, 19.86, "Dr. Martin Luther King, Jr. School");
  const y = f.rise?.(38.51, 12) ?? 0;
  p.column(38.51, y + 0.28, 12, 0.31, 42.6, steel);
  p.column(38.51, y + 42.87, 12, 0.43, 0.27, ash);
  for (const x of [56.7, 84.42]) {
    p.column(x, streetLevel(f, x), 17, 0.33, 12.56, dark);
    p.column(x, streetLevel(f, x) + 12.43, 17, 1.36, 1.73, cream);
    p.column(x, streetLevel(f, x) + 14.14, 17, 1.84, 0.17, dark);
  }
}
function streetLevel(f, x) {
  return (f.rise?.(x, 17) ?? 0) + 0.28;
}
