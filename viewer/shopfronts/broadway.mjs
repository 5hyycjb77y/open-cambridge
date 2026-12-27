// The small commercial additions on Broadway can be a full storey
// shorter than the dwellings behind them. Select each on its own run.
import { rugs } from "./weaving.mjs";
import { oriel } from "./oriels.mjs";
import { disk, rail, stroke } from "../district-stonework.mjs";
import {
  band,
  light,
  shop,
  cornice,
  entrance,
  letters,
  awning,
  white,
  cream,
  sand,
  ink,
  iron,
  slate,
  bronze,
  brass,
  facing,
} from "./joinery.mjs";

const stone = 0xbab3a4,
  claret = 0x81343a,
  navy = 0x28384e;
const low = { minW: 2.2, minH: 5 };
const sash = { kind: 0, rows: 2, frame: white, sill: white };

export const broadway = {
  14419: {
    ...low,
    bearing: 208,
    kind: "concrete",
    tone: 0xd1c9bd,
    use: "industrial",
    floors: 1,
    paint: tireShop,
    blind: [29, 121],
  },
  14487: { ...low, bearing: 28, kind: "brick", tone: 0xb29478, floors: 1, paint: coffee, blind: [118, 298] },
  14527: { ...low, bearing: 29, kind: "wood", tone: 0xb4b0a5, floors: 3, paint: raked },
  14831: { ...low, bearing: 205, kind: "concrete", tone: 0xe4ded0, floors: 4, paint: terracotta },
  14924: { ...low, bearing: 208, kind: "brick", tone: 0xa96046, floors: 1, paint: rugs, blind: [293, 28] },
  16907: { ...low, bearing: 27, kind: "wood", tone: 0x416580, floors: 3, paint: blueRow, blind: [207] },
  14874: { ...low, bearing: 28, kind: "wood", tone: 0xc3c5bd, floors: 3, paint: cedar, blind: [118, 298] },
  14886: { ...low, bearing: 297, kind: "brick", tone: 0x945345, floors: 3, paint: cornerBlock },
  6934: {
    ...low,
    bearing: 26,
    kind: "wood",
    tone: 0x673346,
    trim: cream,
    floors: 3,
    paint: plumGable,
    blind: [116, 296],
  },
  7097: {
    ...low,
    bearing: 26,
    frontX: 340,
    frontY: -1793,
    kind: "brick",
    tone: 0x7c4438,
    floors: 2,
    paint: pizzeria,
    blind: [296],
  },
  14682: {
    ...low,
    bearing: 29,
    frontX: 3992,
    frontY: -3705,
    minW: 1.21,
    kind: "wood",
    tone: 0xe2ded7,
    floors: 2,
    paint: barber,
  },
};

function rollUp(f, p, x, w, h) {
  p.box(x, -0.24, 0.137, w + 0.43, h + 0.62, 0.31, iron);
  p.box(x, 0.18, 0.307, w - 0.38, h - 0.14, 0.09, 0x424447);
  for (const side of [-1, 1]) p.box(x + side * (w / 2 - 0.054), 0, 0.34, 0.2, h, 0.4, stone);
  if (f.fine) {
    for (let j = 1; j < 8; j++) p.box(x, (h * j) / 8, 0.368, w - 0.42, 0.075, 0.061, 0x242628);
    for (let j = 0; j < 4; j++) {
      const a = x + w * ((j + 0.5) / 4 - 0.5);
      p.box(a, h * 0.09, 0.349, w / 4 - 0.73, h * 0.27, 0.051, 0x373a3e);
      p.box(a, h * 0.42, 0.348, w / 4 - 0.73, h * 0.125, 0.05, 0x383c40);
    }
  }
  light(f, p, x, h * 0.626, w - 1.25, h * 0.178, { frame: iron, cols: 4, kind: 4, z: 0.445, bar: 0.19 });
  p.box(x, h + 0.05, 0.36, w + 0.62, 0.49, 0.77, slate);
}

