// Two entries at 25 and 25-R Lowell. Coordinates from the southeast
// clapboard corner. The door at the west end opens sideways onto the deck.
import { pivot } from "../neighborhood-joinery.mjs";
import { rail } from "../district-stonework.mjs";
import { glazing } from "./glazing.mjs";
import { blend } from "./ramp-rails.mjs";
import { timberRail } from "./shady/timber-rail.mjs";

const cream = 0xf5eedf,
  white = 0xfdf8eb,
  yellow = 0xe5bc6a,
  ochre = 0xcaa156,
  red = 0x6c2e2b,
  dark = 0x3e2522,
  slate = 0x4e4c47,
  brick = 0x9c5744,
  floor = 5.95,
  front = 38.77;
const grade = (f, x, z) => (f.rise?.(x, z) ?? 0) + 0.36;

function hood(f, p, r, depth, top) {
  const eave = 16.064,
    ridge = top + 0.182;
  for (const side of [-1, 1]) {
    const x = r * side;
    rail(p, 0, ridge, x, eave + 0.18, (depth - 0.014) / 2, 0.293, depth + 0.044, slate);
    rail(p, 0, ridge - 0.216, x, eave - 0.039, depth - 0.052, 0.356, 0.219, cream);
    rail(p, 0, ridge - 0.022, x, eave + 0.157, depth + 0.055, 0.124, 0.142, white);
    p.box(x - side * 0.113, eave - 0.42, depth / 2, 0.285, 0.531, depth, cream);
    if (f.fine)
      for (let i = 1; i < 16; i++) {
        const t = i / 16;
        p.box(x * t, blend(ridge, eave + 0.18, t) + 0.141, depth / 2, 0.036, 0.022, depth - 0.024, 0x3d3b39);
      }
  }
  p.box(0, eave - 0.357, depth / 2, 2 * r - 0.36, 0.391, depth - 0.183, cream);
  p.form(
    [
      [-r, eave],
      [r, eave],
      [0, ridge],
    ],
    depth - 0.166,
    yellow,
  );
  p.box(0, eave - 0.504, depth - 0.161, 2 * r, 0.589, 0.21, cream);
  p.box(0, eave - 0.163, depth - 0.063, 2 * r + 0.078, 0.179, 0.187, white);
  if (f.fine)
    for (let i = 1; i <= 6; i++) {
      const y = i * 0.441,
        w = 2 * r * (1 - y / (ridge - eave));
      if (w > 0.28) p.box(0, eave + y, depth - 0.151, w, 0.028, 0.024, ochre);
    }
}

