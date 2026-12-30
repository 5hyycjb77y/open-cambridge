// Paired leaves between sidelights at the end of each covered approach.
// The two paths rise in the survey. Meet Walk's interpolated ground at
// the outer ends while keeping each door level across its width.
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";
import { blend } from "../ramp-rails.mjs";

const dark = 0x373736,
  threshold = 0x9d9a94,
  frame = 0x555855;
function entryPath(f, p, y, east) {
  const x = f.w / 2,
    lip = east ? 4.475 : 3.231,
    foot = east ? 31.214 : 21.051,
    width = east ? 7.577 : 7.974;
  const level = (a, z) => {
    const at = (pos) => (f.rise?.(a, pos) ?? 0) + 0.386;
    return Math.max(at(z), blend(y, at(foot), (z - lip) / (foot - lip)));
  };
  f.walkLevel = (a, z) => {
    if (z >= 0 && z <= foot && Math.abs(a - x) < width / 2) return level(a, z);
  };
  p.box(x, y - 2.13, lip / 2 - 0.573, width, 2.075, lip + 1.143, 0x868580);
  p.box(x, y - 0.151, lip / 2 - 0.573, width, 0.151, lip + 1.146, threshold);
  const lo = x - width / 2,
    hi = x + width / 2;
  for (const sign of [-1, 1]) {
    const edge = x + (sign * width) / 2,
      outside = x + sign * (x - 0.098);
    p.apron(
      [
        [edge, 0.112],
        [outside, 0.112],
        [outside, lip + 3.226],
        [edge, lip + 3.226],
      ],
      0x8e785f,
      false,
      "bed",
    );
  }
  const n = f.fine ? Math.ceil((foot - lip) / 4.571) : 3;
  for (let i = 0; i < n; i++) {
    const z = blend(lip, foot, i / n),
      d = blend(lip, foot, (i + 1) / n);
    p.form(
      [
        [lo, level(lo, z), z],
        [hi, level(hi, z), z],
        [hi, level(hi, d), d],
        [lo, level(lo, d), d],
      ],
      0,
      i % 2 ? 0xb4b0a9 : 0xb7b4ae,
      "plan",
    );
    if (f.fine && i > 0) {
      const s = z + 0.054;
      p.form(
        [
          [lo, level(lo, z) + 0.014, z],
          [hi, level(hi, z) + 0.014, z],
          [hi, level(hi, s) + 0.014, s],
          [lo, level(lo, s) + 0.014, s],
        ],
        0,
        0x858079,
        "plan",
      );
    }
    for (const a of [lo, hi]) {
      const top = level(a, z),
        end = level(a, d);
      p.form(
        [
          [a, top, z],
          [a, end, d],
          [a, end - 0.713, d],
          [a, top - 0.713, z],
        ],
        0,
        0x817e75,
        "side",
      );
    }
  }
}

export function northDoors(f, p, east) {
  const x = f.w / 2,
    y = east ? 1.366 : 0.828,
    head = y + 7.297;
  f.recess = arcade(f, head + 0.317, [[-Infinity, Infinity, 1.036]]);
  entryPath(f, p, y, east);
  p.box(x, y - 0.024, -0.946, f.w, 7.592, 0.232, dark);
  // A low rail splits the view through all four panes.
  for (const side of [-1, 1]) {
    const door = x + side * 1.401;
    for (const [u, w, kind] of [
      [door, 2.449, 3],
      [x + side * 4.244, 2.431, 4],
    ]) {
      glazing(f, p, u, y + 0.608, w, 6.181, { z: -0.673, tint: dark, kind, bar: 0.184, transom: 4.594 });
      p.box(u, y + 2.051, -0.542, w + 0.172, 0.453, 0.091, dark);
    }
    p.box(x + side * 2.79, y, -0.673, 0.228, 7.177, 0.367, dark);
    p.box(x + side * 0.247, y + 2.784, -0.483, 0.107, 1.226, 0.177, 0xb5b1a1);
    p.box(x + side * 0.316, y + 3.217, -0.367, 0.384, 0.084, 0.141, 0xbcbaa9);
    p.box(x + side * (x - 0.112), y, -0.456, 0.254, 7.636, 1.291, frame);
  }
  p.box(x, y + 0.066, -0.447, 5.749, 0.106, 0.893, 0x76746a);
  p.box(x, head - 0.081, -0.43, f.w, 0.438, 1.272, dark);
  p.box(x, head + 0.379, 0.112, f.w + 0.113, 0.144, 0.419, frame);
  if (east) {
    p.sign(x, head + 0.533, 0.184, 2.157, 0.557, "Beehive", 0x98a82f, 0xf6f5d7);
    p.sign(x, head - 0.026, 0.241, 0.773, 0.422, "511", dark, 0xd2cbb3);
    p.column(x, head + 1.164, 0.177, 0.294, 0.293, 0x8a4c45);
  }
  glazing(f, p, x, 12.374, f.w - 0.644, 5.111, { cols: 4, tint: frame, z: 0.233, bar: 0.166, kind: 4 });
  p.box(x, 12.036, 0.172, f.w, 0.277, 0.381, frame);
}
