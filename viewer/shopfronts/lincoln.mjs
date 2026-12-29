// The small red garage beyond the shop on the 403 Windsor card.
// The drive and the separate gated court both open onto Lincoln St.
import { signature } from "../homes/roof-levels.mjs";
import { ground } from "../neighborhood-east-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { facing } from "./joinery.mjs";
import { arcade } from "./arcade.mjs";

const oxide = 0x954741,
  cap = 0x7c3836,
  steel = 0x313132,
  putty = 0xafa79a,
  ivory = 0xe8e4dd,
  zinc = 0xbabbae,
  claret = 0x603433;
export const lincoln = {
  6063: {
    bearing: 21.89,
    frontWidth: 11.32,
    minH: 5,
    kind: "painted block",
    tone: oxide,
    roof: 0x615c5b,
    requiresTerrain: true,
    seams: true,
    floors: 1,
    displayShape: deck,
    paint: garage,
    exteriorNote:
      "The 2022 assessor view shows the red garage beyond the Windsor shop. Its white door faces Lincoln Street beside a separate iron gate. The 2021 scan and later aerials guide the roof and court. Lower door panels, paint, scrollwork and hidden sides are estimates.",
  },
};

function deck(shape, size) {
  if (signature(shape) !== 520988351) return shape;
  const vertices = shape.vertices.slice();
  for (const i of [2, 3, 5, 7]) vertices[3 * i + 2] = size.base + 8.347;
  return { ...shape, vertices };
}

function garage(f, p) {
  const w = f.w;
  if (f.front) {
    f.kind = "brick";
    f.tone = 0x98443f;
    p.box(w / 2, f.h - 0.171, -0.226, w + 0.047, 0.532, 0.579, oxide);
    p.box(w / 2, f.h + 0.352, -0.216, w + 0.077, 0.079, 0.709, cap);
    opening(f, p);
    court(f, p);
  } else {
    const side = w > 21,
      start = side && facing(f, 291.89, 0.12),
      l = start ? 0.51 : 0,
      r = side && !start ? w - 0.51 : w;
    p.box((l + r) / 2, f.h - 0.126, -0.112, r - l, 0.221, 0.394, side ? zinc : cap);
    if (side) {
      const a = start ? 0.24 : w - 0.24;
      p.box(a, f.h - 0.153, 0.021, 0.516, 0.535, 0.156, oxide);
      p.box(a, f.h + 0.35, 0.04, 0.604, 0.081, 0.187, cap);
    }
  }
  return true;
}

