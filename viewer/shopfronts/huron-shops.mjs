// Huron Avenue and R.C. Kelley Street. The sloping masses in the City
// solid reach the ground where the photographs show striped sunshades.
import { glassBlock } from "../glass-blocks.mjs";
import { signature } from "../homes/roof-levels.mjs";
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { band, facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const huronShops = {
  10549: {
    bearing: 130.51,
    frontWidth: 94.784,
    kind: "brick",
    tone: 0x9e614e,
    roof: 0xc3c1b6,
    minW: 2.2,
    minH: 5,
    floors: 1,
    displayShape: underAwnings,
    paint: exterior,
    exteriorNote:
      "The deep display bays and the angled entrance at 135 follow the Huron Avenue photo gallery. The awning edges follow the 2021 laser returns. The 2010 solid fills the space below them. The opening depths, finishes, interior displays and hidden windows are illustrative.",
  },
};

// Only the old awning projections and the divides in the two walls
// behind them are removed from the illustrated copy. Keep the original
// four corners, the diagonal at 135, and the high roof as surveyed.
function underAwnings(shape) {
  if (signature(shape) !== 3172932245) return shape;
  const vertices = new Float32Array(30);
  // Starting at the left end on Huron, lower and upper jamb from each
  // of the five corners in order around the shop.
  const pairs = [4, 5, 16, 14, 36, 35, 3, 0, 1, 2];
  for (const [i, v] of pairs.entries()) vertices.set(shape.vertices.subarray(v * 3, v * 3 + 3), 3 * i);
  const index = [1, 3, 7, 1, 7, 9, 3, 5, 7, 0, 6, 2, 0, 8, 6, 2, 6, 4];
  for (let i = 0; i < 10; i += 2) {
    const j = (i + 2) % 10;
    index.push(i, j, j + 1, i, j + 1, i + 1);
  }
  return { ...shape, vertices, index: new Uint32Array(index) };
}

const zinc = 0xaaa9a8,
  edge = 0x746f72,
  pale = 0xd4d2c9,
  cream = 0xf1ebda,
  navy = 0x263555,
  iron = 0x312f32,
  brass = 0xa88b52,
  stone = 0xc3bbac;
const bays = [0.86, 5.98, 19.12, 33.36, 59.33, 72.46, 85.11, 93.41];

// Most of the points on the cloth are near 12.5 ft at the wall, losing
// about 0.73 ft per foot outward. Leave the ends open under the fabric.
// The outer edge of the diagonal canopy is a little lower and narrower.
function awning(f, p, a, b, corner = false) {
  const out = corner ? 3.95 : 3.55,
    top = corner ? 12.87 : 12.62,
    low = top - (corner ? 0.77 : 0.73) * (out - 0.19),
    trim = corner ? 0.17 : 0.04;
  const strips = f.fine ? Math.round((b - a) / 0.416) : 1;
  for (let i = 0; i < strips; i++) {
    // Redraw the same seams on the slope and the hanging valance.
    const t = i / strips,
      u = (i + 1) / strips;
    for (const [l, r, cloth] of f.fine
      ? [
          [t, t + (u - t) * 0.31, 0xcac4af],
          [t + (u - t) * 0.31, u, 0x524e4f],
        ]
      : [[t, u, 0x686466]]) {
      const x = a + trim + (b - a - 2 * trim) * l,
        z = a + trim + (b - a - 2 * trim) * r;
      p.form(
        [
          [a + (b - a) * l, top, 0.28],
          [x, low, out],
          [z, low, out],
          [a + (b - a) * r, top, 0.28],
        ],
        0,
        cloth,
        "plan",
      );
      p.box((x + z) / 2, low - 0.682, out - 0.041, z - x, 0.694, 0.084, cloth);
    }
  }
  p.box((a + b) / 2, top - 0.102, 0.278, b - a + 0.126, 0.18, 0.225, edge);
  if (!f.fine) return;
  const n = Math.ceil((b - a) / 8);
  for (let i = 0; i <= n; i++) {
    const q = pivot(p, a + 0.11 + ((b - a - 0.22) * i) / n, 0, -Math.PI / 2);
    rail(q, 0.16, low - 1.27, out - 0.14, low - 0.14, 0, 0.107, 0.095, iron);
    rail(q, 0.29, top - 0.154, out - 0.15, low - 0.079, 0, 0.092, 0.091, iron);
    q.box(0.286, low - 1.5, 0, 0.16, 0.57, 0.137, iron);
  }
}

function fascia(f, p, width, piers) {
  const x = width / 2;
  p.box(x, 12.29, 0.059, width, 3.713, 0.343, zinc);
  p.box(x, 12.41, 0.237, width, 0.208, 0.063, pale);
  p.box(x, 15.112, 0.249, width, 0.159, 0.073, pale);
  for (const u of piers) {
    p.box(u, -0.145, 0.138, 0.881, 15.656, 0.482, zinc);
    p.box(u, -0.15, 0.169, 1.035, 2.436, 0.557, pale);
    if (!f.fine) continue;
    p.box(u, 13.004, 0.403, 0.692, 1.923, 0.084, pale);
    p.box(u, 13.12, 0.47, 0.466, 1.701, 0.064, edge);
    p.box(u, 2.29, 0.412, 0.465, 10.486, 0.111, 0x989390);
    for (const h of [13.44, 13.965, 14.49]) p.box(u, h - 0.178, 0.526, 0.35, 0.356, 0.081, pale, 0.7854);
  }
  // The upper cornice continues over the unpainted brick on Kelley.
  band(f, p, 15.44, 0.335, 0.371, edge);
  band(f, p, 15.735, 0.309, 0.569, pale);
  band(f, p, 16.04, 0.576, 0.393, zinc);
  band(f, p, 16.57, 0.173, 0.829, edge);
  band(f, p, 16.729, 0.307, 1.042, pale);
  band(f, p, 17.015, 0.143, 1.134, zinc);
  if (!f.fine) return;
  const n = Math.max(2, Math.round(f.w / 2.67));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * f.w) / n;
    p.box(u, 16.129, 0.572, 0.273, 0.459, 0.726, pale);
    p.box(u, 16.039, 0.487, 0.314, 0.152, 0.491, edge);
    for (let j = -1; j <= 1; j++) p.box(u + (j * f.w) / n / 3, 15.467, 0.417, 0.22, 0.272, 0.131, pale);
  }
}

