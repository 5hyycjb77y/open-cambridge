// 64 Otis looks straight toward the street. Across the narrow passage,
// the three-storey bay in the parcel photograph is 62, a separate study.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";

const warm = 0xf5f2ea,
  trim = 0xdadbd3,
  chalk = 0xe2e3dd;
const pewter = 0x929594,
  graphite = 0x414447,
  clay = 0xa15f4a,
  stone = 0x928a85;
const apron = 0x755444;
export const otisDormers = {
  5764: site("471-11", "64 Otis Street", "wood", chalk, 2, 10.01, "residential", {
    sourceParcels: "[[9868,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 38,
    sourcePeak: 33.816,
    displayShape: house,
    roof: 0x787c7d,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minW: 1.5,
    minH: 2.79,
    frontWidth: 25.36,
    address: "64 Otis Street",
    streetView: [8484, -2717, 8491, -2754, 9.4],
    exteriorSource: {
      label: "Cambridge Historical Commission · 64 Otis Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/449",
    },
    exteriorNote:
      "The address point sits beside the porch. The 2021 laser survey gives the stepped roofs and the wide dormer over the side path. A second dormer between the chimneys appears in the 2024 City view and 2026 aerial. The white siding follows the later view. The tree hides the porch entrance and much of the front, so the front sash and stairs are estimates from the inventory picture.",
  }),
};

const left = 0.09,
  right = 25.45,
  street = 0.36,
  back = 36.92;
const ell = 54.17,
  end = 75.81;
const roofL = (x, y) => 24.77934 + 0.70621 * x + 0.00243 * y;
const roofR = (x, y) => 43.41398 - 0.71765 * x - 0.00881 * y;
const wide = (x, y) => 30.89116 + 0.07302 * x - 0.00032 * y;
const narrow = (x) => 30.66 + 0.116 * (24.92 - x);
const wingL = (x, y) => 14.15483 + 0.78066 * x + 0.02658 * y;
const wingR = (x, y) => 40.74085 - 0.77051 * x - 0.0124 * y;
const lowL = (x, y) => 3.97165 + 0.59056 * x - 0.01084 * y;
const lowR = (x, y) => 25.09795 - 0.55209 * x - 0.016 * y;
const ridge = (y) => (roofR(0, y) - roofL(0, y)) / 1.42386;

function house(shape, { base }) {
  if (base !== 32.63519287109375 || signature(shape) !== 2846906466) return shape;
  const planes = [];
  function strip(a, b, l, r, top, soffit = 0) {
    planes.push([
      [
        [l(a), a],
        [r(a), a],
        [r(b), b],
        [l(b), b],
      ],
      top,
      soffit,
    ]);
  }
  // Intersect each shed with its own pitch so the old and later
  // dormers end at different distances from the ridge.
  const wideEnd = (y) => (wide(0, y) - roofL(0, y)) / 0.63319;
  const narrowEnd = (y) => (roofR(0, y) - narrow(0)) / 0.60165;
  const L = () => left,
    R = () => right;
  strip(street, 14.31, L, ridge, roofL);
  strip(14.31, 22.57, L, () => 1.136, roofL);
  strip(14.31, 22.57, () => 1.136, wideEnd, wide);
  strip(14.31, 22.57, wideEnd, ridge, roofL);
  strip(22.57, back, L, ridge, roofL);
  strip(street, 16.61, ridge, R, roofR);
  strip(16.61, 24.65, ridge, narrowEnd, roofR);
  strip(16.61, 24.65, narrowEnd, () => 24.92, narrow);
  strip(16.61, 24.65, () => 24.92, R, roofR);
  strip(24.65, back, ridge, R, roofR);
  strip(-4.87, street, L, R, (x, y) => 15.11865 + 0.34227 * y, 12.976);
  const high = (y) => (wingR(0, y) - wingL(0, y)) / 1.55117;
  const low = (y) => (lowR(0, y) - lowL(0, y)) / 1.14265;
  strip(back, ell, () => 7.328, high, wingL);
  strip(back, ell, high, () => 25.05, wingR);
  // Retain the City wall next to the independently modeled 62.
  strip(ell, end, () => 13.003, low, lowL);
  strip(ell, end, low, () => 25.05, lowR);
  strip(
    end,
    82.61,
    () => 17.784,
    () => 24.57,
    (x, y) => 12.92921 + 0.02618 * x - 0.0499 * y,
  );
  return courtShell(shape, base, 16, 18, planes);
}

