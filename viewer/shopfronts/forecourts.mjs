// The roofs over the pumps have their own features, meshes and picking
// IDs. Keep the measured post centres and soffits separate from the shop.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { band, cream, facing, ink, iron, letters, white } from "./joinery.mjs";
import { coversRoof } from "./flat-roof.mjs";
import { shrub, surface } from "./shed-parts.mjs";

const pond = { type: "OUTBLDG", tone: 0xe1dfdd };
const fascia = {
  floors: 1,
  minW: 1.2,
  minH: 2.6,
  upper: true,
  frontBase: 12,
  groundSection: true,
  seams: true,
  kind: "metal",
  use: "industrial",
  paint: canopy,
};
const blue = 0x285aa0,
  gold = 0xffcf2b,
  navy = 0x1f3f78,
  red = 0xa32b31;
const metal = 0x959994,
  gray = 0xbec3bf,
  chalk = 0xe5e3dd;

export const forecourts = {
  2408: { ...fascia, ...pond, bearing: 321 },
  2411: { ...fascia, ...pond, bearing: 354 },
  7117: {
    ...fascia,
    bearing: 189.88,
    frontBase: 13,
    groundSection: "piers",
    tone: chalk,
    exteriorNote:
      "The canopy is a separate City building. The posts follow its four measured supports. Pump offsets, lamps and the striped panels are illustrations after a July 2017 photograph.",
  },
  11773: { ...fascia, bearing: 129, tone: blue },
};

// Overhead members and cross-straps. The long runs on the two
// Fresh Pond roofs are dark in both the 2021 and 2026 flights.
function ribs(f, p) {
  const { w, h, row } = f;
  if (!f.fine || !f.front) return;
  const y = h + f.base;
  const [length, along, across, colour] =
    row === 2411
      ? [24.1, [6.44, 17.25], [2.49, 9.28, 14.44, 21.13], 0x53403d]
      : row === 2408
        ? [24.06, [5.18, 35.01], [2.22, 9.81, 14.59, 21.8], 0x523c37]
        : [31.6, [10.43, 35.16], [2.37, 11.83, 19.91, 29.12], 0x5f6564];
  if (!coversRoof(f, w / 2, -length / 2, w - 0.72, length - 0.46, y)) return;
  for (let x = 0.73; x < w - 0.36; x += 1.26)
    p.box(x, h + 0.021, -length / 2, 0.042, 0.042, length - 0.56, gray);
  for (const x of along) p.box(x, h + 0.034, -length / 2, 0.57, 0.18, length - 0.37, colour);
  for (const d of across) p.box(w / 2, h + 0.023, -d, w - 0.29, 0.138, 0.46, colour);
}

function yellowEnd(f, p) {
  const { w, h } = f;
  p.form(
    [
      [w * 0.49, h - 0.17],
      [w - 0.02, h - 0.17],
      [w - 0.02, 0.22],
      [w * 0.81, 0.22],
    ],
    0.13,
    gold,
  );
  if (!f.fine) return;
  for (let i = 0; i < 3; i++) {
    const x = w * (0.68 + i * 0.035);
    p.form(
      [
        [x, h - 0.17],
        [x + 0.33, h - 0.17],
        [w, 0.27 + i * 0.48],
        [w, 0.2 + i * 0.48],
      ],
      0.148 + i * 0.006,
      0xe37124,
    );
  }
  // A short run of blue checks beside the angled stripe.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const y = 0.22 + (j * (h - 0.39)) / 3;
      const a = (0.59 + i * 0.033 - j * 0.033) * w;
      const v = (h - 0.39) / 3;
      p.form(
        [
          [a, y],
          [a + 0.033 * w, y],
          [a, y + v],
          [a - 0.033 * w, y + v],
        ],
        0.167,
        (i + j) % 2 ? 0x296bad : navy,
      );
    }
}

