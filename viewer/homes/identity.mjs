// Cambridge 2026-12-23 snapshot. street_build.py stamps the sites revision
// in the browser bundle. A rebuilt snapshot must be reconciled offline
// before its row numbers can be used for these finishes.
export const footprint = "d79a6d197a657c5c5712a8131b430b26da6c5b4e03161162f187555a3acc3296";
export const sites = "0d7957915d2499c7aba229daca7a923dbea5120fc9381e989e73fa59d1d04fc9";
const revision = "@@SITES@@";
export const current = revision.startsWith("@@") || revision === sites.slice(0,12);

export function links(b, lots) {
  return [b[0], b[6][0], b[5].map(([i, pct]) => [i, lots[i][1], lots[i][2], pct])];
}

export function sameHouse(b, lots, saved) {
  const [id, date, overlaps] = saved;
  return b[0] === id && b[6]?.[0] === date && overlaps.length === b[5].length &&
    overlaps.every(([i, lot, parcel, pct], j) =>
      i === b[5][j][0] && pct === b[5][j][1] && lots[i]?.[1] === lot && lots[i][2] === parcel);
}
