// The Green Street office and covered garage share City building 558-17.
// Measurements in feet along Green, with negative depths over the roof.
import { pivot } from "../neighborhood-joinery.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { arcade } from "./arcade.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { facing, letters, light } from "./joinery.mjs";
import { surface } from "./shed-parts.mjs";

export const greenStreet = {
  5006: {
    bearing: 35.57,
    frontWidth: 171.85,
    upper: false,
    floors: 1,
    seams: true,
    kind: "brick",
    tone: 0x9f503b,
    roof: 0x4e4b4b,
    paintedYard: true,
    fanTops: { 3153: 18.56, 3154: 18.66, 3155: 18.5, 3156: 18.5 },
    paint: exterior,
    exteriorNote:
      "The 2021 leasing sheet shows the recessed 488 entrance, high workshop lights and interior garage. The 2021 scan shows the long raised roof. The 486 end, rear openings, colors and plantings are estimates.",
  },
};
const ivory = 0xe9e4da,
  enamel = 0xcac8bf,
  gray = 0x837d75,
  smoke = 0x4e5251,
  concrete = 0xb7ab98;

// The survey is a single level. The scan rises at 18.6 feet in from
// Green, then falls again at 67. Fit five connected strips, keeping
// the slight drop from east to west across all six structural bays.
const sections = [
  [18.64, 19.55],
  [28.3, 19.78],
  [37.97, 19.85],
  [47.64, 19.76],
  [57.31, 19.5],
  [66.97, 19.08],
];
function workshop(f, p) {
  const l = 0.83,
    r = 171.37,
    span = r - l,
    h = f.h;
  if (!coversRoof(f, (l + r) / 2, -42.805, span, 48.33)) return;
  const at = (x, i, dy = 0) => [x, sections[i][1] - (x - 86) * 0.0014 + dy, -sections[i][0]];
  const lower = (x, i) => [x, h - 0.03, -sections[i][0]];
  for (let i = 0; i < 5; i++) {
    p.form(
      [at(l, i), at(r, i), at(r, i + 1), at(l, i + 1)],
      0,
      [0x707173, 0x797a7d, 0x808084, 0x77797d, 0x6b6e72][i],
      "plan",
    );
    for (const x of [l, r]) {
      const side = [lower(x, i), lower(x, i + 1), at(x, i + 1), at(x, i)];
      p.form(x === r ? side : side.reverse(), 0, 0xb4b2aa, "side");
    }
    if (f.fine || f.dist < 160) {
      for (let j = 1; j < 18; j++) {
        const x = l + (j * span) / 18,
          a = j % 3 === 0 ? 0.139 : 0.064;
        p.form(
          [at(x - a, i, 0.037), at(x + a, i, 0.037), at(x + a, i + 1, 0.037), at(x - a, i + 1, 0.037)],
          0,
          0x575a60,
          "plan",
        );
      }
    }
  }
  for (const i of [0, 5]) {
    const sign = i ? -1 : 1,
      d = -sections[i][0];
    const wall = [lower(l, i), lower(r, i), at(r, i), at(l, i)];
    p.form(sign > 0 ? wall : wall.reverse(), 0, enamel, "wall");
    const edge = [at(l, i, -0.37), at(r, i, -0.37), at(r, i, 0.04), at(l, i, 0.04)];
    p.form(
      (sign > 0 ? edge : edge.reverse()).map(([x, y, z]) => [x, y, z + sign * 0.081]),
      0,
      smoke,
      "wall",
    );
    // Banks of high windows and a steel grid are visible from inside.
    // Their repetition and the hidden rear strip are illustrative.
    for (let j = 0; j < 6; j++) {
      const a = l + (j * span) / 6 + 1.64,
        b = l + ((j + 1) * span) / 6 - 1.64;
      const y = h + 0.747,
        k = sections[i][1] - 0.74 - ((a + b) / 2 - 86) * 0.0014;
      const finish = [0x697b80, 0x61757c, 0x65747a][j % 3];
      p.box((a + b) / 2, y, d + sign * 0.067, b - a, k - y, 0.126, finish);
      for (let n = 0; n <= 6; n++)
        p.box(a + ((b - a) * n) / 6, y - 0.072, d + sign * 0.124, 0.147, k - y + 0.14, 0.158, ivory);
      for (const t of [y - 0.12, k]) p.box((a + b) / 2, t, d + sign * 0.122, b - a + 0.31, 0.143, 0.25, ivory);
      if (f.fine) {
        p.box((a + b) / 2, y + (k - y) * 0.48, d + sign * 0.151, b - a, 0.072, 0.106, enamel);
        for (let n = 0; n < 6; n++)
          p.box(a + ((b - a) * (n + 0.5)) / 6, y, d + sign * 0.133, 0.09, k - y, 0.1, enamel);
      }
    }
  }
}
// Two L-shaped metal screens around the four housings. Most high
// returns here are class 5. Both recent aerials show the same sharp
// turns, and the leasing photo shows the face above the entrance.
function screens(f, p) {
  for (const [start, end, d, back, side] of [
    [11.89, 45.15, -3.1, -17.96, -1],
    [125.55, 158.33, -3.42, -17.84, 1],
  ]) {
    const w = end - start,
      x = (end + start) / 2,
      corner = side < 0 ? start : end;
    const r = d - back,
      along = (d + back) / 2;
    if (!coversRoof(f, x + side * 0.5, d, w + 1, 2.04) || !coversRoof(f, corner, along, 2.04, r)) continue;
    const h = f.h - 0.04,
      top = 20.23;
    p.box(x + side * 0.44, h, d, w + 0.88, top - h - 0.13, 1.81, enamel);
    p.box(corner, h, along - 0.45, 1.79, top - h - 0.13, r - 0.9, 0xc4c0b6);
    p.box(x + side * 0.49, top - 0.14, d, w + 0.98, 0.14, 1.96, ivory);
    p.box(corner, top - 0.14, along - 0.49, 1.96, 0.14, r - 0.98, ivory);
    if (!f.fine && f.dist > 177) continue;
    for (let i = 1; i < 12; i++) {
      const u = start + (w * i) / 12;
      p.box(u, h, d + 0.902, 0.047, top - h - 0.117, 0.079, 0xa8a59c);
    }
    for (let i = 1; i < 5; i++)
      p.box(corner + side * 0.89, h, back + (r * i) / 5, 0.075, top - h - 0.13, 0.048, 0xaaa79f);
  }
}

