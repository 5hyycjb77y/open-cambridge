// Horizontal rows of arches cut into a surveyed wall. Map the original
// triangles back to their own plane so the brickwork keeps its texture.
// Only the Walk illustration uses the cut. Points, normals and materials on
// the input triangles remain the source for the other views and for picking.
import { clipRect } from "../shopfronts/clip.mjs";
import { arch } from "../district-stonework.mjs";

export function openings(f, p, centers, bottom, spring, radius, rise, depth, stone, reveal) {
  return archRows(f, p, [[bottom, centers.map((x) => [x, radius, spring, rise])]], depth, stone, reveal);
}

// Each row shares a sill. The arches above it can have different heights.
// Sort first by sill and then left to right, without overlapping cuts.
export function archRows(f, p, rows, depth, stone, reveal) {
  const { X, Y, u, v, base, w } = f;
  const zones = [];
  let last = -Infinity;
  for (const [bottom, windows] of rows) {
    if (!windows.length || bottom < last) return;
    const top = Math.max(...windows.map(([, , spring, rise]) => spring + rise));
    if (bottom > last) zones.push([-Infinity, Infinity, last + base, bottom + base]);
    let start = -Infinity;
    for (const [x, radius, spring, rise] of windows) {
      const l = x - radius,
        r = x + radius;
      if (l < 0 || l < start || r > w || spring <= bottom || rise <= 0) return;
      zones.push([start, l, bottom + base, top + base]);
      if (spring + rise < top) zones.push([l, r, spring + rise + base, top + base]);
      start = r;
    }
    zones.push([start, Infinity, bottom + base, top + base]);
    last = top;
  }
  zones.push([-Infinity, Infinity, last + base, Infinity]);
  f.recess = ([triangle, , reg]) => {
    const points = triangle.map(([a, b, h]) => [(a - X) * u + (b - Y) * v, h]);
    const faces = [];
    for (const zone of zones) {
      const poly = clipRect(points, ...zone);
      for (let i = 2; i < poly.length; i++) {
        const tri = [poly[0], poly[i - 1], poly[i]],
          [[a, b], [c, d], [e, g]] = tri;
        if (Math.abs((a - e) * (d - g) - (b - g) * (c - e)) < 1e-7) continue;
        const corners = tri.map(([s, y]) => [X + s * u, Y + s * v, y]);
        faces.push([corners, corners.map(([x, y]) => x * reg.ny - y * reg.nx), reg]);
      }
    }
    return faces;
  };
  const surface = p.object ?? p.form;
  const fold = ([x, y], [a, b]) =>
    surface(
      [
        [x, y],
        [x, y, -depth],
        [a, b, -depth],
        [a, b],
      ],
      0,
      reveal,
      Math.abs(a - x) > Math.abs(b - y) ? "plan" : "side",
    );
  for (const [bottom, windows] of rows)
    for (const [x, radius, spring, rise, pointed] of windows) {
      const top = spring + rise;
      const curve = arch(x, spring, radius, rise, pointed);
      if (curve[0][0] < x) curve.reverse();
      for (const [index, side] of [
        [0, 1],
        [8, -1],
      ]) {
        const half = curve.slice(index, index + 9),
          path = [...half, [x + side * radius, top]];
        surface(path, 0, stone);
        surface(path, -depth, reveal);
      }
      for (let i = 1; i < curve.length; i++) fold(curve[i - 1], curve[i]);
      for (const side of [-1, 1]) fold([x + side * radius, bottom], [x + side * radius, spring]);
      fold([x - radius, bottom], [x + radius, bottom]);
    }
}
