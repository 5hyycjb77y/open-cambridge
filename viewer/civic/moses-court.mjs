// Two flights and two ramp runs between Harvard Street and the east
// entrance. Coordinates from the 23.64 ft centre span, in survey feet.
// Heights include the thickness of Walk's current paving.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

const railPaint = 0x3c4847,
  baseTint = 0x98877b,
  top = 0xc9c3b6,
  edge = 0xa69b8a,
  cap = 0xded8ce;
const mid = 2.69,
  deck = 5.43,
  bend = 3.22,
  back = 5.72;
const left = 48.44,
  joint = 56.41,
  wall = 63.47,
  fold = 68.84,
  end = 74.27;
const t0 = -10.33,
  t1 = -36.24,
  rampStart = -2.73;
const blend = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const run = (a, b, from, to, z) => blend(a, b, (z - from) / (to - from));
const surface = (z) => run(deck, back, t0, -41.2, z);

// A continuous eye path over each run, including the two return
// landings. A sample outside these surfaces defers to the usual terrain.
function levels(low, entry) {
  return (x, z) => {
    if (x < 47.44 || x > end || z > 5.93 || z < -65.3) return;
    if (x >= wall) {
      if (z < t1 && z >= -43.48) return bend;
      if (z < t1) return;
      if (x > fold) return z <= -0.36 ? run(entry, bend, -0.36, t1, z) : undefined;
      return z <= rampStart ? run(deck, bend, t0, t1, z) : undefined;
    }
    if (z <= t0) {
      if (z < -54.17 && x < 47.46 + (-54.17 - z) * 1.09) return;
      return surface(z);
    }
    if (x > joint && z <= rampStart) return deck;
    if (x < left) return;
    if (x <= joint) return run(mid, deck, -4.19, t0, z);
    if (z >= -2.28 && x <= 61.31) return run(mid, low, joint, 61.31, x);
  };
}

// A post and its inclined rails share endpoints with the ramp deck.
function guard(p, x, z, u, v, a, b, solid = false) {
  const len = Math.hypot(u - x, v - z),
    q = pivot(p, x, z, Math.atan2(z - v, u - x));
  const count = Math.ceil(len / (solid ? 0.74 : 5.42));
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      d = solid && i % 6 ? 0.081 : 0.166;
    q.box(t * len, blend(a, b, t) - 0.147, 0, d, 3.221, d, railPaint);
  }
  for (const h of solid ? [0.396, 2.723, 3.13] : [0.26, 1.703, 3.088])
    rail(q, 0, a + h, len, b + h, 0, h > 3 ? 0.173 : 0.12, 0.147, railPaint);
}
function slab(p, l, r, a, b, y, h) {
  const z = (b + a) / 2,
    w = r - l;
  const face = p.object ?? p.form;
  face(
    [
      [l, y, a],
      [r, y, a],
      [r, h, b],
      [l, h, b],
    ],
    0,
    top,
    "plan",
  );
  for (const x of [l, r])
    face(
      [
        [x, -0.21, a],
        [x, y, a],
        [x, h, b],
        [x, -0.21, b],
      ],
      0,
      baseTint,
      "side",
    );
  for (const [d, H] of [
    [a, y],
    [b, h],
  ])
    p.box((l + r) / 2, -0.22, d, w, 0.214 + H, 0.087, edge);
  for (const x of [l + 0.104, r - 0.104]) {
    const q = pivot(p, x, z, Math.PI / 2);
    rail(q, z - a, y + 0.038, z - b, h + 0.038, 0, 0.162, 0.223, cap);
  }
}

export const mosesFence = [30186, -35892, 30489, -36041, 30528, -35963, 30591, -35998];
function gate(f, p) {
  // Repeat the complete jog of fence 18041. A gap opposite the step
  // landing is estimated from the line of laser returns on the fence.
  const ground = (x, z) => (f.rise?.(x, z) ?? 0) + 0.317;
  const fence = (x, z, u, v) => guard(p, x, z, u, v, ground(x, z), ground(u, v), true);
  fence(49.25, 6.06, 62.58, 6.237);
  fence(70.22, 6.342, 83.01, 6.5);
  fence(83.01, 6.5, 83.18, -2.22);
  fence(83.18, -2.22, 90.38, -1.76);
  for (const a of [62.58, 70.22]) p.column(a, ground(a, 6.25) - 0.18, 6.25, 0.294, 3.496, railPaint);
}