function canopy(f, p) {
  const { row, w, h } = f;
  const small = row === 2411,
    cambridge = row === 7117,
    sun = row === 11773;
  if (!f.base) {
    // Each support is surveyed as a single solid up to six feet wide,
    // enclosing the pump. Open just those faces in Illustrated, as on
    // the recessed porches. Draw once per pier, from the street side.
    f.omit = true;
    if (cambridge) {
      if (facing(f, 189.88, 1)) cambridgePier(f, p);
    } else if (facing(f, small ? 354 : sun ? 129 : 321, 1)) support(f, p, small, sun);
    return true;
  }
  // Smooth enamel sheets over the corrugated edge. The underside of
  // the City roof still defines both the clearance and the light plane.
  band(f, p, 0.08, h - 0.2, 0.086, sun ? blue : chalk);
  if (f.front) {
    const span = cambridge ? 50.82 : sun ? 32.12 : 24.06;
    p.box(w / 2, -0.06, -span / 2, w - 0.08, 0.09, span - 0.06, white);
    if (sun) p.box(w / 2 + 0.51, -0.058, -15.92, w + 3.01, 0.08, 28.14, white);
    if (f.fine) for (let j = 2; j < span - 0.32; j += 2) p.box(w / 2, -0.083, -j, w - 0.18, 0.04, 0.034, gray);
  }
  band(f, p, 0.01, 0.19, 0.25, metal);
  band(f, p, h - 0.17, 0.17, 0.22, sun ? navy : gray);
  if (cambridge) {
    cambridgeTrim(f, p);
  } else if (sun && w > 20) {
    yellowEnd(f, p);
    if (w > 40) letters(f, p, w * 0.291, 0.82, 0.174, 18.36, 3.37, "SUNOCO", gold);
  } else if (small && f.front) {
    letters(f, p, w / 2, 1.06, 0.149, 18.58, 2.84, "FRESH POND GAS", red);
  }
  if (!cambridge) ribs(f, p);
  if (f.fine && w > 8) {
    const n = Math.max(2, Math.round(w / 7.8));
    for (let j = 1; j < n; j++) p.box((j * w) / n, 0.21, 0.091, 0.042, h - 0.39, 0.038, sun ? navy : gray);
    for (let j = 0; j < n; j += 2) {
      const x = ((j + 0.5) * w) / n;
      p.box(x, -0.143, -2.13, 1.73, 0.166, 1.32, iron);
      p.box(x, -0.188, -2.13, 1.46, 0.06, 1.09, 0xfff8db);
    }
  }
  return true;
}

// No prices or implied availability. The dark dial faces, hose loops,
// island bases and guards are illustrations of the July 2017 fittings.
function pump(f, p, x, y, sun) {
  const finish = f.row === 7117 ? red : sun ? navy : blue;
  p.box(x, y - 0.29, 0.42, 3.77, 0.42, 1.37, gray);
  p.box(x, y + 0.1, 0.41, 3.28, 5.86, 0.91, chalk);
  p.box(x, y + 0.07, 0.65, 3.46, 1.28, 0.61, finish);
  p.box(x, y + 5.65, 0.55, 3.59, 0.94, 1.18, finish);
  if (f.row === 7117) p.box(x, y + 5.7, 0.55, 3.62, 0.76, 1.22, gold);
  p.box(x, y + 2.78, 0.89, 2.58, 2.16, 0.136, iron);
  if (!f.fine) return;
  p.box(x, y + 3.81, 1, 1.91, 0.73, 0.12, 0xb2c3bd);
  for (let j = 0; j < 3; j++)
    p.box(x + (j - 1) * 0.71, y + 3.01, 1, 0.487, 0.416, 0.161, j === 1 ? gold : metal);
  for (const side of [-1, 1]) {
    const a = x + side * 1.43;
    p.box(a, y + 2.19, 1.013, 0.31, 1.18, 0.22, ink);
    const curve = [
      [a, 5.7],
      [x + side * 1.77, 5.17],
      [x + side * 1.87, 1.65],
      [x + side * 1.7, 1.39],
      [a, 1.62],
      [a, 2.61],
    ];
    for (let i = 1; i < curve.length; i++) {
      const [u, v] = curve[i - 1],
        [r, s] = curve[i];
      rail(p, u, y + v, r, y + s, 1.09, 0.081, 0.091, ink);
    }
  }
}

