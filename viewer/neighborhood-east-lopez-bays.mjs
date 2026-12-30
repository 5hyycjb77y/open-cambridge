// The 35 Lopez address point is on the twin-bay frontage. The parcel
// image is of number 47 across the slot, which keeps its own walls.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const cream = 0xdad9cb,
  white = 0xf7f5ed,
  lead = 0xa0a2a1;
const zinc = 0x787a79,
  brown = 0x996553,
  frame = 0xe3e3d9,
  charcoal = 0x494449;
const cement = 0xb7afa2,
  brick = 0xa7654e,
  oak = 0x7c4836;

export const lopezBays = {
  4340: site("675-13", "35 Lopez Street", "wood", cream, 3, 218.59, "residential", {
    sourceParcels: "[[7637,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 41.5,
    sourcePeak: 41.919,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minW: 1.35,
    minH: 3.2,
    frontWidth: 14.94,
    displayShape: porchRoofs,
    roof: charcoal,
    address: "35 Lopez Street",
    streetView: [1919, -5935, 1928, -5908, 11.2],
    exteriorSource: {
      label: "City of Cambridge · 3D comparison",
      url: "https://experience.arcgis.com/experience/a787915721824e38bacf603ba05df035",
    },
    exteriorNote:
      "At 35 the two bays flank a stair with a brown roof over each level. The 2023 and 2024 City views show paired sash, two roof lights and a single rear door under a hood. The yard stair reaches that door along a low landing. The panels, porch sash behind the tree, side openings and step heights are estimates. The narrow side facing 47 is left plain.",
  }),
};

// Fit only the two porch pitches in Illustrated. The scan classifies
// these returns as vegetation. Two City views show the same roofs. Keep
// the entire plan, main roof, stack and wall toward 47 as surveyed.
function porchRoofs(shape, { base }) {
  if (base !== 8.55687427520752 || signature(shape) !== 155991611) return shape;
  const vertices = shape.vertices.slice(),
    index = Array.from(shape.index);
  for (const [i, j, h] of [
    [19, 28, 21.998],
    [21, 23, 20.461],
    [24, 25, 11.863],
    [30, 32, 10.507],
  ]) {
    vertices[i * 3 + 2] = vertices[j * 3 + 2] = base + h;
  }
  // The two cheeks and the far return each meet an unsplit edge.
  // Reuse the vertex already on that edge for the two matching faces.
  for (const [face, a, b, c, mid] of [
    [17, 15, 18, 11, 17],
    [18, 20, 21, 19, 24],
    [23, 23, 26, 28, 25],
  ]) {
    index.splice(face * 3, 3, a, mid, c);
    index.push(mid, b, c);
  }
  return { ...shape, vertices, index };
}

function sash(f, p, x, y, w, h, ac = false, wide = false) {
  const sill = y - f.base;
  light(f, p, x, sill, w, h, { z: 0.189, kind: 0, rows: 2, cols: wide ? 2 : 1, frame: white, bar: 0.136 });
  if (!f.fine && (f.mobile || f.dist > 271)) return;
  p.box(x, sill - 0.312, 0.16, w + 0.809, 0.202, 0.478, white);
  p.box(x, sill + h + 0.101, 0.078, w + 0.643, 0.279, 0.197, frame);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.201), sill - 0.115, 0.088, 0.245, h + 0.24, 0.226, frame);
  if (f.fine) {
    p.box(x, sill - 0.464, 0.071, w + 0.276, 0.169, 0.18, frame);
    p.box(x, sill + h + 0.356, 0.137, w + 0.882, 0.088, 0.314, white);
  }
  if (!ac) return;
  const span = w - 0.096;
  p.box(x, sill, 0.654, span, 1.21, 0.947, frame);
  p.box(x, sill + 0.108, 1.145, span - 0.178, 0.92, 0.069, lead);
  if (f.fine) for (let i = 0; i < 6; i++) p.box(x, sill + 0.173 + i * 0.142, 1.19, span - 0.283, 0.052, 0.073, zinc);
}

// A narrow cap returns along the sides of both projecting bays.
// The two fronts differ in span. The lower paint fills the space
// between each pair of sills, just above the painted foundation.
function cap(p, w, top) {
  p.box(w / 2, top - 1.453, 0.127, w, 0.934, 0.31, frame);
  p.box(w / 2, top - 0.667, 0.293, w + 0.472, 0.467, 0.729, white);
  p.box(w / 2, top - 0.263, 0.528, w + 0.863, 0.221, 1.139, frame);
  p.box(w / 2, top - 0.087, 0.576, w + 0.975, 0.121, 1.244, lead);
}

