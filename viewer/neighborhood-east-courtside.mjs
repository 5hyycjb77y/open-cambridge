// Two courts, one continuous building. Plan coordinates in feet run
// to the right along the three Prospect gables and back toward Tremont.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink } from "./neighborhood-east-joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { light, letters } from "./shopfronts/joinery.mjs";
import { wallSections } from "./shopfronts/arcade.mjs";
import { rail } from "./district-stonework.mjs";

const cream = 0xe8dfca,
  linen = 0xd4cab4,
  buff = 0xcac7aa,
  oxide = 0x9e5946;
const zinc = 0x505057,
  slate = 0x45494f,
  shadow = 0x503d34,
  stone = 0xb7b1a2,
  court = 0xb87b5e;
const width = 81.319,
  shoulder = 39.064,
  edge = 20.16,
  back = 21.645;
const gables = [
  [0, 7.6, 16.62, 29.71],
  [28.125, 39.6, 51.512, 31.849],
  [63.34, 71.7, width, 29.51],
];
const west = -76.714,
  east = -22.93,
  low = 45.498,
  bridge = -25.393;
const rise = 5.074,
  cut = 7.864,
  flat = 29.284,
  high = 29.883;
const lintel = 10.286;

export const courtside = {
  5600: site("462-16", "188 Prospect and 19 Tremont", "wood", buff, 3, 297.451, "residential", {
    sourceParcels: "[[7439,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 34.151,
    sourceHeight: 34.8,
    frontWidth: width,
    address: "188 Prospect Street and 19 Tremont Street",
    roof: slate,
    brickAxis: [-0.461, -0.8874],
    upper: true,
    section: true,
    minH: 5.6,
    requiresTerrain: true,
    keepAutomatic: true,
    displayShape: joined,
    courtView: [3189, -2966, 3217, -2993],
    exteriorSource: {
      label: "19 Tremont Street, Unit 2 · courtyard photograph",
      url: "https://www.trulia.com/home/19-tremont-st-2-cambridge-ma-02139-113265879",
    },
    exteriorNote:
      "One continuous building serves both courts. Listing photographs show three glazed doors facing Tremont, twin balcony rails and a covered opening. The City views show two pairs of doors under the Prospect gables. The 2021 laser survey guides the roof pitches. The passage, return windows, colors and paving are estimates.",
  }),
};

