// From east to west, a broad porch, a small portico with an elevated
// landing, then a hooded entrance on the lower part of the lot.
// Coordinates refer to the edge of the original roof.
import { rail, arched, archTrim } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { blend, guard } from "./ramp-rails.mjs";
import { glazing } from "./glazing.mjs";

const brick = 0x8e4d3d,
  dark = 0x69392d,
  ashlar = 0x907f70,
  paving = 0xb9b2a2,
  limestone = 0xd2c7ac,
  offwhite = 0xf2eadd,
  green = 0x618077,
  smoke = 0x303c3e,
  iron = 0x313939,
  oak = 0x613a28;
const east = -73.514,
  center = -4.945,
  west = 51.587;
const corner = -44.703,
  front = -3.175;
const grade = (f, x, z) => (f.rise?.(x - corner, z - front) ?? 0) + 0.36;

// Caps, a narrow neck and a square shoe on each shaft.
function shaft(f, p, x, z, y, h, d) {
  p.box(x, y, z, 1.38 * d, 0.375, 1.39 * d, limestone);
  p.column(x, y + 0.359, z, 1.267 * d, 0.282, offwhite);
  p.column(x, y + 0.587, z, 1.104 * d, 0.174, limestone);
  p.column(x, y + 0.749, z, d, h - 0.75 - 1.18, offwhite);
  p.column(x, y + h - 1.302, z, 1.143 * d, 0.131, limestone);
  p.column(x, y + h - 1.171, z, 1.207 * d, 0.351, offwhite);
  p.column(x, y + h - 0.863, z, 1.335 * d, 0.304, limestone);
  p.box(x, y + h - 0.569, z, d * 1.525, 0.573, d * 1.531, offwhite);
  if (!f.fine) return;
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8;
    p.box(
      x + Math.sin(a) * d * 0.494,
      y + 0.857,
      z + Math.cos(a) * d * 0.494,
      d * 0.043,
      h - 2.241,
      d * 0.024,
      0xded8c9,
      0,
      a,
    );
  }
}

function lintel(p, width, depth, y, col) {
  const mid = depth / 2;
  p.box(0, y, mid, width - 0.364, 1.439, depth - 0.267, col);
  p.box(0, y - 0.078, mid, width - 0.082, 0.191, depth - 0.051, offwhite);
  p.box(0, y + 0.943, mid, width - 0.116, 0.319, depth - 0.073, limestone);
  p.box(0, y + 1.219, mid, width + 0.114, 0.278, depth + 0.117, offwhite);
  p.box(0, y + 1.457, mid, width + 0.18, 0.155, depth + 0.238, green);
}

function entry(f, p, width, clear, frame) {
  p.box(0, -0.089, 0.17, width + 0.421, clear + 0.358, 0.431, dark);
  p.box(0, -0.05, 0.374, width + 0.176, clear + 0.208, 0.184, frame);
  const w = (width - 0.652) / 2;
  for (const i of [-1, 1]) {
    const c = (i * (w + 0.099)) / 2;
    glazing(f, p, c, 0.946, w, clear - 3.063, { z: 0.55, kind: 3, bar: 0.124, tint: frame, cols: 2, rows: 3 });
    p.box(c, 0.143, 0.51, w - 0.211, 0.578, 0.141, smoke);
    p.box(c, 0.197, 0.585, w - 0.29, 0.486, 0.085, frame);
    if (f.fine) {
      p.box(i * 0.227, 2.886, 0.828, 0.069, 1.311, 0.097, offwhite);
      for (const y of [2.918, 4.106]) p.box(i * 0.227, y, 0.706, 0.083, 0.124, 0.286, offwhite);
    }
  }
  glazing(f, p, 0, clear - 1.774, width - 0.587, 1.518, { z: 0.535, bar: 0.095, kind: 4, tint: frame, cols: 4 });
  p.box(0, clear + 0.175, 0.377, width + 0.533, 0.184, 0.567, limestone);
}
function porches(f, p) {
  // East porch roof spans nearly fourteen feet. Square half-piers
  // stand next to the door with two clear bays behind the columns.
  const q = pivot(p, east, -1.561, 0);
  entry(f, pivot(q, 0, 0, 0, 12.635), 6.081, 8.511, smoke);
  lintel(q, 13.886, 6.913, 22.387, offwhite);
  for (const i of [-1, 1]) {
    shaft(f, q, i * 5.283, 5.747, 12.635, 9.752, 0.95);
    q.box(i * 5.622, 12.535, 0.278, 0.818, 9.981, 0.607, offwhite);
    glazing(f, q, i * 3.908, 13.983, 1.285, 6.391, { cols: 1, rows: 4, z: 0.316, bar: 0.118, tint: offwhite });
    q.box(i * 4.941, 13.47, 0.161, 0.315, 8.812, 0.45, limestone);
  }

  const c = pivot(p, center, front, 0);
  entry(f, pivot(c, 0, 0, 0, 13.469), 5.16, 8.956, oak);
  lintel(c, 10.04, 4.769, 23.645, offwhite);
  for (const i of [-1, 1]) {
    shaft(f, c, 3.798 * i, 3.677, 13.469, 10.176, 0.883);
    c.box(i * 3.838, 13.395, 0.317, 0.818, 10.315, 0.683, offwhite);
    c.box(i * 3.873, 22.816, 0.475, 1.292, 0.854, 0.994, limestone);
    c.box(i * 3.863, 13.441, 0.33, 1.041, 0.577, 0.922, limestone);
  }

  const w = pivot(p, west, 0, 0);
  entry(f, pivot(w, 0, 0, 0, 12.915), 4.822, 7.748, smoke);
  arched(w, 0, 20.792, 0.681, 2.553, 1.474, 20.642, smoke);
  archTrim(w, 0, 20.792, 0.82, 2.455, 1.39, 0.476, offwhite);
  w.box(0, 22.332, 0.714, 7.188, 0.346, 1.683, limestone);
  w.form(
    [
      [-3.661, 22.675],
      [3.661, 22.675],
      [0, 23.978],
    ],
    1.279,
    brick,
  );
  for (const i of [-1, 1]) {
    w.box(i * 2.805, 12.939, 0.292, 0.546, 7.796, 0.645, limestone);
    w.box(i * 1.804, 23.121, 0.691, 4.013, 0.283, 1.68, green, -i * 0.343);
    w.box(i * 2.831, 20.456, 0.464, 0.735, 0.409, 0.833, offwhite);
  }
}

