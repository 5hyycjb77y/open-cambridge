// 322 Harvard Street. The white dormered house in the parcel photograph
// is 326. This is the green gable on the other side of their driveway.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { rail } from "./district-stonework.mjs";

const mint = 0xadc3ab,
  snow = 0xf5f0e6,
  ivory = 0xdeddd0,
  silver = 0xa7b0a8;
const stone = 0x999688,
  zinc = 0x757472,
  oak = 0x8c593d,
  fir = 0x996751;
const left = -1.867,
  right = 29.735,
  street = 3.669,
  yard = 40.602;
const span = right - left,
  length = yard - street;

export const harvardPorch = {
  5634: site("466-4", "322 Harvard Street", "wood", mint, 2, 21.26, "residential", {
    sourceParcels: "[[2769,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 36,
    sourcePeak: 37.006,
    keepAutomatic: true,
    requiresTerrain: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minW: 1.2,
    minH: 3.5,
    frontWidth: 28.019,
    displayShape: house,
    roof: 0x898683,
    address: "322 Harvard Street",
    exteriorSource: {
      label: "Cambridge Historical Commission · Harvard Street inventory",
      url: "https://cdash.cambridgema.gov/s/cdash/item/23455",
    },
    exteriorNote:
      "The 322 address point falls beside the side steps of the green gabled house. The Historical Commission describes fluted porch columns and a side entrance. The 2021 laser survey gives the two roof pitches. Three skylights, the rear glazing and the screen around the deck follow later City views. The lower sash behind the tree, entry panels, deck boards and planting are estimates.",
  }),
};

// Feet from the outer left corner of the street porch. Intersect the
// two measured slopes along their full length, including at the stack.
const east = (x, y) => 22.8958 + 0.6482 * x + 0.0087 * y;
const west = (x, y) => 40.7252 - 0.6402 * x - 0.0023 * y;
const ridge = (y) => (west(0, y) - east(0, y)) / 1.2884;

function house(shape, { base }) {
  if (base !== 37.942047119140625 || signature(shape) !== 1169832321) return shape;
  const planes = [];
  function block(x, X, y, Y, top, soffit = 0) {
    planes.push([
      [
        [x, y],
        [X, y],
        [X, Y],
        [x, Y],
      ],
      top,
      soffit,
    ]);
  }
  for (const [a, b] of [
    [street, 11.95],
    [13.819, yard],
  ]) {
    planes.push(
      [
        [
          [left, a],
          [ridge(a), a],
          [ridge(b), b],
          [left, b],
        ],
        east,
      ],
      [
        [
          [ridge(a), a],
          [right, a],
          [right, b],
          [ridge(b), b],
        ],
        west,
      ],
    );
  }
  block(left, 12.52, 11.95, 13.819, east);
  block(12.52, 15.238, 11.95, 13.819, () => 35.56);
  block(15.238, right, 11.95, 13.819, west);

  // Both low solids were filled down to grade. Keep their roofs and
  // connect the undersides to the main walls above the tall windows.
  block(0, 28.019, 0, street, (x, y) => 11.928 + 0.358 * y, 10.865);
  block(-4.376, left, 18.913, 27.588, (x) => 11.534 + 0.298 * (x + 4.376), 10.449);
  return courtShell(shape, base, 35, 33, planes);
}