// Follow the actual intersections of the four pitches and the three
// small cross ridges. The dormers in the source have open bottoms laid
// over a continuous slope. Give their cheeks, sills and flashing common
// edges with that slope. Retain the small setbacks on the eastern eaves.
function joined(shape, { base }) {
  if (base !== 15.43990421295166 || signature(shape) !== 1647131445) return shape;
  const vertices = Array.from(shape.vertices),
    x = vertices[78 * 3],
    y = vertices[78 * 3 + 1];
  const dx = vertices[79 * 3] - x,
    dy = vertices[79 * 3 + 1] - y;
  const u = dx / Math.hypot(dx, dy),
    v = dy / Math.hypot(dx, dy);
  function set(i, s, t, z) {
    vertices[i * 3] = x + u * s - v * t;
    vertices[i * 3 + 1] = y + v * s + u * t;
    vertices[i * 3 + 2] = base + z;
  }
  const ridge = 20.589,
    valley = 22.57,
    leftCap = -56.862;
  const front = (y) => edge + 0.665 * y;
  const tilt = (front(ridge) - back) / (shoulder - ridge);
  const rear = (y) => back + (shoulder - y) * tilt;
  const join = rear(valley);
  set(37, 0, ridge, front(ridge));
  set(80, width, ridge, front(ridge));
  set(58, width, shoulder, back);
  set(38, 0, valley, join);
  set(19, 1.271, valley, join);
  set(20, 1.271, shoulder, back);
  set(18, 1.271, shoulder, high);
  for (const [i, [a, b, c, z]] of gables.entries()) {
    const [left, peak, right, tip] = [
      [40, 35, 36, 34],
      [44, 43, 41, 42],
      [33, 31, 32, 30],
    ][i];
    set(left, a, 0, edge);
    set(right, c, 0, edge);
    set(peak, b, 0, z);
    set(tip, b, (z - edge) / 0.665, z);
  }
  const cross = (28.38 - edge) / (0.665 - 0.178);
  for (const [s, a, b] of [
    [0, 76, 39],
    [1.271, 29, 27],
  ]) {
    set(a, s, rise, front(rise));
    set(b, s, cross, front(cross));
  }
  // For each dormer, run to the rear slope at the ridgeward seam.
  for (const [x, t, z, top, foot, k] of [
    [3.153, shoulder, 29.72, 12, 13, 14],
    [29.45, shoulder, 29.72, 15, 17, 16],
    [34.207, 38.71, 29.847, 6, 7, 8],
    [61.703, 38.71, 29.847, 9, 11, 10],
    [64.568, 38.505, 29.904, 0, 1, 2],
    [79.045, 38.505, 29.904, 3, 5, 4],
  ]) {
    set(top, x, t, z);
    set(foot, x, t, rear(t));
    set(k, x, valley, join);
    if (t < shoulder) set(vertices.length / 3, x, shoulder, back);
  }
  // The bridge has one notch in the high wall and a low extension at
  // each end. Its lowest pitch continues all the way to 19 Tremont.
  const lowRoof = (t) => 29.057 - 0.165 * t;
  const lowRidge = 25.127,
    turn = 35.595;
  for (const [s, i, j] of [
    [west, 51, 50],
    [leftCap, 53, 67],
  ]) {
    set(i, s, 4.765, 21.166);
    set(j, s, lowRidge, lowRoof(lowRidge));
  }
  set(55, leftCap, cut, 21.166 + ((lowRoof(lowRidge) - 21.166) * (cut - 4.765)) / (lowRidge - 4.765));
  set(47, west, low, lowRoof(low));
  set(45, east, low, lowRoof(low));
  set(57, east, shoulder, lowRoof(shoulder));
  set(61, bridge, shoulder, high);
  set(62, bridge, shoulder, lowRoof(shoulder));
  for (const [s, i, j] of [
    [bridge, 63, 64],
    [leftCap, 66, 65],
  ]) {
    set(i, s, turn, lowRoof(turn));
    set(j, s, turn, 30.4);
  }
  for (const [i, s] of [
    [68, leftCap],
    [21, -42.682],
    [25, -37.848],
  ])
    set(i, s, valley, join);
  set(23, -42.682, cut, 20.73);
  set(26, -37.848, cut, 20.73);
  for (const [i, s] of [
    [69, leftCap],
    [22, -42.682],
    [24, -37.848],
    [73, bridge],
  ])
    set(i, s, cut, 29.745);
  set(75, bridge, rise, flat);
  set(28, 1.271, rise, flat);

  // Split the four vertical T joins and replace only the roof triangles
  // below the dormers. Extra points 81–84 lie on the long rear wall.
  const index = [];
  for (let i = 0; i < shape.index.length; i += 3) {
    switch (i / 3) {
      case 34: {
        const line = [20, 13, 17, 81, 82, 83, 84, 58];
        for (let j = 1; j < line.length; j++) index.push(line[j], 59, line[j - 1]);
        break;
      }
      case 36:
        index.push(59, 57, 20, 20, 57, 18);
        break;
      case 48:
        index.push(54, 70, 23, 54, 23, 22);
        break;
      case 49:
        index.push(69, 55, 22, 55, 54, 22);
        break;
      case 53:
        index.push(24, 26, 72, 26, 71, 72);
        break;
      case 87:
        index.push(67, 50, 55, 55, 50, 53);
        break;
      case 96:
      case 97:
      case 98:
      case 99:
        break;
      default:
        index.push(...shape.index.slice(i, i + 3));
    }
  }
  const line = [80, 4, 2, 10, 8, 16, 14, 19, 38];
  for (let j = 1; j < line.length; j++) index.push(37, line[j - 1], line[j]);
  index.push(80, 58, 4, 4, 58, 5, 5, 58, 84);
  for (const [a, b, c, d] of [
    [19, 14, 13, 20],
    [16, 8, 7, 17],
    [7, 11, 82, 81],
    [10, 2, 1, 11],
    [1, 5, 84, 83],
  ])
    index.push(a, b, c, a, c, d);
  index.push(17, 7, 81, 11, 1, 83, 11, 83, 82);
  return { ...shape, vertices, index };
}

