// 115 and 117 Hamilton share the narrow gable. The house facing the
// brick court behind them is another building, 113 (710-15).
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { pivot } from "./neighborhood-joinery.mjs";

const paint = 0x929f98,
  slate = 0x595b5a,
  chalk = 0xf0efe8,
  pearl = 0xd5d7ce;
const blue = 0x59666b,
  zinc = 0x828482,
  stone = 0x99958c,
  oak = 0x8a573d;

export const hamiltonGable = {
  3870: site("710-16", "115 and 117 Hamilton Street", "shingle", paint, 2, 218.46, "residential", {
    sourceParcels: "[[4120,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 30.7,
    sourcePeak: 30.357,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minW: 1.45,
    minH: 2.6,
    frontWidth: 19.55,
    displayShape: house,
    roof: slate,
    address: "115 and 117 Hamilton Street",
    exteriorSource: {
      label: "Cambridge Historical Commission · 117 Hamilton Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/97118",
    },
    exteriorNote:
      "Both City address points fall on the gabled house. The Historical Commission picture and 2023 City view show the broad living room window and the open end of a long porch. A second shelter toward the brick court follows a 2021 laser return and the left edge of the parcel photo. The doors, low steps and partly hidden sash are estimates.",
  }),
};

// Feet from the left corner of the City gable in plan. The step meets
// the outer edge of the porch, about 1.8 feet behind the old face.
const street = 1.79,
  end = 37.16,
  right = 19.55,
  rim = 26.51;
const doorY = 9.45,
  elbow = 27.74,
  returnX = 16.31,
  back = 56.15;
const east = (x, y) => 20.965 + 0.84143 * x - 0.00193 * y;
const west = (x, y) => 37.0636 - 0.83794 * x + 0.00482 * y;
const ridge = (y) => (west(0, y) - east(0, y)) / 1.67937;
const ell = (x, y) => 20.6322 + 0.06496 * x - 0.00112 * y;
const porch = (x, y) => 16.796 - 0.20102 * x + 0.00739 * y;
const hood = (x, y) => 11.643 - 0.04482 * x + 0.01714 * y;

function house(shape, { base }) {
  if (base !== 7.949775695800781 || signature(shape) !== 2189739031) return shape;
  const a = ridge(street),
    b = ridge(end);
  const planes = [
    [
      [
        [0, street],
        [a, street],
        [b, end],
        [0, end],
      ],
      east,
    ],
    [
      [
        [a, street],
        [right, street],
        [right, end],
        [b, end],
      ],
      west,
    ],
    [
      [
        [0, end],
        [returnX, end],
        [returnX, back],
        [0, back],
      ],
      ell,
    ],
    [
      [
        [right, street],
        [rim, street],
        [rim, doorY],
        [right, doorY],
      ],
      porch,
      10.89,
    ],
    [
      [
        [right, doorY],
        [rim, doorY],
        [rim, elbow],
        [right, elbow],
      ],
      porch,
    ],
    [
      [
        [returnX, 47.91],
        [22.18, 47.91],
        [22.18, back],
        [returnX, back],
      ],
      hood,
      10.85,
    ],
  ];
  return courtShell(shape, base, 5, 8, planes);
}
function window(f, p, x, y, w, h) {
  casing(f, p, x, y, w, h, chalk, pearl);
}