// The dark lower sash and the divided upper sash read differently, even
// in the oblique views. The middle window over the side stair has bars
// across both sashes. Keep one continuous sheet of glass per opening.
function window(f, p, x, y, w, h, both = false) {
  light(f, p, x, y, w, h, { z: 0.188, kind: 0, rows: 2, frame: snow, bar: 0.116 });
  if (!f.fine && f.dist > 283) return;
  for (const d of [-1, 1]) {
    p.box(x + d * (w / 2 + 0.178), y - 0.117, 0.104, 0.231, h + 0.264, 0.227, ivory);
    if (!f.fine) continue;
    p.box(x + (d * w) / 6, y + (both ? 0 : h / 2), 0.235, 0.049, both ? h : h / 2, 0.076, snow);
    if (d === 1 || both) p.box(x, y + h * (0.5 + d * 0.25) - 0.024, 0.238, w, 0.048, 0.081, snow);
    p.box(x + d * (w / 2 + 0.124), y - 0.117, 0.244, 0.062, h + 0.251, 0.06, snow);
  }
  p.box(x, y - 0.204, 0.143, w + 0.752, 0.164, 0.398, snow);
  p.box(x, y + h + 0.071, 0.113, w + 0.6, 0.253, 0.247, ivory);
  if (f.fine) {
    p.box(x, y + h + 0.319, 0.163, w + 0.713, 0.062, 0.357, snow);
    p.box(x, y - 0.334, 0.061, w + 0.53, 0.151, 0.177, ivory);
  }
}

// The rake returns across the front only. At the rear it follows the
// pitched edges around the projecting five-light window.
function gable(f, p, front) {
  const y = front ? street : yard,
    top = ridge(y),
    h = east(top, y);
  const along = (s) => (front ? s : right - s);
  for (const [s, z] of [
    [left, east(left, y)],
    [right, west(right, y)],
  ]) {
    const d = s === left ? 1 : -1;
    for (const [level, mould, depth, tint] of [
      [-0.326, 0.662, 1.347, ivory],
      [-0.011, 0.137, 1.553, snow],
      [-0.596, 0.149, 1.418, snow],
    ]) {
      rail(p, along(s - d * 0.776), z + level - 0.502, along(top), h + level, 0.588, mould, depth, tint);
    }
    const a = along(s + d * 0.499);
    p.box(a, 0.731, 0.073, 1.017, z - 1.25, 0.22, ivory);
    p.box(a, z - 1.531, 0.106, 1.163, 0.493, 0.284, snow);
    p.box(a, z - 1.051, 0.163, 1.236, 0.236, 0.353, ivory);
    if (f.fine) p.box(a, 1.192, 0.209, 0.817, z - 2.758, 0.065, snow);
  }
  if (front) {
    p.box(14, 20.204, 0.115, span, 0.913, 0.262, ivory);
    p.box(14, 21.065, 0.394, span + 0.821, 0.299, 0.924, snow);
    p.box(14, 21.346, 0.536, span + 1.391, 0.187, 1.149, ivory);
    if (f.fine) p.box(14, 20.08, 0.197, span, 0.157, 0.527, snow);
  }
}

function roof(f, p) {
  // Position the three east roof lights in the sloping surface. The
  // short one sits lower on the slope near the street end.
  const tilt = Math.atan(0.6482);
  for (const [x, y, w, d] of [
    [8.141, 24.59, 3.976, 2.12],
    [8.112, 19.121, 3.891, 2.21],
    [5.828, 7.558, 2.718, 2.474],
  ]) {
    const h = east(x, y),
      t = street - y;
    p.box(x, h - 0.086, t, (w + 0.27) / Math.cos(tilt), 0.402, d + 0.287, zinc, tilt);
    const points = [];
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const a = x + (i * w) / 2,
        b = y + (j * d) / 2;
      points.push([a, east(a, b) + 0.407, street - b]);
    }
    p.form(points, 0, 0x69868d, "plan");
    if (f.fine)
      for (const dir of [-1, 1]) {
        p.box(x, h + 0.304, t + dir * (d / 2 + 0.019), w / Math.cos(tilt), 0.133, 0.133, silver, tilt);
        p.box(x + (dir * w) / 2, h + 0.304 + dir * w * 0.3241, t, 0.174, 0.137, d + 0.231, silver, tilt);
      }
  }
  const stack = 13.879,
    z = street - 12.884;
  p.box(stack, 30.978, z, 2.824, 4.572, 1.946, 0x975f49);
  p.box(stack, 35.433, z, 3.021, 0.241, 2.151, stone);
  p.box(stack, 35.66, z, 2.174, 0.283, 1.453, zinc);
  if (f.fine) {
    for (let y = 32.156; y < 35.37; y += 0.267) p.box(stack, y, z, 2.838, 0.021, 1.961, 0xc18a73);
    p.box(stack, 35.935, z, 2.424, 0.057, 1.599, silver);
    p.column(20.07, 27.216, -32.31, 0.32, 1.472, zinc);
  }
}

