// Hampshire Street crosses the survey grid diagonally. The cuts at
// Windsor and Inman are part of the buildings and need their own bays.
import { disk, stroke } from "../district-stonework.mjs";
import {
  band,
  light,
  cornice,
  entrance,
  letters,
  facing,
  awning,
  white,
  iron,
  bronze,
  cream,
  slate,
  sand,
  ink,
  brass,
} from "./joinery.mjs";

const low = { minW: 2.2, minH: 5 };
const terra = 0x9b5c45,
  straw = 0xe6bc75,
  gold = 0xcc995c,
  olive = 0x8b934e;
const sash = { frame: white, kind: 0, rows: 2, sill: cream };

export const hampshire = {
  15137: { ...low, kind: "wood", tone: straw, bearing: 227, floors: 2, seams: true, paint: studio },
  16922: {
    ...low,
    kind: "wood",
    tone: 0xb4ad9a,
    bearing: 200,
    frontX: 4593,
    frontY: -3205,
    floors: 2,
    paint: smallShop,
    blind: [110],
  },
  5615: { minW: 0.85, minH: 5, kind: "wood", tone: 0xdcd7cd, bearing: 227, floors: 3, paint: market },
  5902: { ...low, kind: "shingle", tone: 0x687782, bearing: 47, floors: 3, paint: oleana, blind: [137, 317] },
  6505: { ...low, kind: "wood", tone: 0xe8d8a0, bearing: 228, floors: 3, paint: salon },
  6897: {
    minW: 2.2,
    minH: 2.9,
    frontBase: 16,
    seams: true,
    kind: "metal",
    tone: white,
    use: "industrial",
    bearing: 220,
    floors: 1,
    paint: fillingStation,
  },
};

// The City mesh already includes the flats on this mansard. Use the
// measured roof points as the tops of the two casings. The smaller flats
// turn onto the bevel and the Windsor Street side.
function caps(f, p) {
  if (!f.fine || !f.roof) return;
  const flat = f.roof
    .flat()
    .filter(([, , z]) => Math.abs(z - 32.1) < 0.1)
    .map(([X, Y]) => [(X - f.X) * f.u + (Y - f.Y) * f.v, (X - f.X) * f.v - (Y - f.Y) * f.u]);
  for (const [x, d, a, b] of [
    [2.3, -1, 7.2, -1],
    [15.9, -1, 20.3, -1],
    [23.52, -2.5, 25.7, -6.6],
    [25.2, -10.7, 23.1, -14],
  ]) {
    const near = (s, t) => flat.some(([u, v]) => Math.hypot(u - s, v - t) < 0.17);
    if (!near(x, d) || !near(a, b)) continue;
    const width = Math.hypot(a - x, b - d);
    const angle = -Math.atan2(b - d, a - x),
      u = Math.cos(angle),
      v = -Math.sin(angle);
    const bar = (at, y, out, w, h, z, c) => {
      const shift = at + width / 2;
      p.box(x + u * shift - v * out, y, d + v * shift + u * out, w, h, z, c, 0, angle);
    };
    // Return both cheeks into the slope. A trim rectangle directly
    // beneath the flat would disappear into the mansard at the sill.
    bar(0, 26.43, 0.71, width, 5.71, 0.28, cream);
    bar(0, 26.86, 0.883, width - 1.21, 4.61, 0.118, 0x454a50);
    bar(0, 29.07, 0.969, width - 1.19, 0.154, 0.122, white);
    bar(0, 26.54, 0.924, width + 0.23, 0.28, 0.43, cream);
    bar(0, 31.61, 0.532, width + 0.58, 0.4, 1.46, gold);
    bar(0, 32.02, 0.52, width + 0.94, 0.26, 1.66, white);
    for (const s of [-1, 1]) {
      bar(s * (width / 2 - 0.31), 26.73, 0.936, 0.34, 4.91, 0.32, white);
      bar(s * (width / 2 - 0.08), 26.56, 0.124, 0.173, 5.41, 1.36, cream);
    }
  }
}

