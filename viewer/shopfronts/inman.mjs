// Distinct storefront heights around Inman Square. The chamfers and the
// narrow panes on either side of 695 are real segments of the City wall.
import { mural } from "./mural.mjs";
import { arched, archTrim, roundHead } from "../district-stonework.mjs";
import {
  ink,
  bronze,
  white,
  cream,
  sand,
  iron,
  slate,
  facing,
  band,
  light,
  row,
  cornice,
  shop,
  entrance,
  awning,
  letters,
  balcony,
  sidingAbove,
} from "./joinery.mjs";

const grey = 0x928d87,
  maroon = 0x842e27;
export const inman = {
  6819: { kind: "wood", tone: 0xa49c8d, floors: 3, bearing: 190, minW: 2.35, paint: twins },
  6887: {
    kind: "brick",
    tone: 0xab5343,
    floors: 4,
    bearing: 10,
    use: "office",
    paint: fanlight,
    blind: [100, 280],
  },
  16725: { kind: "brick", tone: 0x915041, floors: 5, bearing: 10, paint: keystones },
  7041: { kind: "wood", tone: 0xe0c581, floors: 4, bearing: 10, paint: yellow },
  7119: { kind: "brick", tone: 0x975745, floors: 3, bearing: 12, paint: mapCorner, blind: [113] },
};

function twins(f, p) {
  const { w, h } = f;
  const clip = f.base && (facing(f, 238) || facing(f, 138) || facing(f, 127));
  if (!facing(f, 190) && !clip) return;
  if (f.base || h > 29) {
    cornice(f, p, white, 0.72);
    if (w >= 2.67) {
      const sash = { rows: 2, frame: white, kind: 0, sill: white, gap: 0.66 };
      for (const y of [2.15, 11.88]) {
        if (w > 16) light(f, p, 8.91, y + 0.22, 6.44, 5.19, { ...sash, cols: 2 });
        else row(f, p, y + (f.base ? 0.18 : 14.01), 4.78, 1, 2.43, sash);
      }
    }
    for (const x of [0.09, w - 0.09])
      p.box(x, f.base ? 0 : 12.92, 0.08, 0.17, h - (f.base ? 0 : 12.92), 0.21, cream);
  }
  if (f.base) return true;
  const red = 0xa82e31,
    green = 0x125234;
  if (h > 29) sidingAbove(f, p, 12.75, 0xa49c8d, 0x76402f, sand);
  else {
    f.kind = "brick";
    f.tone = 0x76402f;
  }
  band(f, p, 9.08, 2.69, 0.69, green);
  band(f, p, 11.77, 0.38, 0.71, red);
  band(f, p, 12.15, 0.47, 0.82, white);
  if (f.front) {
    light(f, p, 2.03, 3.07, 3.68, 5.78, { frame: bronze, sill: sand, kind: 2, seed: 0.64 });
    entrance(f, p, 7.79, 3.25, 8.78, bronze);
    entrance(f, p, 20.83, 3.05, 8.76, iron);
    light(f, p, 14.73, 3.86, 5.44, 4.98, { frame: bronze, sill: sand, kind: 2, seed: 0.58 });
    letters(f, p, w / 2, 9.73, 0.71, 22.65, 1.98, "ALFREDO’S ITALIAN KITCHEN");
    letters(f, p, w / 2, 9.08, 0.71, 20.45, 0.87, "PIZZA    PASTA    CALZONES    SUBS");
  } else {
    light(f, p, w / 2, 3.55, w - 0.69, 4.87, { frame: bronze, sill: sand, kind: 6, seed: 0.58 });
    if (f.fine && w > 4 && h > 29) p.sign(w / 2, 9.52, 0.722, 2.42, 1.81, "•", red, white, 0, true);
  }
  return true;
}

