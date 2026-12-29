// Riverside Boat Club, 769 Memorial Drive. The 2010 City solid fixes the
// walls, eaves and roof. The porch, stair, doors, racks and trim follow
// photographs taken on December 26, 2026, and their dimensions are
// estimates. Sources and limits are in walk/DISTRICT-RIVERSIDE.md.

import { photoDetails } from "./district-riverside-photos.mjs";
import { float, gangway } from "./riverside-landing.mjs";
import { archedBoard, porchBoard, schoolBoards } from "./district-riverside-signs.mjs";

export const studies = {
  3751: {
    id: "721-2",
    name: "Riverside Boat Club",
    photoDetails,
    // The City lists this building at 769. Its park parcel uses 719.
    address: "769 Memorial Dr",
    kind: "shingle",
    tone: 0xa7b5c4,
    use: "civic",
    floors: 2,
    blank: true,
    // The entrance faces Memorial Drive.
    bearing: 99,
    frontWidth: 53,
    minH: 4.5,
    section: true,
    upper: true,
    roof: 0x8b8272,
  },
};

const white = 0xf1f2ee,
  shade = 0xd3d8da,
  navy = 0x27364d,
  dark = 0x20262c,
  timber = 0xa59d8f,
  plank = 0x8a8276,
  pile = 0x5b554b,
  steel = 0x858b8e,
  alloy = 0xb9c0c4,
  tread = 0x6f7478,
  red = 0xb3262c,
  blue = 0x243a6b,
  cover = 0xc9cbc6,
  yellow = 0xe4b42c,
  roller = 0x8d9296,
  shingle = 0xa7b5c4,
  weathered = 0x99958c,
  wood = 0x8c5a3a,
  porchRoof = 0x8d898c,
  concrete = 0x8f8b82,
  brick = 0x8c4a3d,
  bronze = 0x6d5c50,
  bark = 0x5c5248,
  pad = 0x5c9cc4,
  stones = 0xa9a294,
  earth = 0x8a745a;
// Heights above the building's base, in feet. The base is the street side.
const deck = 2.4,
  balcony = 15.7,
  soffit = 26.1;
// The river lies 4.5 ft below the bank. Terrain puts the bank below the base.
const freeboard = -3.45;
const grade = (f, x, z) => Math.min(0, f.rise?.(x, z) ?? 0);
// The porch depth is the measured setback of the river wall.
export const porchDepth = 10.65;
// Distances from the north end of the porch, looking from the river.
export const posts = [0.4, 13.2, 21.2, 30.6, 38.4, 51.7];
// One ramp for each of the four boat bays.
export const ramps = [
  [9.2, 7.4],
  [25.9, 8.2],
  [43.1, 9],
  [61.6, 9],
];
// Trees near the boathouse that the City inventory omits, placed from the
// photographs. Positions are [east, north, trunk inches, habit].
export const grove = [
  [-968, -7314, 4, "cone"],
  [-964, -7317, 4, "cone"],
  [-1006, -7332, 17, "airy"],
  [-1022, -7198, 20, "spreading"],
  // The leaning tree at the water beside the drawbridge.
  [-1044, -7200, 30, "vase"],
  [-1012, -7122, 19, "spreading"],
  [-1000, -7150, 15, "airy"],
  [-985, -7128, 22, "spreading"],
];
export function boathouseGrove(flora, x, y, overlap = 0) {
  for (const [east, north, size, habit] of grove) {
    const away = Math.hypot(east - x, north - y);
    // Changing a tree's branching pattern is visible across the water.
    if (away < 520 + overlap) flora.tree(east, -north, size, !overlap && away > 330, habit);
  }
}
export const dock = float;
const bays = [
  [9.2, 7.9],
  [26.2, 8.4],
  [43.2, 7.2],
];
// Terrain deepens upright parts that start at or below the street grade, so
// doorsteps reach a slope. A tiny tilt keeps rack arms and other hanging parts
// on the low bank at their drawn size.
const hanging = (p) => ({ ...p, box: (x, y, z, w, h, d, color, tilt = 0, turn = 0) => p.box(x, y, z, w, h, d, color, tilt || 1e-4, turn) });
const near = (f) => f.dist < (f.mobile ? 170 : 300);

// Double-hung sash with a grid of small panes. z is the wall plane.
function sash(f, p, x, sill, w, h, z = 0) {
  p.box(x, sill - 0.32, z + 0.16, w + 0.95, 0.32, 0.5, white);
  p.box(x, sill + h, z + 0.12, w + 0.9, 0.46, 0.36, white);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.2), sill, z + 0.12, 0.4, h, 0.32, white);
  p.glass(x, sill, z + 0.08, w, h, 1);
  p.box(x, sill + h / 2 - 0.09, z + 0.13, w, 0.18, 0.16, white);
  if (!f.fine) return;
  for (const s of [-1, 1]) p.box(x + (s * w) / 6, sill, z + 0.11, 0.08, h, 0.1, white);
  for (const k of [0.25, 0.75]) p.box(x, sill + h * k - 0.04, z + 0.11, w, 0.08, 0.1, white);
}

// A run of white balusters along the wall, or across it when turned.
function rail(f, p, a, b, y, z) {
  const w = b - a,
    x = (a + b) / 2;
  p.box(x, y + 2.95, z, w, 0.18, 0.34, white);
  p.box(x, y + 0.32, z, w, 0.16, 0.2, white);
  const step = near(f) ? 0.46 : 1.4,
    n = Math.max(1, Math.round(w / step));
  for (let i = 1; i < n; i++) p.box(a + (w * i) / n, y + 0.4, z, 0.13, 2.6, 0.13, white);
}
function crossRail(f, p, x, y, from, to) {
  const d = to - from,
    z = (from + to) / 2;
  p.box(x, y + 2.95, z, 0.34, 0.18, d, white);
  p.box(x, y + 0.32, z, 0.2, 0.16, d, white);
  const n = Math.max(1, Math.round(d / (near(f) ? 0.46 : 1.4)));
  for (let i = 1; i < n; i++) p.box(x, y + 0.4, from + (d * i) / n, 0.13, 2.6, 0.13, white);
}

function cornerBoards(p, w, base, top) {
  for (const x of [0.32, w - 0.32]) p.box(x, base, 0.06, 0.66, top - base, 0.2, white);
}
function eave(p, w, h) {
  p.box(w / 2, h - 1.05, 0.14, w + 0.3, 1.05, 0.36, white);
  p.box(w / 2, h - 0.34, 0.5, w + 1, 0.34, 1.05, white);
}

