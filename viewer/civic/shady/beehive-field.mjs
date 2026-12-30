// Field elevation and the three breaks in the high roof.
// The western wall seen during games has long windows near the field,
// with the tall part of the sloped wall left solid.
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";

const blue = 0x5a6266,
  white = 0xa4a6a4,
  mullion = 0x454a4b;
export function bank(f, p, x, y, n, width = 2.721, h = 4.371, d = 0.224) {
  const w = width * n;
  glazing(f, p, x, y, w, h, { cols: n, kind: 4, bar: 0.157, z: d, tint: mullion });
  p.box(x, y - 0.198, d - 0.012, w + 0.496, 0.148, 0.443, blue);
  p.box(x, y + h + 0.136, d - 0.119, w + 0.361, 0.095, 0.318, white);
}
export function field(f, p, west) {
  if (west) {
    f.tone = 0xb1b2ae;
    for (const x of [4.991, 13.504, 22.284, 30.973]) bank(f, p, x, 3.282, 3, 2.55, 4.071);
    p.box(35.842, -1.128, 0.177, 0.207, 21.88, 0.251, blue);
    return;
  }
  // This corner of the field photograph is partly screened by trees.
  const door = 19.31,
    y = (f.rise?.(door, 0) ?? 0) + 0.473;
  f.recess = arcade(f, y + 7.478, [
    [-Infinity, door - 2.859, 0],
    [door - 2.859, door + 2.859, 1.581],
    [door + 2.859, Infinity, 0],
  ]);
  p.box(door, y - 0.711, -0.198, 6.049, 0.718, 3.105, 0xada79b);
  p.box(door, y, -1.455, 5.774, 7.212, 0.173, mullion);
  for (const d of [-1, 1]) {
    glazing(f, p, door + 1.344 * d, y + 0.445, 2.291, 6.222, {
      z: -1.212,
      bar: 0.161,
      kind: 3,
      tint: mullion,
      transom: 4.447,
    });
    p.box(door + d * 0.173, y + 2.693, -1.025, 0.119, 1.174, 0.121, white);
    p.box(door + d * 2.864, y, -0.731, 0.15, 7.453, 1.837, blue);
  }
  p.box(door, y + 7.162, -0.746, 6.057, 0.327, 1.942, blue);
  p.box(door - 3.364, y + 7.578, 0.221, 0.323, 1.254, 0.651, 0xcfcbc0);
  for (const a of [6.721, 30.166, 38.787, 52.242]) bank(f, p, a, 3.168, 3, a > 44 ? 3.179 : 2.598, 4.268);
  for (const a of [13.1, 23.612, 45.581, 59.881]) p.box(a, 0.319, 0.119, 0.166, 20.527, 0.204, blue);
}

// Each of the low wings has five lights set in the slope. Hold the
// glazing parallel to its own roof, with the frames raised just above it.
function panels(p, lo, hi, y0, z0, z1, y1) {
  const at = (z) => y0 + ((z - z0) * (y1 - y0)) / (z1 - z0);
  const panel = (left, back, right, front, delta, tint) =>
    p.form(
      [
        [left, at(back) + delta, back],
        [left, at(front) + delta, front],
        [right, at(front) + delta, front],
        [right, at(back) + delta, back],
      ],
      0,
      tint,
      "plan",
    );
  const back = -45.98,
    front = -41.385;
  panel(lo - 0.183, back - 0.124, hi + 0.183, front + 0.119, 0.239, white);
  const w = (hi - lo) / 5;
  for (let j = 0; j < 5; j++) {
    const x = lo + j * w;
    panel(x + 0.071, back + 0.138, x + w - 0.071, front - 0.13, 0.289, 0x444c54);
    panel(x + 0.183, back + 0.249, x + w - 0.183, front - 0.32, 0.341, 0x627381);
  }
  panel(lo - 0.177, front - 0.21, hi + 0.177, front + 0.143, 0.362, blue);
}

export function roofLights(f, p) {
  panels(p, 5.286, 14.084, 21.451, -50.52, -37.378, 25.765);
  panels(p, 105.546, 114.813, 21.517, -50.699, -37.209, 25.765);
  const q = pivot(p, 0, -37.379, Math.PI);
  for (const start of [5.634, 16.983]) bank(f, q, -start - 5.014, 27.393, 4, 2.502, 5.66, 0.261);
  q.box(-14.647, 26.884, 0.22, 28.907, 0.274, 0.421, blue);
  q.box(-14.492, 34.212, 0.518, 30.113, 0.379, 1.262, white);
  // The high south-facing opening stands over the lower roof on
  // the court. The long drop to its west is in shadow under the lip.
  bank(f, p, 89.614, 29.224, 3, 2.717, 5.883, -29.212);
  p.box(89.668, 36.624, -29.075, 10.109, 0.334, 1.104, white);
  p.box(74.086, 32.408, -34.744, 22.134, 0.342, 0.379, blue);
  p.box(92.211, 20.394, -11.316, 58.305, 0.344, 0.319, blue);
  p.box(100.851, 28.471, -31.898, 1.261, 1.883, 1.277, blue);
  p.box(100.851, 30.302, -31.898, 1.453, 0.161, 1.567, white);
}
