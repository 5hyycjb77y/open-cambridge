// Fit strips parallel to the fall line of each City triangle. Group
// nearly parallel triangles at the same pitch, including across ridges.
import { clipRect } from "../shopfronts/clip.mjs";

export function seamedPlane(f, p, tri, finish) {
  const [[x, z, h], [u, v, s], [a, b, t]] = tri;
  const area = (u - x) * (b - z) - (a - x) * (v - z);
  if (Math.abs(area) < 0.06) return;
  const dx = ((s - h) * (b - z) - (t - h) * (v - z)) / area,
    dz = ((u - x) * (t - h) - (a - x) * (s - h)) / area;
  const length = Math.hypot(dx, dz),
    low = Math.min(h, s, t);
  if (length < 0.06) return;
  const center = (x + u + a) / 3,
    back = (z + v + b) / 3;
  const { tone, spacing: space, seam, lip, lights, courses } = finish({ center, back, low, dx, dz });
  // Horizontal bands and roof lights use the exact uphill direction,
  // including its sign, because they are clipped at given elevations.
  const snap = !lights && !courses;
  const vertical = snap && Math.abs(dz / dx) > 6,
    horizontal = snap && Math.abs(dx / dz) > 6;
  // Group nearly parallel plates onto one axis. Preserve the slope
  // perpendicular to that axis by evaluating the original plane.
  const U = vertical ? 1 : horizontal ? 0 : dz / length,
    V = vertical ? 0 : horizontal ? 1 : -dx / length;
  const flat = tri.map(([x, z]) => [x * U + z * V, z * U - x * V]);
  function patch(path, lift, tone) {
    if (path.length < 3) return;
    p.form(
      path.map(([i, j]) => {
        const a = i * U - j * V,
          b = i * V + j * U;
        return [a, h + (a - x) * dx + (b - z) * dz + lift, b];
      }),
      0,
      tone,
      "plan",
    );
  }
  patch(flat, 0.083, tone);
  if (f.dist > (f.mobile ? 233 : 459)) return;
  if (lights) {
    const delta = z * U - x * V;
    const { bottom, top, tint } = lights;
    patch(
      clipRect(flat, -Infinity, Infinity, delta + (bottom - h) / length, delta + (top - h) / length),
      0.174,
      tint,
    );
  }
  // For shingle work the exposed edges instead run across the pitch.
  // Align strips from both triangles by their common elevation datum.
  if (courses) {
    if (f.dist > (f.mobile ? 102 : 187)) return;
    const high = Math.max(h, s, t),
      delta = z * U - x * V;
    const step = (space * length) / Math.sqrt(1 + length * length);
    for (let j = Math.ceil(low / step); j * step < high; j++) {
      const at = delta + (j * step - h) / length;
      patch(clipRect(flat, -Infinity, Infinity, at - 0.037, at + 0.048), 0.124, seam);
    }
    return;
  }
  const left = Math.min(...flat.map((a) => a[0])),
    right = Math.max(...flat.map((a) => a[0]));
  for (let j = Math.ceil(left / space); j * space < right; j++) {
    const i = j * space;
    patch(clipRect(flat, i - 0.051, i + 0.051, -Infinity, Infinity), 0.228, seam);
    if (f.fine) patch(clipRect(flat, i + 0.051, i + 0.102, -Infinity, Infinity), 0.262, lip);
  }
}
