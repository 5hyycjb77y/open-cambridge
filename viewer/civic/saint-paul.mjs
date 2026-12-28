// St Paul African Methodist Episcopal Church. Keep the flat tower top in
// the current survey and the different gable widths on Columbia and Bishop.
import { rail } from "../district-stonework.mjs";
import { flight } from "../neighborhood-chapel.mjs";
import {
  base,
  windowPair,
  windowArch,
  plaque,
  trim,
  stone,
  slate,
  light,
  dark,
  shadow,
} from "./saint-paul-stone.mjs";
import { entrances } from "./saint-paul-entries.mjs";

export const paul = {
  name: "St. Paul African Methodist Episcopal Church",
  tone: 0xd7c9b9,
  roof: 0x55504e,
  kind: "wood",
  frontWidth: 16.664,
  bearing: 201.995,
  floors: 2,
  minW: 2.23,
  minH: 3.29,
  groundSection: true,
  draw,
};
function cross(p, x, y, h, w = 0.31) {
  p.box(x, y, 0.345, w, h, 0.47, trim);
  p.box(x, y + h * 0.68, 0.459, 0.59 * h, w, 0.41, trim);
}
function rake(p, x, y, X, Y) {
  rail(p, x, y - 0.59, X, Y - 0.59, 0.43, 1.33, 1.04, trim);
  rail(p, x, y + 0.16, X, Y + 0.16, 0.66, 0.33, 1.7, slate);
  rail(p, x, y - 0.94, X, Y - 0.94, 0.86, 0.33, 0.66, shadow);
}
function tower(f, p) {
  const { w, h, base: b } = f,
    x = w * 0.5;
  if (!b) {
    if (f.front) {
      base(f, p);
      windowPair(f, p, x, 3.12);
      plaque(f, p);
    } else if (w > 15) {
      const y = (f.rise?.(x) ?? 0) + 0.66;
      entrances(f, p, [x], 5.89, y, 9.12, 1.32, true);
      p.box(x, y - 0.53, 1.19, 7.27, 0.55, 3.38, stone);
      // Inside the fence, the short approach joins the stone landing.
      p.apron(
        [
          [x - 3, 0.19],
          [x + 3, 0.19],
          [x + 3, 7.61],
          [x - 3, 7.93],
        ],
        0xb4a699,
      );
    } else base(f, p);
    if (w > 15) windowArch(f, p, x, 15.86, 6.42, 17.51);
  }
  if (w > 15 && b === 0) cross(p, x, 47.16, 11.13, 0.37);
  for (const y of [34.65, 45.29]) {
    if (y > b + 0.04) p.box(x, y - b - 0.42, 0.21, w + 0.24, 0.73, 0.61, trim);
  }
  for (const a of [0.24, w - 0.24])
    p.box(a, Math.max(0, 11.53 - b), 0.19, 0.44, h - Math.max(0, 11.53 - b), 0.43, light);
  p.box(x, h - 2.11, 0.31, w + 0.49, 1.84, 0.94, slate);
  p.box(x, h - 0.69, 0.68, w + 1.58, 0.73, 1.89, trim);
  p.box(x, h - 0.23, 0.75, w + 1.89, 0.38, 1.97, slate);
  const count = Math.max(2, Math.round(w / 1.78));
  if (f.dist < 278)
    for (let j = 0; j < count; j++) {
      const a = (w * (j + 0.5)) / count;
      p.box(a, h - 1.94, 0.83, 0.38, 1.57, 0.91, trim);
      p.box(a, h - 1.36, 1.17, 0.41, 0.61, 0.81, dark);
    }
}
function columbia(f, p) {
  const x = 25.89,
    y = (f.rise?.(x, 4.5) ?? 0) + 1.66;
  // The landing is wider than the door group. It stops at the existing
  // City sidewalk 244. The step heights follow a 1.31 ft laser section.
  entrances(f, p, [10.13, x, 41.36], 5.68, y, 8.71, 1.37);
  flight(f, p, 25.06, 41.89, y, 2.33, 2.17, 2, stone, slate);
  for (const c of [16.58, 34.66]) {
    p.box(c, y - 0.19, 1.94, 0.14, 3.31, 0.14, dark);
    p.box(c, y - 0.87, 3.15, 0.13, 3.14, 0.13, dark);
    p.form(
      [
        [c, y + 3.12, 1.94],
        [c, y + 3.12, 0.25],
        [c, y + 3.26, 0.25],
        [c, y + 3.26, 2.04],
        [c, y + 1.92, 4.42],
        [c, y + 1.73, 4.42],
      ],
      0,
      dark,
      "side",
    );
  }
  for (const a of [9.27, 41.49]) windowArch(f, p, a, 15.16, 4.21, 16.84, false);
  windowArch(f, p, x, 14.77, 9.41, 18.03);
  p.box(f.w / 2, 34.63, 0.14, f.w, 0.38, 0.51, light);
  rake(p, 0, 34.69, x, 60.52);
  rake(p, x, 60.52, 51.25, 34.69);
  cross(p, x, 39.24, 14.14, 0.38);
}
function bishop(f, p) {
  const x = f.w / 2,
    y = (f.rise?.(x, 1.2) ?? 0) + 0.73;
  entrances(f, p, [x - 3.87, x + 3.87], 6.28, y, 10.12, 2.69);
  for (const a of [1.06, f.w - 1.06]) p.box(a, 11.71, 0.18, 2.03, 2.34, 0.44, light);
  p.box(x, y - 0.63, 0.87, f.w - 0.55, 0.63, 2.14, stone);
  rake(p, 0, 14.26, 9.76, 20.14);
  rake(p, 9.76, 20.14, f.w, 14.26);
  p.box(x, 12.73, 0.43, f.w + 0.21, 0.43, 0.93, trim);
}
function hall(f, p) {
  const { w, h } = f;
  base(f, p);
  if (w > 50) {
    const side = w < 55,
      x = side ? 25.91 : 29.72;
    for (const a of [x - 15.78, x, x + 15.78]) {
      windowPair(f, p, a, 3.11);
      windowArch(f, p, a, 15.31, a === x ? 8.19 : 4.34, 16.89, a === x);
    }
    if (side) {
      rake(p, 0, 34.69, x, 60.52);
      rake(p, x, 60.52, w, 34.69);
    } else p.box(w / 2, h - 0.71, 0.53, w + 0.36, 0.67, 1.47, slate);
  } else if (w > 9) {
    const x = w / 2;
    windowPair(f, p, x, 3.19);
    if (h > 30) windowArch(f, p, x, 15.13, 4.71, 15.76, false);
    else windowPair(f, p, x, 15.36);
    p.box(x, h - 0.61, 0.34, w + 0.28, 0.67, 1.02, slate);
  }
}
function draw(f, p) {
  const { w, h, base: b, bearing } = f;
  if (b + h > 61.8) tower(f, p);
  else if (!b && w > 47 && w < 48) columbia(f, p);
  else if (w > 19 && w < 20) {
    if (!b) bishop(f, p);
    else {
      // Top portion of the wide Bishop Allen arch, behind the porch.
      windowArch(f, p, 9.84, 0.66, 6.21, 20.17);
      for (const u of [-1, 1]) windowArch(f, p, 9.84 + u * 5.21, 0.66, 2.68, 13.71, false);
      rake(p, -6.51, 14.55, 10.13, 38.67);
      rake(p, 10.13, 38.67, 23.66, 15.15);
    }
  } else if (!b) {
    hall(f, p);
    if (w > 15 && w < 17 && bearing > 280) {
      rake(p, 0, 34.69, 8.2, 42.71);
      rake(p, 8.2, 42.71, w, 34.69);
    }
  }
}
