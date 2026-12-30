// 382 Franklin. The four dark sashes face Soden Street. The small
// square lights on Franklin look out in two different directions.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { rake, stair } from "./neighborhood-east-gable-trim.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";

const sage = 0x989e7e, trim = 0xece7d5, slate = 0x434243;
const frame = 0x342f2c, zinc = 0x9d9c91, wood = 0x77483c;
export const franklinCorner = {
  376: site("572-32", "382 Franklin Street", "wood", sage, 2, 82.65, "residential", {
    sourceParcels: "[[5525,100]]",
    sourceDate: "2018-04-12",
    sourcePeak: 12.996,
    sourceHeight: 21.6,
    ring: "[[[9866,-42462,9660,-42487,9648,-42398,9638,-42325,9709,-42315,9699,-42244,9758,-42237,9767,-42307,9843,-42297]]]",
    requiresTerrain: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minW: 1.2,
    minH: 1.4,
    frontWidth: 19.7,
    // Follow the Commission's view from Soden, clear of the tree
    // between the corner porch and the centerline of Franklin.
    streetView: [1013.93, -4237.99, 985.69, -4240.45, 10.6],
    displayShape: cottage,
    roof: slate,
    address: "382 Franklin Street",
    exteriorSource: {
      label: "Cambridge Historical Commission · 382 Franklin Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/96235",
    },
    exteriorNote:
      "The gable faces Soden Street. Two views from 2020 and a 2014 photograph from Franklin show the clapboards, sashes, corner porch and angled upper wall. Too few first returns reached the roof for the automatic fit. This drawing uses later laser returns beneath the trees. The steps, doors, planting, roof light and partly hidden deck are estimates.",
  }),
};

// Survey feet west and south from the laser frame. Walk seats the
// walls 0.216 ft above its zero. The old City mesh is a low flat box.
const seat = 0.2164, ridge = 4.12, high = 21.74 - seat;
const front = -10.36, cheek = -7.35, corner = -2.76, fold = 2.31, rear = 8.8;
const left = 13.68, right = -6.02, porch = -11.82, yard = -12.52;
const shoulder = 4.96, turn = -7.39, end = 10.68;
const south = (x, y) => high - 0.4745 * (y - ridge);
const north = (x, y) => high + 0.503 * (y - ridge);
const shed = (x, y) => high + 0.17 * (y - ridge);
const west = (x) => high - 0.5967 * (x - shoulder);
const splay = (x, y) => shed(x, y) - 0.18 * (x - fold);
const wedge = (x, y) => 15.96 - seat - 0.706 * (x - fold) + 0.83 * (y - yard);
const monitor = (x, y) => 21.366 - seat + 0.685 * x - 0.0275 * y;
const lightL = 1.12, lightR = 4.41, lightEnd = -2.9;
const rectangle = (x, y, a, b, top, low) => [[[x, y], [a, y], [a, b], [x, b]], top, low];

function cottage(shape, { base }) {
  if (base !== 10.000110626220703 || signature(shape) !== 1827664786) return shape;
  // Orient the patches on the measured ridge instead of using one
  // of the four oblique edges of the old extrusion.
  const x = 974.99934, y = -4237.98736;
  const axes = { ...shape, vertices: [x, y, base, x - 0.99177324, y - 0.12800719, base] };
  return courtShell(axes, base, 0, 1, [
    rectangle(front, ridge, shoulder, left, south),
    rectangle(front, right, cheek, ridge, north),
    rectangle(cheek, right, shoulder, lightEnd, shed),
    rectangle(cheek, lightEnd, lightL, ridge, shed),
    rectangle(lightL, lightEnd, lightR, ridge, monitor),
    rectangle(lightR, lightEnd, shoulder, ridge, shed),
    rectangle(shoulder, right, rear, end, west),
    rectangle(rear, right, 10.56, end, west, 18.02),
    // Leave the balcony open beneath its roof. The triangular lower
    // roof stops at the diagonal wall below the second square light.
    rectangle(-7.11, porch, corner, right, shed, 18.1),
    rectangle(corner, yard, fold, right, shed),
    [[[fold, yard], [rear, turn], [rear, right], [fold, right]], splay],
    [[[fold, yard], [rear, yard], [rear, turn]], wedge],
  ]);
}

