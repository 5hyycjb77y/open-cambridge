// The small gable in the yard behind Rice Street is 43-32. The
// tall houses nearer the street are different City footprints.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { rake, stair } from "./neighborhood-east-gable-trim.mjs";
import { pivot } from "./neighborhood-joinery.mjs";
import { rail } from "./district-stonework.mjs";
import { light } from "./shopfronts/joinery.mjs";

const sand = 0xd5bf9d,
  milk = 0xf8f5ec,
  linen = 0xe0ded4,
  mortar = 0xbab1a1;
const slate = 0x606266,
  zinc = 0x797878,
  step = 0x95867b,
  clay = 0x975e48;

export const riceGable = {
  3049: site("43-32", "41 Rice Street", "shingle", sand, 2, 139.1, "residential", {
    sourceParcels: "[[12385,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 25.8,
    sourcePeak: 23.35,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 2.6,
    minW: 1.48,
    frontWidth: 17.61,
    displayShape: house,
    roof: slate,
    courtView: [-4753, 6117, -4770, 6138],
    courtHeight: 11.34,
    address: "41 Rice Street",
    exteriorSource: {
      label: "Cambridge Historical Commission · 41 Rice Street",
      url: "https://cdash.cambridgema.gov/s/cdash/item/68734",
    },
    exteriorNote:
      "The 1972 survey sketch shows the two small windows tucked into the gable above the door and lower window. The light finish and the short window at the back follow the 2023 and 2024 City views. The laser scan picks out a lower wing and two separate landings. Their rails, the door on the shaded wing and the trim are estimates.",
  }),
};

const front = -0.048,
  back = 20.615,
  left = 0.321,
  right = 17.931,
  span = right - left;
const elbow = 9.589,
  extension = -5.652;
const west = (x, y) => 0.99635 * x - 0.01264 * y + 15.40059;
const east = (x, y) => -0.97667 * x + 0.02405 * y + 33.32353;
const ridge = (y) => (east(0, y) - west(0, y)) / 1.97302;
const lean = (x, y) => 0.10484 * x - 0.05833 * y + 13.63938;
function house(shape, { base }) {
  if (base !== 26.924259185791016 || signature(shape) !== 2807327317) return shape;
  const a = ridge(front),
    b = ridge(back);
  return courtShell(shape, base, 6, 10, [
    [
      [
        [left, front],
        [a, front],
        [b, back],
        [left, back],
      ],
      west,
    ],
    [
      [
        [a, front],
        [right, front],
        [right, back],
        [b, back],
      ],
      east,
    ],
    [
      [
        [extension, elbow],
        [left, elbow],
        [left, back],
        [extension, back],
      ],
      lean,
    ],
  ]);
}

function chimney(f, p) {
  // The round cap is left of the ridge, with two high laser returns
  // separate from the courses on the steep west slope.
  const x = 7.546 - left,
    z = front - 12.94;
  p.box(x, 21.31, z, 1.579, 4.912, 1.843, mortar);
  p.box(x, 25.897, z, 1.771, 0.23, 2.045, linen);
  p.box(x, 26.103, z, 1.883, 0.144, 2.145, zinc);
  p.column(x, 26.219, z, 0.978, 0.493, zinc);
  p.column(x, 26.683, z, 1.097, 0.167, ink);
  p.column(x, 26.825, z, 1.245, 0.119, linen);
  if (f.fine) for (const y of [24.332, 25.706]) p.box(x, y, z, 1.617, 0.083, 1.877, zinc);
}

