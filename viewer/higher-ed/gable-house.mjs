// 36 Concord. The long north-east face looks into Bunting Quadrangle.
// Use that face to locate the two stacks and the rear dormer, which
// have no separate district frames. Distances in feet.
import { centres, pair, rail } from "../district-harvard-stone.mjs";
import { corner, offset, panel } from "./panels.mjs";
import { slateRoof } from "./roof.mjs";
import { site } from "./site.mjs";

const straw = 0xe8d5a7, white = 0xf8f6ed, trim = 0xe9e7da, shade = 0xbdbdb2;
const stone = 0xaba59c, brick = 0x904d39, red = 0x702e22, sash = 0x3d3939;
const dark = 0x373638, shingle = 0x73777a, zinc = 0xa5a6a2, patina = 0x8faea1;

export const studies = {
  9485: site(9485, "36 Concord Avenue · Bunting Quadrangle", "wood", straw, shingle,
    3, 36.13, 44.64, { seams: true, minW: 3, minH: 4, groundSection: true }),
};

function windowFrame(f, p, x, y, w, h, head = true) {
  p.box(x, y - 0.24, 0.099, w + 1.071, h + 0.679, 0.29, trim);
  panel(p, x, y - 0.127, 0.273, w + 0.308, h + 0.298, sash);
  p.glass(x, y, 0.307, w, h, 1);
  if (f.fine && h > 4) panel(p, x, y, 0.348, 0.081, h, sash);
  p.box(x, y + h * 0.48, 0.348, w + 0.148, 0.178, 0.13, sash);
  p.box(x, y - 0.333, 0.199, w + 1.214, 0.209, 0.537, white);
  if (!head) return;
  p.box(x, y + h + 0.292, 0.171, w + 1.584, 0.319, 0.535, white);
  p.box(x, y + h + 0.573, 0.205, w + 1.877, 0.174, 0.667, trim);
  if (f.fine) for (const s of pair)
    p.box(x + s * (w / 2 + 0.359), y - 0.591, 0.139, 0.381, 0.331, 0.359, trim);
}

function casing(f, p, small) {
  const a = f.w / 2, y = f.h, w = f.w;
  p.box(a, -0.679, 0.087, w, small ? 2.452 : 3.727, 0.246, brick);
  p.box(a, -0.724, 0.118, w + 0.266, 1.011, 0.357, 0x785343);
  if (f.fine) for (let y = small ? 1.582 : 2.876; y > 0.327; y -= 0.237)
    panel(p, a, y, 0.239, w, 0.038, 0xab7761);
  p.box(a, small ? 1.638 : 2.929, 0.114, w + 0.25, 0.278, 0.38, trim);
  const low = small ? 1.83 : 3.067;
  for (const x of [0.4, w - 0.4]) {
    p.box(x, low, 0.097, 0.976, y - low - 1.1, 0.342, white);
    p.box(x, y - 1.956, 0.19, 1.152, 0.396, 0.477, trim);
  }
  p.box(a, y - 1.668, 0.113, w + 0.424, 1.109, 0.406, trim);
  p.box(a, y - 0.796, 0.457, w + 2.391, 0.468, 1.322, shade);
  p.box(a, y - 0.372, 0.494, w + 2.484, 0.354, 1.463, white);
  if (small || f.dist > (f.mobile ? 142 : 263)) return;
  p.box(a, y - 1.835, 0.205, w + 0.59, 0.16, 0.501, white);
  const n = Math.round(w / 2.86) + 1;
  for (const x of centres(n, a, (w - 1.16) / (n - 1))) {
    p.box(x, y - 1.19, 0.537, 0.424, 0.496, 0.867, white);
    if (f.fine) p.box(x, y - 1.379, 0.383, 0.327, 0.239, 0.471, trim);
  }
}

