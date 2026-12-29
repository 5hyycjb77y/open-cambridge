// The smaller gable on 80-118. The first assessor photograph shows
// the larger two-storey building. The second faces this screened porch.
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { facing, light, letters } from "./joinery.mjs";

const white = 0xf4f2eb,
  cool = 0xd6d7d3,
  ledge = 0xb8b5ad,
  iron = 0x292622,
  brick = 0x764037,
  bronze = 0x9e7a44,
  coal = 0x343335,
  pine = 0x294135,
  leaf = 0xe4d8bb,
  inset = 0x847969;

export const webster = {
  663: {
    bearing: 293.46,
    kind: "wood",
    tone: 0xe2e1db,
    roof: coal,
    floors: 1,
    requiresTerrain: true,
    paint: gable,
    exteriorNote:
      "The second City assessor view shows 187 on a mailbox between the low paired lights. The screen, white siding, blinds and inset door follow that view. The small side light follows the 1964 Commission print. Its survival, the porch depth, ironwork and unseen sides are estimates. The larger building on this lot is separate.",
  },
};

function gable(f, p) {
  const w = f.w;
  if (!f.front) {
    // The 1964 print shows the first pane turning the corner. Its
    // sill and head line through with those on the end. The rest
    // of the street wall is a continuous stretch of siding.
    if (facing(f, 203.46, 0.15)) {
      light(f, p, 3.294, 3.677, 3.437, 4.627, { kind: 0, frame: white, z: 0.171, cols: 2 });
      p.box(3.294, 3.7, 0.224, 3.374, 1.982, 0.047, pine);
      p.box(3.294, 3.573, 0.236, 3.626, 0.098, 0.218, brick);
      if (f.fine) p.box(5.667, 0.514, 0.067, 0.211, 12.278, 0.148, cool);
    }
    if (facing(f, 113.46)) {
      if (f.fine) rake(p, w, w - 11.19);
      return true;
    }
    p.box(w / 2, 12.75, 0.07, w, 0.32, 0.35, cool);
    p.box(w / 2, 0.15, 0.014, w, 0.52, 0.058, coal);
    if (f.fine) for (const x of [0.14, w - 0.14]) p.box(x, 0.59, 0.053, 0.28, 12.17, 0.13, white);
    return true;
  }
  f.recess = arcade(f, 8.63, [
    [-Infinity, 7.27, 0],
    [7.27, 14.48, 4.03],
    [14.48, Infinity, 0],
  ]);
  rake(p, w, 11.19);
  for (const [x, span, sash, width, well, small] of [
    [3.635, 7.27, 4.21, 5.85, 3.89, 2.34],
    [18.18, w - 14.48, 17.49, 5.73, 17.9, 2.23],
  ]) {
    p.box(x, 0.13, 0.016, span, 0.54, 0.057, coal);
    light(f, p, sash, 3.57, width, 4.68, { kind: 0, cols: 2, frame: white, z: 0.17 });
    light(f, p, well, 1.08, small, 1.03, { kind: 0, cols: 2, frame: cool, z: 0.14 });
    // A continuous dark lower screen beneath each half-drawn blind.
    p.box(sash, 3.595, 0.221, width - 0.047, 2.055, 0.04, pine);
    p.box(sash, 3.456, 0.231, width + 0.2, 0.105, 0.208, brick);
    if (f.fine) {
      p.box(well, 0.912, 0.129, small + 0.4, 0.144, 0.291, ledge);
      for (const dx of [-0.25, 0.25]) {
        p.box(sash + width * dx, 7.51, 0.214, width / 2 - 0.14, 0.657, 0.052, cool);
        for (let i = 0; i < 5; i++)
          p.box(sash + width * dx, 7.534 + i * 0.137, 0.252, width / 2 - 0.15, 0.026, 0.03, ledge);
      }
    }
  }
  for (const x of [0.192, 7.12, 14.63, w - 0.192])
    p.box(x, 0.48, 0.072, 0.307, x < 1 || x > w - 1 ? 12.73 : 8.1, 0.18, white);
  p.box(10.916, 8.556, 0.105, 20.72, 0.17, 0.22, cool);
  p.box(10.912, 9.06, 0.08, 2.15, 2.16, 0.22, ledge);
  for (let i = 0; i < 6; i++) p.box(10.912, 9.1 + i * 0.358, 0.206, 2.09, 0.227, 0.133, white);
  for (const x of [9.831, 11.993]) p.box(x, 9.034, 0.171, 0.071, 2.254, 0.14, white);
  porch(f, p);
  // The edge of the mapped sidewalk runs from (1.3,12.9) to
  // (20.9,-.7). Follow the angle at both ends of the entrance walk.
  p.apron(
    [
      [7.045, 0.854],
      [14.702, 0.854],
      [14.702, 3.64],
      [7.045, 8.95],
    ],
    0xbab3a9,
  );
  return true;
}

