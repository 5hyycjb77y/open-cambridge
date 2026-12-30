// Match the main Water polygon by extent, independent of array order.
// Nearby ponds retain their ordinary map finish.
const tested = new WeakMap();
export function isCharles(poly) {
  if (tested.has(poly)) return tested.get(poly);
  const ring = poly[0];
  let west = Infinity,
    east = -Infinity,
    south = Infinity,
    north = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    west = Math.min(west, ring[i]);
    east = Math.max(east, ring[i]);
    north = Math.max(north, ring[i + 1]);
    south = Math.min(south, ring[i + 1]);
  }
  const matches = west < -55000 && east > 90000 && north > -20000 && south < -90000;
  tested.set(poly, matches);
  return matches;
}
