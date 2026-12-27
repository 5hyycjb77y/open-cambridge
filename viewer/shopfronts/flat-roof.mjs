import { clipRect } from "./clip.mjs";

// Fit a small, axis-aligned curb to the actual roof triangles. Work in
// the wall's frame (depth negative over the building). Checking the
// centre misses cutouts, changes of level and the edge of an addition.
function clippedArea(face, halfWidth, halfDepth) {
  const polygon = clipRect(face, -halfWidth, halfWidth, -halfDepth, halfDepth);
  let twice = 0;
  for (let i = 0; i < polygon.length; i++) {
    const [a, b] = polygon[i],
      [c, d] = polygon[(i + 1) % polygon.length];
    twice += a * d - b * c;
  }
  return Math.abs(twice) / 2;
}

export function coversRoof(f, x, d, w, l, h = f.h) {
  if (!f.roof?.length || w <= 0 || l <= 0) return false;
  let area = 0;
  for (const tri of f.roof) {
    if (tri.some(([, , z]) => Math.abs(z - h) > 0.035)) continue;
    const local = tri.map(([X, Y]) => [
      (X - f.X) * f.u + (Y - f.Y) * f.v - x,
      (X - f.X) * f.v - (Y - f.Y) * f.u - d,
    ]);
    area += clippedArea(local, w / 2, l / 2);
  }
  return Math.abs(w * l - area) < w * l * 0.001;
}

// The light caps are visible in the aerial photographs. The wall mesh
// supplies the support height. No survey equipment or source triangles
// are removed.
export function roofBox(f, p, x, d, w, l, rise, h = f.h) {
  if (f.dist > 264 || !coversRoof(f, x, d, w, l, h)) return;
  p.box(x, h - 0.07, d, w, rise - 0.15, l, 0x777b78);
  p.box(x, h + rise - 0.24, d, w, 0.24, l, 0xd5d9d6);
  if (f.fine) p.box(x, h + rise, d, w - 0.27, 0.063, l - 0.27, 0xe3e6dd);
}