function studio(f, p) {
  const { w } = f;
  if (f.front) caps(f, p);
  const cut = facing(f, 166),
    right = facing(f, 105);
  if (!f.front && !cut && !right) return;
  const upper = (x) => {
    light(f, p, x, 15.21, 2.88, 6.04, { frame: bronze, kind: 0, rows: 2, sill: terra });
    for (const [y, width, d, c] of [
      [21.31, 3.56, 0.38, gold],
      [21.75, 4.07, 0.52, terra],
      [22.17, 4.49, 0.78, gold],
    ]) {
      p.box(x, y, d * 0.48, width, 0.41, d, c);
    }
    if (f.fine)
      for (const s of [-1, 1]) {
        p.box(x + s * 1.73, 14.98, 0.17, 0.31, 6.34, 0.44, terra);
        p.box(x + s * 1.84, 20.79, 0.281, 0.42, 0.59, 0.61, gold);
        disk(p, x + s * 1.84, 21.04, 0.605, 0.128, terra);
      }
  };
  cornice(f, p, cream, 0.84);
  band(f, p, 23.97, 0.17, 0.47, terra);
  if (right) {
    upper(2.64);
    for (const x of [20.76, 33]) light(f, p, x, 16.46, 3.24, 4.7, { frame: terra, kind: 0, rows: 2, sill: gold });
    light(f, p, 20.76, 7.18, 3.24, 4.53, { frame: terra, rows: 2, sill: terra, kind: 4 });
    light(f, p, 1.58, 2.87, 2.79, 6.28, { frame: terra, kind: 4 });
    return true;
  }
  for (const x of cut ? [4.29] : [4.74, 18.43]) upper(x);
  for (const [y, h, d, c] of [
    [0.19, 0.46, 0.288, terra],
    [0.67, 0.35, 0.494, gold],
    [11.38, 0.32, 0.53, terra],
    [11.71, 1.53, 0.174, olive],
    [13.24, 0.34, 0.71, gold],
    [13.58, 0.23, 0.93, terra],
  ]) {
    band(f, p, y, h, d, c);
  }
  if (cut) {
    entrance(f, p, 3.94, 3.6, 9.07, olive);
    light(f, p, 7.26, 3.04, 1.92, 5.88, { frame: terra, kind: 4 });
    light(f, p, 4.45, 9.37, 7.84, 1.72, { frame: gold, cols: 6, kind: 4 });
    letters(f, p, w / 2, 11.81, 0.271, 6.03, 1.33, "STUDIO", bronze);
    for (const x of [0.34, 1.76, 5.96, w - 0.3]) p.box(x, 0, 0.162, 0.32, 13.64, 0.46, terra);
  } else {
    entrance(f, p, 4.71, 4.67, 10.83, terra);
    light(f, p, 15.67, 3.21, 13.13, 7.91, {
      frame: gold,
      cols: 4,
      rows: 2,
      split: 0.753,
      kind: 8,
      seed: 0.836,
      bar: 0.181,
    });
    for (let j = 0; j < 5; j++) {
      const x = 10.26 + j * 2.72;
      p.box(x, 1.06, 0.111, 2.56, 1.82, 0.31, terra);
      p.box(x, 1.24, 0.29, 2.15, 1.49, 0.12, 0xd4b895);
      if (f.fine) for (const a of [-0.64, 0, 0.64]) disk(p, x + a, 2, 0.36, 0.257, a ? white : olive, 8);
    }
    for (const x of [0.42, 1.86, 7.61, 8.51, 22.91]) p.box(x, 0.19, 0.213, 0.37, 13.28, 0.521, terra);
    letters(f, p, 15.67, 11.96, 0.27, 2.04, 1.09, "91", bronze);
  }
  return true;
}

function smallShop(f, p) {
  if (!f.front) return;
  const red = 0x7d3432;
  cornice(f, p, sand, 0.5);
  // The shop is the narrow two-storey projection to the left of 95.
  for (const x of [3.05, 10.39]) light(f, p, x, 15.07, 2.21, 4.34, sash);
  band(f, p, 10.33, 1.92, 0.174, red);
  band(f, p, 12.27, 0.29, 0.563, cream);
  band(f, p, 0, 3.91, 0.085, white);
  for (const x of [3.16, 9.72]) light(f, p, x, 4.17, 2.59, 5.51, { frame: white, kind: 8, seed: 0.702 });
  entrance(f, p, 6.49, 2.97, 9.69, red, 0.329);
  for (const x of [1.38, 11.61]) p.box(x, 0, 0.152, 0.54, 10.29, 0.41, cream);
  letters(f, p, 6.59, 10.62, 0.23, 2.31, 1.27, "97", cream);
  return true;
}