function bay(f, p, right) {
  const a = f.w / 2;
  for (const [level, h] of [
    [3.683, 4.866],
    [14.314, 4.729],
    [24.488, 4.622],
  ]) {
    const pitch = right ? 1.645 : 1.617;
    for (const s of [-1, 1]) sash(f, p, a + pitch * s, level, right ? 1.843 : 1.785, h);
    p.box(a, level - 0.51, 0.194, f.w + 0.357, 0.218, 0.434, white);
    p.box(a, level - 0.667, 0.12, f.w + 0.113, 0.166, 0.303, frame);
  }
  p.box(a, -0.875, 0.075, f.w + 0.043, 3.755, 0.188, 0xaaa59b);
  for (const x of [0.215, f.w - 0.215]) p.box(x, 2.817, 0.102, 0.41, 31.886, 0.22, white);
  cap(p, f.w, 35.881);
}

function cheeks(f, p) {
  for (const level of [3.683, 14.314, 24.488]) p.box(f.w / 2, level - 0.509, 0.135, f.w + 0.293, 0.217, 0.313, white);
  p.box(f.w / 2, -0.757, 0.051, f.w, 3.619, 0.118, 0xaaa59b);
  p.box(f.w / 2, 34.44, 0.099, f.w, 0.89, 0.247, frame);
  p.box(f.w / 2, 35.26, 0.364, f.w + 0.423, 0.472, 0.792, white);
  p.box(f.w / 2, 35.683, 0.388, f.w + 0.496, 0.114, 0.849, lead);
}

function stairShed(f, p, length, rise, top) {
  // p.box tilts along the span. Turn the span out along the slope.
  const q = pivot(p, f.w / 2, 0, -Math.PI / 2);
  const angle = -Math.atan(rise / length),
    width = f.w + 0.544;
  const h = top + rise * (0.5 - 0.196 / length);
  q.box(-length / 2 + 0.196, h - 0.205, 0, (length + 0.41) / Math.cos(angle), 0.285, width, brown, angle);
  q.box(0.314, top - 0.391, 0, 0.184, 0.227, width + 0.07, white);
  for (const s of [-1, 1]) {
    q.box(
      -length / 2 + 0.175,
      h - 0.304,
      s * (width / 2 - 0.048),
      (length + 0.379) / Math.cos(angle),
      0.24,
      0.131,
      frame,
      angle,
    );
  }
  if (!f.fine) return;
  for (let i = 1; i <= length / 0.645; i++) {
    const d = i * 0.645 - 0.23;
    q.box(-d, top + (rise * d) / length + 0.074, 0, 0.06, 0.041, width - 0.222, 0x825446, angle);
  }
}

function stair(f, p) {
  const middle = f.base < 20;
  if (!middle) {
    sash(f, p, 4.773, 24.64, 2.269, 4.839);
    sash(f, p, 11.594, 24.66, 1.948, 4.767);
    cap(p, f.w, 35.709 - f.base);
    const y = 30.646 - f.base;
    p.box(f.w / 2, y, 0.112, 0.345, 0.782, 0.271, lead);
    p.box(f.w / 2, y + 0.051, 0.25, 0.245, 0.572, 0.207, 0xf8e1ac);
    return;
  }
  sash(f, p, 4.105, 14.321, 2.148, 4.841);
  sash(f, p, 12.037, 14.369, 1.941, 4.686);
  for (const x of [0.192, f.w - 0.192]) p.box(x, 0, 0.118, 0.364, f.h - 0.279, 0.261, white);
  stairShed(f, p, 6.72, 1.537, 20.461 - f.base);
  // Two dark panels are visible on the right half of the upper roof.
  // Their orientation changes between the two comparison views.
  const tilt = -Math.atan(1.537 / 6.72),
    d = -4.643;
  const q = pivot(p, 11.338, 0, -Math.PI / 2);
  const y = 20.461 - f.base - (d * 1.537) / 6.72;
  q.box(d, y + 0.073, 0, 3.417, 0.117, 5.178, lead, tilt);
  for (const s of [-1, 1]) q.box(d, y + 0.187, s * 1.26, 3.213, 0.054, 2.433, 0x353944, tilt);
}

