// American Legion Marsh Post, 3 Greenough Boulevard.
// Coordinates start at the southeast jamb of the open porch, facing the lot.
import roof from "./marsh-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { glazing } from "./glazing.mjs";
import { disk, rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { forecourt, postFence, tables } from "./marsh-yard.mjs";
import { shingles } from "./shady/shallow-roofs.mjs";

export const marshPost = {
  name: "American Legion · Marsh Post 442",
  kind: "brick",
  tone: 0x845141,
  roof: 0x65605e,
  floors: 1,
  bearing: 240.1832,
  frontWidth: 47.155,
  minH: 5.3,
  minW: 3.2,
  groundSection: true,
  surveyBase: 6.34687,
  peak: 25.961,
  seams: true,
  terrace: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      roof,
      [40, 76],
      [
        [0, -1.329, -47.336, 0.017],
        [11, -34.261, -18.288, 21.017],
        [16, 47.155, 0, 10.367],
        [29, 32.554, -47.337, 10.367],
        [30, 15.402, -47.337, 19.997],
        [38, 0.001, 4.914, 8.717],
      ],
    ),
  draw,
};

const green = 0x234339,
  edge = 0x243b36,
  teal = 0x315342,
  paint = 0x5a4237,
  red = 0x814432,
  slate = 0x524e4c,
  reveal = 0x322725,
  stone = 0xb1a68f;

function windowFrame(f, p, x, split = true, sill = 4.57, w = 3.13, h = 3.54) {
  p.box(x, sill - 0.155, 0.095, w + 0.47, h + 0.365, 0.203, reveal);
  glazing(f, p, x, sill, w, h, { cols: split ? 2 : 1, rows: 2, z: 0.24, bar: 0.101, tint: paint, kind: 4 });
  p.box(x, sill - 0.304, 0.239, w + 0.626, 0.285, 0.56, 0x915239);
  if (!f.fine) return;
  p.box(x, sill - 0.099, 0.245, w + 0.701, 0.114, 0.606, 0x9b6147);
  for (let j = 0; j < 8; j++)
    p.box(x + ((j - 3.5) * (w + 0.6)) / 8, sill - 0.281, 0.523, 0.029, 0.23, 0.019, 0x896952);
  p.box(x, sill + h / 2 - 0.042, 0.39, w + 0.081, 0.128, 0.092, paint);
}

function door(f, p, x, y, glass = false) {
  p.box(x, y, 0.104, 3.673, 7.37, 0.334, reveal);
  p.box(x, y, 0.297, 3.215, 7.12, 0.116, green);
  for (const a of [-1.672, 1.672]) p.box(x + a, y, 0.312, 0.172, 7.17, 0.15, teal);
  p.box(x, y + 7.126, 0.301, 3.54, 0.153, 0.166, teal);
  p.box(x, y - 0.081, 0.277, 3.851, 0.105, 0.552, stone);
  if (glass)
    glazing(f, p, x, y + 3.33, 2.575, 3.225, { z: 0.437, cols: 2, rows: 2, tint: edge, bar: 0.071, kind: 3 });
  for (const a of [-0.678, 0.678]) {
    for (const [b, h] of [
      [0.72, 1.71],
      [2.668, 0.54],
      ...(glass
        ? []
        : [
            [3.479, 2.087],
            [5.797, 0.78],
          ]),
    ]) {
      p.box(x + a, y + b, 0.374, 1.137, h, 0.062, 0x1b362e);
      if (f.fine) p.box(x + a, y + b + 0.099, 0.409, 0.914, h - 0.182, 0.073, teal);
    }
  }
  p.box(x - 1.233, y + 2.787, 0.422, 0.246, 0.55, 0.075, 0x767972);
  p.column(x - 1.239, y + 2.854, 0.538, 0.168, 0.196, 0x999586);
}