// Keep the courses continuous through the change of paint and cut the
// openings out of the same triangles. A null depth opens onto the court.
// Several rear frames share individual long triangles, so run to infinity.
function lining(f, breaks = [], top = lintel) {
  const spans = [];
  let x = -Infinity;
  for (const [l, r, d] of breaks) {
    spans.push([x, l, 0]);
    if (d != null) spans.push([l, r, d]);
    x = r;
  }
  spans.push([x, Infinity, 0]);
  f.recess = (face) => {
    const wall = face[2].district;
    const red = wall && { ...wall, color: wall.color.clone().setHex(oxide) };
    return wallSections(f, [
      ...spans.map(([l, r, d]) => [l, r, -Infinity, top, d, red]),
      [-Infinity, Infinity, top, Infinity, 0],
    ])(face);
  };
}

function casing(f, p, x, h, w, a, z) {
  for (const dir of [-1, 1]) p.box(x + dir * (w / 2 + 0.239), h - 0.15, z - 0.061, 0.304, a + 0.37, 0.227, cream);
  p.box(x, h + a + 0.103, z - 0.036, w + 0.802, 0.266, 0.299, cream);
  p.box(x, h - 0.239, z - 0.004, w + 0.863, 0.203, 0.411, linen);
  if (f.fine) p.box(x, h + a + 0.276, z + 0.01, w + 0.853, 0.073, 0.361, linen);
}
function sash(f, p, x, h, w = 2.732, a = 5.394, n = 1, z = 0.143) {
  // A six-light upper sash. Mullions between adjoining sash are heavier.
  light(f, p, x, h, w, a, { rows: 2, frame: ink, kind: 0, z, bar: 0.122 });
  casing(f, p, x, h, w, a, z);
  for (let i = 1; i < n; i++) p.box(x + (i / n - 0.5) * w, h, z + 0.073, 0.213, a, 0.135, ink);
  if (!f.fine) return;
  const pane = w / n;
  for (let j = 0; j < n; j++)
    for (const s of [1, 2]) {
      p.box(x - w / 2 + pane * (j + s / 3), h + a / 2, z + 0.047, 0.053, a / 2, 0.084, ink);
    }
  p.box(x, h + a * 0.75, z + 0.058, w, 0.057, 0.082, ink);
}
function door(f, p, x, h, w, a, dir = 1, d = 0) {
  const z = 0.152 - d;
  p.box(x, h, z - 0.081, w + 0.362, a, 0.176, ink);
  light(f, p, x, h + 0.55, w - 0.295, a - 0.864, {
    kind: 3,
    cols: 3,
    rows: 5,
    frame: ink,
    z: z + 0.046,
    bar: 0.086,
  });
  casing(f, p, x, h + 0.084, w + 0.267, a - 0.163, z);
  if (!f.fine) return;
  p.box(x, h + 0.026, z + 0.148, w + 0.434, 0.071, 0.366, stone);
  for (const y of [2.916, 3.383]) {
    p.column(x + dir * (w / 2 + 0.008), h + y, z + 0.183, 0.153, 0.17, linen);
    p.box(x + dir * (w / 2 + 0.008), h + y + 0.02, z + 0.106, 0.157, 0.167, 0.134, zinc);
  }
}
function lantern(f, p, x, y, z = 0) {
  if (!f.fine) return;
  p.box(x, y + 0.62, z + 0.085, 0.227, 0.528, 0.268, zinc);
  p.box(x, y + 0.806, z + 0.338, 0.114, 0.083, 0.552, ink);
  p.column(x, y, z + 0.578, 0.493, 0.709, 0xffdfaa);
  p.column(x, y - 0.098, z + 0.578, 0.547, 0.097, ink);
  p.column(x, y + 0.634, z + 0.578, 0.662, 0.163, zinc);
  for (const s of [-1, 1]) p.box(x + s * 0.157, y, z + 0.743, 0.065, 0.646, 0.066, ink);
}
function apronSteps(f, p, l, r, h, d, steps = 2, offset = 0) {
  const c = (l + r) / 2,
    bottom = ground(f, c, offset + d);
  for (let i = 0; i < steps; i++) {
    const high = h - ((h - bottom) * i) / steps;
    const inner = offset + (i === 0 ? 0 : d - steps + i);
    const depth = i === 0 ? d - steps + 1 : 1;
    p.box(c, -0.29, inner + depth / 2, r - l, high + 0.2, depth, stone);
    p.box(c, high - 0.109, inner + depth / 2 + 0.043, r - l + 0.055, 0.113, depth + 0.089, linen);
  }
}

