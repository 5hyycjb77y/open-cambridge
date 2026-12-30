// A short stoop on the south side and a shallower rise from the Web.
// Local wall coordinates here refer to the fitted Commons.
import { arcade } from "../../shopfronts/arcade.mjs";
import { glazing } from "../glazing.mjs";
import { pivot } from "../../neighborhood-joinery.mjs";
import { rail } from "../../district-stonework.mjs";
import { blend } from "../ramp-rails.mjs";

export const beginnersRails = new Map([
  [12372, [-67233, -23675, -67204, -23908]],
  [16690, [-67520, -23720, -67292, -23667]],
]);

export function fence(f, p) {
  // Leave the gap between the two surveyed runs open.
  for (const path of beginnersRails.values()) {
    const point = (a, b) => {
      const dx = a / 10 - f.X,
        dy = b / 10 - f.Y;
      return [dx * f.u + dy * f.v, dx * f.v - dy * f.u];
    };
    const [x, z] = point(path[0], path[1]),
      [a, b] = point(path[2], path[3]);
    const w = Math.hypot(a - x, b - z),
      q = pivot(p, x, z, Math.atan2(z - b, a - x));
    const foot = (d) => (f.rise?.(...q.point(d, 0)) ?? 0) + 0.329;
    const post = 0x55382e;
    for (let j = 0; j < 5; j++) {
      const u = (j * w) / 4,
        y = foot(u);
      q.box(u, y - 0.186, 0, 0.451, 3.806, 0.451, post);
      q.box(u, y + 3.598, 0, 0.538, 0.103, 0.536, 0x40302b);
      if (!j) continue;
      const left = u - w / 4;
      for (const h of [0.337, 3.082]) rail(q, left, foot(left) + h, u, y + h, 0, 0.257, 0.399, post);
      if (f.dist < (f.mobile ? 219 : 361)) {
        for (let i = 1; i < 11; i++) {
          const v = left + (i * w) / 44;
          q.box(v, foot(v) + 0.23, 0.074, 0.267, 2.932, 0.181, i % 3 === 0 ? 0x654335 : 0x603c30);
        }
      } else q.box(u - w / 8, y + 0.278, 0, w / 4, 2.899, 0.194, 0x614639);
    }
  }
}

const rim = 0x5f5b58,
  frame = 0x3b3735,
  step = 0xb5aea5;
function approach(f, p, x, y, north) {
  const w = north ? 8.443 : 8.592,
    lip = north ? 2.32 : 4.384;
  const at = (a, d) => (f.rise?.(a, d) ?? 0) + 0.382;
  const foot = north ? 9.6 : 7.618;
  const level = (a, d) => {
    const t = north
      ? blend(y, at(a, foot), (d - lip) / (foot - lip))
      : d < lip + 1.268
        ? blend(y, 0.746, (d - lip) / 1.268)
        : blend(0.746, at(a, foot), (d - lip - 1.268) / (foot - lip - 1.268));
    return Math.max(at(a, d), t);
  };
  f.walkLevel = (a, d) => {
    if (d >= 0 && d <= foot && Math.abs(a - x) < w / 2) return level(a, d);
  };
  p.box(x, y - 2.374, (lip - 3.17) / 2, 12.247, 2.184, lip + 3.181, 0x89837c);
  p.box(x, y - 0.215, (lip - 3.17) / 2, 12.352, 0.215, lip + 3.221, step);
  const l = x - w / 2,
    r = x + w / 2;
  if (!north) {
    for (const [start, end, h] of [
      [lip, lip + 1.271, 0.746],
      [lip + 1.271, foot, 0.323],
    ]) {
      p.box(x, h - 1.148, (start + end) / 2, w, 1.148, end - start + 0.018, step);
      p.box(x, h - 0.142, end, w + 0.081, 0.128, 0.124, 0xa0998f);
    }
    return;
  }
  for (const a of [l, r]) {
    p.form(
      [
        [a, y, lip],
        [a, level(a, foot), foot],
        [a, level(a, foot) - 1, foot],
        [a, y - 1, lip],
      ],
      0,
      0x979189,
      "side",
    );
  }
  for (let i = 0; i < 3; i++) {
    const s = blend(lip, foot, i / 3),
      d = blend(lip, foot, (i + 1) / 3);
    p.form(
      [
        [l, level(l, s), s],
        [r, level(r, s), s],
        [r, level(r, d), d],
        [l, level(l, d), d],
      ],
      0,
      i === 1 ? 0xb7b2aa : step,
      "plan",
    );
  }
}
export function coveredEntry(f, p, north) {
  const x = north ? 6.619 : 18.019,
    y = north ? 0.86 : 1.309,
    half = 6.091;
  f.recess = arcade(f, 8.736, [
    [-Infinity, x - half, 0],
    [x - half, x + half, 3.174],
    [x + half, Infinity, 0],
  ]);
  approach(f, p, x, y, north);
  p.box(x, y, -2.986, half * 2, 8.776 - y, 0.393, rim);
  p.box(x, 8.552, -1.473, 12.289, 0.319, 3.991, frame);
  p.box(x, 8.697, 0.313, 12.483, 0.29, 0.732, rim);
  for (const s of [-1, 1]) {
    const a = x + s * half;
    p.box(a, y - 0.131, -1.422, 0.244, 8.752 - y, 3.552, 0x89817b);
    p.box(a, 0.067, 0.153, 0.362, 8.772, 0.435, rim);
    p.box(a, 8.373, 0.25, 0.547, 0.373, 0.671, frame);
    for (const [offset, width, type] of [
      [1.539, 2.69, 3],
      [4.345, 2.318, 4],
    ]) {
      const u = x + s * offset;
      glazing(f, p, u, y + 0.458, width, 7.711 - y, {
        z: -2.546,
        tint: frame,
        kind: type,
        bar: 0.193,
        transom: 4.382,
      });
      p.box(u, y + 2.239, -2.404, width + 0.13, 0.251, 0.142, frame);
    }
    p.box(x + s * 0.32, y + 2.699, -2.281, 0.136, 1.132, 0.222, 0xd1c7af);
    p.box(x + s * 4.444, 8.093, -0.374, 1.058, 0.479, 0.821, 0xe2d9bd);
  }
  const west = north ? 19.163 : 5.809;
  glazing(f, p, west, 3.497, 8.512, 4.254, { cols: 3, rows: 2, tint: frame, z: 0.253, kind: 4 });
  p.box(west, 3.246, 0.223, 8.946, 0.233, 0.484, rim);
  p.box(west, -0.919, 0.12, 11.875, 1.802, 0.26, 0x8c8a86);
}
