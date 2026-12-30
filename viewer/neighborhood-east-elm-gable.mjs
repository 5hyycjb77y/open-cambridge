// 321 Elm. The blue gable faces the parking court at the south end of
// the parcel. Do not borrow the porch at the far end on Norfolk Street.
import { signature } from "./homes/roof-levels.mjs";
import { site, facing, ground, ink, brass } from "./neighborhood-east-joinery.mjs";
import { courtShell } from "./neighborhood-erie-shell.mjs";
import { light } from "./shopfronts/joinery.mjs";
import { casing } from "./neighborhood-east-casing.mjs";
import { rake, stair } from "./neighborhood-east-gable-trim.mjs";
import { rail } from "./district-stonework.mjs";
import { pivot } from "./neighborhood-joinery.mjs";

const blue = 0x8cb6c9,
  roof = 0x8a776c,
  frost = 0xf6f5ed,
  pearl = 0xe2e5e2;
const cedar = 0xb48469,
  tread = 0xcf9a7c,
  plum = 0x572f34,
  shadow = 0x35232b;
const zinc = 0x7e8787,
  metal = 0xb4baba,
  stone = 0xb2a89c;

export const elmGable = {
  993: site("347-29", "321 Elm Street", "wood", blue, 3, 114.46, "residential", {
    sourceParcels: "[[462,100]]",
    sourceDate: "2010-04-14",
    sourceHeight: 34.1,
    sourcePeak: 33.904,
    requiresTerrain: true,
    keepAutomatic: true,
    upper: true,
    section: true,
    groundSection: "piers",
    minH: 2.56,
    minW: 1.071,
    frontWidth: 19.38,
    displayShape: house,
    roof,
    courtView: [4570, -1451, 4530, -1432],
    courtHeight: 18.32,
    address: "321 Elm Street",
    exteriorSource: {
      label: "City of Cambridge · 321 Elm Street, deck work",
      url: "https://data.cambridgema.gov/resource/qu2z-8suj.json?id=17464",
    },
    exteriorNote:
      "Two narrow roof lights face the garden. The paired sash, white bands and steps follow the 2023 and 2024 City views. A 2018 permit mentions work on the front entrance and back deck. The two levels behind the gable follow the 2021 laser scan. Doors behind the trees, the rail finish and small fittings are estimates.",
  }),
};

const left = 0.556,
  right = 19.936,
  front = 0.028,
  rear = 26.021;
const deckLeft = 1.734,
  deckRight = 18.743,
  upper = 28.927,
  lower = 34.932;
const west = (x, y) => 0.57413 * x + 0.00539 * y + 28.37493;
const east = (x, y) => -0.57088 * x - 0.00677 * y + 40.8289;
const ridge = (y) => (east(0, y) - west(0, y)) / 1.14501;
const deck = 12.254,
  walk = 21.236;
function house(shape, { base }) {
  if (base !== 9.75910758972168 || signature(shape) !== 2448610001) return shape;
  const a = ridge(front),
    b = ridge(rear);
  return courtShell(shape, base, 9, 11, [
    [
      [
        [left, front],
        [a, front],
        [b, rear],
        [left, rear],
      ],
      west,
    ],
    [
      [
        [a, front],
        [right, front],
        [right, rear],
        [b, rear],
      ],
      east,
    ],
    [
      [
        [deckLeft, rear],
        [deckRight, rear],
        [deckRight, upper],
        [deckLeft, upper],
      ],
      () => walk,
    ],
    [
      [
        [deckLeft, upper],
        [deckRight, upper],
        [deckRight, lower],
        [deckLeft, lower],
      ],
      () => deck,
    ],
  ]);
}

function window(f, p, x, h, w, b) {
  casing(f, p, x, h, w, b, frost, pearl);
}

// A shared head, stool and apron surround the two narrow sashes.
// Keep a separate reflective pane for each opening.
function pair(f, p, x, y, w, h, bar) {
  const width = 2 * w + bar;
  for (const sign of [-1, 1]) {
    light(f, p, x + (sign * (w + bar)) / 2, y, w, h, { frame: frost, bar: 0.146, kind: 0, rows: 2, z: 0.178 });
    p.box(x + sign * (width / 2 + 0.178), y - 0.159, 0.113, 0.316, h + 0.337, 0.237, pearl);
  }
  p.box(x, y, 0.137, bar - 0.058, h, 0.253, frost);
  p.box(x, y + h + 0.085, 0.073, width + 0.618, 0.324, 0.255, pearl);
  p.box(x, y - 0.282, 0.134, width + 0.779, 0.184, 0.468, frost);
  if (f.fine) {
    p.box(x, y - 0.479, 0.097, width + 0.532, 0.214, 0.224, pearl);
    p.box(x, y + h + 0.341, 0.126, width + 0.827, 0.108, 0.392, frost);
    p.box(x, y, 0.292, 0.149, h, 0.093, pearl);
  }
}

