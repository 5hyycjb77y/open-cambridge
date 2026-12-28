// The lower parish buildings share the same City shell. The 2020 site
// photographs show the pale service wall. Openings toward the inner
// court and the pitched ends are estimates.
import { glazing } from "./glazing.mjs";
const beige = 0xb1aaa1,
  band = 0x798082,
  ash = 0x8e8c89,
  bronze = 0x40362f,
  ivory = 0xd6d1c5;
export function hall(f, p) {
  const { w, h, bearing: a, left, right } = f;
  const low = Math.min(h, left, right);
  const y = Math.min(low - 2.04, 10.16);
  p.form(
    [
      [0, y],
      [w, y],
      [w, right],
      [0, left],
    ],
    0.24,
    band,
  );
  p.box(w / 2, y - 0.13, 0.13, w + 0.06, 0.28, 0.43, bronze);
  const west = a > 275 && a < 303;
  const n = Math.round(w / 2);
  if (f.dist < 298)
    for (let j = 0; j < n; j++) {
      const x = (w * (j + 0.43)) / n;
      p.box(x, y, 0.29, 0.082, left + ((right - left) * x) / w - y, 0.144, 0x5d6165);
    }
  const strip = (u, v) => {
    const count = Math.max(1, Math.round((v - u) / 11.83));
    const step = (v - u) / count;
    for (let k = 0; k < count; k++) {
      const x = u + step * (k + 0.5);
      glazing(f, p, x, 3.4, step - 1.39, 5.37, { cols: 3, z: 0.28, tint: bronze, transom: 1.46, kind: 4 });
      p.box(x, 3.11, 0.26, step - 0.65, 0.34, 0.91, ash);
    }
  };
  const entrance = (x, d = 6.23) => {
    const y = (f.rise?.(x) ?? 0) + 0.43;
    glazing(f, p, x, y, d, 9.34 - y, { cols: 2, z: 0.34, tint: bronze, transom: 1.75, kind: 3, bar: 0.23 });
    p.box(x, y - 0.58, 0.67, d + 1.44, 0.57, 2.08, beige);
    for (const a of [-0.44, 0.44]) p.box(x + a, y + 3.09, 0.59, 0.14, 1.47, 0.161, ivory);
  };
  if (west && w > 70) {
    strip(0.93, 17.21);
    entrance(24.4, 8.45);
    strip(32.51, w - 10.21);
    entrance(w - 5.43);
    p.apron(
      [
        [0.17, 0.06],
        [w - 0.13, 0.06],
        [w - 0.13, 67.29],
        [24.78, 67.29],
        [24.78, 5.52],
        [0.17, 5.52],
      ],
      0x948f88,
    );
  } else if (a > 190 && a < 191 && w > 42 && w < 43) {
    // The covered side entrance faces into the passage.
    entrance(28.01, 7.4);
    strip(20.71, 24.11);
    strip(31.93, 35.32);
  } else if (west && w > 46) {
    entrance(8.12, 8.06);
    strip(14.09, w - 0.23);
  } else if ((w > 63 && w < 70) || (a > 94 && a < 110 && w > 38 && w < 53)) {
    strip(0.81, w - 1.2);
  } else if (w > 107) {
    const x = w * 0.82;
    p.box(x, 0, 0.14, 5.22, 9.34, 0.33, ash);
    p.box(x, 0.14, 0.39, 4.52, 8.9, 0.29, 0xa89c94);
    p.box(x + 1.64, 3.58, 0.611, 0.19, 0.99, 0.19, bronze);
    p.box(x, 8.83, 0.72, 6, 0.49, 1.72, bronze);
    for (let j = 1; j < 10; j++) {
      p.box((w * j) / 10, -0.44, 0.11, 0.061, y + 0.43, 0.17, ash);
    }
  } else if (w > 20 && w < 35 && a < 180) strip(3.51, w - 3.51);
}

// The striped 2021/2026 aerial patch covers the west end of the court.
// USGS first returns put its top about 10.7 ft above the approach. The
// proportions of individual slats, rafters and posts are estimates.
export function canopy(f, p) {
  const x = 101.24,
    z = -42.18;
  const y = (f.rise?.(100, -23) ?? 0) + 0.36 + 10.72;
  const pale = 0xc9c9c1,
    metal = 0x868984;
  p.apron(
    [
      [90.38, -48.72],
      [114.79, -48.72],
      [114.79, -30.61],
      [107.18, -30.61],
      [106.91, -11.51],
      [90.59, -11.51],
    ],
    0xbab5a9,
  );
  for (const a of [94.91, 107.57]) {
    for (const d of [-52.98, -31.37]) {
      const foot = (f.rise?.(a, d) ?? 0) - 0.15;
      p.box(a, foot, d, 0.48, y - 0.89 - foot, 0.48, metal);
      p.box(a, foot, d, 0.86, 1.13, 0.86, beige);
      p.box(a, y - 1.43, d, 0.68, 0.58, 0.68, pale);
    }
  }
  for (const a of [94.91, 101.24, 107.57]) p.box(a, y - 1.08, z, 0.43, 0.67, 24.28, metal);
  for (const d of [-52.98, -31.37]) p.box(x, y - 1.23, d, 13.25, 0.72, 0.5, pale);
  for (let j = 0; j < 14; j++) p.box(x, y - 0.44, z + (j - 6.5) * 1.78, 15.51, 0.44, 0.61, pale);
}
