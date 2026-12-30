// Boston & Maine, 1930–31. The track windows and buttressing follow the
// west photographs. For the opposite side see the Draw One survey, figs.
// 11–12, and the south bay and east elevation in the survey presentation.
import roof from "./tower-a-roof.json" with { type: "json" };
import { sectionShell } from "./survey-section.mjs";
import { seamedPlane } from "./standing-seams.mjs";
import { arcade } from "../shopfronts/arcade.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";

export const towerA = {
  name: "North Station · Signal Tower A",
  kind: "brick",
  tone: 0x72403a,
  roof: 0x534e4a,
  floors: 2,
  bearing: 233.2467,
  frontWidth: 40.9699,
  minW: 3,
  minH: 3,
  seams: true,
  // Look across the perimeter fence from the North Bank path. The nearest
  // street graph node alone is too far away to see the signal tower.
  courtView: [12441.73, -2978.2, 12518.62, -2998.99],
  shapeNote:
    "The west inscription, five-sided end bays and temporary timber braces follow the historic survey and Historic Boston photographs. The stepped parapet and copper return follow the laser profiles. The drawing represents the photographed tower before bridge work. Obscured glazing and door depths are estimated.",
  displayShape: (shape, size) =>
    sectionShell(
      shape,
      size,
      roof,
      [48, 88],
      [
        [0, 0, -25.183, 27.907],
        [1, 0.397, -25.183, 22.807],
        [2, 0, -25.183, -0.025],
        [9, 0, 0, 27.907],
        [12, 68.218, 0.002, 27.907],
        [16, 68.218, 0.002, 29.407],
        [20, 1.117, -1.132, 27.907],
        [22, 1.117, -1.132, 29.407],
        [25, 67.078, -24.132, 27.907],
        [28, 73.886, -2.892, 27.007],
        [32, 77.052, -15.442, 27.007],
        [38, -9.061, -15.942, 26.857],
        [42, -5.203, -3.067, 26.857],
        [44, 67.717, -36.688, 18.007],
        [47, 0.398, -36.69, -0.025],
      ],
    ),
  draw,
};
const copper = 0x608b79,
  lit = 0x86a899,
  seam = 0x3c6358,
  stone = 0xa79883,
  cream = 0xb6aa96,
  footing = 0x888075,
  sash = 0x352f2a,
  steel = 0x4c4943,
  terra = 0x764237,
  key = 0xbc976e,
  board = 0x50413a,
  plank = 0x716459;

const upper = [
  [2.44, 13.88],
  [15.59, 26.7],
  [28.63, 39.74],
  [41.56, 52.66],
  [54.45, 65.69],
];
const lower = [
  [6.84, 9.94],
  [32.62, 35.71],
  [58.49, 61.94],
];