function entry(f, p, x, y, small) {
  p.box(x, y, 0.113, 3.074, 6.85, 0.239, linen);
  p.box(x, y + 0.046, 0.258, 2.772, 6.536, 0.108, milk);
  p.box(x, y + 6.691, 0.152, 3.439, 0.291, 0.358, milk);
  p.box(x, y - 0.008, 0.291, 3.018, 0.067, 0.536, mortar);
  if (!small) {
    light(f, p, x, y + 3.373, 2.131, 2.934, { kind: 0, frame: milk, z: 0.357 });
    p.box(x, y + 1.276, 0.318, 2.166, 1.446, 0.049, step);
    p.box(x, y + 2.763, 0.352, 2.644, 0.217, 0.095, linen);
  }
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    p.box(x + s * 1.47, y + 0.063, 0.267, 0.171, 6.647, 0.184, milk);
    p.box(x + s * 0.587, y + 0.276, 0.321, 1.032, small ? 2.229 : 0.746, 0.044, linen);
    if (small) p.box(x + s * 0.587, y + 2.962, 0.324, 1.032, 3.217, 0.049, linen);
  }
  p.box(x - 1.178, y + 2.49, 0.396, 0.142, 0.593, 0.111, ink);
  p.box(x - 1.15, y + 2.784, 0.483, 0.27, 0.063, 0.118, brass);
  if (small) return;
  p.box(x - 2.583, y + 4.427, 0.162, 0.325, 0.649, 0.299, zinc);
  p.box(x - 2.583, y + 4.491, 0.459, 0.374, 0.528, 0.321, 0xf9dfa9);
  p.box(x - 2.583, y + 5.016, 0.429, 0.533, 0.113, 0.458, ink);
  p.box(x - 2.021, y + 3.359, 0.154, 0.761, 0.585, 0.339, clay);
  p.box(x - 2.021, y + 3.844, 0.233, 0.855, 0.11, 0.331, ink);
}

function post(p, x, z, y) {
  p.box(x, y - 0.115, z, 0.258, 2.884, 0.258, milk);
  p.box(x, y + 2.724, z, 0.354, 0.121, 0.354, linen);
  p.box(x, y + 2.822, z, 0.303, 0.084, 0.303, milk);
}
function balustrade(f, p, x, end, y, z) {
  const width = end - x;
  for (const h of [0.275, 2.548]) p.box(x + width / 2, y + h, z, width, 0.149, 0.203, linen);
  p.box(x + width / 2, y + 2.677, z, width + 0.083, 0.067, 0.26, milk);
  if (f.fine || !f.mobile) {
    const count = Math.ceil(width / 0.457);
    for (let i = 1; i < count; i++) p.box(x + (width * i) / count, y + 0.397, z, 0.101, 2.194, 0.099, milk);
  }
}

// The 2026 overhead shows a continuous white rail along the front.
// Treads go down to the left to the walk beside the shrub.
function landing(f, p) {
  const x = 12.995 - left,
    end = 16.509 - left,
    width = end - x;
  const depth = 4.008,
    y = 2.917;
  const foot = ground(f, x - 4 * 0.816, 1.951);
  const side = pivot(p, x, 0, -Math.PI / 2);
  const rise = stair(side, 1.951, 0, 3.767, 0.816, y, foot, 5, linen, step);
  p.box((x + end) / 2, -0.713, depth / 2, width, y + 0.663, depth, linen);
  p.box((x + end) / 2, y - 0.154, depth / 2, width + 0.082, 0.154, depth + 0.091, step);
  post(p, x, depth - 0.146, y);
  post(p, end - 0.142, depth - 0.146, y);
  post(p, end - 0.142, 0.193, y);
  balustrade(f, p, x, end - 0.142, y, depth - 0.146);
  balustrade(f, pivot(p, end - 0.142, 0, -Math.PI / 2), 0.192, depth - 0.146, y, 0);
  post(p, x - 3.13, depth - 0.222, y - 4 * rise);
  for (const dy of [2.655, 0.358]) rail(p, x - 3.13, y + dy - 4 * rise, x, y + dy, depth - 0.222, 0.132, 0.173, milk);
  for (let j = 1; j < 8; j++) {
    const h = (3.13 * j) / 8;
    const base = y - rise * Math.ceil(h / 0.816);
    p.box(x - h, base, depth - 0.222, 0.103, y + 2.642 - base - (rise * j) / 2, 0.097, linen);
  }
  if (f.fine) for (let j = 1; j < 8; j++) p.box((x + end) / 2, y - 0.008, j * 0.49, width - 0.049, 0.013, 0.012, zinc);
  entry(f, p, 15.315 - left, y, false);
  p.apron(
    [
      [x - 3.03, 0.19],
      [x - 3.03, 4.881],
      [8.377, 12.592],
      [7.074, 24.738],
      [4.299, 24.736],
      [5.611, 12.165],
      [6.998, 4.413],
      [7.017, 0.22],
    ],
    0xbaab95,
  );
}
function yardDoor(f, p) {
  const x = 1.902,
    width = 3.506,
    y = 2.826,
    top = 3.543;
  p.box(x, -0.669, top / 2, width, y + 0.663, top, mortar);
  p.box(x, y - 0.109, top / 2, width + 0.099, 0.109, top + 0.109, step);
  const d = 0.899,
    foot = ground(f, x, top + 3 * d);
  const rise = stair(p, x, top, width, d, y, foot, 4, mortar, step);
  entry(f, p, x, y, true);
  for (const a of [x - 1.713, x + 1.713]) {
    const q = pivot(p, a, 0, -Math.PI / 2);
    post(p, a, top, y);
    post(p, a, top + 2.521, y - 3 * rise);
    balustrade(f, q, 0.072, top, y, 0);
    rail(q, top, y + 2.682, top + 2.521, y + 2.682 - 3 * rise, 0, 0.155, 0.212, milk);
    if (f.fine)
      for (let i = 1; i < 6; i++) {
        const b = i * 0.413;
        p.box(
          a,
          y - Math.ceil(b / d) * rise,
          top + b,
          0.084,
          2.624 + (Math.ceil(b / d) - (3 * b) / 2.521) * rise,
          0.094,
          linen,
        );
      }
  }
  const a = lean(extension, elbow),
    b = lean(left, elbow);
  rail(p, -0.199, a - 0.246, f.w + 0.086, b - 0.214, 0.141, 0.48, 0.391, linen);
  rail(p, -0.253, a, f.w + 0.089, b, 0.251, 0.148, 0.562, milk);
  p.box(0.149, 2.225, 0.079, 0.324, a - 2.376, 0.261, milk);
}

