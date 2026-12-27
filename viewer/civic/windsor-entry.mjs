// The 2010 model closes the passage from Windsor to the doors. Work in
// the short front wall's coordinates. The two sides drift 0.5 ft to
// the left along their 63 ft run. Leave the City roof in place.
import { pivot } from "../neighborhood-joinery.mjs";
import { glazing } from "./glazing.mjs";

const stone = 0xd4cbb8,
  rose = 0xab8b7d,
  edge = 0xdecfba,
  olive = 0x939f8d,
  dark = 0x4e5b55,
  web = 0x808e7d,
  white = 0xf3f1e7,
  seat = 0x2e3634,
  blue = 0x16457f;
const skew = 0.00794;
function bench(p, x, y, z) {
  const q = pivot(p, x, z, -Math.PI / 2, y);
  for (const a of [-2.44, 2.44]) {
    q.box(a, 0, 0, 0.21, 1.76, 1.48, seat);
    q.box(a, 1.57, 0, 0.2, 0.57, 1.52, seat);
    q.box(a, 1.66, -0.7, 0.2, 1.42, 0.19, seat);
  }
  for (let i = 0; i < 5; i++) {
    q.box(0, 1.43, -0.58 + i * 0.296, 5.34, 0.11, 0.249, seat);
    q.box(0, 1.63 + i * 0.292, -0.69 - i * 0.042, 5.31, 0.234, 0.13, seat);
  }
}

function pier(f, p, x, z, top, side, i) {
  const lo = (f.rise?.(x, z) ?? 0) + 0.36;
  p.box(x, lo - 0.6, z, 1.972, 1.56, 1.972, rose);
  p.box(x, lo + 0.934, z, 1.741, top - lo - 1.961, 1.741, stone);
  p.box(x, top - 1.09, z, 1.813, 1.09, 1.813, rose);
  p.box(x, lo + 3.873, z, 1.78, 0.354, 1.78, rose);
  if (f.dist > 238) return;
  // Block courses and the dark rectangular sconces in the clinic photograph.
  if (f.fine) {
    for (let j = 0; j < 10; j++) {
      const y = lo + 1.544 + j * 0.751;
      if (y < top - 1.12) p.box(x, y, z, 1.758, 0.026, 1.758, 0xaa9e8e);
    }
  }
  for (const q of [pivot(p, x, z, (side * Math.PI) / 2), ...(i === 0 ? [p] : [])]) {
    const c = q === p ? x : 0,
      d = q === p ? z : 0;
    q.box(c, top - 2.671, d + 0.96, 0.644, 1.209, 0.264, 0x52595b);
    q.box(c, top - 2.35, d + 1.105, 0.5, 0.246, 0.066, 0xacae9f);
  }
}

function endDoor(f, p, mid) {
  const z = -63.103,
    y = (f.rise?.(mid, z) ?? 0) + 0.421;
  p.box(mid, -0.3, z - 0.155, 10.95, 12.437, 0.42, stone);
  p.box(mid, 0.03, z + 0.07, 8.72, 9.85, 0.263, dark);
  glazing(f, p, mid, y, 6.446, 7.06, { cols: 2, z: z + 0.446, kind: 3, tint: olive, bar: 0.236 });
  glazing(f, p, mid, y + 7.377, 7.816, 1.544, { cols: 3, z: z + 0.399, kind: 4, tint: web });
  for (const d of [-1, 1]) {
    p.box(mid + d * 1.622, y + 3.031, z + 0.642, 3.087, 0.407, 0.202, olive);
    p.box(mid + d * 0.409, y + 2.55, z + 0.766, 0.152, 1.616, 0.116, white);
    p.box(mid + d * 3.788, y, z + 0.361, 0.58, 7.322, 0.348, web);
  }
}

export function passage(f, p) {
  f.omit = true;
  const w = f.w,
    mid = w / 2,
    h = f.h,
    back = -63.123,
    bottom = h - 1.663,
    lean = Math.atan(skew);
  // The pale slab of the covered walk meets the bulb-out and runs right
  // to the corner of the car park. No lines extend into the traffic lane.
  p.apron(
    [
      [-6.26, -3.68],
      [0, -3.68],
      [0, 0.08],
      [w, 0.08],
      [w, -4.7],
      [11.02, -4.7],
      [10.56, -63.18],
      [-6.824, -63.18],
      [-6.56, -58.75],
      [-0.43, -52.81],
      [-0.11, -15.77],
      [-6.46, -11.5],
    ],
    0xb2aca0,
  );
  p.apron(
    [
      [w - 0.07, -4.79],
      [20.46, -4.72],
      [20.43, -63.04],
      [10.49, -63.051],
    ],
    0x715741,
  );
  p.box(mid - 0.25, h - 0.45, back / 2, w, 0.427, -back, olive, 0, lean);
  for (const side of [-1, 1]) {
    const x = mid + side * (mid - 0.23) - 0.25;
    p.box(x, h - 1.196, back / 2, 0.161, 1.168, -back, web, 0, lean);
    p.box(x, h - 1.223, back / 2, 0.727, 0.141, -back, olive, 0, lean);
    p.box(x, h - 0.383, back / 2, 0.663, 0.41, -back, olive, 0, lean);
  }
  p.box(mid, h - 1.227, 0.091, w + 0.114, 1.204, 0.398, web);
  p.box(mid, h - 0.372, 0.188, w + 0.319, 0.381, 0.557, olive);
  p.box(mid, h - 1.25, 0.187, w + 0.213, 0.133, 0.526, olive);
  p.sign(mid, h - 1.148, 0.436, 1.733, 0.727, "119", null, white);
  p.sign(-0.142, h - 1.148, -1.716, 1.733, 0.727, "119", null, white, -Math.PI / 2);
  for (let i = 0; i < 7; i++) {
    const z = -4.153 - 9.41 * i,
      x = mid + skew * z;
    const low = i === 0 ? bottom - 0.09 : bottom;
    p.box(x, low, z, w + 0.66, h - 0.476 - low, 0.181, web);
    p.box(x, low, z, w + 0.728, 0.174, 0.889, olive);
    for (const side of [-1, 1]) {
      const a = x + side * 3.887;
      pier(f, p, a, z, low - 0.374, side, i);
      p.box(a, low - 0.427, z, 0.732, 0.432, 0.732, dark);
      p.box(a, low - 0.425, z, 1.216, 0.124, 1.214, web);
      if (f.dist < 255 && side < 0 && (i === 1 || i === 5)) {
        const foot = (f.rise?.(a - 1.9, z) ?? 0) + 0.348;
        p.column(a - 1.9, foot - 0.42, z, 0.684, 3.331, olive);
        p.column(a - 1.9, foot + 2.912, z, 0.718, 0.131, dark);
      }
    }
    if (f.dist < 196) {
      p.box(x, h - 0.741, z + 3.282, 5.837, 0.354, 0.679, dark);
      p.box(x, h - 0.854, z + 3.28, 5.604, 0.168, 0.471, white);
      if (i === 0 || i === 3 || i === 5) bench(p, x + 4.023, (f.rise?.(x + 4, z - 4.73) ?? 0) + 0.376, z - 4.73);
    }
  }
  p.box(mid, 7.72, -4.14, 6.462, 1.37, 0.264, blue);
  p.sign(mid, 7.879, -3.938, 5.761, 0.522, "CHA Windsor Street Care Center", null, white);
  p.box(mid, 8.571, -3.974, 6.077, 0.036, 0.08, 0x4997b7);
  endDoor(f, p, mid + skew * back);
}
