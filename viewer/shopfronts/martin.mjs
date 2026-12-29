// Cambridge at Norfolk. The shop window turns through the cut at 1144.
// The residential fanlights sit back inside the original brick openings.
import { door, ground } from "../neighborhood-east-joinery.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { arched, archTrim, rail } from "../district-stonework.mjs";
import { wallSections } from "./arcade.mjs";
import { band, facing, letters, light, sidingAbove } from "./joinery.mjs";
import { roofAt, roofLight, surface } from "./shed-parts.mjs";

const cream = 0xf0eadc,
  claret = 0x864840,
  cedar = 0xa45a51,
  brick = 0x935245,
  shadow = 0x532e2c;
const iron = 0x332f2e,
  granite = 0x96877b,
  red = 0x8f3430,
  yellow = 0xe8bb4f;
export const martin = {
  7140: {
    bearing: 10.44,
    frontWidth: 56.39,
    seams: true,
    kind: "brick",
    tone: brick,
    trim: cream,
    roof: 0x9e5e4d,
    floors: 3,
    paint: exterior,
    exteriorNote:
      "The June 2022 photograph shows Martin Bros across the cut corner at Norfolk, three red doors with fanlights and a deep bracketed cornice. Three dark rectangles recur on the front slope in both aerial views. The side openings, sign depth, interior displays and roof glass are estimates.",
  },
};

// The upper projecting sashes cast a narrow shadow across the shingled
// band. On Cambridge the first two lights below are noticeably shorter.
function sash(f, p, x, top, short = false) {
  const y = top ? 26.14 : short ? 16.58 : 15.52,
    w = top ? 2.53 : short ? 2.29 : 2.02,
    h = top ? 5.16 : short ? 3.64 : 4.93;
  const z = top ? 0.96 : 0.218;
  if (top) {
    p.box(x, y - 0.27, 0.402, w + 0.57, h + 0.58, 0.93, cream);
    p.box(x, y + h + 0.25, 0.54, w + 1.07, 0.31, 1.33, cream);
    if (f.fine) p.box(x, y + h + 0.55, 0.52, w + 1.19, 0.098, 1.4, granite);
  }
  light(f, p, x, y, w, h, { frame: cream, kind: 0, rows: top ? 3 : 2, bar: 0.107, z });
  if (!f.fine) return;
  if (!top)
    for (const k of [-1, 1]) p.box(x + k * (w / 2 + 0.17), y - 0.16, 0.169, 0.19, h + 0.35, 0.231, cream);
  p.box(x, y - 0.204, z - 0.041, w + 0.67, 0.14, 0.405, cream);
  p.box(x, y + h + 0.06, z - 0.04, w + 0.64, 0.18, 0.35, cream);
}

function upper(f, p, centers, brackets, edge = 10.17) {
  sidingAbove(f, p, edge, cedar, brick, cream);
  // The shingle skirt starts over the bracket shelf and has a darker cap.
  band(f, p, 24.41, f.h - 24.46, 0.143, claret);
  if (f.fine) {
    for (let j = 0; j < 14; j++) p.box(f.w / 2, 24.73 + 0.625 * j, 0.144, f.w - 0.031, 0.042, 0.04, 0x6f3a34);
  }
  band(f, p, 22.36, 0.26, 0.47, cream);
  band(f, p, 23.98, 0.49, 1.24, shadow);
  band(f, p, 24.34, 0.22, 1.41, claret);
  band(f, p, f.h - 0.19, 0.25, 0.36, shadow);
  for (const x of brackets) {
    p.box(x, 22.54, 0.247, 0.79, 1.62, 0.697, cream);
    p.box(x, 23.67, 0.56, 1.02, 0.344, 1.18, cream);
    if (!f.fine) continue;
    p.box(x, 22.68, 0.619, 0.53, 0.84, 0.081, 0xb4a08a);
    p.box(x, 22.67, 0.682, 0.273, 0.688, 0.09, cream);
    for (const s of [-1, 1]) p.box(x + s * 0.338, 23.27, 0.71, 0.174, 0.45, 0.552, cream);
  }
  for (const [x, u, short] of centers) {
    sash(f, p, x, false, short);
    sash(f, p, u, true);
  }
}

