// Building 501 between the Green and the west court. The porch has
// two narrow posts. The door is on the path facing Administration.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./admissions-roof.json" with { type: "json" };
import { approach, threshold } from "./admissions-walk.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";

export const admissions = {
  name: "Shady Hill School · Admissions",
  kind: "wood",
  tone: 0xb3b3ae,
  roof: 0x646468,
  floors: 1,
  bearing: 168.7451,
  frontWidth: 9.2253,
  minW: 3.45,
  minH: 3.24,
  groundSection: "piers",
  surveyBase: 11.1876,
  peak: 19.616,
  terrace: true,
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      fitted,
      [53, 98],
      [
        [0, -0.97, -12.484, 14.556],
        [6, 4.538, -16.457, 20.802],
        [9, 9.226, 0, 9.339],
        [14, 22.641, -34.528, 10.566],
        [16, 27.761, -28.894, 7.628],
        [21, 0.001, -5.392, 9.339],
        [37, 15.342, -48.368, 14.753],
        [42, 9.023, -83.94, 10.566],
        [46, -19.309, -35.676, 10.566],
        [52, 15.343, -27.136, 14.753],
      ],
    ),
  shapeNote:
    "The illustration seats the walls on the low path and fits the main roof to the 2021 laser survey. The gable under the tree is estimated from the 2018 aerial and laser returns. Geometry keeps the 2010 shell.",
  draw,
};
const trim = 0xc6c3b9,
  chalk = 0xd4d1c8,
  slate = 0x858681,
  dark = 0x61615d;
function eaves(p, a, b, y, depth = 1.066) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, y - 0.447, depth / 2, w + 1.918, 0.382, depth + 0.104, trim);
  p.box(x, y - 0.493, depth, w + 2.279, 0.461, 0.193, chalk);
  p.box(x, y - 0.064, depth, w + 2.324, 0.107, 0.235, slate);
}
function bank(f, p, x, y, w, h, cols = 2, rows = 2, z = 0.271, darkSash = false) {
  const tint = darkSash ? 0x6c6c65 : chalk;
  glazing(f, p, x, y, w, h, { cols, rows, tint, z, bar: 0.113 });
  p.box(x, y - 0.268, z - 0.039, w + 0.376, 0.163, 0.372, trim);
  if (rows === 4) p.box(x, y + h / 2 - 0.111, z + 0.06, w + 0.128, 0.212, 0.208, tint);
}
// The 2018 leaf-off aerial shows two narrow verges on the attachment
// under the tree. Follow the surveyed slopes, including the slight fall
// in the ridge. Only these six vertices were added above the flat roof.
function gable(p) {
  const [a, b, c, d, low, high] = fitted.vertices.slice(-6);
  const board = ([, x, z, h], [, u, v, y], width, depth, tint, lift = 0) => {
    const q = pivot(p, x, z, Math.atan2(z - v, u - x));
    rail(q, 0, h + lift, Math.hypot(u - x, v - z), y + lift, 0, width, depth, tint);
  };
  for (const [start, end] of [
    [a, b],
    [c, d],
    [a, high],
    [high, d],
    [b, low],
    [low, c],
  ]) {
    board(start, end, 0.311, 0.816, trim, -0.124);
    board(start, end, 0.169, 0.984, slate, 0.04);
  }
  board(high, low, 0.137, 0.306, dark, 0.052);
}