function tireShop(f, p) {
  const { w, front } = f;
  if (!front && !facing(f, 293)) return;
  cornice(f, p, slate, 0.39);
  band(f, p, 0, 0.63, 0.098, 0x807972);
  if (front) {
    light(f, p, 8.94, 3.98, 13.46, 7.48, { frame: iron, kind: 8, seed: 0.928, cols: 3, sill: stone });
    entrance(f, p, 18.54, 4.08, 10.15, slate);
    rollUp(f, p, 32.44, 17.42, 11.34);
    band(f, p, 12.21, 5, 0.54, white);
    for (const y of [12.16, 17.18]) band(f, p, y, 0.18, 0.64, navy);
    letters(f, p, 22.39, 14.21, 0.587, 29.1, 2.84, "ADVANCE TIRE", navy);
    letters(f, p, 22.39, 12.58, 0.581, 23.42, 1.66, "CAR CARE CENTER", claret);
    if (f.fine)
      for (const x of [3.13, w - 3.13]) {
        disk(p, x, 14.7, 0.574, 1.48, navy, 24);
        disk(p, x, 14.7, 0.603, 0.983, stone, 24);
        disk(p, x, 14.7, 0.628, 0.396, claret, 16);
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5;
          disk(p, x + 0.681 * Math.cos(a), 14.7 + 0.681 * Math.sin(a), 0.639, 0.135, navy, 8);
        }
      }
  } else {
    rollUp(f, p, 13.4, 15.15, 11.9);
    rollUp(f, p, 35.68, 17.18, 11.97);
    entrance(f, p, 47.66, 3.43, 9.11, iron);
    p.box(25.28, 12.61, 0.29, 48.54, 4.66, 0.64, white);
    letters(f, p, 25.28, 13.04, 0.643, 25.47, 3.66, "ADVANCE TIRE", navy);
    for (const [x, t] of [
      [7.93, "TIRES"],
      [43.28, "BRAKES"],
    ])
      letters(f, p, x, 13.63, 0.639, 9.02, 2.15, t, claret);
    if (f.fine) for (let i = 0; i < 10; i++) p.box(54.42 + 6.8 * i, 0.73, 0.041, 0.079, 16.72, 0.094, 0xb9b4ab);
    p.box(w - 4.03, 6.13, 0.17, 7.92, 10.61, 0.41, white);
    for (const [i, t] of ["ALIGNMENT", "SERVICE", "REPAIR"].entries())
      letters(f, p, w - 4.05, 7.02 + 2.87 * i, 0.416, 7.49, 2.24, t, i % 2 ? claret : navy);
  }
  return true;
}

function coffee(f, p) {
  if (!facing(f, 28)) return;
  const { w } = f,
    green = 0x345549;
  band(f, p, 7.91, f.h - 8.04, 0.084, cream);
  if (f.fine) for (let x = 0.31; x < w; x += 0.436) p.box(x, 7.92, 0.104, 0.045, f.h - 8.07, 0.067, 0xcebc9e);
  band(f, p, f.h - 0.21, 0.21, 0.55, stone);
  if (f.front) {
    entrance(f, p, 2.74, 3.68, 7.91, bronze);
    for (const [x, width, count] of [
      [7.39, 4.91, 1],
      [14.73, 9.17, 2],
      [22.87, 6.26, 2],
    ]) {
      light(f, p, x, 1.45, width, 6.22, {
        kind: 6,
        seed: 0.709,
        cols: count,
        rows: 2,
        split: 0.79,
        frame: cream,
        sill: stone,
      });
      p.box(x, 0.13, 0.086, width, 0.92, 0.216, 0x998472);
    }
    // Keep the street glazing from the older image and the sign inside
    // the central frame. The colours and lettering are interpretive.
    p.box(13.61, 9.34, 0.35, 11.16, 5.43, 0.83, green);
    for (const x of [8.31, 18.91]) p.box(x, 9.46, 0.766, 0.109, 5.14, 0.083, brass);
    letters(f, p, 13.61, 11.73, 0.815, 8.7, 2.51, "VIDA", cream);
    letters(f, p, 13.61, 10.28, 0.82, 8.7, 1.51, "COFFEE", cream);
    awning(f, p, 13.61, 11.17, 8.36, green, 1.83, 0xc0ab77);
    for (const x of [3.85, 23.16]) awning(f, p, x, 7.19, 8.36, green, 1.42);
  } else {
    shop(f, p, 0.54, w - 0.59, 7.81, {
      doorAt: 0.39,
      width: 3.01,
      frame: bronze,
      panel: 0x715442,
      sill: 1.36,
      kind: 8,
      seed: 0.845,
    });
    awning(f, p, w / 2, w - 0.6, 8.36, claret, 2.17);
    letters(f, p, w * 0.63, 8.02, 2.566, 5.51, 0.34, "224", white);
  }
  return true;
}

