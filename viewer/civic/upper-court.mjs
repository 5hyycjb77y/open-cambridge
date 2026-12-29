// The retained lawn faces the small projecting classroom. The perimeter
// below follows the 16 segments of wall 4962 in the 35.50 ft wall's frame.
// The wall and the eight mapped trees are already present. Leave the centre
// as grass and pave the space between the wall and the classroom arc.
import { arcade } from "../shopfronts/arcade.mjs";
import { cafeTable } from "../neighborhood-patio.mjs";
import { glazing } from "./glazing.mjs";

const stone = 0xc6b8ac,
  brown = 0xb29581,
  copper = 0x648888,
  light = 0x9baa9f,
  frame = 0x373f40,
  reveal = 0x6b493d,
  earth = 0x584c43;
const edge = [
  [66.13, 43.59],
  [63.73, 52.09],
  [59.73, 59.89],
  [54.17, 66.79],
  [47.31, 72.43],
  [39.52, 76.56],
  [31.02, 79.05],
  [22.24, 79.74],
  [13.4, 78.6],
  [5.07, 75.82],
  [-2.64, 71.33],
  [-9.16, 65.43],
  [-14.45, 58.34],
  [-18.12, 50.23],
  [-20.08, 41.62],
  [-20.36, 32.82],
  [-19.26, 25.8],
];

function bench(f, p, x, z) {
  const y = (f.rise?.(x, z) ?? 1.72) + 0.362;
  p.box(x, y - 0.25, z, 2.03, 1.77, 3.47, 0xad9f92);
  p.box(x, y + 1.46, z, 2.26, 0.181, 3.69, 0xd2c7b9);
}

export function court(f, p) {
  p.apron(
    [
      [-22, 0],
      [77, -1.6],
      [89.7, 11],
      [90, 48],
      [75, 48],
      [66.13, 43.59],
      [56.32, 30.29],
      [-19.26, 25.8],
      [-33, 24.45],
      [-34, 15],
      [-22, 15],
    ],
    stone,
  );
  p.apron(
    [
      ...edge,
      [-33, 24.45],
      [-35, 44],
      [-29.2, 63],
      [-21, 75.8],
      [-7.8, 88],
      [9, 96.4],
      [25, 100],
      [43, 97.4],
      [64, 87.3],
      [75.99, 69.23],
      [75.03, 47.83],
    ],
    brown,
  );
  if (f.dist > 232) return;
  p.apron(
    [
      [24, 6],
      [29, 6],
      [29, 23],
      [24, 23],
    ],
    brown,
    true,
  );
  p.apron(
    [
      [56, 25],
      [65, 25],
      [65, 36],
      [56, 36],
    ],
    brown,
    true,
  );
  for (const [x, z] of [
    [5.6, 13.01],
    [27.02, 13.63],
    [40.37, 17.42],
    [49.66, 18.23],
    [59.81, 31.06],
  ]) {
    cafeTable(f, p, x, z, frame);
  }
  // The narrow transverse table continues to the wall. Leave the
  // existing tree positions and the grass on the near side alone.
  const x = 23,
    z = 85.07,
    y = (f.rise?.(x, z) ?? 1.4) + 0.361;
  for (const side of [-1, 1]) p.box(x, y - 0.24, z + side * 3.25, 1.5, 2.72, 1.12, stone);
  p.box(x, y + 2.43, z, 2.97, 0.36, 10.41, 0x975739);
  for (const u of [-3.16, 3.16]) for (const d of [-2.64, 2.64]) bench(f, p, x + u, z + d);
  p.box(12.84, (f.rise?.(12.84, 14) ?? 1.37) + 0.19, 14.14, 5.76, 1.54, 1.84, 0xadaaa1);
}

function header(p, w, h) {
  p.box(w / 2, h - 1.97, 0.183, w + 0.17, 2.01, 0.5, copper);
  p.box(w / 2, h - 0.27, 0.18, w + 0.32, 0.37, 0.84, light);
}

export function pavilion(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2;
  const front = a > 250 && a < 265;
  // Three walls share a 19.4 ft bay. Remove the two solid returns at
  // grade and move only the front back. Preserve the masonry piers.
  f.recess = arcade(f, 12.77, [
    [-Infinity, 1.59, 0],
    [1.59, w - 1.59, front ? 19.37 : null],
    [w - 1.59, Infinity, 0],
  ]);
  header(p, w, h);
  glazing(f, p, x, 15.16, w - 3.24, 8.29, { kind: 5, cols: 5, tint: frame, transom: 1.44 });
  p.box(x, 14.74, 0.27, w - 2.87, 0.39, 0.68, reveal);
  for (const k of [0.801, w - 0.801]) p.box(k, 0, -0.847, 1.643, 12.91, 1.62, 0x914b3c);
  if (!front) return;
  p.box(x, 12.48, -9.81, w, 0.29, 19.72, earth);
  glazing(f, p, x, 2.63, w - 3.39, 9.84, { z: -19.085, kind: 4, cols: 5, tint: frame });
  if (f.dist < 165) for (let i = 1; i < 15; i++) p.box(x, 12.36, -1.31 * i, w, 0.11, 0.106, 0x9d7655);
}

export function inner(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2;
  const narrow = w < 11;
  header(p, w, h);
  if (narrow) {
    // Low arc. The clerestory passes over the garden and breaks at
    // the corner door and the two short brick sections.
    if (a < 125) {
      glazing(f, p, x, 15.25, w - 0.217, 6.91, { tint: frame, kind: 5, cols: 2, z: 0.192 });
      p.box(x, 14.71, 0.28, w + 0.18, 0.54, 0.87, light);
      if (Math.abs(a - 99.57) < 0.6 || Math.abs(a - 48.34) < 0.45)
        glazing(f, p, x, 2.16, w - 0.51, 8.74, { tint: light, kind: 3, cols: 2, transom: 1.28 });
      else if (a < 52 || a > 101) glazing(f, p, x, 3.88, w - 1.15, 6.09, { tint: frame, kind: 5, cols: 2 });
    } else {
      for (const y of [3.56, 15]) glazing(f, p, x, y, w - 1.47, 6.92, { cols: 2, tint: frame, kind: 4 });
    }
    return;
  }
  const n = Math.ceil(w / 19);
  for (let i = 0; i < n; i++) {
    const center = ((i + 0.5) * w) / n;
    const width = w / n - 3.17;
    glazing(f, p, center, 14.14, width, 7.87, {
      kind: 5,
      tint: frame,
      cols: Math.round(width / 3.2),
      transom: 1.68,
    });
    const hasDoor = (i === 0 && w >= 19) || (a < 90 && w < 15);
    const y = hasDoor ? (f.rise?.(center, 0) ?? 1.84) + 0.37 : 3.45;
    glazing(f, p, center, y, width, 11.46 - y, {
      kind: hasDoor ? 3 : 4,
      tint: hasDoor ? 0xb29561 : frame,
      cols: Math.round(width / 3.26),
      transom: 1.54,
    });
    p.box((i * w) / n + 0.45, 0, 0.328, 0.92, h - 2, 0.752, 0x924d40);
  }
  if (w > 35 && w < 36) court(f, p);
}