// The broad white bands turn the corners at the same level on all
// three sides. The rear steps back twice at the deck edges.
const deckBand = [10.361, 1.046];
function bands(f, p, top, stepAt) {
  for (const [level, h] of [
    [0.468, 0.506],
    deckBand,
    [20.042, 1.097],
  ]) {
    const z = level - f.base;
    if (z < 0 || z + h > top + 0.04) continue;
    p.box(f.w / 2, z, 0.071, f.w + 0.131, h, 0.192, pearl);
    if (f.fine) {
      p.box(f.w / 2, z + h - 0.075, 0.131, f.w + 0.203, 0.084, 0.258, frost);
      p.box(f.w / 2, z + 0.057, 0.143, f.w + 0.182, 0.079, 0.138, frost);
    }
  }
  if (f.base === 0) p.box(f.w / 2, -1.456, 0.057, f.w - 0.015, 1.932, 0.155, stone);
  for (const [edge, a] of [["start", 0.322], ["end", f.w - 0.318]]) {
    // Below the deck the two wall pieces are flush. Run just the
    // upper corner board down to the top of the continuous band.
    if (edge === stepAt && top <= deck) continue;
    const lift = edge === stepAt ? deckBand[0] + deckBand[1] - 0.459 : 0;
    p.box(a, f.base ? 0 : 0.459 + lift, 0.081, 0.673, top - (f.base ? 0 : 0.512 + lift), 0.223, pearl);
    if (f.fine) {
      const x = edge === "start" ? 0.082 : f.w - 0.082;
      p.box(x, f.base ? 0 : 0.488 + lift, 0.188, 0.177, top - (f.base ? 0 : 0.583 + lift), 0.137, frost);
    }
  }
}

function roofwork(p) {
  const a = ridge(front);
  rake(p, right - left, a - left, west(left, front), west(a, front), east(right, front), frost, pearl, 0.694, 0.625);
  // The attic light sits between a lower pair of white rakes. The
  // inset toes meet the two broad corner boards below the main roof.
  for (const x of [left + 0.32, right - 0.32]) {
    const X = x - left,
      top = west(a, front) - 0.295,
      toe = 26.337;
    rail(p, X, toe, a - left, top, 0.519, 0.276, 1.125, roof);
    rail(p, X, toe - 0.274, a - left, top - 0.274, 0.583, 0.269, 1.095, pearl);
    rail(p, X, toe - 0.112, a - left, top - 0.112, 1.031, 0.386, 0.176, frost);
    rail(p, X, toe - 0.342, a - left, top - 0.342, 1.116, 0.069, 0.129, pearl);
    p.box(X, toe - 1.053, 0.522, 0.467, 0.835, 1.072, pearl);
    p.box(X, toe - 1.023, 0.586, 0.643, 0.148, 1.261, frost);
  }
  const length = rear - front;
  for (const [x, out, pitch] of [
    [left, 1, west],
    [right, -1, east],
  ]) {
    const edge = pivot(p, x - left, 0, -Math.PI / 2);
    const lo = pitch(x, front),
      hi = pitch(x, rear);
    rail(edge, -length - 0.643, hi - 0.329, 0.628, lo - 0.329, 0.362 * out, 0.628, 0.815, pearl);
    rail(edge, -length - 0.763, hi - 0.121, 0.725, lo - 0.121, 0.641 * out, 0.162, 0.426, zinc);
    rail(edge, -length - 0.803, hi - 0.209, 0.775, lo - 0.209, 0.776 * out, 0.167, 0.255, frost);
    for (const t of [0.026, -length + 0.152]) {
      edge.box(t, lo - 1.128, 0.274 * out, 0.374, 0.757, 0.862, pearl);
      edge.box(t, lo - 1.283, 0.333 * out, 0.481, 0.171, 0.989, frost);
    }
  }
  // Both curbs slope to the garden eave. The southern one lies
  // between the little vent stacks, closer to the ridge.
  for (const [x, y] of [
    [15.953, 12.479],
    [15.988, 20.697],
  ]) {
    const half = 1.617,
      z = front - y;
    for (const [pad, off, h, w, c] of [
      [0, 0.135, 0.278, 2.662, zinc],
      [0.099, 0.257, 0.167, 2.485, ink],
      [0.186, 0.342, 0.105, 2.317, metal],
      [0.253, 0.407, 0.092, 2.115, 0x54747f],
    ]) {
      const l = x - half + pad,
        r = x + half - pad;
      rail(p, l - left, east(l, y) + off, r - left, east(r, y) + off, z, h, w, c);
    }
  }
  for (const [x, y, h, pitch] of [
    [18.3, 4.97, 0.978, east],
    [18.613, 17.731, 0.826, east],
    [3.179, 21.509, 0.754, west],
  ]) {
    const z = front - y,
      level = pitch(x, y);
    p.column(x - left, level - 0.29, z, 0.43, h + 0.29, metal);
    p.column(x - left, level + h - 0.095, z, 0.559, 0.153, pearl);
    p.column(x - left, level + h + 0.032, z, 0.317, 0.06, ink);
  }
}