function raked(f, p) {
  if (!facing(f, 29)) return;
  const { w, h, base } = f;
  if (f.front) {
    f.kind = "brick";
    f.tone = 0x734838;
    band(f, p, 8.49, 2.64, 0.37, 0x5d5e5b);
    if (f.fine) for (let j = 0; j < 6; j++) band(f, p, 8.61 + j * 0.428, 0.046, 0.435, slate);
    entrance(f, p, 4.82, 6.12, 7.89, ink);
    light(f, p, 14.74, 1.94, 8.89, 5.77, { frame: iron, cols: 2, sill: stone, kind: 1 });
    letters(f, p, 4.81, 6.09, 0.376, 4.85, 0.81, "234", cream);
    letters(f, p, 4.81, 5.49, 0.381, 4.93, 0.67, "Broadway", cream);
  } else if (base > 14) {
    for (const x of [5.45, 11.47, 17.96]) light(f, p, x, 0.65, 2.12, 5.04, sash);
    light(f, p, 12.08, 12.37, 2.08, 3.52, sash);
    for (const end of [0, w]) {
      rail(p, end, h - 0.27, 12.89, 21.25, 0.284, 0.72, 0.63, navy);
      rail(p, end, h - 0.75, 12.89, 20.77, 0.149, 0.18, 0.41, stone);
    }
  } else return;
  return true;
}

function barber(f, p) {
  const { w, h } = f;
  if (f.base) return;
  if (f.front) {
    light(f, p, w / 2, 3.04, w - 0.42, 3.81, { kind: 2, frame: slate, cols: 4, seed: 0.747 });
    const wine = 0x813239;
    p.box(w / 2, 7.27, 0.31, w + 0.24, 0.89, 0.73, wine);
    p.form(
      [
        [-0.13, 8.09, 0.71],
        [w + 0.13, 8.09, 0.71],
        [w + 0.13, 9.32, 0.06],
        [-0.13, 9.32, 0.06],
      ],
      0,
      0xcba378,
      "plan",
    );
    letters(f, p, w / 2, 7.42, 0.694, w - 0.31, 0.61, "BARBER SHOP", white);
    if (f.fine) {
      const x = 2.58;
      p.box(x, 3.62, 0.273, 0.68, 2.53, 0.139, cream);
      for (let j = 0; j < 6; j++) {
        const y = 3.71 + j * 0.376;
        stroke(p, x - 0.314, y, x + 0.314, y + 0.331, 0.356, 0.172, j % 2 ? claret : navy);
      }
      for (const y of [3.45, 6.17]) p.box(x, y, 0.29, 0.83, 0.16, 0.211, slate);
    }
    return true;
  }
  if (facing(f, 338)) {
    entrance(f, p, 2.28, 3.18, 7.63, white);
    p.box(2.61, 8.04, 0.97, 2.91, 2.25, 2.06, stone);
    p.box(2.61, 8.25, 2.011, 2.49, 1.72, 0.13, slate);
    if (f.fine) for (let j = 0; j < 9; j++) p.box(2.61, 8.35 + j * 0.179, 2.117, 2.38, 0.067, 0.09, iron);
  } else if (facing(f, 292) && w > 50) {
    band(f, p, 0, 0.47, 0.084, stone);
    awning(f, p, 5.81, 10.85, 8.65, 0x58372f, 2.04);
    light(f, p, 5.24, 3.02, 6.63, 4.37, { kind: 4, cols: 3, frame: cream });
  } else if (facing(f, 28) && w > 31) {
    for (const x of [10.38, 21.12, 31.19]) light(f, p, x, 16.68, 2.62, 5.31, sash);
    for (const x of [9.83, 30.95]) light(f, p, x, 7.26, 2.47, 4.79, sash);
    p.box(19.39, 5.28, 0.113, 5.19, 9.48, 0.24, 0xb1a695);
    p.box(19.4, 5.48, 0.239, 4.81, 8.94, 0.24, white);
    light(f, p, 20.48, 9.64, 1.81, 3.13, { kind: 4, cols: 3, rows: 3, frame: white, z: 0.456 });
    p.box(19.39, 14.79, 1.32, 8.65, 0.39, 2.71, cream);
    for (const x of [16.05, 22.73]) {
      p.box(x, 13.36, 0.45, 0.45, 1.54, 0.89, white);
      p.box(x, 14.23, 0.82, 0.59, 0.54, 1.68, cream);
    }
    for (let j = 0; j < 10; j++) p.box(19.39, j * 0.54, 1.95 - 0.168 * j, 6.39, 0.61, 3.93 - 0.336 * j, stone);
    cornice(f, p, white, 0.62);
    return true;
  } else if (h > 14) return;
  f.kind = "concrete";
  f.tone = 0xdad6c9;
  band(f, p, 11.4, 0.46, 0.37, white);
  band(f, p, h - 0.24, 0.24, 0.46, stone);
  return true;
}

