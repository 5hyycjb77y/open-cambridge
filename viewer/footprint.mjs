// Exact tests for flat rings of alternating x and y values. Use the same
// units for the point and the ring (tenths of a foot for City footprints).
export function insideRing(r, x, y) {
  let hit = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if (r[i + 1] > y !== r[j + 1] > y && x < r[i] + ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]))
      hit = !hit;
  }
  return hit;
}

export function insidePolygon(rings, x, y) {
  if (!insideRing(rings[0], x, y)) return false;
  for (let i = 1; i < rings.length; i++) if (insideRing(rings[i], x, y)) return false;
  return true;
}
