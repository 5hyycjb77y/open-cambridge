// Open timber balustrades on the lower school porches. Pass the
// direction toward the ramp to add the two metal handrails.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

const steel = 0xc7c8c5;

export function timberRail(f, p, [x, z], [a, b], h, y, inner, { post, cap, hardwood }) {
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
