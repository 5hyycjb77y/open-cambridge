// 13-B Lancaster is the carriage house at the back of the property.
// The two parcel photographs show the larger street house, 137-26.
import { signature } from "./homes/roof-levels.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { site, ground } from "./neighborhood-east-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const sage = 0xb1bea1, pine = 0x526658, slate = 0x515251, ivory = 0xe7e1cc;
const mahogany = 0x823d2f, walnut = 0x522921, red = 0x974836, iron = 0x343733;
const brick = 0xa26048, zinc = 0x939998, stone = 0xb7ab95;
const half = 11.2, end = 12.2, halfRoof = 13, endRoof = 13.68, cap = 2.63;
export const lancaster = {
  2369: site("137-17", "13-B Lancaster Street", "wood", sage, 2, 181.296, "residential", {
    sourceParcels: "[[9915,100]]",
    sourceDate: "2010-04-14",
    sourcePeak: 34.678,
    sourceHeight: 34.7,
    ring: "[[[-22753,29032,-22756,28879,-22819,28880,-22999,28884,-23011,28885,-23005,29159,-22750,29153,-22752,29059]]]",
    frontWidth: 2 * half,
    requiresTerrain: true, groundSection: "piers", displayShape: loft, roof: slate,
    address: "13-B Lancaster Street",
    courtView: [-2300.19, 2881.27, -2287.52, 2891.88],
    courtHeight: 11.9,
    exteriorSource: {
      label: "Cambridge Historical Commission · 1988 carriage house restoration",
      url: "https://cdash.cambridgema.gov/s/cdash/item/186191",
    },
    exteriorNote:
      "The Historical Commission identifies this 1886 carriage house as a dwelling and describes the glazed mahogany loft door. The 2021 survey locates the cupola and two roof slopes. City views guide the courtyard doors and five roof lights. Aerials show a chimney where the survey classified the highest points as vegetation. The woodwork, colors and paving are estimates. Hidden entrances and unit counts are unassigned.",
  }),
};

// In the 2021 survey x runs north along the ridge, y west across it.
// Survey zero sits 0.332 ft above the building's base on Walk terrain.
const seat = 0.332;
const height = (x, y) => 27.395 + seat + 0.008 * x - (y < 0 ? -1.005 : 1.017) * y;
const soffit = (x, y) => height(x, y) - 0.424;
const hip = (x, y) => 33.39 + seat - 0.914 * Math.max(Math.abs(x), Math.abs(y));
const stackTop = 25.36 + seat;

function loft(shape, { base }) {
  if (base !== 40.005767822265625 || signature(shape) !== 2224238371) return shape;
  const angle = 88.70374368 * Math.PI / 180;
  const x = -2288.074265, y = 2901.896416;
  const axis = { vertices: [x, y, base, x + Math.cos(angle), y + Math.sin(angle), base] };
  const patches = [];
  function strip(a, b, l, r, top = height, bottom = 0) {
    patches.push([[[a, l], [b, l], [b, r], [a, r]], top, bottom]);
  }
  // The shadow under the eaves stops at the clapboard. Do not extend
  // the downstairs walls to the 26 ft roof outline.
  for (const [a, b] of [[-endRoof, -end], [end, endRoof]]) {
    strip(a, b, -halfRoof, 0, height, soffit);
    strip(a, b, 0, halfRoof, height, soffit);
  }
  strip(-end, end, -halfRoof, -half, height, soffit);
  strip(-end, end, half, halfRoof, height, soffit);
  strip(-end, end, -half, -cap);
  for (const [a, b] of [[-end, -cap], [cap, end]]) {
    strip(a, b, -cap, 0);
    strip(a, b, 0, cap);
  }
  const rim = [[-cap, -cap], [cap, -cap], [cap, cap], [-cap, cap]];
  for (let k = 0; k < 4; k++) patches.push([[rim[k], rim[(k + 1) % 4], [0, 0]], hip]);
  strip(-end, end, cap, 9.08);
  strip(-end, -3.1, 9.08, half);
  strip(-3.1, -1.15, 9.08, 10.94, () => stackTop);
  strip(-3.1, -1.15, 10.94, half);
  strip(-1.15, end, 9.08, half);
  const { vertices, index } = courtShell(axis, base, 0, 1, patches);
  return { ...shape, vertices, index };
}

