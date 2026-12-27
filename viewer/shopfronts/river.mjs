// Auburn, Pleasant and River. Let the City's actual runs turn the corners.
// The two sides of the Auburn entrance have different bay widths.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import {
  band,
  light,
  row,
  entrance,
  cornice,
  letters,
  facing,
  balcony,
  white,
  cream,
  bronze,
  brass,
  ink,
  iron,
  slate,
  sand,
} from "./joinery.mjs";
import { oriel } from "./oriels.mjs";

const frames = { minW: 2.2, minH: 5 };
const pearl = 0xf6f1e6,
  charcoal = 0x2b2a2d,
  claret = 0x733833;
const sash = { frame: pearl, sill: pearl, rows: 2, kind: 0 };
export const river = {
  4745: {
    ...frames,
    kind: "wood",
    tone: 0x766e62,
    bearing: 218,
    floors: 3,
    seams: true,
    paint: auburn,
    party: [[308, 41.49, 0, 18.91]],
  },
  16599: { ...frames, kind: "wood", tone: 0xc7ccca, bearing: 155, floors: 4, paint: wash, blind: [222, 43] },
  16598: { ...frames, kind: "brick", tone: 0xb16a4d, bearing: 155, floors: 4, paint: pleasant, blind: [43] },
  16595: {
    ...frames,
    kind: "wood",
    tone: 0xe6e0d5,
    bearing: 335,
    floors: 2,
    paint: deli,
    seams: true,
    blind: [219],
    party: [
      [38, 22.1, 0, 11.8],
      [128, 20.01, 3.5, 20.01, 12.8],
    ],
  },
};

function display(f, p, x, w) {
  const y = 2.96;
  light(f, p, x, y, w, 11.25, { cols: 3, rows: 3, frame: ink, kind: 6, bar: 0.15, z: 0.38, seed: 0.72 });
  p.box(x, 0, 0.142, w + 0.26, y - 0.1, 0.31, claret);
  p.box(x, y - 0.23, 0.39, w + 0.5, 0.25, 0.67, claret);
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 + 0.21);
    p.box(a, 0, 0.266, 0.43, 14.32, 0.61, claret);
    p.box(a, 13.68, 0.346, 0.65, 0.47, 0.76, claret);
    p.box(a, 13.52, 0.431, 0.51, 0.18, 0.66, bronze);
    p.box(a, 0, 0.3, 0.56, 0.79, 0.69, sand);
  }
  for (let i = 0; i < 3; i++) {
    const a = x + (w * (i - 1)) / 3;
    p.box(a, 0.48, 0.299, w / 3 - 0.35, 1.88, 0.064, bronze);
    p.box(a, 0.61, 0.33, w / 3 - 0.54, 1.61, 0.058, 0x533839);
  }
}

