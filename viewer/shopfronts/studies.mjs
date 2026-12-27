// snapshot.json stores [building ID, street label, footprint peak, mesh
// acquisition date, mesh peak, all [parcel index, overlap %] pairs, primary Lot ID].
// These locks and the ordinary district checks keep a drawing off a new
// building at the same address. Heights are comparisons only.
import snapshot from "./snapshot.json" with { type: "json" };
import { secondary } from "./joinery.mjs";

export function studies(...groups) {
  const sites = {};
  for (const group of groups)
    for (const [row, style] of Object.entries(group)) {
      if (sites[row]) throw Error("Duplicate shopfront on row " + row);
      const [id, name, sourceHeight, sourceDate, sourcePeak, links] = snapshot[row];
      sites[row] = {
        id,
        name,
        sourceHeight,
        sourceDate,
        sourcePeak,
        sourceParcels: JSON.stringify(links),
        upper: true,
        section: true,
        blank: true,
        use: "shop",
        ...style,
      };
    }
  return sites;
}

export function draw(f, p, s) {
  if (!s.paint(f, p, s)) secondary(f, p, s);
  return true;
}