// The four Cambridge islands run back from the street. The post is
// near one end, while the dispenser sits farther in, below a crossbar.
// The north-south dimensions differ by just over half an inch.
function cambridgePier(f, p) {
  const x = f.w / 2;
  const street = (f.X - 4980.1) * f.v - (f.Y + 1826.77) * f.u > -20;
  const z = street ? -1.38 : -1.407;
  const offset = street ? -6.42 : 6.83;
  const y = ground(f, x, z),
    d = z + offset,
    sill = ground(f, x, d);
  p.box(x, y - 0.38, z, 1.01, f.h - y + 0.42, 1.01, white);
  p.box(x, y - 0.3, z, 1.28, 1.13, 1.27, metal);
  p.box(x, f.h - 0.31, z, 1.45, 0.32, 1.41, chalk);
  const mid = z + offset / 2;
  p.box(x, Math.min(y, sill) - 0.29, mid, 3.48, 0.44 + Math.abs(sill - y), 12.2, gray);
  p.box(x, sill, d, 0.16, 5.92, 3.36, chalk);
  for (const side of [-1, 1]) {
    const pen = pivot(p, x, d, (side * Math.PI) / 2);
    pump(f, pen, 0, sill + 0.17, false);
    const stop = mid + side * 5.48;
    p.column(x, sill + 0.04, stop, 0.34, 2.82, metal);
    p.column(x, sill + 2.48, stop, 0.36, 0.41, gold);
  }
  if (Math.hypot(f.X - 4984.14, f.Y + 1822.71) < 0.04) {
    p.apron(
      [
        [-2.6, 5.08],
        [25.99, 5.1],
        [25.97, -45.31],
        [-2.6, -45.23],
      ],
      0xc8c3bb,
    );
    // A low hedge along part of the service island, short of the
    // surveyed sidewalk. Keep the drive openings at both ends clear.
    if (f.dist > 208) return;
    surface(
      f,
      p,
      [
        [-14.84, 5.16],
        [32.84, 5.16],
        [32.84, 7.79],
        [-14.84, 7.71],
      ],
      0x746b52,
    );
    for (const [start, count] of [
      [-10.72, 4],
      [17.98, 5],
      [29.18, 2],
    ])
      for (let i = 0; i < count; i++) shrub(f, p, start + i * 1.39, 6.44, 2.08 + 0.18 * Math.cos(i + start));
  }
}

// The white central sheet sits below the lip of the roof. In the 2023
// and 2026 aerials the three dark rails cross both pairs of islands.
function cambridgeTrim(f, p) {
  const { w, h } = f;
  p.box(w / 2, 0.84, 0.165, w - 0.37, h - 1.87, 0.263, gold);
  p.box(w / 2, 0.24, 0.22, w - 0.14, 0.67, 0.37, 0xba3029);
  if (facing(f, 279.88)) {
    const x = 43.7;
    p.box(x, 0.21, 0.421, 4.56, h + 0.31, 0.64, chalk);
    const fan = [
      [x - 0.91, 1.26],
      [x + 0.91, 1.26],
    ];
    for (let j = 0; j <= 12; j++) {
      const angle = (Math.PI * j) / 12;
      fan.push([x + 1.61 * Math.cos(angle), 2.4 + 1.63 * Math.sin(angle)]);
    }
    p.form(fan, 0.77, red);
    p.form(
      fan.map(([u, y]) => [x + (u - x) * 0.84, 2.41 + (y - 2.41) * 0.82]),
      0.798,
      gold,
    );
    if (f.fine)
      for (let j = 2; j < 12; j += 2) {
        const [u, y] = fan[j + 2];
        p.form(
          [
            [x + (u - x) * 0.88, y - 0.21],
            [x + (u - x) * 0.17, 1.78],
            [x + (u - x) * 0.88 + 0.09, y - 0.21],
          ],
          0.813,
          red,
        );
      }
  }
  if (!f.front || f.dist > 280 || !coversRoof(f, 14.2, -25.4, 25.63, 47.78, 15.365)) return;
  const low = 15.365 - f.base;
  p.box(14.2, low - 0.02, -25.43, 25.66, 0.096, 47.73, chalk);
  for (const x of [4.69, 12.83, 24.75]) p.box(x, low + 0.042, -25.43, 0.62, 0.66, 47.69, iron);
  for (const d of [-12.49, -37.8]) {
    p.box(14.39, low + 0.084, d, 20.98, 0.83, 0.79, ink);
    for (const x of [6.33, 11.65, 21.12]) {
      p.box(x, low + 0.81, d, 1.29, 1.13, 1.15, iron);
      p.box(x, low + 1.89, d, 1.51, 0.16, 1.39, metal);
    }
  }
  if (f.fine) for (let j = 0; j < 39; j++) p.box(14.2, low + 0.06, -2.02 - j * 1.23, 25.65, 0.065, 0.067, gray);
}

