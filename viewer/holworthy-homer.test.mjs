import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { localCity } from "./homes/select.mjs";
import { models } from "./homes/check.mjs";
import { match, drawStudy } from "./homes/index.mjs";
import { houseBatch } from "./homes/batch.mjs";
import { seatedRoof, signature } from "./homes/roof-levels.mjs";
import { point } from "./homes/frame.mjs";
import { neighbors } from "./homes/neighbors.mjs";
import { approach } from "./homes/paths.mjs";
import { holworthyPoint, mainRidge, wingRidge, mainTop, wingTop, shortTop, joint } from "./homes/holworthy-shell.mjs";
import { racks, lights } from "./homes/holworthy-trim.mjs";
import { homerPoint } from "./homes/homer-shell.mjs";
import { upstands } from "./homes/homer.mjs";
import { entryObstacles, insideRing } from "./entry.js";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { frontageStyle } from "./frontage.js";
import { homePalette } from "./residential-finish.mjs";
import { createTerrain, buildingSite } from "./terrain.js";
import { visibleRuns } from "./perimeters.js";
import readings from "./homes/evidence/holworthy-homer.json" with {type:"json"};

const {B,P,streets,water}=await localCity();
const terrain=createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
terrain.enabled=true;
const rows=[8137,8177], at=new Map(B.map(b=>[b[4],b]));
const group=B.filter(b=>rows.some(r=>{
  const [w,s,e,n]=at.get(r).box, [l,d,h,u]=b.box;
  return w<=h+70 && s<=u+70 && e>=l-70 && n>=d-70;
}));
const city=new Map(models(new Set(group.map(b=>b[4]))));
const seats=new Map(group.map(b=>[b[4],buildingSite(b,terrain,streets).base]));
const grade=(b,x,y)=>terrain.elevationAt(x,y)-seats.get(b[4]);
const adjusted=new Map(city);
for (const row of rows) adjusted.set(row,seatedRoof(at.get(row),P,city.get(row),grade));
const close=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+" vs "+b);

function draw(row,fine=true,building=at.get(row)) {
  const batch=houseBatch(), model=adjusted.get(row);
  const {spec,paint}=match(building,P,true,city.get(row));
  const style=frontageStyle(building,spec.masonry ? "brick" : "wood",paint);
  homePalette(building,style);
  const {faces}=wallPlanes(model,dimensions(model),null,null,null,()=>{});
  const copy=structuredClone(faces);
  const study=drawStudy(building,faces,style,spec,batch,streets,fine,grade);
  assert.deepEqual(faces,copy);
  return {building,study,batch};
}

test("The new drawings follow their own address points and exact City meshes",()=>{
  assert.equal(P[5056].main[4],8131);
  assert.equal(P[7573].main[4],8176);
  assert.equal(match(at.get(8131),P)?.spec,undefined);
  assert.equal(match(at.get(8176),P)?.spec,undefined);
  for (const row of rows) {
    const b=at.get(row), original=city.get(row), model=adjusted.get(row);
    const {spec,source}=match(b,P,true,original);
    assert.deepEqual(spec.addresses,[row===8177 ? 8616 : 5856]);
    assert.ok(source.url.endsWith(row===8177 ? "/59664" : "/59716"));
    assert.equal(b[0],readings[row].id);
    assert.equal(signature(original),spec.mesh);
    assert.equal(original.floor,model.floor);
    assert.notEqual(original.vertices,model.vertices);
    assert.equal(match(b,P,false,original),undefined);
    assert.equal(match(b,P,true,null),undefined);
    const vertices=original.vertices.slice(),index=original.index.slice();
    vertices[2]+=.02;
    index[1]=index[0];
    for (const replacement of [{vertices},{index},{floor:original.floor+.3}])
      assert.equal(seatedRoof(b,P,{...original,...replacement}),undefined);
    for (const fields of [{0:"other"},{1:b[1]+1},{business:true},{5:b[5].map(([i,p])=>[i,p-.1])}])
      assert.equal(seatedRoof(Object.assign(Object.create(b),fields),P,original),undefined);
    const lots=P.slice(),i=b[5].at(-1)[0];
    lots[i]=Object.assign(Object.create(lots[i]),{2:"another lot"});
    assert.equal(seatedRoof(b,lots,original),undefined);
  }
});