function shutter(f, p, x, w, h, z, y) {
  p.box(x, y, z + 0.1, w, h, 0.24, navy);
  for (const s of [-1, 1]) p.box(x + s * (w / 2 + 0.24), y, z + 0.16, 0.48, h + 0.48, 0.38, white);
  p.box(x, y + h, z + 0.16, w, 0.48, 0.38, white);
  if (near(f)) for (let k = 1; k < h / 0.55; k++) p.box(x, y + k * 0.55, z + 0.23, w, 0.06, 0.05, 0x3a4a66);
}

function lamp(p, x, y, z) {
  p.box(x, y + 0.75, z + 0.55, 0.1, 0.1, 1.1, white);
  p.column(x, y, z + 1.05, 0.95, 0.5, white);
  p.column(x, y + 0.5, z + 1.05, 0.4, 0.3, white);
  p.column(x, y - 0.1, z + 1.05, 1.3, 0.14, white);
}

function launch(p, x, z, bank) {
  // A flat catamaran coaching launch lying alongside the float.
  for (const s of [-1, 1]) {
    p.box(x, bank - 4.75, z + s * 1.9, 19, 1.15, 1.1, white);
    p.box(x, bank - 4.72, z + s * 1.9, 19.1, 0.28, 1.14, 0xa8794a);
    p.box(x + 9.9, bank - 4.2, z + s * 1.9, 1.9, 0.62, 0.9, white, 0.32);
  }
  p.box(x, bank - 3.72, z, 17, 0.24, 4.7, shade);
  p.box(x - 2.4, bank - 3.48, z, 1.7, 2.6, 2, white);
  p.box(x - 1.45, bank - 1.5, z, 0.14, 0.95, 1.7, 0xb7c5cc, 0.3);
  p.box(x - 5.4, bank - 3.48, z, 1.9, 1.35, 3, 0x50565a);
  p.box(x - 9.5, bank - 4.4, z, 1.1, 2.6, 0.95, 0x72797d);
}

// A covered racing shell, broad amidships and fine at both ends.
const solid = (p) => p.object ?? p.form;
// Covered shells, open skiffs and their supports. Sections are joined into one
// tapered skin near the camera and a plain box farther away.
function hull(f, p, x, y, z, length, tone, tip, { r = 0.95, across = false, skiff = false } = {}) {
  if (!near(f)) {
    p.box(x, y, z, across ? 1.6 * r : length * 0.8, 1.5 * r, across ? length * 0.8 : 1.6 * r, tone);
    return;
  }
  const ring = skiff
      ? [[-1, 0.3], [-0.72, 0], [0.72, 0], [1, 0.3], [1, 0.62], [-1, 0.62]]
      : [[-0.62, 0.16], [0, 0], [0.62, 0.16], [1, 0.85], [0.6, 1.5], [0, 1.72], [-0.6, 1.5], [-1, 0.85]],
    cuts = skiff ? [0, 0.3, 0.6, 0.82, 0.94, 1] : [0, 0.05, 0.16, 0.34, 0.5, 0.66, 0.84, 0.95, 1];
  const size = (t) => (skiff ? (t < 0.55 ? 1 : Math.max(0.06, 1 - ((t - 0.55) / 0.45) ** 1.8)) : 0.16 + 0.84 * Math.sin(Math.PI * t) ** 0.55);
  const at = (t, [a, b]) => {
    const s = size(t),
      along = (t - 0.5) * length,
      side = a * r * s,
      up = y + r * (skiff ? b + (1 - s) * 0.35 : 0.86 + (b - 0.86) * s);
    return across ? [x + side, up, along] : [x + along, up, side];
  };
  for (let i = 1; i < cuts.length; i++)
    for (let k = 0; k < ring.length; k++) {
      const a = ring[k],
        b = ring[(k + 1) % ring.length],
        quad = [at(cuts[i - 1], a), at(cuts[i], a), at(cuts[i], b), at(cuts[i - 1], b)];
      const flat = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]);
      solid(p)(quad, z, !skiff && i === cuts.length - 1 ? tip : tone, flat ? "plan" : across ? "side" : "wall");
    }
}
// Two posts carry long arms on both sides, over a rail with a foot at each end.
function rack(f, p, x, z, tone, { tiers = 5, pads } = {}) {
  const g = grade(f, x, z),
    reach = 4.6,
    top = 1 + tiers * 1.62;
  for (const s of [-1, 1]) {
    p.box(x, g, z + s * 1.75, 0.36, top, 0.36, tone);
    p.box(x, g, z + s * (reach - 0.3), 4.2, 0.34, 0.36, tone);
  }
  p.box(x, g + 0.05, z, 0.34, 0.34, 2 * reach, tone);
  for (let k = 0; k < tiers; k++) {
    const y = g + 1.35 + k * 1.62;
    p.box(x + 0.05, y, z, 0.24, 0.24, 2 * reach, tone);
    if (pads && near(f)) for (const s of [-1, 1]) p.box(x + 0.05, y - 0.04, z + s * (reach - 1.1), 0.36, 0.34, 1.6, pads);
  }
}
// A folding trestle: two splayed frames and light rails for one shell each.
function trestle(f, p, x, z) {
  const g = grade(f, x, z);
  for (const side of [-1.1, 1.1]) {
    for (const s of [-1, 1]) p.box(x + s * 1.35, g, z + side, 0.2, 7.9, 0.2, bronze, s * 0.34);
    for (const k of [2, 4.4]) p.box(x, g + k, z + side, 5.4 - k * 0.55, 0.16, 0.16, bronze);
  }
  for (const [s, y] of [[-1, 2], [1, 2], [-1, 4.4], [1, 4.4]]) p.box(x + s * (2.7 - y * 0.27), g + y, z, 0.3, 0.3, 3, pad);
}
function hoop(p, x, g, z, r, tall) {
  for (const s of [-1, 1]) p.box(x + s * r, g, z, 0.19, tall - r, 0.19, alloy);
  // Five short pieces carry the bend from one leg to the other.
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) * Math.PI) / 5;
    p.box(x - Math.cos(a) * r * 0.96, g + tall - r + Math.sin(a) * r * 0.96 - 0.1, z, r * 0.68, 0.19, 0.19, alloy, Math.PI / 2 - a);
  }
}
function shed(f, p, x) {
  const g = grade(f, x, 2),
    tone = 0xc3ccd4;
  p.box(x, g, 1.9, 8, 6.9, 3.6, tone);
  // A single slope sheds water away from the wall.
  const roof = (z, y) => [[x - 4.4, y, z], [x + 4.4, y, z]];
  solid(p)([...roof(0, g + 8.3), ...roof(4.3, g + 7).reverse()], 0, 0x77756f, "plan");
  solid(p)([[x - 4.4, g + 6.7], [x + 4.4, g + 6.7], [x + 4.4, g + 7], [x - 4.4, g + 7]], 4.3, white);
  for (const s of [-1, 1]) solid(p)([[x + s * 4, g + 6.8, 0.1], [x + s * 4, g + 8.2, 0.1], [x + s * 4, g + 7, 3.7], [x + s * 4, g + 6.8, 3.7]], 0, tone, "side");
  if (!near(f)) return;
  for (let k = 1; k < 12; k++) for (const s of [-1, 1]) p.box(x + s * 4.03, g + k * 0.58, 1.9, 0.08, 0.05, 3.5, roller);
  for (const s of [-1, 1]) {
    p.box(x + s * 3.8, g, 3.75, 0.42, 6.8, 0.14, white);
    p.box(x + s * 1.7, g + 0.5, 3.76, 3.3, 6, 0.12, 0xb9c4d0);
    for (const y of [1.2, 3.6, 5.9]) p.box(x + s * 1.7, g + y, 3.85, 3.2, 0.3, 0.06, white);
    p.box(x + s * 1.7, g + 2.4, 3.85, 3.6, 0.26, 0.06, white, s * 0.62);
  }
  p.box(x, g + 0.5, 3.86, 0.08, 6, 0.06, dark);
}
function yard(f, pen) {
  const p = hanging(pen),
    { w } = f;
  p.box(w / 2 + 6, 0, 0.14, w - 12, 1.2, 0.3, white);
  shed(f, p, w - 9);
  shed(f, p, 14);
  // Oars stand upright against the wall between the two sheds.
  const at = 27,
    g = grade(f, at, 1);
  p.box(at, g + 8.6, 0.9, 8.4, 0.3, 0.4, red);
  for (const s of [-1, 1]) p.box(at + s * 4, g, 0.9, 0.3, 9, 0.3, red);
  for (let i = 0; i < (near(f) ? 20 : 6); i++) {
    const x = at - 3.7 + i * (near(f) ? 0.39 : 1.4),
      up = 12.6 + ((i * 7) % 5) * 0.22;
    p.box(x, g, 0.55, 0.14, up, 0.14, dark);
    p.box(x, g + up - 3.3, 0.56, 0.24, 0.5, 0.18, 0xb9cf3a);
    p.box(x, g, 0.7, 0.34, 1.7, 0.1, i % 3 ? white : yellow);
  }
  if (near(f)) for (let i = 0; i < 8; i++) hoop(p, w - 35 + i * 2.5, grade(f, w - 35 + i * 2.5, 2), 2, 0.85, 2.9);
  // Red racks with covered eights and fours beside the wall.
  for (const x of [22, 28, 41, 47]) rack(f, p, x, 15, red);
  for (const [x, tier, z, length] of [[33, 1, 18.2, 46], [35, 1, 11.8, 44], [36, 2, 11.8, 46]])
    hull(f, p, x, grade(f, 28, 15) + 1.6 + tier * 1.62, z, length, cover, tier === 1 && z > 15 ? white : red);
  // Blue racks beyond them hold two shells in pale blue covers.
  for (const x of [24, 38]) rack(f, p, x, 34, blue);
  for (const tier of [1, 2]) hull(f, p, 31, grade(f, 31, 34) + 1.6 + tier * 1.62, 31, 34, 0x8fb0c4, 0x8fb0c4, { r: 0.6 });
  rack(f, p, 53, 30, blue);
  // Three more red racks stand toward the park, one of them empty.
  for (const x of [25, 37]) rack(f, p, x, 50, red);
  hull(f, p, 32, grade(f, 37, 50) + 1.6 + 4 * 1.62, 51, 32, yellow, red, { r: 0.72 });
  rack(f, p, 58, 46, red);
  p.box(58, grade(f, 58, 46) + 0.3, 47, 3.6, 0.5, 2.6, cover);
  // A timber edge holds the gravel along the wall.
  for (let x = 24; x < 66; x += 10) p.box(x + 5, grade(f, x + 5, 6.4), 6.4, 9.9, 0.42, 0.5, 0xa08f6f);
  pen.gravel?.([[17, 0, 21], [50, 0, 21], [60, 0, 10], [72.5, 0, 9]], stones, [true, false, false, true]);
  pen.gravel?.([[72.5, -19, 9], [78, -19, 18], [92, -17, 24]], stones, [false, true, true, true]);
  // Bare ground under the racks, where boats are carried across the grass.
  for (const patch of [[[18, 29, 38], [46, 28, 39]], [[20, 45, 55], [42, 45, 55]], [[52, 40, 52], [65, 41, 51]], [[62, 12, 26], [84, 20, 40]]]) pen.gravel?.(patch, earth);
}

