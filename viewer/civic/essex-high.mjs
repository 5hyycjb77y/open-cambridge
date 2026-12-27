// Prospect Hill Academy, 54 Essex Street. The long walls have seven
// paired lower bays. Across the two ends a stair takes the middle bay.
import { arched, archTrim, stroke } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { openings } from "./open-arches.mjs";
import { highRoof, roofEquipment } from "./essex-roof.mjs";

const red = 0x9e5244,
  deep = 0x7b3a2d,
  trim = 0xa95742,
  dark = 0x62362f,
  bright = 0xb4654d,
  slate = 0x453a35,
  stone = 0x776256,
  glass = 0x415056,
  iron = 0x332b29;
export const highSchool = {
  name: "Prospect Hill Academy · 54 Essex Street",
  bearing: 24.7943,
  frontWidth: 112.14,
  groundSection: true,
  tone: red,
  roof: 0x4c4a48,
  kind: "brick",
  floors: 4,
  displayShape: highRoof,
  peak: 72.9,
  shapeNote:
    "Illustration separates the roof deck, parapet and raised mechanical room using the 2021 laser survey.",
  draw,
};

function rustication(f, p, x, span, single) {
  const w = single ? 3.11 : 3.84,
    gap = single ? 0 : 3.23;
  if (f.dist < (f.mobile ? 166 : 291)) {
    const ledge = (a, b, y) => {
      if (b - a > 0.15) stroke(p, a, y, b, y, 0.064, 0.082, dark);
    };
    const l = x - gap - w / 2,
      r = x + gap + w / 2;
    for (let j = 0; j < 23; j++) {
      const y = 1.19 + 1.41 * j;
      if ((y > 4.1 && y < 14.2) || (y > 18 && y < 28.9) || y < 2.61) {
        ledge(x - span / 2, l - 0.48, y);
        ledge(r + 0.48, x + span / 2, y);
        if (!single) ledge(l + w + 0.42, r - w - 0.42, y);
      } else ledge(x - span / 2, x + span / 2, y);
    }
  }
  for (const a of single ? [x] : [x - gap, x + gap]) {
    const y = (f.rise?.(a, 0) ?? 0) + 0.72;
    glazing(f, p, a, y, w - 0.38, 2.03, { kind: 4, tint: slate });
    glazing(f, p, a, 5.14, w, 9.06, { cols: 1, rows: 3, bar: 0.205, tint: iron });
    glazing(f, p, a, 19.37, w, 6.28, { rows: 2, bar: 0.186, tint: iron });
    arched(p, a, 25.64, 0.225, w / 2 + 0.18, w / 2 + 0.13, 25.55, iron);
    arched(p, a, 25.64, 0.253, w / 2, w / 2, 25.61, glass);
    archTrim(p, a, 25.64, 0.16, w / 2 + 0.18, w / 2 + 0.19, 0.46, deep);
    for (const t of [4.75, 18.99]) p.box(a, t, 0.18, w + 0.93, 0.37, 0.61, stone);
    if (!f.fine) continue;
    for (const s of [-1, 1]) {
      for (const level of [14.26, 27.66]) {
        const pad = level < 17 ? 0.27 : 0.6;
        stroke(p, a + w * 0.5 * s, level, a + s * (w * 0.5 + pad), level + 1.87, 0.148, 0.079, deep);
        stroke(p, a + 1.05 * s, level + 0.11, a + s * 1.41, level + 1.78, 0.142, 0.08, dark);
      }
      p.box(a + s * (w / 2 + 0.26), 5.15, 0.135, 0.18, 9.43, 0.23, deep);
    }
    p.form(
      [
        [a - 1, 14.25],
        [a + 1, 14.25],
        [a + 1.23, 16.04],
        [a - 1.23, 16.04],
      ],
      0.108,
      trim,
    );
  }
  if (!single && f.fine) {
    for (let k = -2; k <= 2; k++) {
      const a = x + k * 0.52;
      stroke(p, a, 29.64, x + k * 0.79, 31.77, 0.134, 0.15, deep);
    }
  }
}