// Recesses cut only the stretch below each light bar. Continue the
// display, its low painted panels and window sill into the three deep bays.
function showcase(f, p, a, b, y, cols = 1) {
  const x = (a + b) / 2,
    w = b - a;
  p.box(x, -0.103, 0.101, w, y + 0.119, 0.287, zinc);
  p.box(x, y - 0.291, 0.236, w, 0.216, 0.476, pale);
  // Keep each room consistent around the return. Separate the restaurant,
  // the chocolate counter, the screened center shop and the eastern displays.
  const seed = y > 3.5 ? 0.63 : y > 3 ? 0.144 : y > 2.5 ? 0.85 : 0.316;
  const kind = y < 2.5 ? 6 : y < 3 ? 4 : 2;
  light(f, p, x, y, w - 0.251, 8.671 - y, { z: 0.28, kind, frame: zinc, cols, bar: 0.109, seed });
  light(f, p, x, 8.901, w - 0.251, 3.261, {
    z: 0.252,
    kind: glassBlock,
    frame: pale,
    cols: Math.ceil(w / 1.21),
    rows: 3,
    bar: 0.082,
  });
  p.box(x, 8.57, 0.271, w, 0.279, 0.292, zinc);
  if (!f.fine) return;
  const n = Math.ceil(w / 4.81);
  for (let i = 0; i < n; i++) {
    const u = a + (w * (i + 0.5)) / n;
    p.box(u, y - 1.764, 0.246, w / n - 0.28, 1.319, 0.095, edge);
    p.box(u, y - 1.639, 0.302, w / n - 0.485, 1.099, 0.058, zinc);
  }
}
function inset(f, p, a, b, d, heads, sill) {
  const y = ground(f, (a + b) / 2, -d + 0.32);
  const x = (a + b) / 2;
  const h = sill ? 12.32 : 9.79;
  const inside = pivot(p, 0, -d, 0);
  inside.box(x, y, 0.073, b - a, h - y, 0.146, zinc);
  p.box(x, h - 0.13, 0.067 - d / 2, b - a + 0.158, 0.196, d + 0.346, pale);
  p.box(x, -0.294, 0.114 - d / 2, b - a + 0.137, y + 0.325, d + 0.546, stone);
  for (const [edgeX, side] of [
    [a, 1],
    [b, -1],
  ]) {
    p.box(edgeX, -0.121, 0.108 - d / 2, 0.157, h + 0.13, d + 0.366, zinc);
    if (!sill) continue;
    const length = Math.hypot(d - 0.19, 0.263);
    const angle = side * Math.atan2(d - 0.19, 0.263);
    const panel = side > 0 ? pivot(p, edgeX, 0, angle) : pivot(p, edgeX - 0.263, 0.19 - d, angle);
    showcase(f, panel, 0.06, length - 0.06, sill);
  }
  for (const [u, width, color] of heads) {
    door(f, inside, u, width, 6.85, color, 0.17, y);
    if (sill)
      light(f, inside, u, y + 7.294, width - 0.112, h - y - 7.573, { kind: 4, frame: zinc, rows: 2, z: 0.22 });
  }
}