function launchRamp(f, p, x, w, bank) {
  const dockTop = bank + freeboard,
    run = dock.near + 2,
    drop = deck - dockTop,
    slope = Math.atan2(drop, run),
    length = Math.hypot(run, drop),
    mid = (deck + dockTop) / 2;
  const sloped = (at, y, width, thick, tone) =>
    p.box(at, mid + y - thick / 2, run / 2, length, thick, width, tone, -slope, -Math.PI / 2);
  sloped(x, -0.12, w, 0.24, timber);
  for (const s of [-1, 1]) sloped(x + (s * w) / 2, -0.06, 0.2, 1.15, 0x8b8e90);
  if (near(f)) {
    const n = Math.round(length / 0.95);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      p.box(x, deck - drop * k - 0.01, run * k, w - 0.2, 0.05, 0.09, plank);
    }
  }
  for (const s of [-1, 1]) p.box(x + s * (w / 2 - 0.6), bank - 3, 5, 0.7, deck - (drop * 5) / run - 0.6 - bank + 3, 0.7, pile);
  p.box(x, dockTop, run + 1, w + 4.4, 0.8, 3, weathered);
}

// The short drawbridge, lowered from a timber approach on the bank to the float.
// Its frame shows along both sides and under the boards.
function drawbridge(f, p, rise) {
  const { x, wide, line } = gangway, tan = 0x9c8a68;
  const slab = ([a, p0], [b, q0], y, at, w, thick, tone) => {
    const run = b - a, drop = p0 - q0;
    p.box(at, (p0 + q0) / 2 + rise + y - thick / 2, (a + b) / 2, Math.hypot(run, drop), thick, w, tone, -Math.atan2(drop, run), -Math.PI / 2);
  };
  line.slice(1).forEach((end, i) => {
    const start = line[i], n = i ? 13 : 15;
    slab(start, end, 0, x, wide - 0.3, 0.16, i ? 0xb3b3ae : timber);
    for (const s of [-1, 1]) slab(start, end, 0.1, x + s * (wide / 2 - 0.08), 0.24, 0.62, i ? tan : weathered);
    if (!f.fine) return;
    for (let k = 1; k < n; k++) {
      const t = k / n, y = start[1] + (end[1] - start[1]) * t;
      p.box(x, y + rise - 0.02, start[0] + (end[0] - start[0]) * t, wide - 0.5, 0.05, i ? 0.06 : 0.1, i ? 0x6f6a5e : plank);
    }
    for (let k = 0; k < 4; k++) slab(start, end, -0.16, x + (k / 3 - 0.5) * (wide - 1.4), 0.2, 0.34, tan);
  });
  // Two posts in the shallows carry the hinge, and a short sill the bank end.
  const [z, y] = line[1];
  for (const s of [-1, 1]) p.box(x + s * 3, y + rise - 4.6, z, 0.5, 4.5, 0.5, pile);
  p.box(x, y + rise - 0.75, z, wide, 0.4, 0.5, pile);
}