function auburn(f, p) {
  const { front, w, h } = f;
  if (f.base || h < 37 || h > 39) return;
  const store = facing(f, 156) && w > 25,
    side = facing(f, 218) && w > 22 && !front;
  const bay =
    (facing(f, 219) && w < 8) ||
    (facing(f, 156) && w < 9) ||
    facing(f, 162, 7) ||
    facing(f, 270) ||
    facing(f, 211);
  const apartments = facing(f, 156) && w > 22 && !store;
  if (!(store || side || front || bay || apartments)) return;
  if (front) auburnRoof(f, p);
  cornice(f, p, pearl, 1.12);
  const xs = front
    ? [6.14, 12.96, 19.62, 26.05]
    : store
      ? [5.14, 12.28, 18.87]
      : side
        ? [2.53, 8.89, 20.96]
        : apartments
          ? [4.18, 11.32, 19.06]
          : [w / 2];
  for (const y of [18.49, 28.77]) for (const x of xs) light(f, p, x, y, Math.min(w - 0.75, 2.83), 5.42, sash);
  for (const a of [0.15, w - 0.15])
    p.box(a, front || store ? 16 : 0, 0.069, 0.3, h - (front || store ? 16 : 0) - 0.41, 0.165, pearl);
  if (!(front || store)) {
    const projecting = bay && facing(f, 156) && w > 6;
    if (projecting) {
      band(f, p, 15.94, 0.27, 0.58, pearl);
      if (f.fine)
        for (const x of [0.73, w - 0.73]) rail(p, x - 0.51, 14.51, x + 0.51, 15.93, 0.28, 0.31, 0.65, white);
    }
    if (w > 4.3) for (const x of xs) light(f, p, x, 5.55, 2.86, 5.17, sash);
    if (!side && w > 5.4) for (const x of xs) light(f, p, x, 1.17, 2.41, 2.43, sash);
    return true;
  }
  const left = front ? 8.43 : 0;
  for (const [y, a, d, c] of [
    [14.2, 1.61, 0.45, claret],
    [14.13, 0.22, 0.76, bronze],
    [15.74, 0.27, 0.83, claret],
    [16, 0.12, 1, 0x924d42],
  ]) {
    p.box((w + left) * 0.5, y, d * 0.47, w - left, a, d, c);
  }
  if (front) {
    light(f, p, 3.38, 5.76, 2.96, 5.29, sash);
    display(f, p, 12.53, 7.01);
    display(f, p, 27.16, 6.62);
    entrance(f, p, 19.54, 5.39, 13.94, 0x373530, 0.23);
  } else {
    display(f, p, 4.33, 7.62);
    display(f, p, 20.72, 7.78);
    entrance(f, p, 12.43, 5.79, 13.92, claret, 0.24, 7);
    // Shallow fascia over the shop door and a perpendicular blade.
    p.box(12.43, 10.81, 0.62, 7.6, 1.22, 0.27, 0xd1a345);
    letters(f, p, 12.43, 11.03, 0.779, 7.24, 0.77, "Great Eastern", claret);
    if (f.fine) {
      p.box(15.87, 11.75, 2.83, 0.22, 1.12, 5.72, claret);
      for (const z of [1.22, 4.91]) p.box(15.87, 12.87, z, 0.089, 0.56, 0.084, ink);
      p.box(15.87, 13.39, 2.79, 0.134, 0.13, 5.77, ink);
      for (const s of [-1, 1])
        p.sign(
          15.87 + s * 0.125,
          11.94,
          2.83,
          5.51,
          0.73,
          "Great Eastern Trading Co.",
          null,
          0xf3cc76,
          (s * Math.PI) / 2,
        );
    }
  }
  return true;
}

function wash(f, p) {
  if (!f.front && !facing(f, 155, 45)) return;
  // At the depth of the sills, the first 0.7 ft of this splay abuts
  // the brick corner at 91. Offset the whole jamb, including the trim.
  if (facing(f, 194, 2)) {
    f = { ...f, w: f.w - 0.72 };
    p = pivot(p, 0.72, 0, 0);
  }
  const { w, front } = f;
  const l = 0xa6b0b6;
  cornice(f, p, pearl, 0.81);
  for (const y of [13.99, 22.47, 30.99]) {
    if (front) {
      light(f, p, 6.47, y, 2.53, 4.49, sash);
      light(f, p, 19.74, y, 2.43, 4.45, sash);
    } else {
      light(f, p, w / 2, y, Math.min(2.46, w - 1.21), 4.41, sash);
      band(f, p, y - 0.82, 0.33, 0.49, pearl);
      band(f, p, y + 4.47, 0.28, 0.45, pearl);
      for (const x of [0.19, w - 0.19]) p.box(x, y - 0.76, 0.089, 0.38, 8.1, 0.211, pearl);
    }
  }
  band(f, p, 7.86, 4.46, 0.25, l);
  for (const y of [7.71, 11.91, 12.36]) band(f, p, y, 0.31, 0.541, pearl);
  const runs = front
    ? [
        [0.41, 5.24],
        [23.52, w - 0.21],
      ]
    : [[0.29, w - 0.29]];
  for (const [a, b] of runs) {
    const x = (a + b) / 2;
    for (const u of [a - 0.14, b + 0.14]) p.box(u, 0, 0.19, 0.32, 12.17, 0.4, pearl);
    p.box(x, 8.53, 0.28, b - a - 0.33, 2.97, 0.114, 0xbac4c8);
    light(f, p, x, 1.33, b - a - 0.29, 6.41, {
      frame: ink,
      kind: 2,
      cols: b - a > 4.8 ? 2 : 1,
      rows: 2,
      split: 0.807,
      z: 0.284,
    });
    p.box(x, 1.19, 0.21, b - a, 0.14, 0.43, pearl);
    p.box(x, 0, 0.077, b - a, 1.21, 0.17, l);
  }
  if (front) {
    entrance(f, p, 7.33, 3.22, 7.65, pearl);
    entrance(f, p, 21.79, 2.83, 7.63, pearl);
    for (const x of [9.34, 19.98]) p.box(x, 0, 0.113, 0.31, 12.19, 0.261, pearl);
    for (const x of [10.92, 18.74]) p.box(x, 9.96, 0.37, 0.36, 0.44, 0.42, iron);
  } else if (facing(f, 155) && w > 6) {
    letters(f, p, w / 2, 9.36, 0.346, w - 0.83, 1.28, "WASH & DRY", ink);
  }
  return true;
}

