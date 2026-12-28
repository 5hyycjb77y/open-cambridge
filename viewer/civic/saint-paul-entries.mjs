// St. Paul AME. Three Columbia doorways share a short raised platform.
// The long garden fence on the corner is already in Walk's City data.
import { arcade } from "../shopfronts/arcade.mjs";
import { disk, rail, stroke } from "../district-stonework.mjs";
import { base, trim, buff, stone, dark, slate, brass, shadow, cedar } from "./saint-paul-stone.mjs";

export function entrances(f, p, centers, w, y, h, depth = 1.26, gold = false) {
  const zones = [],
    r = w / 2;
  let last = 0;
  for (const a of centers) {
    if (a - r > last + 0.16) base(f, p, last, a - r);
    zones.push([last === 0 ? -Infinity : last, a - r, 0], [a - r, a + r, depth]);
    last = a + r;
  }
  zones.push([last, Infinity, 0]);
  if (last < f.w - 0.16) base(f, p, last, f.w);
  f.recess = arcade(f, y + h, zones);
  const d = 0.24 - depth;
  for (const x of centers) {
    p.box(x, y - 0.44, -depth / 2, w + 0.13, 0.45, depth + 0.4, stone);
    p.box(x, y + h - 0.18, -depth / 2, w + 0.13, 0.2, depth + 0.24, shadow);
    p.box(x, y, d - 0.09, w + 0.04, h - 0.13, 0.18, gold ? 0xbb8948 : cedar);
    p.box(x, y, d + 0.042, 0.092, h - 0.12, 0.14, dark);
    p.box(x, y + h - 1.56, d + 0.08, w, 0.23, 0.17, trim);
    p.box(x, y + h - 1.34, d + 0.08, w - 0.37, 1.01, 0.24, dark);
    for (const s of [-1, 1]) {
      const a = x + s * r,
        b = x + s * r * 0.5;
      p.box(a, y, -depth * 0.5, 0.19, h, depth + 0.21, slate);
      p.box(a + s * 0.23, y, 0.37, 0.57, h, 0.49, trim);
      p.box(a + s * 0.23, y + h - 0.44, 0.47, 0.94, 0.53, 0.83, slate);
      p.box(a + s * 0.23, y, 0.42, 0.65, 0.72, 0.74, shadow);
      p.box(b, y + 3.53, d + 0.083, r * 0.68, h - 5.41, 0.18, 0x443b35);
      p.box(x + s * 0.29, y + 2.98, d + 0.29, 0.16, 0.89, 0.19, brass);
      if (f.fine) {
        p.box(b, y + 3.54, d + 0.18, 0.093, h - 5.58, 0.09, buff);
        p.box(b, y + 5.26, d + 0.18, r * 0.66, 0.089, 0.14, buff);
        for (const e of [-1, 1]) {
          stroke(p, b, y + 5.26, b + e * r * 0.31, y + h - 2.05, d + 0.199, 0.1, stone);
          p.box(b + e * r * 0.32, y + 0.49, d + 0.13, 0.12, 2.56, 0.16, shadow);
        }
        for (const a of [y + 0.47, y + 2.96]) p.box(b, a, d + 0.13, r * 0.69, 0.12, 0.16, shadow);
      }
    }
    p.box(x, y + h - 0.02, 0.33, w + 1.21, 0.49, 0.88, trim);
    if (centers.length === 2) {
      // Gated porch below the broad gable. The bars sit just inside
      // the masonry returns, ahead of the recessed wooden doors.
      for (const dir of [-1, 1]) {
        const a = x + dir * r * 0.5;
        for (const b of [-1, 0, 1]) p.box(a + b * r * 0.41, y, -0.37, 0.122, h, 0.17, dark);
      }
      for (const Y of [y + 0.24, y + 2.7, y + h - 0.39]) p.box(x, Y, -0.39, w, 0.141, 0.221, dark);
      continue;
    }
    if (centers.length === 3 && x !== centers[1]) continue;
    p.form(
      [
        [x - r - 0.51, y + h + 0.42],
        [x + r + 0.51, y + h + 0.42],
        [x, y + h + 2.13],
      ],
      0.49,
      trim,
    );
    for (const s of [-1, 1]) rail(p, x, y + h + 2.18, x + s * (r + 0.71), y + h + 0.43, 0.46, 0.36, 0.95, slate);
    disk(p, x, y + h + 0.74, 0.67, 0.33, slate, 12);
  }
}
