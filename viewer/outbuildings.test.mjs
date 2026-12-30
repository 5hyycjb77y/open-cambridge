import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, MeshLambertMaterial } from "three";
import extraTrees from "../tree-models/extra-trees.json" with {type:"json"};
import { addExtraTrees, yardTrees } from "./tree-records.mjs";
import { addTree, treeShapes, toItem } from "./tree-mesh.mjs";
import { buildShells, dimensions, fallback, wallPlanes } from "./building-geometry.mjs";
import { ensureTiles, houses, modelFor, shellInputs } from "./houses.js";
import { flatCover } from "./residential-finish.mjs";
import { drawPerimeters, visibleRuns } from "./perimeters.js";
import { insideRing } from "./entry.js";
import { houseBatch } from "./homes/batch.mjs";
import { point } from "./homes/frame.mjs";
import { clip } from "./homes/neighbors.mjs";
import { houseOpenings, residentialFronts } from "./homes/index.mjs";
import measured from "./outbuildings/measured.json" with {type:"json"};
import detailIndex from "../walk/house-details/index.json" with {type:"json"};
import rows from "./homes/rows.json" with {type:"json"};
import drawings from "./outbuildings/drawings.json" with {type:"json"};
import crowns from "./outbuildings/crowns.json" with {type:"json"};
import { clearYardDoors } from "./outbuildings/crowns.mjs";
import evidence from "./outbuildings/evidence.json" with {type:"json"};
import neighbors from "./homes/evidence/neighbors.json" with {type:"json"};
import { roofColor } from "./outbuildings/covers.mjs";
import { scene, singleShell } from "./outbuildings/frames.mjs";
import { finishOutbuilding, outbuilding } from "./outbuildings/index.mjs";
import { pitchedOutbuilding, surveyedShape } from "./outbuildings/shape.mjs";
import { opening } from "./outbuildings/opening.mjs";
import { eaves } from "./outbuildings/finish.mjs";

const city=await scene();
const {analyze,B,P,streets,riseAt}=city;
const inspect=n=>analyze(n,...drawings[n].slice(3,6),drawings[n][8]);
const runs=b=>[...visibleRuns(streets.perimeters,b.box[0],b.box[1],87)];
const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<=eps,a+" vs "+b);

test("only detached, unclaimed residential rows with an independent main building",()=>{
  const ordinary=new Set(rows);
  const records=readFileSync("docs/audit/landmarks.csv","utf8").trim().split("\n").slice(1);
  const ledger=new Set(records.map(line=>+line.split(",")[1]));
  for (const [key,[id,i,parent,form,angle,drop,color,ends]] of Object.entries(drawings)) {
    const n=+key,{b,model,walls,shape}=inspect(n);
    assert.ok(city.eligible.has(n) && !ordinary.has(n));
    if (measured[n]) {
      assert.equal(measured[n][2], parent);
      assert.ok(!ordinary.has(parent));
      // The entire measured house, including steps and trim, is clear of this roof.
      const entry = detailIndex.rows[parent];
      const north = Array.from(shape.vertices).filter((_,j) => j%3===1);
      const gap = n===2050 ? Math.min(...north) - entry.bbox[3] : entry.bbox[1] - Math.max(...north);
      assert.ok(gap > (n===2050 ? 23 : 5), n + " measured clearance " + gap);
    } else assert.ok(ordinary.has(parent) ||
      neighbors[n]?.slice(1).some(([row])=>row===parent), n + " beside its modeled house");
    assert.ok(!ledger.has(n) && (!ledger.has(parent) || n===2282 && parent===11226));
    if (n===15271) {
      assert.equal(parent,14308);
      assert.match(records.find(line=>+line.split(",")[1]===14321),
        /,602-16,BLDG,77 Columbia St,F_764534_2958426,F_764504_2958397,/);
      // The church crosses the parcel line. Its westernmost wall still
      // clears the shed's easternmost roof vertex by over 22 feet.
      const eastings=solid=>Array.from(solid.vertices).filter((_,j)=>j%3===0);
      assert.ok(Math.min(...eastings(city.solids.get(14321)))-Math.max(...eastings(shape))>22);
    }
    if (n===2282 || n===2288) {
      assert.match(records.find(line=>+line.split(",")[1]===11226),
        /,141-41,BLDG,37 Huron Ave,F_756731_2965538,F_756768_2965560,99\.9895,residential-front,/);
      // The bounding boxes overlap. Project the actual roofs toward
      // the back yard to verify a clear strip between the two solids.
      const angle=(n===2282 ? 330.7 : 33.4)*Math.PI/180;
      const depths=({vertices:v})=>Array.from(v).flatMap((x,j)=>
        j%3===0 ? [x*Math.sin(angle)+v[j+1]*Math.cos(angle)] : []);
      const house=city.solids.get(11226);
      assert.ok(Math.min(...depths(shape))-Math.max(...depths(house))>(n===2282 ? 3.5 : 24.2));
    }
    assert.equal(b[2],"OUTBLDG");
    assert.equal(b[0],id);
    assert.equal(b[5].length,1);
    assert.equal(b[5][0][0],i);
    assert.equal(parent,P[i].main[4]);
    assert.ok(singleShell(walls));
    assert.ok(outbuilding(b,P,model));
    assert.equal(!!model,form==="mesh");
    assert.ok(Number.isInteger(angle) && Number.isInteger(drop));
    assert.equal(!!drop,["gable","hip","shed","gambrel","extended gable","stepped"].includes(form));
    if (color) {
      assert.match(color[0],/^[0-9a-f]{6}$/);
      assert.ok([0,1].includes(color[1]));
    }
    if (ends) assert.equal(ends.length,evidence[n]?.approach?.[3]>.83 ? 5 : 4);
  }
  for (const n of [954,2316]) {
    assert.ok(!drawings[n]);
    assert.equal(singleShell(analyze(n,"mesh",0,0).walls),false);
  }
});

test("a model holds a neighboring lot only without a reviewed gap",()=>{
  // Models 252 and 4309 clip the lot of outbuilding 246. Outbuilding 1249, behind modeled 1259,
  // clips the lot of outbuilding 1279. Outbuilding 16554 stands behind modeled 3886.
  for (const n of [246,1279,15738,16554]) assert.ok(drawings[n] && city.eligible.has(n));
  for (const [n,models] of [[246,[252,4309]],[1249,[1259]],[152,[3880,3886]],[16554,[3880,3886]]])
    assert.deepEqual(neighbors[n].slice(1).map(([row])=>row),models);
});

