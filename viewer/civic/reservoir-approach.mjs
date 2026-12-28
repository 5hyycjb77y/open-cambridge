import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { ash, stone, slate, bronze, trim } from "./reservoir-stone.mjs";

// The three tread lines follow the change of level across the first
// eleven feet in front of the church. The side walks turn around the
// trees. The two drive entrances retain the opening around the oval lawn.
export function approach(f, p) {
  const x = 20.55,
    top = 1.89;
  p.box(x, -0.87, 0.57, 40.72, 2.76, 13.83, ash);
  p.box(x, top - 0.28, 3.57, 40.87, 0.28, 7.71, stone);
  for (let j = 0; j < 3; j++) {
    const level = top - 0.4 * j;
    p.box(x, -0.51, 7.92 + j * 1.08, 40.7, 0.51 + level, 1.13, ash);
    p.box(x, level - 0.128, 7.92 + j * 1.08, 40.85, 0.139, 1.14, stone);
  }
  for (const a of [3.24, 15.04, 26.25, 37.9]) {
    const q = pivot(p, a, 0, -Math.PI / 2);
    for (const u of [4.31, 7.41]) q.box(u, top, 0, 0.13, 3.11, 0.121, slate);
    q.box(10.51, 0.64, 0, 0.14, 3.24, 0.134, slate);
    q.box(5.86, top + 3.07, 0, 3.24, 0.12, 0.144, slate);
    rail(q, 7.41, top + 3.13, 10.62, 3.86, 0, 0.14, 0.14, slate);
  }
  if (f.dist > 329) return;
  // City parking polygon 957 already follows the drive, including
  // both curb cuts. Only join the light side walks to its inner rim.
  p.apron(
    [
      [-39.34, 3.73],
      [-39.98, -27.84],
      [-31.91, -27.83],
      [-31.46, 8.76],
      [-27.1, 12.29],
      [-20.19, 13.04],
      [-12.44, 11.92],
      [-4.18, 5.17],
      [0.41, 4.66],
      [0.46, 10.21],
      [-6, 16.88],
      [-15.73, 22.94],
      [-20.45, 23.57],
      [-25.13, 22.91],
      [-29.47, 21.05],
      [-33.83, 17.2],
      [-38.15, 9.51],
    ],
    0xb9b29f,
  );
  p.apron(
    [
      [40.45, 4.51],
      [45.05, 5.2],
      [48.45, 10.5],
      [54.26, 12.2],
      [60.43, 10.47],
      [62.27, 5.07],
      [62.15, -11.68],
      [64.02, -10.86],
      [66.86, -6.05],
      [68.97, 4.83],
      [68.34, 11.31],
      [66.84, 14.26],
      [61.36, 19.07],
      [54.21, 20.42],
      [49.75, 19.26],
      [44.45, 16.17],
      [40.51, 10.34],
    ],
    0xc0b8a6,
  );
  // Low notice board, set into the hedge toward Rindge Ave.
  const q = pivot(p, 20.6, 72.94, 0.103);
  const y = (f.rise?.(20.6, 72.94) ?? 0) + 0.28;
  for (const s of [-4.76, 4.76]) q.box(s, y - 0.26, 0, 0.39, 4.41, 0.36, ash);
  q.box(0, y + 1.7, 0, 10.83, 2.37, 0.47, trim);
  q.box(0, y + 1.81, 0.25, 10.5, 2.12, 0.18, bronze);
  q.sign(0, y + 2.19, 0.417, 9.68, 1.3, "Reservoir Church", null, stone);
}
