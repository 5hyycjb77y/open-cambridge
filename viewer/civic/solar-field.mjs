import { clipRect } from "../shopfronts/clip.mjs";
const alloy = 0x93a4af;

// Fit each strip on the actual plane. Restrict the first two coordinates
// to a local rectangle before lifting the clipped polygon. A stepped or
// split panel bank keeps its original perimeter, including small notches.
export function panel(f, p, tri, shade, rotation = 0, bands, pitch = 3.29, course = 6.46, offset = 0) {
  const U = Math.cos(rotation),
    V = Math.sin(rotation);
  const flat = tri.map(([x, z, h]) => [x * U + z * V, z * U - x * V, h]);
  const [[x, z, h], [a, b, s], [c, d, t]] = flat;
  const area = (a - x) * (d - z) - (b - z) * (c - x);
  if (Math.abs(area) < 0.001) return;
  const du = ((s - h) * (d - z) - (t - h) * (b - z)) / area,
    dv = ((a - x) * (t - h) - (c - x) * (s - h)) / area;
  const left = Math.min(x, a, c),
    right = Math.max(x, a, c),
    near = Math.min(z, b, d),
    far = Math.max(z, b, d);
  const face = (path, tint, lift) => {
    if (path.length < 3) return;
    const size = path.reduce((q, [u, v], i) => {
      const [m, n] = path[(i + 1) % path.length];
      return q + u * n - v * m;
    }, 0);
    if (Math.abs(size) < 0.0004) return;
    p.form(
      path.map(([u, v]) => [u * U - v * V, h + du * (u - x) + dv * (v - z) + lift, u * V + v * U]),
      0,
      tint,
      "plan",
    );
  };
  for (const [x0, x1, z0, z1] of bands ?? [[left, right, near, far]]) {
    if (x0 >= right || x1 <= left || z0 >= far || z1 <= near) continue;
    const fill = bands ? clipRect(flat, x0, x1, z0, z1) : flat;
    if (fill.length < 3) continue;
    face(fill, shade, 0.106);
    if (f.dist > (f.mobile ? 261 : 462)) continue;
    const stroke = (l, r, b, t) => face(clipRect(fill, l, r, b, t), alloy, 0.182);
    for (let k = Math.ceil((Math.max(left, x0) - offset) / pitch); k * pitch + offset < Math.min(right, x1); k++) {
      stroke(k * pitch + offset - 0.051, k * pitch + offset + 0.051, z0, z1);
    }
    if (bands) for (let k = z0 + course; k < z1 - 0.58; k += course) stroke(x0, x1, k - 0.055, k + 0.055);
  }
}