function landing(f, p, bank) {
  const { from, to, near: a, far: b } = dock,
    l = to - from,
    x = (from + to) / 2,
    z = (a + b) / 2,
    dockTop = bank + freeboard;
  p.box(x, dockTop - 0.95, z, l, 0.95, b - a, 0xa8a49b);
  p.box(x, dockTop - 0.5, b + 0.08, l, 0.44, 0.2, 0x8f8778);
  const n = Math.round(l / 14);
  if (near(f)) for (let i = 1; i < n; i++) p.box(from + (l * i) / n, dockTop, z, 0.16, 0.04, b - a, plank);
  if (near(f)) drawbridge(f, hanging(p), dockTop - float.top);
  for (const s of [-26, 17, 70]) p.column(s, bank - 7, a - 0.6, 0.95, 8.2, 0x3d443a);
  // The coaching launches lie inside the float, which leaves its long edge to the crews.
  launch(p, 92, a - 3.4, bank);
  launch(p, 124, a - 3.4, bank);
}

function porch(f, p) {
  const z = -porchDepth,
    { w, h } = f;
  const bank = grade(f, w / 2, 2);
  // The south wing shares the lower deck.
  const end = 72;
  p.box(end / 2, deck - 0.24, z / 2, end, 0.24, porchDepth, timber);
  p.box(end / 2, deck - 0.8, -0.12, end, 0.7, 0.3, weathered);
  // White siding closes the north end below the deck.
  p.box(0.12, bank - 1, z / 2, 0.24, deck - bank + 0.7, porchDepth - 0.6, 0xbcc6cf);
  if (near(f)) for (let y = deck - 1.4; y > bank; y -= 0.6) p.box(-0.02, y, z / 2, 0.08, 0.05, porchDepth - 0.6, 0x97a3ae);
  p.box(0.08, deck - 0.9, z / 2, 0.36, 0.9, porchDepth, white);
  for (let i = 0; i <= 8; i++)
    for (const q of [-0.8, -5.4, -9.8]) p.box(0.5 + (i * (end - 1)) / 8, bank - 1, q, 0.75, deck - bank + 0.7, 0.75, pile);
  const gaps = [
    [0.7, 5.2],
    [13.4, 21.2],
    [30.6, 38.2],
    [48.1, 57.2],
    [66.5, 71.6],
  ];
  for (const [a, b] of gaps) {
    rail(f, p, a, b, deck, -0.3);
    p.box((a + b) / 2, deck - 2.1, -0.24, b - a, 0.14, 0.12, shade);
    if (!near(f)) continue;
    for (let x = a + 0.5; x < b - 0.3; x += 0.62)
      for (const s of [-1, 1]) p.box(x, deck - 1.58, -0.22 + s * 0.03, 1.5, 0.09, 0.05, shade, (s * Math.PI) / 4);
  }
  for (const x of [5.4, 48, 57.4, 66.3, 71.8]) p.box(x, deck, -0.3, 0.55, 3.8, 0.55, x > 50 ? 0x94755a : white);
  // The north end has a rail and a middle post.
  crossRail(f, p, 0.4, deck, z, -0.3);
  p.box(0.4, deck, -5.4, 0.6, balcony - 1 - deck, 0.6, white);
  crossRail(f, p, 71.8, deck, z, -0.3);
  // Upper gallery and its six posts.
  p.box(w / 2, balcony - 0.3, z / 2, w, 0.3, porchDepth, 0xc7cdd0);
  p.box(w / 2, balcony - 0.85, -0.12, w + 0.2, 0.85, 0.34, white);
  for (const x of [0.12, w - 0.12]) p.box(x, balcony - 1, z / 2, 0.3, 1, porchDepth, white);
  for (const x of posts) {
    p.box(x, deck, -0.36, 0.66, soffit - deck, 0.66, white);
    // Thicker bases rise just above each rail.
    for (const floor of [deck, balcony]) p.box(x, floor, -0.36, 0.92, 3.7, 0.92, white);
  }
  for (let i = 1; i < posts.length; i++) rail(f, p, posts[i - 1] + 0.36, posts[i] - 0.36, balcony, -0.36);
  crossRail(f, p, w - 0.4, balcony, z, -0.7);
  crossRail(f, p, 0.4, balcony, z + 5.8, -0.7);
  p.box(w / 2, soffit, z / 2, w, 0.14, porchDepth, 0xdfe4e6);
  p.box(w / 2, soffit, 0.1, w + 0.7, h - soffit, 0.5, white);
  for (const x of [0, w]) p.box(x, soffit, z / 2, 0.4, h - soffit, porchDepth, white);
  // Boat bays and doors in the recessed wall.
  for (const [x, size] of bays) shutter(f, p, x, size, 8.5, z, deck);
  // The side door shares the second bay's frame.
  p.box(20.7, deck, z + 0.14, 2.3, 8.3, 0.2, 0xdfe5ea);
  p.box(21.5, deck + 3.1, z + 0.3, 0.28, 0.2, 0.2, dark);
  // Shingled closets fill the porch between two pairs of posts.
  for (const [a, b] of [
    [13.7, 18.5],
    [31.2, 38],
  ]) {
    const mid = (a + b) / 2,
      top = balcony - 0.85 - deck;
    p.box(mid, deck, (z - 1.6) / 2, b - a, top, -z - 1.6, shingle);
    if (near(f)) for (let k = 1; k < top / 0.55; k++) p.box(mid, deck + k * 0.55, -1.58, b - a, 0.045, 0.06, 0x8d9cac);
    for (const x of [a, b]) p.box(x, deck, -1.56, 0.45, top, 0.14, white);
  }
  sash(f, p, 13.4, balcony + 3.3, 3.2, 6, z);
  sash(f, p, 39.2, balcony + 3.3, 3.2, 6, z);
  // Wooden doors fold back on both sides of the gallery entrance.
  p.box(26.3, balcony, z + 0.12, 4.6, 8.7, 0.2, dark);
  p.box(26.3, balcony + 8.7, z + 0.16, 9, 0.4, 0.36, white);
  for (const s of [-1, 1]) {
    p.box(26.3 + s * 3.3, balcony + 0.1, z + 0.4, 1.9, 8.5, 0.18, wood);
    if (near(f)) for (const k of [0.5, 4.6]) p.box(26.3 + s * 3.3, balcony + k, z + 0.5, 1.3, 3.5, 0.05, 0x9c6a47);
  }
  p.column(26.6, balcony + 8.2, z + 2, 0.75, 0.7, 0xf4f1e6);
  // A shingled store stands across the joint between the house and wing.
  p.box(52.4, deck, -3.4, 8.4, 6.9, 3.4, shingle);
  if (near(f)) for (let k = 1; k < 12; k++) p.box(52.4, deck + k * 0.55, -1.68, 8.4, 0.045, 0.05, 0x8d9cac);
  for (const s of [-1, 1]) p.box(52.4 + s * 4.1, deck, -1.68, 0.35, 6.9, 0.12, white);
  p.box(52.4, deck + 6.5, -1.66, 8.5, 0.42, 0.16, white);
  p.box(52.2, deck + 6.95, -3.3, 9.3, 0.3, 4.4, 0x56524e, 0.02);
  // A small cream cupboard with a dark roof stands at the south rail.
  p.box(69.8, deck, -1.9, 3.4, 5.2, 2, 0xd6cba8);
  p.box(69.8, deck + 5.2, -1.8, 4.3, 0.8, 2.8, 0x5d5650);
  porchBoard(p, 25.9, balcony + 0.05, 0.12, { fine: f.fine, near: near(f) });
  // Hanging baskets of white flowers.
  for (const x of [21.2, 30.6, 38.4]) {
    p.column(x, balcony + 3.8, 0.55, 1.3, 0.75, 0x4b3426);
    if (!near(f)) p.box(x, balcony + 4.5, 0.55, 2.2, 0.7, 1, 0xdfe6e2);
    else
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          r = 1.15 * Math.sqrt(i / 26);
        p.box(x + r * Math.cos(a), balcony + 4.35 + 0.65 * (1 - (r / 1.2) ** 2), 0.55 + 0.6 * r * Math.sin(a), 0.36, 0.3, 0.36, i % 4 ? 0xf2f5f3 : 0x6b8550, a);
      }
  }
  // Floodlights under the eave.
  for (const x of [2.9, 26.3, 49.5]) p.box(x, soffit - 0.35, 0.3, 1.2, 0.5, 0.6, 0xe3e8e8);
  // The pennant hangs from a pole that leans out over the south end.
  p.box(53.1, balcony + 4.4, 0.55, 12, 0.18, 0.18, 0x3b3e42, 0.82);
  p.form([[52.8, 3.8], [56.3, 7.8], [57, 3.3], [57.1, -0.4], [55.9, -1.6], [56.1, 1.4]].map(([x, y]) => [x, balcony + y]), 0.66, 0xc0e4f6);
  // The lower roof over the porch is plain gray and follows the City roof.
  const lip = 27.2 + 0.13,
    crown = 29.85 + 0.13;
  p.form([[-0.4, lip, 0.4], [w + 0.4, lip, 0.4], [w - 10.2, crown, -10.9], [10.2, crown, -10.9]], 0, porchRoof, "plan");
  p.form([[-0.4, lip, 0.4], [10.2, crown, -10.9], [-0.4, lip, -10.6]], 0, porchRoof, "plan");
  p.form([[w + 0.4, lip, 0.4], [w + 0.4, lip, -10.6], [w - 10.2, crown, -10.9]], 0, porchRoof, "plan");
  for (const [x, size] of ramps) launchRamp(f, p, x, size, bank);
  landing(f, p, bank);
}

