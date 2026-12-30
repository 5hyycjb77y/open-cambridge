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

// The two Central Square lindens flank the same sidewalk structure.
// Only the lower drawing changes. Keep both City records, their roots,
// the original measured heights and the unobstructed crown sectors.
export function squareLindens(inventory, shapes) {
  if (!current || inventory?.sha256 !== "0cfbbc322cefc060990d77c5947163be7d0ecd800b48795983d8e5ea664c8ba8")
    return shapes;
  const fitted = new Map();
  function fit(i, record, row, near, draw) {
    const tree = shapes(i);
    if (
      inventory.records?.[i]?.join() === record &&
      tree?.scientific === "Tilia americana" &&
      tree.seed === inventory.records[i][5] &&
      tree.row?.join() === row &&
      tree.near?.join() === near
    )
      fitted.set(i, { ...tree, ...draw(tree), variant: "central-square" });
  }
  // The southern tree has a diameter-based estimate. Cap the
  // northeast and north reaches at seven and eight feet.
  fit(7078, "20939,-45418,9.9,11,10688,9860", "99,28,19", "19,19,19,19,19,16,19,19,0,0,0,0,0,29,29,0", (t) => ({
    near: [19, 14, 16, ...t.near.slice(3)],
  }));
  // On the north side the nine-foot layer coincides with the roof.
  // The returns towards the roof resume above twelve feet.
  fit(
    7079,
    "21073,-45228,10.1,11,10689,9861",
    "101,26,9,21,19,15,14,11,19,20,26,16,20,15,15,20,17",
    undefined,
    (t) => ({ row: [101, 26, 13, ...t.row.slice(3)] }),
  );
  return fitted.size ? (i) => fitted.get(i) ?? shapes(i) : shapes;
}