function porch(f, p) {
  gable(p);
  // The outer edge is open up to the beam, with a second pair of
  // gridded sash behind it. Keep the two flush walls beside the porch.
  const center = f.w / 2;
  f.recess = arcade(f, 8.738, [[-Infinity, Infinity, 5.425]]);
  p.box(center, 8.672, -2.406, f.w + 0.15, 0.324, 6.38, 0xb1aea4);
  p.box(center, 8.535, -0.19, f.w, 0.411, 0.451, trim);
  p.box(center, -1.376, -5.312, f.w, 10.119, 0.214, 0xaaa79e);
  for (const x of [0.407, f.w - 0.407]) {
    p.box(x, -1.568, -0.367, 0.286, 10.329, 0.301, chalk);
    p.box(x, 8.242, -0.367, 0.361, 0.381, 0.385, trim);
    p.box(x, -1.528, -0.367, 0.396, 1.47, 0.395, 0x928b81);
  }
  for (const x of [2.53, 6.656]) bank(f, p, x, 2.287, 3.723, 5.836, 4, 4, -5.031);
  p.box(center, -1.67, -2.51, f.w + 0.16, 0.927, 5.791, 0xa7a091);
  // The paired lights in the little hip face south, set just above
  // the two vents on the lower slopes.
  for (const x of [1.654, 5.734]) bank(f, p, x, 14.052, 3.756, 3.074, 1, 2, -12.221, true);
  p.box(3.669, 17.298, -12.083, 10.983, 0.315, 1.134, trim);
  p.box(3.669, 17.57, -12.201, 11.039, 0.167, 1.465, slate);
  for (const x of [-4.421, 13.244]) {
    const q = pivot(p, x, -10.621, Math.PI / 2);
    rail(q, -0.74, 12.605, 0.74, 13.342, 0, 0.336, 1.668, dark);
    rail(q, -0.83, 12.708, 0.83, 13.537, 0, 0.153, 1.882, 0xabadab);
  }
  p.apron(
    [
      [-13.55, -5.164],
      [-0.013, -5.164],
      [-0.013, -0.152],
      [-7.681, 0.14],
      [-12.621, -1.254],
    ],
    0xc2ac95,
    false,
    "bed",
  );
  p.apron(
    [
      [9.243, -5.241],
      [22.331, -5.241],
      [26.714, -10.185],
      [29.832, -9.321],
      [28.516, -6.451],
      [22, -1.527],
      [15.71, -0.578],
      [9.24, -0.05],
    ],
    0xbda994,
    false,
    "bed",
  );
}
function east(f, p) {
  const x = 15.883,
    y = threshold;
  approach(f, p);
  p.box(x, y - 0.068, 0.203, 5.955, 7.477, 0.352, slate);
  p.box(x, y + 0.072, 0.388, 3.633, 7.266, 0.132, 0x77776e);
  glazing(f, p, x, y + 0.82, 3.056, 6.161, { kind: 3, bar: 0.206, tint: trim, z: 0.561, transom: 1.035 });
  for (const d of [-1, 1]) {
    glazing(f, p, x + d * 2.376, y + 1.398, 0.761, 5.589, { tint: trim, z: 0.471, transom: 1.03 });
    p.box(x + d * 2.928, y, 0.36, 0.181, 7.52, 0.263, chalk);
  }
  p.box(x + 1.39, y + 2.724, 0.711, 0.166, 1.057, 0.159, 0xccc7b6);
  p.box(x, 9.298, 0.465, 6.422, 0.227, 0.927, trim);
  p.box(x + 0.278, 9.418, 0.813, 0.383, 0.215, 0.368, 0x96463a);
  // The planting strip bends around the southeast corner.
  p.apron(
    [
      [0.083, 0.13],
      [11.879, 0.13],
      [11.71, 4.328],
      [7.273, 5.331],
      [2.713, 4.121],
    ],
    0xbda994,
    false,
    "bed",
  );
}
function draw(f, p) {
  if (f.base) return;
  const { w, h, bearing: a } = f;
  const side = Math.abs(a - 78.75) < 1 || Math.abs(a - 258.75) < 1;
  if (side && w < 6) {
    f.omit = true;
    eaves(p, -0.03, w - 0.86, 9.327);
    p.box(w / 2, 8.589, 0, w + 0.246, 0.457, 0.229, trim);
    return;
  }
  if (f.front) {
    eaves(p, 0, w, 9.339);
    return porch(f, p);
  }
  const south = Math.abs(a - 168.74) < 1;
  const far = a > 286 && a < 290;
  // The north attachment runs obliquely toward the drive. Its back is
  // plain, with small high lights along the west face above the bank.
  const mainEast = side && a < 90 && w > 25;
  const mainWest = side && a > 240 && w > 25;
  if (mainEast) eaves(p, 0.037, 28.453, 10.323);
  else if (south && w > 12) {
    const east = w < 15.9;
    eaves(p, east ? 2.332 : 0, east ? w : w - 1.787, 10.352);
  } else if (mainWest) {
    const q = 0.412;
    p.box(w / 2, 9.634, 0.537, w + 1.965, 0.421, 1.266, trim, Math.atan2(q, w));
    p.box(w / 2, 10.01, 1.107, w + 2.145, 0.113, 0.233, slate, Math.atan2(q, w));
  } else eaves(p, 0, w, h - 0.033, h < 8 ? 0.864 : 0.651);
  const high = !far && a < 115 && a > 15 && Math.abs(a - 78.75) > 1;
  const bottom = h < 8 || high || far ? 2.589 : 1.253;
  p.box(w / 2, -2.696, 0.054, w, bottom + 2.696, 0.175, 0xa19e96);
  p.box(w / 2, bottom - 0.066, 0.155, w, 0.168, 0.228, trim);
  for (const x of [0.112, w - 0.112]) p.box(x, -2.32, 0.156, 0.193, h + 1.928, 0.219, trim);
  if (south && w > 12) {
    const center = w < 15.9 ? 9.033 : 6.954;
    for (const x of [center - 2.945, center + 2.945]) bank(f, p, x, 2.614, 5.541, 5.987, 6, 4);
  } else if (mainEast) east(f, p);
  else if (mainWest) {
    for (const x of [6.551, 12.186, 21.857]) bank(f, p, x, 3.369, 4.846, 5.026, 3, 3);
  } else if (a < 80 && w > 18) {
    for (const x of [3.456, 7.478, 11.517]) bank(f, p, x, 4.471, 3.521, 2.658, 2, 1, 0.247, true);
    p.box(1.343, 6.953, 0.167, 0.129, 1.491, 0.156, dark);
  } else if (far) {
    for (const x of [7.36, 14.13, 28.256, 40.461])
      bank(f, p, x, x < 18 ? 6.685 : 5.386, 4.436, x < 18 ? 2.226 : 3.426);
  } else if (high && w > 18) {
    for (const x of [4.723, 11.515]) bank(f, p, x, 6.167, 3.166, 2.611);
  }
}
