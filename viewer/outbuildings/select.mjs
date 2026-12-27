// Offline. A drive ending at a wall can support a drawing of an
// opening. It cannot establish a garage use or an address.
import { pathToFileURL } from "node:url";
import { availableForDrawing, localCity } from "../homes/select.mjs";
import rows from "../homes/rows.json" with { type: "json" };
import studies from "../homes/links.json" with { type: "json" };

// House and outbuilding have distinct shapes, terrain seats and picking
// rows. Keep the entire parcel clear when it has an individual drawing.
export function candidates(B,P) {
  const clear = availableForDrawing(B,P);
  const ordinary = new Set(rows);
  const held = new Set();
  for (const b of B) {
    if (b.business || studies[b[4]] || !clear(b))
      for (const [i] of b[5]) held.add(i);
  }
  const found = [];
  for (const b of B) {
    const [id,height,type,rings,row,links,mesh] = b;
    if (type !== "OUTBLDG" || b.use !== "Residential" || b[9] || b.business || b.sharedSite ||
        links.length !== 1 || rings.length !== 1 || rings[0].length !== 1 ||
        !(height >= 5 && height <= 21) || (mesh && (mesh[1] < 78 || mesh[4] > 22))) continue;
    const [[i,share]]=links, lot=P[i], main=lot?.main;
    if (share<94 || held.has(i) || main===b || !main?.residential ||
        !ordinary.has(main[4]) || main[5][0][0] !== i || ordinary.has(row)) continue;
    found.push([row,id,i,lot[1],lot[2],share,main[4],mesh?.[0] ?? null]);
  }
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {B,P}=await localCity();
  console.log(JSON.stringify(candidates(B,P)));
}