// Four high projecting bays shelter the doors to the flats. Their
// centres and depths follow the bands of building returns above the
// shop. A slight dip at the right end follows the eaves in the photo.
function blueRow(f, p) {
  if (!f.front) return;
  const red = 0x792e2d,
    blue = 0x345572,
    pale = 0xeae2ce;
  for (const [i, x] of [9.53, 24.08, 39.09, 56.21].entries()) {
    oriel(f, p, x, {
      width: 9.63,
      face: 5.51,
      depth: [1.95, 2.11, 1.97, 2.13][i],
      bottom: 13.19,
      top: 33.55,
      sills: [15.75, 26.15],
      height: 5.19,
      glazing: 4.57,
      trim: pale,
      frame: red,
      panel: pale,
      accent: blue,
      split: true,
    });
  }
  for (const [y, a] of [
    [12.97, 0.3],
    [22.94, 0.49],
    [33.12, 0.68],
  ]) {
    band(f, p, y - 0.23, 0.19, 0.32, red);
    band(f, p, y, a, 0.59, pale);
  }
  for (const x of [1.27, 17, 32.09, 47.98, 65.79]) {
    p.box(x, 12.92, 0.12, 0.31, 20.65, 0.34, pale);
    if (f.fine)
      for (const y of [22.13, 32.27]) {
        for (const a of [x - 0.49, x + 0.49]) {
          p.box(a, y, 0.27, 0.25, 0.85, 0.56, red);
          p.box(a, y + 0.57, 0.375, 0.36, 0.29, 0.79, red);
        }
      }
  }
  band(f, p, 0, 12.67, 0.104, pale);
  for (const [x, a, seed] of [
    [6.91, 7.73, 0.678],
    [20.47, 6.04, 0.685],
    [43.29, 6.81, 0.733],
    [60.9, 9.15, 0.78],
  ]) {
    light(f, p, x, 3.31, a, 8.53, {
      frame: pale,
      cols: 2,
      kind: 8,
      seed,
      z: 0.314,
      rows: 2,
      split: 0.74,
      sill: white,
    });
    p.box(x, 1.03, 0.163, a + 0.32, 1.84, 0.34, blue);
    p.box(x, 0.77, 0.19, a + 0.51, 0.27, 0.55, red);
  }
  for (const [x, color] of [
    [13.98, blue],
    [26.52, red],
    [29.75, red],
    [33.78, 0x946032],
    [37.19, 0x946032],
    [49.55, bronze],
    [52.84, pale],
  ]) {
    entrance(f, p, x, 2.89, 11.73, color);
    if (f.fine) for (const y of [1.21, 3.57, 5.72]) p.box(x, y, 0.409, 2.46, 0.106, 0.089, color);
  }
  for (const x of [1.11, 16.38, 24.41, 31.86, 39.35, 47.44, 55.13, 66.78]) {
    p.box(x, 0.15, 0.231, 0.46, 12.67, 0.51, white);
    p.box(x, 11.9, 0.334, 0.79, 0.49, 0.74, pale);
  }
  return true;
}