const steel = 0x434f55,
  marketGold = 0xe5c66f;
function ribbon(f, p) {
  band(f, p, 0, 10.47, 0.084, white);
  band(f, p, 10.48, 3.12, 0.211, steel);
  for (const [y, c, d] of [
    [0.17, steel, 0.291],
    [10.23, ink, 0.341],
    [13.6, ink, 0.523],
    [13.93, slate, 0.717],
    [14.32, iron, 0.47],
  ])
    band(f, p, y, 0.29, d, c);
}

function market(f, p) {
  const { w, h, base, front } = f;
  const stone = 0xaaa294;
  const upper = (x, y, a = 2.28) => {
    light(f, p, x, y, a, 5.44, { frame: sand, kind: 0, rows: 2, sill: stone, bar: 0.11 });
  };
  if (base > 30) return true;
  if (base) {
    cornice(f, p, slate, 0.57);
    if (!facing(f, 227) || w < 10) return true;
    for (const y of [1.56, 11.44]) for (const x of w > 17 ? [6.92, 15.48] : [9.27]) upper(x, y, 2.33);
    return true;
  }
  if (facing(f, 292) && w > 40) {
    cornice(f, p, slate, 0.61);
    for (const y of [16.36, 26.37]) {
      upper(45.39, y, 2.49);
      light(f, p, 32.81, y + 1.45, 2.61, 3.89, sash);
    }
    p.box(w - 10.34, 0, 0.082, 20.63, 10.74, 0.19, cream);
    p.box(w - 10.34, 10.54, 0.178, 20.63, 3.36, 0.44, steel);
    p.box(w - 10.34, 13.9, 0.271, 20.67, 0.35, 0.629, iron);
    light(f, p, 43.28, 1.16, 8.11, 8.24, {
      frame: ink,
      kind: 6,
      cols: 2,
      rows: 2,
      split: 0.8,
      z: 0.287,
      seed: 0.909,
    });
    entrance(f, p, 36.76, 3.69, 9.68, steel);
    letters(f, p, 40.4, 11.48, 0.43, 13.51, 1.45, "KANTIPUR CAFÉ", marketGold);
    return true;
  }
  if (!facing(f, 227, 37) || h > 40) return;
  ribbon(f, p);
  if (f.fine) {
    for (const x of [0.118, w - 0.118]) p.box(x, 0, 0.13, 0.222, 13.41, 0.32, steel);
    const n = Math.max(1, Math.round(w / 8.12));
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n;
      p.box(x, 13.38, 0.338, 0.144, 0.145, 0.752, ink);
      p.box(x, 13.21, 0.697, 0.57, 0.233, 0.349, ink);
      p.box(x, 13.147, 0.691, 0.457, 0.08, 0.243, cream);
    }
  }
  if (front) {
    entrance(f, p, 5.16, 3.48, 9.79, bronze);
    for (const [x, a] of [
      [1.87, 2.63],
      [11.31, 6.55],
      [21.36, 5.27],
    ])
      light(f, p, x, 1.53, a, 7.91, {
        frame: steel,
        kind: 2,
        seed: 0.331,
        cols: a > 4 ? 2 : 1,
        rows: 2,
        split: 0.84,
      });
    entrance(f, p, 16.91, 3.21, 9.68, steel);
    for (const [x, a] of [
      [1.87, 2.55],
      [11.31, 6.42],
      [21.36, 5.24],
    ])
      p.box(x, 0.41, 0.149, a, 0.96, 0.216, 0x7f3a30);
    letters(f, p, 9.61, 11.35, 0.227, 18.31, 1.71, "THE HAMPSHIRE MARKET", marketGold);
    letters(f, p, 5.04, 9.82, 0.453, 2.21, 0.52, "117", steel, cream);
  } else if (w > 17) {
    light(f, p, 5.14, 1.01, 9.37, 8.34, { frame: steel, kind: 6, rows: 2, cols: 2, split: 0.81, seed: 0.771 });
    entrance(f, p, 15.91, 3.22, 7.83, steel);
    p.box(5.14, 0.33, 0.243, 9.06, 1.17, 0.167, 0x813a35);
    p.box(5.13, 1.389, 0.297, 9.37, 0.13, 0.24, iron);
    letters(f, p, 8.23, 11.25, 0.233, 15.89, 1.85, "KANTIPUR CAFÉ", marketGold);
    letters(f, p, 3.68, 9.55, 0.253, 2.66, 0.79, "119", steel);
  } else {
    // A single sash fits on each of the short facets of the rounded
    // bays. Don't bridge the narrower joints or cross their end piers.
    if (w > 2.35 && w < 4) for (const y of [16.47, 26.37]) upper(w / 2, y, Math.min(2.21, w - 0.49));
    if (w > 1.99 && f.fine && facing(f, 223, 1.6)) {
      p.box(w / 2, 26.22, 0.56, 1.82, 1.38, 1.17, sand);
      p.box(w / 2, 26.37, 1.14, 1.54, 1.04, 0.04, iron);
      for (let j = 0; j < 5; j++) p.box(w / 2, 26.46 + j * 0.18, 1.193, 1.52, 0.047, 0.06, slate);
    }
    if (w > 1.99) {
      if (facing(f, 258) || w > 4.41) entrance(f, p, w / 2, w - 0.1, 9.54, bronze);
      else light(f, p, w / 2, 1.29, w - 0.29, 8.15, { frame: steel, kind: 4, rows: 2, split: 0.828 });
    }
    cornice(f, p, slate, 0.59);
  }
  return true;
}