// Vertically set brick across the lintels and blind panels.
function soldiers(f, p, l, r, y, h) {
  p.box((l + r) / 2, y, 0.044, r - l, h, 0.115, 0x683d31);
  if (!f.fine) return;
  const n = Math.round((r - l) / 0.307),
    step = (r - l) / n;
  for (let j = 0; j < n; j++) {
    p.box(
      l + (j + 0.5) * step,
      y + 0.021,
      0.121,
      step - 0.038,
      h - 0.038,
      0.072,
      [terra, 0x754335, 0x8d5344, 0x81463b, 0x794035][j % 5],
    );
  }
}
function carved(p) {
  const c = 34.12;
  p.box(c, 24.686, 0.099, 20.42, 3.708, 0.318, cream);
  for (const s of [-1, 1]) {
    p.box(c + s * 10.68, 25.108, 0.094, 1.016, 2.837, 0.296, cream);
    p.box(c + s * 11.64, 25.809, 0.089, 0.97, 1.403, 0.274, cream);
    p.box(c + s * 4.913, 24.686, 0.259, 0.042, 3.689, 0.034, stone);
  }
  p.box(c, 24.637, 0.087, 20.675, 0.104, 0.265, stone);
  p.sign(c, 26.636, 0.302, 18.925, 1.426, "BOSTON AND MAINE RAILROAD", null, 0x514942, 0, false, 0);
  p.sign(c, 24.913, 0.305, 15.92, 1.79, "SIGNAL TOWER A", null, 0x534a42, 0, false, 0);
}
function cooler(p, x, y, z, w, h) {
  p.box(x, y, z, w, h, 0.852, 0x9d9d91);
  p.box(x, y + 0.14, z + 0.443, w - 0.274, h - 0.296, 0.065, steel);
  for (let j = 1; j < 5; j++) p.box(x, y + (j * h) / 5, z + 0.516, w - 0.246, 0.066, 0.125, 0x7c807e);
  p.box(x, y + 0.079, z + 0.517, 0.107, h - 0.109, 0.137, 0xb1aea4);
}
function reveal(p, l, r, b, t) {
  p.box((l + r) / 2, b, -0.409, r - l, t - b, 0.122, 0x292621);
  for (const a of [l, r]) p.box(a, b, -0.206, 0.133, t - b, 0.465, sash);
  p.box((l + r) / 2, t - 0.087, -0.19, r - l + 0.119, 0.137, 0.43, sash);
  p.box((l + r) / 2, b - 0.076, -0.094, r - l + 0.234, 0.164, 0.637, 0x5f493d);
}
function westLights(f, p) {
  // The recessed triplets alternate with brick piers. Some of the old
  // sash has been boarded, and two shorter white inserts share the last bay.
  for (const [i, [l, r]] of upper.entries()) {
    const step = (r - l) / 3;
    reveal(p, l, r, 16.05, 22.418);
    for (let j = 0; j < 3; j++) {
      const x = l + (j + 0.5) * step,
        small = i === 4 && j > 0;
      if (j) p.box(l + j * step, 16.05, -0.11, 0.294, 6.368, 0.235, board);
      if ((i === 0 && j === 1) || (i === 4 && j === 0)) {
        p.box(x, 16.138, -0.235, step - 0.21, 6.13, 0.197, i === 0 ? board : 0x3a3531);
        if (i === 4) cooler(p, x, 16.408, 0.194, 2.534, 1.579);
        else if (f.fine) p.box(x, 16.241, -0.127, 0.043, 5.93, 0.049, sash);
        continue;
      }
      const sill = small ? 16.533 : 16.238,
        top = small ? 20.626 : 22.151;
      glazing(f, p, x, sill, small ? 2.488 : step - 0.487, top - sill, {
        z: -0.117,
        tint: small ? 0xadafa8 : sash,
        transom: (top - sill) * 0.483,
        kind: (i + j) % 2 ? 2 : 4,
        bar: 0.144,
      });
      if (small) p.box(x, 20.854, -0.208, step - 0.264, 1.412, 0.213, 0x453c37);
      if (i === 0 && j === 0) p.box(x, 19.986, -0.014, step - 0.382, 2.212, 0.119, board);
      if (i === 1 && j === 0)
        p.form(
          [
            [x - 1.449, 22.216],
            [x + 1.427, 22.216],
            [x + 1.427, 20.775],
            [x, 21.908],
            [x - 1.449, 20.776],
          ],
          0.01,
          0x653c2a,
        );
    }
  }
  soldiers(f, p, 1.023, f.w - 1.023, 22.448, 0.721);
}
// The three lower lights lead the two blind panels by an equal half bay.
function single(f, p, l, r) {
  const x = (l + r) / 2;
  soldiers(f, p, l - 0.31, r + 0.31, 10.107, 0.701);
  p.box(x, 3.191, 0.148, r - l + 0.645, 0.649, 0.621, stone);
  glazing(f, p, x, 3.954, r - l, 5.976, { z: 0.142, tint: sash, kind: 4, bar: 0.159, transom: 3.012 });
  if (!f.fine) return;
  for (const y of [3.948, 5.497, 6.724]) p.box(x, y, 0.407, r - l + 0.277, 0.087, 0.134, steel);
  for (let a = l + 0.068; a < r; a += 0.217) p.box(a, 3.914, 0.397, 0.052, 2.799, 0.081, steel);
}
function panels(f, p) {
  for (const [l, r] of lower) single(f, p, l, r);
  for (const [l, r] of [
    [15.41, 26.32],
    [41.79, 52.45],
  ]) {
    for (const s of [l, r]) p.box(s, 3.84, 0.065, 0.207, 6.343, 0.172, 0x623c31);
    for (const y of [3.214, 10.106]) {
      soldiers(f, p, l, r, y, 0.693);
      for (const s of [l, r]) p.box(s, y, 0.124, 0.711, 0.73, 0.249, key);
    }
  }
  cooler(p, 52.093, 4.66, 0.476, 2.706, 1.826);
}

