// The curved rail is a little wider at the sheer than it is at
// floor level. Follow the same sections for the planking, the bench
// and the walking surface. Coordinates here refer to the survey axes
// of 502 (before the roof registration).
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";

const deck = 2.17,
  iron = 0x585250,
  silver = 0xc8c9c5,
  white = 0xddd9d1;
const cedar = [
  0xb46637, 0xb56a3d, 0xa55d34, 0x98532e, 0xb46639, 0x9b542f, 0xa95d33, 0x9b512a, 0xa65830, 0x985532, 0xb3693c,
];
const deep = 0x74422d,
  honey = 0xc58350,
  cap = 0x89502d,
  red = 0xb06147;
const mix = (a, b, t) => a + (b - a) * t;
const bezier = (a, b, c, d, t) =>
  a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;

// The two runs meet at the stem, not at a semicircle. The far
// end straightens to take the cap of the long sloping handrail.
function sections(count) {
  const out = [];
  for (let j = 0; j <= 2 * count; j++) {
    const port = j < count,
      t = port ? j / count : j / count - 1,
      along = port ? [9.34, 15.98, 23.33, 24.68] : [24.68, 23.36, 15.78, 8.54],
      away = port ? [4.57, 4.86, 10.88, 16.74] : [16.74, 23.1, 30.54, 30.54],
      slope = ([a, b, c, d]) => (b - a) * (1 - t) ** 2 + 2 * (c - b) * t * (1 - t) + (d - c) * t * t,
      x = bezier(...along, t),
      z = bezier(...away, t),
      h = port ? bezier(5.52, 6.16, 6.91, 7.08, t) : bezier(7.08, 6.92, 6.27, 5.51, t),
      length = Math.hypot(slope(along), slope(away)),
      u = j === count ? 1 : slope(away) / length,
      v = j === count ? 0 : -slope(along) / length,
      flare = 1.06 + 0.32 * (h - 5.51);
    out.push((s, inset = 0, lift = 0) => {
      const d = flare * (1 - s) + inset;
      return [x - u * d, mix(deck - 0.036, h, s) + lift, z - v * d];
    });
  }
  return out;
}

function sides(f, p, frames) {
  const n = frames.length - 1;
  for (let j = 0; j < n; j++) {
    const a = frames[j],
      b = frames[j + 1],
      [x, , z] = a(0),
      [u, , v] = b(0),
      face = Math.abs(u - x) > Math.abs(v - z) ? "wall" : "side",
      strip = (l, r, tint, proj = face) => p.form([a(...l), b(...l), b(...r), a(...r)], 0, tint, proj);
    strip([0, 0, -1.69], [0, 0, -0.39], silver);
    strip([0, -0.028, -0.39], [0], deep);
    if (f.fine) {
      for (let k = 0; k < cedar.length; k++) {
        const t = k / cedar.length,
          s = (k + 1) / cedar.length;
        strip([t, -0.062], [t, 0], deep, "plan");
        strip([t, -0.062], [s, 0], cedar[k]);
        strip([t, 0.17], [s, 0.17], cedar[(k + 4) % cedar.length]);
      }
    } else {
      strip([0, 0], [1, 0], cedar[2]);
      strip([0, 0.17], [1, 0.17], cedar[1]);
    }
    strip([1, -0.114], [1, -0.114, 0.116], cap);
    strip([1, -0.114, 0.116], [1, 0.32, 0.116], honey, "plan");
    strip([1, 0.32, 0.116], [1, 0.32], cap);
    strip([1, 0.32], [1, 0.17], deep, "plan");
    strip([1, -0.114], [1, 0], deep, "plan");
    if (j === 0 || j === n - 1) {
      const end = j === 0 ? a : b;
      p.form([end(0, -0.073), end(1, -0.073), end(1, 0.274), end(0, 0.274)], 0, cap, "side");
    }
    if (j === 0 || j === n - 1) continue;
    // The inside of each plank leans away from the sitter.
    // A timber seat follows the flare at a constant height.
    const seat = (section, d, s = 0) => {
      const t = (1.38 + s) / (section(1)[1] - section(0)[1]);
      return section(t, 0.138 + d);
    };
    p.form([seat(a, 0), seat(a, 1.46), seat(b, 1.46), seat(b, 0)], 0, honey, "plan");
    p.form([seat(a, 1.46), seat(a, 1.46, -0.158), seat(b, 1.46, -0.158), seat(b, 1.46)], 0, cap, face);
    p.form([seat(a, 0, -0.158), seat(b, 0, -0.158), seat(b, 1.46, -0.158), seat(a, 1.46, -0.158)], 0, deep, "plan");
    if (j === 1 || j === n - 2) {
      const end = j === 1 ? a : b;
      p.form([seat(end, 0), seat(end, 1.46), seat(end, 1.46, -0.158), seat(end, 0, -0.158)], 0, cap, "side");
    }
    if (f.fine && j % 2 === 1) {
      const [l, , d] = seat(a, 1.08);
      p.box(l, deck - 0.04, d, 0.19, 1.32, 0.22, cap, 0, Math.atan2(z - v, u - x));
    }
  }
  const stem = frames[n / 2],
    [x, y, z] = stem(0, -0.079),
    [u, h] = stem(1, -0.079);
  rail(p, x, y, u, h, z, 0.157, 0.192, cap);
}