function frontWindows(f, p) {
  for (const [x, y, w, h] of [
    [3.237, 13.893, 2.199, 4.33],
    [9.889, 13.949, 2.184, 4.274],
    [17.878, 13.954, 2.224, 4.276],
    [24.493, 13.976, 2.14, 4.314],
    [10.918, 22.434, 2.139, 4.43],
    [16.946, 22.466, 2.112, 4.327],
  ])
    window(f, p, x, y, w, h);
  // Four much longer windows behind the columns, seen only in part.
  for (const x of [3.237, 9.889, 17.878, 24.493]) window(f, p, x, 2.672, 2.673, 6.685, true);
}

// The street view shows a post between the middle two windows.
// Turn the shafts separately from the square bases. The shallow grooves
// run only between the foot and the neck of each column.
function doric(f, p, x, y, d) {
  p.box(x, y, d, 1.117, 0.246, 1.117, ivory);
  p.column(x, y + 0.244, d, 1.033, 0.183, snow);
  const top = 10.453;
  p.column(x, y + 0.396, d, 0.884, top - y - 0.383, snow);
  if (f.fine) {
    for (let j = 0; j < 16; j++) {
      const turn = (j * Math.PI) / 8;
      p.box(
        x + 0.436 * Math.sin(turn),
        y + 0.482,
        d + 0.436 * Math.cos(turn),
        0.075,
        top - y - 0.764,
        0.027,
        0xd3d5c9,
        0,
        turn,
      );
    }
    p.column(x, top - 0.254, d, 0.936, 0.074, ivory);
    p.column(x, top - 0.143, d, 0.972, 0.128, snow);
  }
  p.column(x, top - 0.02, d, 1.087, 0.19, ivory);
  p.box(x, top + 0.159, d, 1.214, 0.268, 1.214, snow);
}

const landing = 2.135;
function porch(f, p) {
  p.box(14.012, -0.918, 1.842, 28.046, landing + 0.62, 3.617, stone);
  p.box(14.012, landing - 0.352, 1.932, 28.138, 0.346, 3.826, ivory);
  p.box(14.012, landing - 0.024, 1.961, 28.298, 0.1, 3.905, fir);
  if (f.fine) {
    for (let i = 1; i < 9; i++) p.box(14.027, landing + 0.058, 0.41 * i, 27.981, 0.027, 0.022, oak);
  }
  for (const x of [0.584, 14.054, 27.46]) doric(f, p, x, landing + 0.07, 3.106);
  // The 2023 spring flight shows square stones turning the corner and
  // stopping under the taller shrub. The long walk runs along the side.
  for (let j = 0; j < 16; j++) {
    const a = j < 3 ? -2.98 + 0.454 * j : -1.229 + (j - 3) * 1.396;
    const d = j < 3 ? 1.263 + 1.312 * j : 5.726 - 0.013 * j;
    p.apron(
      [
        [a - 0.539, d - 0.534],
        [a + 0.539, d - 0.534],
        [a + 0.539, d + 0.534],
        [a - 0.539, d + 0.534],
      ],
      0xc1bdb0,
    );
  }
  p.box(14, 10.839, 3.573, 28.293, 1.061, 0.336, ivory);
  p.box(14, 11.606, 3.83, 28.772, 0.24, 0.588, snow);
  p.box(14, 11.876, 3.779, 28.816, 0.114, 0.664, zinc);
  p.box(14, 10.831, 3.656, 28.409, 0.202, 0.334, snow);
  for (const x of [-0.022, 28.066]) {
    p.box(x, 10.845, 1.902, 0.276, 0.741, 3.837, ivory);
    p.box(x, 11.552, 1.887, 0.388, 0.222, 3.916, snow);
  }
  if (f.fine) {
    p.box(14, 11.422, 3.735, 28.637, 0.117, 0.313, silver);
    p.box(14, 11.521, 3.861, 28.714, 0.108, 0.472, snow);
    p.box(14, 10.819, 1.891, 27.953, 0.062, 3.64, 0xd8d3c7);
    for (const x of [1.14, 26.83]) {
      p.box(x, 10.772, 1.893, 0.219, 0.11, 3.708, snow);
    }
  }
}