function gutter(f, p, l, r, h, depth = 0.867) {
  const x = (l + r) / 2,
    w = r - l;
  p.box(x, h - 0.56, depth / 2, w, 0.449, depth + 0.056, linen);
  p.box(x, h - 0.203, depth, w, 0.313, 0.258, zinc);
  if (f.fine) p.box(x, h - 0.429, depth, w, 0.182, 0.157, cream);
}
function pipe(p, x, h) {
  p.column(x, 0.26, 0.364, 0.224, h - 0.26, zinc);
  for (const a of [1.182, 9.28, h - 1.24]) p.column(x, a, 0.364, 0.267, 0.106, ink);
}
function belt(f, p, l, r, h = lintel) {
  p.box((l + r) / 2, h - 0.148, 0.112, r - l, 0.476, 0.272, cream);
  if (f.fine) p.box((l + r) / 2, h + 0.224, 0.149, r - l, 0.123, 0.344, linen);
}
function flanks(p, f, h) {
  for (const x of [0.259, f.w - 0.259]) p.box(x, 0.331, 0.063, 0.518, h - 0.533, 0.172, cream);
}
function hood(f, p, a, b, h) {
  // Shingled pent over the change in siding.
  gutter(f, p, a, b, h, 0.937);
  p.form(
    [
      [a, h - 0.054, 0.991],
      [b, h - 0.054, 0.991],
      [b, h + 0.431, -0.028],
      [a, h + 0.431, -0.028],
    ],
    0,
    slate,
    "plan",
  );
  if (f.fine) p.box((a + b) / 2, h + 0.389, 0.08, b - a, 0.105, 0.14, zinc);
}
// Two unusually deep pockets below the row of five groups of three.
// The doors stand side by side on a shared landing in each pocket.
// The piers, sills and soffits are all on the street side of that plane.
function lobby(f, p, l, r, d) {
  const c = (l + r) / 2;
  p.box(c, lintel - 0.218, -d / 2, r - l, 0.23, d + 0.227, linen);
  for (const dir of [-1, 1]) {
    const edge = c + (dir * (r - l)) / 2;
    p.box(edge, 0.071, -d / 2, 0.16, lintel - 0.202, d + 0.073, shadow);
    p.box(edge, 0.118, 0.044, 0.455, lintel - 0.153, 0.411, cream);
    p.box(edge - dir * 0.397, 0.189, -d + 0.064, 0.642, lintel - 0.266, 0.188, oxide);
    if (f.fine) {
      p.box(edge, 0.29, 0.071, 0.61, 0.666, 0.51, stone);
      p.box(edge, 9.787, 0.051, 0.658, 0.422, 0.577, linen);
    }
    door(f, p, c + 2.019 * dir, 1.437, 3.04, 7.24, -dir, d);
  }
  apronSteps(f, p, l + 0.242, r - 0.242, 1.437, d + 1.03, 2, -d);
  lantern(f, p, c, 8.83, -d);
  if (f.fine) p.column(c, 9.685, -1.337, 0.576, 0.242, 0xffe0ae);
}
function front(f, p) {
  const steps = [
    [25.65, 39.205, 4.29],
    [56.29, 69.829, 4.26],
  ];
  lining(f, steps);
  for (const [l, r, d] of steps) lobby(f, p, l, r, d);
  belt(f, p, 0, width);
  flanks(p, f, edge);
  for (const x of [
    3.61, 8.11, 12.51, 20.52, 24.81, 29.01, 35.62, 39.921, 44.215, 51.113, 55.415, 59.735, 67.023, 71.434, 75.906,
  ])
    sash(f, p, x, 12.923, 2.724, 5.195);
  for (const x of [5.397, 13.106, 21.542, 43.471, 51.985]) sash(f, p, x, 3.62, 2.82, 5.828);
  for (const [l, c, r, h] of gables) {
    for (const [x, a, t, b] of [
      [l, edge, c, h],
      [c, h, r, edge],
    ]) {
      rail(p, x, a, t, b, 0.289, 0.622, 0.84, cream);
      rail(p, x, a + 0.134, t, b + 0.134, 0.375, 0.177, 0.99, slate);
      if (f.fine) rail(p, x, a - 0.284, t, b - 0.284, 0.68, 0.155, 0.155, linen);
    }
  }
  gutter(f, p, 16.61, 28.14, edge);
  gutter(f, p, 51.506, 63.36, edge);
  for (const x of [16.81, 49.133]) pipe(p, x, edge - 0.301);
  // A short offset from the valley to the pipe.
  rail(p, 49.133, edge - 0.26, 51.863, edge - 0.26, 0.342, 0.212, 0.237, zinc);

  // Follow the brick court up to the strip at 190 Prospect, leaving
  // the stonework of that independent back door untouched.
  p.apron(
    [
      [-1.862, -0.088],
      [71.948, -0.088],
      [71.782, 21.174],
      [69.224, 21.202],
      [69.17, 34.13],
      [67.427, 34.155],
      [67.418, 38.463],
      [51.108, 38.439],
      [46.36, 38.314],
      [38.319, 38.18],
      [38.269, 37.352],
      [34.303, 37.357],
      [34.181, 38.152],
      [-2.222, 38.135],
    ],
    court,
    false,
    "brick",
  );
  for (const [x, z] of [
    [7.141, 18.138],
    [16.59, 18.181],
    [26.047, 18.253],
    [35.404, 18.365],
    [44.911, 18.379],
    [54.154, 18.628],
    [63.23, 18.813],
  ]) {
    p.apron(
      [
        [x, 3.91],
        [x + 0.126, 3.91],
        [x + 0.119, z],
        [x - 0.007, z],
      ],
      0xeedad0,
      true,
      "stripe",
    );
  }
  // Three small clusters of flues on the high, nearly flat part of
  // the roof. Use the slope at each curb instead of a shared datum.
  if (f.fine)
    for (const [x, y] of [
      [-53.57, 27.36],
      [-52.35, 27.32],
      [-51.066, 27.32],
      [-52.35, 28.943],
      [-29.05, 26.043],
      [-28.011, 26.025],
      [-28.06, 27.61],
      [-26.98, 26.034],
      [-4.05, 23.44],
      [-2.804, 23.453],
      [-0.937, 23.485],
      [-0.98, 25.164],
    ]) {
      const z = 36.053 - 0.158 * y;
      p.column(x, z - 0.223, -y, 0.413, 1.256, linen);
      p.column(x, z + 0.872, -y, 0.489, 0.166, zinc);
    }
}
// 19 Tremont has two flights, not three. The first pair of doors
// shares a wide landing. The other door has steps on both sides.
function nineteen(f, p) {
  lining(f, [], 11.43);
  hood(f, p, -0.65, f.w + 0.89, 11.557);
  gutter(f, p, -0.985, f.w + 1.102, f.h + 0.163, 1.236);
  flanks(p, f, 11.57);
  for (const x of [4.588, 9.314, 14.02, 19.321, 23.814, 28.562]) sash(f, p, x, 14.201, 2.731, 5.26);
  for (const x of [4.598, 28.572]) sash(f, p, x, 3.983, 2.678, 6.046);
  // The triples on the right have only one casing each.
  sash(f, p, 47.25, 14.118, 8.46, 5.251, 3);
  sash(f, p, 47.25, 3.986, 8.407, 5.946, 3);
  apronSteps(f, p, 11.146, 22.208, 1.39, 2.708);
  apronSteps(f, p, 32.241, 39.514, 1.37, 2.647);
  for (const [x, h, dir] of [
    [14.036, 1.39, -1],
    [19.319, 1.39, 1],
    [35.79, 1.37, 1],
  ])
    door(f, p, x, h, 2.984, 7.387, dir);
  for (const x of [10.274, 22.986, 39.589]) lantern(f, p, x, 8.081);
  pipe(p, 0.327, f.h - 0.333);
  pipe(p, f.w - 0.363, f.h - 0.313);
  if (f.fine) {
    for (const [x, k] of [
      [12.128, "1"],
      [21.291, "2"],
      [37.761, "3"],
    ])
      letters(f, p, x, 7.667, 0.267, 0.248, 0.272, k, zinc);
    // Trim at the end of the pent, and the two short lateral treads.
    for (const [x, j] of [
      [10.636, 1],
      [22.714, -1],
      [31.732, 1],
      [40.011, -1],
    ]) {
      const y = (j === 1 ? ground(f, x - 0.38, 1) : ground(f, x + 0.38, 1)) + 0.52;
      p.box(x, -0.19, 0.824, 0.998, y + 0.124, 1.738, stone);
      p.box(x, y - 0.079, 0.824, 1.063, 0.088, 1.783, linen);
    }
  }
}