test("a stale link, another lot, an exterior study or a missing City tile drops the drawing",()=>{
  const {b}=inspect(121);
  for (const change of [{0:"old"},{2:"BLDG"},{9:{}},{5:[[2,100]]},{business:{}},
    {sharedSite:true},{use:"Commercial"},{5:[[b[5][0][0],93]]}])
    assert.equal(outbuilding(Object.assign([],b,change),P),undefined);
  assert.equal(outbuilding(b,[]),undefined);
  assert.equal(outbuilding(b,P,fallback(b)),undefined);
  const solid=inspect(102);
  assert.equal(outbuilding(solid.b,P),undefined);
  assert.equal(pitchedOutbuilding(solid.b,"gable",0,40),null);
  assert.equal(pitchedOutbuilding(b,"hip",0,Math.ceil(b[1]*20)),null);
  assert.equal(pitchedOutbuilding(b,"gable",NaN,24),null);
});

test("a roof drawn on a footprint covers it once and meets its recorded or fitted peak",()=>{
  const forms=new Set();
  for (const [row,[,,,form,,drop,,,level]] of Object.entries(drawings)) {
    if (form==="mesh" || (!drop && !level)) continue;
    const {b,shape,size}=inspect(+row), ring=b[3][0][0];
    if (drop) {
      forms.add(form);
      if (evidence[row]?.surface==="flat") assert.ok(level && outbuilding(b,P).rake);
    }
    const peak=level?.peak ?? (level ? level[1]/20 : b[1]);
    if (level) {
      assert.equal(b[1],level.original ?? level[0]/20);
      assert.ok(!b[6]);
      assert.deepEqual(outbuilding(b,P).shape,shape);
      const stale=Object.assign([],b,{1:b[1]+.1});
      assert.equal(outbuilding(stale,P),undefined);
      near(dimensions(fallback(b)).h,b[1]);
    }
    let area=0, cap=0, low=Infinity;
    for (let i=0;i<ring.length;i+=2) {
      const j=(i+2)%ring.length;
      area+=(ring[i]*ring[j+1]-ring[j]*ring[i+1])/200;
    }
    const {vertices:v,index:t}=shape;
    for (let i=0;i<t.length;i+=3) {
      const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
      const span=Math.abs((v[b]-v[a])*(v[c+1]-v[a+1])-(v[c]-v[a])*(v[b+1]-v[a+1]))*.5;
      if (span<1e-8) continue;
      cap+=span;
      low=Math.min(low,v[a+2],v[b+2],v[c+2]);
    }
    near(cap,Math.abs(area));
    near(size.h,peak);
    near(low,level?.eave ?? peak-Math.abs(drop)/20);
    assert.ok(low>=4.8-.0001);
    assert.ok(v.every(Number.isFinite));
  }
  assert.deepEqual([...forms].sort(),["extended gable","gable","gambrel","hip","shed","stepped"]);
});

test("individual pitches require every face, the original height and the exact City ring",()=>{
  const seen=new Set();
  for (const [key,{slopes}] of Object.entries(evidence)) {
    if (!slopes) continue;
    const {b,shape}=inspect(+key);
    const [,,,form,angle,drop,,,level]=drawings[key];
    seen.add(form);
    const {planes,ring,peak,eave}=level;
    assert.deepEqual(b[3][0][0],ring);
    assert.equal(planes.length,{shed:1,gable:2,hip:4}[form]);
    const {rake,source}=outbuilding(b,P);
    assert.match(source.note,/Each slope/);
    const {vertices:v}=shape;
    for (let i=0;i<v.length;i+=3) if (v[i+2]>.5)
      near(rake.at([v[i],v[i+1]]),v[i+2],.0001);
    const test=(change,a=angle,d=drop)=>surveyedShape(b,form,a,d,{...level,...change});
    assert.equal(test({},1),null);
    assert.equal(test({},0,drop+2),null);
    for (const change of [
      {original:b[1]+.1},{ring:ring.with(1,ring[1]+1)},{ring:ring.slice(2)},
      {peak:peak+.1},{eave:eave+.1},{planes:planes.slice(1)},
      {planes:planes.with(0,[0,98000,900000])},{planes:planes.with(0,[0,0,NaN])},
      {planes:planes.with(0,[1.1,1,1000000])},{planes:planes.with(0,[1,2])},
    ]) assert.equal(test(change),null,key);
    if (planes.length>1) {
      assert.equal(test({planes:planes.with(0,planes[1])}),null);
      assert.equal(test({planes:planes.with(0,[0,0,3000000])}),null);
    }
    const shifted=Object.assign([],b,{3:[[ring.with(0,ring[0]+.1)]]});
    assert.equal(outbuilding(shifted,P),undefined);
    assert.equal(surveyedShape(b,form,angle,drop,level,fallback(b)),null);
  }
  assert.deepEqual([...seen].sort(),["gable","hip","shed"]);
});

test("small roofs keep the reviewed ridge, edge finishes and unresolved openings",()=>{
  for (const n of [1268,1415,1668,2139,2143,2235,2346,2371,2744,2770,15398,15408,15455,15462]) {
    const entry=evidence[n];
    assert.equal(entry.slopes.inset,.75);
    assert.ok(entry[2018] && entry[2021] && entry[2023] && entry[2026]);
    assert.equal(drawings[n][7],null);
  }
  // The crest at High Street runs across the footprint direction.
  const {axis}=evidence[1415].slopes;
  const [a,b]=drawings[1415][8].planes;
  near(axis/10000,.1641);
  for (const [x,y] of [a,b]) near(x*Math.cos(axis/10000)+y*Math.sin(axis/10000),0,1);
  for (const n of [2139,2346]) assert.equal(drawings[n][6],null);
  assert.equal(drawings[2770][3],"hip");
  assert.equal(evidence[15408].panel,false);
  const bristol=drawings[15408][6][3], elm=drawings[15455][6][3];
  assert.equal(bristol.length,7);
  assert.equal(elm.length,3);
  assert.ok([...bristol,...elm].every(([kind])=>kind==="band"));
  assert.equal(new Set(bristol.slice(0,3).map(b=>b.at(-1))).size,3);
  assert.ok(elm.every(b=>b[10]<=6));
});