export function mosesCourt(f, p) {
  const low = (f.rise?.(61.31, 1.62) ?? 0) + 0.391;
  const entry = (f.rise?.(71.61, -0.36) ?? 0) + 0.415;
  f.walkLevel = levels(low, entry);
  // The flat walk nearest the fence meets the lower flight at right angles.
  p.apron(
    [
      [61.04, 6.3],
      [74.68, 6.3],
      [74.63, -0.68],
      [68.56, -0.45],
      [68.21, -2.48],
      [60.94, -2.48],
    ],
    0xaf9c8c,
  );
  const landing = (l, r, a, b, y) => {
    p.box((l + r) / 2, -0.22, (a + b) / 2, r - l, y - 0.078, b - a, baseTint);
    p.box((l + r) / 2, y - 0.299, (a + b) / 2, r - l + 0.016, 0.3, b - a + 0.024, top);
  };
  landing(left, joint, -4.19, 5.93, mid);
  for (let i = 0; i < 4; i++) {
    const w = (61.31 - joint) / 4,
      x = joint + (i + 0.5) * w;
    const h = blend(mid, low, (i + 1) / 4);
    p.box(x, -0.23, 1.8, w + 0.002, h + 0.16, 8.15, edge);
    p.box(x + 0.023, h - 0.091, 1.8, w + 0.061, 0.098, 8.17, cap);
  }
  for (let i = 0; i < 5; i++) {
    const w = (-4.19 - t0) / 5,
      z = t0 + (i + 0.5) * w;
    const h = blend(deck, mid, (i + 1) / 5);
    p.box((left + joint) / 2, -0.22, z, joint - left, h + 0.18, w + 0.004, edge);
    p.box((left + joint) / 2, h - 0.09, z + 0.023, joint - left + 0.023, 0.103, w + 0.082, cap);
  }
  guard(p, left, -4.19, left, 5.92, mid, mid);
  guard(p, left, t0, left, -4.19, deck, mid);
  guard(p, joint, t0, joint, -4.19, deck, mid);
  guard(p, left, 5.74, joint, 5.74, mid, mid);
  guard(p, joint, 5.74, 61.31, 5.74, mid, low);
  guard(p, joint, -2.17, 61.31, -2.17, mid, low);
  landing(joint, fold, t0, rampStart, deck);
  guard(p, joint, rampStart, fold, rampStart, deck, deck);
  guard(p, joint, rampStart, joint, -4.17, deck, deck);
  // Continue the finish beneath the set-back glass. One continuous
  // slope meets the flat landing, including the diagonal door recess.
  slab(p, 42.52, wall, t0, -41.2, deck, back);
  landing(42.52, wall, -60.19, -41.21, back);
  landing(42.52, 53.41, -63.53, -60.199, back);
  // Two ramp runs and a landing, to the east of the steps.
  slab(p, fold, end, -0.36, t1, entry, bend);
  slab(p, wall, fold, t0, t1, deck, bend);
  landing(wall, end, -43.48, t1, bend);
  for (const x of [fold + 0.092, end - 0.143]) guard(p, x, -0.36, x, t1, entry, bend);
  for (const x of [wall + 0.122, fold - 0.122]) guard(p, x, t0, x, t1, deck, bend);
  guard(p, fold, rampStart, fold, t0, deck, deck);
  guard(p, end - 0.143, t1, end - 0.143, -43.22, bend, bend);
  guard(p, end - 0.143, -43.22, wall + 0.128, -43.22, bend, bend);
  guard(p, wall, t0, wall, -41.2, deck, back);
  guard(p, wall, -41.2, wall, -60.12, back, back);
  gate(f, p);
  if (f.dist < (f.mobile ? 128 : 205)) {
    // Flush contraction joints across the long court.
    for (let i = 1; i < 6; i++) {
      const z = t0 + ((-41.2 - t0) * i) / 6;
      p.box(55.47, surface(z) + 0.008, z, 15.72, 0.018, 0.044, edge);
    }
  }
}

// Retaining screen on the west. Match both returns of wall 6052. The
// City photograph and the low laser echoes both put its cap well
// above the waist-high default. Poles stand on the street side.
export const mosesWall = [29603, -35507, 29546, -35478, 29641, -35298, 29668, -35310];

export function screenWall(f, p) {
  const block = [0x9b846a, 0x94806a, 0x998570, 0x927c66, 0xa48e76, 0x907960, 0x9d8772];
  // Left to right around the street face, with the exposed side at z > 0.
  const trace = [
    [-22.53, -24.25],
    [-25.48, -24.17],
    [-26.33, -3.84],
    [-19.94, -3.67],
  ];
  for (let j = 1; j < trace.length; j++) {
    const [a, b] = trace[j - 1],
      [c, d] = trace[j];
    const length = Math.hypot(c - a, d - b),
      q = pivot(p, a, b, Math.atan2(b - d, c - a));
    q.box(length / 2, -0.74, 0, length + 0.184, 8.431, 0.896, 0x776855);
    q.box(length / 2, 7.609, 0, length + 0.531, 0.448, 1.247, 0x857866);
    if (f.dist > (f.mobile ? 120 : 165)) continue;
    const n = Math.ceil(length / 2.146),
      pitch = length / n;
    for (let row = 0; row < 7; row++) {
      for (let i = 0; i <= n; i++) {
        const l = Math.max(0, (i - (row % 2) / 2) * pitch),
          r = Math.min(length, (i + 1 - (row % 2) / 2) * pitch);
        if (r - l < 0.09) continue;
        q.box(
          (l + r) / 2,
          -0.546 + row * 1.164,
          0.453,
          r - l - 0.045,
          1.106,
          0.113,
          block[(i * i + row * 5 + j * 3 + Math.floor((i * row) / 5)) % block.length],
        );
      }
    }
  }
  p.apron(
    [
      [-28, 2.02],
      [-25.98, -69.3],
      [-22.57, -69.35],
      [-22.53, -24.25],
      [-19.94, 2.02],
    ],
    0x9d958b,
  );
  for (const z of [-26.32, -40.8, -60.3, -67.8]) {
    const x = -26.912 - (z + 26.32) * 0.028;
    const h = (f.rise?.(x, z) ?? 0) + 0.325;
    p.column(x, h - 0.277, z, 0.449, 3.875, 0xe5ba4d);
    p.column(x, h + 3.597, z, 0.467, 0.16, 0x443e32);
  }
}
