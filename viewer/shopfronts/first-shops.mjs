// The shallow stores and taller dwellings behind them are distinct
// surfaces on the mesh. All heights below are relative to their own run.
import { rail, archTrim, arched, disk } from "../district-stonework.mjs";
import {
  bronze,
  cream,
  ink,
  iron,
  sand,
  slate,
  white,
  band,
  cornice,
  entrance,
  facing,
  letters,
  light,
  shop,
  sidingAbove,
  awning,
} from "./joinery.mjs";

const pale = 0xded5bc,
  red = 0x802e32,
  zinc = 0x74726d;
const sash = { rows: 2, frame: white, kind: 0, sill: white };
const raised = { minH: 5, minW: 2.2 };
export const firstShops = {
  6431: { ...raised, kind: "wood", tone: 0xcfcbc4, bearing: 189, floors: 3, paint: marble },
  16944: { kind: "brick", tone: 0x9b4b40, bearing: 190, floors: 2, paint: wineRed, blind: [100, 280] },
  15884: { kind: "brick", tone: 0x904633, bearing: 190, floors: 3, paint: parapet, blind: [100, 280] },
  17499: {
    ...raised,
    kind: "wood",
    tone: 0xded8cb,
    bearing: 189,
    floors: 2,
    paint: setback,
    party: [
      [9, 40.64, 0, 32.37],
      [279, 31.93],
    ],
  },
  6316: {
    ...raised,
    kind: "wood",
    tone: 0xbac4c9,
    bearing: 10,
    floors: 3,
    paint: gableSalon,
    blind: [100],
    party: [[280, 22.51]],
  },
  16664: { kind: "brick", tone: 0x884939, bearing: 9, floors: 3, paint: oxblood, blind: [99, 279] },
  6360: { kind: "wood", tone: 0xbfc9c1, bearing: 9, floors: 3, paint: market, blind: [99, 279] },
  16698: {
    ...raised,
    kind: "wood",
    tone: 0xd8d8d1,
    bearing: 190,
    floors: 3,
    paint: pairedBays,
    blind: [100, 280],
  },
  6620: {
    kind: "wood",
    tone: 0x546372,
    bearing: 189,
    floors: 3,
    paint: blueRow,
    party: [
      [99, 54.01, 0, 5],
      [99, 27.52],
    ],
  },
};

// Low shop projects twelve feet in front of the upper storeys.
function marble(f, p) {
  if (!facing(f, 189)) return;
  if (f.base && f.w > 26 && f.w < 27) {
    cornice(f, p, slate, 0.6);
    for (const x of [5.89, 19]) light(f, p, x, 11.7, 2.22, 4.38, sash);
    for (const x of [4.29, 8.33, 12.6, 16.18, 21.85]) light(f, p, x, 4.97, 2.23, 3.28, { ...sash, kind: 4 });
    return true;
  }
  if (!f.front) return;
  f.kind = "brick";
  f.tone = 0x8d4435;
  cornice(f, p, cream, 0.57);
  shop(f, p, 1.41, 13.77, 10.29, { doorAt: 0.862, width: 2.93, frame: pale, sill: 4.27, seed: 0.08 });
  for (const x of [17, 25.84]) {
    light(f, p, x, 4.84, 3.09, 5.47, { kind: 6, frame: pale, seed: 0.226 });
    p.box(x, 0.04, 0.114, 3.78, 4.61, 0.29, pale);
    p.box(x, 1.14, 0.27, 3.28, 2.18, 0.097, bronze);
    p.box(x, 1.3, 0.317, 2.98, 1.86, 0.12, sand);
  }
  entrance(f, p, 21.96, 3.37, 10.29, pale);
  for (const x of [14.56, 19.39, 23.96, 27.85]) p.box(x, 0, 0.226, 0.51, 12.32, 0.55, pale);
  p.box(21.21, 10.45, 0.27, 13.57, 2.19, 0.51, bronze);
  p.box(21.21, 10.74, 0.53, 12.76, 1.63, 0.094, 0x978664);
  letters(f, p, 21.21, 10.82, 0.597, 6.54, 1.42, "387", ink);
  return true;
}

