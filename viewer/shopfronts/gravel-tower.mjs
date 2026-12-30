// 999-3486 is a single unmeshed footprint. Keep every point of
// its outer ring while breaking the roof at the two changes of level.
import earcut from "earcut";
import snapshot from "./snapshot.json" with { type: "json" };
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

const silver = 0xadb6bf,
  light = 0xd4d9d6,
  rim = 0x78838c,
  dark = 0x454f57,
  iron = 0x555f6a,
  yellow = 0xf3c82d,
  white = 0xf2f0e9,
  gold = 0xd7aa1f;

const shoulder = 16.56,
  ridge = 29.48,
  top = 95.995;
const shed = ([x, y]) => 43.80661 + 0.33167 * x - 0.00047 * y;
const bin = ([x, y]) => 69.64757 + 0.20154 * x - 0.00406 * y;
const gable = ([x]) => top + (x - ridge) * (x < ridge ? 0.32927 : -0.33479);
// Only the middle of the ridge has a steep yellow monitor. Join
// its two slopes at the same ridge axis, within the scan scatter.
const capHeight = 99.29,
  near = 8.12,
  far = 25.12;
const capLeft = ridge - (capHeight - top) / (1.04409 - 0.32927);
const capRight = ridge + (capHeight - top) / (0.97468 - 0.33479);
const cap = ([x]) => capHeight + (x - ridge) * (x < ridge ? 1.04409 : -0.97468);

