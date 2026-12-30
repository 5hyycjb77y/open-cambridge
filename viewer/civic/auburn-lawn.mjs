// Mount Auburn Street, local to the west half of the office frontage.
// The narrow north walk is part of City parking polygon 1192. Two
// different slopes run beside it, over the drive and the raised lawn.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { flag } from "./flag.mjs";
import { slab } from "./auburn-court.mjs";

const silver = 0xb7b9b4,
  granite = 0xb3ada0,
  charcoal = 0x2d3637,
  letter = 0x303335,
  ivory = 0xf2efe1,
  gold = 0xb48842;
const clamp = (x) => Math.max(0, Math.min(1, x));

// Northing, apron by Needham, upper grass and drive 2411. Interpolate
// into Walk grade at the public sidewalk rather than leaving a curb in it.
const grades = [
  [-53.037, 16.182, 16.178, 15.237],
  [-42.182, 15.815, 15.815, 15.28],
  [-36.124, 15.668, 15.668, 15.24],
  [-29.995, 15.164, 15.164, 15.19],
  [-23.43, 15.062, 15.278, 15.182],
  [-17.88, 14.998, 15.245, 15.05],
  [-9.15, 15.081, 15.298, 14.943],
  [-3.267, 15.444, 15.477, 14.867],
  [0, 15.45, 15.447, 14.756],
  [7.114, 15.434, 15.268, 14.301],
  [13.761, 15.392, 14.991, 13.81],
  [21.962, 14.912, 14.721, 12.983],
  [30.26, 14.411, 14.691, 12.065],
  [39.122, 14.014, 14.824, 11.395],
  [49.06, 13.205, 14.92, 10.59],
  [57.633, 12.434, 14.615, 9.94],
  [66.47, 11.769, 13.789, 9.41],
  [74.25, 11.216, 13.043, 9.213],
  [82.948, 10.495, 12.146, 9.046],
  [90.814, 9.811, 11.431, 8.992],
  [97.13, 9.48, 9.61, 9.13],
];

function approach(f, p) {
  // At this end of the garage Walk's interpolated terrain rises above
  // the deck. Keep the paved finish through to the back of the arcade.
  p.apron(
    [
      [-81.46, -23.48],
      [2.817, -23.48],
      [2.817, 52.18],
      [-81.46, 52.18],
    ],
    0x747471,
  );
  const xs = [
    1.053, 4.038, 12.04, 20.12, 26.516, 39.952, 51.57, 64.692, 77.816, 89.232, 96.49, 102.467, 109.412, 116.197,
    119.662, 124.398, 127.157,
  ];
  const { level, strip } = slab(
    p,
    xs,
    grades.map((r) => r[0]),
    (x, z, i) => {
      const ground = (f.rise?.(x, z) ?? 0) + 0.401;
      const [, walk, lawn, drive] = grades[i];
      const across = clamp((x - 20.12) / 6.396),
        back = clamp((x - 96.49) / 5.977);
      const target = f.rise ? (drive * (1 - across) + lawn * across) * (1 - back) + walk * back : 0.661;
      const fade =
        clamp((x - 1.053) / 2.985) *
        clamp((97.13 - z) / 10.02) *
        clamp((127.157 - x) / 7.495) *
        clamp((z + 53.037) / 10.855);
      return ground + Math.max(0, target - ground) * fade;
    },
    (x, z, i, j) => {
      if (x <= 20.12) return 0x706f6b;
      if (z > 7.114 && z <= 90.814) {
        if (x > 26.516 && x <= 102.467) return [0x7e8c4f, 0x808e50, 0x7b8a4c][(i + j) % 3];
        if (x > 116.197) return 0x7e7841;
      }
      return [0xc9c0af, 0xc8bdaf, 0xc7c0b1][(i + j) % 3];
    },
    (x, z) => (z > -17.88 || x > 96.49 || (x <= 20.12 && z > -23.43)) && (z > -42.182 || x > 119.662),
  );
  f.walkLevel = level;
  // Embedded in the plate at its forward edge. Include the whole
  // shelter pad and keep the grass out of the feet of the posts.
  p.apron(
    [
      [45.21, 90.942],
      [102.421, 90.764],
      [102.463, 98.278],
      [45.239, 98.527],
    ],
    0xbfb7a9,
  );
  p.apron(
    [
      [102.41, 97.255],
      [102.532, -41.941],
      [118.554, -41.94],
      [117.991, 97.21],
    ],
    0xbab0a2,
  );
  // Two retaining cheeks define the slope into the covered drive.
  for (let i = 9; i <= 16; i++) {
    const z = grades[i][0],
      d = grades[i - 1][0];
    for (const x of [3.382, 24.81]) {
      const a = level(x < 4 ? 4.038 : 26.516, z),
        b = level(x < 4 ? 4.038 : 26.516, d);
      const q = pivot(p, x, z, Math.PI / 2);
      rail(q, -0.042, a + 0.186, z - d + 0.042, b + 0.186, 0, 0.39, 1.183, granite);
      p.form(
        [
          [x, 0, z],
          [x, a + 0.03, z],
          [x, b + 0.03, d],
          [x, 0, d],
        ],
        0,
        0x978c78,
        "side",
      );
    }
  }

  if (f.dist < 256) {
    for (const [z] of grades.slice(2, -1)) {
      strip(102.467, z, 109.412, z, 0.071, 0x948c7c);
      strip(109.412, z, 116.197, z, 0.071, 0x948c7c);
    }
    for (let i = 2; i < grades.length; i++)
      strip(109.412, grades[i - 1][0], 109.412, grades[i][0], 0.064, 0xa0988b);
  }
  // Twin rails beside 4552 and 4282. Match the concrete below them
  // even where the slope of the path changes at the foot of the ramp.
  for (const side of [-1, 1]) {
    const line = (z) => (side < 0 ? 103.067 : 115.374 + (z < 49.06 ? 49.06 - z : z - 49.06) * 0.051);
    for (let i = 9; i < grades.length - 1; i++) {
      const z = grades[i][0],
        d = grades[i - 1][0],
        x = line(z),
        t = line(d);
      const a = level(x, z),
        b = level(t, d);
      if (i === 9) p.column(t, b - 0.05, d, 0.16, 2.993, silver);
      p.column(x, a - 0.05, z, 0.167, 2.993, silver);
      const q = pivot(p, x, z, Math.atan2(z - d, t - x));
      const len = Math.hypot(z - d, t - x);
      rail(q, -0.062, a + 2.966, len + 0.062, b + 2.966, 0, 0.146, 0.15, silver);
      rail(q, -0.062, a + 1.51, len + 0.062, b + 1.51, 0, 0.115, 0.118, silver);
    }
  }
  return level;
}

