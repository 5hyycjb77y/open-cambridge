// Court outside the former Kennedy-Longfellow building. The three
// planters are City walls 4317, 4321 and 4322. Leave their geometry alone.
import { arcade } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
const slab = 0xbcb5a6,
  dark = 0x423d3c,
  cream = 0xe2d9c7,
  green = 0x749654,
  gray = 0x8f908b,
  iron = 0x484541,
  wood = 0x875234,
  wall = 0x888781;
export function seat(f, p, x, z) {
  if (f.dist > 259) return;
  const y = (f.rise?.(x, z) ?? 0) + 0.32;
  for (const dir of [-1, 1]) {
    for (const d of [-1, 1]) {
      p.box(x + dir * 2.16, y - 0.23, z + d * 0.93, 0.17, 2.91, 0.18, iron);
      p.box(x + dir * 2.16, y - 0.23, z + d * 2.05, 0.17, 1.56, 0.18, iron);
    }
    p.box(x + dir * 2.16, y + 1.11, z, 0.24, 0.19, 5.1, iron);
    p.box(x, y + 1.31, z + dir * 2.11, 6.91, 0.24, 1.05, wood);
  }
  for (const d of [-0.91, 0, 0.91]) p.box(x, y + 2.54, z + d, 6.93, 0.19, 0.86, wood);
}
function approach(f, p) {
  const { w } = f;
  p.apron(
    [
      [0, 0],
      [w, 0],
      [w, 46.94],
      [13.24, 46.96],
      [13.21, 38.48],
      [0, 38.88],
    ],
    0xbfb7ab,
  );
  // The forecourt is lower than either covered passage.
  const floor = 1.92,
    from = 0.42;
  p.box(w / 2, -0.13, -3.64, w, floor + 0.13, 20.33, slab);
  const ramp = pivot(p, 5.84, 6.53, -Math.PI / 2);
  const end = 25.13;
  ramp.box(end / 2 - 0.01, from - 0.31, 0, end + 0.25, 0.4, 5.79, gray);
  for (let i = 0; i < 14; i++) {
    const x = ((i + 0.5) * end) / 14;
    ramp.box(x, 0.04, 0, end / 14 + 0.02, 0.31 + (floor - from) * (1 - x / end), 5.74, slab);
  }
  ramp.box(
    end / 2,
    (floor + from) / 2 - 0.17,
    0,
    Math.hypot(end, floor - from),
    0.27,
    5.76,
    slab,
    -Math.atan2(floor - from, end),
  );
  for (const d of [-2.81, 2.81]) {
    for (let i = 0; i <= 5; i++)
      ramp.box((i * end) / 5, floor - ((floor - from) * i) / 5 - 0.13, d, 0.14, 3.27, 0.14, dark);
    for (const y of [1.7, 3.05]) rail(ramp, 0, floor + y, end, from + y, d, 0.14, 0.14, dark);
  }
  for (const [x, width] of [
    [14.91, 11.93],
    [36.97, 10.01],
    [53.87, 23.5],
    [108.48, 15.27],
  ]) {
    for (let j = 0; j < 3; j++) {
      const h = floor - ((floor - from) * j) / 3;
      p.box(x, 0.05, 7.18 + j * 1.27, width, h - 0.05, 1.34, slab);
      p.box(x, h - 0.13, 7.81 + j * 1.27, width + 0.03, 0.135, 0.19, cream);
    }
  }
  p.box(26.44, 0.05, 7.58, 10.84, 1.71, 2.22, gray);
  p.box(82.71, 0.05, 7.76, 33.98, 1.74, 2.53, gray);
  for (const x of [20.91, 65.52, 100.7, 115.94]) {
    const q = pivot(p, x, 0, -Math.PI / 2);
    q.box(5.47, floor, 0, 0.14, 3.17, 0.16, dark);
    q.box(11.34, from, 0, 0.14, 3.17, 0.16, dark);
    for (const d of [1.66, 3.11]) rail(q, 5.47, floor + d, 11.34, from + d, 0, 0.14, 0.16, dark);
  }
  const flagX = 30.14,
    flagZ = 19.57;
  p.column(flagX, 0, flagZ, 0.31, 39.47, gray);
  p.column(flagX, 39.44, flagZ, 0.51, 0.33, slab);
}
function passage(f, p, x, y) {
  const z = -13.13;
  p.box(x, 0.33, z, 27.84, 10.38, 0.34, wall);
  p.box(x, 1.91, z + 0.19, 18.71, 8.77, 0.39, dark);
  for (const dir of [-1, 1]) {
    glazing(f, p, x + dir * 3.16, y, 6.07, 8.42, {
      z: z + 0.56,
      cols: 2,
      tint: dark,
      kind: 3,
      bar: 0.21,
      transom: 1.61,
    });
    glazing(f, p, x + dir * 7.8, y + 1.7, 2.38, 6.73, { z: z + 0.56, rows: 2, tint: dark });
    if (f.fine) for (const d of [-0.42, 0.42]) p.box(x + dir * 3.16 + d, y + 2.7, z + 0.88, 0.12, 1.67, 0.16, slab);
    p.box(x + dir * 13.71, y, -7.32, 0.34, 8.94, 11.68, wall);
    p.box(x + dir * 9.62, 10.35, -5, 1.35, 0.2, 2.1, cream);
  }
  p.box(x, 10.56, -6.56, 27.79, 0.38, 13.18, slab);
  p.box(x, 10.52, -0.09, 27.81, 0.33, 0.29, iron);
}
export function court(f, p) {
  const { w, h } = f;
  f.recess = arcade(f, 10.81, [
    [-Infinity, 27.56, null],
    [27.56, w - 27.56, 1.74],
    [w - 27.56, Infinity, null],
  ]);
  approach(f, p);
  passage(f, p, 13.76, 1.97);
  passage(f, p, w - 13.76, 1.97);
  p.box(w / 2, 10.41, -0.84, w - 55.06, 0.44, 1.81, slab);
  p.box(w / 2, 0, -1.66, w - 55.13, 10.56, 0.26, wall);
  for (let i = 0; i < 4; i++) {
    const x = w / 2 + (i - 1.5) * 15.21;
    glazing(f, p, x, 4.44, 14.48, 5.81, { z: -1.36, cols: 4, transom: 1.68, tint: dark });
    p.box(x, 4.11, -1.12, 14.91, 0.34, 1.26, slab);
  }
  for (const x of [1.02, 26.88, 39.71, 77.42, w - 26.88, w - 1.02]) p.box(x, 1.87, -0.81, 1.32, 8.94, 1.31, green);
  p.box(w / 2, h - 3.37, 0.13, w + 0.15, 3.27, 0.51, slab);
  p.box(w / 2, h - 0.19, 0.14, w + 0.39, 0.25, 0.72, gray);
  for (let i = 0; i < 8; i++) {
    const x = (w / 8) * (i + 0.5),
      deep = i === 2 || i === 5;
    glazing(f, p, x, deep ? 17.02 : 19.83, w / 8 - 0.84, deep ? 4.9 : 2.09, {
      z: 0.26,
      cols: 4,
      bar: 0.19,
      tint: dark,
    });
    p.box(x - w / 16 + 0.19, deep ? 17 : 19.8, 0.38, 0.55, deep ? 5.48 : 2.52, 0.51, slab);
  }
  // Historical lettering follows the 2020/22 views. The name in
  // the parcel card distinguishes the building from a current school.
  p.sign(w * 0.719, h - 2.92, 0.583, w * 0.48, 2.27, "KENNEDY - LONGFELLOW SCHOOL", null, cream);
  p.box(16.14, h - 3.31, 0.37, 31.38, 2.92, 0.35, 0x304563);
  p.sign(16.14, h - 2.94, 0.647, 29.97, 1.93, "Cambridge Street Upper School", null, cream);
}
