// Each elevation is fitted to the City's wall runs, including the two
// different roofs at 629 and the splayed corner at 520. Reference views,
// conflicting dates and the limits of these drawings are in walk/SHOPFRONTS.md.
import { archTrim, arched, rail, roundHead } from "../district-stonework.mjs";
import {
  facing,
  ink,
  iron,
  sand,
  white,
  cream,
  bronze,
  slate,
  brass,
  band,
  light,
  cornice,
  awning,
  entrance,
  shop,
  sidingAbove,
  letters,
} from "./joinery.mjs";

const brick = 0x934d3b;
export const cambridge = {
  16666: { kind: "wood", tone: 0xe0dacf, floors: 2, bearing: 10, paint: cornerStore, blind: [280] },
  6404: { kind: "brick", tone: 0x93422f, floors: 2, bearing: 10, paint: pairedShops, blind: [100, 280] },
  6625: { kind: "wood", tone: 0xc8bcac, floors: 3, bearing: 191, paint: cornerCafe, blind: [280] },
  6698: { kind: "brick", tone: 0xae5d3d, floors: 2, bearing: 190, paint: hall, party: [[100, 71.2, 0, 49.71]] },
  6501: {
    kind: "wood",
    tone: 0xcab58f,
    floors: 2,
    bearing: 10,
    paint: longFront,
    party: [
      [280, 37.94],
      [280, 18.29],
      [100, 37.94],
    ],
  },
  6740: { kind: "brick", tone: 0xa0563d, floors: 2, bearing: 190, use: "industrial", paint: works },
  6558: { kind: "brick", tone: 0xaa705c, floors: 4, bearing: 9, paint: yellowPanels },
  6798: { kind: "brick", tone: 0x8d493d, floors: 2, bearing: 190, use: "office", paint: studio },
  6817: { kind: "brick", tone: 0xab5e48, floors: 3, bearing: 190, paint: turquoise, blind: [100] },
  6940: { kind: "brick", tone: 0x815244, floors: 2, bearing: 10, use: "office", paint: offices, blind: [280] },
  6953: { kind: "brick", tone: 0x944e3f, floors: 3, bearing: 11, paint: blueAwning, blind: [101, 281] },
};

function cornerStore(f, p) {
  const { w } = f,
    cloth = 0x662634;
  const corner = facing(f, 53) && w < 7;
  if (!f.front && !corner) return;
  cornice(f, p, white, 0.73);
  sidingAbove(f, p, 10.19, 0xe0dacf, 0x863f32, white);
  band(f, p, 10.19, 1.96, 0.38, cream);
  band(f, p, 12.15, 0.29, 0.71, white);
  for (const x of corner ? [3.65] : [6.08, 14.95, 21.37])
    light(f, p, x, corner ? 14.7 : 15.15, 2.5, 4, { frame: white, rows: 2, sill: white });
  if (corner) {
    entrance(f, p, 4.51, 2.98, 7.49, white);
    letters(f, p, w / 2, 10.39, 0.401, 5.87, 1.49, "LUIGI’S", 0x772537);
    awning(f, p, w / 2, w - 0.32, 8.67, cloth, 1.99);
  } else {
    light(f, p, 10.92, 3.12, 19.4, 4.84, { frame: bronze, cols: 4, kind: 2, seed: 0.086, sill: sand });
    entrance(f, p, w - 2.04, 2.84, 8.34, white);
    awning(f, p, 10.53, 20.75, 8.67, cloth, 2.57);
    letters(f, p, 10.54, 10.33, 0.39, 16.22, 1.66, "LUIGI’S VARIETY", 0x722235);
    if (f.fine)
      for (const x of [4.22, 12.35, 18.42]) {
        p.box(x, 1.13, 0.14, 1.52, 0.79, 0.16, sand);
        for (let i = 0; i < 4; i++) p.box(x, 1.22 + i * 0.15, 0.23, 1.29, 0.084, 0.09, iron);
      }
  }
  return true;
}