// Follow the scalloped edge around the older planting and the paved
// recess in the middle. Divide it at each crossfall instead of bridging
// the crest with a single flat patch of mulch.
function beds(p, level) {
  const boundary = [
    [27.02, 7.56, 56.31],
    [35.92, 7.56, 55.17],
    [40.12, 7.56, 54.58],
    [43.08, 7.56, 53.81],
    [46.84, 7.56, 52.14],
    [49.64, 7.56, 51.72],
    [52.26, 7.56, 50.98],
    [54.01, 7.56, 50.72],
    [56.54, 7.56, 50.39],
    [59.77, 7.56, 50.17],
    [65.04, 7.56, 49.25],
    [69, 7.56, 49.09],
    [74.09, 7.56, 48.51],
    [77.92, 7.56, 48.16],
    [82.61, 7.56, 47.01],
    [88.816, 7.56, 46.77],
    [92.782, 7.56, 46.11],
    [97.265, 7.56, 45.69],
    [101.579, 7.56, 45.32],
  ];
  const patio = [
    [42.08, 23.18, 29.813],
    [44.198, 21.521, 33.916],
    [47.413, 20.906, 35.74],
    [53.334, 20.764, 38.109],
    [57.48, 19.681, 36.247],
    [61.463, 17.134, 35.1],
    [64.11, 10.166, 35.437],
    [67.497, 7.48, 35.801],
    [73.5, 7.48, 34.39],
    [76.926, 7.48, 33.913],
    [81.995, 7.48, 31.906],
    [85.2, 7.48, 28.4],
    [89.094, 7.48, 23.991],
    [91.483, 7.48, 17.342],
  ];
  function cover(path, h, tone) {
    for (let i = 1; i < path.length; i++) {
      const [a, b, c] = path[i - 1],
        [x, y, z] = path[i];
      const n = Math.ceil(Math.max(c - b, z - y) / 4);
      const pt = (u, t, d, j) => [u, level(u, t + ((d - t) * j) / n) + h, t + ((d - t) * j) / n];
      for (let j = 0; j < n; j++)
        p.form([pt(a, b, c, j), pt(x, y, z, j), pt(x, y, z, j + 1), pt(a, b, c, j + 1)], 0, tone, "plan");
    }
  }
  cover(boundary, 0.087, 0x654831);
  cover(patio, 0.168, 0xbab5a2);
  p.apron(
    [
      [76.514, 91.057],
      [99.11, 90.982],
      [99.13, 96.08],
      [76.474, 95.982],
    ],
    0x68492f,
    true,
    "bed",
  );
}

