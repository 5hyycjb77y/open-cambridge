// Riverside Boat Club, 769 Memorial Drive. The 2010 City solid fixes the
// walls, eaves and roof. The porch, stair, doors, racks and trim follow
// photographs taken on December 26, 2026, and their dimensions are
// estimates. Sources and limits are in walk/DISTRICT-RIVERSIDE.md.

import { archedBoard, porchBoard, schoolBoards } from "./district-riverside-signs.mjs";

export const studies = {
  3751: {
    id: "721-2",
    name: "Riverside Boat Club",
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
  porchRoof = 0x8d898c;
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
export const dock = { from: -32, to: 150, near: 20, far: 32 };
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
function hull(f, p, x, y, z, length, tone, tip) {
  p.box(x, y, z, length * 0.6, 0.95, 1.25, tone);
  if (!near(f)) return;
  for (const s of [-1, 1]) {
    p.box(x + s * length * 0.38, y + 0.14, z, length * 0.16, 0.68, 0.82, tone);
    p.box(x + s * length * 0.48, y + 0.28, z, length * 0.06, 0.4, 0.4, tip);
  }
}
function rack(f, p, x, z, tone, tiers) {
  const g = grade(f, x, z),
    top = tiers * 1.9 + 1.4;
  for (const s of [-1, 1]) p.box(x, g, z + s * 1.2, 0.34, top, 0.34, tone);
  p.box(x, g, z, 0.5, 0.3, 5.4, tone);
  for (let k = 0; k < tiers; k++) p.box(x, g + 1.6 + k * 1.9, z, 0.26, 0.24, 5.6, tone);
}
function shed(f, p, x) {
  const g = grade(f, x, 2);
  p.box(x, g, 1.9, 8, 7.4, 3.6, 0xc3ccd4);
  p.box(x, g + 7.4, 2.1, 8.5, 0.4, 4.2, 0x6d6a66, 0);
  p.box(x, g + 0.3, 3.76, 5.6, 6.4, 0.12, white);
  p.box(x, g + 0.3, 3.85, 0.16, 6.4, 0.08, roller);
}
function yard(f, pen) {
  const p = hanging(pen);
  const { w } = f;
  shed(f, p, w - 9);
  shed(f, p, 12);
  // Oars stand upright against the wall between the two sheds.
  const at = w * 0.46,
    g = grade(f, at, 1);
  p.box(at, g + 7.2, 0.9, 8.4, 0.3, 0.4, red);
  for (const s of [-1, 1]) p.box(at + s * 4, g, 0.9, 0.3, 7.6, 0.3, red);
  for (let i = 0; i < (near(f) ? 18 : 6); i++) {
    const x = at - 3.6 + i * (near(f) ? 0.42 : 1.4);
    p.box(x, g, 0.55, 0.14, 11.6, 0.14, dark);
    p.box(x, g + 8.6, 0.56, 0.2, 0.5, 0.16, 0xb9cf3a);
  }
  // Galvanized hoops.
  if (near(f))
    for (let i = 0; i < 7; i++) {
      const x = w - 24 + i * 1.3,
        floor = grade(f, x, 2);
      for (const s of [-1, 1]) p.box(x + s * 0.35, floor, 1.6, 0.14, 2.6, 0.14, alloy);
      p.box(x, floor + 2.6, 1.6, 0.84, 0.14, 0.14, alloy);
    }
  // Red racks with covered shells run beside the wall.
  for (const x of [6, 14, 22, 30, 38]) rack(f, p, x, 10.5, red, 3);
  for (const [y, z] of [
    [1.9, 9],
    [3.8, 9],
    [1.9, 12],
  ])
    hull(f, p, 22, grade(f, 22, z) + y, z, 40, cover, red);
  // More red and blue racks stand farther from the building.
  for (const x of [8, 17, 26]) rack(f, p, x, 27, red, 4);
  for (const x of [12, 30]) rack(f, p, x, 36, blue, 4);
  hull(f, p, 15, grade(f, 15, 27) + 9, 28, 30, yellow, red);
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

// The short drawbridge from the shore is stored upright at the end of its
// float. Its framed underside faces the bank.
function drawbridge(p, x, bank) {
  const top = bank + freeboard,
    shore = 8.5,
    wide = 6.6,
    tall = 6.2,
    tan = 0x9c8a68,
    length = dock.near - shore;
  p.box(x, top - 0.7, shore + length / 2, wide, 0.7, length, 0xb3b3ae);
  for (const s of [-1, 1]) p.box(x + (s * wide) / 2, top - 0.75, shore + length / 2, 0.24, 0.85, length, 0x8f9294);
  const y = top - 0.1;
  p.box(x, y, shore + 0.1, wide, tall, 0.12, 0x46443e);
  // The walking surface faces the river.
  p.box(x, y, shore + 0.22, wide, tall, 0.1, 0xb3b3ae);
  // The wall plane faces the river, so the bank is toward smaller z.
  for (const k of [0, 0.5, 0.9]) p.box(x, y + k * tall, shore - 0.08, wide, k === 0.9 ? 0.62 : 0.34, 0.24, tan);
  for (let i = 0; i <= 5; i++) p.box(x + (i / 5 - 0.5) * (wide - 0.24), y, shore - 0.06, 0.24, tall, 0.2, tan);
  for (let i = 1; i < 20; i++) p.box(x, y + (i * tall * 0.9) / 20, shore + 0.02, wide - 0.3, 0.05, 0.06, 0x6f6a5e);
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
  if (f.fine) drawbridge(hanging(p), -14, bank);
  for (const s of [-26, 17, 70]) p.column(s, bank - 7, a - 0.6, 0.95, 8.2, 0x3d443a);
  launch(p, -20, b + 3.4, bank);
  launch(p, 96, b + 3.4, bank);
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
  // One white leaf of the second bay stands open in front of its opening.
  p.box(28.4, deck, z + 0.75, 3.9, 9.3, 0.2, white);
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
  for (const x of [8, 20, 32, 44, 55]) {
    sash(f, p, x, 18, 2.6, 6.6, 0);
    sash(f, p, x, 6.4, 2.6, 6.2, 0);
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
  // A row of galvanized hoops stands in the grass along this wall.
  if (near(f))
    for (let x = 16; x <= 34; x += 2.4) {
      // Each hoop is two legs joined over the top.
      const floor = grade(f, x, 7);
      for (const s of [-1, 1]) p.box(x + s * 0.75, floor, 7, 0.22, 2.5, 0.22, alloy);
      for (const s of [-1, 1]) p.box(x + s * 0.6, floor + 2.54, 7, 0.52, 0.22, 0.22, alloy, (-s * Math.PI) / 4);
      p.box(x, floor + 2.68, 7, 0.96, 0.22, 0.22, alloy);
    }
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
  if (Math.abs(f.bearing - 279) > 8) p.box(w / 2, 0, 0.14, w, 1.2, 0.3, white);
  if (w > 40) return yard(f, p);
  if (f.front || Math.abs(f.bearing - 99) < 8) {
    // White double doors between two small windows with wire guards.
    for (const s of [-1, 1]) p.box(10 + s * 1.55, 1, 0.14, 3, 7.6, 0.24, white);
    p.box(10, 1, 0.3, 0.1, 7.6, 0.06, shade);
    p.box(10, 8.6, 0.2, 6.9, 0.35, 0.34, white);
    p.box(10, 0, 0.9, 7.4, 0.6, 1.6, timber);
    for (const x of [4.6, 15.6]) {
      sash(f, p, x, 5.6, 2.2, 3.6, 0);
      if (f.fine) for (let k = -3; k <= 3; k++) p.box(x + k * 0.3, 5.6, 0.36, 0.05, 3.6, 0.05, white);
    }
    p.box(17.3, 13, 0.4, 2, 1.5, 0.8, steel);
    lamp(p, 10, 10.2, 0);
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
  p.sign(8.6, board + 0.06, 0.52, 8.2, 1.04, "KURMAKOV BAY", null, white);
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