function lobby(f, p) {
  const x = 11.538,
    floor = ground(f, x, 1.007) + 0.255;
  stairShed(f, p, 2.027, 1.356, 10.507);
  for (const a of [0.211, f.w - 0.211]) p.box(a, 0.25, 0.12, 0.374, 9.99, 0.267, white);
  p.box(f.w / 2, -0.939, 0.082, f.w, 1.574, 0.23, cement);
  p.box(x, floor - 0.921, 0.474, 3.922, 0.921, 1.023, cement);
  p.box(x, floor, 0.226, 3.126, 7.863, 0.427, ink);
  p.box(x, floor + 0.073, 0.437, 2.871, 7.614, 0.096, 0x4d4037);
  for (const s of [-1, 1]) p.box(x + s * 1.748, floor - 0.129, 0.259, 0.408, 8.127, 0.581, white);
  p.box(x, floor + 7.818, 0.28, 3.983, 0.52, 0.607, frame);
  p.box(x, floor + 8.303, 0.407, 4.28, 0.161, 0.843, white);
  light(f, p, x, floor + 3.265, 1.973, 3.986, { z: 0.552, kind: 0, frame: oak, bar: 0.121 });
  p.box(x + 1.217, floor + 2.496, 0.542, 0.174, 0.716, 0.123, brass);
  if (f.fine) {
    for (const s of [-1, 1]) p.box(x + s * 0.57, floor + 0.482, 0.495, 0.937, 2.158, 0.088, 0x382d29);
    p.box(x + 1.22, floor + 2.782, 0.651, 0.172, 0.153, 0.193, brass);
    p.box(x - 2.526, floor + 3.331, 0.113, 0.697, 1.129, 0.285, zinc);
    for (let i = 0; i < 5; i++) p.box(x - 2.525, floor + 3.494 + i * 0.183, 0.26, 0.459, 0.064, 0.025, white);
  }
  p.apron(
    [
      [0.25, 0.025],
      [f.w - 0.003, 0.025],
      [f.w - 0.003, 1.139],
      [0.23, 0.987],
    ],
    cement,
  );
}

// Six lights at the eaves on the passage side, but only five below.
// The gap around the end unit is apparent from both ends of the alley.
function passage(f, p) {
  const offset = 15.461;
  for (const [i, x] of [1.068, -5.632, -12.139, -18.789, -24.91, -33.627].entries()) {
    const a = offset - x;
    sash(f, p, a, 24.412, 2.066, 4.468, [0, 4, 5].includes(i));
    if (i !== 4) sash(f, p, a, 14.276, 2.117, 4.73, i === 0 || i === 3);
  }
  for (const x of [-8.797, -21.512]) sash(f, p, offset - x, 4.203, 4.548, 4.317, false, true);
  sash(f, p, offset + 33.668, 4.341, 2.043, 4.421);
  p.box(f.w / 2, -1.254, 0.072, f.w, 3.997, 0.171, lead);
  p.box(f.w / 2, 2.69, 0.143, f.w, 0.219, 0.341, white);
  for (const x of [0.21, f.w - 0.195]) p.box(x, 2.831, 0.096, 0.355, 31.812, 0.213, white);
  cap(p, f.w, 35.887);
}

function back(f, p) {
  const across = (y) => 43.645 - y;
  for (const [i, y] of [40.117, 26.347, 19.649, 5.933].entries())
    sash(f, p, across(y), 24.062, 2.126, 4.658, i === 1 || i === 3);
  for (const [i, y] of [40.127, 26.261, 19.765, 5.872].entries())
    sash(f, p, across(y), 13.927, 2.167, 4.918, i === 2);
  for (const y of [40.781, 20.885, 14.797, 5.362]) sash(f, p, across(y), 4.364, 2.216, 4.723);
  p.box(f.w / 2, -1.37, 0.086, f.w, 2.186, 0.198, lead);
  for (const x of [0.321, f.w - 0.228]) p.box(x, 0.783, 0.088, 0.411, 32.095, 0.22, white);
  p.box(f.w / 2, 32.631, 0.192, f.w + 0.196, 0.415, 0.424, white);
  p.box(f.w / 2, 32.994, 0.236, f.w + 0.315, 0.132, 0.508, zinc);
  // The drain runs between the two inside stacks of windows.
  const pipe = across(22.889);
  p.column(pipe, 0.857, 0.322, 0.304, 32.161, frame);
  if (f.fine) for (const y of [2.05, 11.727, 20.772, 30.64]) p.box(pipe, y, 0.227, 0.406, 0.116, 0.514, lead);
  const door = across(27.44),
    depth = 4.81;
  // The surveyed flight meets the left end of the long landing.
  // The center of the flight is eleven feet from the brown door.
  const a = across(36.476),
    b = across(8.259);
  const run = 3.477,
    foot = ground(f, a - run, depth * 0.5),
    level = 0.967;
  p.box((a + b) / 2, -1.625, depth / 2, b - a, level + 1.505, depth, lead);
  p.box((a + b) / 2, level - 0.181, depth / 2, b - a + 0.106, 0.181, depth + 0.137, cement);
  for (let i = 0; i < 3; i++) {
    const top = level + ((foot - level) * (i + 1)) / 4;
    const s = a - (run * (i + 0.5)) / 3;
    p.box(s, foot - 0.982, depth / 2, run / 3 + 0.006, top - foot + 0.954, depth, lead);
    p.box(s, top - 0.105, depth / 2, run / 3 + 0.057, 0.105, depth + 0.103, cement);
  }
  if (f.fine)
    for (let j = 1; j < 6; j++) p.box(a + ((b - a) * j) / 6, level - 0.006, depth / 2, 0.039, 0.014, depth, zinc);
  p.box(door, level + 0.019, 0.115, 3.487, 7.763, 0.267, frame);
  p.box(door, level + 0.11, 0.25, 3.021, 7.431, 0.098, oak);
  p.box(door, level + 0.013, 0.348, 3.512, 0.111, 0.735, zinc);
  p.box(door, level + 7.614, 0.212, 3.866, 0.26, 0.445, white);
  p.box(door + 1.227, level + 2.848, 0.35, 0.167, 0.319, 0.177, brass);
  for (const s of [-1, 1]) {
    for (const y of [level + 0.531, level + 3.351])
      p.box(door + s * 0.624, y, 0.306, 1.021, y < 4 ? 2.362 : 3.682, 0.034, 0x704234);
    const q = pivot(p, door + 1.758 * s, 0, -Math.PI / 2);
    rail(q, 0.11, level + 6.412, 2.247, level + 7.965, 0, 0.088, 0.082, zinc);
  }
  const q = pivot(p, door, 0, -Math.PI / 2);
  q.box(1.513, level + 8.003, 0, 3.146, 0.207, 4.126, frame, -0.132);
  p.box(door, level + 7.648, 3.021, 4.191, 0.317, 0.144, white);
  if (f.fine) for (let i = -3; i <= 3; i++) q.box(1.52, level + 8.197, i * 0.568, 3.066, 0.063, 0.07, white, -0.132);
}