function arcadeBay(f, p, x) {
  const w = 9.15,
    r = w / 2,
    Y = 53.46;
  // In the photograph the same posts pass from the rectangular sash
  // through the arch. Stop the ironwork just short of the curve.
  glazing(f, p, x, 34.87, w, 8.39, { cols: 3, rows: 2, bar: 0.214, tint: iron });
  p.box(x, 34.46, 0.18, w + 0.71, 0.42, 0.73, stone);
  p.box(x, 43.23, 0.21, w + 0.82, 0.32, 0.48, deep);
  const recessed = f.dist < (f.mobile ? 225 : 383),
    z = recessed ? -0.99 : 0.16;
  arched(p, x, Y, z, r + 0.28, r + 0.14, 47.13, iron);
  arched(p, x, Y, z + 0.071, r, r - 0.16, Y - 0.08, glass);
  glazing(f, p, x, 47.74, w, Y - 47.74, { z: z + 0.19, bar: 0.2, tint: iron });
  p.box(x, 47.19, z * 0.5 + 0.15, w + 1.07, 0.48, recessed ? 1.96 : 0.62, stone);
  for (const s of [-1, 1]) {
    const a = x + (s * w) / 6;
    p.box(a, 47.68, z + 0.314, 0.235, Y - 47.68 + Math.sqrt(r * r - (w * w) / 36) - 0.16, 0.19, iron);
  }
  for (const y of [49.92, 52.79]) p.box(x, y, z + 0.306, w, 0.212, 0.19, iron);
  archTrim(p, x, Y, 0.157, r + 0.37, r + 0.29, 0.84, deep);
  archTrim(p, x, Y, 0.251, r + 1.19, r + 1.12, 0.31, bright);
  if (f.dist < 286) archTrim(p, x, Y, 0.182, r + 1.55, r + 1.47, 0.18, deep);
  if (f.fine) {
    for (let i = 1; i < 16; i++) {
      const a = (i * Math.PI) / 16;
      stroke(
        p,
        x + Math.cos(a) * (r + 0.41),
        Y + Math.sin(a) * (r + 0.37),
        x + Math.cos(a) * (r + 1.11),
        Y + Math.sin(a) * (r + 1.09),
        0.23,
        0.055,
        trim,
      );
    }
  }
}
function landing(f, p, x) {
  const y = (f.rise?.(x, 1) ?? 0) + 0.54;
  // Narrow stair window interrupting the four classroom bays.
  for (const [sill, height, width] of [
    [17.8, 12.5, 3.21],
    [34.91, 4.85, 3.22],
    [43.14, 10.19, 3.27],
  ]) {
    const a = sill + height,
      r = width / 2;
    glazing(f, p, x, sill, width, height, { rows: 3, tint: iron, kind: 4 });
    arched(p, x, a, 0.24, r, r, a - 0.1, glass);
    archTrim(p, x, a, 0.21, r + 0.2, r + 0.18, 0.42, deep);
    p.box(x, sill - 0.26, 0.22, width + 0.77, 0.29, 0.57, stone);
  }
  archTrim(p, x, 11.74, 0.25, 3.67, 3.54, 0.94, deep);
  arched(p, x, 11.74, 0.184, 3.76, 3.7, y, iron);
  glazing(f, p, x, y, 6.42, 8.87, { cols: 2, z: 0.36, tint: slate, kind: 3 });
  p.box(x, y - 0.5, 0.74, 8.02, 0.49, 1.74, stone);
  p.box(x, 9.61, 0.33, 6.48, 1.54, 0.24, iron);
  p.sign(x, 10, 0.53, 3.2, 0.74, "54 ESSEX", null, 0xf0e3cb);
}
function draw(f, p) {
  const { w } = f,
    wide = w > 100;
  roofEquipment(f, p);
  if (f.dist > (f.mobile ? 420 : 605)) return;
  const span = wide ? (w - 4.27) / 7 : 13.15;
  const bays = wide ? [-3, -2, -1, 0, 1, 2, 3].map((j) => w / 2 + span * j) : [8.59, 21.67, w - 21.67, w - 8.59];
  if (f.dist < (f.mobile ? 225 : 383)) openings(f, p, bays, 47.13, 53.46, 4.945, 4.87, 1.08, red, dark);
  for (const x of bays) {
    rustication(f, p, x, span, !wide);
    arcadeBay(f, p, x);
  }
  if (!wide) landing(f, p, w / 2);
  const piers = wide
    ? [1.02, ...bays.slice(1).map((c) => c - span / 2), w - 1.02]
    : [1.13, 15.13, 28.13, 37.4, 50.41, w - 1.13];
  for (const x of piers) {
    const W = x < 2 || x > w - 2 ? 2.39 : 1.84;
    p.box(x, 32.73, 0.294, W, 20.68, 0.735, red);
    p.box(x, 51.91, 0.334, W + 0.23, 1.33, 0.834, stone);
    p.box(x, 53.16, 0.36, W + 0.67, 0.36, 1.09, slate);
    p.box(x, 53.52, 0.284, W + 0.56, 0.18, 0.89, trim);
    p.box(x, 33.11, 0.28, W + 0.11, 1.38, 0.87, dark);
  }
  for (const [y, h, t, d] of [
    [3.11, 0.35, deep, 0.23],
    [17.02, 0.27, deep, 0.23],
    [17.31, 0.39, trim, 0.37],
    [31.41, 0.35, deep, 0.42],
    [32.34, 0.71, stone, 0.88],
    [32.99, 0.27, slate, 1.17],
    [60.26, 0.74, trim, 0.5],
    [63.69, 0.36, deep, 0.48],
  ])
    p.box(w / 2, y, d * 0.35, w + d * 0.73, h, d, t);
  if (f.dist < (f.mobile ? 195 : 335)) {
    const n = Math.floor(w / 2.48);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * w) / n;
      p.box(x, 61.09, 0.13, 0.83, 2.56, 0.44, dark);
      p.box(x, 61.11, 0.33, 0.64, 2.41, 0.37, trim);
    }
  }
}
