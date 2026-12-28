// Red shingled library at Aberdeen. The three-foot projection is the
// *roof* of the portico. Below it the façade returns to the house line.
import { pivot, planter } from "../neighborhood-joinery.mjs";
import { stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const cream = 0xf0ddae,
  paper = 0xfff1cf,
  door = 0x294c41,
  sash = 0x43453a,
  base = 0xb78c6c,
  paved = 0xc6bcad,
  iron = 0x52534d;
export const collins = {
  name: "Collins Branch Library",
  kind: "shingle",
  tone: 0xa44335,
  roof: 0x595650,
  bearing: 161.55,
  frontWidth: 8.176,
  floors: 1,
  minW: 2.9,
  draw,
};

function light(f, p, x, w = 3.2) {
  p.box(x, 5.55, 0.115, w + 0.53, 6.94, 0.304, cream);
  p.box(x, 5.35, 0.25, w + 0.75, 0.254, 0.68, cream);
  glazing(f, p, x, 5.78, w, 6.45, { z: 0.41, tint: sash, bar: 0.115, kind: 0, rows: 2 });
  if (!f.fine) return;
  for (const a of [-0.25, 0, 0.25]) stroke(p, x + a * w, 9.01, x + a * w, 12.2, 0.547, 0.07, sash);
  for (const y of [10.07, 11.14]) stroke(p, x - w / 2, y, x + w / 2, y, 0.548, 0.07, sash);
}

function entry(f, p, x, width, level) {
  p.box(x, level, 0.079, width + 0.72, 11.63 - level, 0.38, cream);
  p.box(x, level, 0.228, width, 8.26, 0.29, door);
  p.box(x, level + 0.49, 0.37, width - 0.53, 2.34, 0.12, 0x345b51);
  glazing(f, p, x, level + 3.24, width - 0.69, 4.21, { z: 0.569, cols: 2, rows: 3, tint: door, kind: 3 });
  glazing(f, p, x, 10.32, width, 1.19, { z: 0.526, tint: cream, kind: 1 });
  p.box(x + width * 0.414, level + 2.66, 0.52, 0.15, 0.88, 0.33, 0xa38a50);
}

function portico(f, p) {
  const x = f.w / 2;
  f.recess = 3.12;
  const behind = pivot(p, 0, -3.12, 0);
  entry(f, behind, x, 3.82, 2.3);
  p.box(x, 11.27, -1.53, 8.16, 3.56, 3.59, cream);
  p.box(x, 11.96, -1.38, 8.64, 0.31, 4.04, paper);
  p.box(x, 11.32, -1.38, 8.73, 0.27, 4.14, paper);
  p.box(x, 14.5, -0.97, 9.62, 0.39, 5.25, paper);
  p.box(x, 14.83, -0.99, 9.91, 0.19, 5.5, paved);
  for (let j = 0; j < 4; j++) {
    const h = 2.3 - j * 0.5,
      d = 3.46 + j * 0.87;
    p.box(x, -0.34, -3.14 + d / 2, 10.62, h + 0.35, d, paved);
    p.box(x, h - 0.21, -3.12 + d, 10.73, 0.23, 0.36, 0xe0d7c5);
  }
  for (const s of [-1, 1]) {
    const a = x + s * 3.32;
    p.box(a, 2.21, -0.27, 1.44, 0.47, 1.51, paved);
    p.box(a, 2.67, -0.27, 1.26, 0.19, 1.26, paper);
    p.column(a, 2.78, -0.27, 0.84, 8.63, cream);
    for (const y of [2.85, 3.05, 10.72, 11.03]) p.column(a, y, -0.27, 1.07, 0.17, paper);
    p.box(a, 11.09, -0.27, 1.32, 0.25, 1.32, cream);
    p.box(a, 2.28, -2.88, 0.56, 9.08, 0.53, cream);
    if (f.fine) {
      const at = x + s * 6.4;
      planter(p, at, (f.rise?.(at, 1.12) ?? 0) + 0.35, 1.12, 2.18, 0xb96c45, 0xf59826);
    }
  }
  p.apron(
    [
      [-27.62, -3.1],
      [21.8, -3.1],
      [21.8, 3.39],
      [-27.62, 4.46],
    ],
    0xddd8cd,
  );
  // The large chimney is visible above the long wall facing Aberdeen.
  p.box(3.86, 18.4, -35.14, 5.21, 9.04, 2.11, 0x914f3f);
  p.box(3.86, 27.21, -35.14, 5.54, 0.36, 2.54, paved);
}

function board(f, p) {
  const x = 4.61,
    z = 8.08,
    y = f.rise?.(x, z) ?? 0;
  p.box(x, y + 2.12, z, 6.93, 3.63, 0.31, paper);
  for (const a of [-3.44, 3.44]) p.box(x + a, y - 0.47, z, 0.33, 6.46, 0.39, cream);
  p.sign(x, y + 2.79, z + 0.18, 6.33, 0.77, "CAMBRIDGE PUBLIC LIBRARY", null, iron, 0, false, 0);
  p.sign(x, y + 2.18, z + 0.18, 6.07, 0.58, "DANIEL P. COLLINS BRANCH LIBRARY", null, 0x923d33, 0, false, 0);
  if (!f.fine) return;
  // Small etched skyline across the top of the board.
  const line = [
    [-3, 3.66],
    [-3, 4.28],
    [-2.43, 4.28],
    [-2.43, 3.91],
    [-1.99, 3.91],
    [-1.99, 5.16],
    [-1.64, 5.16],
    [-1.64, 4.27],
    [-0.9, 4.27],
    [-0.9, 5.38],
    [-0.41, 5.38],
    [-0.41, 4.25],
    [0, 4.76],
    [0.43, 4.25],
    [0.43, 4.7],
    [1.6, 4.7],
    [1.6, 4.11],
    [1.91, 4.11],
    [1.91, 5.14],
    [2.29, 5.14],
    [2.29, 4.13],
    [2.64, 4.36],
    [3, 4.11],
  ];
  for (let j = 1; j < line.length; j++)
    stroke(p, x + line[j - 1][0], y + line[j - 1][1], x + line[j][0], y + line[j][1], z + 0.19, 0.044, iron);
  p.box(x, y + 3.56, z + 0.17, 6.52, 0.073, 0.08, door);
}

function ramp(f, p) {
  // The two existing survey walls enclose this return path. Stay between
  // them and leave both stone walls visible.
  entry(f, p, 4.82, 4.25, 2.18);
  p.sign(4.82, 11.35, 0.45, 5.91, 1.12, "Collins Branch Library", paper, iron, 0, false, 0);
  light(f, p, 12.15, 3.07);
  p.box(19.13, 6.91, 0.196, 6.76, 4.39, 0.41, cream);
  for (let i = 0; i < 3; i++) p.box(17.01 + i * 2.12, 7.09, 0.404, 2.05, 4.07, 0.07, 0xd9d5c9);
  p.box(9.99, 12.26, 2.28, 20.33, 0.52, 5.01, cream);
  p.box(9.99, 12.72, 2.34, 20.67, 0.25, 5.31, paved);
  p.apron(
    [
      [1.5, 0],
      [7.2, 0],
      [4.79, 15.13],
      [25.6, 17.52],
      [25.6, 23.2],
      [-1.6, 20.38],
    ],
    0xdcd7cd,
  );
  p.box(4.14, -0.43, 2.17, 5.9, 2.61, 4.63, paved);
  for (let i = 0; i < 2; i++) {
    const a = i ? 7.2 : 1.26,
      b = i ? 4.83 : -1.03;
    const z = i ? 15.2 : 18.68;
    for (let j = 0; j <= 3; j++) {
      const u = j / 3;
      p.box(a + (b - a) * u, -0.35, 4.34 + (z - 4.34) * u, 0.125, 5.81 - u, 0.125, iron);
    }
    for (const h of [0, 1.11])
      p.form(
        [
          [a, 5.46 - h, 4.34],
          [a, 5.3 - h, 4.34],
          [b, 4.3 - h, z],
          [b, 4.46 - h, z],
        ],
        0,
        iron,
        "side",
      );
  }
  p.form(
    [
      [1.26, 2.18, 4.34],
      [7.2, 2.18, 4.34],
      [4.83, 1.18, 15.2],
      [-1.03, 1.18, 15.2],
    ],
    0,
    paved,
    "plan",
  );
  p.form(
    [
      [-1.03, 1.18, 15.2],
      [4.83, 1.18, 15.2],
      [25.6, 0.12, 17.52],
      [25.6, 0.12, 23.2],
      [-1.6, 1.18, 20.38],
    ],
    0,
    paved,
    "plan",
  );
}

function draw(f, p) {
  if (f.front) portico(f, p);
  else if (f.w < 3.4 && f.Y < -440) f.omit = true;
  else {
    p.box(f.w / 2, -0.23, 0.078, f.w, 2.64, 0.28, base);
    p.box(f.w / 2, 2.35, 0.16, f.w, 0.28, 0.48, 0x813a2c);
    p.box(f.w / 2, f.h - 0.53, 0.36, f.w + 0.6, 0.58, 1.47, cream);
    p.box(f.w / 2, f.h - 0.17, 0.56, f.w + 1.19, 0.25, 1.62, paper);
    if (f.w > 40) for (const t of [0.45, f.w - 0.45]) p.column(t, 0.24, 0.4, 0.26, 14.4, 0x613c32);
    if (f.w > 40 && f.bearing < 90) {
      for (const a of [4.58, 12.19, 20.11, 27.95, 35.84]) light(f, p, a);
      if (f.dist < 248) board(f, p);
    } else if (f.w > 45) {
      for (const a of [5.66, 14.1, 22.54, 31.68, 40.83]) light(f, p, a);
    } else if (f.w > 27) {
      for (const a of [4.9, 13.5, 22.08]) light(f, p, a, 3.7);
    } else if (f.w > 22) ramp(f, p);
    else if (f.w > 12) light(f, p, f.w / 2, 3.6);
  }
  return true;
}
