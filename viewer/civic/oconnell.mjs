// O'Connell Branch. Four high reading-room sashes, recessed panels under
// their lower lights, and a cut-stone surround between the two fences.
import { flight } from "../neighborhood-chapel.mjs";
import { stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

const frame = 0xe3dcca,
  sandstone = 0xd0bda3,
  shadow = 0xa6957b,
  paper = 0xf6ecda,
  bronze = 0x4b3c2d,
  iron = 0x343230;
export const oconnell = {
  name: "O’Connell Branch Library",
  kind: "brick",
  tone: 0x974832,
  roof: 0x484749,
  bearing: 279.66,
  frontWidth: 75.337,
  floors: 1,
  draw,
};

function sash(f, p, x) {
  p.box(x, 3.52, 0.066, 5.18, 14.21, 0.279, frame);
  p.box(x, 3.83, 0.19, 4.64, 3.04, 0.136, 0xb7ae97);
  p.box(x, 3.98, 0.25, 4.34, 2.73, 0.071, 0xdbd4c1);
  glazing(f, p, x, 7.19, 4.53, 10.28, { z: 0.371, tint: frame, cols: 4, rows: 5, bar: 0.104, kind: 0 });
  p.box(x, 11.36, 0.45, 4.75, 0.185, 0.164, frame);
  p.box(x, 3.19, 0.23, 5.58, 0.367, 0.69, sandstone);
  p.box(x, 17.74, 0.048, 5.57, 1.19, 0.17, 0x6c372c);
  if (f.fine)
    for (let k = -8; k <= 8; k++) {
      const a = x + k * 0.307;
      stroke(p, a, 17.76, a + k * 0.03, 18.92, 0.151, 0.269, k % 2 ? 0x9a4a34 : 0x854632);
    }
}

function entrance(f, p) {
  const x = 37.92,
    y = 3.49;
  flight(f, p, x, 12.32, y, 4.77, 7.06, 7, 0xafa391, iron);
  p.apron(
    [
      [31.14, 0],
      [44.76, 0],
      [44.77, 19.1],
      [31.19, 19.27],
    ],
    0xddd5c8,
  );
  p.box(x, y, 0.11, 8.82, 11.16, 0.31, shadow);
  p.box(x, y, 0.28, 6.84, 10.61, 0.32, bronze);
  for (const s of [-1, 1]) {
    const a = x + 1.64 * s;
    glazing(f, p, a, y + 1.92, 2.43, 5.69, { z: 0.53, tint: bronze, rows: 3, cols: 2, kind: 3 });
    p.box(x + s * 0.46, y + 2.77, 0.615, 0.149, 1.82, 0.117, 0xb59962);
    p.box(a, y + 0.27, 0.47, 2.44, 1.24, 0.11, 0x71583d);
    for (const [d, w, z, h, tone] of [
      [3.78, 0.63, 0.94, 11.07, frame],
      [4.94, 1.84, 1.41, 11.99, sandstone],
      [5.89, 0.41, 1.11, 12.19, frame],
      [4.68, 1.05, 1.56, 11.68, frame],
    ]) {
      p.box(x + s * d, y, z / 2, w, h, z, tone);
    }
    for (const a of [y, 14.36, 14.84]) p.box(x + s * 5.01, a, 0.93, 2.21, 0.36, 1.87, frame);
    if (f.fine) {
      for (let j = 0; j < 9; j++) p.box(x + s * 5.93, y, 0.47 + j * 0.48, 0.092, 2.83, 0.095, iron);
    }
  }
  glazing(f, p, x, 11.75, 6.39, 1.95, { z: 0.519, tint: bronze, cols: 5, kind: 3 });
  p.box(x, 13.88, 0.73, 8.16, 0.62, 1.51, frame);
  p.box(x, 14.41, 0.64, 12.12, 3.98, 1.29, sandstone);
  p.box(x, 15.21, 0.78, 12.28, 0.31, 1.58, frame);
  p.box(x, 17.42, 0.76, 12.43, 0.56, 1.67, frame);
  p.box(x, 17.95, 0.93, 12.91, 0.39, 1.96, shadow);
  p.box(x, 18.31, 0.91, 13.77, 0.52, 2.31, paper);
  if (f.dist < 240) {
    p.column(x, 12.48, 1.08, 0.73, 1.23, iron);
    p.column(x, 12.58, 1.08, 0.78, 0.79, 0xe2bd85);
    p.column(x, 13.63, 1.08, 0.17, 0.43, iron);
    p.sign(x - 9.34, 9.34, 0.26, 6.04, 2.56, "O’CONNELL BRANCH", frame, 0x773934, 0, false, 0);
    // Flag on the right-hand pier, folded away from the entrance.
    p.box(x + 4.89, 13.86, 2.8, 0.081, 0.093, 2.7, iron);
    p.form(
      [
        [x + 4.91, 13.86, 1.85],
        [x + 5.22, 13.86, 3.84],
        [x + 5.57, 6.64, 3.93],
        [x + 5.19, 6.57, 2.18],
      ],
      0,
      0xbb213b,
      "side",
    );
    p.form(
      [
        [x + 5.22, 13.86, 3.84],
        [x + 4.85, 13.86, 4.05],
        [x + 4.94, 6.55, 4.15],
        [x + 5.57, 6.64, 3.93],
      ],
      0,
      0x8c2532,
    );
  }
  // Inscribed stone and stepped coping centred over the entrance.
  p.box(x, 23.41, -0.18, 22.65, 4.07, 0.81, 0x854230);
  p.box(x, 23.94, 0.2, 21.89, 2.75, 0.23, sandstone);
  p.sign(x, 24.13, 0.35, 21.46, 2.12, "CAMBRIDGE PUBLIC LIBRARY", null, 0x786852, 0, false, 0);
  p.box(x, 27.15, 0, 23.4, 0.42, 1.28, iron);
  for (const a of [13.26, 63]) p.box(a, 25.48, 0, 25.91, 0.42, 1.08, iron);
}

function draw(f, p) {
  if (f.w < 4) return true;
  p.box(f.w / 2, -1.93, 0.08, f.w, 5.09, 0.35, 0x908370);
  p.box(f.w / 2, 3.09, 0.179, f.w, 0.41, 0.71, sandstone);
  p.box(f.w / 2, 21.78, 0.24, f.w + 0.88, 0.51, 1.04, frame);
  p.box(f.w / 2, 22.21, 0.29, f.w + 1.17, 0.36, 1.43, shadow);
  p.box(f.w / 2, 22.57, 0.43, f.w + 1.39, 0.42, 1.78, frame);
  p.box(f.w / 2, 22.94, 0.38, f.w + 1.53, 0.17, 1.92, iron);
  if (f.front) {
    for (const x of [10.73, 22.72, 53.12, 65.11]) sash(f, p, x);
    entrance(f, p);
    for (const d of [18.8, 31.2]) {
      p.box(d, 25.76, -28.34, 4.49, 1.87, 3.57, 0xafafa7);
      p.box(d, 27.58, -28.34, 4.73, 0.18, 3.81, 0xd0ccc0);
    }
    return true;
  }
  p.box(f.w / 2, 25.48, 0, f.w + 0.78, 0.42, 1.08, iron);
  if (f.w > 50) {
    for (const a of [9.32, 20.61, 31.91, 42.86]) sash(f, p, a);
    // The library identifies its accessible entrance at the back.
    const x = 52.15,
      y = (f.rise?.(x) ?? 0) + 0.47;
    p.box(x, y - 0.31, 0.29, 6.91, 10.69, 0.38, bronze);
    glazing(f, p, x, y, 6.39, 10.11, { kind: 3, z: 0.671, cols: 2, transom: 2.23 });
    p.box(x, y + 10.4, 2.14, 8.94, 0.34, 4.65, iron);
    p.apron(
      [
        [47, 0],
        [57.46, 0],
        [57.46, 7],
        [46.6, 7],
      ],
      0xdcd8cc,
    );
  } else if (f.w > 20) {
    for (const x of [8.59, 20.12, 31.65]) sash(f, p, x);
  } else sash(f, p, 7.2);
  return true;
}