function entrance(f, p) {
  const x = 28,
    level = 2.4,
    depth = 5.2,
    width = 10;
  p.box(x, level - 0.16, depth / 2 + 0.05, width + 0.3, 0.16, depth + 0.1, tread);
  p.box(x, 0, depth - 0.1, width, level - 0.16, 0.12, white);
  for (const s of [-1, 1]) {
    // Lattice below the landing.
    p.box(x + (s * width) / 2, 0.1, depth / 2, 0.12, level - 0.3, depth, shade);
    if (near(f)) for (let k = 1; k < 12; k++) p.box(x + s * (width / 2 + 0.05), 0.35, (k * depth) / 12, 0.05, level - 0.75, 0.1, 0x8a9094);
  }
  // Five risers. Gray treads overhang white risers.
  const steps = 4,
    going = 1.05,
    rise = level / (steps + 1),
    reach = steps * going;
  for (let i = 0; i < steps; i++) {
    const z = depth + going * (i + 0.5),
      top = level - rise * (i + 1);
    p.box(x, -0.3, z, width, top + 0.16, going, white);
    p.box(x, top - 0.14, z + 0.06, width + 0.3, 0.14, going + 0.1, tread);
  }
  const foot = depth + reach - 0.55;
  for (const s of [-1, 1]) {
    const edge = x + s * (width / 2 - 0.35);
    // Square posts with caps at the wall, the landing and the bottom step.
    for (const [z, y, size, tall] of [
      [0.5, level, 0.55, 3.5],
      [depth - 0.4, level, 0.68, 3.9],
      [foot, rise, 0.78, 3.9],
    ]) {
      p.box(edge, y, z, size, tall, size, white);
      p.box(edge, y + tall, z, size + 0.24, 0.14, size + 0.24, white);
      p.box(edge, y, z, size + 0.12, 0.7, size + 0.12, white);
    }
    crossRail(f, p, edge, level, 0.7, depth - 0.7);
    const from = depth - 0.1,
      run = foot - from,
      drop = level - rise,
      angle = Math.atan2(drop, run),
      length = Math.hypot(run, drop);
    for (const y of [0.45, 3]) p.box(edge, rise + drop / 2 + y, from + run / 2, length, 0.18, 0.26, white, -angle, -Math.PI / 2);
    if (near(f)) for (let i = 1; i < 9; i++) p.box(edge, level - (drop * i) / 9 + 0.5, from + (run * i) / 9, 0.13, 2.6, 0.13, white);
    // A white pipe handrail inside each rail turns back below the last post.
    const pipe = edge - s * 0.62,
      a = [depth - 1.1, level + 2.95],
      b = [depth + reach + 0.1, rise + 2.3],
      slope = Math.atan2(a[1] - b[1], b[0] - a[0]);
    p.box(pipe, (a[1] + b[1]) / 2 - 0.07, (a[0] + b[0]) / 2, Math.hypot(b[0] - a[0], a[1] - b[1]), 0.14, 0.14, white, -slope, -Math.PI / 2);
    p.box(pipe, level, a[0], 0.14, 2.95, 0.14, white);
    for (const y of [b[1] - 0.07, b[1] - 1.1]) p.box(pipe, y, b[0] + 0.4, 0.14, 0.14, 0.9, white);
    p.box(pipe, b[1] - 1.1, b[0] + 0.85, 0.14, 1.17, 0.14, white);
    // Potted plants on the steps.
    if (near(f)) {
      p.column(edge - s * 1.1, rise * 2, foot - 0.9, 0.55, 0.55, dark);
      for (let i = 0; i < 7; i++) p.box(edge - s * 1.1 + 0.2 * Math.cos(i * 2.4), rise * 2 + 0.5, foot - 0.9 + 0.2 * Math.sin(i * 2.4), 0.1, 0.4 + (i % 3) * 0.12, 0.1, 0x66743f, (i - 3) * 0.12);
    }
  }
  // Paired black doors, each with a grid of eight small panes at the top.
  for (const s of [-1, 1]) {
    const at = x + s * 1.48;
    p.box(at, level, 0.14, 2.9, 7.2, 0.24, dark);
    p.glass(at, level + 5.15, 0.28, 2.1, 1.5, 1);
    if (f.fine) {
      for (const k of [-0.525, 0, 0.525]) p.box(at + k, level + 5.15, 0.31, 0.08, 1.5, 0.06, dark);
      p.box(at, level + 5.86, 0.31, 2.1, 0.08, 0.06, dark);
      for (const k of [-0.62, 0.62]) p.box(at + k, level + 0.75, 0.27, 0.92, 3.9, 0.03, 0x15191d);
    }
    // Fluted pilasters.
    p.box(x + s * 3.42, level, 0.24, 0.9, 7.5, 0.44, white);
    if (near(f)) for (const k of [-0.24, 0, 0.24]) p.box(x + s * 3.42 + k, level + 0.7, 0.47, 0.07, 6.1, 0.03, shade);
    p.box(x + s * 3.42, level + 7.2, 0.28, 1.05, 0.3, 0.54, white);
  }
  p.box(x + 0.32, level + 2.8, 0.3, 0.26, 0.95, 0.1, 0xe9e5d6);
  p.box(x + 0.55, level + 3.05, 0.4, 0.5, 0.12, 0.12, 0xe9e5d6);
  // Leave the glazing, projecting handle and flutes in relief. The
  // photographed wear stops just below the glass on each door leaf.
  f.doorFinish?.((patch) => {
    for (const s of [-1, 1]) {
      const left = s < 0 ? 9 : 116;
      patch(x + s * 1.48, level, 0.291, 2.89, 5.14, left, 9, left + 99, 188);
      patch(x + s * 3.42, level + 0.02, 0.465, 0.87, 7.16, 475, 9, 495, 275);
    }
    for (let i = 1; i <= steps; i++) {
      patch(x, level - rise * (i + 1), depth + going * i + 0.006, width, rise - 0.14, 9, 225, 199, 231);
    }
  });
  // Frieze, dentils and cornice.
  const y = level + 9.5;
  p.box(x, level + 7.2, 0.2, 5.95, 0.35, 0.36, white);
  p.box(x, level + 7.5, 0.24, 7.8, 1.2, 0.48, white);
  if (near(f)) for (let i = 0; i < 38; i++) p.box(x - 3.89 + i * 0.21, level + 8.5, 0.52, 0.11, 0.18, 0.1, white);
  p.box(x, level + 8.7, 0.38, 8.5, 0.35, 0.8, white);
  p.box(x, level + 9.05, 0.5, 9.1, 0.35, 1.06, white);
  p.box(x, level + 9.4, 0.5, 9.2, 0.1, 1.1, 0x4c5a4d);
  // The half-round board sits on the cornice under a barn light.
  const arc = (r, h) => Array.from({ length: 25 }, (_, i) => [x - r * Math.cos((i * Math.PI) / 24), y + h * Math.sin((i * Math.PI) / 24)]);
  p.form(arc(3.78, 3.75), 0.42, 0xc9ccca);
  p.form(arc(3.6, 3.57), 0.46, 0xdfe1de);
  p.form(arc(3.5, 3.47), 0.48, white);
  const detail = { fine: f.fine, near: near(f) };
  archedBoard(p, x, y, 0.5, detail);
  schoolBoards(p, x, y + 0.15, detail);
  lamp(p, x, y + 3.9, 0);
  p.apron?.([
    [x - 5, depth + reach],
    [x + 5, depth + reach],
    [x + 5, depth + reach + 9],
    [x - 5, depth + reach + 9],
  ], 0xb98472);
}