// Two different slopes meet at the measured ridge. Leave a full white
// horizontal return beneath the triangular gable at either end.
function gable(f, p, x, top) {
  for (const u of [-0.773, f.w + 0.773]) {
    const v = f.h + (u < 0 ? u : f.w - u) * (top - f.h) / Math.abs(x - (u < 0 ? 0 : f.w));
    rail(p, u, v - 0.39, x, top - 0.39, 0.468, 0.726, 1.364, trim);
    rail(p, u, v - 0.084, x, top - 0.084, 0.513, 0.336, 1.488, white);
    rail(p, u, v + 0.139, x, top + 0.139, 0.545, 0.139, 1.576, shingle);
  }
}

function chimney(f, p, x, d, w, h) {
  p.box(x, 34.214, d, w, h - 34.678, 1.83, brick);
  p.box(x, h - 0.671, d, w + 0.291, 0.659, 2.081, stone);
  p.box(x, h, d, w - 0.454, 0.064, 1.398, dark);
  p.box(x, 34.837, d, w + 0.274, 1.329, 2.137, zinc);
  if (f.fine) for (let y = 36.366; y < h - 0.741; y += 0.268)
    panel(p, x, y, d + 0.946, w, 0.048, 0xb1755f);
}

function roof(f, p) {
  slateRoof(f, p, 0.343, 0x63656a, patina);
  chimney(f, p, 17.2, -15.05, 2.354, 40.737);
  chimney(f, p, 33.58, -15.261, 2.874, 39.798);
  p.column(26.271, 28.89, -4.36, 0.274, 1.804, dark);
  p.box(26.271, 29.536, -4.36, 0.68, 0.177, 0.79, zinc);
  for (const [q, run] of [[p, 15.37], [corner(p, f.w, -29.81, 2), 14.44]]) {
    const strip = (x, d, lift) => [x, 26.982 - d * 9 / run + lift, d];
    q.form([strip(-1.16, 0.127, 0), strip(f.w + 1.16, 0.127, 0),
      strip(f.w + 1.16, -2.86, 0), strip(-1.16, -2.86, 0)], 0, patina, "plan");
    q.box(f.w / 2, 26.783, 0.648, f.w + 2.457, 0.166, 1.204, patina);
    if (f.fine) for (const x of centres(26, f.w / 2, 1.81))
      q.form([strip(x, 0, 0.054), strip(x + 0.112, 0, 0.054),
        strip(x + 0.112, -2.86, 0.054), strip(x, -2.86, 0.054)], 0, 0x718d81, "plan");
  }
  const back = corner(p, 32.03, -28.57, 2);
  for (const x of [0.293, 23.36]) back.box(x, 27.594, 0.091, 0.433, 4.92, 0.311, white);
  for (const x of [4.252, 11.832, 19.412]) windowFrame(f, back, x, 28.187, 2.514, 3.968, false);
  back.box(11.834, 32.211, 0.188, 24.317, 0.624, 0.683, trim);
  back.box(11.834, 32.746, 0.291, 24.651, 0.159, 1.018, patina);
}

