// 53 Pleasant St is the parcel label. Its one address point on building
// 641-1 is 140 River St, 25.36 feet along the wall facing River.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { roofAt, surface } from "./shed-parts.mjs";

export const pleasantRiver = {
  4588: {
    address: "140 River St",
    bearing: 336.27,
    frontWidth: 62.03,
    upper: false,
    floors: 1,
    kind: "wood",
    tone: 0xe1ddd2,
    roof: 0xcccac6,
    seams: true,
    requiresTerrain: true,
    surveyBase: 17.233,
    displayShape: drainPlanes,
    paint: exterior,
    exteriorNote:
      "City address point 8811 puts 140 River on this building. A 2022 City photo shows the dark posts, shop windows and open corner. The laser scan and two aerials guide the stepped roof and equipment. The entrance, far windows and rear are estimates.",
  },
};

const charcoal = 0x3b4144,
  lead = 0x555b5e,
  frost = 0xc3c0b6,
  iron = 0x282f32,
  zinc = 0x909697;

// Fall toward the inside corner and the lower side roof. Only the
// Illustrated copy of this exact tile uses the 2021 levels. The outer
// eaves, all plan corners, survey base and ground triangles stay put.
function drainPlanes(shape, size) {
  if (signature(shape) !== 2241039681) return shape;
  const v = Array.from(shape.vertices),
    index = [];
  for (const [i, h] of [
    [10, 15.314],
    [11, 13.827],
    [12, 15.183],
    [13, 15.865],
    [14, 15.127],
    [16, 13.851],
  ])
    v[3 * i + 2] = size.base + h;
  const [x, y] = v.slice(12, 14),
    dx = v[18] - x,
    dy = v[19] - y,
    w = Math.hypot(dx, dy);
  for (const [a, b, h] of [
    [32, 32, 15.408],
    [12, 30, 15.874],
    [31, 40, 15.616],
    [45, 19, 15.919],
  ]) {
    v.push(x + (a * dx - b * dy) / w, y + (a * dy + b * dx) / w, size.base + h);
  }
  // Split both outside walls at the ends of the lower edge. The tile
  // has one long edge on each wall across the change in level.
  for (let i = 0; i < shape.index.length; i += 3) {
    const [a, b, c] = shape.index.subarray(i, i + 3);
    if (a === 7 && b === 8 && c === 9) index.push(7, 8, 11, 7, 11, 9);
    else if (a === 15 && b === 17 && c === 0) index.push(15, 16, 0, 16, 17, 0);
    else if (![a, b, c].every((j) => [2, 3, 5, 7, 9, 10, 13, 15].includes(j))) index.push(a, b, c);
  }
  for (const face of [
    [5, 19, 2],
    [9, 21, 7],
    [21, 5, 7],
    [19, 21, 18],
    [21, 19, 5],
    [20, 19, 18],
    [20, 3, 2],
    [19, 20, 2],
    [21, 10, 18],
    [10, 21, 9],
    [13, 15, 3],
    [20, 13, 3],
    [13, 20, 18],
    [10, 13, 18],
  ])
    index.push(...face);
  return { ...shape, vertices: new Float32Array(v), index: new Uint32Array(index), replacementRoof: true };
}
// The 2018 fittings are still available on the unmodified mesh. Here
// the two housings and the shorter dark box between them follow both
// recent flights. Check the entire curb against the sloping deck.
function fixtures(f, p) {
  const at = roofAt(f);
  if (Math.abs(at(32, 32) - 15.408) > 0.002) return;
  function seat(x, y, w, d, angle = 0) {
    const heights = [];
    for (const u of [-w / 2, 0, w / 2])
      for (const v of [-d / 2, 0, d / 2]) {
        heights.push(
          at(x + u * Math.cos(angle) + v * Math.sin(angle), y + u * Math.sin(angle) - v * Math.cos(angle)),
        );
      }
    const z = Math.min(...heights);
    if (!Number.isFinite(z) || Math.max(...heights) - z > 0.5) return;
    return [pivot(p, x, -y, angle), z - 0.05];
  }
  function plant(x, y, w, d, turn, top) {
    const base = seat(x, y, w, d, turn);
    if (!base) return;
    const [q, z] = base;
    q.box(0, z, 0, w - 0.19, top - z - 0.26, d - 0.17, lead);
    q.box(0, z + 0.54, 0, w, top - z - 0.69, d, 0xa09f99);
    q.box(0, top - 0.19, 0, w + 0.08, 0.19, d + 0.09, frost);
    const u = -w * 0.17,
      v = -d * 0.191;
    q.column(u, top - 0.026, v, 2.16, 0.104, iron);
    if (!f.fine) return;
    q.column(u, top + 0.076, v, 0.52, 0.079, zinc);
    for (let i = 0; i < 4; i++) q.box(u, top + 0.084, v, 2.11, 0.045, 0.042, lead, 0, (i * Math.PI) / 4);
    for (let i = 0; i < 8; i++) q.box(0, top - 0.45 - i * 0.209, d / 2, w - 0.59, 0.107, 0.064, lead);
    for (const s of [-1, 1]) q.box(s * (w / 2), z + 0.59, 0.26, 0.136, top - z - 0.77, 0.096, lead);
  }
  plant(29.7, 25.4, 5.42, 6.35, 0.036, 19.1);
  plant(35.48, 45.68, 6.22, 5.43, 0.436, 18.92);
  const low = seat(27.74, 33.11, 4.15, 5.94, -0.028);
  if (low) {
    const [q, z] = low;
    q.box(0, z, 0, 4.15, 16.45 - z, 5.94, lead);
    q.box(0, 16.41, 0, 4.25, 0.18, 6.03, iron);
    q.box(0, 16.57, 0, 0.97, 0.49, 1.91, zinc);
  }
  const square = seat(24.71, 45.35, 4.52, 4.48, 0.448);
  if (square) {
    const [q, z] = square;
    q.box(0, z, 0, 4.52, 16.4 - z, 4.48, zinc);
    q.box(0, 16.36, 0, 3.68, 0.099, 3.68, 0x495459);
  }
  // Five isolated high returns over the square stack, labelled as
  // vegetation. The cap and distinct shadow are in both orthophotos.
  const flue = seat(1.33, 45.25, 2.94, 3.16, 0.189);
  if (flue) {
    const [q, z] = flue;
    q.box(0, z, 0, 2.86, 21.42 - z, 2.95, 0x886052);
    q.box(0, 21.37, 0, 3.16, 0.29, 3.24, 0xafa798);
    q.box(-0.13, 21.63, -0.06, 1.63, 0.34, 1.96, lead);
    q.box(-0.13, 21.94, -0.06, 1.24, 0.07, 1.52, iron);
  }
  const stack = seat(34.9, 62.3, 1.45, 1.45);
  if (stack) {
    const [q, z] = stack;
    q.column(0, z, 0, 1.38, 18.03 - z, zinc);
    q.column(0, 18, 0, 1.63, 0.24, lead);
  }
}