export const gravelTower = {
  6415: {
    bearing: 313.11,
    frontWidth: 29.35,
    minW: 3,
    minH: 5,
    groundSection: true,
    requiresTerrain: true,
    seams: true,
    kind: "vertical siding",
    tone: silver,
    roof: rim,
    crown: [90, 0xe9c86c, "vertical siding", true],
    floors: 1,
    courtView: [11884, -2204, 11945, -2301],
    peak: capHeight,
    fittedFallback: tower,
    paint: plant,
    exteriorNote:
      "The City provides an outline and one height. The 2021 laser scan separates the low shed, gable, yellow monitor and sloping bin. Photos from 2008 and 2024 show the painted faces, window hoods and lift. The fan platform follows the scan and a 2024 profile. The rig, flag, lettering, circulation space and finishes are illustrative. Proposed telecom changes are omitted.",
  },
};
function tower(b) {
  const [id, , height, , , , , ring] = snapshot[6415];
  if (b[4] !== 6415 || b[6] || b[0] !== id || b[1] !== height || JSON.stringify(b[3]) !== JSON.stringify(ring))
    return;
  const raw = b[3][0][0],
    X = 11961.77959,
    Y = -2277.48089;
  const a = raw[12] - raw[14],
    c = raw[13] - raw[15],
    len = Math.hypot(a, c),
    u = a / len,
    v = c / len;
  const pts = [];
  for (let i = 0; i < raw.length; i += 2) {
    const dx = raw[i] / 10 - X,
      dy = raw[i + 1] / 10 - Y;
    pts.push([u * dx + v * dy, u * dy - v * dx]);
  }
  const vertices = [],
    index = [];
  function vertex([x, y], z) {
    vertices.push(X + u * x - v * y, Y + v * x + u * y, z);
    return vertices.length / 3 - 1;
  }
  function wall(A, B, level, lower = () => 0) {
    const i = vertex(A, lower(A)),
      j = vertex(B, lower(B)),
      k = vertex(B, level(B)),
      l = vertex(A, level(A));
    index.push(i, j, k, k, l, i);
  }
  function run(points, level) {
    for (let i = 1; i < points.length; i++) wall(points[i - 1], points[i], level);
  }
  function roof(path, level) {
    const offset = vertices.length / 3;
    for (const p of path) vertex(p, level(p));
    for (const i of earcut(path.flat())) index.push(offset + i);
  }
  function split(i, x) {
    const [x0, y0] = pts[i],
      [x1, y1] = pts[i + 1];
    return [x, y0 + ((x - x0) * (y1 - y0)) / (x1 - x0)];
  }
  const A = split(8, shoulder),
    B = split(0, shoulder),
    C = split(7, ridge),
    D = split(0, ridge);
  const low = [A, pts[9], pts[10], pts[0], B],
    leg = pts.slice(2, 6);
  run(low, shed);
  roof(low, shed);
  run(leg, bin);
  roof(leg, bin);
  run([B, D, pts[1], pts[2]], gable);
  run([pts[5], pts[6], pts[7], C, pts[8], A], gable);
  wall(A, B, gable, shed);
  wall(pts[2], pts[5], gable, bin);

  // Cut the monitor out of the two main planes. Each half has only
  // one roof at any plan point and one triangle at each exposed end.
  const N = [ridge, near],
    F = [ridge, far];
  for (const x of [capLeft, capRight]) {
    const L = [x, near],
      H = [x, far];
    const edge = x < ridge ? [D, B, A, pts[8], C] : [D, pts[1], pts[2], pts[5], pts[6], pts[7], C];
    roof([...edge, N, L, H, F], gable);
    roof([N, L, H, F], cap);
    for (const [e, t] of [
      [N, L],
      [F, H],
    ]) {
      index.push(vertex(e, gable(e)), vertex(t, gable(t)), vertex(e, cap(e)));
    }
  }
  return { vertices, index, floor: 0 };
}
function plant(f, p) {
  const w = f.w;
  if (!f.base) {
    p.box(w / 2, 0.151, 0.073, w, 0.831, 0.23, rim);
    for (const x of [0.18, w - 0.18]) p.box(x, 0.341, 0.089, 0.374, f.h - 0.552, 0.253, light);
  }
  if (f.front) {
    const main = pivot(p, -shoulder, 0, 0);
    main.apron(
      [
        [39.339, -0.114],
        [39.354, 0.178],
        [40.337, 3.652],
        [43.849, 5.439],
        [62.717, 5.545],
        [62.75, -7.583],
        [45.829, -7.699],
        [45.711, -0.197],
      ],
      0x929393,
    );
    billboard(f, p, 25.62, 0);
    monitor(main);
    mast(main);
    rail(main, shoulder, 91.615, ridge, top, 0.106, 0.585, 0.407, iron);
    rail(main, ridge, top, 45.935, 90.466, 0.106, 0.585, 0.403, iron);
    main.box(42.47, 24.854, 0.138, 0.739, 66.31, 0.36, rim);
    main.box(16.76, 49.1, 0.148, 0.39, 42.326, 0.388, light);
    main.box(41.952, 52.756, 0.654, 1.541, 0.493, 1.382, dark);
    main.box(41.952, 52.623, 0.822, 1.241, 0.164, 0.944, light);
    main.box(36.72, 29.85, 0.185, 0.143, 15.042, 0.408, iron);
    main.box(36.72, 29.55, 0.324, 0.491, 0.848, 0.698, light);
    main.box(36.72, 26.942, 0.754, 1.275, 0.436, 1.573, rim);
    main.box(36.72, 27.247, 1.118, 1.188, 0.845, 0.398, dark);
    main.box(36.72, 27.504, 1.338, 0.916, 0.39, 0.113, white);
  } else if (f.base > 49 && f.base < 50 && Math.abs(f.bearing - 43.11) < 0.04) {
    billboard(f, p, w, f.base);
    p.box(w / 2, 42.217, 0.142, w + 0.47, 0.401, 0.35, iron);
  } else if (!f.base && Math.abs(f.bearing - 313.25) < 0.04 && w > 16 && w < 16.3) {
    hopper(f, p);
  } else if (!f.base && Math.abs(f.bearing - 313.12) < 0.04 && w < 17) {
    platform(p, f.dist < 275);
    rail(p, -0.221, 43.76, w, 49.249, 0.089, 0.525, 0.387, rim);
  } else if (!f.base && Math.abs(f.bearing - 133.23) < 0.08 && w > 28) {
    // Rear gable, with the existing antenna panels below the eaves.
    rail(p, -0.158, 90.79, 15.39, top, 0.18, 0.547, 0.412, iron);
    rail(p, 15.39, top, w + 0.173, 91.716, 0.18, 0.547, 0.412, iron);
    for (const x of [5.73, 8.56, 11.171]) panel(p, x, 81.52, steelGrey);
  } else if (!f.base && Math.abs(f.bearing - 223.32) < 0.05 && w > 16) {
    for (const z of [61.55, 65.02, 69.07, 73.1, 77.14, 81.286])
      p.box(w / 2, z, 0.212, w + 0.54, 0.342, 0.616, iron);
    for (const x of [0.34, 5.87, 11.2, w - 0.36]) p.box(x, 61.213, 0.181, 0.49, 20.689, 0.414, rim);
  }
  return true;
}
const steelGrey = 0x939da8;

function panel(p, x, z, c) {
  p.box(x, z - 0.56, 0.319, 0.313, 5.391, 0.376, iron);
  for (const y of [z + 0.294, z + 3.739]) p.box(x, y, 0.708, 0.544, 0.174, 1.449, rim);
  p.box(x, z, 1.156, 1.712, 4.426, 0.696, c);
  p.box(x, z + 0.066, 1.506, 1.543, 4.307, 0.143, c);
}

