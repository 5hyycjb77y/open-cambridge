// Clip a convex polygon in its own plane. Preserve winding when a single
// City triangle straddles a step in a wall or the edge of a roof fitting.
export function clipRect(face, left, right, bottom, top) {
  let polygon = face;
  for (const [axis, side, limit] of [
    [0, 1, right],
    [0, -1, -left],
    [1, 1, top],
    [1, -1, -bottom],
  ]) {
    const before = polygon;
    polygon = [];
    for (let i = 0; i < before.length; i++) {
      const a = before[i],
        b = before[(i + 1) % before.length];
      const s = a[axis] * side - limit,
        t = b[axis] * side - limit;
      if (s <= 0) polygon.push(a);
      if (s <= 0 !== t <= 0) {
        const fraction = s / (s - t);
        polygon.push([a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction]);
      }
    }
    if (polygon.length < 3) return [];
  }
  return polygon;
}