const patina = 0x609483,
  copper = 0x87ab94,
  verdigris = 0x39645c;
const copperSills = [13.68, 23.21, 32.84];

function fret(f, p) {
  // A single continuous Greek key around the bay between the two high sills.
  const { w } = f;
  band(f, p, 29.32, 2.26, 0.54, patina);
  for (const y of [29.19, 31.43]) band(f, p, y, 0.2, 0.73, copper);
  if (!f.fine) return;
  const n = Math.max(1, Math.round(w / 1.28)),
    step = w / n;
  for (let i = 0; i < n; i++) {
    const x = i * step;
    const path = [
      [0, 0],
      [0.78, 0],
      [0.78, 0.72],
      [0.34, 0.72],
      [0.34, 0.38],
      [0.56, 0.38],
    ];
    for (let j = 1; j < path.length; j++) {
      const [u, v] = path[j - 1],
        [a, b] = path[j];
      rail(p, x + step * u, 29.88 + v, x + step * a, 29.88 + b, 0.52, 0.102, 0.131, verdigris);
    }
  }
}

function ovalDoor(f, p) {
  const x = f.w / 2,
    bottom = ground(f, x, 0.32);
  p.box(x, bottom - 0.62, 0.23, f.w, 0.74, 0.77, sand);
  p.box(x, bottom, 0.156, f.w, 9.92 - bottom, 0.38, ink);
  p.box(x, bottom + 0.08, 0.366, 2.82, 6.76, 0.181, 0x833f34);
  light(f, p, x, 7.64, 2.57, 1.56, { frame: ink, kind: 4, z: 0.51 });
  for (const [r, h, z, c] of [
    [0.85, 1.69, 0.472, brass],
    [0.762, 1.602, 0.486, 0x1d2122],
  ]) {
    p.form(
      Array.from({ length: 24 }, (_, i) => [
        x + Math.sin((Math.PI * i) / 12) * r,
        bottom + 4.32 + h * Math.cos((Math.PI * i) / 12),
      ]),
      z,
      c,
    );
  }
  letters(f, p, x, bottom + 4.36, 0.502, 0.83, 0.54, "91", 0xf2cb86);
  p.box(x, bottom + 0.62, 0.457, 2.17, 1.08, 0.128, claret);
  p.box(x, bottom + 2.02, 0.482, 1.05, 0.18, 0.146, brass);
  p.box(x - 1.19, bottom + 3.1, 0.542, 0.22, 0.46, 0.24, brass);
  for (const a of [0.24, f.w - 0.24]) {
    p.box(a, 0.4, 0.404, 0.34, 9.33, 0.234, sand);
    p.box(a, 0, 0.439, 0.48, 1.07, 0.32, ink);
  }
}