// The side doorway aligns with point 825 and the 5.26 ft stair. The
// covered landing extends past the treads on both ends. Four exposed
// treads sit between the existing yard surface and the top landing.
function entry(f, p) {
  const x = 5.066,
    h = landing,
    d = 2.641,
    run = 0.908;
  const foot = ground(f, x, d + 4 * run),
    rise = (h - foot) / 5;
  p.box(4.335, -2.024, 1.288, 8.785, h + 1.736, 2.54, stone);
  p.box(4.335, h - 0.344, 1.321, 8.919, 0.344, 2.691, fir);
  for (let j = 1; j <= 4; j++) {
    const top = h - rise * j,
      z = d + run * (j - 0.5);
    p.box(x, foot - 0.367, z, 5.207, top - foot + 0.298, run + 0.028, ivory);
    p.box(x, top - 0.142, z + 0.065, 5.389, 0.151, run + 0.157, fir);
  }
  for (const s of [-1, 1]) {
    const a = x + s * 2.514;
    p.box(a, foot - 0.133, d + 3.69 * run, 0.29, rise + 3.445, 0.29, snow);
    p.box(a, h - 0.108, d - 0.024, 0.344, 3.371, 0.344, snow);
    p.box(a, h + 3.244, d - 0.024, 0.433, 0.124, 0.433, ivory);
    const wall = pivot(p, a, d, -Math.PI / 2);
    for (const z of [0.414, 3.061]) rail(wall, 0, h + z, run * 3.69, foot + rise + z, 0, 0.169, 0.223, snow);
    if (f.fine)
      for (let i = 1; i < 9; i++) {
        const r = i / 9;
        p.box(a, h - 4 * rise * r + 0.421, d + run * 3.69 * r, 0.088, 2.637, 0.102, ivory);
      }
  }
  for (const a of [0.41, 8.238]) {
    p.box(a, h, 2.183, 0.503, 8.391, 0.503, snow);
    p.box(a, h, 2.183, 0.702, 0.628, 0.703, ivory);
    p.box(a, 10.066, 2.183, 0.787, 0.421, 0.77, ivory);
  }
  p.box(4.34, 10.308, 2.498, 8.864, 1.038, 0.352, ivory);
  p.box(4.34, 11.318, 2.558, 9.104, 0.256, 0.679, snow);
  p.box(4.34, 11.551, 2.607, 9.137, 0.102, 0.735, zinc);
  for (const a of [-0.041, 8.717]) {
    p.box(a, 10.376, 1.31, 0.196, 0.765, 2.608, ivory);
    p.box(a, 11.134, 1.398, 0.414, 0.312, 2.833, snow);
  }
  // A dark panel, glazed sidelights, tall pilasters and a plain lintel.
  p.box(x, h, 0.137, 3.182, 7.178, 0.203, oak);
  p.box(x, h + 0.031, 0.074, 5.803, 0.13, 0.812, stone);
  for (const s of [-1, 1]) {
    const a = x + s * 2.004;
    light(f, p, a, h + 1.507, 0.666, 5.494, { kind: 0, rows: 4, z: 0.196, frame: snow, bar: 0.077 });
    p.box(a, h, 0.089, 0.871, 1.521, 0.242, ivory);
    p.box(a + s * 0.661, h, 0.117, 0.511, 7.314, 0.358, snow);
    p.box(a + s * 0.661, h, 0.167, 0.627, 0.667, 0.434, ivory);
    if (f.fine) {
      p.box(x + s * 0.67, h + 0.379, 0.233, 1.06, 2.383, 0.109, 0x72432e);
      p.box(x + s * 0.67, h + 3.081, 0.233, 1.06, 3.691, 0.106, 0x72432e);
    }
  }
  p.box(x, h + 7.154, 0.139, 6.058, 0.435, 0.445, ivory);
  p.box(x, h + 7.564, 0.19, 6.353, 0.201, 0.592, snow);
  p.box(x - 1.296, h + 2.883, 0.341, 0.211, 0.561, 0.149, brass);
  letters(f, p, x, h + 7.204, 0.385, 1.104, 0.341, "322", ink);
  if (f.fine) {
    p.box(x - 1.296, h + 3.086, 0.46, 0.224, 0.185, 0.152, brass);
    p.box(x, h + 4.534, 0.329, 0.92, 0.147, 0.101, brass);
    p.box(x, 0.065 + h, 0.329, 3.093, 0.302, 0.061, 0x533c31);
  }
  // A paved side path leads the stair toward the sidewalk. The outer
  // turn passes between the tree and the porch, inside the marked lot.
  p.apron(
    [
      [2.409, 6.328],
      [7.687, 6.328],
      [7.687, 6.813],
      [38.729, 6.813],
      [38.794, 9.683],
      [2.409, 9.683],
    ],
    0xcec7bb,
  );
}