function oleana(f, p) {
  if (!facing(f, 47) || f.base) return;
  const { w } = f,
    clay = 0xbf7e42;
  if (!f.front) {
    band(f, p, 0, 10.22, 0.12, clay);
    return true;
  }
  cornice(f, p, slate, 1.38, true);
  for (const y of [16.15, 26.01]) {
    for (const x of [5.21, 11.92, 19.1, 26.53, 33.7, 40.92])
      light(f, p, x, y, 2.67, 5.43, { ...sash, head: cream, frame: cream });
  }
  band(f, p, 0, 13.59, 0.098, clay);
  band(f, p, 13.62, 0.247, 0.458, iron);
  for (const y of [4.98, 10.29]) band(f, p, y, 0.061, 0.152, 0x764329);
  for (let j = 0; j < 3; j++) {
    const edges = j % 2 === 0 ? [6, 15, 23.4, 31.3, 40.98] : [3.44, 10.61, 20.47, 27.53, 35.47, 43.97];
    for (const x of edges) p.box(x, j * 5.14, 0.119, 0.042, j === 2 ? 3.29 : 5.12, 0.073, 0x8b5b39);
  }
  light(f, p, 9.85, 1.32, 5.46, 7.49, { frame: bronze, cols: 2, kind: 6, seed: 0.64, z: 0.33 });
  light(f, p, 15.73, 5.4, 2.92, 3.06, { frame: bronze, kind: 4, z: 0.32 });
  entrance(f, p, 22.48, 7.82, 8.64, 0x494446, 0.296);
  for (const x of [20.53, 24.43]) p.box(x, 1, 0.587, 3.21, 1.34, 0.09, slate);
  light(f, p, 35.97, 1.36, 12.84, 7.08, { frame: bronze, cols: 4, kind: 6, seed: 0.61, z: 0.339, bar: 0.22 });
  p.box(w - 1.38, 10.39, 0.17, 9.32, 3.11, 0.44, clay);
  letters(f, p, w - 1.43, 10.88, 0.437, 8.87, 2.26, "Oleana", 0x423739);
  return true;
}