function power(f, p) {
  // The meter, disconnect, two conduits and lights beside the single green door.
  p.box(2.786, 3.655, 0.485, 1.882, 2.193, 0.932, 0x898e87);
  p.box(2.786, 3.76, 0.955, 1.721, 1.991, 0.08, 0xa2a499);
  p.box(1.394, 4.085, 0.43, 0.881, 2.832, 0.742, 0x64352c);
  disk(p, 1.42, 4.653, 0.834, 0.343, 0x343639);
  disk(p, 1.42, 4.653, 0.853, 0.232, 0x889598);
  for (const x of [1.785, 4.083]) {
    p.column(x, -0.591, 0.155, 0.126, 10.491, 0x999d97);
    if (f.fine) for (const y of [1.442, 6.82, 8.347]) p.box(x, y, 0.223, 0.216, 0.126, 0.132, paint);
  }
  p.box(3.892, 5.632, 0.233, 0.535, 0.132, 0.188, 0x929591);
  for (const x of [10.652, 18.451]) {
    p.box(x, 7.953, 0.361, 1.104, 0.959, 0.672, 0x43352d);
    p.box(x, 8.024, 0.707, 0.912, 0.58, 0.139, x < 12 ? 0xa88652 : 0xc0c4b7);
    if (f.fine) p.box(x, 8.702, 0.71, 1.242, 0.203, 0.534, 0x423128);
  }
}

function porch(f, p) {
  const w = f.w,
    c = w / 2;
  // The open porch in the assessor's sketch runs back to the brick.
  // Keep the two green cheeks, with the entrance in shade behind them.
  f.recess = arcade(f, 7.482, [
    [-Infinity, c - 2.058, 0],
    [c - 2.058, c + 2.058, 5.793],
    [c + 2.058, Infinity, 0],
  ]);
  for (const side of [-1, 1]) {
    p.box(c + side * 2.823, -0.756, 0.077, 1.504, 9.323, 0.182, green);
    p.box(c + side * 2.184, 0.747, -2.842, 0.254, 6.807, 5.99, edge);
    p.box(c + side * 2.123, 0.776, 0.174, 0.223, 6.739, 0.149, teal);
    if (f.fine)
      for (let j = 0; j < 3; j++) p.box(c + side * (2.51 + 0.392 * j), -0.699, 0.184, 0.035, 9.25, 0.04, edge);
    rail(p, c, 9.11, c + side * 3.783, 8.637, 0.137, 0.207, 0.894, edge);
  }
  p.box(c, 7.356, -2.804, 4.213, 0.175, 5.986, 0x2f3027);
  p.box(c, 7.4, 0.14, 4.4, 1.192, 0.226, green);
  p.form(
    [
      [0, 8.504],
      [w, 8.504],
      [c, 9.136],
    ],
    0.219,
    green,
  );
  door(f, pivot(p, c, -5.802, 0), 0, 0.893, true);
  p.box(c, 7.504, 0.316, 4.278, 0.877, 0.136, 0x764336);
  p.box(c, 7.555, 0.397, 4.168, 0.771, 0.069, 0xe3dece);
  p.sign(c, 7.914, 0.46, 3.967, 0.36, "AMERICAN LEGION", null, 0x6a322b);
  p.sign(c, 7.612, 0.459, 3.683, 0.294, "MARSH POST 442", null, 0x67372d);
}

function roofWork(f, p) {
  shingles(f, p);
  // The ridge crosses the parking face, with a second ridge running
  // towards the river. The aerial shows a three-flue stack just west of it.
  p.box(6.449, 20.504, -17.028, 81.753, 0.271, 0.481, 0x514b45);
  p.box(15.402, 20.191, -32.425, 0.452, 0.268, 27.591, slate);
  const a = 8.282,
    b = -17.497;
  p.box(a, 18.375, b, 4.136, 6.436, 3.771, red);
  if (f.dist < 172) for (let j = 0; j < 17; j++) p.box(a, 20.18 + j * 0.264, b, 4.175, 0.023, 3.808, 0xbc8f78);
  p.box(a, 24.468, b, 4.321, 0.32, 3.926, 0x9b5740);
  p.box(a, 24.782, b, 4.504, 0.346, 4.136, stone);
  for (const [x, z] of [
    [7.353, -18.385],
    [9.23, -18.385],
    [9.23, -16.622],
  ]) {
    p.box(x, 25.108, z, 1.492, 0.733, 1.372, 0x95806b);
    p.box(x, 25.79, z, 1.563, 0.157, 1.44, 0xac9b82);
    p.box(x, 25.944, z, 1.313, 0.017, 1.177, 0x342f2b);
  }
  // Small dark rectangle on the south-west pitch in all three aerials.
  // Its function isn't clear. Use just its sloping surface and two lips.
  const panel = pivot(p, 15.692, 1.259, Math.PI / 2);
  rail(panel, 10.085, 16.022, 14.432, 18.819, 0, 0.247, 8.893, 0x384047);
  for (const x of [-4.471, 4.471]) rail(panel, 10.085, 16.078, 14.432, 18.9, x, 0.271, 0.129, 0x68645c);
  panel.box(14.453, 18.253, 0, 0.179, 0.702, 9.11, slate);
  panel.box(10.127, 15.832, 0, 0.177, 0.291, 9.11, slate);
  if (f.dist < (f.mobile ? 68 : 122)) slates(p);
}