// The five high lights share one slightly projecting frame. The two
// garden doors below are offset to the driveway side of the rear wall.
function rear(f, p) {
  gable(f, p, false);
  for (const x of [27.46, 18.812, 9.19, 0.797]) window(f, p, right - x, 14.207, 2.183, 4.538);
  for (const x of [27.46, 0.797]) window(f, p, right - x, 4.934, 2.121, 4.48, true);
  for (const a of [20.96, 18.231]) {
    const x = right - a;
    p.box(x, landing, 0.097, 2.692, 7.089, 0.17, snow);
    light(f, p, x, landing + 0.54, 2.31, 6.231, { frame: snow, kind: 0, z: 0.246, cols: 3, rows: 5, bar: 0.075 });
  }
  p.box(right - 19.6, 9.22, 0.159, 6.024, 0.48, 0.606, ivory);
  p.box(right - 19.6, 9.645, 0.232, 6.296, 0.169, 0.813, snow);
  const center = right - 14.013;
  p.box(center, 21.997, 0.495, 12.27, 5.108, 1.019, snow);
  const widths = [2.493, 1.92, 1.873, 1.581, 2.386];
  let u = center - 5.763;
  for (const w of widths) {
    light(f, p, u + w / 2, 22.327, w, 4.439, { frame: ivory, z: 1.13, kind: 0 });
    u += w + 0.314;
  }
  p.box(center, 21.857, 0.556, 12.628, 0.271, 1.382, ivory);
  p.box(center, 27.071, 0.582, 12.534, 0.236, 1.323, snow);
  p.form(
    [
      [center - 6.43, 27.237, 1.36],
      [center + 6.43, 27.237, 1.36],
      [center + 6.43, 27.5, 0],
      [center - 6.43, 27.5, 0],
    ],
    0,
    0x739088,
    "plan",
  );
  for (const x of [center - 4.75, center, center + 4.75])
    p.form(
      [
        [x, 21.968, 0.077],
        [x, 21.962, 1.061],
        [x, 21.627, 1.019],
        [x, 20.87, 0.197],
      ],
      0,
      ivory,
      "side",
    );

  // Follow the five corners of the mapped deck. The scan resolves
  // the low deck surface and the much higher screen on its outer rim.
  const rim = [
    [24.82, 0.111],
    [20.81, 4.918],
    [13.01, 7.038],
    [6.35, 5.408],
    [2.79, 0.06],
  ].map(([x, d]) => [right - x, d]);
  p.form(
    rim.map(([x, d]) => [x, landing, d]),
    0,
    oak,
    "plan",
  );
  for (let i = 1; i < rim.length; i++) {
    const [a, d] = rim[i - 1],
      [b, e] = rim[i],
      w = Math.hypot(b - a, e - d);
    const side = pivot(p, a, d, -Math.atan2(e - d, b - a));
    side.box(w / 2, -1.77, 0, w + 0.067, landing + 1.77, 0.298, zinc);
    side.box(w / 2, landing - 0.274, 0, w + 0.134, 0.332, 0.416, ivory);
    side.box(w / 2, landing, 0.022, w + 0.051, 5.492, 0.152, 0xbba790);
    side.box(w / 2, landing + 5.46, 0.016, w + 0.167, 0.161, 0.312, ivory);
    if (f.fine) {
      const count = Math.round(w / 0.53);
      for (let j = 1; j < count; j++) side.box((j * w) / count, landing, 0.093, 0.039, 5.461, 0.037, 0x887962);
    }
  }
  for (const [x, d] of rim) p.box(x, landing, d, 0.266, 5.671, 0.266, ivory);
}