test("folds follow the footprint and close only the exposed height between roof sections",()=>{
  for (const [n,count] of [[303,3],[1329,4],[1385,5],[1756,3],[2322,3]]) {
    const [,,,form,angle,drop,cover,,fit]=drawings[n];
    const {b,shape:{vertices:v,index:t}}=inspect(n);
    const {sections,ring,peak,eave}=fit;
    const {source,rake}=outbuilding(b,P);
    assert.equal(sections.length,count);
    assert.match(source.note,/joins are estimated/);
    assert.deepEqual(b[3][0][0],ring);
    assert.equal(cover[3].length,n===303?1:n===1329||n===1385?2:4);
    if (n===2322) assert.deepEqual(cover[3].slice(0,2).map(r=>r.slice(-2)),[[7,262],[7,262]]);
    const finish=(change,a=angle)=>surveyedShape(b,form,a,drop,{...fit,...change});
    assert.equal(finish({},1),null);
    const corner=sections[0][0];
    const move=p=>sections.with(0,sections[0].with(0,p));
    for (const change of [
      {ring:ring.with(2,ring[2]-1)},{original:b[1]+.1},{peak:peak+.01},
      {eave:eave+.01},{profile:"flat"},{planes:[]},
      {sections:sections.slice(1)},{sections:sections.concat([sections[0]])},
      {sections:move(corner.with(2,NaN))},{sections:move(corner.with(2,corner[2]+2000))},
      {sections:move(corner.with(0,corner[0]+30))},
      {sections:sections.with(0,[corner,...sections[0]])}
    ]) assert.equal(finish(change),null,String(n));
    assert.equal(surveyedShape(b,form,angle,drop,fit,fallback(b)),null);
    let steps=0;
    const at=i=>v.slice(3*i,3*i+3);
    for (let j=0;j<t.length;j+=3) {
      const [p,q,r]=t.slice(j,j+3).map(at);
      const span=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]);
      if (Math.abs(span)>1e-8) {
        assert.ok(span>0);
        continue;
      }
      const low=Math.min(p[2],q[2],r[2]);
      if (low>0) {
        assert.ok(low>=eave);
        steps++;
      }
      // An inside edge never gets a wall down to the foundation.
      for (const [x,y,h] of [p,q,r]) {
        if (h) {
          assert.ok(rake.at([Math.fround(x),Math.fround(y)])>=h-.001);
          continue;
        }
        assert.ok(ring.some((a,i)=>{
          if (i%2) return false;
          const k=(i+2)%ring.length, u=ring[k]-a, w=ring[k+1]-ring[i+1];
          const l=10*x-a,m=10*y-ring[i+1],d=Math.hypot(u,w);
          const s=(l*u+m*w)/d;
          return s>=-.0001 && s<=d+.0001 && Math.abs(l*w-m*u)<.0001*d;
        }));
      }
    }
    assert.equal(steps>0,form==="stepped");
  }
});

test("an offset gable joins both rakes at its measured ridge and leaves the source alone",()=>{
  const b=["small",12,"OUTBLDG",[[[-120,-80,120,-80,120,80,-120,80]]]];
  const before=structuredClone(b);
  for (const side of [-1,1]) {
    const shape=surveyedShape(b,"gable",0,80,[240,250,side*12]);
    for (const x of [-12,0,12]) {
      near(level(shape,0,x,side*.6),12.5);
      near(level(shape,0,x,8),8.5);
      near(level(shape,0,x,-8),8.5);
      near(level(shape,0,x,side*4.3),10.5);
    }
  }
  near(dimensions(surveyedShape(b,"flat",0,0,[240,235,0])).h,11.75);
  for (const fit of [[238,240,0],[240,300,0],[240,240,30],[240,245,NaN],[240,250]])
    assert.equal(surveyedShape(b,"gable",0,80,fit),null);
  assert.equal(surveyedShape(b,"hip",0,80,[240,240,1]),null);
  assert.equal(surveyedShape(b,"flat",0,1,[240,240,0]),null);
  assert.deepEqual(b,before);
});

test("endpoints, grade, full wall backing, neighbor roof and fence must all agree",()=>{
  const {b,walls,next}=inspect(121);
  const ends=drawings[121][7], lines=runs(b);
  const project=(frames,coordinates=ends,ground=riseAt,other=next,bounds=lines)=>
    opening(b,frames,coordinates,ground,other,bounds);
  const {f,l,r,x,width}=project(walls);
  near(project([...walls].reverse()).x,x);
  assert.equal(project(walls,[ends[0]+50,...ends.slice(1)]),undefined);
  for (const extension of [1,82,151,NaN]) assert.equal(project(walls,[...ends,extension]),undefined);
  assert.equal(project([{...f,tris:f.tris.slice(1)}]),undefined);
  assert.equal(project(walls,ends,(_,a,c)=>a*1.5),undefined);
  assert.equal(project(walls,ends,riseAt,{hit:()=>({row:1,depth:.2})}),undefined);
  const path=[point(f,l-5,4),point(f,r+5,4)].flat().map(p=>Math.round(p*10));
  const [a,c]=point(f,x,4);
  assert.equal(project(walls,ends,riseAt,next,[[a-width,a+width,c-width,c+width,1,"FENCE",0,path]]),undefined);
  assert.equal(eaves(f).length,2);
});

// Evaluate the triangles the JS renderer will use, independently of the
// Python polygon overlay. Exclude side triangles and take the upper skin.
function level({vertices:v,index:t},base,x,y) {
  let high=-Infinity;
  for (let i=0;i<t.length;i+=3) {
    const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
    const dx=v[b]-v[a],dy=v[b+1]-v[a+1],ex=v[c]-v[a],ey=v[c+1]-v[a+1];
    const det=dx*ey-dy*ex;
    if (Math.abs(det)<.0001) continue;
    const u=((x-v[a])*ey-(y-v[a+1])*ex)/det;
    const w=(dx*(y-v[a+1])-dy*(x-v[a]))/det;
    if (Math.min(u,w,1-u-w)<-1e-7) continue;
    high=Math.max(high,(1-u-w)*v[a+2]+u*v[b+2]+w*v[c+2]-base);
  }
  return high;
}

