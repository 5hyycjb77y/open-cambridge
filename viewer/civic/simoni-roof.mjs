// Fit the 2010 shell to the lower arch in the 2021 survey. See the
// repeatable circle fit and held-out end sections in civic_sections.py.
import profile from "./simoni-section.json" with { type: "json" };
const {
  wall: [X, Y, u, v],
  stations,
  source,
  center,
  radius,
  peak,
  segments,
} = profile;
const gore = [12, 15, 20, 22, 23, 25, 24, 21, 19],
  rear = [5, 6, 8, 10, 1, 9, 7, 3, 4];
export const apex = peak;
export const arch = stations.flatMap((x, i) => {
  if (i === stations.length - 1) return [[x, source[i]]];
  return Array.from({ length: segments }, (_, j) => {
    const t = x + ((stations[i + 1] - x) * j) / segments;
    return [t, !i && !j ? source[0] : peak + Math.sqrt(radius ** 2 - (t - center) ** 2) - radius];
  });
});

// Split each bay at the same plan fractions on both ends. A single vertex
// serves the barrel and the vertical end face. Preserve the eaves, the
// whole flat lobby, footprint vertices, triangle winding and source arrays.
export function rinkShell(shape, { base }) {
  const { vertices: old, index: src } = shape;
  if (old.length !== 102 || src.length !== 192) return shape;
  const vertices = Array.from(old),
    index = [],
    sides = new Map();
  function curve(ids, depth) {
    const result = [];
    for (const [i, id] of ids.entries()) {
      const a = 3 * id,
        x = old[a] - X,
        y = old[a + 1] - Y;
      if (
        Math.abs(u * x + v * y - stations[i]) > 0.025 ||
        Math.abs(v * x - u * y - depth) > 0.025 ||
        Math.abs(old[a + 2] - base - source[i]) > 0.017
      )
        return;
      sides.set(id, { ids, i });
      if (i > 0 && i < ids.length - 1) vertices[a + 2] = base + arch[i * segments][1];
      result.push(id);
      if (i === ids.length - 1) break;
      const b = 3 * ids[i + 1];
      for (let j = 1; j < segments; j++) {
        result.push(vertices.length / 3);
        vertices.push(
          old[a] + ((old[b] - old[a]) * j) / segments,
          old[a + 1] + ((old[b + 1] - old[a + 1]) * j) / segments,
          base + arch[i * segments + j][1],
        );
      }
    }
    return result;
  }
  const front = curve(gore, -58.09),
    back = curve(rear, -279.15);
  if (!front || !back) return shape;
  const bays = new Set();
  let split = 0;
  for (let i = 0; i < src.length; i += 3) {
    const tri = [src[i], src[i + 1], src[i + 2]];
    if (tri.every((id) => sides.has(id))) {
      const loc = tri.map((id) => sides.get(id).i);
      const bay = Math.min(...loc);
      if (Math.max(...loc) !== bay + 1) return shape;
      bays.add(bay);
      continue;
    }
    // The one upper edge per end triangle becomes a short fan.
    const j = tri.findIndex((id, k) => {
      const a = sides.get(id),
        b = sides.get(tri[(k + 1) % 3]);
      return a && b && a.ids === b.ids && Math.abs(a.i - b.i) === 1;
    });
    if (j < 0) {
      index.push(...tri);
      continue;
    }
    const a = sides.get(tri[j]),
      b = sides.get(tri[(j + 1) % 3]);
    const arc = a.ids === gore ? front : back,
      dir = b.i - a.i;
    for (let k = 0; k < segments; k++) {
      const at = a.i * segments + k * dir;
      index.push(arc[at], arc[at + dir], tri[(j + 2) % 3]);
    }
    split++;
  }
  if (bays.size !== 8 || split !== 16 || index.length !== src.length - 16 * 3 + split * 3 * (segments - 1))
    return shape;
  for (let j = 1; j < front.length; j++) {
    index.push(front[j], back[j], back[j - 1], front[j], back[j - 1], front[j - 1]);
  }
  return { ...shape, vertices, index };
}
