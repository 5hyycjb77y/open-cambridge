// Offline. Return the same wall runs as Walk, including the original
// registration and terrain for structures which already have a 3D solid.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { buildingSite, createTerrain } from "../terrain.js";
import { dimensions, fallback, wallPlanes } from "../building-geometry.mjs";
import { local, planes, point, wallFrame } from "../homes/frame.mjs";
import { neighbors } from "../homes/neighbors.mjs";
import { localCity } from "../homes/select.mjs";
import { models } from "../homes/check.mjs";
import { surveyedShape } from "./shape.mjs";
import { candidates } from "./select.mjs";
import { visibleRuns } from "../perimeters.js";
import { opening } from "./opening.mjs";

// A few City roofs have a second skin falling from their eaves to
// ground level. A projection onto the inner wall would be hidden behind
// it, and the diagonal of the outer skirt could be mistaken for a rake.
export function singleShell(walls) {
  const ground=walls.filter(f=>f.reg.lo<2);
  for (const f of ground) {
    for (const [pts] of f.tris)
      if (pts.some(([x,y])=>Math.abs(local(f,x,y)[1])>.042)) return false;
    for (const g of ground) {
      if (g===f || f.u*g.u+f.v*g.v<.94) continue;
      const [l,a]=local(f,g.X,g.Y), [r,b]=local(f,...point(g,g.width));
      if (Math.min(f.width,r)-Math.max(0,l)>.4 && Math.min(Math.abs(a),Math.abs(b))<2)
        return false;
    }
  }
  return ground.length>=3;
}

export async function scene() {
  const {B,P,streets,water}=await localCity();
  const solids=new Map(models(new Set(B.map(b=>b[4]))));
  const buildings=new Map(B.map(b=>[b[4],b]));
  const eligible=new Set(candidates(B,P).map(([row])=>row));
  const terrain=createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
  terrain.enabled=true;
  const seats=new Map();
  const riseAt=(b,x,y)=>{
    if (!seats.has(b)) seats.set(b,buildingSite(b,terrain,streets).base);
    return terrain.elevationAt(x,y)-seats.get(b);
  };
  const nearby=neighbors(B,solids,riseAt);
  function analyze(row, form, angle, drop, level) {
    assert.ok(eligible.has(row),"Protected row "+row);
    const b=buildings.get(row), model=solids.get(row);
    assert.equal(form==="mesh",!!model,"Solid changed at "+row);
    const shape=!level && (model || form==="flat") ? model ?? fallback(b) :
      surveyedShape(b,form,angle,drop,level,model);
    assert.ok(shape,"Roof clipping failed for row "+row);
    const size=dimensions(shape);
    const {faces}=wallPlanes(shape,size,b[7]?.[2],b[8]?.[2],null,()=>{});
    const walls=planes(faces).map(p=>wallFrame(b,p)).filter(Boolean);
    return {b,model,shape,size,faces,walls,next:nearby(b)};
  }
  return {B,P,streets,solids,analyze,riseAt,eligible,terrain};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {analyze,streets,riseAt,terrain}=await scene();
  const records=JSON.parse(readFileSync(0,"utf8"));
  const result={};
  for (const [row,[form,angle,drop,ends,level]] of Object.entries(records)) {
    const {b,walls,next,shape,size}=analyze(Number(row),form,angle,drop,level);
    if (!singleShell(walls)) continue;
    if (process.argv.includes("--check")) {
      const lines=[...visibleRuns(streets.perimeters,b.box[0],b.box[1],87)];
      if (opening(b,walls,ends,riseAt,next,lines)) result[row]=ends;
      continue;
    }
    const frames=walls.filter(f=>f.width>=9.45 && f.reg.lo<.5 && f.reg.hi>7.2)
      .map(({X,Y,u,v,width})=>[X,Y,u,v,width]);
    const {base,high}=buildingSite(b,terrain,streets);
    // Use the final rendered triangles to fit narrow seams as well as
    // check the pitch. The City mesh and a fallback use different bases.
    result[row]=[frames,[base,high,Array.from(shape.vertices),Array.from(shape.index)],size.base];
  }
  console.log(JSON.stringify(result));
}