function spar(f, p) {
  const x = 7.23,
    z = 18.11,
    y = 15.36;
  p.column(x, deck, z, 0.36, 20.4, silver);
  p.column(x, deck, z, 0.84, 0.18, iron);
  p.column(x, deck + 0.17, z, 0.59, 0.38, white);
  p.column(x, 22.51, z, 0.29, 0.22, iron);
  p.column(x, 22.715, z, 0.39, 0.11, 0xb8a276);
  p.box(x + 0.2, y - 0.11, z, 0.207, 0.22, 7.86, white);
  if (!f.fine) return;
  p.column(x, y - 0.26, z, 0.53, 0.52, iron);
  p.box(x + 0.19, deck + 0.42, z, 0.14, 2.08, 0.116, iron);
  for (const side of [-1, 1]) {
    const q = pivot(p, x, z, (-side * Math.PI) / 2);
    q.box(3.87, y - 0.213, 0.198, 0.105, 0.42, 0.095, iron);
    for (const [a, b, c, d] of [
      [0.1, 21.74, 3.86, y],
      [3.86, y, 0.36, deck + 0.61],
    ]) {
      rail(q, a, b, c, d, 0.206, 0.038, 0.045, 0x958d7c);
    }
    q.box(0.21, deck + 2.15, 0.188, 0.48, 0.087, 0.19, iron);
  }
}

function planks(f, p, frames) {
  const outline = frames.map((section) => section(0, 0.048)),
    path = [
      [-1.33, deck, -1.045],
      [9.28, deck, -1.045],
      ...outline.map(([x, , z]) => [x, deck, z]),
      [-5.91, deck, 29.48],
      [-5.91, deck, 19.57],
      [-1.33, deck, 19.57],
    ];
  p.form(path, 0, red, "plan");
  const rim = (z) => {
    for (let j = 1; j < outline.length; j++) {
      const [x, , a] = outline[j - 1],
        [u, , b] = outline[j];
      if (z >= a && z <= b) return mix(x, u, (z - a) / (b - a));
    }
    return 9.25;
  };
  if (f.fine)
    for (let i = 0; i < 64; i++) {
      const z = -0.73 + i * 0.48;
      if (z > 29.39) break;
      const left = z > 19.61 ? -5.92 : -1.31,
        right = rim(z);
      p.box((left + right) * 0.5, deck - 0.005, z, right - left, 0.014, 0.023, 0x854233);
    }
  return (x, z) => z >= -1.04 && z < 29.48 && x >= (z > 19.6 ? -5.92 : -1.31) && x <= rim(z);
}
// Plank edges run along the fall. Keep the two measured ends of
// the ramp independent of the interpolated ground under the eaves.
function run(p, l, r, lo, hi, back, front, paint, fine) {
  p.form(
    [
      [l, lo, back],
      [r, hi, back],
      [r, hi, front],
      [l, lo, front],
    ],
    0,
    paint,
    "plan",
  );
  for (const z of [back, front])
    p.form(
      [
        [l, lo, z],
        [r, hi, z],
        [r, hi - 1.61, z],
        [l, lo - 1.61, z],
      ],
      0,
      silver,
    );
  rail(p, l, lo - 0.145, r, hi - 0.145, front, 0.265, 0.127, deep);
  if (fine)
    for (let z = front - 0.485; z > back + 0.145; z -= 0.48)
      rail(p, l, lo + 0.001, r, hi + 0.001, z, 0.013, 0.021, 0x854233);
}

