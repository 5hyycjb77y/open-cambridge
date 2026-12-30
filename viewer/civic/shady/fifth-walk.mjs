// 504. Path 224 crosses the entrances on both sides. There are two short
// sets of exterior steps on the play side and a ramp to the north.
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";
import { timberRail } from "./timber-rail.mjs";

export const fifthRail = [-67335, -22706, -67551, -22761];
const white = 0xdad6ce,
  paint = 0xbab6ae,
  cream = 0xf0e8da,
  wood = 0x906e4e,
  dark = 0x534335,
  stone = 0x8b8276;
const trim = { post: paint, cap: stone, hardwood: white };
const grade = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.377;

function door(f, p, x, y, d, side) {
  p.box(x, y, d, 3.376, 6.872, 0.213, 0x74543b);
  glazing(f, p, x, y + 2.743, 2.589, 3.523, { z: d + 0.174, kind: 3, tint: dark, transom: 0.918 });
  p.box(x, y + 0.321, d + 0.092, 2.634, 1.991, 0.132, wood);
  p.box(x + side * 1.261, y + 2.474, d + 0.35, 0.137, 0.712, 0.198, 0xbab3a4);
  p.box(x, y + 0.013, d + 0.172, 3.604, 0.085, 0.632, stone);
  for (const s of [-1, 1]) p.box(x + s * 1.692, y, d + 0.139, 0.141, 6.983, 0.307, white);
  p.box(x, y + 6.845, d + 0.151, 3.688, 0.214, 0.31, cream);
}

export function playExit(f, p, east) {
  const x = east ? 6.161 : 3.067,
    top = east ? 1.675 : 1.503,
    end = east ? 4.521 : 4.193,
    lip = east ? 0.625 : 0.642,
    left = x - 2.23,
    right = x + 2.23,
    base = grade(f, x, end);
  f.recess = arcade(f, top + 7.341, [
    [-Infinity, left, 0],
    [left, right, 1.911],
    [right, Infinity, 0],
  ]);
  p.box(x, top - 0.322, -0.527, right - left, 0.316, 2.39, stone);
  for (const a of [left, right]) p.box(a, top - 0.887, -0.959, 0.238, 8.219, 1.968, paint);
  p.box(x, top + 7.115, -0.654, right - left + 0.326, 0.357, 2.641, white);
  door(f, p, x, top, -1.709, east ? 1 : -1);
  const level = (d) => blend(top, base, (d - lip) / (end - lip));
  f.walkLevel = (a, d) => (a > left && a < right && d > -1.854 && d <= end ? level(d) : undefined);
  // Walk 224 stops just short of the lowest riser in both notches.
  // Match the two different offsets at the end of the mapped path.
  p.apron(
    [
      [left - 0.163, end - 0.33],
      [right + 0.163, end - 0.33],
      [east ? 8.768 : 4.654, 6.436],
      [east ? 3.564 : -0.027, 6.436],
    ],
    0xe6e4dc,
  );
  const n = east ? 3 : 4,
    tread = (end - lip) / n;
  for (let i = 0; i < n; i++) {
    const z = lip + (i + 0.5) * tread,
      h = level(z);
    p.box(x, -1.516, z, right - left, h + 1.383, tread, paint);
    p.box(x, h - 0.141, z + 0.037, right - left + 0.178, 0.145, tread + 0.068, 0xad9077);
  }
  for (const a of [left, right]) {
    // Open handrails and a stringer under each side of the steps.
    const q = pivot(p, a, lip, -Math.PI / 2);
    rail(q, 0, top - 0.35, end - lip, base - 0.35, 0, 0.435, 0.21, stone);
    rail(q, 0, top + 3.013, end - lip, base + 3.013, 0, 0.162, 0.254, white);
    rail(q, 0, top + 1.583, end - lip, base + 1.583, 0, 0.119, 0.144, paint);
    for (const d of [lip, end]) p.box(a, level(d) - 0.287, d, 0.191, 3.503, 0.211, paint);
  }
}