function turret(f, p) {
  const { w } = f,
    mid = w / 2;
  band(f, p, 11.3, 28.9, 0.218, patina);
  if (facing(f, 218)) ovalDoor(f, p);
  else if (facing(f, 170)) {
    light(f, p, mid, 1.71, w - 0.56, 7.54, { cols: 2, rows: 2, split: 0.75, kind: 1, frame: ink, z: 0.264 });
    if (f.fine) for (let y = 2.16; y < 7.2; y += 0.36) p.box(mid, y, 0.308, w - 0.62, 0.078, 0.086, bronze);
  }
  for (const y of copperSills) {
    if (!facing(f, 292)) light(f, p, mid, y, Math.min(w - 0.94, 2.47), 5.05, { ...sash, z: 0.355, sill: copper });
    const start = y > 30 ? 6 : 5;
    if (f.fine)
      for (const x of [0.24, w - 0.24]) {
        p.box(x, y - 0.15, 0.243, 0.36, 5.45, 0.356, copper);
        p.box(x, y + start - 0.36, 0.26, 0.48, 0.37, 0.39, patina);
      }
  }
  for (const [y, h, d, c] of [
    [12.89, 0.51, 0.57, copper],
    [18.81, 0.49, 0.73, copper],
    [19.28, 2.5, 0.5, patina],
    [19.44, 0.74, 0.59, verdigris],
    [20.23, 0.16, 0.71, copper],
    [21.66, 0.17, 0.66, copper],
    [22.07, 0.32, 0.61, verdigris],
    [28.19, 0.49, 0.72, copper],
    [28.71, 0.62, 0.59, verdigris],
    [38.21, 0.16, 0.41, verdigris],
  ])
    band(f, p, y, h, d, c);
  if (f.fine)
    for (let i = 0; i < w / 0.38 - 1; i++) {
      p.box((i + 0.73) * 0.38, 19.38, 0.298, 0.137, 0.86, 0.141, patina);
    }
  fret(f, p);
}

