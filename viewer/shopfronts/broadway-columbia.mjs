// Broadway and Columbia. The City solid rounds the corner in six
// short facets, including a 1.11 ft return into the long Broadway wall.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { arcade } from "./arcade.mjs";
import { band, letters, light, sidingAbove } from "./joinery.mjs";
import { roofAt, roofLight, surface } from "./shed-parts.mjs";
import { coversRoof } from "./flat-roof.mjs";

export const broadwayColumbia = {
  17038: {
    bearing: 26.99,
    frontWidth: 71.59,
    minW: 1.07,
    minH: 5,
    groundSection: true,
    seams: true,
    kind: "wood",
    tone: 0xd5d1bd,
    floors: 4,
    paint: exterior,
    exteriorNote:
      "The July 2022 view shows three stacks around the curve, two projecting bays, the Lucky Corner door and an arched hood at 278. The green awning follows the 2021 laser returns. The side entrance follows the City address point for 183 Columbia. Five pale roof frames appear in both aerial views. The openings behind trees and along Columbia, the second bay top and the shop recesses are approximate.",
  },
};

const trim = 0xf0eee4,
  gray = 0xa39d90,
  wood = 0xd4cdb9,
  red = 0x894334,
  frame = 0x302d28;
const canvas = 0x144f48,
  seam = 0x143f3b,
  navy = 0x202f2f,
  pavement = 0xb5aea1;
const bearing = [113.58, 127.57, 103.44, 73.87, 61.09, 29.82, 1.43, 26.99];
const heights = [15.37, 26.09, 37.24];

// Miter each sheet at the actual change in direction, including both
// reverse turns. Otherwise the ends overlap at 183 and part at 272.
function joint(f, i) {
  const tan = (a, b) => Math.tan(((a - b) * Math.PI) / 360);
  const left = i ? tan(bearing[i - 1], bearing[i]) : 0;
  const right = i < 7 ? tan(bearing[i], bearing[i + 1]) : 0;
  return (d, b) => (b ? f.w + right * d : -left * d);
}

function awning(f, p, i) {
  const end = joint(f, i),
    left = i === 0 ? 2.55 : 0,
    right = i === 7 ? f.w - 1.43 : f.w;
  // The Broadway pavement rises about eight inches toward 280.
  const point = (a, y, z) => [
    a + (a === left ? end(z, 0) : end(z, 1) - f.w),
    y + (i === 7 ? (0.65 * a) / f.w : 0),
    z,
  ];
  const section = [
    [11.17, 0.021],
    [9.48, 2.93],
    [8.38, 2.93],
  ];
  const at = (x, k) => point(x, ...section[k]);
  for (let j = 1; j < 3; j++)
    p.form(
      [at(left, j - 1), at(right, j - 1), at(right, j), at(left, j)],
      0,
      j === 1 ? canvas : seam,
      j === 1 ? "plan" : "wall",
    );
  const [a, h, d] = at(left, 2),
    [b, k] = at(right, 2);
  rail(p, a, h, b, k, d, 0.062, 0.085, navy);
  if (i === 0 || i === 7) {
    const x = i ? right : left;
    p.form([at(x, 0), at(x, 1), at(x, 2), point(x, 8.38, 0.021)], 0, canvas, "side");
  }
  if (i === 3 || i === 4)
    letters(f, p, (a + b) / 2, h + 0.065, d + 0.039, b - a - 0.19, 0.987, i === 3 ? "LUCKY" : "CORNER", trim);
}

function cornice(f, p, i) {
  const edge = joint(f, i);
  const path = [
    [46.01, 0],
    [46.15, 1.17],
    [47.21, 1.19],
    [47.28, 0.92],
    [48.19, 1.01],
    [48.45, 1.11],
    [48.46, -0.06],
  ];
  const corner = (n, side) => {
    const [y, d] = path[n];
    return [edge(d, side), y, d];
  };
  for (let j = 1; j < path.length; j++)
    p.form(
      [corner(j - 1, 0), corner(j - 1, 1), corner(j, 1), corner(j, 0)],
      0,
      j <= 2 ? trim : j === 6 ? gray : 0x63493d,
      j === 6 ? "plan" : "wall",
    );
  if (i === 0 || i === 7)
    p.form(
      path.map((_, j) => corner(j, i === 7)),
      0,
      gray,
      "side",
    );
}