function skylights(f, p) {
  // Six triplets in both flights along the skewed back of the lot.
  const lights = [
    [14.41, 84.32],
    [42.84, 83.76],
    [71.06, 83.03],
    [99.37, 82.31],
    [127.87, 81.56],
    [156.27, 81.02],
  ];
  for (const [i, [x, d]] of lights.entries()) {
    if (!coversRoof(f, x, -d, 12.84, 3.46)) continue;
    const q = pivot(p, x, -d, -0.0276);
    q.box(0, f.h - 0.026, 0, 12.45, 0.54, 2.95, enamel);
    for (const u of [-4, 0, 4]) q.box(u, f.h + 0.47, 0, 3.68, 0.104, 2.25, i === 2 ? 0xd3ccc4 : 0x91a0a7);
  }
}

// The photo shows a translucent lower course, with two small operable
// lights offset from the divisions below. Keep the meeting rails separate.
function studios(f, p, l, r, top, alternate = false) {
  const w = r - l,
    x = (r + l) / 2,
    m = 5.62;
  const sill = 1.03,
    z = 0.266;
  p.box(x, -1.4, 0.119, w + 0.42, 2.47, 0.334, concrete);
  p.box(x, sill, 0.115, w + 0.32, top - sill + 0.12, 0.218, smoke);
  const t = [0, 0.355, 0.5, 0.857, 1];
  const cuts = alternate ? t.map((a) => 1 - a).reverse() : t;
  for (let j = 0; j < 4; j++) {
    const a = l + cuts[j] * w,
      b = l + cuts[j + 1] * w,
      u = (a + b) / 2;
    p.glass(u, m + 0.135, z, b - a - 0.184, top - m - 0.27, 1, 0.46 + 0.057 * j);
    if (b - a < w * 0.21 && f.fine) {
      for (const q of [a + 0.171, b - 0.171]) p.box(q, m + 0.15, 0.313, 0.102, top - m - 0.3, 0.136, enamel);
      p.box(u, m + 0.186, 0.312, b - a - 0.31, 0.134, 0.114, enamel);
      p.box(u, top - 0.28, 0.311, b - a - 0.31, 0.13, 0.114, enamel);
    }
    p.box(a, m, 0.26, 0.177, top - m, 0.279, ivory);
    const center = l + (w * (j + 0.5)) / 4;
    p.box(
      center,
      sill,
      0.224,
      w / 4 - 0.064,
      m - sill,
      0.116,
      [0xb1b5b1, 0xbcbdb7, 0xadb3b2, 0xb6b9b6][(j + Number(alternate)) % 4],
    );
    p.box(center - w / 8, sill, 0.298, 0.145, m - sill, 0.19, ivory);
  }
  for (const side of [l, r]) p.box(side, sill - 0.1, 0.249, 0.243, top - sill + 0.25, 0.316, ivory);
  for (const y of [sill, m, top]) p.box(x, y - 0.098, 0.308, w + 0.381, 0.196, 0.293, ivory);
  p.box(x, sill - 0.211, 0.301, w + 0.55, 0.166, 0.594, concrete);
  p.box(x, top + 0.103, 0.174, w + 0.68, 0.177, 0.41, 0x7b513d);
}

