import { arcade } from "../../shopfronts/arcade.mjs";
import { rail } from "../../district-stonework.mjs";
import { glazing } from "../glazing.mjs";
import { guard } from "./seventh-windows.mjs";
import { blend } from "../ramp-rails.mjs";

const white = 0xd4d0c8,
  gray = 0xa59f94,
  beam = 0xbfb9ac,
  slate = 0x5a5956,
  timber = 0x835239;
const at = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.379;

function single(f, p, x, y, z) {
  p.box(x, y, z, 3.226, 7.009, 0.212, timber);
  glazing(f, p, x, y + 0.648, 2.641, 6.02, { kind: 3, tint: timber, z: z + 0.166, bar: 0.191, transom: 1.022 });
  p.box(x + 1.276, y + 2.917, z + 0.294, 0.137, 0.726, 0.147, 0xcfb57e);
}

export function westPorch(f, p) {
  f.recess = arcade(f, 8.931, [[-Infinity, Infinity, 4.631]]);
  const x = f.w / 2,
    y = 0.562;
  p.box(x, y - 0.856, -2.187, f.w + 0.584, 0.782, 5.439, 0x9f9b92);
  p.box(x, y - 0.189, -2.027, f.w + 0.712, 0.196, 5.452, white);
  p.box(x, 8.934, -2.172, f.w + 0.731, 0.413, 5.886, beam);
  for (const u of [1.205, f.w - 1.205]) {
    p.column(u, y, -0.349, 0.513, 8.422, white);
    p.column(u, y - 0.024, -0.349, 0.703, 0.304, beam);
    p.column(u, 8.632, -0.349, 0.742, 0.291, white);
    p.box(u, 8.629, -2.516, 0.436, 0.471, 5.914, white);
  }
  single(f, p, x, y, -4.517);
  const low = at(f, x, 3.215);
  for (let i = 0; i < 2; i++) {
    const h = blend(y, low, (i + 1) / 3);
    p.box(x, h - 0.421, 1.031 + i * 0.978, 7.107, 0.382, 1.024, beam);
    p.box(x, h - 0.084, 1.047 + i * 0.978, 7.265, 0.087, 1.069, white);
  }
  p.box(2.225, 4.039, -4.399, 0.564, 0.626, 0.331, slate);
}