function sash(f, p, x, y, w, h = 6.03, z = 0.237) {
  light(f, p, x, y, w, h, { z, kind: 0, rows: 2, frame: trim, split: 0.463, bar: 0.092 });
  p.box(x, y - 0.18, z + 0.025, w + 0.368, 0.188, 0.372, trim);
  if (!f.fine) return;
  p.box(x, y + h + 0.076, z + 0.012, w + 0.407, 0.12, 0.237, trim);
  for (const side of [-1, 1])
    p.box(x + side * (w / 2 + 0.129), y - 0.08, z + 0.043, 0.146, h + 0.16, 0.128, trim);
}

// The paired cheeks tilt outward from the siding. Each pane, sill
// and return uses that cheek's own tangent, including its reflection.
function projectingBay(f, p, x, rise, gable) {
  const half = 5.52,
    flat = 1.99,
    eave = 46.32;
  const cheek = Math.hypot(half - flat, rise);
  const angle = Math.atan2(rise, half - flat);
  const path = [
    [x - half, 0.03],
    [x - flat, rise],
    [x + flat, rise],
    [x + half, 0.03],
  ];
  for (const y of [12.18, eave])
    p.form(
      path.map(([a, z]) => [a, y, z]),
      0,
      gray,
      "plan",
    );
  for (const [start, w, turn, z] of [
    [x - half, cheek, -angle, 0],
    [x - flat, 2 * flat, 0, rise],
    [x + flat, cheek, angle, rise],
  ]) {
    const plane = pivot(p, start, z, turn);
    plane.box(w / 2, 12.18, -0.081, w + 0.025, eave - 12.18, 0.196, wood);
    plane.box(w / 2, 12.09, 0.013, w + 0.057, 0.193, 0.259, trim);
    for (const y of heights) sash({ ...f, w }, plane, w / 2, y, turn ? 2.37 : 2.76, 6.07, 0.169);
    if (f.fine)
      for (let y = 12.51; y < eave; y += 0.46) plane.box(w / 2, y, 0.025, w - 0.01, 0.028, 0.029, 0xbcb5a4);
  }
  if (!gable) return;
  const top = 51.11;
  p.form(
    [
      [x - half, eave],
      [x, top],
      [x + half, eave],
    ],
    rise,
    wood,
  );
  for (const s of [-1, 1]) {
    const a = x + s * half;
    p.form(
      [
        [a, eave, 0],
        [a, eave, rise],
        [x, top, rise],
        [x, top, -0.47],
      ],
      0,
      gray,
      "plan",
    );
    p.form(
      [
        [a, eave, rise],
        [a, eave, 0],
        [x + s * flat, eave, rise],
      ],
      0,
      wood,
      "plan",
    );
    rail(p, a, eave, x, top, rise + 0.06, 0.163, 0.232, trim);
  }
  if (f.fine)
    for (let y = eave + 0.21; y < top - 0.15; y += 0.448)
      p.box(x, y, rise + 0.012, (2 * half * (top - y)) / (top - eave), 0.05, 0.046, 0xb8b09b);
}

function cove(f, p, x) {
  const n = 18,
    y = 8.85,
    r = 3.98;
  const points = [];
  for (let i = 0; i <= n; i++) {
    const a = (i * Math.PI) / n;
    points.push([x - r * Math.cos(a), y + 3.18 * Math.sin(a)]);
  }
  const tip = 4.26;
  p.form(points, tip, navy);
  for (let i = 0; i < n; i++)
    p.form(
      [
        [...points[i], 0.12],
        [...points[i + 1], 0.12],
        [...points[i + 1], tip],
        [...points[i], tip],
      ],
      0,
      canvas,
      "plan",
    );
  letters(f, p, x, y + 0.388, tip + 0.055, 2.11, 1.176, "278", trim);
}
// Each entrance is set back from a separate opening under the green
// canopy. The west doorway is partly hidden by a tree in the July view.
function entrances(f, p, intervals) {
  const runs = [];
  let prior = -Infinity;
  const top = 8.74;
  for (const [a, b, d] of intervals) {
    runs.push([prior, a, 0], [a, b, d]);
    prior = b;
    const x = (a + b) / 2,
      y = ground(f, x);
    const inner = pivot(p, 0, -d, 0);
    p.box(x, -0.18, 0.1 - d / 2, b - a, y + 0.206, d + 0.36, pavement);
    p.box(x, top, 0.072 - d / 2, b - a, 0.149, d + 0.211, frame);
    for (const q of [a, b]) p.box(q, -0.13, 0.051 - d / 2, 0.131, top + 0.18, d + 0.139, frame);
    door(f, inner, x, Math.min(b - a - 0.28, 3.57), 6.96, frame, 0.191, y);
    const lintel = y + 7.31;
    if (top - lintel > 0.7)
      light(f, inner, x, lintel, b - a - 0.31, top - lintel - 0.05, { frame, z: 0.292, kind: 4 });
  }
  runs.push([prior, Infinity, 0]);
  f.recess = arcade(f, top, runs);
}