// Stops, bollards and concrete occupy the same frame as the pumps.
// Match one left-hand pier by its actual corner to seat each slab once.
// Follow the gaps in the City drive polygons, offset by an inch for the
// seam. The roof edges themselves can be over a foot out of register.
function support(f, p, small, sun) {
  const x = f.w / 2,
    d = small ? -1.89 : sun ? -2.605 : -2.772,
    y = ground(f, x, d);
  const post = sun ? iron : ink;
  p.box(x, y - 0.37, d, 1.04, f.h - y + 0.43, 1.03, post);
  p.box(x, y - 0.19, d, 1.24, 0.58, 1.24, post);
  p.box(x, f.h - 0.29, d, 1.5, 0.31, 1.49, metal);
  if (small) {
    // The single pump sits between the posts on the smaller island.
    if (Math.hypot(f.X + 7727.09, f.Y - 3090.92) < 0.06) {
      island(f, p, 9.51, d, 19.3, sun);
      p.apron(
        [
          [-3.52, 9.26],
          [21.12, 9.65],
          [21.55, -14.39],
          [-3.09, -14.78],
        ],
        0xc9c4b9,
      );
    }
    return;
  }
  island(f, p, x, d, 6.91, sun);
  if (sun && Math.hypot(f.X + 8084.66, f.Y - 3424.63) < 0.06)
    p.apron(
      [
        [-8.24, 6.27],
        [38.95, 6.63],
        [40.04, 5.5],
        [40.02, -24.52],
        [-7.37, -24.97],
        [-8.27, -24.24],
      ],
      0xc8c6be,
    );
  if (!sun && Math.hypot(f.X + 7769.02, f.Y - 3080.05) < 0.06)
    p.apron(
      [
        [-5.5, 8.74],
        [35.3, 8.86],
        [35.29, -15.13],
        [-5.45, -15.33],
      ],
      0xc9c4b9,
    );
}

function island(f, p, x, d, w, sun) {
  const y = ground(f, x, d);
  p.box(x, y - 0.26, d, w, 0.41, 3.84, gray);
  p.box(x, y, d, 3.36, 5.92, 0.16, chalk);
  for (const side of [-1, 1]) {
    const pen = pivot(p, x, d, side > 0 ? 0 : Math.PI);
    pump(f, pen, 0, y + 0.12, sun);
    const a = x + side * (w > 9 ? 3.54 : 2.93);
    p.column(a, y + 0.03, d, 0.29, 2.99, ink);
    if (!f.fine) continue;
    p.column(a, y + 2.62, d, 0.32, 0.17, sun ? gold : cream);
    if (sun) {
      p.column(a, y + 0.04, d + side * 1.31, 0.22, 2.05, metal);
      p.box(a, y + 1.94, d + side * 0.66, 0.225, 0.22, 1.54, metal);
    }
  }
}
