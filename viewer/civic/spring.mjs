// 158 Spring St. The existing school in the physical snapshot, before
// the proposed renovation. All four views follow the 2022 CPS assessment.
import { arcade } from "../shopfronts/arcade.mjs";
import { glazing } from "./glazing.mjs";
import { roof } from "./spring-roof.mjs";
import { court, seat } from "./spring-court.mjs";
export const spring = {
  name: "158 Spring Street · former Kennedy-Longfellow School",
  kind: "brick",
  tone: 0x924d41,
  roof: 0xcac9c1,
  use: "academic",
  floors: 3,
  bearing: 9.563,
  frontWidth: 141.12,
  seams: true,
  groundSection: true,
  minW: 3.2,
  minH: 3.5,
  draw,
};
const trim = 0xb6aa93,
  gray = 0x818587,
  dark = 0x433b36,
  bronze = 0x423534,
  block = 0x838383,
  green = 0x749654,
  shade = 0x462d2b,
  slab = 0xc7bdaa;
function parapet({ w, h }, p, ht = 1.24) {
  p.box(w / 2, h - ht, 0.052, w + 0.14, ht, 0.29, trim);
  p.box(w / 2, h - 0.22, 0.061, w + 0.21, 0.31, 0.36, gray);
}
function side(p, x, z1, z2, y1, y2, tint) {
  p.form(
    [
      [x, y1, z1],
      [x, y1, z2],
      [x, y2, z2],
      [x, y2, z1],
    ],
    0,
    tint,
    "side",
  );
}
// Four narrow openings on a 30 ft spacing, not a row of equally sized panes.
// The jamb depths and concrete block courses are estimates.
function classroom(f, p, street, field) {
  const { w, h } = f,
    lintel = 10.47,
    reveal = 2.17;
  const centers = Array.from({ length: 4 }, (_, i) => w / 2 + (i - 1.5) * 30);
  const runs = [];
  let edge = -Infinity;
  for (const x of centers) {
    runs.push([edge, x - 3.15, reveal], [x - 3.15, x + 3.15, reveal, h + 1]);
    edge = x + 3.15;
    for (const dir of [-1, 1]) {
      side(p, x + dir * 3.15, -reveal, 0.012, lintel, h - 2.25, shade);
      p.box(x + dir * 3.9, -1.35, -1.08, 1.24, lintel + 1.34, 1.27, green);
    }
    for (let j = 0; j < 2; j++) {
      const y = lintel + j * 11.87;
      p.box(x, y, -reveal + 0.04, 6.34, 11.87, 0.18, bronze);
      p.box(x, y, -reveal + 0.21, 6.35, 2.45, 0.32, trim);
      glazing(f, p, x, y + 4.42, 5.69, 6.97, { z: -reveal + 0.35, cols: 2, rows: 2, tint: dark, bar: 0.171 });
      p.box(x, y + 3.06, -reveal + 0.24, 0.126, 8.63, 0.3, bronze);
    }
  }
  runs.push([edge, Infinity, reveal]);
  f.recess = arcade(f, lintel, runs);
  for (const x of [0, w]) side(p, x, 0, -reveal, -1.37, lintel, block);
  p.box(w / 2, lintel - 0.21, -reveal / 2, w, 0.22, reveal + 0.07, trim);
  p.box(w / 2, lintel - 0.29, -0.04, w, 0.25, 0.21, dark);
  p.box(w / 2, 34.12, -reveal / 2, w, 2.56, reveal + 0.08, trim);
  parapet(f, p, 2.58);
  const door = street ? 0 : field ? 3 : 1;
  p.box(w / 2, -1.12, -reveal + 0.063, w, 11.44, 0.23, block);
  // The strip lights above the block panels and the door window line up.
  const slots = [0.28, ...centers.flatMap((x) => [x - 3.95, x + 3.95]), w - 0.28];
  for (let j = 0; j < slots.length - 1; j++) {
    const a = slots[j],
      b = slots[j + 1],
      x = (a + b) / 2;
    if (j === door * 2 + 1) {
      const y = (f.rise?.(x) ?? 0) + 0.5;
      glazing(f, p, x, y, 6.88, 9.8 - y, {
        kind: 3,
        tint: bronze,
        z: -reveal + 0.38,
        cols: 2,
        bar: 0.24,
        transom: 1.85,
      });
      p.box(x, y - 0.38, -0.47, 7.31, 0.39, 3.12, trim);
      if (f.fine) for (const dir of [-1, 1]) p.box(x + dir * 0.42, y + 2.8, -reveal + 0.62, 0.12, 1.4, 0.12, gray);
      continue;
    }
    glazing(f, p, x, 8.03, b - a - 1.24, 1.76, {
      z: -reveal + 0.34,
      tint: bronze,
      cols: Math.round((b - a) / 3.58),
    });
    if (j % 2) {
      glazing(f, p, x, 3.41, 5.81, 4.14, { z: -reveal + 0.34, tint: bronze, cols: 2, rows: 2 });
    } else if (f.fine) {
      const n = Math.round((b - a) / 2.21);
      for (let i = 1; i < n; i++) p.box(a + ((b - a) * i) / n, -0.63, -reveal + 0.19, 0.038, 8.57, 0.042, 0x676664);
    }
  }
  if (f.fine) for (let i = 0; i < 7; i++) p.box(w / 2, 0.64 + i * 1.09, -reveal + 0.197, w, 0.046, 0.049, 0x686567);
  if (street) {
    p.apron(
      [
        [0, -2],
        [w, -2],
        [w, 7.38],
        [0, 7.38],
      ],
      0xbfb9ad,
    );
    for (const x of [8.7, 20.2, 31.7, 43.2, 54.7, 66.2, 77.7, 89.2, 100.7, 112.2]) {
      const y = (f.rise?.(x, 4.67) ?? 0) + 0.33;
      p.box(x, y, 4.67, 0.135, 3.12, 0.135, 0x9ea2a0);
      if (x < 111 && x !== 20.2)
        for (const dy of [1.63, 3.05]) p.box(x + 5.75, y + dy, 4.67, 11.57, 0.134, 0.131, 0x9ea2a0);
    }
    seat(f, p, 45.3, 2.02);
  } else if (field) for (const x of [29.6, 53.17, 77.16]) seat(f, p, x, 10.48);
}
function gym(f, p) {
  const { w, h } = f;
  parapet(f, p, 4.02);
  if (w > 80) {
    for (const x of [0.43, 25.7, 46.86, 70.73, w - 0.75]) p.box(x, -1.32, 0.14, 0.86, h - 2.71, 0.37, trim);
    // Both service openings line up with driveway 1469. Only the
    // left one has a visible roll-up door at the face in photo AE-5.
    f.recess = arcade(f, 12.69, [
      [-Infinity, 47.41, 0],
      [47.41, 59.88, 11.71],
      [59.88, Infinity, 0],
    ]);
    for (const x of [47.41, 59.88]) p.box(x, -1.35, -5.76, 0.16, 14.08, 11.79, slab);
    p.box(53.64, 12.42, -5.76, 12.53, 0.28, 11.81, slab);
    p.box(53.64, 0.08, -11.57, 11.78, 12.3, 0.24, dark);
    p.box(53.64, -0.36, -5.78, 12.49, 0.57, 11.97, gray);
    p.box(40.37, 0.08, 0.17, 12.39, 12.61, 0.38, gray);
    p.box(40.37, 0.3, 0.47, 11.91, 12.27, 0.36, slab);
    if (f.dist < 275) for (let j = 0; j < 12; j++) p.box(40.37, j + 0.69, 0.68, 11.78, 0.064, 0.08, trim);
    p.box(81.41, -0.67, 0.16, 6.83, 9.58, 0.46, shade);
    p.box(81.41, 0.53, 0.39, 6.2, 8.03, 0.27, 0x724536);
    p.box(81.41, 8.96, 0.74, 7.84, 0.52, 1.66, bronze);
    p.apron(
      [
        [75.71, 0.08],
        [86.55, 0.08],
        [86.55, 12.22],
        [75.71, 12.22],
      ],
      slab,
    );
    for (const x of [33.18, 47.02, 60.68]) p.column(x, 0, 1.16, 0.36, 3.8, gray);
    if (f.dist < 205)
      for (const [x, wide] of [
        [9.16, true],
        [22.16, false],
        [25.21, false],
        [28.26, false],
        [31.31, false],
      ]) {
        const y = (f.rise?.(x, 7.48) ?? 0) + 0.38;
        const d = wide ? 7.51 : 2.41;
        for (const t of [-1, 1]) p.box(x + t * d * 0.38, y - 0.09, 7.48, 0.34, 0.54, 1.5, dark);
        p.box(x, y + 0.35, 7.48, d, wide ? 3.84 : 3.16, wide ? 4.43 : 2.72, 0x35536a);
        p.box(x, y + (wide ? 4.17 : 3.51), 7.48, d + 0.22, 0.23, wide ? 4.73 : 2.93, 0x293943);
      }
  }
}
function hall(f, p) {
  const { w, h } = f;
  parapet(f, p, 1.72);
  p.box(w / 2, -1.43, 0.063, w, 11.59, 0.3, block);
  if (w < 15) return;
  const n = w > 80 ? 4 : 2;
  for (let i = 0; i <= n; i++) {
    const x = 0.61 + ((w - 1.22) * i) / n;
    p.box(x, -1.46, 0.14, 0.85, h + 0.23, 0.28, trim);
    if (i < n) {
      const m = x + (w - 1.22) / n / 2;
      glazing(f, p, m, h - 6.27, 3.29, 3.43, { tint: bronze, transom: 0.91 });
      if (f.bearing < 20 && i === n - 1) {
        const y = (f.rise?.(m) ?? 0) + 0.38;
        p.apron(
          [
            [m - 5, 0.1],
            [m + 5, 0.1],
            [m + 5, 6.81],
            [m - 5, 6.81],
          ],
          slab,
        );
        glazing(f, p, m, y, 7.2, 9.51 - y, { z: 0.39, kind: 3, cols: 2, tint: bronze, bar: 0.29, transom: 1.73 });
      } else if (w > 85) glazing(f, p, m, 7.07, w / n - 2.3, 2.74, { tint: bronze, z: 0.382, cols: 6 });
    }
  }
}
function cafe(f, p) {
  const { w } = f;
  parapet(f, p, 2.42);
  const n = Math.round(w / 16);
  for (let j = 0; j < n; j++) {
    const x = (w / n) * (j + 0.5);
    glazing(f, p, x, 2.69, w / n - 1.04, 7.25, { cols: 4, rows: 2, tint: bronze });
    glazing(f, p, x, 18.89, w / n - 1.04, 6.81, { cols: 4, tint: bronze, rows: 2 });
    p.box((w / n) * j + 0.41, -0.42, 0.14, 0.85, f.h - 1.8, 0.37, trim);
  }
  p.box(w / 2, 10.1, 0.37, w, 1.49, 1.03, trim);
}
function draw(f, p) {
  const { w, h, base, bearing } = f;
  if (f.front) roof(f, p);
  if (base > 0) {
    f.kind = "concrete";
    f.tone = 0xc1bbac;
    if (w > 11 && base > 34) {
      p.box(w / 2, h - 0.48, 0.13, w + 0.34, 0.5, 0.57, gray);
      p.box(w / 2, h * 0.4, 0.14, w - 1.9, h * 0.43, 0.34, dark);
      if (f.dist < 325)
        for (let y = h * 0.42; y < h * 0.82; y += 0.47) p.box(w / 2, y, 0.31, w - 1.77, 0.112, 0.21, gray);
    }
  } else if (w > 137) classroom(f, p, f.front, bearing > 180);
  else if (w > 115) court(f, p);
  else if (h > 43) gym(f, p);
  else if (h > 30) parapet(f, p, 2.58);
  else if (h > 28 && h < 28.92 && w > 40) cafe(f, p);
  else hall(f, p);
}
