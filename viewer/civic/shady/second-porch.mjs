// Grade II, looking south across walk 231. This porch has one open
// side. The stairs point into the playground, the ramp runs west.
import { arcade } from "../../shopfronts/arcade.mjs";
import { rail } from "../../district-stonework.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";
import { timberRail } from "./timber-rail.mjs";

const oak = { post: 0x805235, cap: 0x71452c, hardwood: 0xa36f47 };
const y = 2.934,
  high = 13.348,
  left = 3.268,
  right = 10.377,
  lip = -0.563,
  toe = 3.916,
  beam = 0x958c83,
  sill = 0xccc7bd;

export function secondPorch(f, p) {
  const x = 6.932,
    grade = (a, d) => (f.rise?.(a, d) ?? 0) + 0.38,
    walk = grade((left + right) / 2, toe),
    ramp = approach(f, p, grade),
    at = (d) => blend(y, walk, (d - lip) / (toe - lip));
  f.recess = arcade(f, 10.233, [[-Infinity, Infinity, 4.397]]);
  f.walkLevel = (a, d) => {
    if (a >= high) return ramp(a, d);
    if (d < -4.41) return;
    if (a >= left && a <= right && d >= lip && d < toe) return at(d);
    if (a >= 0.04 && a < high && d <= lip) return y;
  };

  // A shallow eave below the larger, recessed band of high windows.
  p.box(x, 10.038, -1.949, 13.819, 0.456, 5.466, beam);
  p.box(x, 10.312, 0.528, 13.867, 0.318, 0.448, sill);
  for (const [a, b] of [
    [-0.282, 0.296],
    [13.609, 13.057],
  ]) {
    rail(p, a, 10.368, x, 14.347, 0.226, 0.394, 1.285, beam);
    rail(p, a, 10.594, x, 14.553, 0.862, 0.188, 0.173, sill);
    p.box(b, y - 0.047, -0.528, 0.53, 7.416, 0.518, oak.hardwood);
    p.box(b, y, -0.528, 0.586, 0.456, 0.611, oak.post);
    p.box(b, 9.663, -0.528, 0.748, 0.431, 0.787, oak.post);
  }
  // Door leaf, side lights and kick panels, under the gable.
  for (const side of [-1, 1]) {
    const u = x + side * 1.453;
    p.box(u, y, -4.246, 2.854, 7.124, 0.246, 0x6b4430);
    p.box(u, 3.319, -4.087, 2.354, 2.277, 0.134, 0x82503a);
    glazing(f, p, u, 6.105, 2.163, 3.284, { kind: 3, tint: oak.post, z: -4.053 });
    p.box(x + side * 0.293, 5.541, -3.89, 0.142, 0.598, 0.241, 0xcac6b4);
    glazing(f, p, x + side * 4.206, 4.353, 1.781, 5.047, { z: -4.055, transom: 1.583, tint: 0x57514e });
  }

  p.box(high / 2, y - 0.845, -2.539, high, 0.844, 4.009, oak.post);
  p.box(high / 2, y - 0.216, -2.531, high + 0.082, 0.219, 4.059, oak.hardwood);
  for (const a of [0.303, 5.093, 9.567, 13.052]) p.box(a, -1.01, -0.943, 0.4, 3.724, 0.438, oak.cap);
  for (const [a, b] of [
    [0.29, left],
    [right, high],
  ])
    timberRail(f, p, [a, lip], [b, lip], y, y, 0, oak);
  // The handrail and the eye level share the same endpoints.
  for (const a of [left, right]) {
    const q = pivot(p, a, lip, -Math.PI / 2),
      len = toe - lip;
    rail(q, 0, y - 0.331, len, walk - 0.331, 0, 0.543, 0.292, oak.cap);
    rail(q, 0, y + 2.783, len, walk + 2.783, 0, 0.212, 0.29, oak.hardwood);
    for (const s of [0, len]) q.box(s, at(lip + s) - 0.296, 0, 0.257, 3.273, 0.274, oak.post);
  }
  const step = (toe - lip) / 4;
  for (let i = 0; i < 4; i++) {
    const z = lip + step * (i + 0.5),
      h = at(z);
    p.box((left + right) / 2, h - 0.662, z, right - left, 0.661, step + 0.015, oak.post);
    p.box((left + right) / 2, h - 0.155, z + 0.018, right - left, 0.152, step + 0.108, 0xa67c59);
  }
  if (f.fine) {
    for (let i = 1; i < 6; i++) p.box(high / 2, y - 0.014, lip - i * 0.639, high, 0.029, 0.029, oak.cap);
  }
}