// Vary the color in staggered courses on the photographed street pitch.
// A single dark plane remains underneath at longer distances.
function slates(p) {
  const tints = [0x7a716b, 0x67615e, 0x736d63, 0x776865, 0x6b6c64, 0x6e6460, 0x776f6d];
  const h = (z) => 10.032 + ((1.259 - z) * 10.522) / 18.289;
  for (let j = 0; j < 29; j++) {
    const z = 1.259 - (j * 18.289) / 29,
      d = z - 18.289 / 29 + 0.047;
    for (let k = 0; k < 76; k++) {
      const at = -34.255 + (k - 0.5 * (j % 2)) * 1.101;
      const l = Math.max(-34.255, at + 0.014),
        r = Math.min(47.155, at + 1.079);
      if (l >= r || (l > 11.28 && r < 20 && j >= 16 && j < 22)) continue;
      const color = tints[(k * 37 + j * 13 + ((k * j + 3) % 17) + ((k * k + j * j) % 11)) % tints.length];
      p.form(
        [
          [l, h(z) + 0.168, z],
          [r, h(z) + 0.168, z],
          [r, h(d) + 0.136, d],
          [l, h(d) + 0.136, d],
        ],
        0,
        color,
        "plan",
      );
    }
  }
}
// End walls in the assessment are wood-shingled. The gable trim follows
// each of the three different measured roof sections. The attic vents
// and obscured window spacing are estimates.
function gable(f, p, ridge, left, right, high) {
  const at = (y) => [(ridge * (y - left)) / (high - left), f.w - ((f.w - ridge) * (y - right)) / (high - right)];
  const capColor = 0x764c3b;
  p.form(
    [
      [0, 9.795],
      [f.w, 9.795],
      [f.w, right],
      [ridge, high],
      [0, left],
    ],
    0.115,
    capColor,
  );
  const cut = (x, h) => rail(p, x, h - 0.093, ridge, high - 0.083, 0.192, 0.311, 0.461, 0x553832);
  cut(0, left);
  cut(f.w, right);
  p.box(f.w / 2, 9.652, 0.15, f.w + 0.114, 0.331, 0.345, paint);
  if (f.dist < 193)
    for (let j = 0; j < 24; j++) {
      const y = 9.965 + j * 0.458;
      if (y >= high - 0.39) break;
      const [l, r] = at(y);
      const a = Math.max(0, l),
        b = Math.min(f.w, r);
      p.box((a + b) / 2, y, 0.158, b - a, 0.037, 0.03, 0x59372b);
      if (f.fine)
        for (let x = ridge - 18.5 + (j % 2) * 0.47; x < b; x += 0.951) {
          const [u, v] = at(y + 0.462);
          if (x <= Math.max(0, u) || x >= v - 0.13) continue;
          p.box(x, y, 0.151, 0.021, 0.454, 0.013, 0x694235);
        }
    }
  p.box(ridge, 13.294, 0.256, 3.365, 3.927, 0.29, paint);
  p.box(ridge, 13.459, 0.416, 2.948, 3.556, 0.138, 0x282e28);
  p.box(ridge, 13.067, 0.329, 3.638, 0.237, 0.651, paint);
  for (let i = 0; i < 13; i++) p.box(ridge, 13.56 + i * 0.268, 0.507, 2.962, 0.158, 0.152, 0x365047);
}
function fascia(f, p, length = 0.407) {
  const w = f.w;
  p.box(w / 2, 9.56, length / 2, w + 0.191, 0.529, length, 0x4c342e);
  p.box(w / 2, 9.973, length - 0.061, w + 0.247, 0.119, 0.228, 0x423634);
}
function drop(f, p, x) {
  const foot = (f.rise?.(x, 0.343) ?? 0) + 0.41;
  p.column(x, foot, 0.347, 0.244, 9.774 - foot, 0x55382c);
  if (f.fine) for (const y of [1.187, 6.92]) p.box(x, y, 0.223, 0.337, 0.123, 0.566, 0x715248);
}
function draw(f, p) {
  const w = f.w,
    b = f.bearing;
  // The basement band continues down to the interpolated riverbank.
  if (w > 7 || (b < 120 && w > 6.4)) {
    p.box(w / 2, -3.238, 0.049, w + 0.046, 3.72, 0.124, 0x685447);
    p.box(w / 2, 0.319, 0.096, w + 0.084, 0.199, 0.17, 0x876b55);
  }
  if (f.front || (w > 20 && b > 223 && b < 275)) {
    fascia(f, p, 1.39);
    p.box(w / 2, 9.594, 0.624, w - 0.016, 0.094, 1.313, 0x60463b);
    if (!f.front) {
      door(f, p, 7.854, 0.862);
      windowFrame(f, p, 15.49, false);
      windowFrame(f, p, 23.316);
      power(f, p);
      return;
    }
    for (const [j, x] of [4.14, 11.895, 19.626, 27.392, 35.216, 43.087].entries())
      windowFrame(f, p, x, j === 0 || j === 3 || j === 5);
    drop(f, p, w - 0.487);
    roofWork(f, p);
    forecourt(f, p);
    postFence(f, p);
    tables(f, p);
    return;
  }
  if (b > 220 && b < 275) {
    porch(f, p);
    return;
  }
  if (w < 6.4) {
    // Boarded sides of the little porch.
    p.box(w / 2, -1.589, 0.056, w, 10.251, 0.148, green);
    if (f.dist < 138)
      for (let j = 0; j < 14; j++) p.box(((j + 0.5) * w) / 14, -1.316, 0.142, 0.036, 9.955, 0.035, edge);
    rail(p, 0, b > 300 ? 9.084 : 8.674, w, b > 300 ? 8.674 : 9.084, 0.111, 0.207, 0.492, edge);
    return;
  }
  if (b > 120 && b < 180 && w > 30) {
    gable(f, p, 17.03, 10.757, 10.032, 20.554);
    windowFrame(f, p, 5.267);
    windowFrame(f, p, 12.943, false);
    windowFrame(f, p, 29.914);
    // A return adjoins the paved end court. Keep its door at grade.
    const y = (f.rise?.(21.178, 1.5) ?? 0) + 0.463;
    door(f, p, 21.178, y, true);
    p.box(21.178, y - 0.418, 0.531, 4.723, 0.447, 1.052, stone);
    drop(f, p, 34.711);
  } else if (b > 300 && w > 30) {
    gable(f, p, 18.183, 10.032, 10.757, 20.554);
    for (const x of [4.872, 29.441]) windowFrame(f, p, x, false);
    drop(f, p, 0.613);
  } else if (w > 31) {
    gable(f, p, 17.152, 10.032, 10.032, 20.269);
    for (const x of [4.306, 12.66, 21.086, 29.391]) windowFrame(f, p, x, true, 4.478);
    drop(f, p, 33.409);
  } else if (w > 18) {
    fascia(f, p);
    for (const x of [4.016, 11.647, 19.345]) windowFrame(f, p, x, true, 4.478);
    drop(f, p, 22.279);
  } else {
    // Smaller utility additions by the back ridge.
    p.box(w / 2, f.h - 0.32, 0.136, w + 0.077, 0.334, 0.381, paint);
    if (b < 105 && w > 9) windowFrame(f, p, w / 2, false, 4.364, 2.991, 3.207);
    else if (b < 105 && w < 7) {
      p.box(w / 2, 3.935, 0.178, 2.194, 1.843, 0.37, reveal);
      for (let j = 0; j < 6; j++) p.box(w / 2, 4.013 + j * 0.266, 0.41, 2.067, 0.134, 0.162, 0x785745);
    }
  }
}