function wineRed(f, p) {
  if (!f.front) return;
  cornice(f, p, cream, 0.61);
  band(f, p, 23.84, 0.24, 0.49, red);
  for (const x of [4.12, 18.31]) light(f, p, x, 17.41, 2.91, 5.31, { ...sash, sill: cream, rows: 3 });
  // The centre opening reads as infilled brick in both adjacent views.
  for (const x of [9.64, 13.05]) p.box(x, 17.59, 0.04, 0.22, 5.32, 0.14, 0x75372d);
  p.box(11.36, 22.93, 0.087, 3.67, 0.23, 0.22, 0x7e3429);
  band(f, p, 13.16, 3.18, 0.36, 0x813642);
  band(f, p, 13.03, 0.25, 0.61, cream);
  entrance(f, p, 3.29, 3.64, 10.67, bronze);
  light(f, p, 15.68, 5.18, 9.33, 5.57, { frame: white, kind: 6, seed: 0.733, cols: 2, sill: sand });
  awning(f, p, 5.14, 9.74, 10.97, 0x423e43, 2.68);
  awning(f, p, 15.98, 11.79, 11.14, 0x79303e, 2.04);
  letters(f, p, 11.5, 13.72, 0.372, 6.36, 1.86, "397");
  if (f.fine) {
    p.box(8.12, 11.52, 0.56, 1.88, 1.27, 1.21, zinc);
    for (let j = 0; j < 5; j++) p.box(8.12, 11.67 + j * 0.205, 1.19, 1.54, 0.113, 0.082, iron);
  }
  return true;
}

function parapet(f, p) {
  if (!f.front) return;
  cornice(f, p, 0x6b3327, 1.07, true);
  for (const x of [1.22, f.w - 1.22]) {
    p.box(x, 36.55, 0.12, 1.25, 4.98, 0.45, 0x793e31);
    p.box(x, 40.85, 0.28, 1.68, 0.64, 0.82, stone);
    p.form(
      [
        [x - 0.72, 41.46],
        [x + 0.72, 41.46],
        [x, 42.43],
      ],
      0.41,
      0x703a2c,
    );
  }
  band(f, p, 37.93, 0.27, 0.41, 0x7e3e31);
  for (const x of [4.34, 11.95, 19.27])
    light(f, p, x, 30.04, 2.52, 4.95, { ...sash, arch: 0.59, head: 0x77372d });
  light(f, p, 19.16, 19.51, 2.59, 5.58, { ...sash, arch: 0.77, head: 0x72352d });
  // The little projecting oriel sits above the whole left display.
  const x = 7.52;
  p.box(x, 18.07, 0.688, 9.21, 8.83, 1.58, 0x5b5041);
  for (const a of [4.31, 7.52, 10.73])
    light(f, p, a, 19.96, 2.59, 5.66, { rows: 2, frame: pale, z: 1.64, kind: 0 });
  for (const y of [18.24, 25.81, 26.77]) p.box(x, y, 0.89, 9.78, 0.37, 1.93, pale);
  for (const a of [4.31, 7.52, 10.73]) p.box(a, 18.9, 1.51, 2.78, 0.84, 0.167, stone);
  band(f, p, 16.77, 0.51, 0.84, 0x4c4841);
  band(f, p, 11.78, 4.26, 0.182, 0x554b41);
  for (const [x, width] of [
    [3.34, 5.71],
    [8.68, 3.92],
    [15.8, 5.55],
    [20.98, 3.15],
  ])
    p.box(x, 12.63, 0.26, width, 2.51, 0.22, pale);
  shop(f, p, 0.6, 18.67, 11.34, {
    doorAt: 0.451,
    width: 3.03,
    frame: 0x73634d,
    panel: pale,
    sill: 3.18,
    seed: 0.45,
  });
  entrance(f, p, 20.85, 3.28, 11.34, red);
  letters(f, p, 20.84, 13.04, 0.39, 2.72, 1.72, "403", bronze);
  return true;
}
const stone = 0xcbb690;

function setback(f, p) {
  if (!facing(f, 189)) return;
  const { w } = f;
  if (f.base) {
    if (f.base < 15 || w < 14) return;
    cornice(f, p, white, 0.54);
    for (const x of w > 14.9 ? [4.6, 10.16] : [3.07, 9.35])
      light(f, p, x, 3.91, 2.19, 2.48, { ...sash, kind: 4 });
    return true;
  }
  if (!f.front) return;
  f.kind = "brick";
  f.tone = 0x955643;
  band(f, p, 12.41, 2.67, 0.56, 0xeadac0);
  band(f, p, 12.1, 0.34, 0.7, bronze);
  cornice(f, p, slate, 0.52);
  // Retain the split signboard. An older view shows a pharmacy here.
  for (const x of [1, 21.36, w - 1]) p.box(x, 0.01, 0.39, 0.85, 15.12, 0.92, 0x894236);
  for (const [a, b, doorAt] of [
    [1.86, 19.99, 0.84],
    [23.13, 44.48, 0.89],
  ]) {
    shop(f, p, a, b, 10.83, {
      doorAt,
      width: 4.27,
      panel: null,
      frame: bronze,
      sill: 3.02,
      seed: a < 2 ? 0.713 : 0.074,
    });
    p.box((a + b) / 2, 11.29, 0.36, b - a, 0.63, 0.92, zinc);
    if (f.fine)
      for (let j = 0; j < 3; j++) p.box((a + b) / 2, 11.4 + j * 0.161, 0.856, b - a - 0.6, 0.058, 0.08, iron);
  }
  for (const [x, label] of [
    [10.77, "429"],
    [34.48, "425"],
  ])
    letters(f, p, x, 12.88, 0.62, 8.33, 1.84, label, red);
  return true;
}

