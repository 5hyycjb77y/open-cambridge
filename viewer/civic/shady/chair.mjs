import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";

// The tall slatted chairs in the two courts. Rake the back and
// round the top by varying the lengths of the seven upright slats.
export function chair(q, paint, shadow, accent) {
  for (const a of [-1, 1]) {
    q.box(a * 1.653, -0.152, 1.346, 0.31, 3.03, 0.367, paint);
    const side = pivot(q, a * 1.482, 0, Math.PI / 2);
    rail(side, -1.631, 1.921, 2.267, 0.093, 0, 0.429, 0.252, shadow);
    rail(side, -1.671, 1.965, 1.601, 1.127, 0, 0.238, 0.24, paint);
    q.box(a * 1.664, 2.829, 0.093, 0.734, 0.175, 3.974, paint);
  }
  q.box(0, 2.596, -1.536, 3.959, 0.228, 0.268, shadow);
  for (let j = 0; j < 9; j++) q.box(0, 1.213 + 0.093 * j, -1.361 + 0.355 * j, 3.193, 0.143, 0.333, paint);
  for (let i = -3; i <= 3; i++) {
    const h = 5.75 - 0.069 * i * i;
    const side = pivot(q, i * 0.43, -1.178, Math.PI / 2);
    rail(side, 0, 1.143, (h - 1.143) * 0.353, h, 0, 0.178, 0.397, i % 2 === 0 ? paint : accent);
  }
}
