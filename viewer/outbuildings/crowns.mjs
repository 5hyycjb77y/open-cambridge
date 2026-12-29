import { current } from "../homes/identity.mjs";
import crowns from "./crowns.json" with { type:"json" };

// Called immediately after Walk appends the yard trees. A few generated
// branches pass through an opening. Match the position and the complete
// estimate before fitting the lower crown. Leave the source tree, its
// card and any previously fitted shape alone.
export function clearYardDoors(inventory, shapes, yards) {
  const count=yards?.columns?.[0]?.length;
  if (!current || !count || !inventory?.sha256 || inventory.sha256!==shapes?.sha256 ||
      !shapes.rows || inventory.records?.length!==shapes.rows.length) return;
  const first=shapes.rows.length-count;
  for (const [key,[,x,y,expected,base,...lower]] of Object.entries(crowns)) {
    const i=first+Number(key), record=inventory.records[i], tree=record?.[6];
    if (!tree?.yard || record[0]!==x || record[1]!==y ||
        shapes.rows[i]!==tree.row || tree.row.join()!==expected.join()) continue;
    const row=tree.row.slice();
    row[2]=base;
    if (lower.length) row.splice(11,2,...lower);
    shapes.rows[i]=row;
  }
}
