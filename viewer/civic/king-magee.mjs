// The Magee Street entrance has a separate stair, a ramp parallel
// to wall 3553 and its own exposed steel support.
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { fork } from "./king-court.mjs";
import { steel, ash, cream, dark, charcoal, ebony, rust } from "./king-details.mjs";

const slab = 0xbcb4a7,
  frame = 0x756b5e;
export function magee(f, p) {
  const ground = (x, z) => (f.rise?.(x, z) ?? 0) + 0.43;
  const y = ground(71, 19.3) + 3.71;
  p.apron(
    [
      [-15, -1.62],
      [0, -1.62],
      [0, 0],
      [29, 0],
      [27, 6.07],
      [16.84, 6.1],
      [16.76, 16.2],
      [73.24, 7.67],
      [76.51, 25.67],
      [90.75, 30.74],
      [33.64, 22.58],
      [-4.9, 21.55],
      [-49.75, 27.93],
      [-83.5, 26.2],
      [-81.98, 18.14],
      [-13.45, 10.98],
    ],
    slab,
  );
  // The mesh catches the little solar table resting above this canopy.
  const plan = [
    [77.77, 0.11],
    [76.34, 25.68],
    [98.93, 26.84],
    [100.47, 1.28],
  ];
  p.form(
    plan.map(([x, z]) => [x, 19.16, z]),
    0,
    steel,
    "plan",
  );
  p.box(87.8, 0.08, 2.66, 22.8, 19.35, 4.88, cream);
  p.box(88.41, y, 5.07, 21.41, 19.14 - y, 0.64, dark);
  glazing(f, p, 88.44, y + 0.19, 19.83, 10.71, { z: 5.6, tint: frame, cols: 6, bar: 0.23, kind: 3, transom: 3.13 });
  glazing(f, p, 88.44, y + 11.28, 19.68, 18.62 - y - 11.28, { z: 5.58, tint: frame, cols: 6, bar: 0.21 });
  p.box(88.44, y + 3.48, 5.91, 19.71, 0.32, 0.21, frame);
  p.box(93.71, y - 3.61, 15.12, 10.51, 22.91 - y, 19.77, rust);
  p.box(82.18, y - 0.32, 5.92, 12.8, 0.44, 2.24, slab);
  p.box(78.73, y - 5.84, 11.33, 20.16, 5.89, 14.95, slab);
  const bottom = ground(81.89, 27.14);
  for (let i = 0; i < 7; i++) {
    const high = y - ((y - bottom) * (i + 1)) / 8;
    p.box(82.17, bottom - 1.42, 19.32 + i * 1.17, 12.88, high - bottom + 1.42, 1.21, slab);
  }
  for (const a of [75.89, 88.36]) {
    const r = pivot(p, a, 0, -Math.PI / 2);
    for (const [z, h] of [
      [18.12, y],
      [26.99, bottom],
    ])
      r.box(z, h - 0.3, 0, 0.121, 3.53, 0.13, dark);
    rail(r, 18.12, y + 3.17, 26.99, bottom + 3.17, 0, 0.14, 0.14, dark);
  }
  p.box(79.36, 18.72, 15.11, 15.26, 0.54, 2.31, charcoal);
  fork(p, 79.47, y, 15.11, 19.23);
  const slope = pivot(p, 16.75, 13.88, 0.146);
  const a = ground(16.75, 13.88),
    b = y;
  rail(slope, 0, a - 0.34, 53.9, b - 0.33, 0, 0.52, 5.61, slab);
  for (const d of [-2.57, 2.58]) {
    slope.form(
      [
        [0, a - 0.12],
        [53.81, b - 0.11],
        [53.81, -2.02],
        [0, -2.02],
      ],
      d,
      ash,
    );
    for (let i = 0; i < 10; i++) slope.box(i * 5.98, a + ((b - a) * i) / 9 - 0.47, d, 0.144, 3.86, 0.13, steel);
    for (const h of [0.47, 3.13]) rail(slope, 0, a + h, 53.81, b + h, d, 0.17, 0.18, steel);
    if (f.fine)
      for (let k = 1; k < 117; k++)
        slope.box(k * 0.46, a + ((b - a) * k) / 117 + 0.52, d, 0.063, 2.67, 0.06, steel);
  }
}
export function mageeLip(f, p) {
  const h = 19.19;
  f.recess = arcade(f, h, [[-Infinity, Infinity, null]]);
  f.tone = 0x998f80;
  f.kind = "concrete";
  p.box(f.w / 2, h - 0.27, 0.26, f.w + 0.67, 1.13, 0.93, charcoal);
  p.box(f.w / 2, h + 0.79, 0.24, f.w + 0.68, 0.42, 1.14, steel);
  p.box(f.w / 2, f.h - 0.35, 0.16, f.w + 0.36, 0.46, 0.64, steel);
}

export function block(f, p) {
  f.kind = "brick";
  f.tone = 0x994a31;
  const w = 14.75,
    h = 16.72,
    y = (f.rise?.(8, 1) ?? 0) + 1.02;
  p.box(7.41, y - 0.61, 0.09, w + 0.08, h + 0.98, 0.41, steel);
  p.box(7.41, y, 0.32, w, h, 0.31, 0xc2cecb);
  if (f.dist < 257) {
    for (let i = 1; i < 21; i++) p.box((i * w) / 21, y, 0.52, 0.043, h, 0.12, steel);
    for (let j = 1; j < 24; j++) p.box(7.41, y + (j * h) / 24, 0.54, w, 0.058, 0.11, steel);
  }
  glazing(f, p, 30.84, 11.1, 19.79, 6.17, { cols: 5, tint: ebony });
  p.box(f.w / 2, f.h - 0.52, 0.17, f.w + 0.31, 0.61, 0.58, cream);
}