// The two surviving full-height posts in the City view have wide
// square plinths, narrow grooved shafts and a bracket at the beam.
function pier(f, p, x) {
  const y = ground(f, x, 0);
  p.box(x, y - 0.59, -0.11, 1.25, 2.45, 0.983, lead);
  p.box(x, y - 0.153, -0.117, 1.424, 0.439, 1.121, charcoal);
  p.box(x, y + 1.74, -0.106, 1.413, 0.199, 1.06, iron);
  p.box(x, y + 1.88, -0.101, 1.454, 0.142, 1.153, lead);
  p.box(x, y + 1.94, -0.09, 0.875, 10.69 - y, 0.847, charcoal);
  p.box(x, 12.47, -0.096, 1.164, 0.221, 0.991, lead);
  p.box(x, 12.652, -0.08, 1.343, 0.283, 1.041, charcoal);
  p.box(x, 12.84, -0.046, 1.564, 0.26, 1.145, lead);
  if (f.fine) {
    for (let i = -2; i <= 2; i++)
      p.box(x + i * 0.164, y + 2.12, 0.34, 0.064, 10.21 - y, 0.081, i % 2 ? iron : lead);
    p.box(x, y + 0.453, 0.383, 0.89, 1.095, 0.076, charcoal);
    p.box(x, y + 0.521, 0.41, 0.702, 0.956, 0.068, lead);
  }
}