function railings(f, p) {
  const z = 29.39;
  for (const [from, to, y, h, closed] of [
    [-24.33, -5.89, 1.435, deck, false],
    [-5.89, 8.6, deck, deck, true],
  ]) {
    const height = (x) => mix(y, h, (x - from) / (to - from));
    if (closed) {
      p.box((from + to) / 2, y, z, to - from, 3.27, 0.245, 0xa4633d);
      if (f.fine)
        for (let i = 1; i < 9; i++) p.box((from + to) / 2, y + i * 0.371, z, to - from, 0.026, 0.267, cap);
    } else {
      rail(p, from, y + 0.255, to, h + 0.255, z, 0.187, 0.248, cap);
      for (let j = 1; j < 32; j++) {
        const x = mix(from, to, j / 32);
        p.box(x, height(x) + 0.28, z, 0.435, 2.851, 0.122, cedar[j % cedar.length]);
      }
    }
    for (let j = 0; j < 3; j++) {
      const x = mix(from, to, j / 3);
      p.box(x, height(x) - 0.345, z, 0.293, 3.595, 0.397, cap);
    }
    rail(p, from, y + 3.196, to, h + 3.196, z, 0.18, 0.399, deep);
    rail(p, from, y + 3.31, to, h + 3.31, z, 0.114, 0.512, honey);
  }
  // An open leaf against the outside of the hull, clear of the walk.
  const gate = pivot(p, 9.216, 4.565, -0.18);
  for (const x of [0, 3.41]) gate.box(x, deck + 0.01, 0, 0.181, 3.174, 0.205, cap);
  for (const y of [deck + 0.197, deck + 3.016]) gate.box(1.706, y, 0, 3.518, 0.169, 0.213, cap);
  for (let i = 1; i < 9; i++) gate.box((i * 3.41) / 9, deck + 0.35, 0, 0.134, 2.696, 0.158, 0xa46542);
  if (f.fine) rail(gate, 0.048, deck + 0.343, 3.43, deck + 3.07, -0.116, 0.104, 0.055, iron);
}

function shelter(f, p, ground) {
  const pale = 0xcac7c0;
  // The white return appears after 2018. Keep this little roof
  // separate from the older gable and clear of the boat ramp.
  for (const [l, r, d] of [
    [-56.05, -33.16, 25.04],
    [-33.16, -24.35, 19.61],
  ]) {
    p.box((l + r) / 2, 8.382, (35.092 + d) / 2, r - l, 0.348, 35.092 - d, pale);
    p.box((l + r) / 2, 8.722, (35.092 + d) / 2, r - l, 0.144, 35.092 - d, white);
    if (f.fine)
      for (let x = l + 0.541; x < r; x += 1.53) p.box(x, 8.854, (35.092 + d) / 2, 0.093, 0.047, 35.092 - d, silver);
  }
  for (let i = 0; i < 5; i++) {
    const x = -55.835 + i * 7.811,
      y = ground(x, 34.66) - 0.268;
    p.box(x, y, 34.66, 0.32, 8.535 - y, 0.34, pale);
    p.box(x, y, 34.66, 0.464, 0.5, 0.459, silver);
  }
  p.box(-40.176, 8.163, 34.663, 31.719, 0.327, 0.391, pale);
  p.box(-44.57, 0.115, 31.876, 22.72, 6.367, 0.42, 0x928f86);
  p.box(-44.57, 6.41, 31.876, 22.94, 0.156, 0.623, white);
  if (f.fine) for (let i = 1; i < 6; i++) p.box(-55.89 + i * 3.772, 0.22, 32.11, 0.159, 6.204, 0.089, pale);
  for (let i = 0; i < 6; i++) {
    const x = -23.277 + i * 4.316,
      z = 32.426 - i * 0.055,
      y = ground(x, z) - 0.175;
    p.column(x, y, z, 0.452, 3.731, 0xbcbab6);
    if (f.fine) p.column(x, y + 3.701, z, 0.438, 0.105, pale);
  }
}