// Number 145 is painted over the left of the paired navy doors in the
// gallery. Keep the sign at the photographed opening, independent of the
// more widely spaced address points along the lot.
function shops(f, p) {
  const entries = [
    [1.37, 5.42, 0.77, [[3.521, 3.161, 0x37453e]]],
    [24.18, 28.65, 3.918, [[26.36, 3.07, iron]], 3.608],
    [
      42.13,
      51.263,
      3.552,
      [
        [45.09, 3.108, navy],
        [48.488, 3.112, navy],
      ],
      3.269,
    ],
    [63.824, 67.817, 4.235, [[65.832, 2.98, iron]], 2.715],
  ];
  const runs = [];
  let edgeX = -Infinity;
  for (const [a, b, d, doors, sill] of entries) {
    runs.push([edgeX, a, 0], [a, b, d, sill ? 12.32 : 9.79]);
    inset(f, p, a, b, d, doors, sill);
    edgeX = b;
  }
  runs.push([edgeX, Infinity, 0]);
  f.recess = arcade(f, 12.32, runs);
  // The door to the restaurant has a painted bar grid and a brass plate.
  const y = ground(f, 3.52, -0.45);
  for (let i = 1; i < 3; i++) p.box(2.01 + i, -0.01 + y + 0.53, -0.277, 0.101, 6.25, 0.135, 0x384939);
  for (let i = 1; i < 5; i++) p.box(3.52, y + 0.482 + 1.261 * i, -0.285, 2.83, 0.109, 0.141, 0x384939);
  p.box(4.837, y + 2.41, -0.097, 0.259, 1.521, 0.128, brass);
  letters(f, p, 3.53, 9.059, -0.417, 1.9, 0.593, "147", cream, navy);
  letters(f, p, 45.09, 8.174, -3.213, 2.31, 0.482, "145", cream);
  for (const args of [
    [6.58, 18.65, 3.81, 2],
    [19.65, 24.18, 3.608],
    [28.65, 32.786, 3.608],
    [33.93, 42.13, 3.269],
    [51.263, 58.718, 3.269],
    [59.84, 63.824, 2.715],
    [67.817, 71.891, 2.715],
    [72.986, 84.597, 2.447, 3],
    [85.641, 92.86, 2.256, 2],
  ]) {
    showcase(f, p, ...args);
  }
  fascia(f, p, f.w, bays);
  for (let j = 1; j < bays.length; j++) awning(f, p, bays[j - 1] + 0.509, bays[j] - 0.52);
  letters(f, p, 12.58, 5.92, 0.39, 10.78, 1.46, "PULCINELLA", iron, 0xe7e2d2);
  letters(f, p, 37.99, 6.679, 0.36, 6.804, 0.648, "EHCHOCOLATIER", cream);
  letters(f, p, 37.99, 6.172, 0.36, 5.168, 0.319, "ARTISAN CHOCOLATES", cream);
  letters(f, p, 54.87, 7.691, 0.373, 3.891, 0.733, "ouimillie", cream);
  surface(
    f,
    p,
    [
      [0, 0],
      [f.w, 0],
      [f.w, 1.088],
      [0, 1.031],
    ],
    stone,
  );
  if (!f.fine) return;
  // The blade hangs from the ribs, perpendicular to the lettering on the window.
  const sign = pivot(p, 8.76, 1.844, Math.PI / 2);
  for (const d of [-0.92, 0.92]) sign.box(d, 9.04, 0, 0.063, 1.983, 0.062, iron);
  sign.box(0, 7.967, 0, 2.785, 1.178, 0.142, iron);
  for (const k of [-1, 1]) {
    const face = pivot(p, 8.76, 1.844, (k * Math.PI) / 2);
    letters(f, face, 0, 8.643, 0.086, 1.677, 0.314, "Trattoria", cream);
    letters(f, face, 0, 8.156, 0.086, 2.428, 0.378, "PULCINELLA", cream);
  }
  for (const x of [5.778, 19.236, 33.185, 59.427, 72.334, 85.074, 93.67]) {
    const base = ground(f, x, 1.428);
    p.box(x, base - 0.091, 1.428, 1.02, 1.984, 1.02, cream);
    p.box(x, base + 1.774, 1.428, 1.107, 0.166, 1.107, 0xf8f1dd);
    for (const [i, j, h] of [
      [-0.26, 0.16, 2.414],
      [0.191, 0.22, 2.278],
      [-0.182, -0.142, 2.628],
      [0.217, -0.204, 2.546],
    ])
      p.column(x + i, base + 1.928, 1.428 + j, 0.564, h - 1.92, i > 0 ? 0x657539 : 0x78884e);
  }
  const seatX = 37.566,
    seatY = ground(f, seatX, 1.853),
    rose = 0xd88690;
  for (const u of [seatX - 3.284, seatX, seatX + 3.284]) {
    p.box(u, seatY - 0.132, 2.415, 0.168, 2.349, 0.17, rose);
    p.box(u, seatY - 0.132, 0.963, 0.168, 3.721, 0.186, rose);
    p.box(u, seatY + 2.162, 1.74, 0.248, 0.153, 1.684, rose);
  }
  p.box(seatX, seatY + 3.491, 0.958, 6.948, 0.209, 0.197, rose);
  p.box(seatX, seatY + 1.474, 1.699, 6.798, 0.181, 1.716, rose);
  for (let i = -12; i <= 12; i++) p.box(seatX + i * 0.24, seatY + 1.605, 0.971, 0.129, 1.96, 0.103, rose);
  // The small board folds over a hinge beyond the shop window.
  const x = 56.718,
    b = ground(f, x, 4.296);
  const board = pivot(p, x, 4.296, -Math.PI / 2);
  for (const s of [-1, 1]) {
    rail(board, 0.837 * s, b, 0.018 * s, b + 3.323, 0, 0.169, 2.091, iron);
    for (const a of [-1.048, 1.048]) rail(board, 0.837 * s, b, 0.018 * s, b + 3.323, a, 0.194, 0.111, 0x9f7854);
  }
}