// Thin black meeting rails are visible even through the porch. The white
// casing lies outside the wood sash. The high lights have a second,
// much wider pale frame and no muntins.
function sash(f, p, x, y, w, h, square = false) {
  const rim = square ? 0.31 : 0.18;
  p.box(x, y - rim, 0.041, w + 2 * rim, h + 2 * rim, 0.137, trim);
  p.box(x, y - 0.085, 0.119, w + 0.17, h + 0.17, 0.052, square ? zinc : frame);
  p.glass(x, y, 0.166, w, h, 0);
  if (!square) p.box(x, y + h / 2 - 0.05, 0.207, w + 0.07, 0.1, 0.105, frame);
  if (!f.fine) return;
  p.box(x, y - rim, 0.133, w + rim * 2 + 0.085, 0.08, 0.319, trim);
  if (square) {
    p.box(x, y - 0.212, 0.126, w + 0.29, 0.045, 0.113, slate);
    for (const sign of [-1, 1])
      p.box(x + sign * (w / 2 + 0.128), y - 0.133, 0.17, 0.093, h + 0.266, 0.097, trim);
    return;
  }
  for (const sign of [-1, 1]) {
    p.box(x + sign * w / 6, y, 0.185, 0.032, h, 0.04, frame);
    p.box(x, y + h * (0.5 + sign / 4), 0.19, w, 0.034, 0.039, frame);
  }
}

function gableEnd(f, p) {
  const peak = left - ridge;
  rake(p, f.w, peak, f.left, high, f.right, trim, trim, 0.362, 0.358);
  for (const [x, h] of [[0.17, f.left], [f.w - 0.17, f.right]]) {
    p.box(x, 0.3, 0.067, 0.45, h - 0.42, 0.17, trim);
    p.box(x, h - 0.5, 0.19, 1.27, 0.226, 0.62, trim);
  }
  p.box(0.08, 0.56, 0.28, 0.179, f.left - 1.12, 0.181, zinc);
  for (const x of [5.98, 12.83]) {
    sash(f, p, x, 6.49, 2.21, 3.78);
    sash(f, p, x, 13.82, 2.21, 3.78);
  }
  p.box(peak, high - 1.95, 0.079, 1.22, 1.13, 0.216, trim);
  p.box(peak, high - 1.83, 0.193, 0.95, 0.92, 0.053, frame);
  if (f.fine) for (let k = 0; k < 4; k++)
    p.box(peak, high - 1.76 + k * 0.231, 0.265, 0.997, 0.064, 0.184, trim);
  // The gravel in the two street views turns in at the last shrub.
  // Meet the curved inside edge of the brick walk at Soden (4817).
  p.gravel?.([
    [19.72, 0, 8.826], [24.82, 0, 8.804], [26.92, -0.03, 8.794],
    [27.04, -3.25, 8.756], [29.55, -3.85, 8.066], [30.86, -3.99, 7.67],
  ], 0xb09c85, [true, true, false, false]);
}

const green = 0x575f45;
function railing(f, p, w, y, z) {
  p.box(w / 2, y + 0.17, z, w, 0.14, 0.153, green);
  p.box(w / 2, y + 2.88, z, w, 0.178, 0.294, green);
  const count = Math.ceil(w / (f.fine ? 0.372 : 0.65));
  for (let k = 1; k < count; k++) p.box(k * w / count, y + 0.25, z, 0.084, 2.7, 0.095, green);
}

function balcony(f, p) {
  const depth = right - porch, level = 11.04 - seat;
  sash(f, p, 1.52, 5.8, 2.21, 3.78);
  p.box(f.w / 2, level - 0.48, depth / 2, f.w, 0.48, depth, trim);
  p.box(f.w / 2, level, depth / 2, f.w + 0.09, 0.101, depth + 0.09, green);
  railing(f, p, f.w, level, depth - 0.15);
  railing(f, pivot(p, 0.135, 0, -Math.PI / 2), depth, level, 0);
  p.box(0.149, -0.15, depth - 0.163, 0.299, 18.34, 0.315, trim);
  p.box(f.w / 2, 18.027, depth, f.w + 0.14, 0.47, 0.35, trim);
  rail(pivot(p, 0, 0, -Math.PI / 2), 0, 19.54, depth, 18.55, 0.047, 0.365, 0.365, trim);
}

// The stair rail disappears into the trees in the Franklin photo.
// The lower landing and plain leaf are estimates in that recess.
function entry(f, p) {
  const x = f.w / 2, level = 3.39, z = 2.88, pitch = 0.846, count = 6;
  const out = z + pitch * (count - 1), floor = ground(f, x, out);
  p.box(x, level - 0.07, 0.087, 2.94, 6.91, 0.22, trim);
  p.box(x, level, 0.193, 2.59, 6.63, 0.165, 0x484738);
  if (f.fine) {
    p.box(x, level, 0.264, 2.67, 0.119, 0.255, slate);
    p.box(x + 1.053, level + 2.66, 0.297, 0.207, 0.597, 0.058, frame);
    p.box(x + 1.053, level + 2.82, 0.387, 0.133, 0.14, 0.229, 0xb79a68);
  }
  p.box(x, -0.57, z / 2, f.w, level + 0.57, z, green);
  p.box(x, level - 0.137, z / 2, f.w + 0.14, 0.137, z + 0.12, zinc);
  const rise = stair(p, x, z, f.w, pitch, level, floor, count, green, zinc);
  for (const a of [0.08, f.w - 0.08]) {
    const side = pivot(p, a, 0, -Math.PI / 2);
    side.box(z, level, 0, 0.206, 2.93, 0.206, trim);
    side.box(out, floor - 0.45, 0, 0.236, 3.38 + rise, 0.236, trim);
    side.box(z / 2, level + 2.74, 0, z, 0.171, 0.179, trim);
    rail(side, z, level + 2.82, out, floor + rise + 2.82, 0, 0.167, 0.177, trim);
  }
}

