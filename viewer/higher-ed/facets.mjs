// A secant through two measured points. All marks stay on the original
// face's pen, with the same owner and the same local height datum.
import { clipRect } from "../shopfronts/clip.mjs";

export function facet(p, [x, z], [a, b]) {
  const w = Math.hypot(a - x, b - z), u = (a - x) / w, v = (b - z) / w;
  const angle = -Math.atan2(v, u);
  const at = (s, h, t) => [x + u * s - v * t, h, z + v * s + u * t];
  return {
    w,
    box(s, y, d, width, height, depth, color, tilt = 0, turn = 0) {
      p.box(...at(s, y, d), width, height, depth, color, tilt, turn + angle);
    },
    glass(s, y, d, width, height, kind, seed, turn = 0) {
      p.glass(...at(s, y, d), width, height, kind, seed, turn + angle);
    },
    form(path, d, color, plane = "wall") {
      if (Math.abs(v) > Math.abs(u) && plane !== "plan") plane = plane === "wall" ? "side" : "wall";
      p.form(path.map(([s, y, t = 0]) => at(s, y, d + t)), 0, color, plane);
    },
  };
}

// Extend each lower wall triangle to a piecewise-linear elevation.
// The path spans the whole wall from x=0 to x=f.w. Keep the City face
// intact for selection. Preserve the upper part and UV region in Walk's
// display copy, and let the same brickwork continue around the bow.
export function projectWall(f, path, top) {
  const { X, Y, u, v } = f;
  return ([triangle, , reg]) => {
    const points = triangle.map(([e, n, h]) => [(e - X) * u + (n - Y) * v, h]);
    const faces = [];
    function add(poly, distance) {
      const ring = poly.map(([s, y]) => {
        const t = distance(s);
        return [X + s * u + t * v, Y + s * v - t * u, y];
      });
      for (let i = 2; i < poly.length; i++) {
        const [[a, b], [x, y], [c, d]] = [poly[0], poly[i - 1], poly[i]];
        if (Math.abs((x - a) * (d - b) - (y - b) * (c - a)) < 1e-7) continue;
        const corners = [ring[0], ring[i - 1], ring[i]];
        faces.push([corners, corners.map(([e, n]) => e * reg.ny - n * reg.nx), reg]);
      }
    }
    add(clipRect(points, -Infinity, Infinity, top, Infinity), () => 0);
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1], [c, d] = path[i];
      add(clipRect(points, a, c, -Infinity, top), s => b + (s - a) * (d - b) / (c - a));
    }
    return faces;
  };
}