function gable(f, p) {
  const apex = ridge(street);
  // The two lower sidelights flank one picture pane. Keep the glass
  // continuous and stop the meeting rails at the two mullions.
  const x = 10.049,
    y = 6.236,
    w = 9.208,
    h = 3.679;
  casing(f, p, x, y, w, h, chalk, pearl, 1);
  for (const s of [-1, 1]) {
    const a = x + s * 2.511;
    p.box(a, y, 0.235, 0.226, h, 0.196, pearl);
    p.box(x + s * 3.544, y + 1.746, 0.225, 1.97, 0.108, 0.161, chalk);
    if (f.fine) p.box(a, y, 0.356, 0.108, h, 0.077, chalk);
  }
  window(f, p, 5.684, 14.37, 2.483, 4.392);
  window(f, p, 14.568, 14.369, 2.465, 4.362);
  window(f, p, 9.757, 22.342, 2.283, 3.396);
  p.box(9.78, -0.86, 0.072, 19.49, 3.356, 0.178, stone);
  p.box(9.781, 2.421, 0.122, 19.543, 0.159, 0.263, pearl);
  for (const s of [0, right]) {
    const side = s ? -1 : 1,
      a = s + 0.217 * side;
    const eave = (s ? west : east)(s, street);
    for (const [level, width, projection, color] of [
      [-0.233, 0.546, 0.206, pearl],
      [0.043, 0.142, 0.387, chalk],
      [-0.508, 0.082, 0.319, chalk],
    ])
      rail(
        p,
        s - side * 0.579,
        eave - 0.483 + level,
        apex,
        east(apex, street) + level,
        projection,
        width,
        projection * 2 + 0.121,
        color,
      );
    p.box(a, 2.49, 0.096, 0.453, eave - 2.93, 0.223, pearl);
    p.box(s + 0.303 * side, eave - 0.718, 0.234, 1.745, 0.224, 0.62, chalk);
    if (f.fine) p.box(s + 0.079 * side, 2.505, 0.217, 0.11, eave - 3.19, 0.078, chalk);
  }
  // One continuous gutter follows the long side. Finish it before
  // the flatter roof of the narrower addition at the back.
  const run = end - street,
    z = -run / 2;
  for (const a of [0, right]) {
    const out = a ? 1 : -1,
      t = (a ? west : east)(a, street + run / 2);
    p.box(a + out * 0.207, t - 0.591, z, 0.583, 0.518, run + 0.709, pearl);
    p.box(a + out * 0.291, t - 0.157, z, 0.733, 0.154, run + 0.871, chalk);
    p.box(a + out * 0.567, t - 0.284, z, 0.218, 0.213, run + 0.744, zinc);
  }
}

function stormDoor(f, p, x, y, rear) {
  p.box(x, y, 0.089, 3.42, 7.04, 0.202, pearl);
  p.box(x, y + 0.078, 0.211, 3.002, 6.781, 0.082, rear ? chalk : oak);
  light(f, p, x, y + 2.033, 2.449, 4.45, { z: 0.337, frame: chalk, kind: 0, rows: 2 });
  p.box(x, y + 6.994, 0.145, 3.694, 0.224, 0.397, chalk);
  if (!f.fine) return;
  p.box(x, y + 0.198, 0.267, 2.544, 1.542, 0.056, rear ? pearl : 0x623f2d);
  for (const s of [-1, 1]) {
    p.box(x + s * 1.531, y + 0.099, 0.311, 0.13, 6.764, 0.157, chalk);
    p.box(x + s * 0.612, y + 0.363, 0.303, 1.098, 1.13, 0.066, rear ? chalk : oak);
  }
  p.box(x - 1.412, y + 2.654, 0.407, 0.112, 0.623, 0.125, ink);
  p.box(x - 1.311, y + 3.038, 0.53, 0.327, 0.073, 0.162, brass);
  p.box(x, y + 0.028, 0.413, 3.24, 0.075, 0.39, zinc);
}