function street(f, p) {
  const q = pivot(p, front, 0, 0);
  const lip = 5.149,
    foot = f.rise ? 11.925 : 12.915,
    low = grade(f, front, foot);
  const level = (z) => blend(floor, low, (z - lip) / (foot - lip));
  p.apron(
    [
      [front - 2.53, lip],
      [front + 2.53, lip],
      [front + 2.53, 18.176],
      [front - 2.53, 18.176],
    ],
    0xb7745d,
    false,
    "brick",
  );
  q.box(0, 1.042, 2.483, 9.106, floor - 1.101, 5.046, brick);
  q.box(0, floor - 0.317, 2.552, 9.394, 0.318, 5.19, 0xbcb4a7);
  // Street doors under a shared transom and inset yellow pediment.
  q.box(0, floor, 0.26, 6.827, 9.593, 0.16, dark);
  for (const side of [-1, 1]) {
    const x = 1.444 * side;
    q.box(x, floor + 0.073, 0.397, 2.826, 7.103, 0.127, red);
    if (f.fine) {
      for (const [a, h] of [
        [0.5, 1.14],
        [2.025, 4.68],
      ])
        for (const s of [-0.574, 0.574]) {
          q.box(x + s, floor + a, 0.462, 0.957, h, 0.047, 0x4a2324);
          q.box(x + s, floor + a + 0.114, 0.492, 0.753, h - 0.228, 0.065, 0x7c3633);
        }
      q.box(side * 0.336, floor + 2.367, 0.527, 0.131, 1.26, 0.129, 0xb4aa94);
      q.box(side * 0.325, floor + 3.53, 0.604, 0.332, 0.095, 0.211, 0x8c877f);
    }
    q.box(side * 3.085, floor + 0.04, 0.412, 0.37, 9.638, 0.246, cream);
    q.box(side * 4.448, floor, 2.412, 0.312, 9.722, 4.835, yellow);
    q.box(side * 3.891, floor, 4.788, 1.373, 9.786, 0.331, yellow);
    for (const k of [3.251, 4.534]) q.box(side * k, floor, 4.973, 0.263, 9.85, 0.278, white);
    if (f.fine)
      for (let j = 1; j <= 22; j++) q.box(side * 3.886, floor + j * 0.417, 4.969, 1.174, 0.026, 0.059, ochre);
  }
  glazing(f, q, 0, 13.328, 5.77, 1.961, { z: 0.472, bar: 0.133, tint: cream, cols: 2, kind: 3 });
  q.box(0, 13.149, 0.468, 6.621, 0.223, 0.303, cream);
  q.box(0, 15.313, 2.493, 9.351, 0.342, 5.158, cream);
  q.column(0, 14.858, 2.659, 0.878, 0.454, 0xefd499);
  hood(f, q, 5.386, 7.097, 19.114);
  q.sign(-3.871, 9.944, 5.011, 0.697, 0.42, "25", null, 0x38271c);
  q.box(-3.813, 7.665, 5.082, 2.113, 1.782, 0.112, white);
  q.sign(-3.813, 8.537, 5.159, 2.024, 0.526, "NEW SCHOOL", white, 0x2f3540);
  q.sign(-3.813, 7.893, 5.159, 2.024, 0.561, "OF MUSIC", white, 0x2f3540);

  const count = 8,
    tread = (foot - lip) / count;
  for (let i = 0; i < count; i++) {
    const d = lip + i * tread,
      y = level(d + tread / 2);
    q.box(0, -0.129, d + tread / 2, 5.28, y + 0.102, tread + 0.008, 0x86817a);
    q.box(0, y - 0.145, d + tread / 2 + 0.045, 5.421, 0.138, tread + 0.084, 0xbcb8af);
  }
  for (const side of [-1, 1]) {
    const x = side * 2.612;
    for (const z of [lip, foot - 0.327]) q.box(x, level(z) - 0.245, z, 0.265, 3.319, 0.258, cream);
    const edge = pivot(q, x, lip, -Math.PI / 2);
    rail(edge, 0, floor + 2.995, foot - lip, low + 2.995, 0, 0.197, 0.219, white);
    rail(edge, 0, floor + 0.393, foot - lip, low + 0.394, 0, 0.154, 0.149, cream);
    for (let k = 1; k <= 12; k++) {
      const z = blend(lip, foot - 0.327, k / 13);
      q.box(x, level(z) + 0.426, z, 0.107, 2.526, 0.139, cream);
    }
    q.box(side * 3.547, floor + 2.887, 5.037, 1.795, 0.184, 0.227, cream);
  }
  return (x, z) => (z >= 0 && z <= foot && Math.abs(x - front) <= (z <= lip ? 4.59 : 2.683) ? level(z) : undefined);
}