function porch(f, p) {
  const q = offset(p, 21.437, 0, 0);
  const top = 3.914;
  q.box(0, -0.306, 1.434, 9.043, 4.04, 3.058, brick);
  q.box(0, top - 0.26, 1.431, 9.218, 0.263, 3.211, white);
  q.box(0, 12.929, 1.566, 9.517, 1.405, 3.271, trim);
  q.box(0, 13.37, 1.618, 9.824, 0.209, 3.465, white);
  q.box(0, 14.053, 1.638, 10.138, 0.294, 3.534, white);
  for (const s of pair) {
    const x = 5.18 * s;
    q.form([[x, 14.365, -0.06], [x, 14.365, 3.586], [0, 14.932, 3.586],
      [0, 14.932, -0.06]], 0, zinc, "plan");
    rail(q, x, 14.32, 0, 14.875, 3.504, 0.164, 0.202, dark);
    q.box(s * 3.788, top, 2.549, 0.864, 9.181, 0.864, white);
    q.box(s * 3.788, top, 0.15, 0.872, 9.158, 0.528, trim);
    for (const y of [top, 12.47]) {
      q.box(s * 3.788, y, 2.549, 1.052, 0.532, 1.054, trim);
      q.box(s * 3.788, y + 0.37, 2.549, 1.187, 0.17, 1.183, white);
    }
  }
  q.form([[-4.947, 14.26], [4.947, 14.26], [0, 14.858]], 3.354, trim);
  q.box(0, top, 0.156, 6.755, 9.119, 0.309, white);
  q.box(0, top, 0.311, 3.722, 7.319, 0.189, dark);
  q.box(0, top + 0.082, 0.428, 3.406, 7.137, 0.114, red);
  for (const s of pair) {
    q.glass(s * 2.477, top + 1.1, 0.346, 0.724, 5.821, 1);
    for (const y of [4.49, 7.069]) {
      const h = y < 5 ? 2.004 : 3.529;
      panel(q, s * 0.751, y, 0.517, 1.284, h, 0x52201a);
      panel(q, s * 0.751, y + 0.09, 0.545, 1.076, h - 0.183, red);
    }
  }
  q.box(-1.365, 6.642, 0.645, 0.128, 0.494, 0.175, 0xc79b54);

  const foot = Math.min(0.598, (q.rise?.(0, 8.76) ?? 0.281) + 0.055);
  const rise = (top - foot) / 6;
  for (let j = 1; j < 6; j++) {
    const d = 2.459 + j * 1.142, y = top - j * rise;
    q.box(0, foot - 0.518, d, 7.448, y - foot + 0.42, 1.17, shade);
    q.box(0, y - 0.106, d + 0.038, 7.505, 0.109, 1.277, white);
  }
  for (const s of pair) {
    const side = corner(q, s * 3.533, 3.071, -1);
    for (const [a, y] of [[0, top], [5.537, foot]]) {
      side.box(a, y - 0.145, 0, 0.421, 3.313, 0.433, trim);
      side.box(a, y + 3.061, 0, 0.539, 0.166, 0.529, white);
    }
    rail(side, -0.024, top - 0.097, 5.572, foot - 0.097, 0, 0.728, 0.394, trim);
    rail(side, -0.03, top + 2.94, 5.58, foot + 2.94, 0, 0.223, 0.317, white);
    const n = f.dist < 155 ? 12 : 5;
    for (let j = 1; j < n; j++)
      side.box(5.555 * j / n, top - rise * 6 * j / n - 0.149, 0, 0.157, 3.046, 0.178, white);
  }
}

export function draw(f, p) {
  if (f.base) return true;
  const small = f.h < 21;
  casing(f, p, small);
  if (f.front) {
    for (const x of [8.277, 21.437, 34.732]) {
      if (x !== 21.437) windowFrame(f, p, x, 5.274, 3.154, 6.942);
      windowFrame(f, p, x, 16.316, 3.079, 5.889);
    }
    p.box(41.016, 11.364, 0.135, 0.458, 0.871, 0.322, shade);
    p.box(41.016, 11.643, 0.319, 0.464, 0.494, 0.213, 0xb13930);
    porch(f, p);
    roof(f, p);
  } else if (f.w > 27) {
    const x = f.bearing > 240 ? 15.37 : 14.44;
    for (const a of [7.557, 22.261]) {
      windowFrame(f, p, a, 5.274, 2.976, 6.942);
      windowFrame(f, p, a, 16.316, 2.893, 5.889);
    }
    gable(f, p, x, 35.839);
    for (const a of centres(2, x, 2.809)) windowFrame(f, p, a, 27.582, 1.923, 3.239, false);
  } else if (small) {
    if (f.w > 20) gable(f, p, 10.16, 25.637);
    for (const x of centres(2, f.w / 2, f.w * 0.467)) {
      windowFrame(f, p, x, 3.801, 2.447, 5.017, false);
      windowFrame(f, p, x, 12.51, 2.344, 4.611, false);
    }
  } else {
    windowFrame(f, p, f.w / 2, 5.554, 2.866, 6.33);
    windowFrame(f, p, f.w / 2, 16.316, 2.818, 5.889);
  }
  return true;
}