// The front stair spans the mapped 4.2 ft. Its top is under the roof,
// beyond the first pair of posts. The exposed side has a short wall.
function entrance(f, p) {
  const run = doorY - street,
    deck = 2.666,
    x = 2.346,
    width = 4.156;
  const foot = ground(f, x, run + 2.893),
    step = (deck - foot) / 4;
  p.box(f.w / 2, -0.89, run / 2, f.w - 0.08, deck + 0.74, run, stone);
  p.box(f.w / 2, deck - 0.213, run / 2, f.w, 0.213, run, blue);
  p.box(5.535, deck, run - 0.247, 2.033, 2.42, 0.275, paint);
  p.box(6.571, deck, run / 2, 0.291, 2.417, run - 0.31, paint);
  p.box(5.591, deck + 2.401, run - 0.25, 2.254, 0.167, 0.47, chalk);
  p.box(6.574, deck + 2.401, run / 2, 0.466, 0.161, run - 0.453, chalk);
  for (const a of [0.254, 6.571]) {
    p.box(a, deck, run - 0.243, 0.284, 10.918 - deck, 0.284, chalk);
    for (const z of [deck, 10.628]) p.box(a, z, run - 0.24, 0.453, 0.288, 0.452, pearl);
  }
  for (let i = 0; i < 3; i++) {
    const y = foot + step * (i + 1),
      d = run + (2.5 - i) * 0.95;
    p.box(x, foot - 0.783, d, width, y - foot + 0.78, 0.958, stone);
    p.box(x, y - 0.058, d + 0.012, width + 0.073, 0.059, 0.996, 0xb9b5aa);
  }
  const outer = run + 2.888;
  p.apron(
    [
      [0.269, outer - 0.14],
      [4.553, outer - 0.14],
      [4.533, run + 7.662],
      [0.402, run + 7.613],
    ],
    0xc8c0b3,
  );
  p.box(f.w / 2, 10.835, run + 0.042, f.w + 0.28, 0.16, 0.32, pearl);
  const lo = porch(rim, street),
    hi = porch(right, street);
  rail(p, -0.108, hi - 0.194, f.w + 0.237, lo - 0.286, run + 0.095, 0.414, 0.372, pearl);
  rail(p, -0.104, hi - 0.004, f.w + 0.314, lo - 0.078, run + 0.14, 0.153, 0.469, chalk);
  if (f.fine) {
    for (let i = 1; i < 15; i++) p.box(f.w / 2, deck - 0.018, i * 0.504, f.w - 0.065, 0.023, 0.021, ink);
    p.box(4.336, deck + 3.603, 0.212, 0.931, 1.125, 0.415, blue);
    p.box(4.336, deck + 4.518, 0.315, 1.076, 0.191, 0.447, ink);
  }
  stormDoor(f, p, 2.259, deck, false);
}

// The court photograph looks past the metal stair at the left to
// number 113. Only the near doorway and canopy belong to this house.
function courtEntry(f, p) {
  const level = 2.521,
    x = 3.679,
    half = 1.931;
  const foot = ground(f, x, 6.368),
    riser = (level - foot) / 4;
  const length = 3.657;
  p.box(x, -0.76, length / 2, half * 2 + 0.013, level + 0.75, length, stone);
  p.box(x, level - 0.102, length / 2, half * 2 + 0.214, 0.101, length + 0.133, 0xc6bdaa);
  stormDoor(f, p, x, level, true);
  p.box(x - 2.115, level + 2.881, 0.186, 0.665, 0.658, 0.414, blue);
  for (let i = 0; i < 3; i++) {
    const z = length + (i + 0.5) * 0.914,
      y = level - (i + 1) * riser;
    p.box(x, foot - 0.785, z, half * 2, y - foot + 0.777, 0.917, stone);
    p.box(x, y - 0.118, z + 0.04, half * 2 + 0.183, 0.119, 0.949, 0xccc1af);
  }
  for (const sign of [-1, 1]) {
    const a = x + sign * half;
    const baluster = pivot(p, a, 0, -Math.PI / 2);
    const top = level + 2.811;
    baluster.box(length / 2, top - 0.049, 0, length, 0.106, 0.113, ink);
    rail(baluster, length, top, length + 2.722, top - riser * 3, 0, 0.109, 0.114, ink);
    for (const d of [0.192, length, length + 2.626])
      p.box(a, level - (d > length ? riser * 3 : 0) - 0.015, d, 0.113, 2.891, 0.124, ink);
    if (f.fine) {
      for (let j = 1; j < 9; j++) p.box(a, level, (length * j) / 9, 0.043, 2.813, 0.054, ink);
      for (let j = 1; j < 7; j++) {
        const d = 0.391 * j;
        p.box(
          a,
          level - Math.ceil(d / 0.914) * riser,
          length + d,
          0.041,
          2.79 + (Math.ceil(d / 0.914) - d / 0.914) * riser,
          0.054,
          ink,
        );
      }
    }
  }
  for (const a of [0.344, f.w - 0.293]) {
    p.column(a, -0.462, 5.332, 0.151, 11.371, blue);
    if (f.fine) p.column(a + 0.306, -0.466, 5.334, 0.053, 11.392, blue);
  }
  p.box(f.w / 2, 10.769, 5.694, f.w + 0.271, 0.712, 0.39, pearl);
  p.box(f.w / 2, 11.401, 5.809, f.w + 0.51, 0.154, 0.411, chalk);
  p.box(f.w / 2, 11.552, 5.926, f.w + 0.641, 0.068, 0.359, zinc);
  // Match the red side walk to the asphalt at its change in width.
  p.apron(
    [
      [1.436, 6.27],
      [6.774, 6.27],
      [6.956, 11.647],
      [-11.267, 11.931],
      [-15.508, 15.202],
      [-32.855, 15.202],
      [-32.94, 10.265],
      [-20.009, 10.265],
      [-15.508, 7.971],
      [1.436, 7.971],
    ],
    0xb17c64,
    false,
    "brick",
  );
}