export function northPorch(f, p) {
  const x = f.w / 2,
    top = 2.262,
    d = -4.832,
    lip = -0.501,
    bottom = -22.347,
    head = -3.378;
  f.recess = arcade(f, 9.342, [[-Infinity, Infinity, -d]]);
  p.box(x, 9.286, -2.252, f.w + 0.21, 0.241, 5.409, paint);
  p.box(x, 9.509, 0.361, f.w + 0.546, 0.263, 0.412, white);
  p.box(x, 9.718, 0.342, f.w + 0.677, 0.088, 0.579, 0x53514e);
  for (const s of [-1, 1]) {
    const a = x + s * 3.753;
    p.box(a, top - 0.032, -0.244, 0.36, 7.438, 0.382, paint);
    p.box(a, top - 0.099, -0.244, 0.412, 0.412, 0.419, stone);
    p.box(a, 8.92, -0.244, 0.571, 0.389, 0.58, white);
    glazing(f, p, x + s * 2.892, top + 1.465, 1.47, 4.852, { z: d + 0.169, tint: dark, rows: 2 });
  }
  door(f, p, x, top, d + 0.174, -1);
  const pad = (a, b, back, front, y) => {
    p.box((a + b) / 2, y - 0.283, (back + front) / 2, b - a, 0.281, front - back, 0xb19c82);
    p.box((a + b) / 2, y - 0.693, front - 0.082, b - a, 0.486, 0.224, stone);
    for (const u of [a + 0.24, b - 0.24]) p.box(u, -0.615, (back + front) / 2, 0.353, y + 0.414, 0.393, paint);
  };
  pad(0.01, 7.931, d, lip, top);
  // The original survey line runs at a slight angle to the wall.
  const outside = (a) => blend(-1.365, -2.065, (a - bottom) / (-0.043 - bottom)),
    inside = -5.047,
    low = grade(f, bottom, (inside + outside(bottom)) / 2);
  pad(head, 0.01, d, outside(head), top);
  const height = (a) => blend(low, top, (a - bottom) / (head - bottom));
  const at = (a, z) => a >= bottom && a < head && z >= inside && z <= outside(a);
  f.walkLevel = (a, z) => {
    if (at(a, z)) return height(a);
    if (a < head || a > 7.931 || z < d || z > 1.033) return;
    if (a < 0.01) return z <= outside(head) ? top : undefined;
    return blend(top, grade(f, a, 1.033), (z - lip) / (1.033 - lip));
  };
  // Run individual boards out to the taper. Match the walking surface
  // and fix the white rail along the recorded outer edge.
  const n = f.fine ? 35 : 9;
  for (let j = 0; j < n; j++) {
    const l = blend(bottom, head, j / n),
      r = blend(bottom, head, (j + 1) / n),
      mid = (l + r) / 2;
    const end = outside(mid);
    rail(p, l, height(l) - 0.101, r, height(r) - 0.101, (inside + end) / 2, 0.197, end - inside, 0xad9987);
    if (f.fine && j > 0) p.box(l, height(l) - 0.016, (inside + end) / 2, 0.021, 0.035, end - inside, stone);
  }
  timberRail(f, p, [bottom, outside(bottom)], [head, outside(head)], low, top, -1, trim);
  timberRail(f, p, [head, outside(head)], [0.01, outside(0)], top, top, 0, trim);
  const run = pivot(p, 0, inside + 0.427, 0);
  rail(run, bottom, low + 0.095, head, top + 0.095, 0, 0.193, 0.153, paint);
  for (const y of [2.133, 3.142]) rail(run, bottom, low + y, head, top + y, 0, 0.108, 0.125, white);
  for (const a of [bottom, -16.025, -9.719, head]) run.box(a, height(a) - 0.323, 0, 0.184, 3.529, 0.184, paint);
  timberRail(f, p, [0.01, lip], [0.01, outside(0)], top, top, 0, trim);
  timberRail(f, p, [7.931, lip], [7.931, d], top, top, 0, trim);
  const target = grade(f, x, 1.021);
  p.box(x, (top + target) / 2 - 0.392, 0.263, f.w - 0.597, 0.392, 1.536, 0xaf947f);
  p.box(x, top - 0.167, -0.444, f.w - 0.54, 0.156, 0.159, white);
}