function cedar(f, p) {
  if (!f.front) return;
  const color = 0xab8060,
    ash = 0x484344;
  rail(p, 0, 31.09, 14.78, 40.64, 0.31, 0.52, 0.85, ash);
  rail(p, 14.78, 40.64, f.w, 31.09, 0.31, 0.52, 0.85, ash);
  band(f, p, 10.26, 0.42, 0.63, ash);
  band(f, p, 0, 10.26, 0.097, color);
  if (f.fine) for (let x = 0.19; x < f.w - 0.1; x += 0.341) p.box(x, 0.17, 0.114, 0.04, 10.08, 0.057, 0x78573f);
  for (const [x, d] of [
    [7.11, 1.82],
    [20.86, 1.59],
  ]) {
    oriel(f, p, x, {
      width: 8.26,
      face: 3.85,
      depth: d,
      bottom: 10.76,
      top: 31.04,
      sills: [13.12, 22.47],
      height: 5.59,
      glazing: 3.05,
      trim: 0xc1c2b8,
      frame: ash,
      panel: 0xadafa7,
    });
  }
  p.box(13.62, 0.28, 0.195, 11.12, 8.64, 0.211, 0x846143);
  p.box(13.62, 8.93, 0.285, 11.6, 0.21, 0.44, 0xc9a37e);
  for (const [x, t] of [
    [11.36, "308"],
    [15.66, "310"],
  ]) {
    entrance(f, p, x, 3.05, 7.61, ink, 0.373);
    letters(f, p, x, 7.96, 0.533, 1.87, 0.87, t, ink);
    p.box(x - 1.83, 3.47, 0.36, 0.83, 1.29, 0.38, ink);
  }
  for (const [x, a] of [
    [3.19, 4.01],
    [19.96, 3.06],
    [25.24, 2.87],
  ])
    light(f, p, x, 2.93, a, 4.96, { frame: ash, kind: 4, cols: x < 4 ? 2 : 1, z: 0.316 });
  return true;
}

// A pale base and corner wrap while the upper bays alternate shades of
// brick red, orange and sand. Stagger the joints between panel courses.
function terracotta(f, p) {
  const { w, h } = f;
  if (f.base || (!f.front && !facing(f, 115))) return;
  const left = f.front ? 13.9 : 11.49,
    right = f.front ? 79.74 : w - 0.16;
  const palette = [0xbc6848, 0xb86a48, 0xd59457, 0xad5136, 0xc36c44, 0xb96746, 0xe0a061];
  const bottom = 20.01,
    rise = h - bottom - 0.8;
  if (f.fine || (!f.mobile && f.dist < 248)) {
    const units = Math.round((right - left) / 5.35);
    for (let j = 0; j < 8; j++) {
      const shift = (j % 2) * 0.51;
      for (let i = 0; i < units + shift; i++) {
        const x0 = left + (Math.max(0, i - shift) * (right - left)) / units;
        const x1 = left + Math.min(1, (i + 1 - shift) / units) * (right - left);
        const tone = palette[(i * 4 + j * 3 + Math.floor(i / 3) + (j % 3)) % palette.length];
        p.box((x0 + x1) / 2, bottom + (rise * j) / 8, 0.031, x1 - x0 - 0.024, rise / 8 - 0.022, 0.085, tone);
      }
    }
  } else p.box((left + right) / 2, bottom, 0.032, right - left, rise, 0.085, palette[1]);
  for (const y of [9.94, 19.78, h - 0.64]) band(f, p, y, 0.19, 0.27, white);
  band(f, p, h - 0.56, 0.55, 0.66, cream);
  for (const x of [left, right]) p.box(x, bottom, 0.17, 0.32, rise, 0.36, white);
  const lights = (x, y, n, a = 3.16) => {
    for (let i = 0; i < n; i++) {
      const mid = x + (i - (n - 1) / 2) * a;
      light(f, p, mid, y, a - 0.42, 5.51, { frame: 0x443e37, kind: 0, z: 0.226 });
    }
    p.box(x, y - 0.22, 0.23, n * a + 0.18, 0.22, 0.45, stone);
  };
  if (f.front) {
    for (const y of [32.04, 22.35]) {
      for (const [x, n] of [
        [7.21, 3],
        [20.1, 2],
        [31.19, 2],
        [46.39, 3],
        [61.39, 2],
        [74, 3],
        [85.61, 3],
      ])
        lights(x, y, n);
    }
    for (const y of [2.26, 12.31]) {
      for (const [x, n] of [
        [9.7, 3],
        [23.64, 2],
        [36.81, 3],
        [51.29, 3],
        [69.19, 3],
        [82.64, 3],
      ])
        lights(x, y, n, 3.35);
    }
    for (const x of [5.53, 14.47, 18.48, 30.33, 43.41, 57.78, 64.23, 77.32, 88.79])
      p.box(x, 0, 0.124, 0.25, 19.79, 0.27, white);
  } else {
    for (const y of [2.26, 12.31, 22.35, 32.04]) {
      lights(6.15, y, 3);
      lights(20.72, y, 2);
      lights(34.18, y, 3);
    }
  }
  return true;
}

