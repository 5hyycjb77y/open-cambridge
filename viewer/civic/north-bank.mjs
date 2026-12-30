// Lower parking is at the base of the slope. City walls 196 and 197
// already mark the two edges. Draw the return by the upper bank, lattice
// and the stair beside 196. Taper the upper landing into Walk's terrain.
import { pivot } from "../neighborhood-joinery.mjs";
import { blend, guard } from "./ramp-rails.mjs";
import { stroke } from "../district-stonework.mjs";

const plaster = 0xaaa9a7,
  light = 0xd2d0c7,
  granite = 0xb2a291,
  metal = 0x949898;
const low = 9.56,
  top = 1.48,
  end = -11.54,
  left = 36.74,
  right = 41.72;
const mid = (left + right) / 2;

function screen(f, p) {
  const q = pivot(p, 36.34, 4.16, Math.PI / 2);
  const width = 9.52;
  q.box(width / 2, -0.3, 0, width, 4.87, 0.62, plaster);
  q.box(width / 2, 4.32, 0, width + 0.18, 0.32, 0.83, light);
  for (const x of [0, 4.77, width]) q.box(x, 4.57, 0, 0.21, 2.72, 0.21, metal);
  for (const y of [4.61, 7.12]) q.box(width / 2, y, 0, width + 0.12, 0.16, 0.22, light);
  if (f.dist > 270) return;
  for (let i = -4; i < 16; i++) {
    const x = i * 0.613,
      a = Math.max(x, 0),
      b = Math.min(x + 2.22, width);
    if (a >= b) continue;
    stroke(q, a, 4.77 + a - x, b, 4.77 + b - x, 0.023, 0.078, light);
    stroke(q, a, 7.03 - (a - x), b, 7.03 - (b - x), 0.099, 0.083, light);
  }
}
export function bank(f, p) {
  // Splayed cheek on the left, meeting the recessed door.
  p.form(
    [
      [-15.5, 0],
      [-15.5, 9.14],
      [-8.86, 9.14],
      [1.84, 3.84],
      [1.84, 0],
    ],
    0.75,
    plaster,
  );
  for (const [x, y] of [
    [-15.5, 9.14],
    [1.84, 3.84],
  ]) {
    p.form(
      [
        [x, 0, -6.9],
        [x, y, -6.9],
        [x, y, 0.75],
        [x, 0, 0.75],
      ],
      0,
      plaster,
      "side",
    );
  }
  p.form(
    [
      [-8.86, 9.14, -6.9],
      [-8.86, 9.14, 0.75],
      [1.84, 3.84, 0.75],
      [1.84, 3.84, -6.9],
    ],
    0,
    light,
    "plan",
  );
  p.box(-12.18, 9, -3.075, 6.73, 0.151, 7.74, light);
  screen(f, p);
  const ground = (x, z) => (f.rise?.(x, z) ?? 0) + 0.37;
  const upper = f.rise ? 4.34 : 3.97;
  // Angle the back of the landing past the corner of the garage.
  const flat = -4.63,
    corner = -6.48;
  const inner = (z) => blend(left, 38.11, (flat - z) / (flat - corner));
  const level = (x, z) =>
    blend(upper, ground(x, z >= top ? low : end), z >= top ? (z - top) / (low - top) : (flat - z) / (flat - end));
  f.walkLevel = (x, z) => {
    if (x < inner(z) || x > right || z > low || z < end) return;
    return level(x, z);
  };
  const width = right - left,
    foot = ground(mid, low),
    count = 8,
    step = (low - top) / count;
  for (let i = 0; i < count; i++) {
    const y = blend(upper, foot, (i + 1) / (count + 1));
    p.box(mid, -1.96, top + (i + 0.5) * step, width, y + 1.96, step, granite);
    p.box(mid, y - 0.11, top + (i + 0.5) * step + 0.04, width + 0.04, 0.123, step + 0.1, light);
  }
  guard(p, right - 0.1, top, right - 0.1, low, upper, foot);
  p.box(mid, -1.9, (flat + top) / 2, width, upper + 1.9, top - flat, granite);
  p.box(mid, upper - 0.183, (flat + top) / 2, width, 0.192, top - flat, light);
  for (const [a, b] of [
    [flat, corner],
    [corner, end],
  ]) {
    const surface = (x, z) => [x, level(x, z), z];
    for (const [x, u, v] of [
      [inner(a), inner(b), mid],
      [right, right, mid],
    ]) {
      const fwd = surface(x, a),
        aft = surface(u, b);
      p.form([fwd, surface(v, a), surface(v, b), aft], 0, light, "plan");
      p.form([fwd, aft, [u, -1.9, b], [x, -1.9, a]], 0, granite, "side");
    }
  }
  guard(p, right - 0.1, flat, right - 0.1, top, upper, upper);
}