function blade(f, p) {
  const x = 9.16;
  for (const y of [11.07, 18.21]) p.box(x, y, 2.3, 0.138, 0.132, 4.8, iron);
  p.box(x, 10.89, 2.93, 0.658, 7.61, 4.23, red);
  for (const s of [-1, 1]) {
    const q = pivot(p, x, 2.93, (s * Math.PI) / 2);
    q.box(0, 11.09, 0.351, 3.84, 7.196, 0.059, yellow);
    q.box(0, 17.14, 0.391, 3.873, 1.117, 0.056, red);
    letters(f, q, 0, 17.29, 0.441, 3.53, 0.697, "MARTIN BROS", yellow);
    for (const [i, c] of [..."LIQUORS"].entries())
      letters(f, q, 1.117, 16.179 - i * 0.808, 0.474, 1.267, 1.023, c, red);
    if (f.fine)
      for (const [i, t] of ["IMPORTED", "DOMESTIC", "WINES", "BEERS", "&", "LIQUORS"].entries())
        letters(f, q, -0.671, 16.19 - i * 0.847, 0.483, 2.081, 0.652, t, iron);
  }
}

// Two fans at each residential door, one at the tip of the red leaf
// and one above the transom bar. Keep the threshold below the trim.
function fan(p, x, y, z, r) {
  arched(p, x, y, z, r, r, y - 0.048, 0x302e30);
  archTrim(p, x, y, z + 0.021, r, r, 0.117, cream);
  p.box(x, y - 0.075, z + 0.045, 2 * r + 0.11, 0.114, 0.071, cream);
  for (const t of [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4])
    rail(p, x, y, x + r * Math.cos(t), y + r * Math.sin(t), z + 0.059, 0.063, 0.083, cream);
}
function passage(f, p, x, depth) {
  const y = ground(f, x),
    width = 3.5,
    z = 0.15 - depth;
  p.box(x, -0.14, 0.137 - depth / 2, width, 0.743 + y, depth + 0.64, granite);
  p.box(x, y + 0.481, 0.066 - depth / 2, width + 0.111, 0.19, depth + 0.712, 0xb6ada2);
  p.box(x, y + 0.638, z, width - 0.24, 7.37 - y, 0.204, cream);
  p.box(x, y + 0.671, z + 0.139, 2.86, 6.95 - y, 0.161, 0x72272a);
  fan(p, x, 8.41, z + 0.139, 1.486);
  fan(p, x, 6.44, z + 0.241, 1.049);
  for (const k of [-1, 1]) {
    p.box(x + k * (width / 2 - 0.053), -0.138, 0.037 - depth / 2, 0.153, 10.23, depth + 0.132, shadow);
    p.box(x + k * (width / 2 + 0.132), 10.05, 0.109, 0.245, 1.89, 0.32, cream);
    if (f.fine) p.box(x + k * 0.598, y + 1.16, z + 0.241, 0.95, 4.23, 0.052, 0x7f302e);
  }
  p.box(x, 10.047, 0.095 - depth / 2, width, 0.22, depth + 0.414, cream);
  p.box(x, 10.238, 0.093, width, 1.637, 0.168, 0xd7ccb9);
  if (f.fine) p.box(x, 10.539, 0.265, 0.268, 0.36, 0.238, 0xaa704d);
  p.box(x, 11.845, 0.136, width + 0.48, 0.29, 0.461, cream);
  if (f.fine) p.column(x + 0.98, 3.07, z + 0.37, 0.148, 0.54, 0xc59861);
}

// Fill the narrow paved strip between the three walls and both edges
// of the surveyed sidewalk. At Norfolk the strip is nearly three feet
// wide. It turns through the cut instead of slicing through the display.
function pavement(f, p) {
  const ends = [
    [2.15, -32.87, -0.013, -32.87],
    [-4.45, -5.56, -7.52, -5.57],
    [-2.38, -2.98, -6.625, -4.82],
    [0, 0, -7.89, 1.142],
    [6.9, 0, 6.9, 1.222],
    [18.91, 0, 18.91, 1.264],
    [34.61, 0, 34.61, 1.321],
    [43.17, 0, 43.17, 1.355],
    [54.96, 0, 54.96, 1.395],
    [55.18, 0, 55.18, 0.33],
    [f.w, 0, f.w, 0.33],
  ];
  for (let i = 1; i < ends.length; i++) {
    const [x, y, u, v] = ends[i - 1],
      [X, Y, U, V] = ends[i];
    surface(
      f,
      p,
      [
        [x, y],
        [X, Y],
        [U, V],
        [u, v],
      ],
      0xb2a99c,
    );
  }
}

