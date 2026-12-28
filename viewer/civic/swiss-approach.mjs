// A low landing turns around the clipped corner and tapers into the
// walk on Broadway. Close the long exposed edges down to Walk's grade.
import { rail } from "../district-stonework.mjs";
import { pivot } from "../neighborhood-joinery.mjs";
const concrete = 0xb7b2a3,
  granite = 0x968c80,
  edge = 0xd5cdbc;
const threshold = 0.813;
function slab(p, positions, cap) {
  const face = p.object ?? p.form;
  face(positions, 0, cap, "plan");
  for (const [i, [a, y, z]] of positions.entries()) {
    const [b, t, w] = positions[(i + 1) % positions.length];
    face(
      [
        [a, y, z],
        [b, t, w],
        [b, -1.609, w],
        [a, -1.609, z],
      ],
      0,
      granite,
      Math.abs(b - a) > Math.abs(w - z) ? "wall" : "side",
    );
    const q = pivot(p, a, z, Math.atan2(z - w, b - a));
    rail(q, 0, y - 0.051, Math.hypot(b - a, w - z), t - 0.051, 0, 0.094, 0.073, edge);
  }
}
export function landing(f, p) {
  const grade = (x, z) => (f.rise?.(x, z) ?? 0) + 0.395;
  const start = grade(36, 2.4),
    toe = grade(73, 6.756),
    y = threshold;
  // At Broadway the City sidewalk stops about three feet short of
  // the steps. Keep this forecourt inside the two mapped walk edges.
  p.apron(
    [
      [32.86, 0],
      [74.38, 0],
      [80.52, -6.32],
      [80.54, 9.51],
      [32.86, 9.727],
    ],
    0xc3bbae,
  );
  p.apron(
    [
      [13.886, 0],
      [21.041, 0],
      [21.041, 9.741],
      [13.886, 9.773],
    ],
    0xb7b09f,
  );
  // The end returns along Ellery, behind the diagonal entrance.
  function level(x, z) {
    if (x < 36 || z < -6.49 || x > 82.11 || z > 6.756) return;
    if (z < 0 && x < 74.43 - z) return;
    if (x < 61.88) {
      if (z > 5.012) return;
      return start + ((y - start) * (x - 36)) / 25.88;
    }
    const t = Math.max(0, (z - 5.012) / 1.744, (x + z - 80.515) / 2.49, (x - 80.91) / 1.2);
    if (t <= 1 + 1e-8) return y + (toe - y) * Math.min(1, t);
  }
  f.walkLevel = level;
  slab(
    p,
    [
      [36, start, -0.07],
      [61.88, y, -0.07],
      [61.88, y, 5.012],
      [36, start, 5.012],
    ],
    concrete,
  );
  for (const [j, t] of [
    [2, 0.692],
    [1, 0.345],
    [0, 0],
  ]) {
    const d = 5.012 + t * 1.744,
      diag = 80.515 + t * 2.49,
      x = 80.91 + t * 1.2,
      h = y + (toe - y) * t;
    slab(
      p,
      [
        [61.88, h, -0.021],
        [74.332, h, -0.021],
        [80.741, h, -6.55],
        [x, h, -6.55],
        [x, h, diag - x],
        [diag - d, h, d],
        [61.88, h, d],
      ],
      j ? 0xafa696 : 0xbcb4a5,
    );
  }
  // Low wall parallel to the raised walk, stopped before the stairs.
  const a = 40.14,
    b = 61.46;
  for (const [offset, h, d, tint] of [
    [0.43, 1.342, 0.618, concrete],
    [1.117, 0.163, 0.741, edge],
  ])
    rail(p, a, start + offset, b, y + offset, 4.733, h, d, tint);
}
