// Run from the repository root with Node 24. No network access.
// Estimate roof form from nearby City meshes with similar footprints.
// Only the compact illustration table is used by Walk.
import { readFileSync, writeFileSync } from "node:fs";
import { readCity } from "./context.js";
import { ensureTiles, hasHouse, modelFor } from "./houses.js";
import { districtStudy } from "./districts.mjs";
import { studyFor } from "./avenue-catalog.mjs";
import { residentialHeight } from "./residential.mjs";
globalThis.fetch = async url => new Response(readFileSync(url.split("?")[0]));
const { B } = await readCity();
for (let y=-9300; y<=10800; y+=1800)
  for (let x=-13600; x<14400; x+=1800)
    if (await ensureTiles(x,y)) throw Error("Missing tile");

function features(b) {
  const [l,s,r,n] = b.box;
  let area=0, length=0;
  for (const [ring] of b[3]) {
    for (let i=0; i<ring.length; i+=2) {
      const j=(i+2)%ring.length;
      area += ring[i]*ring[j+1]-ring[j]*ring[i+1];
      length += Math.hypot(ring[i]-ring[j],ring[i+1]-ring[j+1]);
    }
  }
  const a=Math.max(1,Math.abs(area)/200);
  return { x:(l+r)/2, y:(s+n)/2, h:b[1], a:Math.log(a),
    complexity:Math.log(Math.max(1,length/40/Math.sqrt(a))), use:b.use };
}

// Weight by projected roof area. Ignore triangles in the footing and
// vertical walls, which otherwise dominate the roof of a tall building.
function pitched({vertices:v,index},floor) {
  let flat=0, pitch=0;
  for (let i=0; i<index.length; i+=3) {
    const p=index[i]*3,q=index[i+1]*3,r=index[i+2]*3;
    if (Math.min(v[p+2],v[q+2],v[r+2]) < floor+2) continue;
    const x=v[q]-v[p],y=v[q+1]-v[p+1],z=v[q+2]-v[p+2];
    const u=v[r]-v[p],w=v[r+1]-v[p+1],h=v[r+2]-v[p+2];
    const area=Math.abs(x*w-y*u);
    const slope=Math.hypot(y*h-z*w,z*u-x*h);
    if (slope>area*3.5) continue;
    if (slope>area*.23) pitch+=area;
    else flat+=area;
  }
  if (pitch+flat>40) return pitch>flat;
}
const primary=B.filter(b=>b[2]==="BLDG");
const known=[], missing=[];
for (const b of primary) {
  const m=modelFor(b[4]);
  if (!m && !hasHouse(b)) missing.push(b);
  if (!m || !b[1] || b[6]?.[1]<70) continue;
  const sloped=pitched(m,m.floor);
  if (sloped!=null) known.push({...features(b), row:b[4], sloped});
}
function neighbors(b, pool) {
  const best=[];
  for (const k of pool) {
    const d=((k.x-b.x)**2+(k.y-b.y)**2)/5400**2+
      (k.a-b.a)**2*2+(k.complexity-b.complexity)**2*5+
      (b.h?Math.log(k.h/b.h)**2*5:0)+(b.use && k.use!==b.use? .24:0);
    if (best.length===9 && d>=best[8].d) continue;
    let j=best.length;
    while(j && d<best[j-1].d) j--;
    best.splice(j,0,{...k,d});
    if (best.length>9) best.pop();
  }
  return best;
}
const vote = near => near.filter(k=>k.sloped).length;
const train=known.filter(k=>k.row%11);
let trials=0,hits=0,positive=0;
for (const k of known) if (!(k.row%11)) {
  const v=vote(neighbors(k,train));
  trials++;
  if ((v>=6)===k.sloped) hits++;
  if (k.sloped) positive++;
}
const table={};
for (const b of missing) {
  const d=districtStudy(b), front=studyFor(b);
  const custom=!!(d || front || b[9]);
  const ordinary=front?.[3] || b[1] || b.business?.peak || residentialHeight(b);
  const sample=features(b);
  const analogs=neighbors(sample,known);
  const estimate=ordinary || analogs.map(k=>k.h).sort((a,b)=>a-b)[4];
  const peak=d?.height || estimate;
  const score=vote(analogs);
  const form=b[8]?.[0], cover=b[8]?.[1];
  const pitch=form || (["gravel","membrane","rolled"].includes(cover) ? "flat" :
    score>=6 && estimate<66 ? "gable" : "flat");
  table[b[4]]=[b[0],b[1],peak,custom?"study":pitch,score];
  // A district drawing may replace an unmeasured roof. Keep the ordinary
  // fit for the same footprint when the drawing is switched off.
  if (d?.keepSummerRoof) table[b[4]].push([estimate,pitch]);
}
console.log({known:known.length, trials,hits,positive,missing:missing.length});
const output="{\n"+Object.entries(table).map(([k,v])=>"  "+JSON.stringify(k)+": "+JSON.stringify(v)).join(",\n")+"\n}\n";
if (process.argv.includes("--write")) writeFileSync("viewer/summer-roofs.json",output);
else if (readFileSync("viewer/summer-roofs.json","utf8")!==output) throw Error("Stale summer roof table");