// The new ramp is estimated from the two perpendicular returns in the
// later orthophoto. Its level head reaches the retained entry landing.
// Keep the walk level, the two deck slopes and the guards together.
const inside = 17.604,
  bend = 27.341,
  outside = 32.942,
  low = 47.357,
  far = 5.058,
  back = -6.052;
function approach(f, p, grade) {
  const base = grade(low, (back + lip) / 2);
  const mid = blend(y, base, (bend - inside) / (bend - inside + low - outside));
  const ramp = (a) =>
    a < outside ? blend(y, mid, (a - inside) / (bend - inside)) : blend(mid, base, (a - outside) / (low - outside));
  function landing(a, b, d, z, h) {
    p.box((a + b) / 2, h - 0.245, (d + z) / 2, b - a, 0.244, z - d, 0xa98461);
    for (const u of [a + 0.152, b - 0.152])
      for (const v of [d + 0.164, z - 0.173]) p.box(u, -1.436, v, 0.348, h + 1.205, 0.372, oak.cap);
    if (f.fine) {
      const n = Math.ceil((z - d) / 0.788);
      for (let i = 1; i < n; i++) p.box((a + b) / 2, h - 0.018, blend(d, z, i / n), b - a, 0.029, 0.021, oak.cap);
    }
  }
  function edge(a, b, h, s) {
    const q = pivot(p, ...a, Math.atan2(a[1] - b[1], b[0] - a[0])),
      len = Math.hypot(a[0] - b[0], a[1] - b[1]);
    q.box(len / 2, h - 0.541, 0, len, 0.671, 0.183, oak.post);
    timberRail(f, p, a, b, h, h, s, oak);
  }
  landing(high, inside, -4.386, lip, y);
  landing(high, inside, lip, far, y);
  landing(bend, outside, back, far, mid);
  for (const [a, b, h] of [
    [[high, lip], [high, far], y],
    [[high, far], [inside, far], y],
    [[inside, -4.346], [inside, lip], y],
    [[bend, far], [outside, far], mid],
    [[outside, far], [outside, lip], mid],
    [[bend, lip], [bend, back], mid],
    [[bend, back], [outside, back], mid],
  ])
    edge(a, b, h, 0);
  for (const [a, b, d, z] of [
    [inside, bend, lip, far],
    [outside, low, back, lip],
  ]) {
    rail(p, a, ramp(a) - 0.105, b, ramp(b) - 0.105, (d + z) / 2, 0.209, z - d, 0xa78465);
    for (const [t, s] of [
      [z, -1],
      [d, 1],
    ]) {
      rail(p, a, ramp(a) - 0.469, b, ramp(b) - 0.469, t, 0.562, 0.234, oak.post);
      const n = Math.ceil((b - a) / 5.18);
      for (let j = 1; j < n; j++) {
        const u = blend(a, b, j / n);
        p.box(u, -1.504, t, 0.341, ramp(u) + 0.971, 0.328, oak.cap);
      }
      timberRail(f, p, [a, t], [b, t], ramp(a), ramp(b), s, oak);
    }
    if (f.fine) {
      const planks = Math.ceil((b - a) / 0.67);
      for (let j = 1; j < planks; j++) {
        const u = blend(a, b, j / planks);
        p.box(u, ramp(u) - 0.014, (d + z) / 2, 0.023, 0.031, z - d, oak.cap);
      }
    }
  }
  return (a, d) => {
    if (a < high || a > low || d > far || d < back) return;
    if (a <= inside) return d >= -4.386 ? y : undefined;
    if (a < bend) return d >= lip ? ramp(a) : undefined;
    if (a <= outside) return mid;
    if (d <= lip) return ramp(a);
  };
}
