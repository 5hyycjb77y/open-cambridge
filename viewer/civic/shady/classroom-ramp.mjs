// The west end of 505's landing extends into a long timber ramp.
// Join the first six feet to the terrain used by Walk, retaining the
// recorded mid-run slope, stair position and shared top elevation.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

const white = 0xd5cfc2,
  wood = 0xbaad99,
  shade = 0x898378,
  stone = 0xa79f93;
const start = 1.33,
  bend = 8.95,
  end = 38.46,
  side = 56.42,
  front = 4.854;
const left = 41.726,
  right = 48.333,
  toe = 9.331;
const ground = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.375;
export const level = 2.298;

function banister(f, p, x, z, a, b, h, y, stairs = false) {
  const len = Math.hypot(a - x, b - z),
    q = pivot(p, x, z, Math.atan2(z - b, a - x));
  const n = Math.ceil(len / 5.759);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    q.box(t * len, blend(h, y, t) - 0.331, 0, 0.25, 3.568, 0.261, white);
    if (i < n && f.fine)
      for (let j = 1; j < 10; j++) {
        const u = (i + j * 0.1) / n;
        q.box(u * len, blend(h, y, u) + 0.232, 0, 0.077, 2.883, 0.08, white);
      }
  }
  for (const [a, w, d, c] of [
    [-0.183, 0.397, 0.183, shade],
    [0.281, 0.141, 0.145, white],
    [3.067, 0.202, 0.192, shade],
    [3.208, 0.133, 0.352, white],
  ])
    rail(q, 0, h + a, len, y + a, 0, w, d, c);
  if (stairs) rail(q, 0, h + 2.463, len, y + 2.463, 0, 0.104, 0.241, white);
}

function panel(f, p, x, a, h, y) {
  const mid = (x + a) / 2,
    z = front / 2;
  const planks = Math.ceil((a - x) / 0.584);
  p.form(
    [
      [x, h, 0],
      [a, y, 0],
      [a, y, front],
      [x, h, front],
    ],
    0,
    wood,
    "plan",
  );
  p.form(
    [
      [x, -1.83],
      [a, -1.83],
      [a, y],
      [x, h],
    ],
    front,
    stone,
  );
  rail(p, x, h - 0.098, a, y - 0.098, front, 0.253, 0.195, white);
  banister(f, p, x, front - 0.111, a, front - 0.111, h, y);
  if (!f.fine) return;
  for (let i = 1; i < planks; i++) {
    const t = i / planks;
    p.box(blend(x, a, t), blend(h, y, t) - 0.016, z, 0.024, 0.028, front - 0.223, shade);
  }
  for (let j = x + 0.158; j < a; j += 2.616)
    p.box(j, -1.68, front + 0.046, 0.117, 1.367 + blend(h, y, (j - x) / (a - x)), 0.101, white);
}

export function ramp(f, p) {
  const low = ground(f, start, 3.733),
    mid = f.rise ? 0.473 : 0.763;
  const bottom = ground(f, (left + right) / 2, toe);
  const run = (x) =>
    x <= bend
      ? blend(low, mid, (x - start) / (bend - start))
      : x < end
        ? blend(mid, level, (x - bend) / (end - bend))
        : level;
  const stair = (z) => blend(level, bottom, (z - front) / (toe - front));
  f.walkLevel = (x, z) => {
    if (x >= start && x <= side && z >= (x < 32.39 ? 0 : -1.562) && z <= front) return run(x);
    if (x >= left && x <= right && z > front && z <= toe) return stair(z);
  };
  panel(f, p, start, bend, low, mid);
  panel(f, p, bend, end, mid, level);
  p.box((side + end) / 2, -1.53, 1.643, side - end, level + 1.325, 6.422, stone);
  p.box((side + end) / 2, level - 0.222, 1.643, side - end + 0.073, 0.224, 6.487, wood);
  if (f.fine)
    for (let x = end + 0.47; x < side; x += 0.547) p.box(x, level - 0.016, 1.67, 0.026, 0.034, 6.297, shade);
  // Short return under the overhanging roof of the entry.
  p.box(35.417, 0.093, -0.79, 6.093, 2.11, 1.607, stone);
  rail(p, 32.392, run(32.392) - 0.127, end, level - 0.127, -0.772, 0.314, 1.69, wood);
  banister(f, p, end, front - 0.111, left + 0.104, front - 0.111, level, level);
  banister(f, p, right - 0.104, front - 0.111, side - 0.115, front - 0.111, level, level);
  banister(f, p, side - 0.115, front - 0.111, side - 0.115, 0.343, level, level);
  const n = 5,
    d = (toe - front) / n;
  for (let j = 0; j < n; j++) {
    const z = front + d * (j + 0.5),
      y = stair(z);
    p.box((left + right) / 2, -1.917, z, right - left, y + 1.818, d, stone);
    p.box((left + right) / 2, y - 0.145, z + 0.062, right - left + 0.08, 0.158, d + 0.139, white);
  }
  for (const x of [left + 0.128, right - 0.128]) {
    banister(f, p, x, front, x, toe, level, bottom, true);
    if (f.fine)
      for (let j = 0; j < 4; j++)
        p.box(x, stair(front + (j + 0.46) * d) - 0.203, front + (j + 0.46) * d, 0.097, 0.615, 0.096, shade);
  }
  p.apron(
    [
      [0.02, 2.39],
      [1.626, 2.39],
      [1.626, 4.866],
      [4.984, 5.682],
      [4.981, 8.54],
      [3.877, 8.657],
      [0.333, 7.845],
      [-0.728, 5.445],
    ],
    0xbdb5ad,
  );
  p.apron(
    [
      [left - 0.489, front],
      [right + 0.419, front],
      [right + 0.419, toe + 0.726],
      [left - 0.489, toe + 0.726],
    ],
    0xcfc6b7,
  );
  // Planting beyond the ramp remains clear of both approaches.
  p.apron(
    [
      [4.93, 4.952],
      [left - 0.53, 4.952],
      [left - 0.53, 8.16],
      [5.083, 8.42],
    ],
    0x72644c,
    false,
    "bed",
  );
  p.apron(
    [
      [right + 0.47, 4.925],
      [56.482, 4.925],
      [56.62, 0.163],
      [87.636, 0.163],
      [88.53, 4.628],
      [85.449, 7.65],
      [right + 0.47, 8.15],
    ],
    0x77634a,
    false,
    "bed",
  );
}