// Measure on the actual drawn triangles. A projection onto an infinite
// roof plane could put half a panel over a rake or a bay in mid-air.
function roof(row,x,y,limit=Infinity) {
  const [u,v]=(row===8177 ? holworthyPoint : homerPoint)(x,y);
  const {index,vertices,floor}=adjusted.get(row);
  const vertex=i=>vertices.slice(3*index[i],3*index[i]+3);
  let result=-Infinity;
  for (let k=0;k<index.length;k+=3) {
    const [a,b,c]=vertex(k), [d,e,f]=vertex(k+1), [g,h,i]=vertex(k+2);
    const det=(d-a)*(h-b)-(g-a)*(e-b);
    if (Math.abs(det)<.0001) continue;
    const r=((u-a)*(h-b)-(g-a)*(v-b))/det;
    const s=((d-a)*(v-b)-(u-a)*(e-b))/det;
    const z=c+r*(f-c)+s*(i-c)-floor;
    if (Math.min(r,s,1-r-s)>-1e-6 && z<=limit) result=Math.max(result,z);
  }
  return result;
}

test("Both Holworthy gables, lower caps, panels and skylights meet their measured surfaces",()=>{
  close(roof(8177,mainRidge,8),31.715);
  close(roof(8177,wingRidge,37),17.654);
  close(roof(8177,joint,34),shortTop(joint));
  close(wingTop(joint),shortTop(joint));
  // The main eaves overhang both of these samples.
  close(roof(8177,9,-1,16),14.21,.022);
  close(roof(8177,.2,23,16),14.06,.02);
  for (const [l,r,f,h,n] of racks) {
    const top=n ? mainTop : wingTop;
    for (const x of [l,(l+r)/2,r]) for (const y of [f,(f+h)/2,h])
      close(roof(8177,x,y),top(x));
  }
  for (const [x,y] of lights) for (const i of [-1,1]) for (const j of [-1,1])
    close(roof(8177,x+i*1.27,y+j*1.04),wingTop(x+i*1.27));
  assert.ok(lights[0][1]-1.04>racks[1][3]);
  const {batch,study}=draw(8177);
  assert.equal(batch.trim.filter(t=>t[9]===0x344053 || t[9]===0x313c4d).length,18);
  assert.equal(study.entrances.length,2);
  assert.ok(!draw(8177,true,Object.assign(Object.create(at.get(8177)),{entryFeatures:null})).study);
});

test("Homer keeps its original deck, high room and pitched cap above the seated grade",()=>{
  const src=city.get(8137), model=adjusted.get(8137);
  assert.deepEqual(src.index,model.index);
  for (let k=2;k<model.vertices.length;k+=3) assert.equal(model.vertices[k],src.vertices[k]);
  close(roof(8137,43,81),44.217,.001);
  close(roof(8137,31.33,11.37),43.467,.02);
  for (const [x,y] of upstands) for (const i of [-1,1]) for (const j of [-1,1])
    close(roof(8137,x+i*.53,y+j*.57),35.817,.001);
  const {study}=draw(8137);
  assert.equal(study.landing.length,4);
  const [a,b]=study.landing.slice(2).map(p=>p.map(z=>Math.round(z*10)));
  assert.ok(streets.parking.some(([r])=>r.some((x,i)=>i%2===0 && x===b[0] &&
    [b[0],b[1],a[0],a[1]].every((v,k)=>v===r[(i+k)%r.length]))));
  assert.equal(draw(8137,true,Object.assign(Object.create(at.get(8137)),{entryFeatures:null})).study.landing,undefined);
});

test("Glazing and both flights clear neighboring walls in each level of detail",()=>{
  for (const row of rows) {
    const {building,batch,study}=draw(row);
    const coarse=draw(row,false);
    assert.deepEqual(coarse.batch.panes,batch.panes);
    assert.deepEqual(coarse.study.shrubs,study.shrubs);
    for (const models of [city,adjusted]) {
      const next=neighbors(group,models,grade)(building,66);
      for (const [,X,Y,z,u,v,w,h] of batch.panes)
        assert.ok(!next.hit({X,Y,u,v},-w/2-.24,w/2+.24,z-h/2-.23,-.31,.4));
      for (const {frame,stair} of study.entrances) {
        const {x,width,run,flight}=stair;
        assert.ok(!next.hit(frame,x-width/2-.08,x+width/2+.08,.05,0,run+.08));
        assert.ok(flight.rise>0 && flight.rise<.71);
      }
    }
  }
});