function pairedShops(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, cream, 1.65, true);
  band(f, p, 11.48, 0.33, 0.69, cream);
  for (const x of [4.16, 9.7, 14.43, 21.09, 25.89, 30.76])
    light(f, p, x, 15.28, 2.44, 5.01, { frame: white, sill: sand, head: sand, rows: 2 });
  // The upstairs stair has its own door, left of the two displays.
  entrance(f, p, 3.26, 3.03, 9.59, cream);
  shop(f, p, 5.37, 19.19, 9.06, { sign: 0x792f2e, doorAt: 0.884, width: 2.91, panel: null, sill: 4.16 });
  shop(f, p, 20.58, w - 0.78, 9.06, {
    sign: cream,
    doorAt: 0.166,
    width: 2.87,
    panel: null,
    sill: 4.18,
    seed: 0.083,
  });
  letters(f, p, 12.28, 9.41, 0.53, 10.95, 1.6, "528");
  letters(f, p, (19.8 + w) / 2, 9.41, 0.53, w - 20.62, 1.6, "WINE  &  SPIRITS", 0x802d2d);
  if (f.fine) for (const x of [5.1, 19.82, w - 0.48]) p.box(x, 10.92, 0.71, 0.38, 0.34, 0.92, bronze);
  return true;
}

function cornerCafe(f, p) {
  const { w } = f;
  const side = facing(f, 101) && w > 65;
  if (!f.front && !side) return;
  cornice(f, p, white, 0.91);
  // The corner returns in red masonry. The upper clapboards and their
  // small stair lights continue to the rear of the long side elevation.
  sidingAbove(f, p, 11.86, 0xc8bcac, 0x884938, white);
  band(f, p, 0, 1.43, 0.17, 0x766f65);
  band(f, p, 11.86, 0.35, 0.54, bronze);
  const sash = { frame: white, rows: 2, sill: white, kind: 0 };
  if (side) {
    // The stair changes level toward the back. The side elevation is
    // considerably less foreshortened than the street in the 2018 view.
    for (const [i, x] of [5.28, 15.26, 21.22, 27.43, 40.1, 47.46, 55.76, 63.19].entries()) {
      const y = [14.4, 14.14, 14.23, 14.4, 14.6, 15.08, 15.78, 15.21][i];
      light(f, p, x, y, i < 4 ? 3.17 : 2.85, 5.35, sash);
    }
    light(f, p, 5.35, 23.59, 3.18, 5.61, sash);
    for (const [x, y] of [
      [19.07, 25.4],
      [27.36, 25.59],
      [40.44, 25.88],
      [48.2, 26.46],
      [55.98, 26.22],
      [63.11, 26.56],
    ])
      light(f, p, x, y, 2.87, 3.58, sash);
    for (const x of [40.48, 47.56, 55.46, 62.86]) light(f, p, x, 6.59, 3.04, 3.75, sash);
    entrance(f, p, 34.69, 3.25, 7.64, white);
    p.box(3.21, 8.73, 0.224, 6.36, 2.54, 0.46, cream);
    letters(f, p, 3.21, 8.96, 0.51, 5.93, 2.06, "561", 0x704335);
    if (f.fine) {
      p.box(10.04, 1.43, 0.23, 0.19, 10.36, 0.26, bronze);
      p.box(27.61, 6.67, 0.42, 2.96, 1.69, 0.88, sand);
      for (let i = 0; i < 6; i++) p.box(27.61, 6.86 + i * 0.218, 0.88, 2.44, 0.127, 0.08, iron);
    }
    for (const y of [8.93, 11.04]) p.box(3.21, y, 0.47, 6.21, 0.118, 0.17, bronze);
  } else {
    // Viewed almost edge on. Keep a normal sash width, with centres
    // informed by the neighbouring wall and the unprojected openings.
    for (const y of [14.25, 23.39])
      for (const x of [5.32, 12.91, 20.5, 28.18]) light(f, p, x, y, 3.09, 5.68, sash);
    shop(f, p, 0.67, 9.34, 9.24, { sign: white, frame: white, doorAt: 0.2, fabric: 0x286c43, seed: 0.74 });
    light(f, p, 17.04, 2.61, 13.06, 4.97, { frame: bronze, cols: 3, kind: 6, seed: 0.607, sill: sand });
    entrance(f, p, w - 2.68, 4.03, 8.49, bronze);
    p.box(21.36, 8.73, 0.25, 21.38, 2.98, 0.59, cream);
    letters(f, p, 21.36, 8.99, 0.59, 20.05, 2.45, "561   CAMBRIDGE", 0x713b33);
    p.box(21.36, 8.56, 0.29, 21.4, 0.18, 0.83, bronze);
    if (f.fine) {
      // Hanging panel, with a small concentric roundel instead of a logo.
      p.box(10.99, 13.71, 2.81, 0.13, 0.19, 5.83, ink);
      p.box(10.99, 10.68, 3.29, 0.28, 2.81, 4.11, bronze);
      for (const s of [-1, 1])
        p.sign(10.99 + s * 0.15, 10.88, 3.29, 3.62, 2.4, "561", cream, 0x69312c, (s * Math.PI) / 2, true);
    }
  }
  return true;
}