// Read the sill and the three broad plates at the right from the
// 2022 view. The returns are on their own planes. In the absence of
// a view from the other end the nearer bay sets their proportions.
function display(f, p, l, r, n, depth = 0.99, angle = 0) {
  const span = (r - l) / Math.cos(angle);
  const q = pivot(p, l, -depth, angle);
  q.box(span / 2, -0.4, -0.06, span, 3.457, 0.225, charcoal);
  q.box(span / 2, 2.947, 0.017, span, 0.201, 0.38, iron);
  q.box(span / 2, 3.071, 0.103, span + 0.04, 0.166, 0.38, lead);
  q.box(span / 2, 3.22, -0.11, span, 7.176, 0.342, iron);
  q.box(span / 2, 10.39, -0.074, span, 2.812, 0.216, 0xa29e93);
  q.box(span / 2, 10.275, 0.053, span, 0.245, 0.326, lead);
  q.box(span / 2, 10.543, 0.102, span, 0.172, 0.333, 0xc5c0b6);
  for (let i = 0; i < n; i++) {
    const w = span / n,
      x = w * (i + 0.5);
    q.glass(x, 3.258, 0.108, w - 0.216, 7.039, 5, 0.25 + 0.064 * ((i + 2) % 4));
    q.box(i * w, 3.198, 0.098, 0.183, 7.142, 0.18, charcoal);
    q.box(x, 2.012, 0.054, w - 0.21, 0.767, 0.081, lead);
    if (f.fine) {
      q.box(x, 2.119, 0.094, w - 0.428, 0.551, 0.047, charcoal);
      q.box(i * w, 3.21, 0.19, 0.058, 7.126, 0.06, lead);
    }
  }
  q.box(span, 3.19, 0.088, 0.181, 7.167, 0.18, lead);
  if (f.fine)
    for (let i = 1; i <= 5; i++) q.box(span / 2, 10.676 + i * 0.381, 0.07, span, 0.047, 0.108, 0x807b75);
}