function fanlight(f, p) {
  if (!f.front) return;
  const { w } = f;
  const cap = 0xa0856f,
    steel = 0x534746;
  cornice(f, p, steel, 0.43);
  band(f, p, 11.54, 3.61, 0.51, cap);
  band(f, p, 11.26, 0.28, 0.76, 0x745948);
  // The masonry piers interrupt the rhythm. Only the near end has
  // narrow vertical lights rising above a single large arch.
  for (const [i, x] of [6.61, 18.47, 30.35, 41.22, 57.79, 69.18, 85.09, 96.82, 113.52, 125.48].entries()) {
    const y = [36.56, 36.56, 36.56, 36.56, 37.67, 37.67, 39.74, 39.74, 40.89, 40.89][i];
    light(f, p, x, y, 8.86, 6.45, { frame: steel, cols: 2, rows: 2, sill: steel });
  }
  for (const [i, x] of [4.59, 13.13, 25.31, 37.63, 54.19, 66.81, 83.8, 95.43, 112.35, 124.81].entries()) {
    const y = i < 4 ? 26.6 : 28.41;
    light(f, p, x, y, 6.41, 5.7, { frame: steel, cols: 2, sill: steel });
    light(f, p, x, i < 4 ? 15.44 : 16.52, 6.41, 5.88, { frame: steel, cols: 2, sill: steel });
  }
  for (const x of [138.4, 143.92, 149.21, 154.65])
    for (const y of [29.87, 41.43]) light(f, p, x, y, 2.68, 6.94, { frame: steel, sill: steel });
  {
    const x = 146.63,
      r = 9.94,
      y = 15.21,
      rise = 9.72;
    arched(p, x, y, 0.063, r, rise, y - 0.18, 0x415056);
    archTrim(p, x, y, 0.183, r, rise, 1.17, 0x843525);
    if (f.fine) roundHead(p, x, y, 0.22, r, rise, 1.04, 0x97452e, 0x783827, 41);
    // The window follows the arch. Thin trapezoids carry the reflection
    // up to the springing curve between the seven vertical steel sections.
    for (let j = -3; j <= 3; j++) {
      const width = (r * 2) / 7,
        center = x + j * width;
      const head = (a) => y + rise * Math.sqrt(Math.max(0, 1 - ((a - x) / r) ** 2));
      const a = center - width / 2 + 0.075,
        b = center + width / 2 - 0.075;
      const limit = Math.min(head(a), head(b)) - 0.09;
      p.glass(center, y, 0.193, b - a, limit - y, 1);
      const edge = Array.from({ length: 5 }, (_, k) => b + ((a - b) * k) / 4);
      p.form([[a, limit], [b, limit], ...edge.map((t) => [t, head(t)])], 0.173, j < 0 ? 0x566468 : 0x697b80);
      const cross = j === 0 ? 7.46 : 5.34;
      if (j !== 3) p.box(b + 0.075, y, 0.223, 0.168, head(b + 0.075) - y, 0.24, steel);
      if (Math.abs(j) < 3) p.box(center, y + cross, 0.235, width, 0.154, 0.21, steel);
    }
    shop(f, p, x - 10.76, x + 10.76, 10.55, { seed: 0.85, frame: steel, width: 6.63, sill: 1.01 });
  }
  for (const [x, width] of [
    [13.07, 16.34],
    [33.11, 16.41],
    [57.21, 23.46],
    [89.21, 19.77],
  ])
    light(f, p, x, 3.77, width, 6.53, { cols: 4, frame: steel, sill: steel });
  // Two framed panels to the left of the lobby. Use a small abstract
  // pattern in the poster colours without reproducing any of the copy.
  for (const x of [111.2, 124.73]) {
    p.box(x, 2.32, 0.115, 9.14, 8.21, 0.25, steel);
    p.box(x, 2.56, 0.226, 8.71, 7.73, 0.075, 0x31565b);
    for (const [i, paint] of [0xa84e42, 0xe0be87, 0x77958b].entries())
      p.form(
        [
          [x - 4, 3 + i * 1.78],
          [x + 4, 4.76 + i * 1.78],
          [x + 4, 5.46 + i * 1.78],
          [x - 4, 4.1 + i * 1.78],
        ],
        0.298,
        paint,
      );
  }
  letters(f, p, 146.6, 11.83, 0.596, 12.18, 2.87, "v i n f e n");
  if (f.fine)
    for (const x of [1.59, 46.04, w - 27.04, w - 1.59]) {
      p.box(x, 48, 0.08, 1.21, 1.31, 0.23, cap);
      p.box(x, 10.48, 0.24, 0.29, 1.1, 0.7, bronze);
    }
  return true;
}