// Small Juliet guards beneath the paired doors of the taller wing.
// In the closer view the balusters bow out at the middle height.
function guard(f, p, x, y) {
  p.box(x, y - 0.184, 0.346, 6.678, 0.261, 0.84, cream);
  p.box(x, y + 2.848, 0.703, 6.648, 0.163, 0.206, cream);
  p.box(x, y + 0.141, 0.681, 6.418, 0.131, 0.135, ink);
  for (const sign of [-1, 1]) p.box(x + sign * 3.236, y, 0.681, 0.128, 2.982, 0.14, cream);
  if (!f.fine) return;
  for (let k = 0; k < 15; k++) {
    const q = pivot(p, x + (k - 7) * 0.406, 0, -Math.PI / 2);
    rail(q, 0.676, y + 0.16, 0.911, y + 1.31, 0, 0.056, 0.071, ink);
    rail(q, 0.911, y + 1.31, 0.676, y + 2.87, 0, 0.056, 0.071, ink);
  }
}
function porchLights(f, p, c, reverse) {
  for (const dir of [-1, 1]) {
    const x = c + dir * (reverse ? 8.137 : 7.94);
    sash(f, p, x, reverse ? 13.262 : 13.127, reverse ? 2.653 : 2.522, reverse ? 5.976 : 5.722);
    sash(f, p, x, reverse ? 23.218 : 23.15, 2.56, reverse ? 5.247 : 4.914);
  }
  for (const [h, a] of [
    [11.415, 6.593],
    [21.521, 6.064],
  ]) {
    light(f, p, c, h, 5.823, a, { cols: 6, rows: 5, z: 0.213, bar: 0.082, frame: ink, kind: 0 });
    casing(f, p, c, h, 5.823, a, 0.224);
    p.box(c, h, 0.28, 0.212, a, 0.126, ink);
    guard(f, p, c, h - 0.015);
  }
  hood(f, p, -0.36, c - 3.358, 20.629);
  hood(f, p, c + 3.358, f.w + 0.343, 20.629);
  gutter(f, p, -0.9, f.w + 0.87, f.h + 0.182, 1.195);
  belt(f, p, 0, f.w);
}
function vents(f, p) {
  // Three outdoor condensers stand perpendicular to this wall.
  for (const x of [10.851, 12.614, 14.379]) {
    p.box(x, 0.291, 2.546, 1.13, 2.611, 3.237, linen);
    p.box(x, 2.772, 2.546, 1.23, 0.134, 3.303, cream);
    if (!f.fine) continue;
    p.box(x, 1.17, 4.181, 0.697, 0.624, 0.105, zinc);
    for (const dir of [-1, 1]) {
      p.box(x + dir * 0.57, 1.592, 2.576, 0.057, 1.012, 2.746, zinc);
      for (let i = 0; i < 7; i++) p.box(x + dir * 0.602, 1.611 + i * 0.144, 2.576, 0.056, 0.048, 2.794, linen);
    }
    p.box(x, 3.173, 0.236, 0.676, 0.958, 0.589, linen);
    p.column(x, 1.053, 0.248, 0.136, 2.396, cream);
  }
}