function hall(f, p) {
  if (f.base || f.w < 18) return;
  if (facing(f, 280) && f.w < 26) {
    cornice(f, p, 0x44695d, 0.63);
    for (const x of [5.54, 18.35])
      light(f, p, x, 12.02, 9.42, 7.64, { cols: 2, rows: 2, frame: bronze, bar: 0.21 });
    light(f, p, 15.61, 4.93, 15.88, 4.11, { frame: bronze, cols: 3, kind: 4 });
    return true;
  }
  if (!facing(f, 190)) return;
  const { w } = f;
  cornice(f, p, 0x44695d, 0.63);
  for (const x of f.front ? [4.64, 15.05] : [5.8, 14.7])
    light(f, p, x, 12, f.front ? 8.13 : 7.08, f.front ? 7.9 : 7.56, {
      frame: bronze,
      rows: 2,
      cols: 2,
      bar: 0.21,
    });
  band(f, p, 10.61, 0.24, 0.25, 0x863f2f);
  if (f.front) {
    for (const x of [5.77, 12.1, 18.35]) {
      p.box(x, 9.84, 0.918, 0.139, 18.87, 0.139, white);
      p.box(x, 28.65, 0.918, 0.259, 0.26, 0.259, brass);
      if (f.fine) for (const y of [10.43, 21.59]) p.box(x, y, 0.49, 0.38, 0.47, 1.05, white);
    }
    light(f, p, 4.45, 3.14, 8.13, 5.52, { cols: 2, frame: bronze });
    entrance(f, p, 16.7, 4.18, 8.67, bronze);
  } else {
    letters(f, p, w / 2, 10.27, 0.315, w - 1.2, 1.61, "FILARMONICA SANTO ANTONIO", ink);
    letters(f, p, w / 2, 9.13, 0.21, w - 5.95, 1.19, "CULTURAL CENTER", ink);
    // Dark screen and shallow reveals suggest the gated bay. The solid
    // is never opened up and this remains outside the walkable street.
    p.box(w / 2, 0, 0.067, 15.57, 8.82, 0.16, 0x201e20);
    for (const s of [-1, 1]) {
      const x = w / 2 + s * 7.76;
      p.box(x, 0, 0.28, 0.39, 8.88, 0.64, 0x673329);
      if (f.fine)
        for (let j = 0; j < 8; j++) p.box(x - s * (0.36 + j * 0.31), 0, 0.39, 0.074, 6.5 - j * 0.18, 0.087, iron);
    }
  }
  return true;
}

function longFront(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, cream, 1.33, true);
  band(f, p, 10.26, 0.41, 0.51, white);
  for (const x of [3.52, 10.06, 16.5, 22.66, 29.02, 35.25, 41.28, 46.96, 53.05, 59.07, 64.6, 69.38])
    light(f, p, x, 14.45, x < 35 ? 3.53 : 3.06, 5.68, { rows: 2, frame: white, sill: white, head: white });
  const end = 72.23;
  for (let i = 0; i < 3; i++) {
    const l = (i * end) / 3;
    shop(f, p, l + 0.65, l + end / 3 - 0.55, 8.81, {
      panel: null,
      doorAt: i === 1 ? 0.12 : 0.82,
      seed: 0.516 + 0.084 * i,
      sill: 2.36,
    });
  }
  p.box((w + end) / 2, 0, 0.061, w - end, 25.8, 0.126, 0x595452);
  for (const x of [74.6, 77.65, 82.04]) light(f, p, x, 14.82, 2.25, 5.29, { frame: white, rows: 2, z: 0.38 });
  shop(f, p, end + 0.53, w - 0.53, 8.77, { sign: bronze, seed: 0.18 });
  if (f.dist < 195) {
    p.box(w * 0.49, 17, 1.94, 0.43, 9.34, 3.32, slate);
    for (const s of [-1, 1])
      for (const [i, digit] of [..."620"].entries())
        p.sign(
          w * 0.49 + s * 0.228,
          23.24 - i * 2.96,
          1.94,
          2.83,
          2.83,
          digit,
          0x344658,
          cream,
          (s * Math.PI) / 2,
        );
  }
  return true;
}