function keystones(f, p) {
  const { w } = f;
  if (!f.base && (facing(f, 100) || facing(f, 280)) && f.h > 40) {
    // The street end of the party wall is uninterrupted. On the
    // lower return the windows start just behind that first corner.
    if (w > 30)
      for (const y of [12.82, 23.03, 33.16])
        for (const x of [2.01, 13.32])
          light(f, p, x, y, 2.33, 5.43, { frame: white, rows: 2, kind: 0, sill: sand });
    return true;
  }
  if (f.base || !facing(f, 10) || w < 20) return;
  cornice(f, p, bronze, 0.45);
  band(f, p, 39.57, 3.52, 0.094, 0x87312b);
  for (const [i, z] of [13.12, 23.62, 32.51].entries()) {
    const slots = f.front
      ? i === 0
        ? [6.97, 11.98, 15.41, 18.85]
        : [5.12, 8.23, 13.96, 17.46]
      : [4.23, 8.17, 14.49, 18.18];
    const y = f.front ? z : z + 0.78;
    for (const x of slots) {
      light(f, p, x, y, 2.55, 5.36, { rows: 2, frame: white, sill: stone, head: stone, kind: 0 });
      if (f.fine) p.box(x, y + 5.71, 0.187, 0.59, 0.47, 0.29, cream);
    }
  }
  const jamb = f.front ? w - 0.91 : 0.91;
  p.box(jamb, 0, 0.193, 0.64, 39.68, 0.52, stone);
  if (f.front) {
    light(f, p, 10.04, 42.82, 15.55, 4.17, { cols: 5, rows: 2, frame: white, sill: white, head: white, kind: 0 });
    shop(f, p, 0.59, w - 1.54, 9.11, {
      frame: bronze,
      panel: sand,
      sign: 0x422725,
      seed: 0.586,
      doorAt: 0.544,
      width: 4.42,
    });
    letters(f, p, w * 0.485, 9.41, 0.57, 12.08, 1.61, "1060");
  } else {
    light(f, p, 9.54, 43.04, 2.86, 5.18, { rows: 2, frame: white, kind: 0 });
    for (const x of [10.71, 18.02]) {
      arched(p, x, 7.76, 0.059, 3.34, 2.72, 0.12, 0x57352e);
      archTrim(p, x, 7.76, 0.16, 3.34, 2.72, 0.59, stone);
      entrance(f, p, x, 5.42, 7.8, bronze);
    }
  }
  if (f.fine && !f.front) {
    for (const y of [20, 29.58, 39.12]) balcony(f, p, w - 3.83, y, 6.81, 2.42);
    for (const x of [w - 3.42, w - 2.06]) p.box(x, 20, 2.63, 0.094, 19.35, 0.106, ink);
    for (let i = 1; i < 20; i++) p.box(w - 2.74, 19.83 + i, 2.63, 1.43, 0.085, 0.115, ink);
  }
  return true;
}
const stone = 0xe1d4b9;