function vestibule(f, p) {
  // The gable window faces west. A single red door at right angles
  // faces the short steps up from the parking area.
  const q = pivot(p, 38.381, -66.146, Math.PI);
  q.box(0, 2.13, 4.18, 8.738, 3.91, 8.43, 0x614a3c);
  q.box(0, floor, 4.163, 8.877, 9.794, 8.391, yellow);
  q.box(0, floor - 0.317, 4.221, 9.029, 0.493, 8.55, cream);
  for (const side of [-1, 1]) q.box(side * 4.402, floor, 8.292, 0.293, 9.799, 0.289, white);
  if (f.fine)
    for (let i = 1; i < 24; i++) {
      const y = floor + i * 0.405;
      q.box(0, y, 8.372, 8.69, 0.023, 0.035, ochre);
      q.box(4.448, y, 4.282, 0.036, 0.023, 8.295, ochre);
    }
  q.box(0, 6.866, 8.477, 3.653, 8.33, 0.169, white);
  glazing(f, q, 0, 7.1, 3.043, 7.735, { z: 8.647, tint: dark, bar: 0.115, cols: 2, rows: 4 });
  hood(f, q, 5.713, 9.739, 19.126);
  const side = pivot(p, 33.94, -70.546, -Math.PI / 2);
  side.box(0, floor, 0.139, 4.259, 7.917, 0.351, cream);
  side.box(0, floor + 0.115, 0.338, 3.639, 7.385, 0.201, red);
  side.box(0, floor + 7.758, 0.229, 4.679, 0.248, 0.548, white);
  side.box(-1.507, floor + 3.237, 0.534, 0.491, 0.154, 0.321, 0xb5af9d);
  side.box(1.392, floor + 8.312, 0.247, 0.35, 0.447, 0.468, slate);
}
// The two measured landings, sloped runs and lower return share the
// same height functions with the walking surface, including flat mode.
function westDeck(f, p) {
  const timber = { post: 0x9e5235, cap: 0x704131, hardwood: 0xb56841 };
  const left = 28.218,
    right = 34.476,
    outside = -79.731,
    inside = -74.802;
  const toe = f.rise ? 22.417 : 20.521,
    low = grade(f, toe, -71.47),
    rear = -66.132;
  const inner = 48.412,
    outer = 53.665,
    bend = -93.303,
    end = -99.27;
  const bottom = grade(f, (inner + outer) / 2, end);
  const turn = Math.max(bottom + 0.145, Math.min(5.01, blend(bottom, floor, 0.555)));
  const upper = (x) => blend(floor, turn, (x - right) / (inner - right));
  const lower = (z) => blend(turn, bottom, (z - outside) / (end - outside));
  // Each board keeps its two edges on the same slope as the run.
  function boards(a, b, z, w, y, h) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      q = pivot(p, ...a, Math.atan2(a[1] - b[1], b[0] - a[0]));
    const count = f.fine ? Math.ceil(len / 0.484) : 3;
    rail(q, 0, y - 0.215, len, h - 0.215, z, 0.347, w - 0.092, 0x8f613f);
    for (let j = 0; j < count; j++) {
      const t = j / count,
        s = (j + 1) / count;
      rail(
        q,
        t * len,
        blend(y, h, t) - 0.064,
        s * len,
        blend(y, h, s) - 0.064,
        z,
        0.11,
        w,
        j % 3 && f.fine ? 0xb47c55 : 0xba855f,
      );
      if (f.fine && j) q.box(t * len, blend(y, h, t) - 0.021, z, 0.024, 0.034, w, 0x654737);
    }
  }
  boards([left, rear], [left, outside], (right - left) / 2, right - left, floor, floor);
  boards([right, outside], [inner, outside], (inside - outside) / 2, inside - outside, floor, turn);
  boards([inner, outside], [outer, outside], (inside - outside) / 2, inside - outside, turn, turn);
  boards([inner, outside], [inner, end], (outer - inner) / 2, outer - inner, turn, bottom);

  const fence = (x, z, a, b, y, h) => timberRail(f, p, [x, z], [a, b], y, h, 0, timber);
  fence(left, rear, left, -68.191, floor, floor);
  fence(left, -74.52, left, outside, floor, floor);
  fence(left, outside, right, outside, floor, floor);
  fence(right, outside, inner, outside, floor, turn);
  fence(right, inside, inner, inside, floor, turn);
  fence(inner, inside, outer, inside, turn, turn);
  fence(outer, inside, outer, outside, turn, turn);
  for (const x of [inner, outer]) fence(x, outside, x, end, turn, bottom);
  for (const x of [left + 0.27, right - 0.195, 40.29, 46.048, outer - 0.239]) {
    const y = upper(x);
    for (const z of [inside - 0.178, outside + 0.17]) p.box(x, -0.127, z, 0.382, y, 0.382, timber.cap);
  }
  for (const x of [inner + 0.232, outer - 0.223])
    for (const z of [-86.122, bend]) p.box(x, -0.142, z, 0.399, lower(z), 0.38, timber.cap);

  p.box((left + right) / 2, 1.087, outside + 0.11, right - left, floor - 1.487, 0.173, cream);
  for (let j = 0; j < 3; j++) p.box(left + 1.017 + 2.07 * j, 2.185, outside + 0.007, 1.61, 2.924, 0.118, 0x4d4034);
  for (const [x, z] of [
    [inner, end + 0.23],
    [outer, end + 0.23],
  ])
    p.box(x, -0.142, z, 0.405, bottom, 0.407, timber.cap);
  // The short flight meets the west side of the top deck.
  const stairs = (x) => blend(low, floor, (x - toe) / (left - toe)),
    step = (left - toe) / 6;
  for (let j = 0; j < 6; j++) {
    const x = toe + (j + 0.5) * step,
      y = stairs(x);
    p.box(x, -0.14, -71.354, step + 0.011, y + 0.083, 6.244, 0x7e7163);
    p.box(x - 0.036, y - 0.191, -71.354, step + 0.077, 0.191, 6.325, 0xb7ad9f);
  }
  for (const z of [-74.472, -68.234]) fence(toe, z, left, z, low, floor);
  // The paving turns around the planting island at the back.
  // Close the two gaps between the stair, parking 670 and ramp toe.
  const lay = (path) => p.apron(path, 0xb36e53, false, "brick");
  lay([
    [-1.406, -80.222],
    [16.536, -80.553],
    [16.536, -92.31],
    [16.641, -98.654],
    [26.274, -98.166],
    [26.173, -90.733],
    [35.931, -90.694],
    [35.931, -84.351],
    [23.305, -84.351],
    [23.305, -74.672],
    [left, -74.672],
    [left, -68.115],
    [20.55, -68.115],
    [19.85, -71.368],
    [6.55, -71.538],
    [-1.672, -71.622],
  ]);
  lay([
    [35.931, -104.314],
    [54.418, -104.314],
    [54.418, end + 0.482],
    [42.08, end + 0.482],
    [42.08, -84.351],
    [35.931, -84.351],
  ]);
  p.apron(
    [
      [23.305, -79.462],
      [27.609, -79.394],
      [27.734, -74.672],
      [23.305, -74.672],
    ],
    0x70503c,
    false,
    "bed",
  );
  // White curb at the edge of the brick and the lawn.
  for (const [x, z, a, b] of [
    [16.626, -92.31, 16.641, -98.654],
    [16.641, -98.654, 26.274, -98.166],
    [26.274, -98.166, 26.173, -90.733],
    [26.173, -90.733, 35.931, -90.694],
    [35.931, -90.694, 35.931, -104.314],
  ]) {
    const q = pivot(p, x, z, Math.atan2(z - b, a - x));
    rail(q, 0, grade(f, x, z) + 0.167, Math.hypot(x - a, z - b), grade(f, a, b) + 0.167, 0, 0.32, 0.357, 0xc3bfb4);
  }
  return (x, z) => {
    if (x >= left && x <= right && z >= outside && z <= rear) return floor;
    if (x >= toe && x < left && z >= -74.516 && z <= -68.18) return stairs(x);
    if (x >= right && x <= outer && z >= outside && z <= inside) return upper(x);
    if (x >= inner && x <= outer && z >= end && z < outside) return lower(z);
  };
}

export function lowellEntries(f, p) {
  vestibule(f, p);
  const east = street(f, p),
    west = westDeck(f, p);
  f.walkLevel = (x, z) => east(x, z) ?? west(x, z);
}
