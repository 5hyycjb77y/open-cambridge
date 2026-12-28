// The drum, sloping metalwork and glazed crown are three distinct
// mesh parts at Waterhouse. A seam may cross several triangles in one
// ring. Clip each strip in plan, then recover its exact sloping plane.
import { clipRect } from "../shopfronts/clip.mjs";

const metal = 0xa6c8b6,
  seam = 0x628e83,
  glazing = 0x49686d,
  bar = 0xa2ada9;
export function dome(f, p) {
  if (!f.roof?.length) return;
  const center = [22.18, -64.23];
  // The short vertical skirts between the measured rings are part of
  // the dome. Hide their inherited brick finish inside the illustration.
  for (const [points] of f.walls ?? []) {
    const low = Math.min(...points.map((q) => q[2])),
      high = Math.max(...points.map((q) => q[2]));
    const upper = Math.abs(low - 75.49) < 0.02 && Math.abs(high - 76.57) < 0.02;
    if (!upper && !(Math.abs(low - 61.45) < 0.02 && Math.abs(high - 63.61) < 0.02)) continue;
    const face = points.map(([x, y, h]) => {
      const u = (x - f.X) * f.u + (y - f.Y) * f.v - center[0],
        v = (x - f.X) * f.v - (y - f.Y) * f.u - center[1];
      const scale = 1 + 0.098 / Math.hypot(u, v);
      return [center[0] + u * scale, h, center[1] + v * scale];
    });
    const span = (i) => Math.max(...face.map((q) => q[i])) - Math.min(...face.map((q) => q[i]));
    p.form(face, 0, upper ? bar : seam, span(0) > span(2) ? "wall" : "side");
  }
  for (const tri of f.roof) {
    const low = Math.min(...tri.map((q) => q[2])),
      high = Math.max(...tri.map((q) => q[2]));
    if (low < 63.59 || high - low < 0.3) continue;
    const cap = low > 76;
    const face = tri.map(([x, y, h]) => [
      (x - f.X) * f.u + (y - f.Y) * f.v - center[0],
      (x - f.X) * f.v - (y - f.Y) * f.u - center[1],
      h,
    ]);
    const [[x, z, h], [a, b, s], [c, d, t]] = face;
    const area = (a - x) * (d - z) - (b - z) * (c - x);
    if (Math.abs(area) < 0.001) continue;
    const dx = ((s - h) * (d - z) - (t - h) * (b - z)) / area,
      dz = ((a - x) * (t - h) - (c - x) * (s - h)) / area;
    const point = (u, v, lift) => [u + center[0], h + dx * (u - x) + dz * (v - z) + lift, v + center[1]];
    p.form(
      face.map(([u, v]) => point(u, v, 0.093)),
      0,
      cap ? glazing : metal,
      "plan",
    );
    if (f.dist > (f.mobile ? 252 : 430)) continue;
    const count = cap ? 16 : 48;
    // A small number of radial strips can touch this sector. Unwrap at
    // its first non-central vertex to keep the north crossing continuous.
    const angles = face.filter(([u, v]) => Math.hypot(u, v) > 1).map(([u, v]) => Math.atan2(v, u));
    const start = angles[0];
    const turns = angles.map(
      (a) => ((start + Math.atan2(Math.sin(a - start), Math.cos(a - start))) * count) / (Math.PI * 2),
    );
    const half = cap ? 0.087 : 0.078;
    for (let k = Math.floor(Math.min(...turns)); k <= Math.ceil(Math.max(...turns)); k++) {
      const angle = (2 * Math.PI * k) / count,
        U = Math.cos(angle),
        V = Math.sin(angle);
      const flat = face.map(([u, v]) => [u * U + v * V, v * U - u * V]);
      const slice = clipRect(flat, cap ? 0.42 : 6, 33, -half, half);
      if (!slice.length) continue;
      const size = slice.reduce((sum, [u, v], i) => {
        const [m, n] = slice[(i + 1) % slice.length];
        return sum + u * n - v * m;
      }, 0);
      if (Math.abs(size) < 0.001) continue;
      p.form(
        slice.map(([u, v]) => point(u * U - v * V, v * U + u * V, 0.173)),
        0,
        cap ? bar : seam,
        "plan",
      );
    }
  }
}
