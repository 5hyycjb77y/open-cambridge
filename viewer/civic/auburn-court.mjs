// Forecourt from the canopy lip toward Mount Auburn Street. The mapped
// parking polygon covers the drive as well as the concrete drop-off.
// Heights in the middle follow the laser sections, blending out to the
// local Walk grade at each drive and the two approaches to the garage.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

const metal = 0xadafa7,
  light = 0xe5e3d6,
  stone = 0xc3b9aa,
  dark = 0x404544,
  teak = 0x945e3a,
  joint = 0x9d978a,
  gold = 0xc89935;
const grade = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.395;
const clamp = (t) => Math.min(1, Math.max(0, t));

// Share a cut through the plate and its interpolator. The walker
// follows the exact diagonal of each pair of triangles on a crossfall.
export function slab(p, xs, zs, height, color, include = () => true) {
  const table = zs.map((z, i) => xs.map((x) => [x, height(x, z, i), z]));
  for (let i = 1; i < table.length; i++) {
    for (let j = 1; j < xs.length; j++) {
      const a = table[i - 1][j - 1],
        b = table[i - 1][j],
        c = table[i][j],
        d = table[i][j - 1];
      if (!include(c[0], c[2])) continue;
      const tint = color(c[0], c[2], i, j);
      p.form([a, b, c], 0, tint, "plan");
      p.form([a, c, d], 0, tint, "plan");
    }
  }
  function level(x, z) {
    if (x < xs[0] || x > xs.at(-1) || z < zs[0] || z > zs.at(-1)) return;
    const j = Math.max(
        1,
        xs.findIndex((v) => v >= x),
      ),
      i = Math.max(
        1,
        zs.findIndex((v) => v >= z),
      );
    const a = table[i - 1][j - 1],
      b = table[i - 1][j],
      c = table[i][j],
      d = table[i][j - 1];
    // A point on a cut edge can be on the next tile only.
    if (
      !include(c[0], c[2]) &&
      !(x === c[0] && j + 1 < xs.length && include(xs[j + 1], z)) &&
      !(z === c[2] && i + 1 < zs.length && include(x, zs[i + 1]))
    )
      return;
    const u = (x - a[0]) / (b[0] - a[0]),
      v = (z - a[2]) / (d[2] - a[2]);
    return u >= v ? a[1] * (1 - u) + b[1] * (u - v) + c[1] * v : a[1] * (1 - v) + d[1] * (v - u) + c[1] * u;
  }
  function strip(x, z, u, d, w, color) {
    const horizontal = u !== x;
    const pt = (a, b, t) => [a + (horizontal ? 0 : t), level(a, b) + 0.031, b + (horizontal ? t : 0)];
    p.form([pt(x, z, -w / 2), pt(x, z, w / 2), pt(u, d, w / 2), pt(u, d, -w / 2)], 0, color, "plan");
  }
  return { level, table, strip };
}

function court(f, p) {
  const xs = [0, 11.86, 23.94, 35.68, 47.47, 59.31, 71.21, 83.14, 95.26, 106.77, 117.96, 124.29];
  // Distance out, east side, west side. The ends of the drive are
  // interpolated. Use the very same diagonal beneath the walker's feet.
  const sections = [
    [-15.933, 17.124, 17.124],
    [-3.576, 17.124, 17.124],
    [0.861, 17.124, 17.124],
    [5.15, 17.073, 17.09],
    [15.046, 16.743, 16.914],
    [25.34, 16.281, 16.763],
    [35.379, 16.013, 16.656],
    [45.913, 15.682, 16.417],
    [55.432, 15.517, 16.19],
    [65.041, 15.294, 16.024],
    [74.577, 15.089, 15.721],
    [80.214, 14.959, 15.6],
    [86.869, 14.91, 15.52],
  ];
  const { level, table, strip } = slab(
    p,
    xs,
    sections.map((row) => row[0]),
    (x, z, i) => {
      const [, east, west] = sections[i];
      const ground = grade(f, x, z);
      const y = f.rise ? east + (west - east) * clamp((x - 10) / 91) : 0.68;
      const left = 1 - clamp((z - 1) / 21) * clamp(1 - x / 23.94);
      const width = clamp((124.29 - x) / 17.52);
      const right = 1 - (1 - width) * clamp((z + 2) / 21);
      const back = clamp((86.869 - z) / 14.9);
      return ground + Math.max(0, y - ground) * left * right * back;
    },
    (_x, _z, i, j) => [0xc0b8a9, 0xbab3a4, 0xbfb8ab, 0xbcb5a7, 0xc1bbaf][(i * 3 + j * j + 2 * j) % 5],
  );
  f.walkLevel = level;
  // Exposed edges meet the lobby, the link and the east walk. Keep
  // the expansion joints on the slab, clear of the street.
  for (const j of [0, xs.length - 1]) {
    for (let i = 1; i < 6; i++) {
      const a = table[i - 1][j],
        b = table[i][j],
        x = xs[j];
      p.form([[x, -0.021, a[2]], a, b, [x, -0.021, b[2]]], 0, stone, "side");
    }
  }
  if (f.dist < 237) {
    for (let i = 1; i < table.length; i++) {
      const z0 = sections[i - 1][0],
        z = sections[i][0];
      for (const x of xs.slice(1, -1)) strip(x, z0, x, z, 0.073, joint);
      for (let j = 1; j < xs.length; j++) strip(xs[j - 1], z, xs[j], z, 0.072, joint);
    }
  }
  // Two yellow lines lead off to the walk beside the ramp.
  for (const x of [111.6, 119.4])
    for (let i = 2; i < 10; i++) strip(x, sections[i][0], x, sections[i + 1][0], 0.252, gold);
  for (const z of [80.37, 86.47]) for (let j = 1; j < 9; j++) strip(xs[j - 1], z, xs[j], z, 0.221, gold);
  return level;
}