test("The evergreen and beds leave the paved approaches open",()=>{
  const driveways={roads:streets.drives,walks:streets.footpaths,islands:streets.parking};
  for (const row of rows) {
    const {building,study}=draw(row);
    const {shell,frame:f,walk,shrubs}=study;
    const lot=P[building[5][0][0]], next=neighbors(group,adjusted,grade)(building,66);
    const lines=visibleRuns(streets.perimeters,f.X,f.Y,90);
    const path=approach(streets,lot,lines,shell,f,walk.x,walk.run,walk.width,next,walk);
    assert.equal(path?.length,4);
    const paving=[...entryObstacles(streets,f.X,f.Y),...entryObstacles(driveways,f.X,f.Y),
      [path.flat().map(x=>10*x)]];
    assert.ok(shrubs.length>0);
    for (const [x,d,w] of shrubs) for (let i=-1;i<16;i++) {
      const r=i<0 ? 0 : .45*w, t=i*Math.PI/8;
      const [e,n]=point(f,x+r*Math.sin(t),d+r*Math.cos(t));
      const inside=ring=>insideRing(ring,10*e,10*n);
      assert.ok(!paving.some(([outer,...holes])=>inside(outer) && !holes.some(inside)),[row,x,d,i].join());
    }
  }
});

// The street photographs use the rotation vector and focal length from
// building-models/solve.py. The corrected front view at Homer gives a
// planar transform only. It cannot tell us how far the canopy projects.
function projector(row,{frontPlane:m,camera,size:[w,h]}) {
  const pt=row===8177 ? holworthyPoint : homerPoint;
  const [ox,oy]=pt(0,0), [ex,ey]=pt(0,1);
  const rotation=m ? null : new Vector3(...camera.slice(0,3));
  const angle=rotation?.length();
  rotation?.normalize();
  return (X,Y,z)=>{
    const x=(X-ox)*(ey-oy)-(Y-oy)*(ex-ox);
    if (m) {
      const d=m[6]*x+m[7]*z+m[8];
      return [(m[0]*x+m[1]*z+m[2])/d,(m[3]*x+m[4]*z+m[5])/d];
    }
    const y=(X-ox)*(ex-ox)+(Y-oy)*(ey-oy);
    const [a,b,c,f]=camera.slice(3);
    const p=new Vector3(x-a,y-b,z-c).applyAxisAngle(rotation,angle);
    assert.ok(p.z>0);
    return [w/2+f*p.x/p.z,h/2+f*p.y/p.z];
  };
}

test("Reproject the drawn panes into the two inventory photographs and two later views",()=>{
  const used=new Set(), groups=new Set();
  let comparisons=0;
  for (const row of rows) {
    const {batch}=draw(row), record=readings[row];
    for (const photo of record.photos) {
      const project=projector(row,photo), errors=[];
      for (const [name,[l,t,r,b]] of Object.entries(photo.openings)) {
        const [first,count]=record.groups[name], xs=[], ys=[];
        groups.add(row+name);
        for (let i=first;i<first+count;i++) {
          const [,X,Y,z,u,v,w,h]=batch.panes[i];
          used.add(row+"-"+i);
          for (const s of [-1,1]) for (const j of [-1,1]) {
            const [x,y]=project(X-v*s*w/2,Y+u*s*w/2,z+j*h/2);
            xs.push(x); ys.push(y);
          }
        }
        const dx=(Math.min(...xs)+Math.max(...xs)-l-r)/2;
        const dy=(Math.min(...ys)+Math.max(...ys)-t-b)/2;
        const error=Math.hypot(dx,dy);
        // The 1973 upper sash is much shorter than in the later drive
        // photograph. Keep that older reading and its vertical miss.
        const changed=photo.view==="Holworthy inventory" && name==="south2";
        assert.ok(error<(changed ? 15.1 : 6),photo.view+" "+name+" "+error);
        errors.push(error);
        comparisons++;
      }
      errors.sort((a,b)=>a-b);
      const k=errors.length/2;
      assert.ok((errors[Math.floor(k)]+errors[Math.ceil(k)-1])/2<3);
    }
  }
  assert.equal(comparisons,52);
  assert.equal(groups.size,45);
  assert.equal(used.size,88);
});