// A leaf card can bridge an eave even if none of its corners are over
// the footprint. Intersect the full triangle with each roof triangle
// in plan, carrying its vertical clearance through the edge cuts.
function roofGap({vertices:v,index:t},base) {
  const cells=[];
  for (let k=0;k<t.length;k+=3) {
    const a=3*t[k], b=3*t[k+1], c=3*t[k+2];
    const X=v[a], Y=v[a+1], Z=v[a+2]-base;
    const u=v[b]-X, w=v[b+1]-Y, l=v[c]-X, m=v[c+1]-Y;
    const den=u*m-w*l;
    if (Math.abs(den)<1e-7 || Z<.5) continue;
    const A=v[b+2]-v[a+2], B=v[c+2]-v[a+2];
    const point=([x,y,z])=>{
      const s=((x-X)*m-(y-Y)*l)/den, r=((y-Y)*u-(x-X)*w)/den;
      return [s,r,z-Z-A*s-B*r];
    };
    cells.push({point,x0:X+Math.min(0,u,l),x1:X+Math.max(0,u,l),
      y0:Y+Math.min(0,w,m),y1:Y+Math.max(0,w,m),z1:Z+Math.max(0,A,B)});
  }
  return tri=>{
    let gap=Infinity;
    for (const {point,x0,x1,y0,y1,z1} of cells) {
      if (tri.every(p=>p[2]>z1+1) || tri.every(p=>p[0]<x0) || tri.every(p=>p[0]>x1) ||
          tri.every(p=>p[1]<y0) || tri.every(p=>p[1]>y1)) continue;
      let p=clip(tri.map(point),0,0,1);
      if (p.length) p=clip(p,1,0,1);
      if (p.length) p=clip(p.map(([s,r,z])=>[s+r,r,z]),0,1,-1);
      for (const q of p) gap=Math.min(gap,q[2]);
    }
    return gap;
  };
}

test("reviewed fences end outside the drawn walls, including the full post caps",()=>{
  const prior=()=>null, get=n=>city.solids.get(n);
  const material=new MeshLambertMaterial();
  for (const [n,ids] of [[1424,[17266]],[2235,[13114,17364]],[2371,[6778]],
                         [2714,[9592,11206]],[15408,[16941,16942]]]) {
    const {b,shape,size}=inspect(n), gap=roofGap(shape,size.base);
    const ends=houseOpenings([b],P,get,null,prior);
    assert.notEqual(ends,prior);
    assert.equal(houseOpenings([b],P,get,new Set([n]),prior),prior);
    assert.equal(houseOpenings([Object.assign([],b,{0:"changed"})],P,get,null,prior),prior);
    if (b[6]) assert.equal(houseOpenings([b],P,()=>undefined,null,prior),prior);
    for (const id of ids) {
      const line=runs(b).find(r=>r[4]===id).slice(4);
      const [,kind,,path]=line;
      assert.equal(ends(id,"WALL",path),null);
      assert.equal(ends(id,kind,path.with(-1,path.at(-1)+1)),null);
      const parts=ends(id,kind,path);
      assert.equal(parts.length,id===17266 || id===11206 ? 2 : 1);
      const intrusions=split=>{
        const group=new Group();
        drawPerimeters(group,{walls:[],fences:[line]},b.box[0],b.box[1],{solid:{mat:material}},null,split);
        let hits=0, boxes=0;
        for (const mesh of group.children) {
          const m=mesh.instanceMatrix.array;
          for (let i=0;i<mesh.count*16;i+=16) {
            // Project the four corners of the actual box into the plan.
            const at=(x,z)=>[m[i+12]+x*m[i]+z*m[i+8],-m[i+14]-x*m[i+2]-z*m[i+10],1];
            const a=at(-.5,-.5),c=at(.5,.5);
            if (gap([a,at(.5,-.5),c])<0 || gap([a,c,at(-.5,.5)])<0) hits++;
            boxes++;
          }
          mesh.geometry.dispose();
        }
        assert.ok(boxes>0);
        return hits;
      };
      assert.ok(intrusions()>0,"original conflict "+id);
      assert.equal(intrusions(ends),0,"end cap "+id);
    }
  }
  material.dispose();
});

test("a leaf can cross a slope without any of its vertices landing over it",()=>{
  const gap=roofGap({vertices:[0,0,8,10,0,8,0,10,13],index:[0,1,2]},0);
  const leaf=[[-2,3,9],[12,3,9],[12,4,9]];
  near(gap(leaf),9-8-.5*(3+9/15));
  assert.equal(gap(leaf.map(([x,y,h])=>[x,y+10,h])),Infinity);
});

test("the seated copies preserve the City floor, slopes, triangle indices and plan",()=>{
  const adjusted=[];
  for (const [key,[,,,form,,,sample,,reading]] of Object.entries(drawings)) {
    if (form!=="mesh" || !reading || reading.facets || reading.feet) continue;
    const row=Number(key),{b,model,size,shape}=inspect(row);
    const {offset,signature,base}=reading;
    assert.deepEqual({signature,base},evidence[row].mesh);
    assert.equal(size.base,base);
    assert.equal(shape.index,model.index);
    assert.notEqual(shape.vertices,model.vertices);
    for (const [j,value] of model.vertices.entries()) {
      const shift=j%3===2 && value>base+.5 ? offset/20 : 0;
      near(shape.vertices[j],value+shift,1e-8);
    }
    near(size.h,dimensions(model).h+offset/20);
    const yard=outbuilding(b,P,model);
    assert.deepEqual(yard.shape,shape);
    assert.ok(yard.source.note.includes((Math.abs(offset)/20).toFixed(2)+" ft "+(offset>0?"up":"down")));
    const vertices=model.vertices.slice();
    vertices[0]+=.05;
    assert.equal(outbuilding(b,P,{...model,vertices}),undefined);
    assert.equal(outbuilding(b,P,{...model,floor:base-.1}),undefined);
    assert.equal(outbuilding(b,P),undefined);
    for (const invalid of [0,56,-56,8,16.5,NaN])
      assert.equal(surveyedShape(b,form,0,0,{...reading,offset:invalid},model),null);
    if (sample?.[2]==="folded") {
      const colors=roofColor(yard,[1,1,1]);
      assert.equal(colors.slope().tint,colors.flat);
      assert.ok(colors.slope().smooth);
    }
    adjusted.push(row);
  }
  assert.deepEqual(adjusted,[501,627,1539,1631,1652,1799,1911,1988,2530,15366]);
});

