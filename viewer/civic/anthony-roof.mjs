// Saint Anthony. Plan coordinates in feet from the north end of the
// Cardinal Medeiros wall. All seam heights follow individual triangles.
import { clipRect } from "../shopfronts/clip.mjs";

const seam = 0x6a6663,
  lip = 0xc6c1b8,
  glass = 0x68808a,
  metal = 0x77848a,
  opal = 0xbec4bd;
function plane(f, p, tri) {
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
  const tower = low > 75,
    nave = center < 97,
    lantern = low > 39 && low < 44 && back > -68;
  const ridge = nave && low < 22 && Math.abs(dx) > 0.14 && Math.abs(dz) > 0.14;
  const vertical = Math.abs(dz / dx) > 6,
    horizontal = Math.abs(dx / dz) > 6;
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
  patch(flat, 0.083, tower ? metal : lantern ? glass : ridge ? 0x999995 : nave ? 0x96908b : 0x817b70);
  if (f.dist > (f.mobile ? 233 : 459)) return;
  // The sloping hips face three bright, inset corner lights. Keep the
  // frames set in from the eaves and short of the central lantern.
  if (ridge) {
    const delta = z * U - x * V;
    patch(
      clipRect(flat, -Infinity, Infinity, delta + (24.11 - h) / length, delta + (32.2 - h) / length),
      0.174,
      opal,
    );
  }
  const left = Math.min(...flat.map((a) => a[0])),
    right = Math.max(...flat.map((a) => a[0]));
  const space = tower ? 1.19 : lantern ? 2.74 : ridge ? 2.05 : nave ? 1.94 : 2.26;
  for (let j = Math.ceil(left / space); j * space < right; j++) {
    const i = j * space;
    patch(clipRect(flat, i - 0.051, i + 0.051, -Infinity, Infinity), 0.228, seam);
    if (f.fine) patch(clipRect(flat, i + 0.051, i + 0.102, -Infinity, Infinity), 0.262, lip);
  }
}
export function standingSeams(f, p) {
  const { X, Y, u, v } = f;
  const roof = f.roof ?? [];
  const local = roof.map((t) => t.map(([x, y, h]) => [(x - X) * u + (y - Y) * v, (x - X) * v - (y - Y) * u, h]));
  const highest = local.flat().filter((q) => q[2] > 84 && q[2] < 84.1);
  if (local.length !== 122 || !highest.length) return;
  for (const tri of local) plane(f, p, tri);
  // Narrow white cross above the octagonal centre.
  p.column(38.82, 45.5, -51.05, 0.39, 7.68, 0xe6e5d8);
  p.box(38.82, 51.03, -51.05, 4.64, 0.36, 0.36, 0xe6e5d8);
}