function opening(f, p) {
  const l = 2.183,
    r = 10.328,
    x = (l + r) * 0.5,
    w = r - l,
    top = 7.587,
    back = 0.591;
  f.recess = arcade(f, top, [
    [-Infinity, l, 0],
    [l, r, back],
    [r, Infinity, 0],
  ]);
  const foot = ground(f, x, 0.54);
  p.box(x, foot - 0.184, -0.147, w + 0.193, 0.217, 0.998, putty);
  p.box(x, foot + 0.016, -0.462, w - 0.14, top - foot - 0.066, 0.112, ivory);
  for (const a of [l + 0.103, r - 0.103]) p.box(a, foot, -0.212, 0.236, top - foot, 0.636, ivory);
  p.box(x, top - 0.143, -0.215, w, 0.152, 0.618, zinc);
  p.box(x, top - 0.048, 0.037, w + 0.114, 0.175, 0.238, ivory);
  p.box(x, top + 0.086, 0.043, w + 0.33, 0.139, 0.161, claret);
  const h = (top - 0.207 - foot) / 4;
  for (let i = 0; i < 4; i++) {
    const y = foot + i * h;
    if (i > 0) p.box(x, y, -0.373, w - 0.385, 0.061, 0.096, putty);
    if (!f.fine) continue;
    const span = (w - 0.613) / 4;
    for (let j = 0; j < 4; j++) {
      const a = x + (j - 1.5) * span;
      p.box(a, y + 0.222, -0.383, span - 0.114, h - 0.433, 0.123, 0xcdc9c2);
      p.box(a, y + 0.297, -0.337, span - 0.235, h - 0.521, 0.102, 0xf0ede6);
    }
  }
  // Fill the reveal and just the narrow strip between the jamb and
  // mapped driveway. Keep the existing concrete and sidewalk.
  p.apron(
    [
      [l - 0.14, -0.55],
      [r + 0.16, -0.55],
      [r + 0.16, 6.307],
      [9.563, 6.283],
      [9.65, 0.19],
      [l - 0.14, 0.19],
    ],
    0xc3bbaf,
  );
}
// In front elevation the brick wall ends at the left gate pier.
// The two leaves span the court beside the white sectional door.
// Coordinates and the break in the wall follow the aerial and scan.
function court(f, p) {
  const d = 5.164,
    left = -10.65,
    right = 0.636,
    middle = (left + right) / 2;
  const foot = ground(f, middle, d),
    brick = 0x824939,
    limestone = 0xbeb7a5;
  const pier = (x, w) => {
    p.box(x, foot - 0.639, d, w, 3.795, 0.989, brick);
    p.box(x, foot + 3.143, d, w + 0.16, 0.153, 1.148, limestone);
    if (f.fine) for (let j = 1; j < 12; j++) p.box(x, foot + 0.261 * j, d + 0.496, w + 0.026, 0.026, 0.035, putty);
  };
  pier(left, 1.256);
  pier(-20.56, 0.883);
  const a = -20.145,
    b = left - 0.607,
    c = (a + b) / 2;
  p.box(c, foot - 0.618, d, b - a, 2.177, 0.735, brick);
  p.box(c, foot + 1.539, d, b - a, 0.169, 0.913, limestone);
  if (f.fine)
    for (let i = 1; i < 6; i++) {
      p.box(c, foot + 0.258 * i, d + 0.373, b - a, 0.028, 0.032, putty);
      for (let x = a + (i % 2 ? 0.357 : 0.742); x < b - 0.05; x += 0.746)
        p.box(x, foot + 0.258 * (i - 1), d + 0.375, 0.024, 0.26, 0.026, putty);
    }
  for (const y of [1.718, 3.024]) p.box(c, foot + y, d, b - a, 0.095, 0.109, steel);
  for (let i = 1; i < 19; i++) p.box(a + (i * (b - a)) / 19, foot + 1.701, d, 0.066, 1.306, 0.083, steel);
  p.box(right, foot - 0.416, d, 0.255, 3.81, 0.284, steel);
  const L = left + 0.654,
    R = right - 0.146,
    M = (L + R) / 2;
  const arch = (x) => foot + 3.151 + 0.812 * Math.sin((Math.PI * (x - L)) / (R - L));
  for (const [start, end] of [
    [L, M - 0.056],
    [M + 0.056, R],
  ]) {
    const w = end - start;
    for (const [y, h] of [
      [0.161, 0.113],
      [2.87, 0.124],
    ])
      p.box((start + end) / 2, foot + y, d, w, h, 0.132, steel);
    let prev = start;
    for (let i = 0; i <= 9; i++) {
      const x = start + (w * i) / 9;
      if (i) rail(p, prev, arch(prev), x, arch(x), d, 0.11, 0.128, steel);
      const edge = i === 0 || i === 9;
      p.box(x, foot + 0.155, d, edge ? 0.114 : 0.071, arch(x) - foot - 0.142, 0.113, steel);
      prev = x;
    }
    if (f.fine)
      for (let i = 0; i < 4; i++) {
        const x = start + ((i + 0.51) * w) / 4,
          sign = x < M ? 1 : -1;
        curl(p, x, foot + 2.58, d + 0.058, sign, 0.283);
        if (Math.abs(x - M) < 3.2) curl(p, x, arch(x) - 0.205, d + 0.058, -sign, 0.215);
      }
  }
  if (f.fine) for (const sign of [-1, 1]) curl(p, c + sign * 0.385, foot + 2.714, d + 0.066, sign, 0.322);
}

function curl(p, x, y, d, sign, r) {
  let a = x,
    b = y + r;
  for (let i = 1; i <= 9; i++) {
    const t = i * 0.714,
      k = r * (1 - i * 0.06);
    const u = x + sign * k * Math.sin(t),
      v = y + k * Math.cos(t);
    rail(p, a, b, u, v, d, 0.056, 0.065, steel);
    a = u;
    b = v;
  }
}