function window(f, p, x, y, w, h, rows = 2) {
  casing(f, p, x, y, w, h, warm, trim, rows, true);
}

function porchPost(f, p, x, d, base) {
  p.box(x, base, d, 0.812, 2.626, 0.774, trim);
  p.box(x, base + 2.483, d, 0.994, 0.187, 0.951, warm);
  p.box(x, base + 2.642, d, 0.5, 12.414 - base - 2.642, 0.517, warm);
  p.box(x, 12.381, d, 0.773, 0.271, 0.758, trim);
  p.box(x, 12.637, d, 0.947, 0.348, 0.897, warm);
  if (!f.fine) return;
  p.box(x, base + 2.703, d, 0.696, 0.212, 0.693, trim);
  p.box(x, base + 0.369, d + 0.389, 0.579, 1.917, 0.043, warm);
  p.box(x, 12.222, d, 0.603, 0.175, 0.616, trim);
  for (const a of [-0.198, 0.198]) p.box(x + a, base + 2.871, d + 0.247, 0.056, 12.24 - base - 2.871, 0.087, trim);
}

function porch(f, p) {
  const level = 2.52,
    d = 5.085,
    middle = f.w / 2;
  p.box(middle, -1.16, d / 2, f.w - 0.213, level + 1.003, d - 0.117, stone);
  p.box(middle, level - 0.424, d / 2, f.w + 0.085, 0.318, d, trim);
  p.box(middle, level - 0.116, d / 2, f.w + 0.133, 0.116, d + 0.116, apron);
  for (const x of [4.668, 11.654]) window(f, p, x, 6.156, 2.37, 4.868);

  const entry = 20.21;
  p.box(entry, level + 0.035, 0.123, 3.782, 7.793, 0.268, trim);
  p.box(entry, level + 0.116, 0.254, 3.069, 7.561, 0.112, graphite);
  p.box(entry, level + 7.776, 0.162, 4.146, 0.347, 0.414, warm);
  p.box(entry, level, 0.28, 3.59, 0.122, 0.612, pewter);
  light(f, p, entry, level + 3.235, 2.42, 3.771, {
    rows: 2,
    cols: 2,
    z: 0.412,
    kind: 0,
    frame: graphite,
    bar: 0.102,
  });
  p.box(entry + 1.38, level + 2.642, 0.391, 0.16, 0.59, 0.111, brass);
  if (f.fine) {
    for (const s of [-1, 1]) {
      p.box(entry + s * 0.657, level + 0.454, 0.347, 1.061, 2.32, 0.098, 0x303438);
      p.box(entry + s * 1.662, level + 0.052, 0.301, 0.141, 7.713, 0.111, warm);
    }
    p.box(entry + 1.38, level + 2.931, 0.469, 0.157, 0.171, 0.172, brass);
    for (let i = 1; i < 12; i++) p.box(middle, level - 0.016, i * 0.414, f.w - 0.031, 0.021, 0.022, graphite);
  }

  // Returns near 2.5 ft on the porch drop to 0.7 ft toward the
  // sidewalk. Use the actual Walk grade at the foot of this flight.
  const run = 2.551,
    w = 5.78,
    foot = ground(f, entry, d + run),
    step = (level - foot) / 4;
  for (let j = 0; j < 3; j++) {
    const y = level - (j + 1) * step,
      z = d + (run * (j + 0.5)) / 3;
    p.box(entry, foot - 0.749, z, w, y - foot + 0.733, run / 3 + 0.033, stone);
    p.box(entry, y - 0.087, z + 0.017, w + 0.135, 0.087, run / 3 + 0.108, 0xb4aca1);
  }
  for (const s of [-1, 1]) {
    const a = entry + s * 2.819,
      upright = pivot(p, a, d, -Math.PI / 2);
    const top = level + 2.73;
    rail(upright, 0, top, run, top - 3 * step, 0, 0.105, 0.113, graphite);
    for (const t of [0.018, 0.98]) p.box(a, level - 3 * step * t - 0.101, d + run * t, 0.133, 2.901, 0.133, graphite);
    if (f.fine)
      for (let j = 1; j < 6; j++) {
        const t = j / 6;
        p.box(a, level - 3 * step * t - 0.243, d + run * t, 0.053, 2.969, 0.053, graphite);
      }
  }
  p.apron(
    [
      [17.221, 7.55],
      [23.274, 7.55],
      [23.274, 8.054],
      [17.221, 8.151],
    ],
    0xbeb9ab,
  );
  const postLine = 4.531;
  for (const x of [0.684, 8.435, 16.424, 24.662]) porchPost(f, p, x, postLine, level);
  const railing = (q, a, b) => {
    const span = b - a,
      n = Math.ceil(span / 0.504);
    for (const y of [level + 0.243, level + 2.414]) q.box((a + b) / 2, y, postLine, span, 0.152, 0.274, trim);
    q.box((a + b) / 2, level + 2.54, postLine, span + 0.099, 0.109, 0.386, apron);
    if (f.fine || !f.mobile)
      for (let i = 1; i < n; i++) q.box(a + (span * i) / n, level + 0.389, postLine, 0.122, 2.064, 0.142, warm);
  };
  railing(p, 0.913, 8.203);
  railing(p, 8.661, 16.164);
  // The two short returns have to meet the posts before the steps.
  for (const a of [0.684, 24.662]) railing(pivot(p, a + postLine, 0, -Math.PI / 2), 0.009, 4.322);
  p.box(middle, 12.786, 5.142, f.w + 0.28, 0.618, 0.413, trim);
  p.box(middle, 13.336, 5.346, f.w + 0.517, 0.083, 0.496, warm);
  p.box(middle, 13.433, 5.431, f.w + 0.611, 0.142, 0.408, pewter);
  if (f.fine) {
    p.box(middle, 12.911, 5.358, f.w + 0.486, 0.127, 0.109, warm);
    p.box(entry, 12.901, 2.78, 0.42, 0.106, 0.42, ink);
    p.box(entry, 12.673, 2.78, 0.317, 0.254, 0.32, 0xf7d895);
  }
}