function door(f, p, x, y, glass) {
  p.box(x, y, 0.098, 3.535, 7.142, 0.224, pearl);
  p.box(x, y + 0.043, 0.221, 3.047, 6.84, 0.12, shadow);
  p.box(x, y + 0.097, 0.288, 2.844, 6.637, 0.062, plum);
  p.box(x, y + 6.936, 0.125, 3.854, 0.309, 0.294, frost);
  p.box(x, y + 0.018, 0.203, 3.283, 0.08, 0.468, stone);
  if (glass) light(f, p, x, y + 3.418, 2.191, 3.076, { z: 0.426, frame: plum, kind: 0, cols: 3, rows: 3, bar: 0.117 });
  if (!f.fine) return;
  for (const s of [-1, 1]) {
    const a = x + s * 0.632;
    p.box(x + s * 1.659, y + 0.057, 0.262, 0.212, 6.998, 0.124, frost);
    p.box(a, y + 0.381, 0.339, 1.076, 2.631, 0.074, shadow);
    p.box(a, y + 0.466, 0.387, 0.954, 2.492, 0.035, plum);
    if (!glass) p.box(a, y + 3.415, 0.331, 1.087, 2.989, 0.06, shadow);
  }
  p.box(x - 1.27, y + 2.71, 0.419, 0.127, 0.61, 0.108, ink);
  p.column(x - 1.266, y + 2.948, 0.546, 0.174, 0.166, brass);
}

function lamp(p, x, y) {
  p.box(x, y + 0.236, 0.117, 0.416, 0.961, 0.276, frost);
  p.box(x, y + 0.824, 0.373, 0.14, 0.144, 0.68, ink);
  p.box(x, y + 0.171, 0.636, 0.388, 0.582, 0.359, 0xf0d599);
  for (const a of [-0.195, 0.195]) p.box(x + a, y + 0.124, 0.772, 0.058, 0.671, 0.056, ink);
  p.box(x, y + 0.112, 0.636, 0.475, 0.112, 0.471, ink);
  p.box(x, y + 0.743, 0.636, 0.607, 0.162, 0.601, ink);
  p.column(x, y - 0.093, 0.633, 0.164, 0.224, ink);
}

function approach(f, p, x, y, width, length, riseCount, run) {
  const depth = length + (riseCount - 1) * run;
  const foot = ground(f, x, depth);
  p.box(x, foot - 0.584, length / 2, width, y - foot + 0.479, length, cedar);
  p.box(x, y - 0.131, length / 2, width + 0.099, 0.132, length + 0.088, tread);
  stair(p, x, length, width, run, y, foot, riseCount, cedar, tread);
  if (f.fine)
    for (let j = 0.369; j < length - 0.08; j += 0.369) p.box(x, y - 0.009, j, width + 0.046, 0.014, 0.019, cedar);
}

function facade(f, p) {
  bands(f, p, 28.58);
  roofwork(p);
  const x = 10.917 - left,
    y = 1.497;
  approach(f, p, x, y, 3.287, 2.454, 2, 1.017);
  door(f, p, x, y, true);
  lamp(p, x - 3.117, 5.441);
  pair(f, p, 10.862 - left, 14.504, 2.221, 3.931, 0.555);
  window(f, p, 10.884 - left, 28.027, 2.165, 2.391);
  p.apron(
    [
      [x - 1.712, 3.324],
      [x + 1.626, 3.324],
      [x + 1.833, 8.277],
      [x - 1.894, 8.28],
    ],
    0xc59678,
    false,
    "brick",
  );
}

