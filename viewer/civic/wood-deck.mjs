// Wood Studio south platform, local feet. The front of the steps jogs
// forward next to the ramp. Trace the two corners all the way around to
// the field so that approaching from either side reaches the same deck.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
import { blend } from "./ramp-rails.mjs";

export const deck = 2.21;
const toe = 5.38,
  divide = 25.19,
  outside = 31.74,
  rampFoot = 32.76,
  turn = 5.33;
const oak = 0x9c7660,
  shade = 0x735442,
  plank = 0xab866a,
  edge = 0xc19c7f,
  steel = 0x575a58;

function outline(d) {
  const shift = (Math.SQRT2 - 1) * d;
  return [
    [0, -1.34 - d],
    [-1.34 - d, 0],
    [-1.34 - d, 20.35 + shift],
    [2.6 - shift, 24.29 + d],
    [14.17 - shift, 24.29 + d],
    [17.26 - shift, 27.38 + d],
    [divide, 27.38 + d],
  ];
}

// Signed run from the top tread. At the re-entrant corner use the
// nearer of the two runs so the walk level follows the same mitre.
function run(x, z) {
  return Math.max(
    -1.34 - x,
    (-z - x - 1.34) / Math.SQRT2,
    (z - x - 21.69) / Math.SQRT2,
    Math.min(z - 24.29, (z - x - 10.12) / Math.SQRT2),
    z - 27.38,
  );
}

function risers(f, p, lower) {
  const height = (deck - lower) / 5;
  const poly = p.object ?? p.form;
  for (let i = 0; i <= 4; i++) {
    const d = (toe * i) / 4;
    const path = outline(d),
      top = deck - height * i;
    const bottom = i === 4 ? Math.min(lower - 0.29, -0.76) : top - height;
    for (let n = 1; n < path.length; n++) {
      const [a, b] = path[n - 1],
        [c, e] = path[n];
      const q = pivot(p, a, b, Math.atan2(b - e, c - a)),
        w = Math.hypot(c - a, e - b);
      q.box(w / 2, bottom, 0, w, top - bottom, 0.14, i % 2 ? oak : shade);
      q.box(w / 2, top - 0.118, 0.07, w + 0.11, 0.134, 0.259, edge);
    }
    const ring = i === 0 ? [...path, [divide, 0], [0, 0]] : [...path, ...outline(d - toe / 4).reverse()];
    poly(
      ring.map(([x, z]) => [x, top, z]),
      0,
      plank,
      "plan",
    );
  }
  if (f.dist > 156) return;
  // Plank ends at the field corner and at the step beside the ramp.
  for (let i = 1; i < 55; i++) {
    const z = i * 0.495;
    const a = z > 24.29 ? z - 10.12 : Math.max(-1.34, z - 21.69);
    p.box((a + divide) / 2, deck + 0.008, z, divide - a, 0.018, 0.031, oak);
  }
}

function screen(f, p, x, inner, rise) {
  const side = pivot(p, x, 0, -Math.PI / 2);
  const count = 5,
    spacing = rampFoot / count;
  for (let i = 0; i <= count; i++) {
    const a = i * spacing,
      b = a + spacing;
    const y = inner ? deck + 3.57 : rise(a) + 3.34;
    side.box(a, -0.61, 0, 0.364, y + 0.61, 0.39, shade);
    side.box(a, y, 0, 0.466, 0.101, 0.484, steel);
    if (i === count) break;
    if (inner && i === 0) continue;
    const cap = inner ? y - 0.21 : rise(b) + 3.25;
    const z = inner ? 0.206 : -0.206;
    if (f.dist < (f.mobile ? 130 : 213)) {
      const rows = Math.ceil((cap + 0.54) / 0.39);
      for (let j = 0; j < rows; j++) {
        const bottom = cap - (j + 1) * 0.389;
        side.box((a + b) / 2, bottom, z, spacing + 0.03, 0.342, 0.138, [plank, oak, 0x946e58][(j + i) % 3]);
      }
    } else side.box((a + b) / 2, -0.62, z, spacing + 0.03, cap + 0.62, 0.146, oak);
    const railAt = inner ? -0.49 : 0.49;
    rail(side, a, rise(a) + 2.84, b, rise(b) + 2.84, railAt, 0.127, 0.137, steel);
    side.box(a, rise(a) + 2.67, railAt / 2, 0.13, 0.177, 0.586, steel);
  }
}

export function platform(f, p) {
  const lower = (f.rise?.(7, 29.67) ?? 0) + 0.369;
  const foot = (f.rise?.(28.55, rampFoot) ?? 0) + 0.38;
  const rise = (z) => blend(deck, foot, (z - turn) / (rampFoot - turn));
  f.walkLevel = (x, z) => {
    if (x > outside || x < -1.34 - toe) return;
    if (x > divide) return z >= 0 && z <= rampFoot ? rise(z) : undefined;
    if (z < 0 && x > 0) return;
    const d = run(x, z);
    // The toe runs around three sides. Match grade at each approach.
    if (d <= toe) return blend(deck, (f.rise?.(x, z) ?? 0) + 0.365, d / toe);
  };
  risers(f, p, lower);
  const face = p.object ?? p.form;
  for (const [a, b] of [
    [0, turn],
    [turn, rampFoot],
  ]) {
    face(
      [
        [divide, rise(a), a],
        [outside, rise(a), a],
        [outside, rise(b), b],
        [divide, rise(b), b],
      ],
      0,
      plank,
      "plan",
    );
    if (f.fine)
      for (let z = a + 0.54; z < b; z += 0.54)
        p.box((divide + outside) / 2, rise(z) + 0.014, z, outside - divide, 0.024, 0.034, shade);
  }
  screen(f, p, divide, true, rise);
  screen(f, p, outside, false, rise);
  p.apron(
    [
      [31.76, -53],
      [39.96, -53],
      [39.75, -8.18],
      [39.74, 36],
      [14.72, 36],
      [14.72, 32.69],
      [31.76, 32.69],
    ],
    0xd5c7b1,
  );
}