function rake(p, w, ridge) {
  // The tile has a seven-foot rise. Run both sloping bargeboards
  // to its actual apex. The two sides are slightly different lengths.
  for (const [rise, h, d, color] of [
    [0.29, 0.227, 0.7, coal],
    [0.094, 0.68, 0.614, white],
    [-0.58, 0.112, 0.442, ledge],
  ]) {
    rail(p, -0.26, 12.88 + rise, ridge, 20.05 + rise, 0.133, h, d, color);
    rail(p, ridge, 20.05 + rise, w + 0.26, 12.86 + rise, 0.133, h, d, color);
  }
  p.box(w / 2, 12.4, 0.193, w - 0.76, 0.242, 0.434, white);
  for (const x of [0.51, w - 0.51]) p.box(x, 12.016, 0.22, 0.315, 0.614, 0.393, cool);
}
function porch(f, p) {
  const mid = 10.875,
    span = 7.21,
    depth = 4.03;
  const foot = ground(f, mid, 1.2),
    floor = foot + 0.83;
  p.box(mid, foot - 0.31, -1.952, span, 0.31 + 0.83, 4.176, 0x89857a);
  p.box(mid, foot - 0.2, 0.66, span + 0.72, 0.61, 1.23, 0x938f86);
  p.box(mid, floor - 0.145, 0.152, span, 0.14, 0.17, brick);
  p.box(mid, 8.521, -2.01, span, 0.138, depth, cool);
  for (const side of [-1, 1]) {
    const a = mid + (side * span) / 2;
    p.box(a, floor - 0.011, -depth / 2, 0.132, 8.564 - floor, depth, white);
    p.box(a - side * 0.082, floor, -depth / 2, 0.102, 2.14, depth, brick);
    p.box(a - side * 0.124, floor + 2.134, -depth / 2, 0.16, 0.158, depth, cool);
    if (side < 0) p.glass(a + 0.089, floor + 2.317, -1.97, 3.784, 4.19, 0, 0.4, Math.PI / 2);
    if (f.fine) {
      const edge = pivot(p, a, 0, (side * Math.PI) / 2);
      for (let i = 1; i < 8; i++)
        edge.box((depth * side) / 2, floor + i * 0.261, 0.139, depth, 0.022, 0.026, ledge);
    }
  }
  // The mail slot and leaf sit on different planes. The solid back
  // door has a high half light. Its handle can be seen through the gate.
  const x = 10.71,
    y = floor + 0.124;
  p.box(x, floor, -3.73, 3.49, 0.143, 0.638, coal);
  p.box(x, y, -3.927, 3.015, 7.062, 0.238, leaf);
  p.glass(x, floor + 3.547, -3.781, 2.271, 2.95, 3, 0.723);
  for (const side of [-1, 1]) {
    p.box(x + side * 1.59, floor, -3.788, 0.2, 7.328, 0.253, white);
    p.box(x + side * 0.635, y + 0.723, -3.776, 0.94, 1.692, 0.07, inset);
    p.box(x + side * 0.635, y + 0.794, -3.709, 0.847, 1.56, 0.077, leaf);
  }
  p.box(x, y + 7.026, -3.77, 3.38, 0.178, 0.264, white);
  p.box(x, y + 0.063, -3.743, 2.95, 0.56, 0.083, bronze);
  p.box(x + 1.21, y + 2.99, -3.643, 0.187, 0.38, 0.244, bronze);
  p.box(8.155, floor, -3.94, 1.64, 2.237, 0.23, brick);
  light(f, p, 8.155, floor + 2.317, 1.52, 4.19, { kind: 0, frame: creamTrim, z: -3.755 });
  screen(f, p, floor);
}

const creamTrim = 0xdcd1b8;
function screen(f, p, floor) {
  const bottom = floor + 0.068,
    top = 8.529;
  for (const x of [7.341, 9.417, 12.318, 14.408]) p.box(x, bottom, 0.012, 0.118, top - bottom, 0.148, iron);
  for (const y of [bottom, 4.718, top - 0.093]) p.box(10.874, y, 0.041, 7.032, 0.067, 0.087, iron);
  if (!f.fine) return;
  for (const x of [7.86, 8.38, 8.899, 9.929, 10.39, 10.86, 11.334, 11.818, 12.838, 13.357, 13.874])
    p.box(x, bottom, 0.021, 0.046, top - bottom, 0.053, iron);
  for (const [x, y] of [
    [8.366, 6.516],
    [10.859, 6.516],
    [13.356, 6.516],
    [10.859, 2.991],
  ]) {
    for (const side of [-1, 1]) {
      rail(p, x, y - 0.578, x + side * 0.311, y, 0.089, 0.042, 0.041, iron);
      rail(p, x + side * 0.311, y, x, y + 0.578, 0.089, 0.042, 0.041, iron);
      p.box(x + side * 0.31, y - 0.061, 0.1, 0.117, 0.115, 0.084, iron);
    }
  }
  p.box(12.24, 4.145, 0.094, 0.281, 0.723, 0.184, iron);
  p.box(12.091, 4.388, 0.215, 0.337, 0.098, 0.115, ledge);
  p.box(8.369, 3.56, 0.209, 0.968, 1.082, 0.348, iron);
  letters(f, p, 8.369, 4.225, 0.398, 0.675, 0.29, "187", coal, leaf);
  p.box(8.369, 3.843, 0.407, 0.5, 0.132, 0.069, bronze);
}