function street(f, p) {
  const { w, h } = f;
  cornerBoards(p, w, 0, h);
  p.box(w / 2, 0, 0.16, w + 0.2, 1.3, 0.34, white);
  p.box(w / 2, 12.9, 0.12, w, 0.85, 0.26, white);
  eave(p, w, h);
  // Offsets are estimates.
  for (const [x, size] of [[9.3, 3.5], [27, 3.2], [34.2, 2.2], [44.2, 2.6]]) sash(f, p, x, 18, size, 7.2, 0);
  for (const [x, size, sill, height] of [[9.3, 3.5, 5.4, 6.6], [16, 2.2, 5.9, 5.9], [36.4, 2.4, 5.6, 6], [44.7, 2.6, 5.6, 6]])
    sash(f, p, x, sill, size, height, 0);
  // Security grilles on the two windows north of the entrance.
  if (f.fine) for (const x of [36.4, 44.7]) for (let k = -4; k <= 4; k++) p.box(x + k * 0.3, 5.6, 0.36, 0.06, 6, 0.06, white);
  // Brick chimney rising through the south slope of the roof.
  p.box(11, 32, -21, 2.7, 11.6, 2.7, 0x7d4a3c);
  p.box(11, 43.6, -21, 3.1, 0.5, 3.1, 0x6a4034);
  p.box(11, 44.5, -21, 3.3, 0.14, 3.3, 0x44474a);
  entrance(f, p);
}

