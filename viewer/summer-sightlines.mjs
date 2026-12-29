// Seven existing survey models on the Charles, in row order. This compact
// tile is a byte-for-byte subset of walk/tiles, checked in the matching test.
// It keeps open galleries and docks visible without fetching whole blocks.
export const riverRows = [
  5,    // DeWolfe Boathouse
  3488, // Resch Boathouse
  3619, // Magazine Beach bathhouse
  3751, // Riverside Boat Club
  5365, // Weld Boathouse
  6729, // Cambridge Boat Club
  6831, // Society of Saint John the Evangelist
];
export const riverTile = { id: "summer-sightlines", file: "summer-sightlines.bin", bytes: 25580, count: riverRows.length };

// Use horizontal distance, independent of drone altitude. Include one
// stride for an eye approaching a building before the next block swap.
export function riverSightlines(byRow, x, y, compact, overlap) {
  const range = (compact ? 2550 : 4500) + overlap;
  const selected = new Set();
  for (const row of riverRows) {
    const b = byRow.get(row);
    if (!b) continue;
    const [l, s, r, n] = b.box;
    if (Math.hypot(Math.max(l - x, x - r, 0), Math.max(s - y, y - n, 0)) <= range) selected.add(row);
  }
  return selected;
}

// Promote only surveyed, unclaimed district sites. Their own distance
// checks still omit fine carvings, fittings and close-up texture panels.
export function retainRiverStudies(rows, frontages, distant) {
  if (!rows) return;
  for (const row of rows) if (distant.has(row)) {
    frontages.set(row, distant.get(row));
    distant.delete(row);
  }
}