function deck(p, x, z, w, d, top) {
  p.box(x, 0.074, z, w - 0.258, top - 0.313, d - 0.116, ashlar);
  p.box(x, top - 0.244, z, w, 0.244, d, paving);
}

function steps(f, p, x, width, profile) {
  for (let i = 1; i < profile.length; i++) {
    const [a, top] = profile[i - 1],
      [b, bottom, count] = profile[i],
      dz = (b - a) / count;
    for (let j = 0; j < count; j++) {
      const y = blend(top, bottom, (j + 0.5) / count),
        z = a + dz * (j + 0.5);
      p.box(x, 0.073, z, width, y - 0.083, dz + 0.013, ashlar);
      p.box(x, y - 0.116, z, width + 0.057, 0.116, dz + 0.061, paving);
      if (f.fine) p.box(x, y - 0.017, z + dz * 0.5 - 0.126, width - 0.071, 0.03, 0.067, limestone);
    }
    for (const dir of [-1, 1]) {
      const u = x + dir * (width / 2 - 0.215);
      guard(p, u, a, u, b, top, bottom);
    }
  }
  return (z) => {
    for (let i = 1; i < profile.length; i++) {
      const [a, top] = profile[i - 1],
        [b, bottom] = profile[i];
      if (z >= a && z < b) return blend(top, bottom, (z - a) / (b - a));
    }
  };
}
// Both edges of the east walk follow the same cross sections as the
// walking surface. The middle section veers west between wall 314
// and the trees. The last few feet meet the terrain at the apron.
function approach(f, p) {
  const path = [
    [6.441, east, 12.635, 6.668],
    [8.419, east, 12.12, 6.046],
    [11.14, east, 12.12, 5.563],
    [14.534, -72.488, 12.014, 5.17],
    [24.089, -65.414, 11.537, 5.583],
    [33.116, -59.168, f.rise ? 10.976 : 6.646, 5.652],
    [38.49, -58.747, f.rise ? 10.759 : 4.084, 5.296],
    [43.782, -58.747, f.rise ? 10.673 : 1.986, 5.296],
    [47.439, -58.747, grade(f, -58.747, 47.439), 5.296],
  ];
  const edge = ([z, x, y, w], side) => [x + side * w * 0.5, y, z];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const left = edge(a, -1),
      right = edge(a, 1),
      endLeft = edge(b, -1),
      endRight = edge(b, 1);
    p.form([left, right, endRight, endLeft], 0, paving, "plan");
    for (const side of [-1, 1]) {
      const [x, y, z] = edge(a, side),
        [u, h, d] = edge(b, side);
      p.form(
        [
          [x, 0.061, z],
          [x, y, z],
          [u, h, d],
          [u, 0.061, d],
        ],
        0,
        ashlar,
        "side",
      );
      const len = Math.hypot(u - x, d - z),
        q = pivot(p, x, z, Math.atan2(z - d, u - x));
      rail(q, 0, y - 0.056, len, h - 0.056, 0, 0.177, 0.211, limestone);
    }
    if (f.fine) {
      p.box(a[1], a[2] - 0.016, a[0], a[3] - 0.171, 0.027, 0.048, ashlar);
    }
  }
  return (x, z) => {
    for (let i = 1; i < path.length; i++) {
      const [a, m, top, w] = path[i - 1],
        [b, n, bottom, v] = path[i];
      if (z < a || z > b) continue;
      const k = (z - a) / (b - a);
      if (Math.abs(x - blend(m, n, k)) <= blend(w, v, k) * 0.5) return blend(top, bottom, k);
    }
  };
}