function entry(f, p) {
  const x = 25.36,
    y = ground(f, x, -2.36);
  const q = pivot(p, x, -2.58, 0);
  q.box(0, y - 0.58, 0.079, 6.43, 10.97 - y, 0.281, charcoal);
  q.box(0, y - 0.066, 0.163, 6.63, 0.194, 0.76, zinc);
  q.box(0, y + 0.133, 0.209, 3.35, 7.21, 0.179, 0x434d4e);
  q.glass(0, y + 0.475, 0.314, 2.887, 6.61, 3, 0.87);
  for (const s of [-1, 1]) {
    q.glass(s * 2.404, y + 0.48, 0.256, 1.19, 6.63, 2, 0.88);
    q.box(s * 1.742, y + 0.112, 0.251, 0.163, 7.219, 0.204, lead);
  }
  q.box(-1.256, y + 2.7, 0.439, 0.11, 1.24, 0.13, 0xbeafa0);
  q.box(0, y + 7.258, 0.241, 6.432, 0.191, 0.373, iron);
  q.glass(0, y + 7.475, 0.25, 5.949, 10.209 - y - 7.475, 2, 0.82);
  q.box(0, 10.407, -0.029, 6.47, 2.63, 0.28, lead);
  q.box(0, 10.302, 0.109, 6.48, 0.257, 0.374, charcoal);
  q.box(0, 12.708, 0.15, 6.48, 0.233, 0.339, iron);
  letters(f, q, 0, 10.99, 0.146, 2.019, 1.15, "140", 0xe4ddc6);
  if (f.fine) for (let i = -8; i <= 8; i++) q.box(i * 0.376, 12.426, 0.161, 0.198, 0.307, 0.225, frost);
  for (const u of [22.166, 28.554]) {
    p.box(u, y - 0.6, -1.807, 0.191, 13.63 - y, 1.821, lead);
    p.box(u, 2, -0.891, 0.282, 11.02, 0.374, charcoal);
  }
}
function river(f, p) {
  const top = 13.0;
  f.recess = arcade(f, top, [
    [-Infinity, 1.14, 0],
    [1.14, 22.17, 0.99],
    [22.17, 28.55, 2.58],
    [28.55, 50.1, 0.99],
    [50.1, 58.38, 2.5],
    [58.38, Infinity, null],
  ]);
  const w = f.w;
  p.box(w / 2, 12.944, 0.021, w + 0.191, 0.457, 0.96, iron);
  p.box(w / 2, 13.304, 0.064, w + 0.268, 0.227, 1.144, lead);
  p.box(w / 2, 13.456, 0.168, w + 0.24, 1.782, 0.524, charcoal);
  p.box(w / 2, 14.93, 0.217, w + 0.454, 0.199, 0.753, lead);
  p.box(w / 2, 15.101, 0.273, w + 0.55, 0.272, 1.024, iron);
  p.box(w / 2, 15.36, 0.357, w + 0.697, 0.465, 1.253, lead);
  p.box(w / 2, 15.816, 0.439, w + 0.967, 0.268, 1.52, charcoal);
  p.box(w / 2, 16.04, 0.469, w + 1.191, 0.293, 1.599, zinc);
  if (f.fine) {
    for (const y of [13.59, 14.784, 15.711]) p.box(w / 2, y, 0.44, w + 0.574, 0.087, 0.137, 0x696e6f);
  }
  p.box(w / 2, 12.906, -1.3, w, 0.138, 2.741, 0x4e4b43);
  for (const x of [1.11, 13.24, 38.19, 60.02]) pier(f, p, x);
  p.box(1.14, -0.31, -0.647, 0.52, 13.38, 0.882, charcoal);
  display(f, p, 1.17, 13.23, 3);
  display(f, p, 13.23, 22.15, 3);
  display(f, p, 28.566, 38.18, 3);
  display(f, p, 38.18, 39.83, 1);
  display(f, p, 39.83, 50.1, 3);
  display(f, p, 50.1, 53.296, 2, 0.99, Math.atan2(1.51, 3.196));
  p.box(55.838, -0.32, -2.457, 5.084, 3.43, 0.21, charcoal);
  p.box(55.839, 3.033, -2.358, 5.087, 0.209, 0.306, lead);
  entry(f, p);
  // Brick under the canopy. Stop at the surveyed sidewalk, leaving
  // the tree cut in the City paving alone.
  const outline = [
    [0.4, 1.18],
    [60.42, 0.076],
    [w, 0],
    [58.38, -2.5],
    [53.19, -2.5],
    [50.1, -1.04],
    [28.659, -1.04],
    [28.659, -2.712],
    [22.064, -2.712],
    [22.064, -1.04],
    [0.4, -1.04],
  ];
  p.apron(outline, 0x9c6754);
  if (f.fine) {
    for (let i = 0; i < 7; i++) {
      const d = -2.441 + i * 0.44;
      surface(
        f,
        p,
        [
          [22.19, d],
          [28.55, d],
          [28.55, d + 0.037],
          [22.19, d + 0.037],
        ],
        0x785145,
        0.392,
      );
    }
  }
  fixtures(f, p);
}