function counter(f, p, a, b, y, cols, kind, seed) {
  const w = b - a;
  light(f, p, (a + b) / 2, y, w, 5.21, { frame, kind, cols, seed, bar: 0.157, z: 0.221 });
  p.box((a + b) / 2, y - 0.166, 0.176, w + 0.272, 0.164, 0.419, frame);
}

function lucky(f, p) {
  counter(f, p, 0.63, 9.76, 3.13, 3, 2, 0.17);
  if (f.fine) {
    for (const [x, word] of [
      [2.18, "ATM"],
      [5.14, "FROZEN FOOD"],
    ]) {
      p.box(x, 3.27, 0.292, 2.827, 0.79, 0.076, canvas);
      letters(f, p, x, 3.32, 0.354, 2.59, 0.594, word, trim);
    }
    p.box(2.18, 6.24, 0.29, 2.31, 1.15, 0.085, navy);
    letters(f, p, 2.18, 6.44, 0.36, 1.89, 0.73, "ATM", 0x6cff9d);
    p.box(5.31, 4.16, 0.333, 1.54, 1.27, 0.12, trim);
    letters(f, p, 5.31, 4.394, 0.416, 1.29, 0.673, "ATM", 0xa33731);
  }
}

function broadway(f, p) {
  sidingAbove(f, p, 11.13, wood, red, trim);
  entrances(f, p, [
    [18, 22.28, 1.48],
    [37.13, 41.08, 1.35],
    [52.27, 55.99, 1.59],
    [57.21, 60.81, 1.03],
  ]);
  lucky(f, p);
  for (const [a, b, y, cols, seed] of [
    [11.36, 17.26, 3.27, 1, 0.83],
    [23.61, 29.68, 3.35, 1, 0.91],
    [31.59, 36.32, 3.48, 1, 0.143],
    [41.89, 46.17, 3.53, 1, 0.149],
    [47.47, 50.83, 3.61, 1, 0.93],
    [61.49, 68.18, 3.74, 2, 0.841],
  ])
    counter(f, p, a, b, y, cols, 2, seed);
  if (f.fine) {
    letters(f, p, 33.9, 6.72, 0.342, 3.54, 0.681, "TAILORING", 0xe2ddff, navy);
    letters(f, p, 33.9, 4.21, 0.33, 3.52, 0.641, "WASH & FOLD", trim);
  }
  // Partial trade lettering from 2022. The barber shop was posted for lease.
  letters(f, p, 21.1, 8.69, 2.989, 9.23, 0.892, "HAIR DESIGN", trim);
  letters(f, p, 38.63, 8.85, 2.989, 7.61, 0.872, "CLEANERS", trim);
  cove(f, p, 52.47);
  for (const y of heights)
    for (const [a, b] of [
      [9.09, 12.21],
      [35.73, 39.07],
      [62.89, 66.34],
    ]) {
      sash(f, p, a, y, 2.04);
      sash(f, p, b, y, 2.07);
    }
  projectingBay(f, p, 23.59, 1.38, true);
  projectingBay(f, p, 50.48, 1.34, false);
  cornerWalk(f, p);
  roof(f, p);
}

// The surveyed sidewalk has a square cutout below the curved entrance.
// Fit the apron between the six actual wall ends and both sidewalk edges.
// Separate strips follow grade and avoid coplanar fans under the corner.
function cornerWalk(f, p) {
  const boundary = [
    [-9.86, -9.94, -12.44, -10.11],
    [-10.32, -7.48, -12.18, -7.44],
    [-9.58, -4.41, -11.99, -4.31],
    [-6.89, -1.53, -11.42, 2.36],
    [-4.15, 0.325, -4.14, 2.52],
    [-1, 0.48, -1, 2.56],
    [0, 0, 0, 2.57],
    [9.18, 0, 9.18, 2.6],
  ];
  for (let i = 1; i < boundary.length; i++) {
    const [x, y, u, v] = boundary[i - 1],
      [X, Y, U, V] = boundary[i];
    surface(
      f,
      p,
      [
        [x, y],
        [X, Y],
        [U, V],
        [u, v],
      ],
      pavement,
    );
  }
  surface(
    f,
    p,
    [
      [9.18, 0],
      [70.88, 0],
      [70.88, 0.79],
      [9.18, 0.52],
    ],
    pavement,
  );
}