// The dark display runs around the corner under a limestone course.
// The upstairs triplets have individual frames but share a head and sill.
function cornerBlock(f, p) {
  const { front, w } = f;
  if (!front && !facing(f, 27)) return;
  if (!front && w > 21) return;
  cornice(f, p, stone, 1.09);
  band(f, p, 30.85, 0.69, 0.48, sand);
  const group = (x, y, count) => {
    const width = 3.01 * count;
    for (let i = 0; i < count; i++)
      light(f, p, x + 3.01 * (i - (count - 1) / 2), y, 2.56, 5.28, { frame: bronze, kind: 0, rows: 2 });
    p.box(x, y - 0.32, 0.17, width + 0.19, 0.32, 0.58, stone);
    p.box(x, y + 5.38, 0.154, width + 0.18, 0.63, 0.47, cream);
  };
  for (const y of [14.31, 24.33]) {
    if (front) {
      for (const x of [7.61, 20.49, 61.3, 84.64]) group(x, y, 3);
      for (const x of [30.81, 42.06, 49.18, 72.29]) group(x, y, 1);
    } else for (const x of [5.48, 13.78]) group(x, y, 1);
  }
  if (front) {
    for (const [x, n] of [
      [61.39, 3],
      [84.62, 3],
    ])
      group(x, 3.48, n);
    entrance(f, p, 72.31, 4.04, 9.87, ink);
    p.box(72.31, 9.94, 0.164, 4.63, 0.64, 0.56, sand);
    for (const x of [61.39, 84.62]) light(f, p, x, 0.77, 3.64, 1.34, { frame: slate, kind: 4, cols: 3 });
  }
  const end = front ? 53.61 : w;
  p.box(end / 2, 10.74, 0.16, end, 1.46, 0.44, sand);
  p.box(end / 2, 12.2, 0.281, end, 0.29, 0.69, stone);
  const display = (x, a, n) => {
    light(f, p, x, 1.07, a, 9.29, { kind: 4, cols: n, rows: 2, split: 0.778, bar: 0.19, frame: ink });
    p.box(x, 0, 0.064, a + 0.37, 0.99, 0.19, ink);
    p.box(x, 0.84, 0.144, a + 0.37, 0.19, 0.47, bronze);
  };
  if (front) {
    for (const [x, a, n] of [
      [6.89, 13.17, 3],
      [21.39, 12.29, 3],
      [39.81, 9.4, 2],
    ])
      display(x, a, n);
    entrance(f, p, 31.07, 5.23, 10.42, ink);
    entrance(f, p, 49.17, 5.74, 10.42, ink);
    for (const x of [14.37, 28.05, 34.29, 45.52]) {
      p.box(x, 0.08, 0.141, 0.91, 10.59, 0.39, stone);
      if (f.fine) p.box(x, 9.73, 0.297, 1.14, 0.93, 0.66, sand);
    }
  } else display(w - 8.16, 15.96, 3);
  return true;
}

function plumGable(f, p) {
  if (!f.front) return;
  const { w } = f;
  for (const a of [0, w]) {
    rail(p, a, 31.16, 12.2, 39.02, 0.158, 0.44, 0.47, stone);
    p.box(a ? a - 0.15 : 0.15, 0, 0.072, 0.28, 31.18, 0.24, cream);
  }
  light(f, p, 12.23, 31.97, 2.45, 4.1, { ...sash, head: white });
  for (const y of [14.78, 24.56])
    for (const x of [5.52, 18.41]) light(f, p, x, y, 3.17, 5.46, { ...sash, head: white });
  shop(f, p, 2.37, w - 2.22, 10.61, {
    doorAt: 0.505,
    width: 4.3,
    frame: white,
    panel: cream,
    kind: 8,
    sill: 3.25,
    pitch: 7.8,
  });
  band(f, p, 10.55, 0.74, 0.74, cream);
  band(f, p, 11.29, 0.72, 0.79, 0x58252f);
  letters(f, p, 12.27, 7.98, 0.433, 2.03, 0.74, "428", ink, white);
  return true;
}

