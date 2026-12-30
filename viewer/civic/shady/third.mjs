// 502, the two wings around the Grade III boat and first-grade courtyard.
import { sectionShell } from "../survey-section.mjs";
import fitted from "./third-roof.json" with { type: "json" };
import { glazing } from "../glazing.mjs";
import { boat } from "./boat.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { rail } from "../../district-stonework.mjs";
import { shingles } from "./shallow-roofs.mjs";
export const third = {
  name: "Shady Hill School · Grades III and I",
  kind: "wood",
  tone: 0xb0ada9,
  roof: 0x636460,
  bearing: 348.0893,
  frontWidth: 40.011,
  floors: 1,
  minW: 2.63,
  minH: 2.03,
  groundSection: "piers",
  surveyBase: 12.0078,
  peak: 18.35,
  terrace: true,
  seams: true,
  displayShape: (model, size) =>
    sectionShell(
      model,
      size,
      fitted,
      [83, 156],
      [
        [0, 38.7, 0.027, 12.355],
        [1, 38.706, -27.087, 12.355],
        [2, 25.23, -13.062, 19.555],
        [4, -45.761, -15.59, 18.785],
        [6, -26.605, 2.232, 15.092],
        [8, -26.607, 8.598, 16.955],
        [11, -20.31, 8.6, 16.955],
        [14, -32.018, -32.983, 11.35],
        [19, -29.067, -39.072, 11.35],
        [24, -32.015, -46.5, 11.35],
        [26, -32.006, -75.495, 11.35],
        [30, -39.601, -77.73, 11.35],
        [36, -59.604, -75.503, 11.35],
        [38, -59.619, -22.146, 11.35],
        [41, -52.287, -5.637, 14.794],
        [45, -57.722, -5.639, 12.414],
        [49, -59.625, -0.001, 11.582],
        [51, -59.632, 26.118, 11.582],
        [53, -45.772, 26.122, 17.65],
        [54, -33.217, 26.126, 11.105],
        [58, -0.006, 20.704, 11.105],
        [60, 0.0, 0.016, 12.355],
        [65, 23.529, -27.091, 12.355],
        [66, 23.525, -13.062, 19.555],
        [72, -4.793, -36.261, 13.448],
        [74, -8.953, -36.262, 14.771],
        [78, -35.895, -32.984, 13.448],
        [79, -45.748, -62.377, 18.785],
        [82, -45.762, -9.62, 17.65],
      ],
    ),
  shapeNote:
    "The 2021 survey shows a continuous slope under an earlier roof box. Geometry shows the original roof and keeps the box.",
  draw,
};
const chalk = 0xdad6ce,
  paint = 0xc0bdb7,
  slate = 0x66635e,
  sash = 0x484845,
  blue = 0x275786,
  ash = 0xada7a1;