function gable(f, p) {
  const offset = f.base;
  for (const x of [5.389, 11.728, 21.297]) window(f, p, x, 16.965 - offset, 2.272, 4.572);
  for (const x of [10.628, 15.146]) window(f, p, x, 25.449 - offset, 2.156, 4.113);
  const apex = ridge(street),
    top = roofL(apex, street) - offset;
  const line = 24.343 - offset;
  p.box(f.w / 2, line - 0.764, 0.21, f.w + 0.49, 0.532, 0.569, trim);
  p.box(f.w / 2, line - 0.264, 0.402, f.w + 1.053, 0.242, 0.931, warm);
  p.box(f.w / 2, line - 0.034, 0.435, f.w + 1.352, 0.166, 1.087, pewter);
  for (const s of [left, right]) {
    const edge = s - left;
    const extension = edge === 0 ? -0.5 : 0.5;
    const h = (edge === 0 ? roofL : roofR)(s, street) - offset;
    rail(p, edge + extension, h - 0.563, apex - left, top - 0.228, 0.272, 0.593, 0.711, trim);
    rail(p, edge + extension, h - 0.278, apex - left, top + 0.047, 0.411, 0.163, 0.979, warm);
    p.box(edge - extension * 0.52, 0.027, 0.088, 0.523, line - 0.769, 0.221, trim);
    if (f.fine) {
      rail(p, edge + extension, h - 0.783, apex - left, top - 0.471, 0.337, 0.111, 0.838, warm);
      p.box(edge - extension * 0.514, line - 1.278, 0.172, 0.917, 0.512, 0.493, warm);
    }
  }
}

// The tall stacks are on the pitch facing 66, flanking the later shed.
// The foot of each brick shaft is tucked into the pitch.
function stacks(f, p) {
  for (const [x, y, top] of [
    [16.784, 10.08, 37.758],
    [16.817, 25.032, 37.934],
  ]) {
    const a = x - left,
      z = street - y,
      foot = roofR(x + 0.95, y) - 0.109;
    p.box(a, foot, z, 1.674, top - foot - 0.167, 2.386, clay);
    p.box(a, top - 0.224, z, 1.986, 0.234, 2.648, 0x83544a);
    p.box(a, top - 0.032, z, 1.738, 0.126, 2.418, clay);
    p.box(a, top + 0.086, z, 1.219, 0.029, 1.943, ink);
    if (f.fine) {
      p.box(a, top - 0.444, z, 1.807, 0.24, 2.528, clay);
      p.box(a, top - 0.988, z, 1.713, 0.052, 2.433, 0xbd8870);
    }
  }
}