// The pizza counter is a separate low projection in front of the
// upper dwelling. Its sign and blade belong to the short wall only.
function pizzeria(f, p) {
  if (!facing(f, 26) || f.w < 4) return;
  const { w, h } = f;
  if (f.front) {
    const green = 0x294b36,
      yellow = 0xe7b959;
    p.box(w / 2, 0, 0.067, w - 0.11, 10.19, 0.171, 0x252921);
    entrance(f, p, 20.74, 3.81, 10.21, bronze, 0.326);
    light(f, p, 10.23, 3.22, 14.31, 6.72, { frame: bronze, cols: 3, kind: 6, seed: 0.393, z: 0.309 });
    p.box(10.23, 2.99, 0.242, 15.21, 0.24, 0.61, stone);
    p.box(w / 2, 10.42, 0.381, w + 0.08, 3.83, 0.81, green);
    for (const y of [10.38, 14.06]) band(f, p, y, 0.19, 0.96, brass);
    letters(f, p, 6.24, 11.32, 0.817, 10.64, 1.95, "ANGELO’S", yellow);
    letters(f, p, 17.32, 10.71, 0.82, 10.79, 3.26, "PIZZA", yellow);
    for (const x of [2.12, 12.65, 21.32]) {
      p.box(x, 15.64, 0.691, 0.21, 0.158, 1.48, bronze);
      p.box(x, 15.31, 1.43, 1.07, 0.49, 0.52, stone);
      p.box(x, 15.37, 1.682, 0.92, 0.34, 0.051, white);
    }
    cornice(f, p, slate, 0.49);
    const x = 14.59;
    p.box(x, 15.69, 2.33, 0.35, 4.75, 4.62, white);
    for (const sign of [-1, 1]) {
      const at = x + sign * 0.194;
      if (f.fine) {
        p.sign(at, 18.39, 2.33, 4.21, 1.69, "PIZZA", null, green, (sign * Math.PI) / 2);
        p.sign(at, 16.56, 2.33, 4.24, 1.23, "ANGELO’S", null, claret, (sign * Math.PI) / 2);
      }
    }
    return true;
  }
  if (f.base > 17) {
    light(f, p, 5.94, 0.52, 2.64, 4.95, sash);
  } else if (w < 7) {
    light(f, p, 1.97, 18.64, 2.71, 5.21, sash);
    p.box(2.81, 4.32, 0.098, 5.09, 8.91, 0.32, white);
    light(f, p, 2.26, 8.1, 2.25, 4.11, { frame: white, cols: 3, rows: 5, kind: 4, z: 0.399, bar: 0.082 });
    for (let j = 0; j < 8; j++) p.box(3.16, j * 0.541, 2.89 - 0.333 * j, 5.46, 0.59, 5.77 - 0.666 * j, 0x736e67);
    p.box(3.05, 12.85, 0.745, 5.78, 0.94, 1.62, white);
    for (const side of [0.49, w - 0.53]) {
      p.box(side, 6.94, 0.462, 0.13, 0.13, 0.889, iron);
      for (let j = 0; j < 8; j++) p.box(side, j * 0.541, 5.46 - j * 0.661, 0.086, 3.18, 0.115, iron);
      p.box(side, 5.023, 3.154, 6.071, 0.129, 0.121, iron, 0.687, Math.PI / 2);
    }
  } else if (w < 19) {
    for (const y of [7.65, 18.42]) {
      light(f, p, 8.08, y, 12.89, 5.55, { ...sash, cols: 4, bar: 0.24, head: white });
      for (const a of [1.23, 14.93]) p.box(a, y - 0.27, 0.162, 0.33, 6.43, 0.36, white);
    }
    for (const a of [0.47, w - 0.47]) p.box(a, 0.39, 0.091, 0.29, h - 0.4, 0.34, white);
  } else {
    for (const y of [8.21, 16.93]) {
      for (const x of [4.64, 13.41]) light(f, p, x, y, 3.09, 5.12, sash);
    }
  }
  cornice(f, p, white, 0.58);
  return true;
}
