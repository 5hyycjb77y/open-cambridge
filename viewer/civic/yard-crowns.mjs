// The City canopy map records an outline, not a trunk survey. Keep
// this work in the Walk view. The tree worker already
// knows how to grow a crown beside a taller neighbour.
import { current } from "../homes/identity.mjs";
import surveyed from "./school-crowns.json" with { type: "json" };
import crowns from "./yard-crowns.json" with { type: "json" };

// These shapes were checked with Walk's actual seeds. Inserting even
// one extra record before the yard trees would give different limbs.
const first = 31433;
export function fitCivicCrowns(inventory, shapes, yards, points) {
  const count = yards?.columns?.[0]?.length;
  if (
    !current ||
    !count ||
    !inventory?.sha256 ||
    shapes?.sha256 !== inventory.sha256 ||
    points?.length !== first + count ||
    inventory.records?.length !== points.length ||
    shapes.rows?.length !== points.length
  )
    return;

  // Keep all City positions, diameters, full shapes and identifiers.
  // Limit spread on these five crowns. A changed crowding estimate,
  // seed or species invalidates the check against these branches.
  for (const [key, [, source, species, row, old, reach]] of Object.entries(surveyed)) {
    const i = Number(key);
    if (
      inventory.records[i]?.join() !== source.join() ||
      points[i]?.join() !== source.slice(0, 3).join() ||
      inventory.names?.[source[3]]?.[2] !== species ||
      shapes.rows[i]?.join() !== row.join() ||
      shapes.near?.[i]?.join() !== old?.join()
    )
      continue;
    shapes.near ??= {};
    shapes.near[i] = [...reach, ...(old?.slice(8) ?? Array(8).fill(0))];
  }

  // Each entry names the affected buildings and matches the complete
  // original estimate, including the usual profile for missing returns.
  for (const [key, [, x, y, source, fit]] of Object.entries(crowns)) {
    const i = first + Number(key),
      record = inventory.records[i],
      tree = record?.[6],
      p = points[i];
    if (
      !tree?.yard ||
      record[5] !== -1 - i ||
      record[0] !== x ||
      record[1] !== y ||
      p?.[0] !== x ||
      p[1] !== y ||
      p[2] !== source[0] / 10 ||
      record[2] !== p[2] ||
      tree.dbh !== p[2] ||
      !Array.isArray(tree.row) ||
      shapes.rows[i] !== tree.row ||
      shapes.near?.[i] ||
      tree.row.join() !== source.join()
    )
      continue;

    if (fit.at) {
      const [e, n] = fit.at;
      points[i] = [e, n, p[2]];
      inventory.records[i] = [e, n, ...record.slice(2)];
    }
    if (fit.base || fit.lower) {
      const row = tree.row.slice();
      if (fit.base) row[2] = fit.base;
      if (fit.lower) row.splice(11, fit.lower.length, ...fit.lower);
      shapes.rows[i] = row;
    }
    if (fit.reach) {
      // Half feet, counterclockwise from east. The other eight
      // entries represent shade from adjoining trees, unused here.
      shapes.near ??= {};
      shapes.near[i] = [...fit.reach, 0, 0, 0, 0, 0, 0, 0, 0];
    }
  }
}