// At the factory a single high-bay shop meets a two-storey gable. The
// registered peak and the eaves of its shorter run set the rake.
function works(f, p, s) {
  if (!facing(f, 190) || f.base) return;
  const { w, h } = f;
  if (w > 90) {
    cornice(f, p, slate, 0.65);
    p.box(8.52, 0.19, 0.093, 12.46, 14.12, 0.236, ink);
    for (let i = 0; i < 7; i++) {
      const y = 0.51 + 1.93 * i;
      p.box(8.52, y, 0.23, 12.01, 1.85, 0.081, 0x36393a);
      if (f.fine) for (let j = 0; j < 4; j++) p.box(4.05 + 2.98 * j, y + 0.08, 0.28, 2.77, 1.63, 0.063, 0x2d3032);
    }
    for (const x of [2.35, 14.7]) p.box(x, 0, 0.24, 0.3, 14.36, 0.57, bronze);
    for (const [x, width] of [
      [33.07, 7.15],
      [45.17, 8.11],
      [59.99, 11.7],
    ]) {
      light(f, p, x, 3.79, width, 6.72, { cols: 3, rows: 2, frame: ink, sill: slate });
    }
    entrance(f, p, 39.46, 2.61, 7.53, ink);
    // The last two lights appear further back in 2024. The earlier mesh
    // closes the whole bay. Give that end a shaded face under the beam.
    p.box(82.94, 0, 0.059, 28.34, 15.98, 0.135, 0x4d4039);
    for (const [x, width] of [
      [75.84, 9.37],
      [87.25, 6.04],
    ])
      light(f, p, x, 4.54, width, 6.78, { cols: 3, rows: 2, frame: ink, kind: 4, z: 0.28 });
    p.box(82.94, 15.83, 0.26, 28.51, 0.56, 0.68, 0x5e3028);
    for (const x of [68.73, 96.76]) p.box(x, 0, 0.33, 0.92, 16.29, 0.81, 0x864333);
    if (f.fine)
      for (const x of [1.55, 23.09, 38.14, 51.09, 67.45]) {
        p.box(x, 8.07, 0.199, 0.37, 1.22, 0.47, ink);
        p.box(x, 8.29, 0.46, 0.22, 0.77, 0.15, cream);
      }
    return true;
  }
  if (w < 43 || h < 28) return;
  const mid = 24.3;
  // The municipal gable spans this second run, peaking at 40 feet.
  const ridge = s.sourcePeak;
  for (const side of [-1, 1]) {
    const run = side < 0 ? mid : w - mid;
    rail(p, mid, ridge - 0.45, mid + side * (run - 0.19), h - 0.41, 0.24, 0.48, 0.59, 0x603a32);
    for (const x of side < 0 ? [6.54, 13.36] : [34.71, 40.01]) {
      light(f, p, x, 19.82, 2.82, 5.88, { rows: 2, arch: 0.97, head: 0x783425, frame: ink, sill: sand });
    }
    if (f.fine)
      for (let i = 1; i < 13; i++) {
        const u = i / 13;
        p.box(mid + side * u * run, ridge + (h - ridge) * u - 1.34, 0.19, 0.78, 0.66, 0.5, 0x823e2d);
      }
  }
  light(f, p, 23.86, 17.71, 5.21, 9.74, { cols: 3, rows: 3, arch: 2.55, head: cream, sill: slate, frame: ink });
  band(f, p, 13.76, 0.47, 0.51, 0x8a4633);
  for (const [x, width] of [
    [9.18, 13.41],
    [28.44, 16.99],
  ])
    light(f, p, x, 4.62, width, 7.87, { cols: 5, rows: 3, frame: ink, sill: sand });
  entrance(f, p, w - 4.24, 4.42, 10.64, iron);
  return true;
}