// The Commission letter singles out the square stops around each light.
// Keep them in front of the glass, clear of the red field below it.
function glazing(f, p, x, sill, w, h, cols, rows) {
  p.box(x, sill - 0.09, 0.196, w + 0.18, h + 0.18, 0.069, walnut);
  p.glass(x, sill, 0.239, w, h, 0);
  const bar = f.fine ? 0.102 : 0.124;
  for (let i = 0; i <= cols; i++)
    p.box(x + w * (i / cols - 0.5), sill - bar / 2, 0.266, bar, h + bar, 0.093, mahogany);
  for (let i = 0; i <= rows; i++)
    p.box(x, sill + i * h / rows - bar / 2, 0.273, w, bar, 0.094, mahogany);
}

function lowerPanel(f, p, x, y, w, h) {
  p.box(x, y, 0.172, w, h, 0.046, walnut);
  if (!f.fine) return;
  p.box(x, y + 0.067, 0.193, w - 0.134, h - 0.134, 0.068, red);
  p.box(x, y + 0.138, 0.239, w - 0.27, h - 0.276, 0.057, mahogany);
}

function doors(f, p) {
  const mid = f.w / 2;
  for (const side of [-1, 1]) {
    const x = mid + side * 4.73;
    const foot = ground(f, x - 4.1, 0.93) + 0.134;
    p.box(x, foot - 0.69, 0.441, 8.44, 0.69, 1.156, stone);
    p.box(x, foot, 0.062, 8.23, 8.756 - foot, 0.139, walnut);
    for (const s of [-1, 1]) {
      const a = x + s * 1.919;
      p.box(a, foot + 0.078, 0.128, 3.796, 8.452 - foot, 0.088, mahogany);
      glazing(f, p, a, 4.556, 2.885, 3.363, 3, 2);
      for (const k of [-1, 1]) lowerPanel(f, p, a + k * 0.789, foot + 0.56, 1.395, 3.564 - foot);
      p.box(x + s * 4.03, foot - 0.039, 0.168, 0.364, 8.873 - foot, 0.276, red);
      if (!f.fine) continue;
      for (const h of [foot + 0.429, 4.27, 8.123]) {
        p.box(x + s * 3.39, h, 0.218, 0.962, 0.076, 0.073, iron);
        p.box(x + s * 3.85, h - 0.073, 0.278, 0.12, 0.222, 0.111, iron);
      }
      p.box(x + s * 0.223, 3.523, 0.241, 0.096, 0.454, 0.205, iron);
    }
  }
  p.box(mid, 0.055, 0.092, 1.188, 8.547, 0.257, mahogany);
  p.box(mid, 8.491, 0.202, 18.147, 0.414, 0.343, red);
  p.box(mid, 8.902, 0.236, 18.34, 0.081, 0.493, pine);
  p.box(mid, 8.998, 0.289, 0.53, 0.388, 0.531, iron);
  p.box(mid, 9.045, 0.426, 0.393, 0.206, 0.285, ivory);
}

function loftDoor(f, p) {
  const x = f.w / 2;
  p.box(x, 11.056, 0.037, 4.748, 6.943, 0.124, pine);
  p.box(x, 11.304, 0.121, 3.95, 6.437, 0.104, mahogany);
  p.box(x, 11.056, 0.201, 4.77, 0.226, 0.607, ivory);
  for (const s of [-1, 1]) {
    lowerPanel(f, p, x + s * 0.856, 11.624, 1.52, 2.351);
    p.box(x + s * 2.121, 11.205, 0.103, 0.234, 6.667, 0.353, sage);
  }
  glazing(f, p, x, 14.336, 3.356, 3.2, 3, 2);
  p.box(x, 17.728, 0.152, 4.734, 0.267, 0.411, pine);
  // The small pale arm and its cast shadow are visible above the door.
  p.box(x, 18.811, 1.284, 0.363, 0.404, 2.607, ivory);
  p.box(x, 18.68, 2.478, 0.146, 0.667, 0.151, iron);
  p.box(x, 18.43, 2.479, 0.292, 0.329, 0.283, iron);
}

function roofLight(p, x, y, w, depth) {
  function layer(a, b, lift, color) {
    const corner = (s, t) => [half - t, height(s, t) + lift, -end - s];
    p.form([
      corner(x - a, y - b), corner(x + a, y - b),
      corner(x + a, y + b), corner(x - a, y + b),
    ], 0, color, "plan");
  }
  layer(w / 2 + 0.19, depth / 2 + 0.145, 0.092, zinc);
  layer(w / 2 + 0.116, depth / 2 + 0.09, 0.169, iron);
  layer(w / 2, depth / 2, 0.22, 0x607887);
}