test("new ridges on City solids keep the original wall loop and close every pitch",()=>{
  const forms=new Set();
  for (const [key,{ridgeline,mesh}] of Object.entries(evidence)) {
    if (!ridgeline) continue;
    const {b,model,shape,size}=inspect(+key), level=drawings[key][8];
    const {feet,base,signature,peak,eave,planes,form}=level;
    forms.add(form);
    assert.equal(form,ridgeline.form);
    assert.deepEqual(mesh,{base,signature});
    assert.equal(size.base,base);
    near(size.h,peak);
    assert.equal(shape.floor,model.floor);
    const {rake,source}=outbuilding(b,P,model);
    assert.match(source.note,/over the City walls/);
    const get=(v,i)=>[v[i*3],v[i*3+1],v[i*3+2]];
    const ring=feet.map(i=>get(model.vertices,i));
    const {vertices:v,index:t}=shape;
    const step=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    let area=0,roof=0,low=Infinity;
    // A clipped gable may divide a straight wall into two parts. Its
    // additional foot must stay on the original segment at the same z.
    const segments=ring.map((p,i)=>[p,ring[(i+1)%ring.length]]);
    const found=new Set();
    for (const [p,q] of segments) area+=step(ring[0],p,q);
    for (let i=0;i<t.length;i+=3) {
      const points=[t[i],t[i+1],t[i+2]].map(j=>get(v,j));
      const span=step(...points);
      if (Math.abs(span)>1e-8) {
        assert.ok(span>0);
        roof+=span;
      }
      for (const r of points) {
        const [x,y,z]=r;
        if (z>base+.5) {
          near(rake.at([x,y]),z-base,.0001);
          low=Math.min(low,z-base);
        } else {
          assert.ok(segments.some(([p,q])=>Math.abs(step(p,q,r))<1e-6 &&
            (x-p[0])*(x-q[0])+(y-p[1])*(y-q[1])<=1e-6));
          near(z,ring[0][2]);
          found.add(r.join());
        }
      }
    }
    near(low,eave);
    near(roof,-area);
    assert.ok(ring.every(p=>found.has(p.join())));
    const fit=change=>surveyedShape(b,"mesh",0,0,{...level,...change},model);
    for (const change of [
      {offset:10},{facets:[]},{signature:signature+1},{base:base+.1},{form:"flat"},
      {feet:feet.toReversed()},{feet:feet.slice(1)},{feet:feet.with(0,feet[1])},
      {feet:feet.with(0,-1)},{feet:feet.with(0,.5)},{feet:null},
      {planes:planes.slice(1)},{planes:planes.with(0,[0,0,NaN])},
      {peak:peak+.2},{eave:eave-.2},
    ]) assert.equal(fit(change),null,key);
    const vertices=model.vertices.slice();
    vertices[feet[0]*3]+=.05;
    assert.equal(outbuilding(b,P,{...model,vertices}),undefined);
  }
  assert.deepEqual([...forms].sort(),["gable","hip","shed"]);
});

test("the individually surveyed pitches keep each wall vertical and preserve all feet",t=>{
  let count=0, moved=0;
  for (const [key,reading] of Object.entries(evidence)) {
    if (!reading.profile) continue;
    const row=Number(key), {b,model,size,shape}=inspect(row);
    const level=drawings[row][8], {signature,base,facets}=level;
    assert.deepEqual({signature,base},reading.mesh);
    assert.equal(size.base,base);
    assert.equal(shape.index,model.index);
    assert.notEqual(model.vertices,shape.vertices);
    const before=model.vertices, after=shape.vertices;
    const changes=new Map(facets.map(([i,...delta])=>[i,delta]));
    assert.equal(changes.size,facets.length);
    assert.deepEqual(facets.filter(([,x,y])=>x || y).map(r=>r.slice(0,3)),reading.profile.ridge ?? []);
    for (let i=0;i<before.length;i+=3) {
      const shift=changes.get(i/3);
      assert.equal(!!shift,before[i+2]>base+.5);
      for (let k=0;k<3;k++) near(after[i+k],before[i+k]+(shift?.[k] ?? 0)/1000,1e-8);
    }
    const cross=(v,i,j,k)=>{
      const x=v[j]-v[i],y=v[j+1]-v[i+1],z=v[j+2]-v[i+2];
      const a=v[k]-v[i],c=v[k+1]-v[i+1],h=v[k+2]-v[i+2];
      return [y*h-z*c,z*a-x*h,x*c-y*a];
    };
    let area=0, drawn=0;
    for (let i=0;i<shape.index.length;i+=3) {
      const ids=Array.from(shape.index.slice(i,i+3),j=>3*j);
      const a=cross(before,...ids), d=cross(after,...ids);
      if (Math.abs(a[2])<=.002*Math.hypot(...a)) {
        assert.ok(Math.abs(d[2])<=.002*Math.hypot(...d),key);
        assert.ok(a[0]*d[0]+a[1]*d[1]>0,key);
      } else {
        assert.ok(a[2]*d[2]>0,key);
        area+=Math.abs(a[2]); drawn+=Math.abs(d[2]);
      }
    }
    near(area/2,drawn/2,.024);
    const survey=outbuilding(b,P,model);
    assert.match(survey.source.note,/roof slopes follow/);
    assert.equal(outbuilding(b,P,{...model,floor:base-.1}),undefined);
    const vertices=before.slice();
    vertices[1]+=.05;
    assert.equal(outbuilding(b,P,{...model,vertices}),undefined);
    const [id,dx,dy]=facets[0];
    for (const change of [
      {offset:10}, {facets:[]}, {facets:facets.slice(1)}, {facets:facets.concat([facets[0]])},
      {facets:facets.with(0,[id,dx,dy,NaN])}, {facets:facets.with(0,[id,dx,dy,2751])},
      {facets:facets.with(0,[id,1600,1700,100])}, {facets:facets.with(0,[id,dx,.1,0])},
    ]) assert.equal(surveyedShape(b,"mesh",0,0,{...level,...change},model),null);
    if (reading.profile.ridge) moved++;
    count++;
  }
  assert.equal(count,Object.values(drawings).filter(d=>d[8]?.facets).length);
  assert.ok(count>=53 && moved>=39);
  t.diagnostic(count+" measured roof profiles, "+moved+" shifted crests");
});