function yellowPanels(f, p) {
  if (!f.front) return;
  const { w } = f;
  cornice(f, p, bronze, 0.55);
  // Projection of the 2018 elevation. The first four piers do not
  // repeat at equal intervals. The stair at the right is a half level off.
  for (const [i, x] of [5.54, 14.83, 27.03, 37.52, 49.8, 61.55].entries()) {
    const panel = i < 4;
    if (panel) {
      p.box(x, 15.72, 0.049, 5.15, 23.2, 0.114, 0xd8ae42);
      for (const y of [15.66, 34.46]) {
        p.box(x, y, 0.42, 5.5, 0.66, 1.04, 0x767068);
        if (f.fine)
          for (let j = 0; j < 9; j++) p.box(x + (j - 4) * 0.56, y - 0.08, 0.97, 0.127, 0.65, 0.12, bronze);
      }
    }
    for (const [j, y] of [16.52, 25.95, 35.36].entries()) {
      light(f, p, x, y, 5.02, j === 2 ? 4.58 : 4.47, {
        cols: 2,
        rows: 2,
        split: 0.63,
        frame: iron,
        z: 0.265,
        kind: 0,
      });
    }
  }
  for (const y of [16.4, 25.95, 35.39]) light(f, p, 56.19, y, 2.39, 4.31, { frame: bronze, kind: 4 });
  for (const [y, height] of [
    [9.76, 6.37],
    [21.98, 3.83],
    [31.06, 4.47],
  ])
    light(f, p, 69.67, y, 2.59, height, { frame: bronze, kind: 4 });
  // The broad timber apron runs right through to the end of the block.
  const plank = 0x817669,
    greyWood = 0x71695d;
  band(f, p, 0, 9.64, 0.142, plank);
  for (const [i, x] of [6.16, 20.73, 37.72, 45.52, 52.8, 60.18].entries()) {
    const high = i === 1 ? 3.56 : 4.22;
    light(f, p, x, high, i === 2 ? 6.02 : 5.31, 9.24 - high, {
      frame: 0x5f544b,
      z: 0.317,
      kind: 6,
      seed: 0.511 + 0.039 * i,
      sill: greyWood,
    });
  }
  for (const x of [13.62, 29.21]) {
    p.box(x, 0, 0.187, 6.01, 9.54, 0.168, 0x3a322c);
    entrance(f, p, x, 5.04, 9.18, bronze, 0.248, 7);
  }
  band(f, p, 9.47, 0.34, 0.49, greyWood);
  // Projecting slatted shade above the entry, then individual boards
  // between the sills, where their weathering is visible at the curb.
  p.box(25.49, 10.03, 1.33, 31.08, 0.82, 2.75, 0x5c5146);
  if (f.fine) {
    for (let x = 10.21; x < 41; x += 0.63) p.box(x, 10.03, 2.72, 0.178, 1.04, 0.19, plank);
    for (let x = 0.51; x < w - 0.34; x += 0.69) {
      if (Math.abs(x - 13.62) < 3.38 || Math.abs(x - 29.21) < 3.38) continue;
      const pier = [6.16, 20.73, 37.72, 45.52, 52.8, 60.18].every((n) => Math.abs(x - n) > 3.57);
      p.box(
        x,
        0,
        0.159,
        0.637,
        pier ? 9.46 : Math.abs(x - 20.73) < 3.6 ? 3.13 : 3.87,
        0.075,
        [0x746b60, 0x938374, 0x82796e, 0x716759][Math.floor(12 * x) % 4],
      );
    }
  }
  return true;
}

function studio(f, p) {
  if (!f.front) return;
  cornice(f, p, bronze, 0.51);
  for (const x of [5.39, 16.81, 28.51, 39.68, 51.84, 63.69, 76.09])
    light(f, p, x, 16.91, x < 40 ? 7.56 : 8.06, 3.95, { frame: bronze, cols: 2, sill: bronze });
  band(f, p, 13.31, 0.26, 0.37, 0x733c33);
  for (const x of [12.2, 25.9, 60.11])
    light(f, p, x, x < 40 ? 3.78 : 3.42, 11.56, 6.04, { frame: bronze, cols: 2, sill: sand });
  entrance(f, p, 75.6, 4.97, 7.37, bronze);
  const x = 40.8;
  arched(p, x, 8.51, 0.079, 6.04, 1.93, 0.02, 0x341f20);
  archTrim(p, x, 8.51, 0.121, 6.04, 1.93, 0.54, 0x713025);
  if (f.fine) roundHead(p, x, 8.51, 0.147, 6.04, 1.93, 0.5, 0x91402f, brick, 23);
  p.box(x, 0, 0.048, 11.93, 8.51, 0.13, 0x2a1e1c);
  entrance(f, p, x, 6.12, 8.32, bronze);
  for (const side of [-1, 1]) light(f, p, x + side * 4.42, 0.94, 2.14, 7.21, { frame: bronze, kind: 4 });
  if (f.dist < 226) p.sign(x, 8.69, 0.21, 3.72, 1.15, "719", null, cream);
  return true;
}

