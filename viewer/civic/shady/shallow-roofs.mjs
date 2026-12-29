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

// Dark shingle courses follow the steeper stepped roofs on the Green and at the field.
export function shingles(f, p) {
  const { X, Y, u, v } = f;
  for (const face of f.roof ?? []) {
    const tri = face.map(([a, b, y]) => [(a - X) * u + (b - Y) * v, (a - X) * v - (b - Y) * u, y]);
    const [[x, z, h], [a, b, s], [c, d, t]] = tri;
    const area = (a - x) * (d - z) - (b - z) * (c - x);
    if (Math.abs(area) < 1 || Math.min(h, s, t) < 8) continue;
    const gradient =
      Math.hypot((s - h) * (d - z) - (t - h) * (b - z), (a - x) * (t - h) - (c - x) * (s - h)) / Math.abs(area);
    if (gradient < 0.18 || gradient > 1.12) continue;
    seamedPlane(f, p, tri, ({ dz }) => ({
      tone: dz < -0.25 ? 0x6e6c69 : 0x64635f,
      seam: 0x585654,
      courses: true,
      spacing: 0.677,
    }));
  }
}