function crossing(f, p) {
  // Low landing and rising part behind the north retaining edge.
  const left = east + 2.689,
    join = -28.148,
    high = -13.158,
    end = -10.282;
  const width = 4.891,
    mid = 8.591;
  deck(p, (join + left) / 2, mid, join - left, width, 12.12);
  rail(p, join, 12.02, high, 13.369, mid, 0.2, width, paving);
  p.box((join + high) / 2, 0.086, mid, high - join, 11.9, width - 0.188, ashlar);
  for (const i of [-1, 1]) {
    const z = mid + i * width * 0.5;
    p.form(
      [
        [join, 11.878],
        [high, 11.878],
        [high, 13.316],
        [join, 11.982],
      ],
      z,
      ashlar,
    );
  }
  deck(p, (end + high) / 2, mid, end - high, width, 13.469);
  for (const [x, u, y, h] of [
    [left, join, 12.12, 12.12],
    [join, high, 12.12, 13.469],
    [high, end, 13.469, 13.469],
  ]) {
    const z = 11.104;
    // Stone facing and staggered joints follow the retaining edge.
    const length = u - x;
    for (let row = 0; row < 4; row++) {
      const top = y - 0.843 * row - 0.292,
        slope = (h - y) / length;
      rail(p, x, top - 0.271, u, top - 0.271 + h - y, z - 0.154, 0.773, 0.117, row % 2 ? 0x976955 : 0x8e624e);
      if (!f.fine) continue;
      for (let a = x + (row % 2 ? 1.506 : 2.999); a < u - 0.129; a += 3.013)
        p.box(a, top - 0.665 + (a - x) * slope, z - 0.085, 0.029, 0.779, 0.028, ashlar);
    }
    // A thin dark curb under the rail.
    rail(p, x, y + 0.081, u, h + 0.081, z, 0.224, 0.357, dark);
    guard(p, x, z, u, z, y + 0.115, h + 0.115);
  }
  return (x, z) => {
    if (x < left || x > end || Math.abs(z - mid) > width / 2) return;
    return blend(12.12, 13.469, (x - join) / (high - join));
  };
}

export function clarkCourt(f, pen) {
  const p = pivot(pen, -corner, -front, 0);
  porches(f, p);
  const eastDeck = 6.441;
  const top = 11.558;
  const x = -5.541;
  deck(p, east, (eastDeck - 1.561) / 2, 13.595, eastDeck + 1.561, 12.635);
  deck(p, center, (top + front) / 2, 10.674, top - front, 13.469);
  deck(p, west, 1.988, 8.244, 3.976, 12.915);
  for (const i of [-1, 1]) {
    p.box(center + 5.019 * i, 0.063, 4.223, 0.493, 13.364, 14.596, brick);
    p.box(east + 6.485 * i, 0.063, 2.443, 0.579, 12.474, 7.868, brick);
    const u = center + 4.965 * i;
    guard(p, u, 1.935, u, i < 0 ? 5.955 : top, 13.469, 13.469, true);
    guard(p, u, top, x + 2.258 * i, top, 13.469, 13.469);
  }
  const toe = f.rise ? 18.24 : 33.48,
    westEnd = f.rise ? 12.429 : 25.122;
  const centerStair = steps(f, p, x, 4.927, [
    [top, 13.469],
    [15.883, 10.402, 5],
    [toe, grade(f, x, toe), f.rise ? 3 : 17],
  ]);
  const westStair = steps(f, p, west, 6.717, [
    [3.976, 12.915],
    [9.185, 9.354, 6],
    [westEnd, grade(f, west, westEnd), f.rise ? 2 : 15],
  ]);
  const curve = approach(f, p),
    cross = crossing(f, p);
  for (const [u, d, w] of [
    [x, toe, 5.004],
    [west, westEnd, 6.956],
    [-58.747, 47.439, 5.541],
  ]) {
    p.apron(
      [
        [u - w / 2, d - 0.926],
        [u + w / 2, d - 0.926],
        [u + w / 2, d + 2.631],
        [u - w / 2, d + 2.631],
      ],
      paving,
    );
  }
  f.walkLevel = (a, b) => {
    const u = a + corner,
      z = b + front;
    if (z < front || z > 47.442 || u < east - 6.801 || u > west + 4.126) return;
    if (z <= top && Math.abs(u - center) <= 5.337) return 13.469;
    if (z >= top && Math.abs(u - x) <= 2.465) return centerStair(z);
    if (z >= 0 && z <= 3.976 && Math.abs(u - west) <= 4.122) return 12.915;
    if (z >= 3.976 && Math.abs(u - west) <= 3.359) return westStair(z);
    if (z >= -1.561 && z <= eastDeck && Math.abs(u - east) <= 6.798) return 12.635;
    return cross(u, z) ?? curve(u, z);
  };
}