// The southeast wall and the edge of the roof are not parallel.
// Ground returns go in beneath the roof. Returns higher up run from
// about three feet inside at the front to two near the low wing.
function returnWall(f, p) {
  f.recess = arcade(f, 12.72, [[-Infinity, Infinity, null]]);
  const l = 2.6632,
    r = 32.2326;
  const q = pivot(p, l, -3.5314, -0.04545);
  q.box(14.8, -0.48, -0.201, 29.79, 13.36, 0.419, 0xddd8cc);
  q.box(14.8, -0.41, 0.041, 29.701, 3.539, 0.233, charcoal);
  q.box(14.8, 3.096, 0.074, 29.781, 0.142, 0.31, lead);
  q.box(14.8, 11.847, 0.031, 29.79, 0.28, 0.296, frost);
  // High narrow lights like those visible above the racks in 2017.
  // Their position on the side walls is approximate.
  for (const u of [6.485, 17.233])
    light(f, q, u, 9.06, 9.158, 2.294, { frame: lead, cols: 6, bar: 0.105, kind: 1, z: 0.227, sill: frost });
  if (f.fine) {
    for (let i = 0; i < 17; i++) {
      const v = 3.45 + i * 0.485;
      q.box(14.8, v, 0.033, 29.618, 0.057, 0.081, 0xb7b1a5);
    }
  }
  // Seat both corners of the soffit on the back wall. It meets the
  // underside of the front beam rather than the street.
  const path = [
    [0, 0],
    [f.w, 0],
    [r, -2.1865],
    [l, -3.5314],
  ];
  p.form(
    path.map(([x, d]) => [x, 12.694, d]),
    0,
    0x786f60,
    "plan",
  );
  p.apron(path, 0x938c7e);
  p.box(f.w / 2, 12.677, -0.073, f.w + 0.173, 0.511, 0.577, lead);
  p.box(f.w / 2, 13.027, 0.053, f.w + 0.091, 0.416, 0.473, charcoal);
  p.box(f.w / 2, 15.832, 0.094, f.w + 0.192, 0.443, 0.65, lead);
  p.box(f.w / 2, 16.074, 0.116, f.w + 0.301, 0.24, 0.863, zinc);
  p.box(f.w - 0.168, -0.236, -1.107, 0.411, 13.133, 2.389, lead);
  if (f.fine)
    for (let i = 1; i < 15; i++) {
      const x = i * 2.17;
      p.box(x, 12.516, -1.73 + x * 0.022, 0.142, 0.21, 3.575 - 0.045 * x, lead);
    }
}
function lowWing(f, p) {
  f.recess = arcade(f, 12.079, [[-Infinity, Infinity, 2.218]]);
  p.box(f.w / 2, 12.04, -0.962, f.w, 0.192, 2.656, frost);
  p.box(f.w / 2, 13.611, 0.092, f.w + 0.028, 0.251, 0.59, zinc);
  p.box(f.w / 2, -0.3, -2.148, f.w, 3.391, 0.214, lead);
  p.box(f.w - 0.081, -0.34, -1.107, 0.235, 12.5, 2.433, frost);
  p.apron(
    [
      [0, 0],
      [f.w, 0],
      [f.w, -2.2],
      [0, -2.2],
    ],
    0x918b82,
  );
  const q = pivot(p, f.w / 2, -2.22, 0);
  q.box(0, 7.793, 0.131, 5.97, 2.543, 0.301, iron);
  for (let i = 0; i < 9; i++) q.box(0, 7.948 + i * 0.267, 0.332, 5.588, 0.15, 0.199, zinc, 0.22);
}
function otherWalls(f, p) {
  const w = f.w;
  p.box(w / 2, -0.72, 0.048, w, 3.68, 0.176, 0x757361);
  p.box(w / 2, 2.891, 0.147, w + 0.018, 0.264, 0.331, lead);
  p.box(w / 2, 15.613, 0.116, w + 0.083, 0.492, 0.488, lead);
  p.box(w / 2, 16.013, 0.191, w + 0.173, 0.29, 0.706, zinc);
  if (facing(f, 52.69, 0.15)) {
    for (const u of [9.34, 20.06, 30.78, 41.5])
      light(f, p, u, 9.06, 9.32, 2.294, { cols: 6, frame: lead, bar: 0.105, sill: frost, kind: 1 });
  } else if (facing(f, 130.76, 0.15)) {
    for (const u of [20.81, 31.39, 41.97, 52.55])
      light(f, p, u, 9.06, 9.104, 2.294, { cols: 6, frame: lead, bar: 0.105, sill: frost, kind: 1 });
    const x = 9.33,
      y = ground(f, x);
    p.box(x, y - 0.34, 0.221, 4.28, 7.747, 0.29, lead);
    p.box(x, y - 0.03, 0.341, 3.839, 7.262, 0.109, 0x707373);
    p.box(x, y - 0.233, 0.316, 4.458, 0.39, 0.912, zinc);
    p.box(x, y + 7.365, 0.195, 4.581, 0.26, 0.738, frost);
    p.box(x + 1.526, y + 2.953, 0.491, 0.175, 0.181, 0.21, iron);
  } else {
    p.box(5.703, 2.537, 0.03, 10.917, 2.139, 0.257, 0x918c7c);
    p.box(5.708, 4.567, 0.124, 10.932, 0.233, 0.421, frost);
    for (const u of [6.11, 23.544])
      light(f, p, u, 9.11, 8.559, 2.233, { cols: 5, kind: 1, sill: frost, frame: lead });
  }
}
function exterior(f, p) {
  if (f.front) river(f, p);
  else if (facing(f, 243.67, 0.13)) returnWall(f, p);
  else if (facing(f, 228.85, 0.13)) lowWing(f, p);
  else otherWalls(f, p);
  return true;
}