function rake(f, p, apex, peak, color) {
  for (const x of [0.07, f.w - 0.07]) {
    rail(p, apex, peak - 0.46, x, f.h - 0.42, 0.23, 0.67, 0.76, color);
    if (f.fine) rail(p, apex, peak - 0.84, x, f.h - 0.8, 0.13, 0.14, 0.46, zinc);
  }
}

function gableSalon(f, p, s) {
  // Two superimposed mesh walls meet here at the lower rear connector.
  // Keep the shared face solid instead of implying a view through it.
  if (facing(f, 279) && f.w < 12 && f.h < 13) return true;
  const side = facing(f, 280) && f.w > 32 && f.w < 34;
  if (!f.front && !side) return;
  const trim = 0xe2dccd;
  sidingAbove(f, p, 13.79, s.tone, 0x91785d, trim);
  if (side) {
    cornice(f, p, trim, 0.57);
    light(f, p, 25.03, 15.22, 3.61, 4.76, sash);
    light(f, p, 24.28, 6.76, 4.57, 4.91, { frame: zinc, sill: sand, kind: 4 });
    if (f.fine)
      for (const x of [4.02, 22.15]) {
        p.box(x, 7.66, 0.76, 2.37, 1.81, 1.62, zinc);
        for (let j = 0; j < 6; j++) p.box(x, 7.89 + j * 0.22, 1.59, 1.92, 0.11, 0.13, iron);
      }
    return true;
  }
  rake(f, p, 12.825, s.sourcePeak, trim);
  // Continue the siding onto the existing triangular face.
  p.form(
    [
      [0, f.h, 0.064],
      [f.w, f.h, 0.064],
      [12.825, s.sourcePeak, 0.064],
    ],
    0,
    s.tone,
  );
  for (const x of [11.93, 16.18]) light(f, p, x, 25.96, 2.13, 3.71, sash);
  for (const x of [7.05, 14.13, 20.82]) light(f, p, x, 16.32, 2.48, 5.17, sash);
  band(f, p, 11.92, 1.76, 0.36, bronze);
  arched(p, 6.11, 7.41, 0.092, 3.06, 2.69, 0, 0x312821);
  archTrim(p, 6.11, 7.41, 0.17, 3.06, 2.69, 0.43, 0x725039);
  entrance(f, p, 6.12, 4.08, 7.75, bronze);
  shop(f, p, 10.92, 24.19, 10.74, { frame: bronze, doorAt: 0.19, sill: 4.32, kind: 6, seed: 0.33 });
  letters(f, p, 17.17, 12.2, 0.413, 5.68, 1.16, "448");
  return true;
}

function oxblood(f, p) {
  if (!f.front) return;
  cornice(f, p, 0x432d27, 1.13, true);
  for (const [y, h, xs] of [
    [15.97, 6.13, [4.04, 10.6, 17.02]],
    [27.47, 5.54, [3.74, 10.38, 16.92]],
  ])
    for (const x of xs) light(f, p, x, y, 2.67, h, { ...sash, head: stone, sill: pale });
  shop(f, p, 1.34, 14.6, 9.04, { frame: bronze, doorAt: 0.79, panel: null, seed: 0.086, sill: 3.36 });
  entrance(f, p, 17.01, 3.03, 9.16, white);
  awning(f, p, f.w / 2, f.w - 0.52, 10.25, 0x5e2227, 2.75);
  band(f, p, 11.83, 1.16, 0.32, 0x5e2227);
  letters(f, p, 10.47, 9.84, 3.167, 4.04, 0.477, "478");
  return true;
}

// A small painted silhouette, drawn here for this illustration.
function mushroom(p, x, y, scale) {
  const z = 0.448;
  const cap = Array.from({ length: 13 }, (_, i) => {
    const a = (Math.PI * i) / 12;
    return [x + Math.cos(a) * scale, y + Math.sin(a) * 0.74 * scale];
  });
  p.form(
    [
      [x - 0.27 * scale, y - 0.69 * scale],
      [x + 0.27 * scale, y - 0.69 * scale],
      [x + 0.18 * scale, y + 0.11 * scale],
      [x - 0.17 * scale, y + 0.11 * scale],
    ],
    z,
    cream,
  );
  p.form(cap, z + 0.012, 0xc55536);
  for (const side of [-1, 1])
    disk(p, x + side * 0.46 * scale, y + 0.34 * scale, z + 0.026, 0.093 * scale, cream, 8);
  disk(p, x, y + 0.52 * scale, z + 0.026, 0.125 * scale, cream, 8);
}