function salon(f, p) {
  const { w, h, front } = f;
  const end = facing(f, 114) && w > 49;
  const clipped = w > 6 && w < 8 && h > 34 && facing(f, 169, 40);
  if (f.base || h > 40) return true;
  if (!front && !end && !clipped) return;
  cornice(f, p, bronze, 0.899);
  const cols = front
    ? [6.59, 16.6, 25.96, 34.09, 41.51, 46.92, 53.79, 60.86]
    : end
      ? [12.51, 22.39, 37.93]
      : [w > 7 ? (facing(f, 208) ? 4.32 : 3.47) : 3.34];
  for (const y of [16.14, 25.21])
    for (const x of cols) light(f, p, x, y, 2.78, 5.28, { kind: 0, frame: bronze, rows: 2, sill: sand });
  if (end) {
    light(f, p, 37.94, 5.12, 2.87, 4.96, sash);
    return true;
  }
  band(f, p, 13.51, 0.39, 0.61, bronze);
  band(f, p, 13.91, 0.17, 0.92, iron);
  band(f, p, 0, 3.49, 0.09, white);
  if (front) {
    for (const x of [5.93, 16.62]) light(f, p, x, 4.13, 2.87, 5.69, sash);
    for (const [x, a, n] of [
      [25.58, 5.56, 1],
      [36.27, 13.76, 2],
      [52.32, 6.82, 1],
      [62.03, 11.27, 2],
    ]) {
      light(f, p, x, 3.54, a, 6.89, { frame: ink, cols: n, kind: 4, bar: 0.24, z: 0.24 });
      p.box(x, 3.16, 0.17, a, 0.31, 0.41, bronze);
    }
    entrance(f, p, 46.19, 4.47, 10.29, bronze);
    awning(f, p, 44.85, 47.26, 10.63, ink, 1.67);
    p.box(44.85, 10.23, 2.056, 47.26, 0.083, 0.062, brass);
    letters(f, p, 46.09, 9.51, 0.46, 2.88, 0.72, "163", cream);
    for (const x of [22, 44.69, 48.68, 56.22]) p.box(x, 0, 0.237, 0.228, 10.71, 0.41, bronze);
    if (f.fine) {
      for (const [x, width] of [
        [25.61, 5.28],
        [36.32, 13.29],
        [52.39, 6.22],
        [61.98, 10.45],
      ]) {
        for (const y of [4.67, 4.82]) p.box(x, y, 0.26, width, 0.045, 0.02, brass);
      }
    }
  } else {
    light(f, p, w / 2, 3.49, w - 0.12, 6.97, { frame: ink, kind: 4, z: 0.24 });
    awning(f, p, w / 2, w + 0.19, 10.63, ink, 1.67);
    p.box(w / 2, 3.26, 0.154, w, 0.21, 0.414, bronze);
    p.box(w / 2, 10.23, 2.056, w + 0.14, 0.083, 0.062, brass);
    if (facing(f, 169)) {
      if (f.fine) {
        p.sign(w / 2, 6.09, 0.295, w - 0.38, 1.73, "Hair Salon", null, cream, 0, false, 0);
        p.sign(w / 2, 10.28, 2.093, 4.08, 0.35, "SALON", null, cream, 0, false, 0);
        for (const s of [-1, 1]) {
          const x = w / 2 + 0.37 * s;
          disk(p, x, 5.33, 0.282, 0.207, brass, 16);
          disk(p, x, 5.33, 0.294, 0.127, ink, 12);
          stroke(p, x, 5.36, w / 2 - 0.46 * s, 4.54, 0.307, 0.071, brass);
        }
      }
    } else {
      letters(f, p, w / 2, 4.18, 0.307, w - 0.49, 0.71, facing(f, 208) ? "CUT   COLOR" : "STYLING", sand);
    }
  }
  return true;
}