function corner(f, p) {
  const width = f.w,
    mid = width / 2,
    x = 4.869;
  const depth = 1.71;
  const left = 1.847,
    right = 6.813;
  f.recess = arcade(f, 12.36, [
    [-Infinity, left, 0],
    [left, right, depth],
    [right, Infinity, 0],
  ]);
  for (const a of [left, right]) p.box(a, -0.218, -0.61, 0.289, 12.58, 2.008, zinc);
  const base = ground(f, x, -1.39),
    rise = 0.53;
  p.box(mid, base - 0.984, -0.531, width, 1.514, 2.633, stone);
  const inner = pivot(p, 0, -depth, 0);
  inner.box(mid, base + 0.512, 0.058, right - left + 0.761, 11.87, 0.138, zinc);
  inner.box(x, base + 0.584, 0.187, 3.346, 6.909, 0.221, navy);
  light(f, inner, x, base + 1.523, 2.491, 5.318, { frame: navy, z: 0.365, kind: 4 });
  inner.box(x - 1.27, base + 3.399, 0.528, 0.138, 0.271, 0.209, brass);
  letters(f, inner, x, base + 6.258, 0.51, 1.214, 0.323, "135", cream);
  inner.box(mid + 0.22, base + 7.913, 0.213, 2.956, 1.895, 0.124, edge);
  inner.box(mid + 0.22, base + 8.015, 0.288, 2.744, 1.683, 0.09, zinc);
  p.box(mid, 12.031, -0.634, right - left, 0.264, depth + 0.426, pale);
  p.column(mid, 8.77, -0.571, 0.077, 3.368, iron);
  p.column(mid, 8.655, -0.571, 0.371, 0.361, cream);
  p.box(mid, base + rise - 0.105, 0.619, width - 0.213, 0.107, 0.382, 0xddd1ba);
  fascia(f, p, width, [0.636, width - 0.636]);
  awning(f, p, 1.176, width - 1.149, true);
}

