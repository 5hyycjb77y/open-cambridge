// The right angle in path 224 is a single timber landing beside 501.
// The three fence runs locate the side rails. Only replace exact matches
// with the drawing active, leaving the path and the source lines alone.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

export const admissionRails = new Map([
  [11500, [-69251, -22160, -69229, -22267, -69293, -22280]],
  [12370, [-69204, -22151, -69181, -22261, -69154, -22253]],
  [12371, [-69144, -22314, -69279, -22344]],
]);

export const threshold = 1.932;
const post = 0xc5c0b6,
  dark = 0x585957,
  planks = 0xb7ab98;
const left = 12.739,
  right = 19.051,
  end = 14.105;
const back = 6.594,
  front = 11.401,
  foot = 30.084;
const grade = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.382;

// The mapped ground rises faster than the ground returns along the
// return. Keep the landing level and ease both arms back onto Walk.
function level(f, x, z) {
  if (x < left || z < 0) return;
  if (x <= right && z <= end)
    return z <= front ? threshold : blend(threshold, grade(f, x, end), (z - front) / (end - front));
  if (x <= foot && z >= back && z <= front)
    return blend(threshold, grade(f, foot, z), (x - right) / (foot - right));
}

function hand(f, p, x, z, a, b, intervals, first = true) {
  const length = Math.hypot(a - x, b - z);
  const q = pivot(p, x, z, Math.atan2(z - b, a - x));
  const at = (t) =>
    level(f, Math.min(foot, Math.max(left, blend(x, a, t))), Math.min(end, Math.max(0, blend(z, b, t))));
  for (let i = 0; i <= intervals; i++) {
    const d = (i * length) / intervals,
      h = at(i / intervals);
    if (first || i > 0) q.box(d, h - 0.471, 0, 0.193, 3.658, 0.192, post);
    if (!i) continue;
    const u = d - length / intervals,
      v = at((i - 1) / intervals);
    rail(q, u, v - 0.208, d, h - 0.208, 0, 0.425, 0.144, 0x897f73);
    rail(q, u, v + 2.939, d, h + 2.939, 0, 0.125, 0.134, dark);
    rail(q, u, v + 3.186, d, h + 3.186, 0, 0.102, 0.251, post);
  }
}

export function approach(f, p) {
  const y = threshold;
  f.walkLevel = (x, z) => level(f, x, z);
  const plank = (x, z, a, b, tint) => {
    const path = [
      [x, z],
      [a, z],
      [a, b],
      [x, b],
    ].map(([u, v]) => [u, level(f, u, v), v]);
    p.form(path, 0, tint, "plan");
  };
  // Cross boards turn at the inside post. The two slopes have their
  // own pitch, so no decking projects past the far edge of the rails.
  const part = (i) => (i % 4 === 0 ? 0xb3a692 : i % 4 === 1 ? 0xbaae9b : planks);
  const run = (u, v, n, across) => {
    if (!f.fine) n = 1;
    for (let i = 0; i < n; i++) {
      const a = blend(u, v, i / n),
        b = blend(u, v, (i + 1) / n);
      if (across) plank(left, a, right, b, part(i));
      else plank(a, back, b, front, part(i));
    }
  };
  run(0, front, 24, true);
  run(front, end, 6, true);
  run(right, foot, 23, false);
  hand(f, p, left, 0.225, left, front, 2);
  hand(f, p, left, front, left, end, 1, false);
  hand(f, p, right, 0.205, right, back, 1);
  hand(f, p, right, back, foot, back, 2, false);
  hand(f, p, right, end, right, front, 1);
  hand(f, p, right, front, foot, front, 2, false);
  p.box((left + right) / 2, y - 0.413, 0.322, right - left, 0.407, 0.548, 0x867f76);
}