// This solid has an open underside already. Fit the fascia, column
// collars and underside lights without adding or removing any walls.
function fillingStation(f, p) {
  const { w, h, base } = f;
  if (base > 15) {
    band(f, p, 0, 0.19, 0.23, sand);
    band(f, p, 1.83, 0.41, 0.124, 0x9e303a);
    band(f, p, h - 0.13, 0.13, 0.21, white);
    if (
      f.front &&
      f.fine &&
      f.roof?.some((triangle) => triangle.every(([, , z]) => Math.abs(z - 19.85) < 0.05))
    ) {
      // The 2026 orthophoto shows a long transverse joint and a low
      // green grid. The 2021 laser has no tall structure there.
      p.box(w / 2, h + 0.021, -17.51, w - 0.24, 0.041, 0.31, 0xaaa9a3);
      for (let i = 0; i < 53; i++) p.box(((i + 0.5) * w) / 53, h + 0.028, -17.92, 0.084, 0.057, 35.6, 0xc1bfb9);
      for (let i = 0; i < 7; i++) p.box(10.15 + i * 2.08, h + 0.116, -26.9, 0.136, 0.159, 6.3, 0x4d6860);
      for (let i = 0; i < 4; i++) p.box(16.39, h + 0.115, -23.8 - i * 2.06, 12.61, 0.157, 0.174, 0x4d6860);
    }
    if (f.fine) {
      const panels = Math.ceil(w / 6.12);
      for (let i = 1; i < panels; i++) p.box((w * i) / panels, 0.14, 0.046, 0.046, h - 0.29, 0.037, 0xbebfba);
      for (let i = 0; i < panels; i += 2) {
        const x = (w * (i + 0.5)) / panels;
        p.box(x, -0.16, -2.56, 2.57, 0.18, 1.24, iron);
        p.box(x, -0.195, -2.56, 2.21, 0.086, 0.91, cream);
      }
    }
  } else if (w < 3) {
    // Only the SW post, once. In this frame the eave corner is 3.3 ft
    // to the left and 2.4 ft forward. Stay within the roof projection.
    if (facing(f, 220) && Math.hypot(f.X - 3465.12, f.Y + 1952.65) < 0.1) {
      p.apron(
        [
          [-3, 2.12],
          [73.89, 2.12],
          [73.89, -33.04],
          [-3, -33.04],
        ],
        0xb4ada2,
      );
    }
    // The short rail beside each outer post stays within the eave.
    if (f.fine && (facing(f, 220) || facing(f, 40))) {
      const y = (f.rise?.(w / 2, 0.86) ?? 0) + 0.52;
      p.box(w / 2, y + 2.18, 0.86, 3.84, 0.144, 0.154, brass);
      for (const x of [w / 2 - 1.85, w / 2 + 1.85]) p.box(x, y - 0.27, 0.86, 0.15, 2.57, 0.15, brass);
    }
    f.tone = 0xafaead;
    band(f, p, h - 0.53, 0.49, 0.36, iron);
    band(f, p, 0, 2.39, 0.196, slate);
    band(f, p, 2.44, 0.19, 0.239, 0x97343a);
    if (f.fine) for (const a of [0.34, w - 0.34]) p.box(a, 2.68, 0.063, 0.08, h - 3.24, 0.14, 0xc8c9c9);
  } else {
    f.tone = 0x646668;
    band(f, p, 9.68, 0.39, 0.47, white);
    band(f, p, 9.34, 0.34, 0.33, 0x91312f);
    if (w < 10) light(f, p, w / 2, 3.54, w - 1.05, 4.91, { frame: slate, kind: 4, cols: 2 });
    if (w > 12 && Math.hypot(f.X - 3514.04, f.Y + 1952.88) < 0.1) {
      // The nearer kiosk face is oriented inward. The shadowed service
      // counter faces the pumps, on the opposite side of this plane.
      band(f, p, 0, 2.27, 0.18, 0x4a4d51);
      p.box(w / 2, 8.59, -0.143, w - 0.3, 1.47, 0.35, white);
      p.box(w / 2, 8.22, -0.183, w - 0.14, 0.36, 0.43, 0x9e303a);
      p.box(w / 2, 3.62, -0.098, w - 1.14, 4.55, 0.24, ink);
      p.box(w / 2, 3.36, -0.42, w - 1.02, 0.27, 0.93, sand);
      for (const x of [1, 4.6, 8.2, 11.8, 15.4]) p.box(x, 3.59, -0.24, 0.18, 4.64, 0.273, slate);
    }
  }
  return true;
}