function kelley(f, p) {
  showcase(f, p, 1.021, 8.876, 1.773, 2);
  fascia(f, p, 10.463, [0.643, 9.771]);
  const x = 15.95;
  light(f, p, x, 3.422, 2.989, 5.797, { frame: edge, rows: 2, sill: stone, head: stone, z: 0.168 });
  for (const u of [13.51, 21.364, 23.733, 30.937])
    for (const y of [1.514, 12.987]) p.box(u, y, 0.032, 0.811, 0.823, 0.179, cream);
  p.box(22.34, -0.17, 0.097, 23.709, 0.863, 0.252, stone);
  surface(
    f,
    p,
    [
      [0, 0],
      [f.w, 0],
      [f.w, 2.421],
      [0.132, 2.271],
    ],
    stone,
  );
}

// Across the parking court the service doors have narrow transoms and
// high sash windows. One lintel survives over a boarded opening.
function yard(f, p) {
  f.tone = 0xb9ad9c;
  const windows = [
    [3.459, 3.352],
    [7.302, 2.255],
    [10.121, 1.602],
    [14.563, 1.631],
    [24.021, 2.669],
    [28.659, 2.675],
    [38.124, 1.971],
    [58.184, 3.431],
    [64.784, 3.182],
    [78.126, 2.919],
    [86.198, 2.821],
  ];
  for (const [x, w] of windows) {
    const low = x < 18 ? 6.503 : x < 37 ? 5.843 : 5.018;
    light(f, p, x, low, w, 10.848 - low, {
      frame: x < 21 ? 0x393b42 : edge,
      rows: 2,
      sill: stone,
      head: stone,
      z: 0.144,
    });
  }
  for (const x of [19.533, 33.718, 50.336, 71.841]) {
    const y = ground(f, x);
    door(f, p, x, 2.957, 6.505, navy, 0.167, y);
    const lo = y + 6.932;
    light(f, p, x, lo, 2.559, 10.628 - lo, { frame: edge, cols: 2, rows: 2, head: stone, z: 0.206 });
  }
  p.box(43.912, 4.549, 0.106, 2.309, 6.093, 0.24, 0x835d48);
  for (const h of [4.207, 10.684]) p.box(43.912, h, 0.146, 2.763, 0.421, 0.407, stone);
  // The surveyed parking apron ends before the final door. In the
  // rear photograph the walk continues to that door, beside the tree
  // at (68.45, 6.9) in this frame.
  surface(
    f,
    p,
    [
      [58.94, 0],
      [75.22, 0],
      [75.22, 4.579],
      [59.67, 4.579],
    ],
    0x878079,
    0.418,
  );
  band(f, p, 16.869, 0.37, 0.392, stone);
  if (f.fine) {
    p.box(50.336, 8.366, 0.813, 1.874, 1.564, 1.395, pale);
    for (let i = 0; i < 6; i++) p.box(50.336, 8.589 + i * 0.189, 1.548, 1.456, 0.076, 0.066, edge);
    for (const x of [17.641, 35.567, 88.931]) {
      p.box(x, 0.579, 0.313, 0.159, 13.683, 0.161, iron);
      p.box(x, 5.516, 0.428, 0.729, 1.066, 0.424, zinc);
    }
  }
  // Four separate shadows at the rear in both aerials. The scan
  // puts their tops at 18.4–19.1 ft. The light brick stack near
  // the tree is hard to separate from its crown in the rear photo.
  for (const [x, h] of [
    [13.42, 1.808],
    [39.743, 1.514],
    [66.37, 1.254],
    [79.642, 1.488],
  ]) {
    p.box(x, 17.018, -2.044, 1.692, h, 2.191, x === 66.37 ? 0xb19a7c : 0x985744);
    p.box(x, 17.018 + h, -2.044, 1.864, 0.228, 2.361, 0x794536);
  }
}
function exterior(f, p) {
  if (f.front) shops(f, p);
  else if (facing(f, 82.336, 1)) corner(f, p);
  else if (facing(f, 31.802, 1)) kelley(f, p);
  else if (facing(f, 310.8, 1)) yard(f, p);
  return true;
}