test("the individually fitted yard crowns clear their respective roofs and doors",()=>{
  const read=name=>JSON.parse(gunzipSync(readFileSync("walk/"+name+".json.gz")));
  const inventory=read("tree-inventory"), shapes=read("tree-shapes");
  const points=inventory.records.map(r=>r.slice(0,3));
  const yards=read("yard-trees"),extra=[...extraTrees.trees,...yardTrees(yards)];
  addExtraTrees(points,inventory,shapes,extra);
  const originalRows=shapes.rows.slice(), first=points.length-yards.columns[0].length;
  const originals=points.slice(), sourceRecords=inventory.records.slice();
  const at=first+6068, grozier=inventory.records[at][6];
  const xy={6068:[-81388,1448],6662:[-78647,18010],12758:[-50540,5813],20889:[7264,-27886]};
  const moved=Object.keys(xy).map(Number);
  const shifted=points.slice();
  for (const k of moved) {
    const i=first+k, axis=k%2;
    shifted[i]=points[i].with(axis,points[i][axis]+1);
  }
  const preview={...shapes,rows:originalRows.slice()};
  clearYardDoors(inventory,preview,yards,shifted);
  for (const k of moved) {
    const i=first+k;
    assert.equal(preview.rows[i],originalRows[i],"skip a changed canopy position");
    assert.equal(inventory.records[i],sourceRecords[i]);
  }
  clearYardDoors(inventory,shapes,yards,points);
  assert.equal(inventory.records[at][6],grozier);
  assert.deepEqual([grozier.e,grozier.n],[761000-8137.2,2963000+145.2]);
  const changes=(a,b)=>a.flatMap((r,i)=>r!==b[i] ? [i-first] : []);
  assert.deepEqual(changes(points,originals),moved);
  assert.deepEqual(changes(inventory.records,sourceRecords),moved);
  assert.deepEqual(shapes.rows.flatMap((r,i)=>r!==originalRows[i] ? [i-first] : []),
    Object.keys(crowns).map(Number));
  const find=treeShapes(inventory,shapes);
  for (const [key,[n,e,north,original,height,...lower]] of Object.entries(crowns)) {
    const i=first+Number(key);
    assert.deepEqual(originals[i].slice(0,2),[e,north]);
    assert.deepEqual(points[i].slice(0,2),xy[key] ?? [e,north]);
    assert.deepEqual(points[i],inventory.records[i].slice(0,3));
    const source=inventory.records[i][6], crown=find(i);
    assert.ok(source.yard);
    assert.deepEqual(source.row,original);
    const expected=original.with(2,height);
    if (lower.length) expected.splice(11,2,...lower);
    if (key==="15018") expected.splice(6,3,8,6,7);
    if (key==="13963") expected[3]=12;
    assert.deepEqual(crown.row,expected);
    const x=points[i][0]/10,y=points[i][1]/10;
    const item=toItem(x,-y,crown);
    const ends=drawings[n][7];
    const [l,s,r,t]=ends ? ends.slice(0,4).map(v=>v/100) : [0,0,1,1];
    const w=Math.hypot(r-l,t-s),u=(r-l)/w,v=(t-s)/w;
    const buffer=()=>({pos:[],uv:[],col:[],ix:[],off:[],tone:[]});
    const targets=[inspect(n)];
    if (n===1506) targets.push(inspect(1495));
    if (key==="11762") targets.push(inspect(2691));
    // A distant spray at Lawn also passes above the neighboring gambrel.
    if (key==="1857") targets.push(inspect(1329));
    // The original door studies checked the close view. Check the
    // measured roof studies at every level, including the distant crown.
    const survey=evidence[n]?.slopes || evidence[n]?.profile || evidence[n]?.folds || evidence[n]?.ridgeline;
    for (const detail of survey || targets.length>1 ? [0,1,2] : [0]) {
      const leaves=buffer(), wood=buffer();
      addTree(wood,leaves,item,detail);
      for (const {b,shape,size} of targets) {
        const base=riseAt(b,x,y);
        const study=evidence[b[4]];
        const gap=(study?.slopes || study?.folds || study?.ridgeline) && roofGap(shape,size.base);
        for (const part of [leaves,wood]) {
          const pos=new Float32Array(part.pos);
          if (gap) {
            const at=i=>[pos[i*3],-pos[i*3+2],base+pos[i*3+1]];
            for (let j=0;j<part.ix.length;j+=3) {
              const tri=[at(part.ix[j]),at(part.ix[j+1]),at(part.ix[j+2])];
              if (tri.every(p=>p[2]>size.h+1)) continue;
              assert.ok(gap(tri)>.2,"tree "+key+" crosses roof "+b[4]+" at "+detail);
              if (!ends || b[4]!==n) continue;
              let p=tri.map(([X,Y,z])=>[(X-l)*u+(Y-s)*v,(X-l)*v-(Y-s)*u,z]);
              if (evidence[n]?.folds || evidence[n]?.ridgeline) {
                let frame=clip(p,0,-.8,1);
                if (frame.length) frame=clip(frame,0,w+.8,-1);
                if (frame.length) frame=clip(frame,1,-.7,1);
                if (frame.length) frame=clip(frame,1,.7,-1);
                assert.ok(frame.every(q=>q[2]>=size.h+.5),"branch over frame "+n);
              }
              p=clip(p,0,-.12,1);
              if (p.length) p=clip(p,0,w+.12,-1);
              if (p.length) p=clip(p,1,-.12,1);
              if (p.length) p=clip(p,1,10.75,-1);
              assert.ok(p.every(q=>q[2]>=8.5),"tree "+key+" crosses drive "+n);
            }
          }
          for (let j=0;j<pos.length;j+=3) {
            const X=pos[j], Y=-pos[j+2], z=base+pos[j+1];
            if (z>size.h+.5) continue;
            if (ends && b[4]===n) {
              const d=(X-l)*v-(Y-s)*u, run=(X-l)*u+(Y-s)*v;
              assert.ok(run<-.8 || run>w+.8 || Math.abs(d)>.7,"branch in front wall "+n);
              if (survey && d>0 && d<10.75 && run>0 && run<w)
                assert.ok(z<.3 || z>8.5,"branch across approach "+n);
            }
            if (part===leaves)
              assert.ok(z>level(shape,size.base,X,Y)+.2,"leaves below roof "+n+" at "+detail);
          }
        }
      }
    }
  }
  const i=first+Number(Object.keys(crowns)[0]);
  const changed=originalRows[i].with(1,45);
  shapes.rows[i]=inventory.records[i][6].row=changed;
  clearYardDoors(inventory,shapes,yards,points);
  assert.equal(shapes.rows[i],changed,"skip a new estimate at the same position");
});

