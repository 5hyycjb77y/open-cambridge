import { gateOpenings } from "../neighborhood-gates.mjs";
import { outbuilding } from "./index.mjs";

// Fractions along the original segments. Leave the post caps clear
// of the surveyed walls and the corner boards. At Park and Pemberton
// two consecutive segments run inside the same building.
const park=[-101122,-709,-100838,-760,-100785,-491,-100765,-496,-100656,58,-100270,-25];
const pemberton=[-38364,49744,-38547,49145,-38891,49155];
const stops=[
  // 33 Park St
  {row:1424,id:17266,path:park,segment:2,from:.45774,to:1},
  {row:1424,id:17266,path:park,segment:3,from:0,to:.4384},
  // 335 Concord Ave
  {
    row:2235,id:13114,segment:11,from:.9919,to:1,
    path:[-63674,24531,-63850,24238,-63934,24088,-63943,24065,-63955,24015,-63957,23965,
      -63946,23927,-63927,23891,-63902,23861,-63887,23848,-63597,23674,-63383,24008,-63206,24298],
  },
  {row:2235,id:17364,path:[-63163,24379,-63025,24594],segment:0,from:0,to:.01293},
  // 208 Garden St
  {
    row:2371,id:6778,segment:3,from:.89635,to:1,
    path:[-60247,29113,-59771,28933,-59691,29124,-59668,29194,-59631,29240],
  },
  // 46 Pemberton St
  {row:2714,id:9592,path:[-38547,49145,-38717,48553,-38386,48348,-38374,48368],segment:0,from:0,to:.00675},
  {row:2714,id:11206,path:pemberton,segment:0,from:.82256,to:1},
  {row:2714,id:11206,path:pemberton,segment:1,from:0,to:.02022},
  // 49 Bristol St
  {
    row:15408,id:16941,segment:0,from:0,to:.44528,
    path:[52979,-33936,52972,-33932,53056,-33749,53224,-33362,53399,-32939],
  },
  {row:15408,id:16942,path:[53166,-34015,53349,-34093],segment:0,from:0,to:.01515},
];
const rows=new Set(stops.map(g=>g.row));

export function yardFences(group,lots,modelFor,frontages,other) {
  const active=new Set();
  for (const b of group) {
    const n=b[4];
    if (rows.has(n) && !frontages?.has(n) && outbuilding(b,lots,modelFor(n))) active.add(n);
  }
  const ends=gateOpenings(active,stops);
  if (!ends || !other) return ends ?? other;
  return (...run)=>ends(...run) ?? other(...run);
}