// Follow the raised strip from the low end of the shed up to the
// ridge. Its two long sides are the bright edges in both flights.
function lantern(f, p) {
  const length = ridge - lightEnd;
  function strip(a, b, d, e, lift, color) {
    const corner = (x, s) => [x, monitor(lightL + x, lightEnd + s) - f.base + lift, -s];
    p.form([corner(a, d), corner(b, d), corner(b, e), corner(a, e)], 0, color, "plan");
  }
  strip(0, f.w, 0, length, 0.038, zinc);
  strip(0.208, f.w - 0.208, 0.236, length - 0.236, 0.072, 0x445861);
  rail(p, 0, f.left - 0.072, f.w, f.right - 0.072, 0.053, 0.192, 0.196, trim);
  for (const x of [0.104, f.w - 0.104])
    p.box(x, 0.04, 0.032, 0.187, (x < 1 ? f.left : f.right) - 0.117, 0.149, trim);
}

function patio(f, p) {
  const edge = 7.72, w = 8.91, d = 7.54, deck = 11.62 - seat;
  const x = edge + w / 2;
  p.box(x, deck - 0.511, d / 2, w, 0.472, d, trim);
  p.box(x, deck - 0.07, d / 2, w + 0.105, 0.117, d + 0.12, zinc);
  for (const a of [edge + 0.178, edge + w - 0.178]) {
    p.box(a, -0.5, d - 0.182, 0.383, deck, 0.383, trim);
    p.box(a, deck - 0.142, d - 0.182, 0.259, 3.207, 0.259, wood);
    p.box(a, deck, d / 2, 0.245, 3.047, 0.249, wood);
    p.box(a, deck, 0.149, 0.239, 3.047, 0.249, wood);
    for (const h of [0.366, 1.132, 1.891, 2.834])
      p.box(a, deck + h, d / 2, 0.144, h > 2 ? 0.186 : 0.381, d, wood);
  }
  p.box(x, deck, d - 0.182, 0.245, 3.047, 0.249, wood);
  for (const h of [0.366, 1.132, 1.891, 2.834])
    p.box(x, deck + h, d - 0.182, w, h > 2 ? 0.186 : 0.381, 0.144, wood);
  // The patio door is documented but hidden behind the rails and
  // canopy. Estimate a pair in the short wall below the overhang.
  p.box(x, deck, 0.069, 5.16, 6.439, 0.197, trim);
  for (const side of [-1, 1]) {
    const a = x + side * 1.217;
    p.box(a, deck + 0.107, 0.175, 2.35, 6.189, 0.107, green);
    p.glass(a, deck + 0.649, 0.245, 2.037, 5.467, 0);
  }
}

export function drawFranklinCorner(f, p) {
  if (!f.base) p.box(f.w / 2, -0.41, 0.015, f.w, 1.33, 0.082, 0x948c7d);
  if (f.front) gableEnd(f, p);
  else if (facing(f, 353)) {
    if (f.base) lantern(f, p);
    else if (f.w > 6) {
      sash(f, p, 1.015, 5.88, 2.11, 3.78);
      sash(f, p, 3.385, 5.88, 2.11, 3.78);
      rail(p, 0, f.left - 0.087, f.w, f.right - 0.087, 0.079, 0.178, 0.3, slate);
      p.box(f.w - 0.189, 0.21, 0.046, 0.438, f.right - 0.25, 0.165, trim);
    } else if (f.w > 5) {
      sash(f, p, 3.95, 16.52, 0.881, 0.8, true);
      p.box(0.16, 0.28, 0.055, 0.42, f.h - 0.28, 0.197, trim);
      p.box(-0.012, 0.37, 0.253, 0.171, f.h - 0.37, 0.17, trim);
      p.box(f.w / 2, f.h - 0.404, 0.269, f.w + 0.78, 0.414, 0.909, trim);
      p.box(f.w / 2, f.h - 0.029, 0.389, f.w + 0.87, 0.144, 0.84, zinc);
    } else if (f.w > 4) balcony(f, p);
    else entry(f, p);
  } else if (facing(f, 314)) {
    sash(f, p, 4.43, 0.593, 0.894, 0.856, true);
    rail(p, 0, f.left - 0.207, f.w + 0.327, f.right - 0.207, 0.228, 0.379, 0.932, trim);
    rail(p, 0, f.left, f.w + 0.4, f.right, 0.281, 0.124, 0.942, zinc);
    p.box(f.w / 2, -0.072, 0.082, f.w, 0.141, 0.208, slate);
  } else if (facing(f, 263) && f.w > 16) patio(f, p);
  return true;
}