// Depth and stations read against the front column line of the plan.
// The address marker is inside the vestibule, to the right of the leaf.
function vestibule(f, p) {
  const x = 141.875,
    a = 138.78,
    b = 144.97,
    depth = 2.07;
  const end = pivot(p, 0, -depth, 0);
  const groundY = Math.max(ground(f, a, 0), ground(f, b, 0)),
    y = groundY + 0.026;
  for (const [l, r] of [
    [135.72, a],
    [b, 147.97],
  ]) {
    p.box((l + r) / 2, -0.4, 0.13, r - l, 10.86, 0.36, enamel);
    p.box((l + r) / 2, 6.86, 0.24, r - l, 3.594, 0.19, ivory);
    p.box((l + r) / 2, 6.81, 0.31, r - l, 0.071, 0.079, gray);
    p.box((l + r) / 2, 10.51, 0.206, r - l, 0.067, 0.174, smoke);
  }
  for (const u of [a, b]) p.box(u, -0.43, -depth / 2, 0.182, 7.29, depth + 0.41, ivory);
  p.box(x, 6.742, -0.887, b - a + 0.16, 0.219, depth + 0.446, ivory);
  light(f, p, x, 7.13, 5.44, 2.978, { frame: ivory, kind: 1, z: 0.262, seed: 0.56 });
  p.box(x, 6.91, 0.176, b - a, 0.262, 0.26, enamel);
  p.box(x, 10.19, 0.227, b - a, 0.293, 0.25, ivory);
  p.box(x, 10.49, 0.147, b - a, 0.079, 0.31, smoke);
  for (const u of [a + 0.151, b - 0.151]) p.box(u, 7, 0.19, 0.307, 3.46, 0.343, ivory);
  end.box(x, y - 0.099, 0.218, 6.157, 6.67, 0.266, enamel);
  end.glass(140.524, y + 0.41, 0.371, 2.19, 5.693, 3, 0.841);
  end.glass(143.343, y + 0.29, 0.371, 2.421, 6.11, 2, 0.879);
  end.box(141.973, y + 0.033, 0.431, 0.139, 6.47, 0.27, ivory);
  end.box(x, y - 0.094, 0.428, 6.165, 0.21, 0.668, gray);
  end.box(141.661, y + 2.8, 0.511, 0.172, 0.678, 0.267, smoke);
  if (f.fine) {
    end.box(141.578, y + 3.09, 0.708, 0.437, 0.09, 0.262, 0xa38958);
    end.box(144.477, y + 5.28, 0.442, 0.199, 0.28, 0.161, 0x882f2b);
  }
  letters(f, p, 146.25, 4.02, 0.371, 1.454, 0.737, "488", smoke);
  p.box(x, y - 0.4, -depth / 2, b - a, 0.378, depth + 0.115, 0xa16550);
}

function garage(f, p) {
  const a = 95.63,
    b = 112.46,
    x = (a + b) / 2,
    w = b - a;
  const y = ground(f, x, 0.12);
  // The right half of the garage is the aisle, next to the row of
  // numbered parking spaces. The door itself is an illustration.
  const q = pivot(p, 0, -0.881, 0);
  p.box(x, 10.56, 0.189, w + 0.82, 0.297, 0.51, concrete);
  p.box(x, 10.273, -0.348, w + 0.046, 0.32, 1.142, gray);
  for (const side of [a, b]) p.box(side, -0.892, -0.346, 0.174, 11.36, 1.166, gray);
  q.box(x, y - 0.516, 0.157, w - 0.047, 10.86 - y, 0.225, 0xaaa9a1);
  for (let i = 1; i <= 5; i++) q.box(x, y + ((10.4 - y) * i) / 6, 0.268, w - 0.09, 0.077, 0.097, 0x787976);
  for (let i = 0; i < 6; i++) {
    const u = a + (w * (i + 0.5)) / 6;
    q.box(u, 6.763, 0.27, 2.533, 1.239, 0.23, smoke);
    q.glass(u, 6.91, 0.431, 2.281, 0.954, 4, 0.72);
  }
  q.box(x, y + 0.018, 0.362, w, 0.271, 0.329, smoke);
  p.box(x, y - 0.57, -0.363, w - 0.09, 0.566, 1.02, concrete);
  const t = 90.47,
    base = ground(f, t);
  p.box(t, base - 0.18, 0.108, 3.542, 7.47, 0.316, ivory);
  light(f, p, t, base + 0.523, 2.65, 6.04, { kind: 3, frame: enamel, z: 0.337 });
  p.box(t, base - 0.132, 0.343, 3.827, 0.218, 0.767, gray);
  p.box(t - 1.29, base + 2.77, 0.479, 0.083, 1.37, 0.177, smoke);
  light(f, p, 84.25, 2.15, 8.05, 5.47, { cols: 3, frame: enamel, kind: 1 });
  p.box(86.155, 7.665, 0.124, 12.911, 0.248, 0.436, concrete);
}