function columbia(f, p) {
  sidingAbove(f, p, 11.13, wood, red, trim);
  entrances(f, p, [[8.08, 12.23, 1.11]]);
  letters(f, p, 10.15, 8.531, 2.988, 1.63, 0.81, "183", trim);
  for (const [a, b, n] of [
    [3.1, 7.42, 1],
    [12.91, 19.42, 2],
    [20.14, 26.31, 2],
    [27.32, 36.91, 3],
  ])
    counter(f, p, a, b, 3.04, n, 2, a > 26 ? 0.17 : 0.887);
  for (const y of heights) for (const x of [4, 7.41, 15.3, 18.6, 26.74, 30.31, 34.81]) sash(f, p, x, y, 2.32);
  surface(
    f,
    p,
    [
      [2.51, -0.113],
      [f.w, -0.11],
      [f.w, 2.58],
      [2.51, 3.64],
    ],
    pavement,
  );
}

// Each of the three window stacks belongs to a different wall.
// Keep the two other bends blank beside the vertical boards.
function bend(f, p, i) {
  f.kind = "brick";
  f.tone = red;
  const x = f.w / 2;
  band(f, p, 11.03, 35.07, 0.179, wood);
  if (f.fine) {
    const n = Math.ceil(f.w / 0.39);
    for (let j = 0; j < n; j++) p.box(((j + 0.5) * f.w) / n, 11.37, 0.173, 0.028, 34.74, 0.05, 0xb4ab97);
  }
  for (const y of [15.09, 25.84, 36.97]) band(f, p, y, 0.191, 0.355, trim);
  if (i >= 3 && i <= 5)
    for (const y of heights) sash(f, p, x + (i === 3 ? -0.46 : i === 4 ? -0.37 : 0.18), y, 2.1, 6.23, 0.291);
  if (i === 4) {
    door(f, p, x, 2.967, 7.38, frame, 0.167, ground(f, x));
    p.box(x, 3.33, 0.373, 2.92, 0.141, 0.14, trim);
    letters(f, p, x, 5.62, 0.373, 1.62, 0.763, "OPEN", trim, navy);
    p.box(x, 32.94, 0.209, 2.26, 1.42, 0.169, trim);
    // The utility pole obscures a digit on the small raised tablet.
    p.box(x, 33.063, 0.297, 2.03, 1.18, 0.052, 0xcac4b7);
  } else if (i !== 6) counter(f, p, 0.29, f.w - 0.29, 3.02, 1, 2, 0.17);
}

function roof(f, p) {
  // Five pale curbs in the 2023 and 2026 flights. The rearmost one
  // sits over the stair head, eight feet above the rest of the roof.
  const at = roofAt(f);
  for (const [x, d, w, l, h] of [
    [-2.39, 10.92, 4.28, 3.34, f.h],
    [-3.55, 25.71, 4.12, 3.19, f.h],
    [27.34, 25.76, 4.02, 3.18, f.h],
    [35.33, 25.18, 4.13, 3.08, f.h],
    [24.71, 42.71, 4.2, 4.11, f.h + 8],
  ]) {
    if (coversRoof(f, x, -d, w, l, h)) roofLight(f, p, at, x, d, w, l, 0x959e9e);
  }
}

function exterior(f, p) {
  if (f.base || f.h > 53) return true;
  const i = bearing.findIndex((a) => Math.abs(a - f.bearing) < 0.035);
  if (i < 0) {
    // The west brick block reaches this return. The rear fenestration
    // beyond the stair tower remains illustrative.
    if (Math.abs(f.bearing - 209) < 1) {
      const n = Math.floor(f.w / 7.62);
      for (let j = 0; j < n; j++) for (const y of heights) sash(f, p, ((j + 0.5) * f.w) / n, y, 2.54);
    }
    return true;
  }
  if (i === 7) broadway(f, p);
  else if (!i) columbia(f, p);
  else bend(f, p, i);
  awning(f, p, i);
  cornice(f, p, i);
  return true;
}