function drive(f, p) {
  if (f.base > 0) {
    if (f.w > 22) {
      for (const [a, y, w, h] of [
        [8.81, 14.864, 2.46, 3.91],
        [16.79, 14.857, 2.061, 3.921],
        [20.923, 14.876, 2.065, 3.92],
      ])
        window(f, p, a - street, y - f.base, w, h);
    } else window(f, p, 4.215, 14.571 - f.base, 2.184, 4.219);
  } else if (f.w > 17) {
    window(f, p, 15.843 - doorY, 5.842, 2.348, 3.288);
    window(f, p, 22.392 - doorY, 5.832, 2.384, 3.317);
    p.box(f.w / 2, -0.87, 0.052, f.w - 0.06, 3.294, 0.174, stone);
    p.box(f.w / 2, 2.371, 0.127, f.w, 0.175, 0.289, chalk);
    const run = elbow - street;
    p.box(f.w - run / 2, 10.914, 0.144, run + 0.196, 0.431, 0.473, pearl);
    p.box(f.w - run / 2, 11.314, 0.298, run + 0.264, 0.207, 0.283, chalk);
    p.box(f.w - run / 2, 11.456, 0.373, run + 0.316, 0.146, 0.286, zinc);
    for (const a of [0.19, f.w - 0.19]) p.box(a, 2.465, 0.069, 0.351, 8.483, 0.212, pearl);
  } else if (f.w > 10) {
    // The view along the passage just catches the two sashes
    // stacked beside the court stair.
    window(f, p, 7.576, 5.417, 2.473, 4.184);
    window(f, p, 7.528, 14.556, 2.228, 4.168);
    p.box(f.w / 2, -0.974, 0.071, f.w - 0.031, 3.396, 0.204, stone);
    p.box(f.w / 2, 2.374, 0.105, f.w + 0.01, 0.134, 0.287, chalk);
  } else if (f.w > 9) {
    window(f, p, 2.34, 14.785, 2.236, 4.118);
    p.box(f.w / 2, -0.873, 0.061, f.w - 0.022, 3.303, 0.185, stone);
  } else if (f.w > 8) courtEntry(f, p);
}

export function drawHamiltonGable(f, p) {
  if (f.front) gable(f, p);
  else if (facing(f, 218.46) && f.w > 6.8 && f.w < 7.1) entrance(f, p);
  else if (facing(f, 128.46)) drive(f, p);
  else if (facing(f, 308.46) && f.w > 54) {
    window(f, p, back - 50.68, 14.235, 1.859, 3.951);
    window(f, p, back - 50.54, 5.897, 1.865, 3.274);
    p.box(f.w / 2, -0.846, 0.077, f.w - 0.026, 3.238, 0.181, stone);
    p.box(f.w / 2, 2.335, 0.117, f.w, 0.15, 0.275, pearl);
  }
  return true;
}