// Raised granite edging follows the two planters, leaving the full
// brick approach clear. Small climbers sit against the piers. The
// City's sidewalk trees already have their own positions outside.
function planter(f, p, a, b) {
  const w = b - a;
  p.apron(
    [
      [a, 0],
      [b, 0],
      [b, 8.55],
      [a, 8.55],
    ],
    0x65523c,
  );
  for (const u of [a + 0.231, b - 0.231]) {
    const y = ground(f, u, 4.27);
    p.box(u, y - 0.24, 4.22, 0.47, 0.667, 8.47, concrete);
  }
  const n = Math.ceil(w / 6.7);
  for (let j = 0; j < n; j++) {
    const x = a + (w * (j + 0.5)) / n;
    p.box(x, ground(f, x, 8.28) - 0.21, 8.28, w / n - 0.04, 0.681, 0.57, j % 2 ? 0xb5ada1 : 0xbdb4a3);
  }
}
// A vine winds around each pier. Keep the wall growth continuous,
// with tapered sprays reaching sideways over the brick lintel.
function vine(f, p, x, top, seed) {
  const h = ground(f, x, 0.68),
    n = f.fine ? 17 : 7;
  const palette = [0x394f31, 0x516d3c, 0x385139, 0x597240, 0x304731];
  const clusters = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      y = h + (top - h) * t;
    const u = x + 0.26 * Math.sin(t * 6.1 + seed) + 0.185 * Math.cos(t * 13.6);
    const radius =
      (0.21 + 0.51 * Math.min(t * 5, 1) + 0.23 * Math.sin(t * 15 + seed)) * (1 - Math.max(0, t - 0.82) * 4);
    const half = radius * (1 + 0.14 * Math.sin(t * 18.1));
    clusters.push([
      [u - radius, y, 0.524],
      [u - 0.16, y + 0.084, 0.63 + half * 0.55],
      [u + radius, y, 0.46],
    ]);
  }
  const leaf = (a, k, d, dir, r, color) => {
    p.form(
      [
        [a - dir * r, k + 0.05, d],
        [a, k + r * 0.96, d + 0.07],
        [a + dir * r, k, d + 0.1],
        [a + dir * r * 0.38, k - 1.68 * r, d + 0.17],
      ],
      0,
      color,
    );
  };
  for (let i = 0; i < n; i++) {
    const A = clusters[i],
      B = clusters[i + 1];
    for (let j = 0; j < 2; j++) {
      p.form([A[j], A[j + 1], B[j + 1], B[j]], 0, palette[(i + j) % 5]);
    }
    if (!f.fine || !i) continue;
    for (let j = 0; j < 5; j++) {
      const dir = j % 2 === 0 ? 1 : -1,
        t = (j + 0.27) / 5;
      const [u, k, d] = A[j === 4 ? 1 : 1 + dir];
      const r = 0.18 + 0.123 * Math.cos(i * 1.294 + j * 0.86 + seed);
      leaf(u + dir * 0.08, k + (t * (top - h)) / n, d + 0.142, dir, r + 0.078, palette[(j + 3 * i) % 5]);
    }
  }
  if (!f.fine) return;
  for (const [dir, extent, rise] of [
    [-1, seed ? 4.93 : 3.85, 1.42],
    [1, 2.31, 0.97],
  ]) {
    const path = (i) => [
      x + (dir * i * extent) / 10,
      top - 1.05 + rise * (1 - (1 - i / 10) ** 2) + 0.147 * Math.sin(i * 1.06 + seed),
      0.5 + 0.06 * Math.sin(i),
    ];
    for (let i = 0; i < 10; i++) {
      const [a, b, d] = path(i),
        [u, k, t] = path(i + 1);
      const q = 0.124 - i * 0.009;
      p.form(
        [
          [a, b - q, d],
          [u, k - q + 0.009, t],
          [u, k + q - 0.009, t],
          [a, b + q, d],
        ],
        0,
        0x574734,
      );
      if ((i + Math.round(seed)) % 3) leaf(a, b, d + 0.062, dir, 0.31 - 0.017 * i, palette[i % 5]);
    }
  }
}
function court(f, p) {
  const strip = (a, b, tint) =>
    p.apron(
      [
        [a, 0.0],
        [b, 0],
        [b, 8.82],
        [a, 8.81],
      ],
      tint,
    );
  strip(0.13, 76.21, 0x6a614b);
  strip(76.21, 113.74, 0xc0b8a8);
  strip(113.74, 132.52, 0xd6c39f);
  planter(f, p, 132.52, 138.66);
  strip(138.66, 145.42, 0xaf654d);
  planter(f, p, 145.42, 171.75);
  vine(f, p, 134.23, 11.84, 0);
  vine(f, p, 149.92, 13.13, 2.11);
  if (f.fine) {
    // Light diagonal pavers visible to the left of the planting bed.
    for (let j = 0; j < 12; j++) {
      const d = 0.66 + 0.67 * j;
      for (let i = 0; i < 13; i++) {
        const x = 114.51 + 1.37 * i + 0.68 * (j % 2);
        p.apron(
          [
            [x - 0.53, d],
            [x, d - 0.53],
            [x + 0.53, d],
            [x, d + 0.53],
          ],
          (i + 2 * j) % 3 ? 0xe1d5bc : 0xb9ac94,
          true,
        );
      }
    }
    for (let j = 0; j < 12; j++) {
      const d = 0.49 + j * 0.697;
      surface(
        f,
        p,
        [
          [138.81, d],
          [145.35, d],
          [145.35, d + 0.044],
          [138.81, d + 0.044],
        ],
        0x88533f,
        0.391,
      );
    }
    for (const x of [83.22, 95.59, 112.8, 123.7])
      surface(
        f,
        p,
        [
          [x, 0.4],
          [x + 0.068, 0.4],
          [x + 0.068, 8.71],
          [x, 8.71],
        ],
        gray,
        0.386,
      );
  }
}