// The supports lean from the track apron into the upper band. Brace
// lengths are measured in the plane normal to the brickwork.
function shoring(f, p) {
  const x1 = 32.476,
    x2 = 36.634,
    c = (x1 + x2) / 2;
  p.box(c, 23.436, 0.587, 6.422, 0.714, 0.746, plank);
  p.box(c, 0.232, 10.189, 6.57, 0.863, 1.496, 0x584e40);
  for (const x of [x1, x2]) {
    const q = pivot(p, x, 0, -Math.PI / 2);
    rail(q, 0.835, 23.767, 10.242, 0.877, 0, 0.828, 0.872, 0x80786b);
    p.box(x, 23.609, 0.991, 0.876, 0.685, 0.898, 0x766c5e);
    if (f.fine)
      for (const side of [-0.382, 0.383]) rail(q, 1.29, 23.22, 10.093, 1.453, side, 0.137, 0.122, 0x6f685f);
  }
  for (const y of [4.83, 9.574, 13.84, 18.769]) {
    const z = 0.835 + ((23.767 - y) * 9.407) / 22.89 + 0.521;
    p.box(c, y, z, 6.819, 0.284, 0.184, 0x504943);
    if (f.fine) for (const x of [x1, x2]) p.box(x, y + 0.059, z + 0.121, 0.154, 0.132, 0.118, 0x928877);
  }
  // Staggered concrete barriers in front of the temporary shoring.
  for (const [a, b] of [
    [18.87, 30.618],
    [31.41, 42.84],
  ]) {
    const q = pivot(p, a, 13.914 - (a - 18.87) * 0.085, 0.091);
    q.box((b - a) / 2, 0.182, 0, b - a, 0.896, 1.572, footing);
    q.box((b - a) / 2, 1.017, 0, b - a, 1.669, 1.181, 0x918e82);
    q.box((b - a) / 2, 2.674, 0, b - a, 0.553, 0.872, 0x9d9a8c);
    if (f.fine) for (const x of [2.364, b - a - 2.364]) q.box(x, 2.372, 0.612, 0.159, 0.144, 0.078, steel);
  }
}
function west(f, p) {
  const w = f.w;
  p.box(w / 2, 14.398, 0.083, w, 1.311, 0.327, stone);
  p.box(w / 2, 23.292, 0.107, w, 0.897, 0.398, stone);
  for (const [a, b, y] of [
    [0, 13.61, 28.541],
    [13.61, 54.58, 30.083],
    [54.58, w, 28.541],
  ]) {
    p.box((a + b) / 2, y - 0.567, -0.427, b - a + 0.067, 0.638, 1.51, stone);
  }
  westLights(f, p);
  panels(f, p);
  carved(p);
  shoring(f, p);
  for (const x of [0.28, w - 0.29]) {
    p.column(x, 0.43, 0.274, 0.185, 22.98, copper);
    if (f.fine) for (const y of [1.524, 8.56, 14.392, 19.971]) p.column(x, y, 0.274, 0.269, 0.186, seam);
  }
}
function canopy(f, p, x, width, y, d) {
  const l = x - width / 2,
    r = x + width / 2;
  const t = y + 1.144;
  p.form(
    [
      [l, t, 0],
      [r, t, 0],
      [r, y, d],
      [l, y, d],
    ],
    0,
    copper,
    "plan",
  );
  p.box(x, y - 0.214, d, width + 0.139, 0.303, 0.174, seam);
  const count = Math.round(width / 1.173);
  for (let j = 0; j <= count; j++) {
    const q = pivot(p, l + (j * width) / count, 0, -Math.PI / 2);
    rail(q, 0, t + 0.022, d, y + 0.022, 0, 0.105, 0.11, lit);
    if (!j || j === count) {
      rail(q, 0, y - 1.613, d - 0.26, y - 0.063, 0, 0.092, 0.102, steel);
      rail(q, 0, t - 0.104, d, y - 0.104, 0, 0.236, 0.186, seam);
    }
  }
}
function door(f, p, x, w, color, d = 2.782) {
  const y = (f.rise?.(x) ?? 0) + 0.294;
  p.box(x, y - 0.309, 0.137, w + 0.764, 0.419, 0.971, stone);
  p.box(x, y + 0.053, 0.096, w + 0.355, 7.526, 0.241, sash);
  p.box(x, y + 0.159, 0.236, w, 7.209, 0.096, color);
  p.box(x + w * 0.35, y + 3.139, 0.374, 0.177, 0.494, 0.234, 0x9b9383);
  canopy(f, p, x, w + 1.47, y + 8.206, d);
  if (f.fine) {
    p.box(x - w * 0.5 - 0.48, y + 3.753, 0.132, 0.399, 0.727, 0.359, steel);
    p.box(x - w * 0.5 - 0.48, y + 4.388, 0.136, 0.11, 3.932, 0.184, plank);
  }
}
function bay(f, p) {
  const w = f.w,
    x = w / 2,
    south = f.bearing < 215,
    a = f.bearing,
    center = Math.abs(a - (south ? 142 : 321)) < 2;
  p.box(x, 14.407, 0.082, w + 0.16, 1.298, 0.341, stone);
  p.box(x, 15.697, 0.086, w + 0.16, 7.737, 0.318, sash);
  glazing(f, p, x, 16.076, w - 0.918, 6.181, {
    z: 0.305,
    tint: sash,
    transom: 2.912,
    bar: 0.162,
    kind: center ? 4 : 1,
  });
  if (south && a > 204) {
    // Higher sill on the replacement sash beside the west wall.
    p.box(x, 15.998, 0.416, w - 0.831, 1.306, 0.126, plank);
    for (const c of [x - 1.849, x + 1.849]) p.box(c, 17.296, 0.483, 0.189, 4.698, 0.108, cream);
  }
  for (const edge of [0, w]) {
    p.box(edge, 15.704, 0.19, 0.609, 7.562, 0.463, copper);
    if (f.fine) p.box(edge, 15.703, 0.424, 0.186, 7.593, 0.119, lit);
  }
  p.box(x, 22.604, 0.109, w + 0.233, 1.931, 0.61, copper);
  p.box(x, 22.548, 0.191, w + 0.349, 0.228, 0.726, seam);
  for (const [dy, h, d, tone] of [
    [1.539, 0.754, 0.312, seam],
    [0.838, 0.826, 0.612, copper],
    [0.329, 0.241, 0.724, lit],
    [0.132, 0.206, 0.583, seam],
  ]) {
    rail(p, -0.164, f.left - dy, w + 0.164, f.right - dy, d, h, d + 0.184, tone);
  }
  if (center) {
    if (south) door(f, p, x, 3.466, 0x472f25);
    else single(f, p, x - 1.403, x + 1.403);
  }
}
function east(f, p) {
  const w = f.w;
  p.box(w / 2, 14.398, 0.089, w + 0.117, 0.947, 0.267, stone);
  rail(p, 0, f.left - 0.112, w, f.right - 0.112, 0.151, 0.364, 0.574, seam);
  if (w < 13) {
    p.form(
      [
        [0, 15.44],
        [w, 15.44],
        [w, f.right - 0.282],
        [0, f.left - 0.282],
      ],
      0.039,
      0x9a9e98,
    );
    if (f.bearing < 200) door(f, p, 5.638, 3.658, 0xb9af93, 3.056);
    return;
  }
  const x = 30.22;
  door(f, p, x, 7.578, 0x41463b, 4.197);
  p.box(x, 0.423, 0.351, 0.162, 7.168, 0.207, steel);
  for (const a of [0.414, 36.082, w - 0.515]) {
    const h = f.left + ((f.right - f.left) * a) / w;
    p.column(a, 0.257, 0.361, 0.359, h - 0.516, seam);
    p.box(a, h - 0.917, 0.371, 0.644, 0.757, 0.537, copper);
  }
  p.box(14.745, 6.634, 0.367, 1.486, 2.308, 0.764, steel);
  if (f.fine) {
    for (const a of [14.395, 15.094]) {
      p.column(a, 0.581, 0.123, 0.119, 6.404, steel);
      rail(p, a, 8.822, a + 0.788, 9.729, 0.137, 0.108, 0.168, steel);
    }
    p.box(26.65, 8.963, 0.503, 0.777, 0.32, 0.829, cream);
    p.box(29.546, 3.196, 0.412, 0.14, 0.735, 0.238, 0x959081);
  }
}
function roofDetails(f, p) {
  for (const tri of f.roof ?? []) {
    const t = tri.map(([x, y, h]) => [(x - f.X) * f.u + (y - f.Y) * f.v, (x - f.X) * f.v - (y - f.Y) * f.u, h]);
    if (t.every(([, z]) => z < -25.14)) {
      seamedPlane(f, p, t, () => ({ tone: copper, seam, lip: lit, spacing: 1.732 }));
    } else if (t.every(([x]) => x < 0.049) || t.every(([x]) => x > 68.173)) {
      p.form(
        t.map(([x, z, h]) => [x, h + 0.075, z]),
        0,
        0x779785,
        "plan",
      );
    }
  }
  // Green sheet-metal hood above the southern end of the flat roof.
  p.box(60.053, 26.002, -17.052, 4.841, 2.114, 3.791, 0x556453, 0, 0.46);
  p.box(60.053, 28.063, -17.052, 5.253, 0.472, 4.095, 0x8e9b82, 0, 0.46);
}
// Match the gravel margin to the paved track fence and the path
// beside the north end. Keep rails, paths and gates in their own layers.
function aprons(p, start) {
  const strip = (stations, tint, fade) =>
    p.gravel?.(
      stations.map(([x, a, b]) => [x - start, a, b]),
      tint,
      fade,
    );
  strip(
    [
      [-12.946, 1.23, 17.89],
      [-4.21, 0, 17.27],
      [9.11, 0, 16.659],
      [53.228, 0, 12.093],
      [68.218, 0, 8.754],
      [73.439, 0, 7.451],
    ],
    0x92887c,
    [true, false, false, true],
  );
  strip(
    [
      [0.399, -37.01, -36.67],
      [9.285, -45.753, -36.67],
      [67.717, -46.22, -36.67],
    ],
    0xaaa095,
    [true, false, true, false],
  );
  strip(
    [
      [67.717, -46.22, -25.18],
      [68.218, -46.19, 0],
      [76.781, -45.78, 0.258],
      [86.518, -44.782, -14.317],
    ],
    0xaca398,
    [false, true, true, false],
  );
  strip(
    [
      [-17.29, -0.97, 2.28],
      [-12.946, -9.355, 1.23],
      [-4.21, -25.667, 0],
      [0.397, -32.919, -25.179],
    ],
    0x92887c,
    [true, false, true, false],
  );
}

// The raised parapet divides the west wall into three frames. Recess
// each strip against the same origin, even where a pier crosses a split.
function trackside(f, p) {
  const [X, Y] = roof.wall,
    start = (f.X - X) * f.u + (f.Y - Y) * f.v;
  const face = { ...f, X, Y, w: 68.2175 },
    runs = [];
  let end = -Infinity;
  for (const [l, r] of upper) {
    runs.push([end, l, 0], [l, r, 0.518, 22.418, 16.05]);
    end = r;
  }
  runs.push([end, Infinity, 0]);
  f.recess = arcade(face, 22.418, runs);
  if (!f.front) return;
  const q = pivot(p, -start, 0, 0);
  q.sign = (x, ...args) => p.sign(x - start, ...args);
  west(face, q);
  roofDetails(face, q);
  aprons(p, start);
}
function draw(f, p) {
  if (f.base > 1) return true;
  p.box(f.w / 2, -0.227, 0.048, f.w + 0.078, 1.323, 0.145, footing);
  if (Math.abs(f.bearing - towerA.bearing) < 0.1) trackside(f, p);
  else if (f.w < 8) bay(f, p);
  else east(f, p);
  return true;
}