function garden(f, p) {
  bands(f, p, 28.871);
  const x = 14.224 - front;
  window(f, p, 5.973 - front, 5.701, 2.303, 2.421);
  approach(f, p, x, 1.824, 3.732, 1.634, 3, 0.871);
  door(f, p, x, 1.824, false);
  lamp(p, x + 2.657, 6.637);
  for (const a of [10.479, 16.995, 20.537, 21.572]) {
    p.box(a - 0.032, 9.814, 0.249, 0.168, 0.433, 0.537, pearl);
    p.column(a - 0.031, 9.515, 0.449, 0.202, 0.456, frost);
  }
  window(f, p, 6.104 - front, 14.427, 2.266, 3.965);
  window(f, p, 11.728 - front, 14.391, 2.368, 3.977);
  pair(f, p, 23.158 - front, 14.584, 2.044, 3.751, 0.475);
  window(f, p, 11.853 - front, 23.096, 2.359, 4.841);
  window(f, p, 21.921 - front, 23.176, 2.192, 4.838);
  p.apron(
    [
      [x - 1.887, 3.249],
      [x + 1.868, 3.249],
      [x + 1.785, 4.413],
      [x - 1.926, 4.443],
    ],
    0xb47e65,
    false,
    "brick",
  );
  // Fan cabinet just beyond the first white corner post.
  p.box(1.756, -0.373, 2.014, 3.481, 0.872, 3.021, stone);
  p.box(1.756, 0.499, 2.021, 2.913, 2.817, 2.658, metal);
  p.box(1.756, 3.23, 2.021, 3.034, 0.134, 2.777, zinc);
  p.column(1.756, 3.339, 2.021, 2.383, 0.067, ink);
  if (f.fine) {
    for (let i = 0; i < 9; i++) p.box(1.756, 0.873 + 0.225 * i, 3.359, 2.488, 0.136, 0.038, zinc);
    for (let i = 0; i < 6; i++) p.box(1.756, 3.388, 2.021, 2.408, 0.045, 0.048, metal, 0, (i * Math.PI) / 6);
    p.column(1.756, 3.396, 2.021, 0.512, 0.084, zinc);
  }
}
function drive(f, p) {
  bands(f, p, 28.715);
  window(f, p, rear - 5.81, 5.088, 2.557, 4.337);
  window(f, p, rear - 24.023, 16.461, 2.114, 2.778);
  for (const x of [10.616, 20.627]) window(f, p, rear - x, 25.185, 2.145, 2.573);
  p.column(f.w - 0.726, 1.006, 0.231, 0.25, 27.503, pearl);
  p.column(0.942, 1.035, 0.218, 0.251, 27.305, pearl);
}

// At each return the horizontal white board is continuous. Behind it
// the scan falls to the walking surface. Draw a thin parapet there.
function parapet(p, x, width, y, top, depth) {
  p.box(x, y - 0.063, depth, width, top - y - 0.067, 0.314, blue);
  p.box(x, top - 0.189, depth, width + 0.118, 0.13, 0.439, pearl);
  p.box(x, top - 0.091, depth, width + 0.165, 0.111, 0.516, frost);
  for (const a of [x - width / 2 + 0.117, x + width / 2 - 0.117])
    p.box(a, y - 0.123, depth, 0.296, top - y + 0.033, 0.356, pearl);
}
function terraces(f, p) {
  const width = deckRight - deckLeft;
  // Looking toward the house from the lower garden, x increases
  // toward the drive. The two returns have different lengths.
  const x = deckRight - 10.397;
  bands(f, p, deck);
  door(f, p, x, 2.379, false);
  approach(f, p, x, 2.379, 4.939, 2.172, 4, 0.899);
  for (const [depth, h, top, length] of [
    [0, deck, 15.319, lower - upper],
    [upper - lower, walk, 23.819, upper - rear],
  ]) {
    parapet(p, width / 2, width, h, top, depth - 0.143);
    for (const end of [0.162, width - 0.162])
      parapet(pivot(p, end, depth, Math.PI / 2), length / 2, length, h, top, 0);
  }
}

export function drawElmGable(f, p) {
  if (f.front) facade(f, p);
  else if (facing(f, 294.46)) {
    if (f.base > 20) {
      const a = ridge(rear),
        base = f.base;
      rake(
        pivot(p, deckRight - right, 0, 0),
        right - left,
        right - a,
        east(right, rear) - base,
        west(a, rear) - base,
        west(left, rear) - base,
        frost,
        pearl,
        0.549,
        0.615,
      );
    } else if (f.w > 16) {
      if (f.base === 0) terraces(f, p);
      else bands(f, p, walk - deck);
    } else bands(f, p, 28.553);
  } else if (f.w > 24) {
    if (facing(f, 24.46)) garden(f, p);
    else drive(f, p);
  } else if (f.w > 5) {
    const gardenSide = facing(f, 24.46);
    bands(f, p, deck, gardenSide ? "start" : undefined);
    if (gardenSide) {
      // The left sash straddles the split in this wall below the two
      // terrace levels. Both frames are backed by the same flat face.
      pair({ ...f, w: lower - rear }, pivot(p, rear - upper, 0, 0), 30.521 - rear, 2.734, 2.267, 4.789, 0.472);
    } else window(f, p, lower - 32.055, 3.027, 2.562, 4.291);
  } else bands(f, p, walk, facing(f, 24.46) ? "end" : undefined);
  return true;
}