function green(f, p) {
  f.recess = arcade(f, 10.38, [
    [-Infinity, 95.63, 0],
    [95.63, 112.46, 0.881],
    [112.46, 138.78, 0],
    [138.78, 144.97, 2.07, 6.86],
    [144.97, Infinity, 0],
  ]);
  // A long red band over the openings. The two western bays beyond
  // the edge of the leasing plan are a restrained continuation.
  p.box(f.w / 2, 10.52, 0.108, f.w - 0.02, 3.06, 0.286, 0xad573b);
  p.box(f.w / 2, 13.38, 0.226, f.w + 0.036, 0.457, 0.621, 0x784538);
  p.box(f.w / 2, 13.78, 0.242, f.w + 0.11, 0.35, 0.783, 0x555451);
  p.box(f.w / 2, 14.11, 0.213, f.w + 0.21, 0.19, 0.937, gray);
  if (f.fine) {
    for (let i = 0; i < 10; i++)
      p.box(f.w / 2, 10.64 + 0.267 * i, 0.256, f.w - 0.07, 0.034, 0.064, i % 2 ? 0xa15439 : 0x94533f);
  }
  studios(f, p, 115.81, 132.23, 10.31);
  studios(f, p, 151.54, 168.2, 10.33, true);
  studios(f, p, 4.15, 20.32, 10.32, true);
  studios(f, p, 32.46, 49.33, 10.32);
  studios(f, p, 59.74, 74.83, 10.32, true);
  vestibule(f, p);
  garage(f, p);
  court(f, p);
  workshop(f, p);
  screens(f, p);
  skylights(f, p);
}

function exterior(f, p) {
  if (f.front) green(f, p);
  else {
    p.box(f.w / 2, 13.78, 0.108, f.w, 0.51, 0.412, smoke);
    p.box(f.w / 2, -1.86, 0.028, f.w, 2.91, 0.12, concrete);
    if (facing(f, 217.16, 0.12)) {
      for (const t of [14.1, 42.48, 99.06, 127.18, 155.66])
        light(f, p, t, 6.91, 11.61, 3.77, { kind: 1, cols: 4, frame: enamel });
    }
  }
  return true;
}
