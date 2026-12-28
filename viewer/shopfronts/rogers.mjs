// 380 is on the lot listed at 376. The enclosed porch, six upper
// windows and long dormer occupy three different Cambridge Street planes.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { lamp, shrub, surface } from "./shed-parts.mjs";

export const rogers = {
  6222: {
    address: "380 Cambridge St",
    kind: "wood",
    tone: 0xb4a996,
    bearing: 9.54,
    frontWidth: 56.49,
    minW: 2.2,
    minH: 5,
    floors: 3,
    requiresTerrain: true,
    surveyBase: 26.705,
    paint: exterior,
    exteriorNote:
      "Two views show Rogers’ enclosed porch, six sash windows and four openings in a long dormer. The City address point is at the left corner. The side entrance, planting and hidden bays are estimates.",
  },
};

const trim = 0xede9da,
  bronze = 0x423a34,
  slate = 0x403f41;

function sash(f, p, x, y, w, h) {
  light(f, p, x, y, w, h, { rows: 2, bar: 0.14, frame: bronze });
  if (!f.fine) return;
  for (const sign of [-1, 1]) {
    p.box(x + sign * (w / 2 + 0.17), y - 0.19, 0.151, 0.24, h + 0.39, 0.32, trim);
    p.box(x, sign > 0 ? y + h + 0.053 : y - 0.241, 0.137, w + 0.61, 0.204, 0.43, trim);
    if (w > 4.6) p.box(x + sign * w * 0.235, y, 0.243, 0.172, h, 0.166, bronze);
  }
}

// Two short runs meet behind the corner post. Keep both reveals
// under a common soffit, with a continuous approach from the drive.
const turn = 4.07,
  depth = 3.72,
  soffit = 11.46;
function porch(f, p) {
  f.recess = arcade(f, soffit, [
    [-Infinity, turn, depth],
    [turn, Infinity, 0],
  ]);
  p.box(turn / 2, soffit - 0.09, -depth / 2, turn, 0.12, depth, trim);
  p.box(0.185, 0.02, -0.171, 0.38, soffit, 0.42, trim);
  p.box(0.169, 0.29, -0.118, 0.19, soffit - 0.19, 0.32, bronze);
  surface(
    f,
    p,
    [
      [0, -depth],
      [turn, -depth],
      [turn, 0],
      [0, 0],
    ],
    0xa49b8d,
  );
  // Side lights on either side of a wider central pane.
  for (const [x, w] of [
    [6.59, 4.15],
    [12.78, 6.21],
    [20.07, 6.84],
    [27.97, 7.14],
    [36.15, 7.24],
    [44.52, 7.25],
    [52.26, 6.61],
  ]) {
    light(f, p, x, 5.08, w, 5.75, {
      frame: bronze,
      bar: 0.1,
      kind: 1,
      seed: x < 15 || (x > 33 && x < 40) ? 0.032 : 0.25,
    });
    if (f.fine) for (const side of [-1, 1]) p.box(x + side * w * 0.251, 5.31, 0.24, 0.143, 5.62, 0.135, bronze);
  }
  p.box((f.w + turn) / 2, 4.89, 0.188, f.w - turn, 0.16, 0.45, trim);
  for (const x of [16.39, 40.23]) {
    const bottom = ground(f, x);
    p.box(x, bottom, 0.225, 0.265, 12.37 - bottom, 0.277, bronze);
    p.box(x, 11.71, 0.305, 0.374, 0.61, 0.53, bronze);
  }
  if (f.fine) lamp(f, p, 48.34, 8.45, 0.19);
  if (f.dist < 235)
    for (const [x, w] of [
      [10.12, 3.51],
      [14.2, 4.29],
      [19.43, 4.14],
      [25.73, 4.39],
      [33.58, 4.31],
      [41.81, 4.95],
      [46.24, 3.62],
      [50.97, 3.33],
    ])
      shrub(f, p, x, 2.25, w);
}

function entrance(f, p) {
  f.recess = arcade(f, soffit, [
    [-Infinity, f.w - depth, 0],
    [f.w - depth, Infinity, turn],
  ]);
  door(f, p, 4.58, 3.67, 7.16, bronze, 0.216);
  p.apron([
    [0, 0],
    [f.w, 0],
    [f.w, 7.42],
    [0, 7.42],
  ]);
}

function upper(f, p) {
  band(f, p, f.h - 1.85, 1.38, 0.36, trim);
  band(f, p, f.h - 2.01, 0.23, 0.53, trim);
  band(f, p, f.h - 0.59, 0.6, 1.18, trim);
  band(f, p, f.h - 0.084, 0.177, 1.27, slate);
  if (f.fine) for (let x = 0.46; x < f.w - 0.22; x += 0.78) p.box(x, f.h - 1.02, 0.416, 0.31, 0.43, 0.49, trim);
  if (!facing(f, 10)) return;
  for (const x of [4.06, 11.35, 18.34, 26.16, 34.04, 42.17]) sash(f, p, x, 0.52, 3.04, 6.02);
  // Low name board projects over the slope at the back of the porch.
  p.box(23.93, -0.28, 1.43, 16.54, 1.24, 0.41, 0x302c2b);
  letters(f, p, 23.93, -0.25, 1.675, 16.45, 1.19, "ROGERS FUNERAL HOME", trim);
}

function exterior(f, p) {
  if (f.base > 26) {
    band(f, p, f.h - 0.32, 0.38, 0.45, trim);
    if (facing(f, 10)) {
      for (const [x, w] of [
        [2.22, 2.9],
        [11.06, 6.84],
        [22.96, 7.52],
        [32.9, 3.21],
      ])
        sash(f, p, x, 1.23, w, 4.74);
    } else if (f.w > 3.61 && f.w < 3.73) sash(f, p, f.w / 2, 0.53, 2.5, 4.15);
  } else if (f.base > 15 && f.base < 16 && f.h > 10.5) upper(f, p);
  else if (!f.base && f.h < 13) {
    band(f, p, soffit, f.h - soffit, 0.31, trim);
    band(f, p, f.h - 0.27, 0.29, 0.54, trim);
    band(f, p, f.h - 0.047, 0.14, 0.61, slate);
    if (f.front) porch(f, p);
    else if (facing(f, 100) && f.w < 11) entrance(f, p);
  } else if (!f.base && facing(f, 100) && f.h > 25) {
    upper(f, p);
  }
  return true;
}