function market(f, p, s) {
  if (!f.front) return;
  rake(f, p, 11.3, s.sourcePeak, white);
  for (const x of [8.97, 13.88]) light(f, p, x, 23.84, 2.39, 3.74, sash);
  for (const x of [4.09, 11.07, 17.1]) light(f, p, x, 14.71, 2.56, 4.56, sash);
  band(f, p, 0, 10.39, 0.137, 0x643f34);
  shop(f, p, 1.02, 20.21, 9.47, {
    frame: cream,
    doorAt: 0.497,
    width: 4.83,
    panel: 0x564235,
    sill: 2.04,
    seed: 0.644,
  });
  p.box(10.78, 10.55, 0.246, 17.74, 1.69, 0.57, 0x72412c);
  letters(f, p, 10.78, 10.74, 0.554, 16.98, 1.31, "THE MUSHROOM SHOP", cream);
  if (f.fine) {
    for (const x of [4.32, 10.81, 17.57]) {
      p.box(x, 12.44, 0.63, 0.126, 0.13, 1.28, iron);
      p.box(x, 12.28, 1.21, 0.63, 0.27, 0.53, iron);
      p.box(x, 12.21, 1.22, 0.56, 0.11, 0.46, cream);
    }
    mushroom(p, 3.29, 3.51, 0.61);
    mushroom(p, 4.69, 3.91, 0.99);
    mushroom(p, 17.71, 3.65, 0.82);
  }
  return true;
}

function pairedBays(f, p) {
  const { w, h } = f;
  if (f.base || h < 32 || Math.abs(f.bearing - 190) > 59) return;
  // Seven planes already exist across the two projecting bays.
  // Keep one shallow reveal on each of the oblique panels.
  const front = facing(f, 190);
  const single = !f.front && front;
  const x = f.front ? 3.72 : single ? w * 0.505 : w / 2;
  sidingAbove(f, p, 11.03, 0xd2d5d2, 0xb19a83, cream);
  cornice(f, p, white, 0.91);
  for (const y of [14.92, 24.43]) light(f, p, x, y, front ? 2.61 : 1.69, 4.64, sash);
  for (const end of [0.11, w - 0.11]) p.box(end, 11.07, 0.089, 0.211, h - 11.08, 0.26, white);
  if (f.front) {
    light(f, p, 4.6, 3.47, 5.62, 5.31, { frame: bronze, kind: 4, sill: stone });
  } else if (single) {
    // The door sits in the west bay, just west of Walk east 7286.
    if (f.X < 7286) {
      entrance(f, p, w / 2, 3.75, 8.71, bronze);
      letters(f, p, w / 2, 9.03, 0.29, 3.1, 0.99, "527", bronze);
    } else light(f, p, w / 2, 3.52, 4.18, 5.18, { frame: bronze, kind: 4, sill: stone });
  }
  return true;
}

function blueRow(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, cream, 0.86, true);
  const panes = [
    [5.48, 4.86],
    [13.33, 5.17],
    [22.54, 5.31],
    [31.11, 5.04],
    [40.52, 5.26],
    [47.09, 2.83],
    [53.29, 3.13],
    [63.77, 6.32],
    [75.97, 3.14],
    [82.96, 6.82],
    [90.51, 2.43],
  ];
  // At the near end of this oblique view two doubles alternate with
  // singles. Towards the far intersection the alignment is estimated.
  for (const [x, width] of panes) {
    for (const y of [13.62, 22.82])
      light(f, p, x, y, width, 5.32, { ...sash, cols: width > 4 ? 2 : 1, head: pale });
  }
  band(f, p, 10.21, 1.57, 0.37, pale);
  band(f, p, 11.78, 0.24, 0.67, white);
  for (const [a, b, doorAt, frame, seed] of [
    [1.02, 19.19, 0.15, slate, 0.328],
    [21.08, 41.68, 0.75, white, 0.617],
    [43.15, 53.22, 0.34, iron, 0.25],
    [54.57, 71.92, 0.21, ink, 0.52],
    [74.04, w - 0.71, 0.837, 0x8f3e2c, 0.841],
  ])
    shop(f, p, a, b, 9.94, { doorAt, width: 3.76, frame, panel: null, seed, sill: 2.49, pitch: 4.14 });
  for (const x of [20.18, 42.45, 53.94, 73.08]) p.box(x, 0, 0.24, 1.24, 10.21, 0.56, pale);
  p.box(63.18, 10.11, 0.39, 17.67, 1.68, 0.43, 0x283841);
  letters(f, p, 63.18, 10.26, 0.629, 13.05, 1.4, "535 – 555", 0xd8e7eb);
  return true;
}
