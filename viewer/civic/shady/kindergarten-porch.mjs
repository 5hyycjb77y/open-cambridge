// At the bend of 226, the north walk reaches a timber deck on a
// diagonal. Its long handrails return at the foot. A shorter pair of
// stairs serves the side door and the far end of the covered porch.
import { insideRing } from "../../district-frames.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail, disk } from "../../district-stonework.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { blend } from "../ramp-rails.mjs";
import { glazing } from "../glazing.mjs";

const post = 0x573c34,
  cap = 0x433232,
  hardwood = 0x80523d,
  steel = 0xc7c8c5;
const deck = 1.906;
const high = [12.036, 3.919],
  low = [23.817, 16.749],
  half = 3.353;
const len = Math.hypot(low[0] - high[0], low[1] - high[1]),
  u = (low[0] - high[0]) / len,
  v = (low[1] - high[1]) / len;
const point = (s, t) => [high[0] + u * s - v * t, high[1] + v * s + u * t];
const left = point(0, half),
  right = point(0, -half);
const end = 9.603,
  first = 0.987,
  last = 6.156,
  toe = 12.226;
const landing = [
  [-1.325, -4.989],
  [32.473, -4.989],
  [32.473, 0.484],
  [16.024, 0.484],
  right,
  left,
  [7.171, end],
  [-1.325, end],
];
const outline = landing.flat();
const at = (f, a, d) => (f.rise?.(a, d) ?? 0) + 0.38;

function railing(f, p, [x, z], [a, b], h = deck, y = deck, inner = 0) {
  const span = Math.hypot(a - x, b - z);
  const q = pivot(p, x, z, Math.atan2(z - b, a - x));
  const count = Math.ceil(span / 6.374);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    q.box(t * span, blend(h, y, t) - 0.292, 0, 0.271, 3.517, 0.273, post);
    if (f.dist < (f.mobile ? 131 : 215) && i < count) {
      const bars = Math.ceil(span / count / 0.486);
      for (let j = 1; j < bars; j++) {
        const s = (i + j / bars) / count;
        q.box(s * span, blend(h, y, s) + 0.184, 0, 0.125, 2.767, 0.138, post);
      }
    }
  }
  for (const [height, size, depth, tone] of [
    [-0.147, 0.286, 0.219, cap],
    [0.177, 0.175, 0.187, post],
    [2.946, 0.224, 0.257, post],
    [3.088, 0.121, 0.396, hardwood],
  ])
    rail(q, 0, h + height, span, y + height, 0, size, depth, tone);
  if (!inner) return;
  for (const size of [2.054, 3.428]) {
    const z = inner * 0.23;
    rail(q, 0, h + size, span, y + size, z, 0.117, 0.122, steel);
    q.box(span + 0.527, y + size - 0.059, z, 1.143, 0.119, 0.12, steel);
    q.box(0, h + size - 0.306, z, 0.114, 0.33, 0.127, steel);
  }
  q.box(span + 1.057, y + 2.077, inner * 0.23, 0.119, 1.333, 0.119, steel);
  for (let j = 1; j <= count; j++) {
    const s = j / count;
    q.box(s * span, blend(h, y, s) + 3.051, inner * 0.228, 0.113, 0.383, 0.117, steel);
    q.box(s * span, blend(h, y, s) + 3.051, inner * 0.12, 0.113, 0.112, 0.34, steel);
  }
}

function walk(f, p) {
  const bottom = at(f, ...low),
    path = at(f, (first + last) / 2, toe);
  // Keep the ramp continuous on the smoothed Walk ground. Its real
  // foot is lower than this ground, especially on the north side.
  const level = (d) => blend(deck, bottom, d / len);
  f.walkLevel = (x, z) => {
    if (insideRing(outline, x, z)) return deck;
    const a = x - high[0],
      b = z - high[1],
      d = u * a + v * b;
    if (d >= -0.017 && d <= len && Math.abs(u * b - v * a) < half) return level(d);
    if (x > first && x < last && z >= end && z <= toe) return blend(deck, path, (z - end) / (toe - end));
  };
  p.form(
    landing.map(([x, z]) => [x, deck, z]),
    0,
    0x927363,
    "plan",
  );
  for (let i = 0; i < landing.length; i++) {
    const [x, z] = landing[i],
      [a, b] = landing[(i + 1) % landing.length];
    const q = pivot(p, x, z, Math.atan2(z - b, a - x));
    const l = Math.hypot(x - a, z - b);
    q.box(l / 2, deck - 0.618, 0, l, 0.61, 0.147, post);
    q.box(l / 2, deck - 0.156, 0, l, 0.14, 0.204, hardwood);
    const n = Math.ceil(l / 5.681);
    for (let j = 0; j < n; j++) q.box((j * l) / n, -0.964, 0, 0.344, deck + 0.71, 0.344, cap);
  }
  const q = pivot(p, ...high, -Math.atan2(v, u));
  rail(q, 0, deck - 0.114, len, bottom - 0.114, 0, 0.225, half * 2, 0x997e6b);
  if (f.fine) {
    for (let i = 1; i < 32; i++) {
      const d = (i * len) / 32;
      q.box(d, level(d) - 0.016, 0, 0.024, 0.031, half * 2, 0x725646);
    }
    for (let i = 1; i < 12; i++) {
      const z = i * 0.761;
      const x =
        z < left[1] ? left[0] + ((left[1] - z) * v) / u : 7.171 + ((end - z) * (left[0] - 7.171)) / (end - left[1]);
      p.box((x - 1.324) / 2, deck - 0.011, z, x + 1.324, 0.025, 0.031, 0x735848);
    }
  }
  for (const s of [-1, 1]) railing(f, p, point(0, s * half), point(len, s * half), deck, bottom, -s);
  railing(f, p, right, [16.024, 0.484]);
  railing(f, p, [16.024, 0.484], [32.148, 0.484]);
  railing(f, p, left, [7.171, end]);
  railing(f, p, [7.171, end], [last, end]);
  railing(f, p, [first, end], [-1.325, end]);
  const rise = (deck - path) / 2;
  for (let i = 0; i < 2; i++) {
    const h = deck - rise * (i + 1),
      z = blend(end, toe, (i + 0.5) / 2);
    p.box((first + last) / 2, h - 0.831, z, last - first, 0.831, (toe - end) / 2 + 0.02, hardwood);
  }
  // The opposite stair faces west into the planting strip.
  const side = at(f, 34.746, -2.17);
  for (let i = 0; i < 2; i++) {
    const h = blend(deck, side, (i + 1) / 2);
    p.box(33.043 + 1.14 * i, h - 0.992, -2.225, 1.162, 0.992, 5.257, hardwood);
  }
  for (const z of [-4.782, 0.378]) railing(f, p, [32.17, z], [34.735, z], deck, side);
}