function poles(f, p, level) {
  const face = p.object ?? p.form;
  for (const [x, z, peak, us] of [
    [72.349, 64.663, 58.36, true],
    [90.39, 64.775, 58.821, false],
  ]) {
    const base = level(x, z),
      y = f.rise ? peak : base + 44.572;
    p.column(x, base - 0.39, z, 0.376, y - base + 0.286, silver);
    p.column(x, base - 0.055, z, 0.894, 0.45, granite);
    p.column(x, base + 0.285, z, 0.681, 0.75, silver);
    p.column(x, y - 0.174, z, 0.578, 0.46, gold);
    const cloth = {
      form(points, d, ink) {
        face(
          points.map(([a, b, c = 0]) => [x - 2.32 * a, y - 0.713 + b * 1.49, z + 1.93 * (d + c)]),
          0,
          ink,
        );
      },
    };
    if (us) flag(f, cloth, 0, 0, 0);
    else {
      // Plain white fabric, only a suggestion of the hospital seal.
      const mark = (a, t, offset = 0) => [
        0.139 + 3.53 * a - 0.677 * a * t,
        -3.173 * t - 3.47 * a ** 1.547,
        0.394 * a * Math.sin(14 * a + 2.54 * t) + offset,
      ];
      const n = f.fine ? 14 : 5;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n;
        for (let j = 0; j < 4; j++) {
          const t = j / 4,
            u = (j + 1) / 4;
          cloth.form([mark(a, t), mark(b, t), mark(b, u), mark(a, u)], 0, ivory);
        }
      }
      if (f.fine)
        for (const d of [-0.079, 0.079])
          for (let i = 0; i < 24; i++) {
            const pt = (k, r) =>
              mark(0.462 + r * Math.cos((k * Math.PI) / 12), 0.397 + r * Math.sin((k * Math.PI) / 12), d);
            cloth.form([pt(i, 0.123), pt(i + 1, 0.123), pt(i + 1, 0.091), pt(i, 0.091)], 0, 0x79312e);
          }
    }
  }
}

function monument(p, level) {
  const x = 81.446,
    z = 82.965,
    g = level(x, z);
  for (const offset of [-3.128, 3.128]) p.box(x + offset, g - 0.376, z, 1.809, 1.932, 0.872, 0x939185);
  p.box(x, g + 1.178, z, 10.265, 4.379, 1.081, 0xbebbae);
  p.box(x, g + 5.52, z, 10.322, 0.084, 1.133, 0xd5d2c7);
  p.sign(x + 0.678, g + 3.755, z + 0.626, 7.791, 1.409, "MOUNT AUBURN", null, letter, 0, false, 0);
  p.sign(x + 0.678, g + 2.966, z + 0.626, 5.176, 1.318, "HOSPITAL", null, letter, 0, false, 0);
  p.sign(x + 0.176, g + 2.273, z + 0.626, 6.875, 0.653, "HARVARD MEDICAL SCHOOL", null, letter, 0, false, 0);
  p.sign(x + 0.176, g + 1.827, z + 0.626, 4.788, 0.64, "TEACHING HOSPITAL", null, letter, 0, false, 0);
  // Cast rim set into the left end of the stone.
  const arc = (r) =>
    Array.from({ length: 24 }, (_, i) => [
      x - 4.061 + r * Math.cos((i * Math.PI) / 12),
      g + 4.182 + r * Math.sin((i * Math.PI) / 12),
    ]);
  p.form(arc(0.794), z + 0.562, letter);
  p.form(arc(0.57), z + 0.594, granite);
  p.form(arc(0.479), z + 0.627, letter);
}

function shelter(f, p) {
  if (f.dist > 308) return;
  const x = 67.27,
    z = 95.135,
    g = (f.rise?.(x, z) ?? 0) + 0.379;
  const top = g + 8.061;
  p.box(x, g - 0.595, z, 14.366, 0.789, 5.442, 0xbfb8a9);
  p.box(x, top - 0.233, z, 13.718, 0.284, 5.232, charcoal);
  p.box(x, top + 0.018, z, 13.738, 0.136, 5.252, silver);
  const glass = (a, b, w, turn) => {
    if (p.clearGlass) p.clearGlass(a, g + 0.875, b, w, 6.816, turn);
  };
  for (const a of [-6.436, -2.145, 2.145, 6.436]) {
    p.box(x + a, g - 0.69, z - 2.312, 0.141, 8.613, 0.148, charcoal);
  }
  for (const a of [-6.436, 6.436]) {
    p.box(x + a, g - 0.69, z + 2.295, 0.144, 8.63, 0.147, charcoal);
    p.box(x + a, g + 0.712, z, 0.143, 0.232, 4.831, silver);
    glass(x + a, z, 4.461, Math.PI / 2);
  }
  for (const a of [-4.29, 0, 4.29]) glass(x + a, z - 2.312, 4.201, 0);
  p.box(x, g + 0.736, z - 2.291, 12.913, 0.181, 0.149, silver);
  p.box(x, g + 1.375, z - 0.767, 7.471, 0.193, 1.138, charcoal);
  p.box(x, g + 2.202, z - 1.277, 7.488, 0.742, 0.139, charcoal);
  for (const a of [-2.783, 2.783]) p.box(x + a, g - 0.528, z - 0.97, 0.175, 3.065, 0.181, charcoal);
}

export function northWalk(f, p) {
  const level = approach(f, p);
  beds(p, level);
  monument(p, level);
  poles(f, p, level);
  shelter(f, p);
}
