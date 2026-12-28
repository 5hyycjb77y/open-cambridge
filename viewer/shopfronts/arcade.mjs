// A wall that changes plane below the lintel. The upper part remains on
// the original face. Each [left, right, setback, top] shifts the lower
// face inward by that many feet, up to the optional top height. A fifth
// value limits the recess to the wall above a sill, as at 625 Concord.
// A null setback leaves the end open. The design supplies the returns.
import { clipRect } from "./clip.mjs";

export function arcade(f, height, runs) {
  const zones = [];
  for (const [left, right, depth, top = height, bottom = -Infinity] of runs) {
    if (depth === 0) zones.push([left, right, -Infinity, Infinity, 0]);
    else {
      zones.push([left, right, top, Infinity, 0]);
      if (Number.isFinite(bottom)) zones.push([left, right, -Infinity, bottom, 0]);
      if (depth != null) zones.push([left, right, bottom, top, depth]);
    }
  }
  return wallSections(f, zones);
}

// Split once along the local panel edges. A change of finish can use
// the same triangles as a stepped wall, with no offset or second skin.
// A zone is [left, right, bottom, top, setback, optional finish].
export function wallSections({ X, Y, u, v }, zones) {
  return ([triangle, , reg]) => {
    const points = triangle.map(([x, y, z]) => [(x - X) * u + (y - Y) * v, z]);
    const faces = [];
    for (const [left, right, bottom, top, d, finish] of zones) {
      const poly = clipRect(points, left, right, bottom, top);
      for (let i = 2; i < poly.length; i++) {
        const tri = [poly[0], poly[i - 1], poly[i]];
        const [[a, b], [c, e], [h, j]] = tri;
        if (Math.abs((c - a) * (j - b) - (h - a) * (e - b)) < 1e-7) continue;
        const corners = tri.map(([x, z]) => [X + x * u - d * v, Y + x * v + d * u, z]);
        const section = finish ? { ...reg, district: finish } : reg;
        faces.push([corners, corners.map(([x, y]) => x * reg.ny - y * reg.nx), section]);
      }
    }
    return faces;
  };
}