function pleasant(f, p) {
  const { front, w, h } = f;
  if (f.base) {
    f.kind = "wood";
    f.tone = cream;
    cornice(f, p, iron, 0.47);
    return true;
  }
  if (facing(f, 43)) return true;
  const side = facing(f, 311),
    corner = !front && !side && !facing(f, 100);
  if (h < 41) return;
  cornice(f, p, patina, 1.39, true);
  band(f, p, h - 2.43, 0.39, 0.37, verdigris);
  band(f, p, h - 2.59, 0.12, 0.43, copper);
  if (f.fine) {
    const n = Math.ceil(w / 0.63);
    for (let i = 0; i < n; i++) p.box(((i + 0.5) * w) / n, h - 2.43, 0.264, 0.206, 0.37, 0.24, copper);
  }
  band(f, p, 0, 11.64, 0.11, 0xb29a7e);
  band(f, p, 10.24, 1.61, 0.33, patina);
  for (const y of [10.04, 11.18, 11.82]) band(f, p, y, 0.17, y > 11.7 ? 0.84 : 0.53, verdigris);
  if (corner) {
    turret(f, p);
    return true;
  }
  if (side) {
    const panes = [0.09, 0.23, 0.36, 0.51, 0.64, 0.79, 0.916];
    for (const y of copperSills) {
      row(f, p, y, 5.08, panes, 2.86, { sill: sand, rows: 2, kind: 0, frame: bronze });
      balcony(f, p, 59.37, y - 1.45, 12.04, 2.53, ink);
      if (f.fine) {
        for (const x of [54.51, 56.46]) p.box(x, y - 1.51, 2.63, 0.117, 9.66, 0.131, ink);
        for (let j = 0; j < 10; j++) p.box(55.485, y - 1.41 + j * 0.971, 2.64, 1.95, 0.082, 0.127, ink);
      }
    }
    row(f, p, 4.21, 4.97, 6, 3.17, { frame: iron, rows: 2, sill: sand });
    return true;
  }
  if (!front) return true;
  // The source wall turns to brick partway along this run.
  const wrap = 4.2;
  band({ ...f, w: wrap }, p, 11.43, 28.74, 0.212, patina);
  for (const y of copperSills) {
    light(f, p, 1.84, y, 2.56, 5.08, { ...sash, z: 0.388, sill: copper });
    p.box(3.86, y - 0.15, 0.215, 0.38, 5.45, 0.342, copper);
  }
  for (const [y, depth] of [
    [12.9, 0.48],
    [18.8, 0.72],
    [19.4, 0.55],
    [20.23, 0.7],
    [21.72, 0.59],
    [22.07, 0.61],
    [28.27, 0.68],
  ])
    band({ ...f, w: wrap }, p, y, 0.23, depth, copper);
  fret({ ...f, w: wrap }, p);
  // The shallow projecting windows start one storey above the first brick floor.
  for (const x of [28.74, 48.31]) {
    oriel(f, p, x, {
      width: 10.53,
      face: 3.51,
      depth: 1.32,
      bottom: 21.19,
      top: 39.85,
      sills: copperSills.slice(1),
      height: 5.04,
      glazing: 2.74,
      trim: patina,
      frame: white,
      panel: patina,
      accent: verdigris,
    });
  }
  for (const y of copperSills) {
    if (y === 23.21) band(f, p, 26.63, 0.46, 0.176, sand);
    const xs = y < 20 ? [12.64, 20.31, 28.74, 40.16, 48.31, 59.32, 66.72] : [12.64, 20.31, 40.16, 59.32, 66.72];
    for (const x of xs) {
      light(f, p, x, y, 2.76, 5.21, { frame: bronze, rows: 2, kind: 0, sill: sand });
      if (!f.fine) continue;
      const b = y + 5.32;
      if (y === 23.21) p.box(x, b, 0.19, 3.61, 0.78, 0.41, sand);
      else {
        p.form(
          [
            [x - 1.36, b],
            [x + 1.36, b],
            [x + 1.98, b + 1.04],
            [x - 1.98, b + 1.04],
          ],
          0.186,
          sand,
        );
        p.box(x, b, 0.247, 0.51, 1.31, 0.36, cream);
        for (const d of [-1, 1]) rail(p, x + d * 0.66, b, x + d * 0.91, b + 1.01, 0.211, 0.052, 0.109, bronze);
      }
    }
  }
  for (const x of [51.37, 66.62]) light(f, p, x, 4.53, 4.28, 4.33, { frame: ink, sill: sand, cols: 2, kind: 1 });
  entrance(f, p, 34.18, 3.69, 9.23, ink);
  light(f, p, 26.31, 2.26, 10.29, 6.98, { frame: ink, cols: 3, rows: 2, split: 0.72, kind: 2 });
  for (const x of [20.51, 31.98, 36.62]) p.box(x, 0, 0.39, 0.46, 10.21, 0.75, verdigris);
  return true;
}

// The two square-headed dormers meet the slope along its actual crease.
// Use the sloped face as their floor, with inset glass-coloured panels.
function deliDormers(f, p) {
  if (!f.fine || !f.roof) return;
  const shoulder = f.roof
    .flat()
    .find(
      ([X, Y, y]) => Math.abs(y - 30.05) < 0.03 && Math.abs((Y - f.Y) * f.u - (X - f.X) * f.v - 2.855) < 0.025,
    );
  if (!shoulder) return;
  const rise = shoulder[2] - f.h;
  const top = shoulder[2] - 0.69,
    front = -0.39,
    back = (-2.855 * (top - f.h)) / rise,
    y = f.h - (front * rise) / 2.855;
  for (const x of [7.32, 19.62]) {
    const a = x - 1.96,
      b = x + 1.96;
    p.box(x, y, front, 3.91, top - y, 0.136, pearl);
    p.box(x, y + 0.37, front + 0.095, 3.08, top - y - 0.81, 0.084, 0x4b5661);
    p.box(x, y + 0.51, front + 0.143, 2.86, (top - y - 1.25) * 0.48, 0.057, 0x768391);
    p.box(x, (y + top) / 2, front + 0.189, 3.01, 0.148, 0.121, pearl);
    p.box(x, y, front + 0.074, 4.07, 0.204, 0.35, white);
    for (const edge of [a, b])
      p.form(
        [
          [edge, y, front],
          [edge, top, front],
          [edge, top, back],
        ],
        0,
        sand,
        "side",
      );
    p.box(x, top, (back + front) * 0.5, 4.53, 0.28, front - back + 0.51, pearl);
    p.box(x, top + 0.28, (back + front) * 0.5, 4.64, 0.121, front - back + 0.64, slate);
  }
}