// The two slatted seats face the approach, on the outside of the bend.
// The third bright mark in the aerial is higher and has no seat returns.
function path(f, pen, p, grade) {
  const bed = [
    [10.15, 4.18],
    [19.38, 4.18],
    [19.38, 5.873],
    [39.3, 6.16],
    [36.806, 14.89],
    [33.89, 20.41],
    [29.455, 25.94],
    [24.739, 30.413],
    [21.083, 31.663],
    [15.047, 31.512],
    [10.114, 30.13],
    [8.081, 28.681],
    [14.617, 25.525],
    [20.89, 18.153],
    [19.171, 11.66],
    [14.644, 7.882],
    [10.15, 5.881],
  ];
  pen.apron(
    bed.map(([a, b]) => p.point(a, b)),
    0x86644d,
    true,
    "bed",
  );
  for (const [x, z, angle] of [
    [27.309, 29.81, 0.809],
    [32.951, 23.543, 0.873],
  ]) {
    const y = grade(x, z),
      q = pivot(p, x, z, angle);
    const wood = 0xa67a54;
    for (const side of [-1, 1]) {
      const l = side * 2.651;
      q.box(l, y - 0.389, 0.623, 0.226, 2.561, 0.214, wood);
      q.box(l, y - 0.389, -0.701, 0.224, 3.546, 0.225, wood);
      q.box(l, y + 2.101, 0.029, 0.264, 0.159, 1.817, wood);
      q.box(l, y + 1.144, 0, 0.242, 0.263, 1.64, cap);
    }
    if (f.fine) {
      for (let j = -3; j <= 3; j++) q.box(0, y + 1.378, j * 0.229, 5.411, 0.123, 0.2, wood);
      for (let j = -7; j <= 7; j++) q.box(j * 0.341, y + 1.466, -0.692, 0.252, 1.426, 0.148, wood);
    } else {
      q.box(0, y + 1.378, 0, 5.411, 0.123, 1.579, wood);
      q.box(0, y + 1.466, -0.692, 5.338, 1.426, 0.148, wood);
    }
    q.box(0, y + 2.872, -0.687, 5.565, 0.244, 0.227, wood);
    q.box(0, y + 1.678, -0.688, 5.454, 0.164, 0.178, cap);
  }
}

export function boat(f, pen) {
  const dx = 1.312,
    dz = 1.082,
    p = pivot({ ...pen, form: pen.object ?? pen.form }, dx, dz, 0),
    ground = (x, z) => (f.rise?.(x + dx, z + dz) ?? 0) + 0.377,
    frames = sections(f.fine ? 14 : 7),
    aboard = planks(f, p, frames);
  sides(f, p, frames);
  spar(f, p);
  railings(f, p);
  shelter(f, p, ground);
  path(f, pen, p, ground);
  const east = -24.33,
    head = -5.89,
    west = 19.61,
    tip = 9.266,
    foot = ground(west, 1.79),
    low = 1.435;
  run(p, east, head, low, deck, 19.578, 29.5, red, f.fine);
  run(p, tip, west, deck, foot, -1.06, 4.269, red, f.fine);
  p.box(9.241, deck - 0.257, 2.222, 0.204, 0.257, 6.723, red);
  p.box(1.231, deck - 1.413, 29.44, 14.373, 1.408, 0.142, cap);
  // Landing inside the white return. Feather the last five feet
  // into the parking walk, whose local elevation changes across it.
  const end = 35.84,
    exit = 29.56,
    left = -33.29,
    bottom = ground(-28.7, end);
  p.box((left + east) / 2, low - 0.71, (19.631 + exit) / 2, east - left, 0.71, exit - 19.631, paleStone);
  run(pivot(p, 0, 0, Math.PI / 2), -end, -exit, bottom, low, left, east, paleStone, false);
  f.walkLevel = (a, d) => {
    const x = a - dx,
      z = d - dz;
    if (x < left || x > 25 || z < -1.06 || z > end) return;
    if (x <= east && z >= 19.631) return mix(low, bottom, Math.max(0, (z - exit) / (end - exit)));
    if (x <= head && z >= 19.578 && z <= 29.5) return mix(low, deck, (x - east) / (head - east));
    if (x >= tip && x <= west && z <= 4.269) return mix(deck, foot, (x - tip) / (west - tip));
    if (aboard(x, z)) return deck;
  };
}
const paleStone = 0xaca7a0;