function seat(p, x, y) {
  const z = -12.755;
  for (const d of [-2.67, 2.67]) {
    p.box(x + d, y - 0.058, z, 0.208, 1.592, 1.537, metal);
    p.box(x + d, y + 1.522, z - 0.605, 0.177, 1.538, 0.219, dark);
    p.box(x + d, y + 2.096, z + 0.173, 0.157, 0.14, 1.587, metal);
    p.box(x + d, y + 1.417, z + 0.866, 0.169, 0.783, 0.138, metal);
  }
  for (let i = 0; i < 4; i++) {
    p.box(x, y + 1.439, z - 0.473 + 0.401 * i, 7.027, 0.197, 0.343, teak);
    p.box(x, y + 1.741 + i * 0.347, z - 0.513, 7.027, 0.293, 0.168, teak);
  }
}

// City retaining wall 4283. Retain the irregular outline and the opening
// between the bollards in front of the revolving door.
const edge = [
  [79.67, 57.14],
  [77.1, 60.06],
  [74.47, 60.98],
  [40.44, 60.78],
  [37.3, 59.23],
  [34.07, 55.38],
  [34.65, 41.69],
  [35.91, 39.88],
  [37.82, 38.72],
  [40.5, 38.4],
  [75.94, 38.59],
  [78.02, 39.52],
  [79.56, 41.2],
  [80.04, 43.37],
  [80.99, 54.83],
];
function island(f, p, level) {
  const cap = (x, z) => level(x, z) + (f.rise ? 0.834 : 1.017);
  const soil = (x, z) => [x, cap(x, z) - 0.105, z];
  for (let i = 0; i < edge.length; i++) {
    const [x, z] = edge[i],
      [u, d] = edge[(i + 1) % edge.length];
    const q = pivot(p, x, z, Math.atan2(z - d, u - x));
    const a = cap(x, z),
      b = cap(u, d),
      w = Math.hypot(u - x, d - z);
    p.form([soil(57, 49), soil(x, z), soil(u, d)], 0, 0x68503c, "plan");
    rail(q, -0.059, a - 0.643, w + 0.059, b - 0.643, 0, 1.188, 0.69, 0x9e9589);
    rail(q, -0.067, a - 0.143, w + 0.067, b - 0.143, 0, 0.283, 0.875, stone);
  }
}

export function arrival(f, p) {
  const level = court(f, p),
    g = level(54.159, -9);
  for (let j = 0; j < 12; j++) {
    const x = 7.261 + j * 8.547,
      z = -3.618;
    p.column(x, g - 0.236, z, 0.546, 3.218, metal);
    if (f.dist < 248) {
      p.column(x, g - 0.058, z, 0.619, 0.157, dark);
      p.column(x, g + 2.914, z, 0.558, 0.117, light);
    }
  }
  for (const x of [31.092, 77.72]) seat(p, x, g);
  island(f, p, level);
  return g;
}