function deliHood(f, p) {
  const x = 9.21,
    left = 0.6,
    right = 17.82;
  const outline = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 14;
    return [7.96 + 2.34 * Math.cos(angle), 0.24 + 2.83 * Math.sin(angle)];
  });
  for (const a of [left, right])
    p.form(outline.map(([y, z]) => [a, y, z]).concat([[a, 7.96, 0.24]]), 0, ink, "side");
  for (let i = 1; i < outline.length; i++) {
    const [y, z] = outline[i - 1],
      [b, d] = outline[i];
    p.form(
      [
        [left, y, z],
        [left, b, d],
        [right, b, d],
        [right, y, z],
      ],
      0,
      charcoal,
      "plan",
    );
  }
  p.box(x, 7.66, 3.045, right - left, 0.31, 0.079, ink);
  p.box(x, 10.38, 0.252, 13.22, 3.01, 0.41, brass);
  p.box(x, 10.53, 0.461, 12.92, 2.73, 0.088, 0x302b30);
  if (f.dist < 216) {
    p.sign(x, 11.81, 0.521, 12.42, 1.49, "Cambridge", null, pearl, 0, false, 0);
    p.sign(x, 11.07, 0.521, 10.18, 0.921, "D E L I  &  G R I L L", null, pearl, 0, false, 0);
    p.sign(x, 10.49, 0.521, 6.52, 0.641, "Established 1986", null, pearl);
  }
  if (f.fine)
    for (const dx of [-3.83, 0, 3.83]) {
      p.box(x + dx, 13.54, 0.817, 0.111, 0.139, 1.64, ink);
      p.box(x + dx, 13.17, 1.59, 0.108, 0.46, 0.114, ink);
      p.column(x + dx, 13.08, 1.59, 0.66, 0.27, ink);
      p.column(x + dx, 13.31, 1.59, 0.33, 0.2, iron);
    }
}

