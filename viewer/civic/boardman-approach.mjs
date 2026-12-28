// Two small ramps at the street door and a longer return on the back.
// All three use the lower left corner of the Windsor façade as origin.
import { rail } from "../district-stonework.mjs";
import { guard, blend } from "./ramp-rails.mjs";

const stone = 0xa39786,
  concrete = 0xbbb4a4,
  edge = 0xd4cdbd;
const x0 = 26.98,
  l = 37.02,
  r = 45.66,
  x1 = 55.38;
const landing = 1.562,
  high = 5.777,
  turn = 3.079;
const lerp = (x, L, R, A, B) => blend(A, B, (x - L) / (R - L));
const grade = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.392;
function levels(left, right, front, entry) {
  return (x, z) => {
    if (z >= 0.04 && z <= 7.23 && x >= x0 && x <= x1) {
      if (z > 4.631) {
        if (x > l && x < r) return lerp(z, 4.631, 7.23, landing, front);
        return;
      }
      if (z < 0.391 && (x < l || x > r)) return;
      return x < l ? lerp(x, x0, l, left, landing) : x > r ? lerp(x, r, x1, landing, right) : landing;
    }
    if (z > -58.027 || z < -69.31 || x < 36.25 || x > 76.17) return;
    if (x >= 71.53) return z <= -60.13 ? turn : undefined;
    if (z <= -64.69 && x >= 48.11) return lerp(x, 48.11, 71.53, entry, turn);
    if (x <= 47.03 && z >= -64.709) return high;
    if (z < -64.648) return;
    if (z <= -60.13) return lerp(x, 47.03, 71.53, high, turn);
  };
}

// A slope in x with a level cross section. Bring each end down to grade.
function strip(p, a, b, l, r, back, front, tone = concrete) {
  const face = p.object ?? p.form;
  face(
    [
      [l, a, back],
      [r, b, back],
      [r, b, front],
      [l, a, front],
    ],
    0,
    tone,
    "plan",
  );
  for (const z of [back, front]) {
    face(
      [
        [l, -0.4],
        [r, -0.4],
        [r, b],
        [l, a],
      ],
      z,
      stone,
    );
    rail(p, l, a - 0.049, r, b - 0.049, z, 0.178, 0.167, edge);
  }
}
export function approaches(f, p) {
  const left = grade(f, x0, 2.11),
    right = grade(f, x1, 2.11),
    front = grade(f, 41.3, 7.23),
    entry = grade(f, 48.11, -67.12);
  f.walkLevel = levels(left, right, front, entry);
  if (f.dist > 315) return;
  p.apron(
    [
      [0.11, 0.06],
      [82.4, 0.06],
      [82.35, 7.11],
      [1.32, 7.29],
    ],
    0xd6cfbe,
  );
  // Short branches rise toward the same grey double door.
  strip(p, left, landing, x0, l, 0.391, 4.631);
  strip(p, landing, right, r, x1, 0.391, 4.631);
  p.box((l + r) / 2, -0.21, 2.37, r - l, landing + 0.21, 4.66, concrete);
  for (const [a, b, A, B] of [
    [x0, l, left, landing],
    [r, x1, landing, right],
  ]) {
    guard(p, a, 4.566, b, 4.566, A, B);
    guard(p, a, 0.78, b, 0.78, A, B);
  }
  for (let j = 0; j < 2; j++) {
    const top = blend(landing, front, (j + 1) / 3);
    p.box((l + r) / 2, -0.25, 5.197 + j * 1.044, r - l, top + 0.25, 1.09, stone);
    p.box((l + r) / 2, top - 0.096, 5.197 + j * 1.044, r - l, 0.107, 1.176, edge);
  }
  for (const x of [l + 0.25, r - 0.25]) guard(p, x, 4.61, x, 7.18, landing, front);

  // The outer run rises to the north turn. The inner run climbs back
  // toward a landing at the west wall of the building.
  p.apron(
    [
      [35, -57.96],
      [78.66, -57.96],
      [78.61, -71.63],
      [35, -72.74],
    ],
    0x928b82,
  );
  strip(p, entry, turn, 48.11, 71.53, -69.31, -64.69);
  strip(p, high, turn, 47.03, 71.53, -64.648, -60.13);
  p.box(41.64, -0.36, -61.368, 10.78, high + 0.36, 6.682, concrete);
  p.box(73.85, -0.45, -64.72, 4.64, turn + 0.45, 9.18, concrete);
  for (const [x, z, a, b, y, end] of [
    [48.11, -69.21, 71.53, -69.21, entry, turn],
    [48.11, -64.81, 71.53, -64.81, entry, turn],
    [47.03, -64.55, 71.53, -64.55, high, turn],
    [47.03, -60.24, 71.53, -60.24, high, turn],
    [71.53, -69.21, 76.07, -69.21, turn, turn],
    [71.53, -60.24, 76.07, -60.24, turn, turn],
    [76.07, -69.21, 76.07, -60.24, turn, turn],
    [36.37, -64.55, 36.37, -58.13, high, high],
    [36.37, -64.55, 47.03, -64.55, high, high],
    [46.91, -60.24, 46.91, -58.13, high, high],
  ])
    guard(p, x, z, a, b, y, end);
}
