import { current } from "../homes/identity.mjs";
import crowns from "./crowns.json" with { type:"json" };

// These supplemental trunks reach into a surveyed wall.
// Row, original position and offset in tenths of a foot. Keep the
// tree lookup and collision grid at the same illustrated location.
const trunkFits={
  6068:[1506,-81372,1452,-16,-4], // 40 Grozier, in the gap to 89 Larch
  12758:[1699,-50535,5816,-5,-3], // 17 Buckingham, toward the low vegetation
  20889:[584,7262,-27892,2,6], // 340 Harvard, just clear of the north wall
  6662:[2043,-78629,18014,-18,-4], // 242 Lakeview, west of the eave
};

// Match the position and the complete yard estimate before fitting
// the lower sprays over a roof or driveway. Leave the source, its card
// and any previously fitted shape alone.
export function clearYardDoors(inventory, shapes, yards, points) {
  const count=yards?.columns?.[0]?.length;
  if (!current || !count || !inventory?.sha256 || inventory.sha256!==shapes?.sha256 ||
      !shapes.rows || inventory.records?.length!==shapes.rows.length) return;
  const first=shapes.rows.length-count;
  for (const [key,[building,x,y,expected,base,...lower]] of Object.entries(crowns)) {
    const i=first+Number(key), record=inventory.records[i], tree=record?.[6];
    if (!tree?.yard || record[0]!==x || record[1]!==y ||
        shapes.rows[i]!==tree.row || tree.row.join()!==expected.join()) continue;
    if (trunkFits[key]) {
      const [row,east,north,dx,dy]=trunkFits[key];
      const point=points?.[i];
      if (building!==row || x!==east || y!==north || point?.[0]!==x || point[1]!==y ||
          point[2]!==record[2] || points.length!==inventory.records.length) continue;
      points[i]=[x+dx,y+dy,...point.slice(2)];
      inventory.records[i]=[x+dx,y+dy,...record.slice(2)];
    }
    const row=tree.row.slice();
    row[2]=base;
    if (lower.length) row.splice(11,2,...lower);
    // 54 Garden. The wall turns 5.5 ft from this small yard tree.
    // Limit the northwest, west and southwest reaches to 4, 3 and
    // 3.5 ft. Raising the base alone still leaves a limb in the trim.
    if (key==="15018" && building===1756) row.splice(6,3,8,6,7);
    // 42 Parker. The east ray meets the shed after 8 ft. Keep the
    // eastern reach to 6 ft, including on the distant leaf cards.
    if (key==="13963" && building===1668) row[3]=12;
    shapes.rows[i]=row;
  }
}