function north(f, p) {
  const { w, h } = f;
  cornerBoards(p, w, 0, h);
  p.box(w / 2, 0, 0.14, w + 0.2, 1.2, 0.3, white);
  eave(p, w, h);
  p.box(w / 2, 12.9, 0.12, w, 0.85, 0.26, white);
  for (const x of [8, 20, 44, 57]) sash(f, p, x, 18, 2.6, 6.6, 0);
  for (const x of [9, 21, 33]) sash(f, p, x, 6.2, 2.4, 5.6, 0);
  if (f.fine) {
    p.box(5.4, 3.6, 0.45, 1.3, 2.7, 0.7, 0x9aa4ab);
    p.box(5.4, 0, 0.3, 0.2, 3.6, 0.2, 0x9aa4ab);
  }
  // Metal outside stair to the gallery. Its foot is toward the street.
  const top = w + 5.8,
    level = balcony,
    reach = 14,
    depth = 3.6;
  p.box(top - 2.6, level - 0.3, depth / 2, 5.2, 0.3, depth, alloy);
  p.box(top - 2.6, level - 0.95, depth, 5.4, 0.8, 0.24, white);
  p.box(top, level - 0.95, depth / 2, 0.24, 0.8, depth, white);
  const steps = 18,
    foot = top - 5.2 - reach,
    ground = grade(f, foot, depth / 2),
    climb = level - ground;
  for (let i = 0; i < steps; i++)
    p.box(foot + (reach * (i + 0.5)) / steps, ground + (climb * (i + 0.5)) / steps, depth / 2, reach / steps + 0.25, 0.16, depth - 0.3, alloy);
  const angle = Math.atan2(climb, reach),
    length = Math.hypot(climb, reach);
  for (const z of [0.3, depth])
    p.box(foot + reach / 2, ground + climb / 2 - 0.45, z, length, 0.8, 0.2, alloy, angle);
  p.box(foot + reach / 2, ground + climb / 2 + 2.9, depth, length, 0.2, 0.16, alloy, angle);
  for (let i = 0; i <= 4; i++) p.box(foot + (reach * i) / 4, ground + (climb * i) / 4, depth, 0.24, 3, 0.24, alloy);
  // White rails enclose the landing, which meets the gallery's north end.
  for (const [x, z] of [[top - 5.1, depth], [top - 0.1, depth], [top - 0.1, 0.4]]) {
    p.box(x, level, z, 0.6, 3.7, 0.6, white);
    p.box(x, level + 3.7, z, 0.8, 0.14, 0.8, white);
  }
  rail(f, p, top - 4.8, top - 0.4, level, depth);
  crossRail(f, p, top - 0.1, level, 0.6, depth - 0.3);
  northYard(f, p);
}
// North of the building a gravel path runs from the street to the drawbridge.
// Red brick edges a narrow bed of grass and earth, with hoops down its middle.
function northYard(f, pen) {
  const p = hanging(pen),
    [from, to, inner, outer] = [9, 57, 3.6, 9];
  pen.gravel?.([[-12, 0, 22], [from, 0, 22]], stones, [true, false, false, true]);
  pen.gravel?.([[from, 0, inner], [to, 0, inner]], stones, [false, false, false, false]);
  pen.gravel?.([[from, outer, 22], [30, outer, 21], [to, outer, 19.5]], stones, [false, false, false, true]);
  pen.gravel?.([[to, 3.8, 19.5], [68, 6, 19], [78, 8.5, 19], [85, 9.5, 18.5]], stones, [false, false, true, true]);
  // The drawn river lies 4.5 feet below the bank, so the last few feet slope down.
  pen.gravel?.([[85, 9.5, 18.5, 0.36], [86, 9.5, 18.5, 0.55], [90.4, 9.5, 18.5, 0.55], [96.4, 9.5, 18.5, -4.7]], stones, [false, false, false, false]);
  const bank = grade(f, 90, 14);
  for (const z of [9.5, 18.5]) solid(p)([[88, bank + 0.5], [90.4, bank + 0.5], [96.4, bank - 4.75], [88, bank - 5.2]], z, 0x5a5143);
  pen.gravel?.([[from, 6.6, outer], [32, 6.2, outer]], earth, [true, false, true, false]);
  pen.gravel?.([[32, inner, outer], [to, inner, outer]], earth, [false, false, false, false]);
  if (near(f)) {
    for (let x = from + 2; x < to; x += 2) for (const z of [inner, outer]) p.box(x, grade(f, x, z), z, 1.94, 0.5, 0.5, brick);
    for (const s of [-1, 1]) p.box(from + 0.4, grade(f, from, 6), 6.3 + s * 1.95, 0.5, 0.5, 1.7, brick, 0, s * 0.5);
    p.box(from - 0.1, grade(f, from, 6), 6.3, 0.5, 0.5, 2.4, brick);
    for (let i = 0; i < 12; i++) hoop(p, 15 + i * 2.6, grade(f, 15 + i * 2.6, 6.4), 6.4, 1, 3.1);
    // Flat timbers line the outer edge farther along.
    for (let x = 14; x < 50; x += 8) p.box(x, grade(f, x, 21.4), 21.4 - (x - 14) * 0.035, 7.6, 0.34, 0.5, 0x7e5a4b);
  }
  // Timbers cross the path as shallow steps on the way down to the water.
  if (near(f))
    for (const x of [62, 68, 74, 80])
      for (let z = 9; z < 18; z += 1.5) {
        const [a, b] = [z, z + 1.5].map((at) => grade(f, x, at) + 0.72);
        solid(p)([[x - 0.3, a, z], [x + 0.3, a, z], [x + 0.3, b, z + 1.5], [x - 0.3, b, z + 1.5]], 0, 0xa58f6c, "plan");
        for (const s of [-0.3, 0.3])
          solid(p)([[x + s, a - 0.6, z], [x + s, a, z], [x + s, b, z + 1.5], [x + s, b - 0.6, z + 1.5]], 0, 0x8d7a5b, "side");
      }
  // The old tree by the drawbridge has a swollen base and a sawn stub that
  // lean over the water, and a cut log lies on the bank beside it.
  hull(f, p, 81.5, grade(f, 79, 24) - 1, 24.4, 8, bark, 0x9b8b76, { r: 1.45 });
  hull(f, p, 79.5, grade(f, 79, 24) - 1.3, 24.4, 6, bark, bark, { r: 1.6, across: true });
  hull(f, p, 72, grade(f, 72, 21.5) + 0.1, 21.5, 3.4, bark, 0xa8937a, { r: 0.7 });
  // Aluminum skiffs stored bottom up on a timber stand above the bank.
  const at = 64,
    low = grade(f, at, 44);
  for (const z of [39, 48]) {
    for (const s of [-1, 1]) p.box(at + s * 2.6, low - 0.4, z, 0.4, 8.2, 0.4, 0x9a7d52);
    for (let k = 0; k < 4; k++) p.box(at, low + 0.9 + k * 1.9, z, 5.6, 0.34, 0.34, 0x9a7d52);
  }
  for (let k = 0; k < 4; k++) hull(f, p, at, low + 1.24 + k * 1.9, 43.6, 15 - (k % 2), k === 1 ? 0x9a937c : 0x7f8a86, 0, { r: 2.1, across: true, skiff: true });
  // Two navy racks with blue padding, then two trestles, stand to the north.
  for (const x of [34, 52]) rack(f, p, x, 66, 0x1c2536, { pads: pad });
  for (const x of [38, 54]) trestle(f, p, x, 88);
  pen.gravel?.([[26, 56, 61], [60, 55, 60]], stones);
  pen.gravel?.([[27, 61, 72], [58, 61, 72]], earth);
}