// The 2021 points resolve the hip separately from the small square
// shaft. The cap boards, louvers and brick courses are estimates.
function ridge(f, p) {
  for (const s of [-1, 1]) {
    roofLight(p, 6.08 + s * 1.166, 8.646, 1.984, 2.889);
    roofLight(p, -6.408 + s * 1.158, -5.35, 1.972, 2.804);
  }
  roofLight(p, 3.236, -9.446, 1.856, 2.471);
  const rim = hip(cap, 0);
  p.box(half, rim - 0.259, -end, 2 * cap + 0.43, 0.287, 2 * cap + 0.43, pine);
  p.box(half, rim - 0.037, -end, 2 * cap + 0.498, 0.136, 2 * cap + 0.498, zinc);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) p.box(half + s * (cap - 0.117), 24.987, -end + t * (cap - 0.117),
      0.394, rim - 25.209, 0.394, sage);
    p.box(half, 27.955, -end + s * (cap + 0.037), 3.186, 2.378, 0.093, pine);
    p.box(half + s * (cap + 0.037), 27.955, -end, 0.093, 2.378, 3.186, pine);
    if (f.fine) for (let i = 0; i < 10; i++) {
      const y = 28.031 + i * 0.232;
      p.box(half, y, -end + s * (cap + 0.071), 3.095, 0.135, 0.144, sage);
      p.box(half + s * (cap + 0.071), y, -end, 0.144, 0.135, 3.095, sage);
    }
  }
  const x = half - 10.01, z = 2.125 - end;
  p.box(x, 16.35, z, 1.932, stackTop - 16.35, 2.017, brick);
  p.box(x, stackTop - 0.536, z, 2.134, 0.412, 2.233, brick);
  p.box(x, stackTop - 0.138, z, 2.218, 0.169, 2.32, stone);
  p.box(x, stackTop + 0.027, z, 1.232, 0.052, 1.331, iron);
  if (f.fine) for (let i = 0; i < 23; i++)
    p.box(x, stackTop - 0.244 - i * 0.336, z, 1.95, 0.027, 2.037, 0xbf9177);
}

function trim(f, p) {
  p.box(f.w / 2, -0.6, 0.034, f.w, 1.381, 0.1, stone);
  if (f.w > 23) {
    const west = f.bearing > 180;
    const a = west ? endRoof : -endRoof, y = west ? halfRoof : -halfRoof;
    const edge = halfRoof - half;
    rail(p, end - endRoof, height(a, y) - 0.23, end + endRoof, height(-a, y) - 0.23, edge, 0.51, 0.237, pine);
    rail(p, end - endRoof, height(a, y) - 0.03, end + endRoof, height(-a, y) - 0.03, edge, 0.155, 0.295, zinc);
    return;
  }
  const d = endRoof - end, x = f.front ? -endRoof : endRoof;
  for (const s of [-1, 1]) {
    const tail = half + s * halfRoof;
    const h = height(x, s * (f.front ? -halfRoof : halfRoof));
    p.box(half + s * (half - 0.148), -0.035, 0.071, 0.299, 16.16, 0.21, pine);
    rail(p, tail, h - 0.21, half, height(x, 0) - 0.21, d, 0.527, 0.273, pine);
    rail(p, tail, h + 0.033, half, height(x, 0) + 0.033, d, 0.128, 0.343, zinc);
  }
}

export function drawLancaster(f, p) {
  trim(f, p);
  if (f.front) {
    doors(f, p);
    loftDoor(f, p);
    ridge(f, p);
    // Taper from both sets of doors to the end of drive 4969, short
    // of the street house deck. Keep the other side of the court open.
    p.gravel?.([
      [-3.4, 5.3, 32.37], [-2.9, 1.1, 32.39], [-1, 0.95, 32.465], [0, 0, 32.505],
      [5.87, 0, 32.735], [7.3, 0, 25], [10.5, 0, 17], [14.8, 0, 11],
      [17, 0, 6], [20.44, 0, 4.6], [21.07, 0, 1.23],
    ], 0xad8562, [true, true, false, false]);
  }
  return true;
}