// White piers frame the end bay and the two shallow Juliet rails. The
// two bands of clapboard turn the corner while the window rhythm changes.
function yellow(f, p) {
  const side = facing(f, 294) && f.w > 80;
  if (!f.front && !side) return;
  const { w } = f;
  cornice(f, p, white, 0.96);
  band(f, p, 0, 10.38, 0.091, white);
  band(f, p, 10.38, 9.47, 0.087, 0xbec5c9);
  for (const y of [9.94, 19.47, 29.35]) band(f, p, y, 0.71, 0.19, cream);
  if (f.fine) for (let y = 10.35; y < 19.4; y += 0.48) p.box(w / 2, y, 0.102, w - 0.12, 0.041, 0.046, grey);
  const whites = side
    ? [
        [0, 11.5],
        [45.37, 14.15],
      ]
    : [
        [16.54, 15.56],
        [63.18, w - 63.18],
      ];
  for (const [l, width] of whites) {
    p.box(l + width / 2, 10.1, 0.133, width, 29.76, 0.121, white);
    for (const y of [18.94, 28.64, 38.39]) p.box(l + width / 2, y, 0.19, width, 0.31, 0.245, cream);
    for (const d of [l + 0.31, l + width - 0.31]) p.box(d, 0.08, 0.194, 0.51, 39.76, 0.28, white);
  }
  const tiers = [
    [
      [4.36, 2.68],
      [10.62, 2.73],
      [21.22, 5.7],
      [28.69, 5.61],
      [36.06, 5.13],
      [44.52, 2.55],
      [49.17, 2.55],
      [60.71, 2.5],
      [66.79, 5.04],
    ],
    [
      [5.05, 2.86],
      [11.54, 2.98],
      [16.71, 2.63],
      [22.04, 2.59],
      [28.05, 5.16],
      [36.13, 5.18],
      [47.74, 5.11],
      [60.57, 2.52],
      [66.71, 5.02],
    ],
    [
      [3.76, 2.65],
      [10.21, 2.97],
      [20.69, 5.15],
      [28.45, 5.52],
      [35.86, 5.12],
      [44.33, 2.54],
      [48.96, 2.56],
      [60.52, 2.48],
      [66.64, 5.03],
    ],
  ];
  for (const [floor, y] of [12.92, 22.89, 32.66].entries()) {
    const slots = side
      ? [4.94, 14.67, 24.13, 35.37, 47.04, 56.25, 66.67, 75.51, 86.73].map((x, i) => [
          x,
          i % 3 === 1 ? 2.67 : 5.23,
        ])
      : tiers[floor];
    for (const [x, width] of slots) {
      const rail = !side && Math.abs(x - [21.22, 28.05, 28.45][floor]) < 0.02;
      const low = y - (rail ? 1.21 : 0);
      light(f, p, x, low, width, rail ? 5.34 : 4.12, {
        frame: iron,
        cols: width > 4 ? 2 : 1,
        rows: 2,
        kind: 0,
        z: 0.379,
      });
      if (rail) balcony(f, p, x, low - 0.14, width + 0.66, 0.87, iron);
    }
  }
  if (side) {
    for (let i = 0; i < 7; i++) light(f, p, 6.5 + i * 13.05, 2.11, 8.85, 5.87, { frame: iron, cols: 3, kind: 1 });
  } else {
    band(f, p, 0, 2.21, 0.16, 0x874f42);
    for (const [x, width] of [
      [7.62, 9.37],
      [19.37, 8.63],
      [29.86, 4.96],
      [36.29, 4.83],
      [47.09, 11.2],
      [55.51, 2.36],
    ])
      light(f, p, x, 3.13, width, 4.69, {
        frame: iron,
        cols: width > 6 ? 3 : 2,
        rows: 2,
        split: 0.73,
        z: 0.32,
        kind: 1,
      });
    for (const x of [60.83, 67.61]) entrance(f, p, x, 4.1, 8.19, iron, 0.32);
    letters(f, p, w - 6, 8.44, 0.56, 6.05, 1.33, "1066", bronze);
  }
  return true;
}

function mapCorner(f, p) {
  const side = facing(f, 293) && f.w > 40;
  if (!side && !f.front) return;
  const { w } = f;
  cornice(f, p, 0x6c594a, 0.96);
  const xs = side ? [4.14, 15.29, 22.13, 30.01, 36.91] : [4.66, 14.23, 21.31];
  for (const y of side ? [15.2, 25.07] : [15.03, 24.59])
    for (const x of xs)
      light(f, p, x, y, side ? 2.18 : 2.71, side ? 4.97 : y > 20 ? 5.99 : 5.36, {
        frame: bronze,
        sill: sand,
        arch: 0.49,
        head: 0x7e3e31,
        rows: 2,
        kind: 0,
      });
  const fascia = side ? 9.03 : w;
  p.box(fascia / 2, 9.29, 0.237, fascia, 1.96, 0.54, 0x322e30);
  p.box(fascia / 2, 11.28, 0.34, fascia, 0.26, 0.78, bronze);
  if (side) {
    light(f, p, 4.11, 3.24, 4.91, 6.03, { kind: 6, seed: 0.548, frame: bronze, sill: sand });
    mural(f, p);
    letters(f, p, 4.15, 9.57, 0.559, 6.28, 1.53, "1132");
  } else {
    entrance(f, p, 3.48, 3.63, 10.56, maroon);
    shop(f, p, 6.41, w - 0.76, 9.24, {
      doorAt: 0.509,
      width: 4.61,
      frame: bronze,
      panel: null,
      seed: 0.525,
      sill: 3.15,
    });
    awning(f, p, 15.98, 10.04, 8.94, 0x302c2d);
    letters(f, p, 15.98, 8.49, 2.786, 9.11, 0.54, "1132  CAMBRIDGE");
  }
  return true;
}
