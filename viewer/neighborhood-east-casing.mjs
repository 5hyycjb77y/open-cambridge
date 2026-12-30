// Detail shared by the small frame houses. Each light and its apron
// stay on the same measured wall as the frame, even under a porch.
import { light } from "./shopfronts/joinery.mjs";

export function casing(f, p, x, sill, w, h, frame, finish, rows = 2, blocks = false) {
  light(f, p, x, sill, w, h, { frame, kind: 0, rows, z: 0.172, bar: 0.113 });
  if (!f.fine && (f.mobile || f.dist > 292)) return;
  const cap = sill + h;
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 + 0.188);
    p.box(a, sill - 0.123, 0.087, 0.228, h + 0.227, 0.204, finish);
    if (blocks) {
      p.box(a, cap + 0.068, 0.139, 0.306, 0.293, 0.272, finish);
      if (f.fine) p.box(a, cap + 0.149, 0.289, 0.114, 0.109, 0.052, frame);
    }
    if (f.fine) p.box(a + s * 0.118, sill - 0.115, 0.166, 0.059, h + 0.238, 0.137, frame);
  }
  p.box(x, cap + 0.061, 0.088, w + 0.542, 0.214, 0.206, finish);
  p.box(x, sill - 0.268, 0.161, w + 0.817, 0.152, 0.499, frame);
  if (!f.fine) return;
  p.box(x, sill - 0.431, 0.071, w + 0.429, 0.174, 0.186, finish);
  p.box(x, cap + 0.274, 0.136, w + 0.72, 0.078, 0.342, frame);
  p.box(x, sill - 0.154, 0.155, w + 0.316, 0.099, 0.331, finish);
}