function shop(f, p) {
  pavement(f, p);
  const doorX = 5.38,
    depth = 2.84,
    y = ground(f, doorX);
  // Keep the brick piers between the three separate residential returns.
  const openings = [
    [3.24, 7.52, depth],
    [15.43, 18.93, 1.31],
    [34.64, 38.14, 1.26],
    [39.16, 42.66, 1.28],
  ];
  const zones = [[-Infinity, Infinity, 10.05, Infinity, 0]];
  let left = -Infinity;
  for (const [a, b, d] of openings) {
    zones.push([left, a, -Infinity, 10.05, 0], [a, b, -Infinity, 10.05, d]);
    left = b;
    if (a > 10) passage(f, p, (a + b) / 2, d);
  }
  zones.push([left, Infinity, -Infinity, 10.05, 0]);
  f.recess = wallSections(f, zones);
  const back = pivot(p, 0, -depth, 0);
  for (const a of [3.24, 7.52]) p.box(a, -0.104, 0.046 - depth / 2, 0.167, 10.214, depth + 0.183, iron);
  p.box(doorX, 10.016, 0.063 - depth / 2, 4.45, 0.184, depth + 0.298, cream);
  p.box(doorX, -0.104, 0.031 - depth / 2, 4.27, y + 0.153, depth + 0.45, granite);
  door(f, back, doorX, 3.42, 6.975, iron, 0.228, y, 3);
  p.box(doorX, 7.91, -depth + 0.56, 3.35, 1.636, 0.091, shadow);
  for (const [x, w, cols] of [
    [1.56, 2.86, 1],
    [10.88, 6.21, 2],
    [26.56, 13.24, 3],
  ]) {
    light(f, p, x, 4.81, w, 4.92, { frame: cream, z: 0.221, cols, kind: 6, seed: 0.893, bar: 0.138 });
    p.box(x, 4.52, 0.143, w + 0.36, 0.274, 0.473, granite);
  }
  // A lit strip sits inside the first display, away from the sill.
  if (f.fine) {
    p.box(1.64, 6.81, 0.277, 2.15, 1.286, 0.093, 0x223038);
    letters(f, p, 1.64, 7.045, 0.351, 1.923, 0.759, "OPEN", 0xe0f6d2);
    letters(f, back, 5.38, 8.419, 0.69, 2.93, 0.676, "MARTIN BROS", cream);
  }
  blade(f, p);
  const at = roofAt(f);
  for (const x of [16.57, 34.21, 40.4]) roofLight(f, p, at, x, 12.04, 2.06, 3.67, 0x49555b);
}

function exterior(f, p) {
  if (f.base) return true;
  if (f.front) {
    upper(
      f,
      p,
      [
        [4.56, 4.58, true],
        [14.04, 14.14, true],
        [22.61, 22.78],
        [28.96, 28.98],
        [35, 35.12],
        [41.41, 41.41],
        [47.53, 47.68],
        [53.45, 53.66],
      ],
      [0.76, 8.89, 18.47, 25.56, 31.19, 37.14, 43.31, 49.01, 55.28],
    );
    shop(f, p);
  } else if (facing(f, 62) && f.h > 32) {
    upper(f, p, [[3.08, 3.06, true]], [0.49, 6.55]);
    light(f, p, 5.103, 4.81, 3.71, 4.92, { frame: cream, kind: 6, z: 0.219, seed: 0.893 });
    p.box(5.14, 4.52, 0.142, 3.96, 0.274, 0.471, granite);
    p.box(f.w / 2, 12.08, 0.702, f.w + 0.34, 0.61, 1.577, cream);
  } else if (facing(f, 114) && f.h > 32) {
    upper(
      f,
      p,
      [
        [6.61, 6.53],
        [12.58, 12.44],
        [17.06, 17.19],
        [21.49, 21.67],
        [25.17, 25.31],
      ],
      [0.83, 4.64, 9.48, 14.94, 19.24, 23.74, 27.36],
      5.27,
    );
    band(f, p, -0.1, 5.35, 0.182, granite);
    // Norfolk has a downspout over the boards, clear of the five sashes.
    if (f.fine) p.column(f.w - 4.83, 0.08, 0.242, 0.228, 23.94, shadow);
    p.box(f.w - 0.627, 12.08, 0.342, 1.7, 0.61, 0.706, cream);
  } else if (facing(f, 114) && f.h > 22) {
    for (const x of [4.66, 11.06, 17.14]) sash(f, p, x, false, true);
    band(f, p, f.h - 0.43, 0.427, 0.42, cream);
  }
  return true;
}
