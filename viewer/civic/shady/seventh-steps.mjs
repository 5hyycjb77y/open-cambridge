// Two short stairs on the western end of 507. Both run east, but the
// southern one turns under a side door and the northern one enters a
// recess. Coordinates are those of the narrow wall facing the field.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

const wood = 0xb3a493,
  white = 0xd1c8b4,
  iron = 0x6b6560,
  earth = 0x9f9584;
const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.378;
export const fieldLevel = (f) => (f.rise ? 3.885 : 2.893);
export const upperLevel = (f) => (f.rise ? 4.37 : 2.976);

function guard(p, x, z, u, v, y, h) {
  const d = Math.hypot(u - x, v - z);
  const q = pivot(p, x, z, Math.atan2(z - v, u - x));
  const n = Math.ceil(d / 0.49);
  for (let j = 0; j <= n; j++) {
    const post = j === 0 || j === n;
    const s = post ? 0.224 : 0.082;
    q.box((d * j) / n, blend(y, h, j / n) - (post ? 0.31 : 0), 0, s, post ? 3.621 : 3.03, s, post ? iron : white);
  }
  for (const h0 of [0.263, 3.027]) rail(q, 0, y + h0, d, h + h0, 0, 0.141, 0.221, white);
  rail(q, 0, y + 3.16, d, h + 3.16, 0, 0.131, 0.295, iron);
}

export function stairs(f, p) {
  const footprints = [];
  function run(a, b, c, back, front, level, upperBack, n) {
    const mid = (back + front) / 2,
      wide = front - back,
      low = ground(f, a, mid);
    const height = (x) => blend(low, level, (x - a) / (b - a));
    footprints.push((x, z) => {
      if (x >= a && x <= c && z <= front && z >= (x < b ? back : upperBack)) return height(x);
    });
    const w = (b - a) / n;
    p.box((b + c) / 2, -0.813, (upperBack + front) / 2, c - b, level + 0.566, front - upperBack, earth);
    p.box((b + c) / 2, level - 0.264, (upperBack + front) / 2, c - b, 0.274, front - upperBack, white);
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.5) * w,
        h = height(x);
      p.box(x, -0.397, mid, w, h + 0.351, wide, wood);
      p.box(x - 0.055, h - 0.128, mid, w + 0.135, 0.147, wide + 0.159, white);
    }
    for (const z of [back + 0.111, front - 0.111]) {
      guard(p, a, z, b, z, low, level);
      rail(p, a, low - 0.298, b, level - 0.295, z, 0.417, 0.234, iron);
    }
    guard(p, b, front - 0.111, c - 0.108, front - 0.111, level, level);
    if (upperBack === back) guard(p, b, back + 0.111, c - 0.108, back + 0.111, level, level);
    else guard(p, b, back + 0.111, b, upperBack + 0.162, level, level);
  }
  run(-34.08, -29.147, -25.634, -3.767, 2.01, fieldLevel(f), -9.438, 6);
  run(-42.319, -37.588, -32.804, -31.921, -26.667, upperLevel(f), -31.921, 5);
  f.walkLevel = (x, z) => footprints[0](x, z) ?? footprints[1](x, z);
  p.apron(
    [
      [-43.11, -31.72],
      [-41.34, -31.72],
      [-41.34, -26.67],
      [-43.11, -26.67],
    ],
    0xb6ab98,
  );
  p.apron(
    [
      [-35.69, -3.861],
      [-33.76, -3.861],
      [-33.76, 1.986],
      [-35.66, 1.986],
    ],
    0xafa18e,
  );
}
