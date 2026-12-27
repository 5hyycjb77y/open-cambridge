// Dr. Martin Luther King, Jr. and Putnam Avenue Upper. PV groups checked
// against the 2026 aerial. Local x points south and local z faces Putnam.
// On the long central slope fields stop at each clear service gap.
import { clipRect } from "../shopfronts/clip.mjs";
const upright = 0x25344a,
  reverse = 0x323a50,
  alloy = 0x93a4af;
const breaks = [
  [-9.2, 23.7],
  [29.3, 51.6],
  [54.5, 64.45],
  [67.22, 101.19],
  [103.27, 105.26],
  [110, 140.3],
];

// Fit each strip on the actual plane. Restrict the first two coordinates
// to a local rectangle before lifting the clipped polygon. A stepped or
// split panel bank keeps its original perimeter, including small notches.
function panel(f, p, tri, shade, rotation = 0, bands) {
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
    for (let k = Math.ceil(Math.max(left, x0) / 3.29); k * 3.29 < Math.min(right, x1); k++) {
      stroke(k * 3.29 - 0.051, k * 3.29 + 0.051, z0, z1);
    }
    if (bands) for (let k = z0 + 6.46; k < z1 - 0.58; k += 6.46) stroke(x0, x1, k - 0.055, k + 0.055);
  }
}

function surface(f, points) {
  const tri = points.map(([x, y, h]) => [(x - f.X) * f.u + (y - f.Y) * f.v, (x - f.X) * f.v - (y - f.Y) * f.u, h]);
  const [[x, z, h], [a, b, s], [c, d, t]] = tri;
  const area = (a - x) * (d - z) - (b - z) * (c - x);
  if (Math.abs(area) < 0.1) return;
  const dx = ((s - h) * (d - z) - (t - h) * (b - z)) / area,
    dz = ((a - x) * (t - h) - (c - x) * (s - h)) / area;
  const low = Math.min(h, s, t);
  if (low > 28 && Math.abs(dx) < 0.1 && Math.abs(dz) > 0.06 && Math.abs(dz) < 0.39) {
    // Most of the panels occur as pairs with opposing slopes.
    return [tri, dz > 0 ? upright : reverse, Math.atan2(-dx / dz, 1)];
  }
  if (low > 18 && low < 20 && x < -96 && dx < -0.13 && dx > -0.19) return [tri, upright, Math.PI / 2];
  // The plates near Kinnaird, above the glazed spine and near Magee
  // cover only a portion of their underlying solids.
  if (Math.abs(low - 19.7) < 0.13 && x < -99 && z < -182)
    return [tri, upright, 0.056, [[-165.1, -112.4, -192.21, -181.41]]];
  if (Math.abs(low - 31.2) < 0.12 && x > 169 && z < -166)
    return [tri, reverse, Math.PI / 2 + 0.067, [[-198.32, -183.54, -180.25, -162.15]]];
  if (low >= 57.12 && low < 66 && dx < -0.048 && dx > -0.052 && z < -168)
    return [tri, reverse, 0.054, breaks.map(([l, r]) => [l - 10.22, r - 10.22, -196.88, -177.46])];
}

export function solar(f, p) {
  const panels = [];
  for (const points of f.roof ?? []) {
    const spec = surface(f, points);
    if (spec) panels.push(spec);
  }
  // Match the surveyed 256 paired-slope triangles, four over the
  // small wing and eight under the three hand-checked roof sections.
  if (panels.length !== 268) return;
  for (const spec of panels) panel(f, p, ...spec);
}
