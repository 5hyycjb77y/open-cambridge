// Saint Anthony of Padua and Lisbon, East Cambridge. The street wall,
// diagonally cut entrances and tower follow separate measured frames.
import { glazing } from "./glazing.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { standingSeams } from "./anthony-roof.mjs";
import { garden } from "./anthony-garden.mjs";
import { hall, canopy } from "./anthony-hall.mjs";

const block = 0xa5a199,
  band = 0x777f80,
  glass = 0x29373f,
  steel = 0x505b60,
  bronze = 0x362f2b,
  ash = 0x83827b,
  stone = 0xaaa59c,
  shadow = 0x504844,
  silver = 0xa3a8a7,
  ivory = 0xd0cbc1;

export const anthony = {
  name: "Saint Anthony of Padua and Lisbon",
  kind: "concrete",
  tone: block,
  roof: 0x948e85,
  floors: 1,
  bearing: 280.8489,
  frontWidth: 79.05,
  seams: true,
  groundSection: true,
  minW: 2.1,
  minH: 2.68,
  draw,
};
function plates(f, p, y, step = 1.94, tint = band) {
  const { w, left, right } = f,
    count = Math.max(2, Math.round(w / step));
  const top = (x) => left + ((right - left) * x) / w;
  p.form(
    [
      [0, y],
      [w, y],
      [w, right],
      [0, left],
    ],
    0.26,
    tint,
  );
  p.box(w / 2, y - 0.18, 0.13, w + 0.09, 0.25, 0.51, steel);
  if (f.dist > (f.mobile ? 172 : 374)) return;
  for (let j = 0; j <= count; j++) {
    const x = 0.021 + ((w - 0.05) * j) / count;
    p.box(x, y, 0.289, 0.073, top(x) - y, 0.135, steel);
    if (f.fine) p.box(x + 0.051, y, 0.296, 0.047, top(x) - y, 0.156, silver);
  }
  p.form(
    [
      [0, left - 0.22],
      [w, right - 0.22],
      [w, right],
      [0, left],
    ],
    0.391,
    steel,
  );
}
// Rough-face block courses and staggered head joints. Draw only where
// the low sunlight catches them. Keep a quiet wall behind the lettering.
function masonry(f, p, lo, hi, h, bottom = -0.63) {
  if (f.dist > (f.mobile ? 99 : 201)) return;
  for (let j = 0; j < h; j += 1.12) {
    p.box((lo + hi) / 2, j, 0.129, hi - lo, 0.034, 0.07, ash);
    if (f.fine) {
      const start = lo + (Math.round(j / 1.12) % 2 ? 1.14 : 2.28);
      for (let x = start; x < hi; x += 2.28) p.box(x, j, 0.117, 0.035, 1.13, 0.064, 0x8b8981);
    }
  }
  p.box((lo + hi) / 2, bottom, 0.059, hi - lo, 0.85, 0.16, ash);
}
function corner(f, p) {
  const { w } = f,
    depth = 3.88,
    top = 10.38;
  f.recess = arcade(f, top, [
    [-Infinity, 1.27, 0],
    [1.27, w - 1.27, depth],
    [w - 1.27, Infinity, 0],
  ]);
  plates(f, p, top);
  for (const dir of [-1, 1]) {
    const x = w / 2 + dir * (w / 2 - 1.31);
    p.box(x, -0.6, -depth / 2, 0.21, top + 0.56, depth + 0.29, shadow);
    p.box(w / 2 + dir * (w / 2 - 0.61), -0.65, 0.074, 1.31, top + 0.63, 0.39, stone);
  }
  p.box(w / 2, top - 0.24, -depth / 2, w - 2.49, 0.28, depth + 0.03, shadow);
  const y = (f.rise?.(w / 2) ?? 0) + 0.54;
  p.box(w / 2, y - 0.76, -depth / 2 + 0.91, w - 0.18, 0.75, depth + 1.96, block);
  for (const dir of [-1, 1]) {
    const x = w / 2 + dir * 1.96;
    glazing(f, p, x, y, 3.71, top - y - 0.44, {
      kind: 3,
      z: -depth + 0.37,
      bar: 0.24,
      tint: bronze,
      transom: 1.99,
    });
    p.box(x - dir * 1.23, y + 2.43, -depth + 0.57, 0.13, 1.81, 0.16, silver);
    glazing(f, p, w / 2 + dir * 5.05, y + 0.42, 1.86, top - y - 0.97, {
      z: -depth + 0.37,
      tint: bronze,
      transom: 1.97,
    });
  }
  p.box(w / 2, top - 0.17, 0.14, w, 0.52, 0.47, steel);
}
function church(f, p, street) {
  const { w } = f,
    y = 10.21;
  plates(f, p, y, 2.04);
  const span = street ? 6.44 : 6.92;
  for (const a of [3.75, w - 7.93]) {
    p.box(a, -0.39, 0.084, span + 0.55, 10.58, 0.23, shadow);
    glazing(f, p, a, 2.57, span, 7.17, { cols: 3, rows: 1, z: 0.367, tint: bronze, kind: 4, bar: 0.18 });
    p.box(a, 2.11, 0.32, span + 0.21, 0.42, 1.07, steel);
  }
  masonry(f, p, 7.41, w - 11.83, 10.19);
  if (street) {
    const x = 54.24;
    p.sign(x, 8.54, 0.247, 17.86, 1.38, "SAINT ANTHONY CHURCH", null, bronze);
    p.sign(x, 6.71, 0.247, 21.07, 1.39, "IGREJA DE SANTO ANTÓNIO", null, bronze);
    garden(f, p);
    // The path follows wall 6688 to the northwest corner. A separate
    // path serves the diagonal entrance by the parish hall.
    p.apron(
      [
        [-45.57, 14.16],
        [-11.79, -13.6],
        [-3.19, -4.84],
        [1.42, -0.21],
        [-27.44, 22.42],
        [-42.71, 19.07],
      ],
      0xc3bcb1,
    );
    p.apron(
      [
        [76.41, -3.6],
        [90.59, -11.51],
        [106.91, -11.51],
        [99.47, 46.38],
        [84.18, 42.91],
        [83.29, 9.1],
      ],
      0xbab5a9,
    );
  }
}
function tower(f, p) {
  const { w, h, left, right, bearing } = f;
  const face = bearing > 280 || (bearing > 122 && bearing < 180);
  f.kind = "concrete";
  f.tone = face ? 0x565e64 : 0xb3b4ae;
  plates(f, p, 0, face ? 1.47 : 1.66, face ? 0x566068 : 0x999e9a);
  if (face) return;
  const low = h - 34.76,
    high = h - 3.37;
  p.box(w / 2, low, 0.36, w - 1.88, high - low, 0.33, glass);
  for (const x of [0.38, w - 0.38]) {
    const ymax = left + ((right - left) * x) / w;
    p.box(x, 0, 0.53, 0.66, ymax, 0.73, silver);
  }
  for (let j = 0; j < 12; j++) {
    const x = 1.14 + ((w - 2.28) * j) / 11;
    p.box(x, low, 0.543, 0.11, high - low, 0.17, 0x131e24);
  }
  if (f.dist < 315)
    for (let j = 1; j < 32; j++)
      p.box(w / 2, low + ((high - low) * j) / 32, 0.598, w - 2.08, 0.11, 0.16, 0x35393a, -0.014);
  p.box(w / 2, high, 0.43, w, 0.37, 0.72, ivory);
}
function draw(f, p) {
  const { w, h, base, bearing } = f;
  if (f.front) {
    standingSeams(f, p);
    canopy(f, p);
  }
  if (base > 0) {
    if (base + h > 74) tower(f, p);
    else if (base > 28 && h > 3.81) plates(f, p, 0, 1.84, base > 31 ? ivory : steel);
    else if (base > 8 && w > 20) plates(f, p, 0, 2.02);
  } else if (f.front || (w > 77 && w < 79 && bearing < 20)) church(f, p, f.front);
  else if (w >= 78 && w < 79 && h > 27) {
    // The high panel facing the service drive.
    plates(f, p, 10.32, 2.13);
    masonry(f, p, 0.07, w - 0.26, 10.34);
    for (let j = 0; j < 4; j++)
      glazing(f, p, w * (0.18 + 0.21 * j), 3.77, 4.04, 5.14, { z: 0.43, cols: 2, tint: bronze, kind: 4 });
  } else if (w > 15 && w < 17 && h > 14.55 && h < 15.08) corner(f, p);
  else if (w < 6) plates(f, p, 10.29);
  else hall(f, p);
}