function group(f, p, x, n, y, h, w = 2.42, transom = 0) {
  const span = w * n;
  for (let i = 0; i < n; i++) {
    const a = x + (i - (n - 1) * 0.5) * w;
    glazing(f, p, a, y, w - 0.28, h, { z: 0.173, bar: 0.128, tint: sash, transom });
    if (i > 0) p.box(a - w / 2, y - 0.157, 0.167, 0.118, h + 0.303, 0.205, paint);
  }
  p.box(x, y - 0.237, 0.157, span + 0.322, 0.148, 0.407, chalk);
  p.box(x, y + h + 0.114, 0.137, span + 0.304, 0.14, 0.262, paint);
  for (const s of [-1, 1]) p.box(x + s * (span / 2 + 0.043), y - 0.231, 0.112, 0.135, h + 0.458, 0.26, paint);
}
function door(f, p, x, y, solid = false, d = 0, side = -1) {
  const color = solid ? blue : 0x7d5942;
  p.box(x, y, d + 0.081, 3.173, 6.895, 0.226, color);
  if (!solid) {
    glazing(f, p, x, y + 2.141, 2.45, 4.092, { z: d + 0.269, kind: 3, tint: sash, transom: 0.936 });
    p.box(x, y + 0.252, d + 0.182, 2.55, 1.428, 0.121, 0x976d54);
  }
  for (const s of [-1, 1]) p.box(x + s * 1.676, y - 0.059, d + 0.154, 0.191, 7.138, 0.325, chalk);
  p.box(x, y + 6.87, d + 0.154, 3.546, 0.178, 0.296, chalk);
  p.box(x, y, d + 0.256, 3.51, 0.11, 0.666, paint);
  p.box(x + side * 1.28, y + 2.68, d + 0.315, 0.121, 0.571, 0.19, 0xbcbcb9);
  if (f.fine) {
    p.box(x + side * 1.126, y + 3.016, d + 0.407, 0.373, 0.074, 0.077, sash);
    p.box(x, y + 0.106, d + 0.197, 2.93, 0.272, 0.057, solid ? 0x315072 : 0x70543c);
  }
}
function eave(f, p) {
  const { w, h } = f;
  p.box(w / 2, h - 0.415, 0.382, w + 0.799, 0.278, 0.916, paint);
  p.box(w / 2, h - 0.162, 0.424, w + 1.056, 0.173, 0.947, chalk);
  p.box(w / 2, h - 0.035, 0.451, w + 1.14, 0.109, 1.047, slate);
}
function parking(f, p) {
  // Three blue leaves, the small high pair over the bench, and
  // the different pair of tall lights at the inside corner.
  if (f.front) {
    shingles(f, p);
    boat(f, p);
    door(f, p, 4.526, 2.17, true, 0.015, 1);
    group(f, p, 11.683, 2, 6.184, 2.272, 2.364);
    group(f, p, 27.244, 3, 3.79, 4.772, 2.666, 1.446);
    group(f, p, 36.436, 2, 4.694, 3.851, 2.373);
    p.box(7.396, 3.21, 0.163, 0.438, 0.494, 0.164, paint);
    return;
  }
  const w = f.w;
  if (w > 31) {
    // Glazing under the long roof on the ramp. The lower
    // screen is solid with a grille set into the boat end.
    group(f, p, 14.306, 4, 3.457, 5.59, 2.51);
    group(f, p, 23.438, 3, 6.818, 2.115, 2.212);
    door(f, p, 29.019, 2.17);
    p.box(23.306, 2.121, 0.262, 8.143, 4.326, 0.338, 0x96918b);
    p.box(23.306, 6.372, 0.283, 8.276, 0.169, 0.443, ash);
    p.box(24.53, 3.714, 0.431, 2.236, 0.761, 0.111, sash);
    for (let j = 0; j < 5; j++) p.box(24.53, 3.77 + j * 0.137, 0.505, 2.293, 0.04, 0.078, chalk);
    p.box(20.256, 9.02, 1.184, 23.418, 0.298, 2.411, paint);
    p.box(20.256, 9.293, 1.226, 23.46, 0.195, 2.558, slate);
    for (const x of [8.953, 19.182, 27.28, 31.642]) {
      const y = x <= 9 ? 1.422 : x <= 20 ? 1.848 : 2.163;
      p.box(x, y, 2.174, 0.209, 9.063 - y, 0.218, chalk);
    }
    return;
  }
  if (w > 27) {
    group(f, p, 2.25, 1, 3.551, 4.063, 2.184);
    p.box(14.043, 11.68, 0.156, 3.492, 1.926, 0.173, slate);
    for (let j = 0; j < 8; j++) p.box(14.043, 11.733 + j * 0.227, 0.304, 3.528, 0.103, 0.186, ash);
    for (const side of [-1, 1]) rail(p, 14.03 + side * 14.288, 9.681, 14.03, 16.472, 0.383, 0.313, 0.921, paint);
  }
}
function westDoor(f, p) {
  const x = 13.582,
    r = 3.975,
    h = 12.995,
    y = 1.634,
    l = 10.769,
    porch = 1.008,
    toe = 4.854,
    grade = (f.rise?.(x, toe) ?? 0) + 0.378;
  // A short gable crosses the end of the hip. Its two outside
  // returns are beyond the old roof mesh and inside the plan.
  for (const s of [-1, 1]) {
    const end = x + s * r;
    p.form(
      [
        [x, h, -3.68],
        [end, l, -1.421],
        [end, l, 4.089],
        [x, h, 4.089],
      ],
      0,
      slate,
      "plan",
    );
    rail(p, x, h - 0.13, end, l - 0.13, 4.069, 0.296, 0.258, chalk);
    p.box(end - s * 0.285, y - 0.068, 3.49, 0.338, l - y, 0.341, paint);
    p.box(end - s * 0.285, y - 0.513, 3.49, 0.475, 0.711, 0.473, ash);
    p.box(end - s * 0.182, l - 0.448, 1.852, 0.398, 0.393, 4.305, paint);
  }
  p.form(
    [
      [x - r, l],
      [x, h],
      [x + r, l],
    ],
    3.951,
    0xb7b4ab,
  );
  p.box(x, l - 0.533, 3.834, 2 * r, 0.543, 0.338, paint);
  p.box(x, l - 0.439, 1.84, 2 * r, 0.196, 4.086, ash);
  door(f, p, x, y);
  group(f, p, 4.382, 2, 4.071, 4.697, 2.382, 1.433);
  group(f, p, 22.58, 2, 4.065, 4.703, 2.382, 1.433);
  p.box(x, y - 0.754, porch / 2, 7.93, 0.754, porch, ash);
  const level = (d) => y + (grade - y) * Math.max(0, (d - porch) / (toe - porch));
  for (let i = 0; i < 3; i++) {
    const tread = (toe - porch) / 3,
      mid = porch + (i + 0.5) * tread,
      top = level(mid);
    p.box(x, top - 0.917, mid, 7.93, 0.912, tread, 0xb7b3ad);
    p.box(x, top - 0.113, mid + tread / 2, 7.991, 0.112, 0.235, paint);
  }
  // The City footprint includes these steps. Keep the existing approach limit.
  p.apron(
    [
      [x - r, 4.13],
      [x + r, 4.13],
      [x + r, 8.12],
      [x - r, 8.12],
    ],
    0xdad7d2,
  );
}
// One short spur off path 224 splits under the trees. Both door
// levels meet it above the coarse terrain, on a slight crossfall.
function court(f, p) {
  const center = f.w / 2,
    start = -9.15,
    middle = 1.65,
    end = 24.316,
    north = 3.721,
    south = 8.582,
    level = (f.rise?.(start, 6.198) ?? 0) + 0.377,
    height = (x) =>
      !f.rise
        ? level
        : x < middle
          ? level + ((0.181 - level) * (x - start)) / (middle - start)
          : 0.181 + (0.195 * (x - middle)) / (end - middle);
  for (const [l, r] of [
    [start, middle],
    [middle, end],
  ]) {
    const a = height(l),
      b = height(r);
    p.form(
      [
        [l, a, north],
        [r, b, north],
        [r, b, south],
        [l, a, south],
      ],
      0,
      0xbeb9b0,
      "plan",
    );
    for (const z of [north, south])
      p.form(
        [
          [l, a, z],
          [r, b, z],
          [r, b - 2.026, z],
          [l, a - 2.026, z],
        ],
        0,
        0x938f86,
      );
    if (f.fine)
      for (let x = l + 0.692; x < r; x += 4.352)
        p.box(x, height(x) - 0.026, (south + north) / 2, 0.031, 0.037, south - north, ash);
  }
  const lip = 1.08,
    floor = 0.642,
    y = f.rise ? 0.241 : level,
    width = 5.517;
  f.walkLevel = (x, d) => {
    if (x < start || x > end) return;
    if (d >= north && d <= south) return height(x);
    if (Math.abs(x - center) <= width / 2 && d >= -1.185 && d < north)
      return floor + (height(x) - floor) * Math.max(0, (d - lip) / (north - lip));
  };
  f.recess = arcade(f, 9.378, [
    [-Infinity, center - 3.176, 0],
    [center - 3.176, center + 3.176, 1.251],
    [center + 3.176, Infinity, 0],
  ]);
  for (const s of [-1, 1]) {
    const x = center + s * 3.171;
    p.box(x, floor - 0.833, -0.567, 0.326, 9.681, 1.407, ash);
    glazing(f, p, center + s * 2.296, 1.883, 0.862, 5.285, { z: -1.022, tint: sash });
    rail(p, center, 13.433, center + s * 4.762, 11.941, 0.245, 0.299, 0.659, paint);
  }
  p.box(center, 9.166, -0.436, 6.503, 0.256, 1.657, paint);
  p.box(center, 9.323, 0.203, 6.798, 0.211, 0.502, slate);
  door(f, p, center, floor, false, -1.247);
  p.box(center, floor - 2.213, (-1.26 + lip) / 2, 6.343, 2.213, lip + 1.26, 0xbeb9b0);
  p.box(center, y - 1.879, (north + lip) / 2, width, 1.891, north - lip, 0xaba69c);
  p.box(center, floor - 0.111, lip, width + 0.171, 0.11, 0.18, paint);
}
function east(f, p) {
  if (f.w > 50) {
    for (const [x, n, y] of [
      [6.213, 3, 1.592],
      [18.153, 3, 1.588],
      [35.3, 2, 2.019],
      [45.604, 3, 2.071],
    ])
      group(f, p, x, n, y, 4.724, 2.347, 1.266);
  } else if (f.w > 25) {
    group(f, p, 6.683, 3, 3.36, 4.829, 2.32, 1.292);
    group(f, p, 18.612, 3, 3.359, 4.837, 2.35, 1.299);
  } else if (f.w > 16) {
    // The short service recess has two walls in the city layer.
    group(f, p, 7.743, 2, 7.174, 2.416, 2.221);
  }
}
function draw(f, p) {
  const { w, h, bearing: a } = f,
    x = w / 2;
  if (f.base > 1) return;
  const north = a > 345,
    west = a > 255 && a < 262,
    south = a > 166 && a < 171;
  eave(f, p);
  if (north) parking(f, p);
  else if (west) {
    if (w > 28) {
      group(f, p, 7.116, 3, 2.1, 4.694, 2.532, 1.312);
      group(f, p, 21.643, 4, 1.835, 4.708, 2.491, 1.312);
    } else if (w > 26) westDoor(f, p);
    else if (w > 20) {
      for (const k of [4.532, 9.516]) door(f, p, k, 2.17, true);
      group(f, p, 16.137, 2, 3.661, 5.327, 2.286);
      for (const i of [2.489, 7.014, 11.932, 19.754]) p.box(i, 2.168, 0.088, 0.237, h - 2.417, 0.212, paint);
    } else if (w > 7) {
      door(f, p, x, 0.39);
      p.box(x, 0.177, 0.253, 5.12, 0.214, 0.656, paint);
      for (const side of [-1, 1]) {
        glazing(f, p, x + side * 2.569, 1.931, 1.037, 5.053, { tint: sash });
        rail(p, x, 10.587, x + side * (x + 0.226), 9.044, 0.216, 0.232, 0.695, paint);
      }
    } else if (w > 5.4 && w < 5.5) door(f, p, x, 1.436);
  } else if (south) {
    if (w > 28) {
      group(f, p, 6.13, 3, 3.117, 5.748, 2.531, 1.664);
      group(f, p, 19.614, 4, 3.074, 5.737, 2.547, 1.653);
    } else if (w > 17) {
      group(f, p, 6.291, 3, 3.111, 5.629, 2.62, 1.627);
      group(f, p, 14.592, 2, 3.117, 5.621, 2.356, 1.632);
    } else if (w > 14) group(f, p, x, 3, 3.292, 5.542, 2.49, 1.67);
    else if (w > 11) group(f, p, x, 4, 2.088, 4.891, 2.487, 1.422);
    else if (w > 9) court(f, p);
    else if (w > 6) group(f, p, x, 1, 2.12, 4.827, 2.514, 1.425);
  } else if (a > 76 && a < 81) east(f, p);
  else if (w > 2.64) glazing(f, p, x, 2.075, 1.733, 4.819, { tint: sash, transom: 1.384 });
}