// Each gabled dormer face arrives as two halves that meet at the ridge. Draw it
// once, from the half on the viewer's left, across the measured full width.
// The north gable is level at both ends of a single face.
const dormerWidths = [
  [279, 11],
  [99, 11.6],
  [189, 11.3],
];
function dormer(f, p) {
  if (f.left > f.right + 0.1) return;
  const { h } = f,
    single = f.right - f.left < 0.1,
    w = single ? f.w : dormerWidths.find(([k]) => Math.abs(f.bearing - k) < 8)[1],
    ridge = single ? w / 2 : f.w,
    rise = single ? 2.5 : f.right - h;
  cornerBoards(p, w, 0, h);
  sash(f, p, w / 2, 0.75, 3.3, Math.min(4.6, h - 1.2), 0);
  p.box(w / 2, h - 0.2, 0.25, w + 0.9, 0.42, 0.7, white);
  if (Math.abs(f.bearing - 99) < 8) p.box(w / 2, h + 0.3, 0.3, 2.4, 1.4, 0.16, dark);
  // Raking boards follow the surveyed roof on both sides of the ridge.
  for (const [a, b, s] of [
    [0, ridge, 1],
    [w, ridge, -1],
  ]) {
    const run = Math.abs(b - a);
    p.box((a + b) / 2, h + rise / 2 - 0.1, 0.25, Math.hypot(run, rise) + 0.5, 0.4, 0.7, white, s * Math.atan2(rise, run));
  }
}

const slate = 0x788893;
function wing(f, p) {
  const { w, h } = f;
  cornerBoards(p, w, Math.abs(f.bearing - 279) < 8 ? deck - 0.3 : 0, h);
  p.box(w / 2, h - 0.95, 0.2, w + 0.5, 0.95, 0.6, white);
  if (w < 40 && Math.abs(f.bearing - 279) > 8) p.box(w / 2, 0.75, 0.14, w, 1.05, 0.3, white);
  if (w > 40) return yard(f, p);
  if (f.front || Math.abs(f.bearing - 99) < 8) {
    // White double doors between two small windows with wire guards.
    const sill = 1.5,
      tall = 8.7;
    p.box(w / 2, 0, 0.2, w + 0.3, 0.75, 0.5, concrete);
    for (const s of [-1, 1]) {
      p.box(10 + s * 1.7, sill, 0.14, 3.3, tall, 0.24, 0xf6f7f4);
      p.box(10 + s * 3.6, 0.9, 0.22, 0.5, tall + 1, 0.4, white);
      for (const y of [2.6, 5.6, 9]) p.box(10 + s * 3.3, y, 0.3, 0.16, 0.5, 0.1, steel);
    }
    f.doorFinish?.((patch) => {
      patch(8.3, sill, 0.266, 3.29, tall, 234, 9, 341, 287);
      patch(11.7, sill, 0.266, 3.29, tall, 345, 9, 454, 287);
    });
    p.box(10, sill, 0.27, 0.07, tall, 0.04, shade);
    p.box(10, sill + tall, 0.24, 7.7, 0.5, 0.44, white);
    p.box(10, 0.75, 0.5, 7.7, 0.75, 1, 0x8b857a);
    p.box(9.6, 0, 1.6, 9.2, 0.45, 1.5, timber);
    if (f.fine) {
      p.box(11.6, 4.9, 0.29, 1.1, 0.26, 0.06, 0x39483f);
      p.box(9.55, 5.2, 0.32, 0.16, 0.42, 0.12, steel);
      p.box(14.1, 6.4, 0.2, 0.34, 0.44, 0.24, dark);
    }
    for (const x of [4.2, 16.1]) {
      sash(f, p, x, 5.9, 1.9, 3.5, 0);
      if (!f.fine) continue;
      // Diamond wire, drawn as two sets of thin crossing bars.
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) p.box(x, 5.8 + k * 0.53, 0.38, 2.2, 0.035, 0.03, 0xdfe3e2, s * 0.62);
    }
    p.box(17.2, 13.2, 0.5, 1.8, 1.2, 1, steel);
    p.box(17.2, 13, 0.55, 1.5, 0.3, 0.9, dark);
    p.column(14.9, 0.4, 0.9, 1.7, 1.5, 0x1f4a3a);
    lamp(p, 10, 11.4, 0);
    return;
  }
  // The river end has the fourth boat bay.
  shutter(f, p, 8.6, 8, 8.5, 0, deck);
  sash(f, p, 16, deck + 3.6, 2.4, 4.9, 0);
  // Name board with notched corners, under the barn light.
  const board = deck + 8.62;
  p.box(8.6, board, 0.42, 6.5, 1.16, 0.12, slate);
  p.box(8.6, board + 0.17, 0.42, 6.86, 0.82, 0.12, slate);
  for (const y of [board + 0.07, board + 1.04]) p.box(8.6, y, 0.49, 6.2, 0.05, 0.03, white);
  lamp(p, 8.6, deck + 10.3, 0);
}

export function draw(f, p, study) {
  if (f.w < (study.minW ?? 3) || f.h < (study.minH ?? 8)) return false;
  const river = Math.abs(f.bearing - 279) < 8,
    ground = f.base < 1;
  if (ground && f.h < 28 && f.h > 24) {
    // These planes close the porch in the City solid. Move the river face
    // back to the measured wall and leave the two ends open.
    if (river) {
      f.recess = porchDepth;
      porch(f, p);
    } else f.omit = true;
    return true;
  }
  if (f.base > 25) dormer(f, p);
  else if (!ground) {
    cornerBoards(p, f.w, 0, f.h);
    eave(p, f.w, f.h);
    // Four windows above the low wing, on the south side only.
    if (f.w > 60) for (const x of [13, 25, 37, 49]) sash(f, p, x, 2.5, 2.6, 6, 0);
  } else if (f.h < 22) wing(f, p);
  else if (f.front) street(f, p);
  else north(f, p);
  return true;
}