export function porch(f, p) {
  const x = 16.228;
  f.tone = 0x898986;
  f.recess = arcade(f, 10.394, [[-Infinity, Infinity, 5.263]]);
  walk(f, p);
  // Wood chips along both sides of the ramp. Leave the mapped
  // walk open at the bottom and between the deck and the ell.
  p.apron(
    [
      [-0.076, 12.142],
      [9.114, 6.504],
      [21.178, 19.355],
      [22.102, 27.495],
      [17.874, 31.639],
      [13.647, 33.361],
      [3.825, 30.028],
      [0.152, 23.865],
    ],
    0xe1c3a3,
    false,
    "bed",
  );
  p.apron(
    [
      [16.215, 0.597],
      [33.034, 0.597],
      [36.349, 5.712],
      [35.081, 12.811],
      [29.065, 15.524],
      [26.452, 14.412],
    ],
    0xe4c6ac,
    false,
    "bed",
  );
  for (let i = 0; i < 6; i++) p.box(16.272, deck - 0.016, -0.259 - i * 0.812, 32.361, 0.029, 0.027, 0x765949);
  p.box(x, 10.223, -2.097, f.w + 0.27, 0.386, 6.491, 0x898378);
  p.box(x, 10.306, 0.752, f.w + 0.74, 0.475, 0.456, 0xd1cfc6);
  p.box(x, 10.692, 0.963, f.w + 0.795, 0.121, 0.204, 0x89847e);
  for (const a of [0.452, 10.618, 21.224, 32.063]) {
    p.box(a, deck - 0.11, 0.308, 0.455, 8.654, 0.478, post);
    p.box(a, deck - 0.03, 0.308, 0.538, 0.579, 0.527, cap);
    p.box(a, 9.953, 0.308, 0.614, 0.34, 0.591, hardwood);
  }
  for (const sign of [-1, 1]) {
    const u = x + sign * 1.362;
    p.box(u, deck, -5.047, 2.683, 7.36, 0.282, 0x562f21);
    p.box(u, deck + 0.424, -4.868, 2.224, 2.709, 0.124, 0x693721);
    p.box(u, deck + 3.42, -4.868, 2.221, 3.463, 0.124, 0x6f3824);
    p.box(x + sign * 0.316, deck + 3.125, -4.649, 0.339, 0.142, 0.341, 0xb8b4a6);
    glazing(f, p, x + sign * 5.058, 3.081, 4.222, 5.938, {
      z: -4.857,
      bar: 0.191,
      rows: 2,
      kind: 4,
      tint: 0x382d28,
    });
    p.box(x + sign * 5.058, 2.873, -4.879, 4.61, 0.193, 0.616, post);
  }
  p.box(x, 9.1, -4.984, 14.823, 0.38, 0.412, cap);
  // Colored round cutouts and the small painted board on either side
  // of the windows. The lettering can't be resolved in the photograph.
  for (const [i, tint] of [0x775595, 0xbb6668, 0xe2b470, 0x50868b, 0x608158, 0xba6a52, 0x8baca9].entries()) {
    const a = (i * Math.PI) / 3,
      r = i === 6 ? 0 : 0.931;
    disk(p, 5.85 + Math.cos(a) * r, 6.211 + Math.sin(a) * r, -5.018, 0.422, tint, 10);
  }
  p.box(26.133, 5.105, -5.109, 0.866, 1.778, 0.177, 0xb3aa8a);
  p.box(26.133, 6.815, -5.102, 2.621, 0.731, 0.205, 0xc9bf98);
  p.box(15.752, 10.092, -2.059, 3.231, 0.194, 0.784, 0xe4dbc2);
}