test("the later flights veto missing roofs and each reviewed span fits one surface",()=>{
  for (const [key,study] of Object.entries(evidence)) {
    for (const year of [2023,2026]) assert.match(study[year],/^[0-9a-f]{64}$/);
    if (study[2018]) assert.match(study[2018],/^[0-9a-f]{64}$/);
    assert.equal(study.pixels,5*(study.bbox[2]-study.bbox[0]));
    assert.equal(study.pixels,5*(study.bbox[3]-study.bbox[1]));
    if (study.omit) {
      assert.ok(!drawings[key]);
      continue;
    }
    const {shape,size,b,model}=inspect(+key);
    const yard=outbuilding(b,P,model);
    assert.equal(P[b[5][0][0]][1],study.lot);
    assert.equal(b[0],study.id);
    if (study.surface) {
      assert.equal(study.surface,model ? "mesh" : "flat");
      assert.equal(study.form,yard.form);
      if (study.panel===false) assert.ok(!yard.ends);
      if (study.approach) {
        const [x,y,e,n,apron=83]=yard.ends;
        // The panel runs left to right as seen from the drive.
        const angle=Math.atan2(n-y,e-x)+study.approach[0]*Math.PI/180;
        near(Math.atan2(Math.sin(angle),-Math.cos(angle)),0,.011);
        near(Math.hypot(e-x,n-y)/100,study.approach[2],.015);
        near(apron/100,study.approach[3]);
      }
      if (study.width) {
        const [x,y,e,n]=yard.ends;
        near(Math.hypot(e-x,n-y)/100,study.width,.015);
      }
    }
    if (!study.cover) {
      assert.ok(study.surface && !study.readings && !study.color);
      continue;
    }
    assert.equal(yard.sample[0],study.color);
    const colors=roofColor(yard,[1,1,1]);
    assert.equal(!!colors.slope,["sheet","pyramid","rim","folded"].includes(study.cover));
    assert.equal(!!colors.flat,["flat","pyramid","rim","folded"].includes(study.cover));
    if (study.tones) {
      const tints=new Set();
      wallPlanes(shape,size,null,null,null,(tri,shade)=>{
        assert.ok(shade<.4);
        const pitch=colors.slope(tri);
        assert.ok(pitch?.smooth);
        tints.add(pitch.tint.join(","));
      });
      assert.equal(tints.size,2);
    }
    const spans=yard.sample[3] ?? [];
    const folded=kind=>["ridge","hood","boxcap"].includes(kind);
    assert.equal(spans.length,study.readings?.reduce((n,[kind])=>n+(folded(kind)?2:1),0) ?? 0);
    if (folded(study.readings?.[0][0])) {
      const [[,x,y,az,w,d,a,c,h],[,u,v,angle,width,depth,b,s,z]]=spans;
      assert.deepEqual([az,w,d],[angle,width,depth]);
      assert.ok(c>0 && s<0);
      near(a,b);
      near((u-x)/10,Math.sin(az/1000)*d/10,.002);
      near((v-y)/10,-Math.cos(az/1000)*d/10,.002);
      near(h/100+c*d/200000,z/100-s*d/200000,.012);
    }
    for (const [kind,e,n,az,w,d,a,c,h,count,amount,paint] of spans) {
      const f={X:e/10,Y:n/10,u:Math.sin(az/1000),v:-Math.cos(az/1000)};
      if (kind==="ribs") assert.ok((count-1)*amount/100+.097<=w/10);
      if (kind==="seams") assert.ok((count-1)*amount/100+.166<=w/10);
      if (kind==="band" || folded(kind)) assert.match(paint,/^[0-9a-f]{6}$/);
      if (kind==="spot") assert.ok(!a && !c && w===d);
      for (const x of [-w/20,0,w/20]) for (const y of [-d/20,0,d/20]) {
        const z=level(shape,size.base,...point(f,x,y));
        near(z,h/100+(a*x+c*y)/10000,.039);
      }
    }
  }
  for (const key of [2083,817,3110,3318,1312,2973]) assert.equal(evidence[key].omit,true);
  assert.equal(drawings[1393][6][3].length,2);
  assert.equal(drawings[15229][6][3][0][9],6);
});

test("each piece clears the adjacent solids in both detail ranges, with no fake panes or rooms",t=>{
  let parts=0,doors=0;
  for (const [k,record] of Object.entries(drawings)) {
    const n=+k,{b,model,faces,next,size}=inspect(n);
    const yard=outbuilding(b,P,model), lines=runs(b);
    let detailed;
    for (const fine of [true,false]) {
      const batch=houseBatch();
      const {door,shell,roofParts}=finishOutbuilding(b,faces,yard,batch,fine,riseAt,next,lines);
      if (n===303 || n===1756) {
        const height=yard.rake.at(point(door.f,door.x));
        assert.ok(height>door.top+.9);
        if (n===303) assert.ok(height<door.top+1.74,"the lower addition takes horizontal panels");
        else assert.ok(height>door.top+3.1,"paired leaves fit under the gable");
      }
      if (n===3172) assert.equal(roofParts,fine ? 18 : 0);
      if (n===501) assert.equal(roofParts,fine ? 160 : 0);
      if (n===1631) assert.equal(roofParts,fine ? 18 : 0);
      if (n===2242) assert.equal(roofParts,fine ? 15 : 3);
      if (n===2669) assert.equal(roofParts,fine ? 5 : 4);
      if (n===3026) assert.equal(roofParts,fine ? 8 : 7);
      assert.equal(!!door,!!record[7],k);
      if (door && fine) doors++;
      if (fine) detailed=shell;
      else assert.deepEqual(shell,detailed);
      assert.ok(batch.trim.length>0,k);
      assert.equal(batch.panes.length+batch.lamps.length+batch.footings.length,0);
      for (const [i,[row,X,Y,z,u,v,w,h,d,paint,s,p]] of batch.trim.entries()) {
        assert.equal(row,n);
        near(u*u+v*v,1);
        assert.ok(Math.min(w,h,d)>0 && paint!=null && Number.isFinite(X+Y+z+u+v+w+h+d+s+p),k);
        const half=(h+Math.abs(s)*w+Math.abs(p)*d)/2;
        const onRoof=i>=batch.trim.length-roofParts;
        // Only the recorded raised objects may extend above the peak.
        const allowance=onRoof ? Math.max(...yard.sample[3].map(([kind,,,,,,,,,,h])=>
          kind==="ribs" ? .14 : kind==="seams" ? .06 : h/100+.14)) : 0;
        assert.ok(z+half<=size.h+allowance+.003,k);
        const hit=next?.hit({X,Y,u,v},-w/2,w/2,z-half,-d/2,d/2);
        assert.ok(!hit,"row "+n+" crosses "+hit?.row);
        parts++;
      }
    }
  }
  t.diagnostic(Object.keys(drawings).length+" buildings, "+doors+" panels and "+parts+" trim checks");
});

