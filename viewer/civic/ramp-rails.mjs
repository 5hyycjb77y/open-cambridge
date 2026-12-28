import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";

export const railPaint = 0x3c4847;
export const blend = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

// A post and its inclined rails share endpoints with the ramp deck.
export function guard(p, x, z, u, v, a, b, solid = false) {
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