function gable(f, p, rear) {
  const y = rear ? back : front,
    a = ridge(y);
  rake(
    p,
    span,
    rear ? right - a : a - left,
    rear ? east(right, y) : west(left, y),
    west(a, y),
    rear ? west(left, y) : east(right, y),
    milk,
    linen,
    0.247,
    0.334,
  );
  const win = (x, sill, w, h) => casing(f, p, rear ? right - x : x - left, sill, w, h, milk, linen);
  if (rear) {
    win(11.976, 14.651, 1.796, 3.31);
    win(6.71, 14.994, 1.863, 3.193);
    win(7.624, 7.508, 1.975, 1.633);
  } else {
    win(8.352, 6.003, 1.696, 3.112);
    win(6.085, 14.597, 1.731, 3.12);
    win(11.4, 14.604, 1.717, 3.138);
    landing(f, p);
    chimney(f, p);
    const depth = back - front;
    for (const x of [0, span]) {
      const roof = x ? east : west;
      const edge = pivot(p, x, 0, -Math.PI / 2);
      const a = roof(x + left, front),
        b = roof(x + left, back);
      const side = x ? -1 : 1;
      rail(edge, -depth - 0.148, b - 0.219, 0.161, a - 0.219, side * 0.077, 0.456, 0.363, linen);
      rail(edge, -depth - 0.217, b - 0.011, 0.219, a - 0.011, side * 0.142, 0.153, 0.41, milk);
    }
    p.column(span - 0.012, 1.11, 0.232, 0.174, 14.627, milk);
  }
  for (const x of [0.131, f.w - 0.131])
    p.box(x, 1.337, 0.051, 0.257, (x < 1 !== rear ? west(left, y) : east(right, y)) - 1.502, 0.173, linen);
}

export function drawRiceGable(f, p) {
  if (f.base > 0) return true;
  p.box(f.w / 2, -1.497, 0.044, f.w - 0.027, 2.831, 0.155, mortar);
  p.box(f.w / 2, 1.319, 0.08, f.w, 0.109, 0.222, linen);
  if (f.front) gable(f, p, false);
  else if (facing(f, 319.1) && f.w > 17) gable(f, p, true);
  else if (facing(f, 319.1)) {
    rail(p, 0, lean(left, back) - 0.155, f.w + 0.12, lean(extension, back) - 0.155, 0.167, 0.277, 0.386, linen);
    p.box(f.w - 0.15, 1.331, 0.051, 0.271, lean(extension, back) - 1.711, 0.161, milk);
  } else if (facing(f, 139.1)) yardDoor(f, p);
  return true;
}