test("City roofs use the corrected elevations at both ranges and the old heights in Geometry", async t=>{
  const fetch=globalThis.fetch;
  t.after(()=>{globalThis.fetch=fetch;});
  globalThis.fetch=async path=>new Response(readFileSync(String(path).split("?")[0]));
  const ridges=Object.keys(drawings).filter(n=>drawings[n][8]?.feet).map(Number);
  for (const row of [501,1631,1799,1911,15366,467,1174,1506,2242,2669,3026,3187,3204,...ridges]) {
    const {b,size,model}=inspect(row);
    const mats=Object.fromEntries(["boards","brick","solid","glass","shingle"]
      .map(n=>[n,{mat:new MeshLambertMaterial()}]));
    mats.walk={w:5,h:5,mat:new MeshLambertMaterial()};
    const [x,y]=b.box, far=x-540, detail={entry:449,windows:445,trim:335};
    assert.equal(await ensureTiles(x,y,true),0);
    const cached=modelFor(row);
    assert.deepEqual(cached.vertices,model.vertices);
    const prepared=buildShells(shellInputs([b],far,y).houses);
    assert.ok(prepared.rows.has(row));
    function draw(eye,plain,useWorker) {
      const group=new Group(), homes=residentialFronts(group,mats,streets,detail,P,new Group(),eye,y,riseAt,B);
      houses(group,[b],new Set(),mats,plain,streets,eye,y,null,null,useWorker && prepared,null,detail,new Map(),null,homes);
      const slab=homes.paving.finish();
      assert.equal(!!slab,row===501 && !plain && !useWorker);
      if (slab) {
        const {apron,ends,source}=outbuilding(b,P,model);
        assert.deepEqual(apron,evidence[row].apron);
        assert.equal(ends,null);
        assert.match(source.note,/Access through the fence/);
        assert.equal(slab.name,"Illustrated house walks");
        const {position}=slab.geometry.attributes;
        assert.equal(position.count,8);
        assert.equal(slab.geometry.index.count,18);
        const lot=P[b[5][0][0]];
        for (const [x,y] of apron)
          assert.ok(lot[8].some(([ring,...holes])=>insideRing(ring,10*x,10*y) &&
            !holes.some(h=>insideRing(h,10*x,10*y))));
      }
      const high=Math.max(...group.children.filter(o=>o.isMesh && !o.name)
        .map(o=>o.geometry.attributes.position).map(p=>{
          let peak=-Infinity;
          for(let i=0;i<p.count;i++) peak=Math.max(peak,p.getY(i));
          return peak;
        }));
      near(high,plain?dimensions(model).h:size.h);
      assert.equal(!!group.getObjectByName("House carpentry"),!plain && !useWorker);
      return group;
    }
    const original=draw(x,true,false);
    draw(x,false,false);
    draw(far,false,true);
    const after=draw(far,true,true);
    assert.equal(cached,modelFor(row));
    assert.deepEqual(cached.vertices,model.vertices);
    for(const [name,attr] of Object.entries(original.children[0].geometry.attributes))
      assert.deepEqual(after.children[0].geometry.attributes[name].array,attr.array);
  }
});

for (const row of [121,303,747,1114,1293,1329,1385,1756,2010,2105,2158,2322,2640]) test("row "+row+" keeps its slope through worker handoff and its original Geometry",()=>{
  const {b}=inspect(row), base=JSON.stringify([...b]);
  const mats=Object.fromEntries(["boards","brick","solid","glass","shingle"]
    .map(n=>[n,{mat:new MeshLambertMaterial()}]));
  const position=[b.box[0]-520,b.box[1]], detail={entry:449,windows:445,trim:335};
  const prepared=buildShells(shellInputs([b],...position).houses);
  assert.ok(prepared.rows.has(b[4]));
  function draw(plain,range,prepared) {
    const group=new Group(), [x,y]=range;
    const homes=residentialFronts(group,mats,streets,detail,P,new Group(),x,y,riseAt,B);
    const views=new Map();
    houses(group,[b],new Set(),mats,plain,streets,x,y,null,null,prepared,null,detail,views,null,homes);
    assert.equal(views.get(b).windows,0);
    return group;
  }
  const before=draw(true,b.box), close=draw(false,b.box), far=draw(false,position,prepared);
  const after=draw(true,position,prepared);
  assert.equal(before.children.length,1);
  assert.equal(after.userData.housingDetails.size,0);
  for (const [key,attr] of Object.entries(before.children[0].geometry.attributes))
    assert.deepEqual(attr.array,after.children[0].geometry.attributes[key].array);
  assert.equal(dimensions(fallback(b)).h,b[1]);
  assert.equal(JSON.stringify([...b]),base);
  const sample=drawings[row][6];
  const cover=sample?.[1] ? flatCover(b,true) || flatCover([],true) :
    sample?.[2]==="sheet" ? flatCover([],true) : mats.shingle.mat;
  const roof=g=>g.children.find(o=>o.material===cover).geometry.attributes.position.array;
  assert.deepEqual(roof(far),roof(close));
  assert.ok(close.getObjectByName("House carpentry"));
  assert.ok(!close.getObjectByName("Glazing"));
  const note=close.userData.housingDetails.get(row).source.note;
  assert.equal(note.includes("driveway"),!!drawings[row][7]);
  const level=drawings[row][8];
  if (level) {
    assert.ok(note.includes((level.peak ?? level[1]/20).toFixed(2)+" ft"));
    assert.ok(!note.includes("undefined"));
    const {rake}=outbuilding(b,P);
    for (const g of [close,far]) {
      const {wallInfo,position,uv}=g.children.find(o=>o.material===mats.boards.mat).geometry.attributes;
      let sloping=0;
      for (let i=0;i<position.count;i++) {
        const h=wallInfo.getX(i);
        const tri=[0,1,2].map(j=>[position.getX(i-i%3+j),-position.getZ(i-i%3+j)]);
        near(h,rake.at(tri[i%3],i%3,tri),.001);
        if (level.sections && position.getY(i)>8.5)
          assert.ok(h+.001>=position.getY(i),"the eave clears the wall over the cut");
        near(uv.getY(i),(position.getY(i)-.52)/rake.band,.001);
        if (i%3 && Math.abs(h-wallInfo.getX(i-1))>.1) sloping++;
      }
      assert.ok(sloping,"the eave shadow follows a sloping edge");
    }
  }
  assert.ok(!far.getObjectByName("House carpentry"));
});
