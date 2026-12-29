// Light sheet roofs at the two Grade VII buildings. Their zinc-colored
// surfaces occupy the shallow slopes between the steeper gray hips.
// Follow the fitted triangles so the seams end at the same valleys.
import { seamedPlane } from "../standing-seams.mjs";

const finish = () => ({ tone: 0xd7d7d0, spacing: 1.793, seam: 0x9b9e9b, lip: 0xe6e5db });
export function paleRoofs(f, p, back = -Infinity) {
  for (const face of f.roof ?? []) {
    const tri = face.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v,
      (x - f.X) * f.v - (y - f.Y) * f.u,
      h - f.base,
    ]);
    const [[x, z, h], [u, v, a], [r, t, b]] = tri;
    const area = (u - x) * (t - z) - (v - z) * (r - x);
    if (Math.abs(area) < 0.04 || Math.min(h, a, b) < 10) continue;
    const rise =
      Math.hypot((a - h) * (t - z) - (b - h) * (v - z), (b - h) * (u - x) - (a - h) * (r - x)) / Math.abs(area);
    if (rise > 0.3 || (z + v + t) / 3 < back) continue;
    if (rise < 0.06) {
      if (Math.max(a, b, h) < 20)
        p.form(
          tri.map(([x, z, y]) => [x, y + 0.078, z]),
          0,
          0xd7d7d0,
          "plan",
        );
    } else seamedPlane(f, p, tri, finish);
  }
}