function eave(p, x, w, h) {
  p.box(x, h - 0.472, 0.31, w, 0.414, 0.836, ivory);
  p.box(x, h - 0.151, 0.434, w + 0.016, 0.181, 1.024, snow);
  p.box(x, h + 0.016, 0.511, w + 0.055, 0.114, 1.085, zinc);
  p.box(x, h - 0.968, 0.052, w, 0.517, 0.182, snow);
}

function sides(f, p) {
  if (facing(f, 291.26)) {
    eave(p, length / 2, length, 21.504);
    for (const [a, b] of [
      [7.566, 7.636],
      [14.438, 14.43],
      [22.755, 22.623],
      [29.517, 29.917],
      [36.83, 36.907],
    ]) {
      window(f, p, a - street, 14.482, 2.176, 4.446);
      window(f, p, b - street, 4.881, 2.243, 4.617);
    }
    p.box(length / 2, -0.815, 0.059, length, 2.493, 0.173, stone);
    for (const x of [0.442, length - 0.442]) p.box(x, 1.352, 0.097, 0.883, 19.458, 0.197, snow);
    return;
  }
  if (f.base > 0) {
    window(f, p, 27.588 - 23.046, 14.744 - f.base, 2.21, 4.348, true);
    return;
  }
  if (f.w < 10) {
    entry(f, p);
    return;
  }
  const near = f.w > 14,
    origin = near ? 18.913 : yard;
  if (near) eave(p, origin - (street + yard) / 2, length, 21.835);
  for (const a of near ? [7.693, 15.033] : [30.841, 37.443]) window(f, p, origin - a, 14.71, 2.24, 4.438);
  window(f, p, origin - (near ? 7.681 : 37.43), near ? 4.845 : 5.168, 2.205, near ? 4.492 : 4.121, !near);
  p.box(f.w / 2, -1.913, 0.079, f.w, 3.591, 0.206, stone);
  p.box(near ? f.w - 0.446 : 0.446, 1.384, 0.113, 0.892, 19.586, 0.231, snow);
}

export function drawHarvardPorch(f, p) {
  if (f.front) {
    gable(f, p, true);
    frontWindows(f, p);
    porch(f, p);
    roof(f, p);
  } else if (facing(f, 201.26) && f.w > 31) {
    rear(f, p);
  } else if (f.w > 8 && (facing(f, 291.26) || facing(f, 111.26))) sides(f, p);
  return true;
}