// The two white roof lights lie across the membrane seams at right
// angles to one another. Place them on the original pitched plane.
function membrane(f, p) {
  // Origin is the front corner of the stair. q's long axis runs from
  // the rear wall toward the street and its depth runs across the roof.
  const q = pivot(p, -15.403, -24.214, -Math.PI / 2);
  const slope = 0.0479,
    angle = Math.atan(slope);
  const height = (x) => 35.05 + slope * x;
  for (const [x, y, w, d] of [
    [-19.223, 25.72, 4.475, 3.248],
    [-8.271, 28.847, 3.106, 4.672],
  ]) {
    const h = height(x);
    q.box(x, h - 0.14, -y, w + 0.47, 0.746, d + 0.47, zinc, angle);
    q.box(x, h + 0.576, -y, w + 0.11, 0.223, d + 0.11, white, angle);
    q.box(x, h + 0.795, -y, w - 0.174, 0.16, d - 0.174, 0xc8d5da, angle);
    q.box(x, h + 0.944, -y, w - 0.584, 0.108, d - 0.584, 0xeaf2ee, angle);
  }
  for (const [x, y, d, h] of [
    [-21.06, 14.62, 0.477, 1.216],
    [-21.2, 20.784, 0.652, 1.41],
    [-6.554, 20.319, 0.416, 0.771],
  ]) {
    const z = height(x);
    q.box(x, z - 0.129, -y, d + 0.821, 0.242, d + 0.818, zinc, angle);
    q.column(x, z + 0.044, -y, d, h, lead);
    q.column(x, z + h, -y, d + 0.297, 0.132, zinc);
  }
  for (const x of [-31.71, -22.496, -13.12, -3.591, 5.764])
    q.box(x, height(x) - 0.053, -22.79, 0.113, 0.111, 41.061, 0x605d5f, angle);
  q.box(-2.502, 41.736, -9.189, 1.34, 0.235, 2.668, cement);
  q.box(-2.502, 41.957, -9.189, 0.791, 0.076, 2.041, ink);
}

export function drawLopezBays(f, p) {
  if (f.front) {
    lobby(f, p);
    membrane(f, p);
  } else if (facing(f, 218.59)) {
    if (f.base > 11 && f.base < 27) stair(f, p);
    else if (!f.base && f.w > 11) {
      const right = f.w > 12;
      bay(f, p, right);
      const l = right ? -0.765 : 0.147,
        r = right ? f.w + 0.52 : f.w + 0.357;
      p.apron(
        [
          [l, 0],
          [r, 0],
          [r, right ? 6.721 : 6.41],
          [l, right ? 6.61 : 6.285],
        ],
        brick,
        false,
        "brick",
      );
    }
  } else if (facing(f, 128.59)) {
    if (f.w > 56) passage(f, p);
    else if (f.w > 3 && f.w < 4) cheeks(f, p);
  } else if (facing(f, 38.59) && f.w > 40) back(f, p);
  return true;
}