// The visible gap beside the stairs lines up between the two courts.
// Cut both ends. This is a visual estimate only. Walk still collides
// with the measured building and uses the original footprint for picks.
function passage(f, p, reverse) {
  const depth = 3.681,
    bottom = reverse ? 1.834 : 2.319;
  const l = 2.667,
    r = 5.165,
    s = 8.85;
  const c = reverse ? 13.054 : 12.761;
  const tx = (x) => (reverse ? 1.271 - bridge - x : x);
  const low = Math.min(tx(l), tx(s)),
    hi = Math.max(tx(l), tx(s));
  const pocket = tx((s + r) / 2);
  const cuts = reverse
    ? [
        [low, tx(r), depth],
        [tx(r), hi, null],
      ]
    : [
        [low, r, null],
        [r, hi, depth],
      ];
  lining(f, cuts);
  porchLights(f, p, c, reverse);
  const d = tx(l);
  // The far end post beside 19 has its number painted vertically.
  for (const x of [d, tx(r), tx(s)]) p.box(x, 0, 0.016, 0.345, lintel, 0.449, cream);
  letters(f, p, d, 7.432, 0.271, 0.455, 0.341, "19", zinc);
  if (reverse) letters(f, p, tx(r), 7.864, 0.265, 0.583, 0.33, "188", zinc);
  p.box(pocket, lintel - 0.13, -depth / 2, s - r, 0.208, depth + 0.137, linen);
  p.box(tx(s), 0, -depth / 2, 0.208, lintel, depth, oxide);
  door(f, p, pocket, bottom, 2.858, reverse ? 6.963 : 6.689, reverse ? -1 : 1, depth);
  apronSteps(f, p, Math.min(tx(r), tx(s)), Math.max(tx(r), tx(s)), bottom, depth + 2.97, 3, -depth);
  if (f.fine) {
    const guard = pivot(p, tx(s), 0, -Math.PI / 2);
    rail(guard, -0.624, bottom + 2.776, 0.77, bottom + 2.776, 0, 0.1, 0.128, zinc);
    rail(guard, 0.77, bottom + 2.776, 3.055, 3.633, 0, 0.101, 0.129, zinc);
    for (const [x, z] of [
      [0.77, bottom],
      [2.985, 1.021],
    ])
      guard.box(x, z - 0.169, 0, 0.129, 2.992, 0.09, zinc);
    p.column(pocket, 9.783, -1.213, 0.518, 0.42, linen);
  }
  if (reverse) {
    sash(f, p, c, 4.052, 5.432, 5.265, 2);
    return;
  }
  const length = shoulder - rise;
  for (const x of [l, r]) p.box(x, 0.001, -length / 2, 0.194, lintel, length, shadow);
  p.box((l + r) / 2, lintel - 0.181, -length / 2, r - l, 0.204, length, linen);
  p.box((l + r) / 2, -0.167, -length / 2, r - l, 0.652, length, stone);
  // Two additional leaves address the courtyard on the Prospect side.
  sash(f, p, c, 4.142, 5.376, 5.083, 2);
  for (const x of [17.753, 22.439]) {
    door(f, p, x, 2.109, 2.742, 6.551, x < 20 ? -1 : 1);
    apronSteps(f, p, x - 2.12, x + 2.12, 2.109, 3.066, 3);
  }
  lantern(f, p, 19.953, 8.56);
  vents(f, p);
}
// On the garden side the top windows occupy three different shallow
// dormers. The long siding courses continue under the gaps between them.
function garden(f, p) {
  if (f.base > 0) {
    if (Math.abs(f.w - 31.469) < 0.02) {
      for (const x of [14.445, 18.539]) {
        light(f, p, x, 2.05, 2.051, 2.132, { rows: 2, cols: 2, bar: 0.122, frame: ink, kind: 0 });
        casing(f, p, x, 2.05, 2.051, 2.132, 0.165);
      }
      gutter(f, p, -0.292, f.w + 0.9, f.h + 0.221, 1.055);
    } else if (f.w > 10) {
      for (const x of f.w > 20 ? [3.531, 7.96, 12.419, 18.686, 23.593] : [4.47, 9.786])
        sash(f, p, x, 1.111, 2.47, 4.761);
      gutter(f, p, -0.408, f.w + 0.395, f.h + 0.138, 0.992);
    }
    return;
  }
  if (Math.abs(f.w - (east - west)) < 0.012) return nineteen(f, p);
  if (Math.abs(f.w - 24.201) < 0.012) return passage(f, p, true);
  lining(f);
  belt(f, p, 0, f.w);
  const short = f.w < 30;
  hood(f, p, short ? -0.484 : 1.187, f.w + 0.446, 21.646);
  const groups = short
    ? [3.426, 7.856, 12.301, 18.412, 22.941]
    : [4.946, 9.384, 13.839, 20.387, 24.996, 29.592, 36.491, 40.916, 45.332];
  for (const x of groups) sash(f, p, x, 13.578);
  if (short) {
    for (const x of groups) sash(f, p, x, 23.014, 2.494, 4.724);
    gutter(f, p, -0.34, f.w + 0.471, 29.786, 1.12);
    sash(f, p, 7.874, 3.642, 5.746, 5.632, 2);
    sash(f, p, 20.626, 3.642, 5.746, 5.632, 2);
    pipe(p, 15.733, 21.2);
  } else {
    for (const x of [6.715, 21.391, 36.857]) sash(f, p, x, 3.624, 5.626, 5.65, 2);
    pipe(p, 15.211, 21.2);
    pipe(p, 32.409, 21.2);
  }
}
function ends(f, p) {
  if (f.base || f.w < 6.06) return;
  const short = f.w < 7;
  const atTremont = !facing(f, 207.45) || short;
  const top = atTremont ? 11.43 : lintel;
  lining(f, [], top);
  belt(f, p, 0, f.w, top);
  if (short) return;
  const crest = atTremont ? low - 25.127 : 20.589;
  const z = atTremont ? 24.915 : edge + 0.665 * crest;
  const right = atTremont ? 21.166 : back;
  rail(p, 0, f.h, crest, z, 0.342, 0.418, 0.832, cream);
  rail(p, crest, z, f.w, right, 0.342, 0.418, 0.832, cream);
  if (atTremont) return;
  hood(f, p, 0, f.w, 21.404);
  sash(f, p, crest, 23.124, 2.397, 4.416);
  for (const x of [5.864, 16.837, 26.879, 31.437]) sash(f, p, x, 13.061);
  for (const x of [5.92, 16.812, 29.108]) sash(f, p, x, 3.924, 2.635, 5.323);
}
// The trees obscure much of the short north return. Keep the cut,
// pitched strip and the few broad openings beside the court.
function notch(f, p) {
  lining(f);
  belt(f, p, 0, f.w);
  if (f.w < 6) return;
  if (f.h < 22) {
    gutter(f, p, -0.916, f.w + 0.731, 21.311);
    return;
  }
  gutter(f, p, 0, f.w, f.h + 0.074);
  hood(f, p, 0, f.w, 20.609);
  if (f.w < 13) {
    for (const y of [4.423, 13.433, 23.653]) sash(f, p, 8.103, y, 5.792, 4.875, 2);
    pipe(p, f.w - 0.351, 20.132);
  }
}
// Continue the same surface to both landings. The north edge follows
// the edge of the paving at 17 Tremont, just short of its drive.
function paving(p) {
  p.apron(
    [
      [-25.318, -5.061],
      [-0.054, -5.061],
      [-0.054, -0.088],
      [-1.862, -0.088],
      [-1.997, 13.815],
      [-25.765, 13.691],
    ],
    court,
    false,
    "brick",
  );
  p.apron(
    [
      [-76.913, -45.486],
      [-22.878, -45.486],
      [-22.878, -49.098],
      [-25.359, -49.15],
      [-26.946, -50.243],
      [-71.595, -50.935],
      [-71.286, -67.832],
      [-76.994, -67.827],
    ],
    court,
    false,
    "brick",
  );
  p.apron(
    [
      [-22.878, -39.06],
      [-14.23, -39.06],
      [-14.209, -69.361],
      [-17.079, -69.001],
      [-21.77, -68.701],
      [-22.614, -51.47],
      [-25.359, -49.15],
      [-22.878, -49.098],
    ],
    court,
    false,
    "brick",
  );
}
// These runs are specific to the joined roof. In particular, leave
// the unmodified City walls alone if a replacement tile fails the guard.
export function drawCourtside(f, p) {
  const matches = (w, h) => Math.abs(f.w - w) < 0.01 && Math.abs(f.h - h) < 0.01;
  if (f.front) {
    if (matches(width, edge)) {
      front(f, p);
      paving(p);
    }
    return;
  }
  if (facing(f, 117.451)) {
    if (
      matches(east - west, 21.55) ||
      matches(51.869, back) ||
      matches(26.297, 29.72) ||
      matches(24.201, high) ||
      matches(31.469, 7.216) ||
      matches(27.496, 7.968) ||
      matches(14.477, 7.89)
    )
      garden(f, p);
    return;
  }
  if (facing(f, 297.451)) {
    if (matches(-bridge, flat)) return passage(f, p, false);
    if (matches(19.852, 21.166) || matches(14.18, 29.745) || matches(12.455, 29.745) || matches(4.834, 20.73))
      notch(f, p);
    return;
  }
  if (matches(40.733, 21.166) || matches(39.064, edge) || matches(6.434, 21.55)) ends(f, p);
}