function deli(f, p) {
  const side = facing(f, 39) && f.w > 30;
  if (!side && !f.front) return;
  cornice(f, p, pearl, 0.86);
  for (const x of side ? [15.79, 24.86] : [5.38, 12.32, 20.11]) {
    light(f, p, x, 13.91, 2.77, 5.49, { ...sash, frame: bronze, sill: pearl });
    for (const s of [-1, 1]) {
      p.box(x + s * 1.56, 13.86, 0.137, 0.268, 5.87, 0.31, pearl);
      p.box(x + s * 2.37, 13.95, 0.111, 1.12, 5.83, 0.271, charcoal);
      if (f.fine)
        for (let i = 1; i < 17; i++)
          p.box(x + s * 2.37, 13.94 + i * 0.34, 0.252, 0.903, i === 8 ? 0.19 : 0.056, 0.113, 0x414043);
    }
    p.box(x, 19.44, 0.14, 3.52, 0.22, 0.331, pearl);
  }
  if (side) return true;
  deliDormers(f, p);
  p.box(9.19, 0, 0.097, 16.81, 9.67, 0.204, charcoal);
  light(f, p, 5.37, 2.08, 7.84, 6.95, { frame: ink, cols: 3, kind: 6, seed: 0.66, z: 0.395 });
  entrance(f, p, 12.97, 6.65, 8.91, ink, 0.218, 7);
  for (const x of [2.73, 5.37, 8.01, 11.31, 14.66]) {
    const width = x > 9 ? 2.83 : 2.39;
    p.box(x, 3.19, 0.46, width, 0.88, 0.054, 0x85382c);
    if (f.fine) for (const dy of [0.18, 0.45]) p.box(x, 3.2 + dy, 0.507, width * 0.67, 0.093, 0.051, cream);
  }
  p.box(21.81, 0, 0.09, 5.63, 10.69, 0.207, 0x918d84);
  const step = ground(f, 21.81, 0.5);
  p.box(21.81, step - 0.74, 0.67, 5.75, 0.99, 1.41, slate);
  p.box(21.81, step + 0.17, 0.36, 3.54, 7.84, 0.396, white);
  p.box(21.81, step + 0.41, 0.583, 3.11, 7.41, 0.11, ink);
  for (const s of [-1, 1])
    for (const [a, h] of [
      [1.18, 2.18],
      [3.77, 2.48],
      [6.68, 0.79],
    ]) {
      p.box(21.81 + s * 0.764, step + a, 0.658, 0.932, h, 0.089, 0x333031);
    }
  p.box(20.52, step + 3.31, 0.723, 0.18, 0.44, 0.16, brass);
  letters(f, p, 21.81, 9.21, 0.228, 1.31, 0.63, "92", ink);
  letters(f, p, 14.72, 6.21, 0.412, 1.01, 0.62, "90", cream);
  deliHood(f, p);
  return true;
}

// The 2026 overhead view shows two orientations of solar banks on the
// lower roof. Keep clear of penthouses, setbacks and projections. The
// regression test clips the rectangles against the surveyed triangles.
const banks = [
  [9.97, -13.47, 1.07, 6.41, 14.95],
  [18.4, -16.96, 1.07, 6.76, 3.2],
  [23.63, -18.35, 1.07, 13.17, 3.2],
  [27.0, -28.89, 1.07, 6.41, 14.6],
  [38.03, -45.98, 1.07, 33.11, 3.2],
  [43.51, -43.37, 1.07, 20.65, 7.48],
  [38.56, -63.17, 1.07, 12.46, 10.32],
  [27.26, -51.51, 1.07, 17.44, 3.2],
  [21.08, -48.4, 1.07, 5.7, 3.2],
  [30.15, -64.14, 1.07, 5.7, 2.85],
  [-32.4, -10.75, 1.17, 6.05, 10.68],
  [-33.72, -18.64, 1.17, 6.41, 2.85],
  [-35.53, -24.42, 1.17, 12.46, 3.2],
  [-39.81, -28.93, 1.17, 6.05, 6.76],
  [-20.45, -13.44, 1.17, 6.05, 6.76],
  [-15.69, -28.43, 1.17, 6.05, 10.68],
  [-12.73, -34.52, 1.17, 6.05, 3.2],
];
function auburnRoof(f, p) {
  if (f.dist >= 240 || !f.roof?.some((t) => t.every((v) => Math.abs(v[2] - f.h) < 0.02))) return;
  const cells = [0x2c3d51, 0x283747, 0x344558];
  for (const [x, z, turn, w, d] of banks) {
    p.box(x, f.h - 0.02, z, w, 0.19, d, 0x9caaa8, 0, turn);
    const a = Math.cos(turn),
      b = Math.sin(turn);
    const nx = f.fine ? Math.max(1, Math.round(w / 6.29)) : 1;
    const ny = f.fine ? Math.max(1, Math.round(d / 3.51)) : 1;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const u = w * ((i + 0.5) / nx - 0.5),
          v = d * ((j + 0.5) / ny - 0.5);
        p.box(
          x + u * a + v * b,
          f.h + 0.16,
          z - u * b + v * a,
          w / nx - 0.16,
          0.092,
          d / ny - 0.16,
          cells[(i + j) % 3],
          0,
          turn,
        );
      }
  }
}