// Both lettered faces appear together in the existing-condition
// drawing. Their red lower lines step down from left to right.
function billboard(f, p, w, lift) {
  const x = w / 2;
  p.box(x, 53.034 - lift, 0.076, w - 0.215, 12.618, 0.201, white);
  p.box(x, 65.652 - lift, 0.076, w - 0.215, 25.539, 0.201, yellow);
  p.box(x, 52.749 - lift, 0.133, w - 0.11, 0.292, 0.388, iron);
  for (const at of [0.193, w - 0.193]) p.box(at, 53 - lift, 0.153, 0.272, 38.19, 0.176, light);
  if (f.dist < 310) {
    for (const [word, offset, mid, width, h] of [
      ["BOSTON", 0, 88.032, 23.57, 8.912],
      ["SAND", 0, 82.59, 17.68, 8.87],
      ["&", 0, 78.144, 4.842, 4.884],
      ["GRAVEL", 0, 74.074, 23.73, 8.122],
      ["CO.", 0, 69.301, 9, 5.222],
      ["FIRST", -4.105, 62.811, 13.542, 7.395],
      ["AND", 0, 59.528, 8.566, 4.519],
      ["FINEST", 3.999, 56.068, 15.63, 7.424],
    ])
      p.sign(x + offset, mid - h / 2 - lift, 0.249, width, h, word, null, mid > 65 ? 0x24252d : 0xab2834);
  }
  for (const x of [1.733, 4.345, w - 4.307, w - 1.521]) panel(p, x, 77.923 - lift, yellow);
}
// Two yellow slopes above the longer grey roof. The four legs of the
// panel seams meet at the ridge rather than projecting past the eaves.
function monitor(p) {
  const left = gable([capLeft]),
    right = gable([capRight]);
  const path = [
    [capLeft, left + 0.048],
    [ridge, capHeight + 0.051],
    [capRight, right + 0.048],
  ];
  for (const [a, b] of [
    [path[0], path[1]],
    [path[1], path[2]],
  ]) {
    p.form(
      [
        [...a, -near],
        [...a, -far],
        [...b, -far],
        [...b, -near],
      ],
      0,
      yellow,
      "plan",
    );
    for (const y of [near, 13.8, 19.47, far]) rail(p, ...a, ...b, -y, 0.113, 0.123, gold);
  }
  for (const y of [near - 0.042, far + 0.044]) p.form([...path, [ridge, top]], -y, gold);
  p.box(ridge, capHeight + 0.034, -16.621, 0.391, 0.143, 17.315, iron);
}
function mast(p) {
  const x = 42.465,
    d = -0.658;
  p.column(x, 91.072, d, 1.263, 57.318, white);
  p.column(x, 91.25, d, 1.836, 1.124, rim);
  p.column(x, 148.325, d, 1.405, 0.316, gold);
  p.column(x, 111.072, d, 1.339, 0.283, light);
  cloth(p, x, d);
}
// The paired views put the sashes on the stepped wall under the
// bin. The metal cladding is about a foot proud of the City outline.
function hopper(f, p) {
  const w = f.w;
  p.box(w / 2, 0.373, 0.54, w, 60.96, 1.238, silver);
  p.box(w / 2, 60.678, 0.621, w + 0.14, 0.61, 1.38, rim);
  for (const [x, sill, h] of [
    [4.579, 22.423, 3.81],
    [4.487, 38.618, 3.88],
    [4.367, 50.667, 4.18],
  ]) {
    const width = 4.059;
    p.box(x, sill - 0.189, 1.21, width + 0.429, h + 0.325, 0.263, dark);
    p.glass(x, sill, 1.378, width, h, 5, 0.2 + sill * 0.013);
    for (const a of [x - width / 2, x, x + width / 2]) p.box(a, sill - 0.144, 1.438, 0.123, h + 0.259, 0.153, rim);
    for (const level of [sill - 0.126, sill + h * 0.43, sill + h - 0.03])
      p.box(x, level, 1.442, width + 0.294, 0.125, 0.191, silver);
    if (sill < 30) continue;
    const a = x - width / 2 - 0.121,
      b = x + width / 2 + 0.121,
      z = sill + h;
    p.form(
      [
        [a, z, 1.489],
        [b, z, 1.489],
        [b, z - 1.811, 3.094],
        [a, z - 1.811, 3.094],
      ],
      0,
      light,
      "plan",
    );
    p.box(x, z - 1.901, 3.103, width + 0.313, 0.187, 0.171, iron);
    p.box(x, z - 0.111, 1.503, width + 0.373, 0.22, 0.249, iron);
    for (const end of [a, b])
      p.form(
        [
          [end, z, 1.478],
          [end, z - 1.777, 3.094],
          [end, z - 1.777, 1.478],
        ],
        0,
        iron,
        "side",
      );
  }
  for (const level of [62.009, 65.876, 70.101, 74.325]) p.box(w / 2, level, 0.315, w + 0.48, 0.336, 0.721, rim);
  for (const x of [0.411, 5.311, 10.224, w - 0.34])
    p.box(x, 61.157, 0.163, 0.39, 17.389 + 0.20154 * x, 0.401, steelGrey);
  rail(p, -0.226, 78.835, w + 0.189, 82.104, 0.159, 0.481, 0.573, iron);
  for (const x of [0.5, 4.3, 8.1, 11.9, 15.7]) p.column(x, 78.78 + 0.202 * x, 0.01, 0.157, 3.49, dark);
  for (const t of [1.814, 3.463]) rail(p, 0.46, 78.78 + t, 15.76, 81.846 + t, 0.02, 0.125, 0.17, dark);
  lift(p, w, f.dist < 275);
}
// The lift platform projects beyond the bin. Stop the illustrated
// hardware here, well before the adjoining silo and conveyor complex.
function lift(p, w, fine) {
  const x = 17.38,
    d = -11.064;
  p.box(x, 0.169, d, 3.121, 91.162, 3.762, steelGrey);
  p.box(x, 91.126, d, 9.792, 0.57, 10.579, iron);
  p.box(x, 91.603, d, 3.768, 7.473, 3.941, light);
  p.box(x, 99.074, d, 4.116, 0.382, 4.164, rim);
  for (const at of [x - 1.447, x + 1.447]) {
    p.box(at, 99.352, d, 0.253, 2.847, 0.284, iron);
    p.box(at, 91.713, d + 2.071, 0.264, 6.925, 0.365, rim);
  }
  p.box(x, 101.911, d, 5.479, 0.346, 0.354, iron);
  p.box(w - 2.194, 79.122, -9.881, 7.918, 10.88, 6.458, silver);
  p.box(w - 2.194, 89.742, -9.881, 8.234, 0.417, 6.716, iron);
  for (const z of [d - 5.127, d + 5.127]) {
    for (const y of [93.33, 94.974]) p.box(x, y, z, 9.637, 0.164, 0.16, yellow);
    for (const t of [-4.718, 0, 4.718]) p.box(x + t, 91.642, z, 0.163, 3.494, 0.163, gold);
  }
  for (const at of [x - 4.718, x + 4.718]) {
    for (const y of [93.33, 94.974]) p.box(at, y, d, 0.152, 0.164, 10.26, yellow);
    p.box(at, 91.642, d, 0.159, 3.494, 0.157, gold);
  }
  // The lower risers and their clamps are visible between the
  // weather hoods and the nearest edge of the lift.
  for (const [a, height, width] of [
    [11.342, 79.67, 0.769],
    [13.028, 83.851, 0.535],
    [14.513, 81.748, 0.42],
  ]) {
    p.column(a, 0.246, 1.884, width, height, light);
    p.box(a, height, 1.268, width, width, 1.73, rim);
    if (fine) for (let y = 8; y < height; y += 14) p.column(a, y, 1.884, width + 0.197, 0.221, rim);
  }
  for (const y of [10.236, 34.333, 57.013, 77.254]) p.box(12.962, y, 1.774, 4.45, 0.245, 1.552, iron);
  const side = pivot(p, x, d, Math.PI / 2);
  for (const section of [-1.05, 1.05]) side.column(section, 60.715, 2.111, 0.166, 34.183, yellow);
  if (fine) for (let k = 0; k <= 28; k++) side.box(0, 61.202 + k * 1.17, 2.111, 2.19, 0.113, 0.138, gold);
}
// An open service platform, distinct from the lower shed roof.
// The scan has three separate bands here. The 2024 profile and
// photograph show the braces, duct housing, fan and yellow ladder.
function platform(p, fine) {
  const deck = 21.074;
  p.apron(
    [
      [0.61, -0.12],
      [0.69, 7.24],
      [2.52, 9.723],
      [4.917, 10.827],
      [18.471, 11.213],
      [21.127, 8.728],
      [21.59, -0.11],
    ],
    0x939494,
  );
  p.box(9.65, deck - 0.544, 4.617, 18.613, 0.544, 9.412, iron);
  p.box(9.642, deck - 0.617, 9.29, 18.74, 0.632, 0.248, steelGrey);
  for (const x of [0.951, 5.977, 13.973, 18.332]) {
    p.box(x, deck - 0.855, 4.668, 0.367, 0.469, 9.256, silver);
    rail(pivot(p, x, 0, -Math.PI / 2), 0.09, 14.54, 8.967, deck - 0.86, 0, 0.369, 0.375, rim);
    p.box(x, 14.312, 0.177, 0.564, 6.134, 0.58, iron);
  }
  p.box(9.82, deck, 4.273, 9.695, 8.483, 7.954, silver);
  p.box(9.82, 29.362, 4.273, 9.898, 0.285, 8.176, light);
  for (const x of [5.035, 7.357, 9.717, 12.112, 14.472]) {
    p.box(x, deck + 0.084, 8.324, 0.148, 8.352, 0.187, light);
  }
  p.box(9.724, 27.281, 8.419, 9.57, 0.193, 0.276, rim);
  p.box(9.724, 29.583, 4.411, 5.069, 2.512, 4.118, light);
  p.box(11.827, 31.51, 5.759, 4.586, 1.477, 2.07, silver);
  const side = pivot(p, 9.679, 4.437, -Math.PI / 2);
  // A round fan housing with both ends, mounted across the stack.
  const ring = Array.from({ length: 16 }, (_, i) => [
    Math.cos((i * Math.PI) / 8) * 2.362,
    32.632 + Math.sin((i * Math.PI) / 8) * 2.362,
  ]);
  for (const depth of [-1.716, 1.716]) side.form(ring, depth, steelGrey);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    side.form(
      [
        [...a, -1.716],
        [...b, -1.716],
        [...b, 1.716],
        [...a, 1.716],
      ],
      0,
      light,
      Math.abs(a[0] - b[0]) > 0.37 ? "plan" : "side",
    );
  });
  for (const level of [deck + 1.701, deck + 3.359]) {
    p.box(14.091, level, 9.116, 8.919, 0.147, 0.149, yellow);
    p.box(18.479, level, 6.501, 0.155, 0.147, 5.199, yellow);
  }
  for (const x of [9.634, 12.532, 15.659, 18.489]) p.box(x, deck, 9.117, 0.15, 3.459, 0.161, gold);
  for (const z of [6.34, 3.938]) p.box(18.483, deck, z, 0.143, 3.471, 0.161, gold);
  for (const x of [16.665, 18.236]) p.column(x, 0.351, 9.572, 0.174, 24.125, yellow);
  if (fine) for (let k = 0; k < 21; k++) p.box(17.452, 0.874 + k * 0.994, 9.573, 1.643, 0.123, 0.134, gold);
}
// The 2024 view shows cloth folded against the mast. The laser
// catches it extending into the court. This is one static fold.
function cloth(p, x, d) {
  const folds = [
    [0, 0.47, 0],
    [1.913, 4.64, 1.72],
    [2.62, 7.49, 2.88],
    [4.92, 9.381, 3.86],
    [4.78, 12.637, 5.24],
    [8.34, 15.273, 6.41],
    [10.178, 17.49, 9.65],
    [13.48, 18.71, 12.482],
  ];
  const stripe = 1.471;
  function pos([a, b, sag], v) {
    return [x + a, 147.79 - sag - v * stripe, d + b];
  }
  for (let i = 1; i < folds.length; i++) {
    const a = folds[i - 1],
      b = folds[i];
    const panel = (lo, hi, color) => p.form([pos(a, lo), pos(b, lo), pos(b, hi), pos(a, hi)], 0, color, "side");
    if (i <= 3) panel(0, 7, 0x233757);
    for (let k = i <= 3 ? 7 : 0; k < 13; k++) panel(k, k + 1, k % 2 ? white : 0xb3333d);
  }
  // Small white flecks follow the nine alternating lines of the canton.
  for (let r = 0; r < 9; r++) {
    for (let k = 0; k < (r % 2 ? 5 : 6); k++) {
      const t = (k + (r % 2 ? 1 : 0.5)) / 2;
      const j = Math.floor(t),
        u = t - j;
      const a = folds[j],
        b = folds[j + 1];
      const mid = pos(
        a.map((q, i) => q + u * (b[i] - q)),
        (r + 1) * 0.7,
      );
      p.box(mid[0], mid[1] - 0.109, mid[2], 0.286, 0.228, 0.233, white);
    }
  }
}