// On the east wall the small gable marks the glazed center of the
// portico. The approach on its north side continues toward the drive.
export function eastPorch(f, p) {
  const x = 9.559,
    h = 1.502;
  f.recess = arcade(f, 8.595, [
    [-Infinity, 6.303, 5.731],
    [6.303, 12.848, 0.413],
    [12.848, Infinity, 5.731],
  ]);
  p.box(x, 8.545, -2.932, f.w + 1.222, 0.356, 7.035, beam);
  p.box(f.w / 2, -1.5, -2.812, f.w + 0.242, h + 1.418, 6.293, 0x9c9589);
  // Close the return at the back of the two recessed doors, keeping
  // the short ends of the landing open to the walk.
  p.box(f.w / 2, 1.247, -6.279, f.w + 0.16, 7.47, 1.138, 0xaba79e);
  p.box(f.w / 2, h - 0.191, -2.812, f.w + 0.211, 0.189, 6.385, beam);
  p.box(x, 7.859, -2.694, 6.687, 0.804, 5.788, white);
  for (const side of [-1, 1]) {
    const a = x + side * 3.194;
    p.box(a, h, -2.732, 0.217, 6.69, 5.909, beam);
    p.box(a, h, 0.029, 0.423, 7.353, 0.429, white);
    p.box(x + side * 9.254, h, -0.293, 0.501, 7.259, 0.514, white);
    glazing(f, p, x + side * 1.37, h + 1.578, 2.389, 4.902, { kind: 4, z: 0.09, tint: white, bar: 0.161 });
    p.box(x + side * 1.439, h, 0, 2.797, 1.437, 0.466, white);
    if (f.fine)
      for (let j = 0; j < 7; j++)
        p.box(x + side * (0.216 + j * 0.391), h + 0.189, 0.234, 0.263, 1.084, 0.114, gray);
    single(f, p, x + side * 6.255, h, -5.501);
  }
  p.box(x, h, 0.261, 0.281, 6.873, 0.396, white);
  p.box(x, h + 1.352, 0.254, 6.493, 0.118, 0.451, white);
  p.form(
    [
      [x - 3.273, 8.728],
      [x, 10.972],
      [x + 3.273, 8.728],
    ],
    0.367,
    gray,
  );
  for (const d of [-1, 1]) {
    const side = x + d * 3.306;
    const [a, b, c, y] = d === 1 ? [x, 10.99, side, 8.692] : [side, 8.692, x, 10.99];
    rail(p, a, b, c, y, 0.477, 0.241, 0.313, white);
    rail(p, a, b + 0.168, c, y + 0.168, 0.508, 0.107, 0.353, slate);
  }
  p.box(x, 8.579, 0.361, 6.789, 0.259, 0.472, white);
  // A short set of steps on the opposite side of the glazing.
  const bottom = at(f, 2.98, 3.647);
  for (let i = 0; i < 3; i++) {
    const top = blend(h, bottom, (i + 1) / 3);
    p.box(3.152, top - 0.481, 0.921 + i * 1.082, 6.053, 0.474, 1.135, beam);
    p.box(3.152, top - 0.096, 0.953 + i * 1.082, 6.122, 0.101, 1.192, white);
  }
  const start = f.w,
    end = 32.527,
    lo = -4.294,
    hi = -0.088;
  const level = (a, b) => {
    // The upper edge of the path is higher in Walk's terrain grid.
    // Join it at the foot. Never put a board under the ground surface.
    const target = blend(h, at(f, end, b), (a - start) / (end - start));
    return Math.max(at(f, a, b), target);
  };
  f.walkLevel = (a, b) => {
    if (b >= lo && b <= hi && a > start && a <= end) return level(a, b);
    if (a > 0.121 && a < 6.199 && b > 0 && b <= 3.647) return blend(h, at(f, a, 3.647), b / 3.647);
  };
  const n = f.fine ? 24 : 3;
  for (let i = 0; i < n; i++) {
    const a = blend(start, end, i / n),
      b = blend(start, end, (i + 1) / n);
    p.form(
      [
        [a, level(a, lo), lo],
        [b, level(b, lo), lo],
        [b, level(b, hi), hi],
        [a, level(a, hi), hi],
      ],
      0,
      i % 2 ? 0xb0a696 : 0xb6ad9d,
      "plan",
    );
  }
  for (const z of [lo, hi]) {
    guard(p, start, z, end, z, h, level(end, z));
    rail(p, start, h - 0.174, end, level(end, z) - 0.174, z, 0.379, 0.14, beam);
  }
}

export function bow(f, p) {
  const x = f.w / 2;
  p.box(x, -2.31, 0.059, f.w + 0.1, 3.571, 0.243, 0x978d80);
  p.box(x, 1.204, 0.119, f.w + 0.122, 0.113, 0.195, gray);
  for (const y of [3.796, 12.062]) {
    glazing(f, p, x, y, f.w - 0.226, 4.813, { tint: beam, z: 0.193, bar: 0.104, rows: 2, cols: 1 });
    p.box(x, y - 0.217, 0.196, f.w + 0.214, 0.161, 0.294, white);
    p.box(x, y + 4.967, 0.133, f.w + 0.232, 0.227, 0.306, beam);
  }
  p.box(x, 8.954, 0.246, f.w + 0.446, 0.253, 0.658, slate);
  p.box(x, 9.206, 0.151, f.w + 0.228, 0.111, 0.441, gray);
  p.box(x, 17.114, 0.207, f.w + 0.365, 0.317, 0.529, slate);
}