function turquoise(f, p) {
  const side = facing(f, 279) && f.w > 52;
  if (!f.front && !side) return;
  cornice(f, p, 0x644239, 0.56);
  const style = { frame: bronze, rows: 2, kind: 0, sill: slate };
  for (const y of [17.07, 27.13]) {
    for (const x of side ? [14.65, 23.31, 36.43, 43.99] : [9.73, 19.78, 28.91, 38.19])
      light(f, p, x, y, side ? 3.11 : 2.56, 4.72, style);
  }
  if (side) entrance(f, p, 22.5, 3.67, 8.72, bronze);
  else {
    for (const x of [7.83, 19.01, 30.64])
      light(f, p, x, 4.31, 8.18, 4.56, { cols: 3, kind: 6, frame: bronze, seed: 0.64 });
    entrance(f, p, 39.39, 3.23, 9.08, bronze);
    awning(f, p, f.w / 2, f.w - 1.44, 9.29, 0x187673, 2.28);
  }
  return true;
}

function offices(f, p) {
  if (facing(f, 280) && f.w > 29 && !f.base) {
    // Suggest the screened ground level with an original three-colour
    // landscape. The masonry above it has no openings in the 2024 view.
    cornice(f, p, bronze, 0.52);
    band(f, p, 0, 5.68, 0.14, 0x282327);
    for (const [x, width] of [
      [2.22, 3.42],
      [9.95, 10.07],
      [22.32, 10.36],
    ]) {
      const a = x - width / 2,
        b = a + width;
      p.box(x, 0.64, 0.162, width, 4.76, 0.14, 0xbacccc);
      p.form(
        [
          [a, 0.68],
          [b, 0.68],
          [b, 3],
          [a + width * 0.67, 2.34],
          [x, 3.8],
          [a, 2.7],
        ],
        0.254,
        0xc69772,
      );
      p.form(
        [
          [a, 0.68],
          [b, 0.68],
          [b, 1.53],
          [a + width * 0.63, 2.31],
          [x, 1.98],
          [a, 2.57],
        ],
        0.273,
        0x657d72,
      );
      if (f.fine) for (const v of [a, b]) p.box(v, 0.66, 0.22, 0.08, 4.78, 0.21, bronze);
    }
    return true;
  }
  if (!f.front) return;
  cornice(f, p, bronze, 0.52);
  const centers = [6.55, 18.01, 29.73, 41.4, 52.49, 64.4];
  for (const [i, x] of centers.entries()) {
    const w = i === 0 ? 8.21 : 9.02;
    light(f, p, x, i < 3 ? 14 : 13.84, w, 4.69, { cols: 3, frame: ink, bar: 0.2 });
    if (i === 2) entrance(f, p, x, 6.38, 7.92);
    else light(f, p, x, 3.31, w, 4.43, { cols: 3, frame: bronze, bar: 0.186 });
    awning(f, p, x, w + 0.35, 8.32, 0x174740, 2.15);
  }
  return true;
}

function blueAwning(f, p) {
  if (!f.front) return;
  f.tone = 0xd4b986;
  cornice(f, p, 0x60877e, 1.24);
  const { w } = f;
  const opts = { frame: bronze, rows: 2, sill: sand, head: sand, kind: 0 };
  for (const x of [3.53, 10.89, 17.29, 24.1, 31.15]) light(f, p, x, 25.37, 2.79, 5.01, opts);
  light(f, p, 17.23, 15.87, 2.83, 4.95, opts);
  for (const x of [7.13, 27.66]) {
    light(f, p, x, 15.87, 9.97, 5.16, { frame: bronze, sill: sand, head: sand });
    for (const side of [-1, 1]) {
      p.box(x + side * 3.16, 15.87, 0.243, 0.19, 5.16, 0.18, bronze);
      p.box(x + side * 4.1, 18.43, 0.243, 1.86, 0.15, 0.18, bronze);
    }
  }
  shop(f, p, 0.73, w - 5.29, 9.31, { frame: 0x8b7b66, width: 5.16, doorAt: 0.504, seed: 0.06, sill: 3.61 });
  entrance(f, p, w - 2.99, 3, 8.7, bronze);
  awning(f, p, w / 2, w - 0.65, 9.89, 0x24488b, 3.35);
  p.box(w * 0.465, 9.35, 3.76, 10.26, 2.29, 0.19, 0xe3c671);
  letters(f, p, w * 0.465, 9.48, 3.89, 10.01, 2.07, "MUQUECA", 0x24438b);
  return true;
}