function cornice(f, p, z) {
  p.box(f.w / 2, z - 0.873, 0.214, f.w, 0.581, 0.477, trim);
  p.box(f.w / 2, z - 0.379, 0.468, f.w + 0.564, 0.242, 1.014, warm);
  p.box(f.w / 2, z - 0.203, 0.587, f.w + 0.693, 0.222, 1.242, pewter);
  if (f.fine) p.box(f.w / 2, z - 0.543, 0.27, f.w, 0.167, 0.611, warm);
}

function dormer(f, p, paired) {
  const eave = (paired ? 30.965 : 30.66) - f.base;
  if (paired) {
    for (const y of [20.336, 16.018]) window(f, p, 22.57 - y, 26.217 - f.base, 1.843, 4.067);
  } else {
    light(f, p, 20.993 - 16.61, 28.268 - f.base, 1.565, 1.094, {
      rows: 1,
      cols: 2,
      bar: 0.109,
      z: 0.17,
      kind: 0,
      frame: warm,
      sill: trim,
      head: warm,
    });
  }
  for (const x of [0.196, f.w - 0.196]) p.box(x, 0.024, 0.083, 0.353, eave - 0.153, 0.194, warm);
  p.box(f.w / 2, eave - 0.294, 0.214, f.w + 0.473, 0.287, 0.514, trim);
  p.box(f.w / 2, eave - 0.09, 0.309, f.w + 0.567, 0.136, 0.703, warm);
  p.box(f.w / 2, eave - 0.029, 0.34, f.w + 0.738, 0.112, 0.752, pewter);
  p.box(f.w / 2, -0.033, 0.115, f.w + 0.032, 0.219, 0.255, warm);
}

export function drawOtisDormers(f, p) {
  if (f.front) {
    porch(f, p);
    stacks(f, p);
  } else if (facing(f, 10.01) && f.base > 15) {
    gable(f, p);
  } else if (facing(f, 100.01)) {
    if (f.base > 25) dormer(f, p, true);
    else if (f.w > 35) {
      // Two pairs per floor. The space between the pairs is wider
      // than it looks in the oblique view from the street.
      for (const [y, sill, w, h] of [
        [30.762, 16.881, 1.88, 3.89],
        [24.08, 16.859, 1.979, 4.036],
        [12.718, 17.025, 1.863, 3.993],
        [6.135, 16.868, 1.84, 4.011],
        [30.437, 6.444, 1.844, 4.041],
        [23.932, 6.683, 2.004, 3.884],
        [13.085, 6.342, 1.961, 4.188],
        [6.821, 6.763, 1.822, 4.026],
      ])
        window(f, p, back - y, sill, w, h);
      cornice(f, p, 24.864);
      p.box(f.w / 2, 2.152, 0.116, f.w, 0.288, 0.301, trim);
    } else if (f.w > 17 && f.w < 18) {
      window(f, p, ell - 44.364, 14.386, 1.836, 4.349);
      // Check this group from both ends of the side drive. The corner
      // of the neighboring house hides the left edge of the ell.
      const a = ell - 42.773;
      light(f, p, a, 7.188, 5.419, 2.997, { cols: 3, kind: 0, z: 0.181, bar: 0.147, frame: warm });
      p.box(a, 6.892, 0.165, 6.01, 0.218, 0.441, warm);
      p.box(a, 10.258, 0.11, 5.793, 0.21, 0.28, trim);
      cornice(f, p, 21.027);
    }
    // No opening is assigned on the tight passage against 62 Otis.
  } else if (facing(f, 280.01)) {
    if (f.base > 25) dormer(f, p, false);
    else if (f.w > 35) cornice(f, p, 24.988);
    else if (f.w > 20) window(f, p, 66.978 - ell, 5.595, 1.962, 3.836);
    else if (f.w < 7) window(f, p, 79.681 - end, 4.117, 2.077, 4.298);
  }
  return true;
}
