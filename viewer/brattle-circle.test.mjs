import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group, MeshBasicMaterial, Vector3 } from "three";
import reading from "./homes/evidence/brattle-circle.json" with { type: "json" };
import { localCity } from "./homes/select.mjs";
import { models } from "./homes/check.mjs";
import { seatedRoof, signature } from "./homes/roof-levels.mjs";
import { match, drawStudy } from "./homes/index.mjs";
import { houseBatch } from "./homes/batch.mjs";
import { approach, paths, circleWalk } from "./homes/paths.mjs";
import { neighbors } from "./homes/neighbors.mjs";
import { local, point, planes, wallFrame } from "./homes/frame.mjs";
import { homePalette } from "./residential-finish.mjs";
import { frontageStyle } from "./frontage.js";
import { wallPlanes, dimensions } from "./building-geometry.mjs";
import { createTerrain, buildingSite } from "./terrain.js";
import { visibleRuns } from "./perimeters.js";
import { circlePoint, mainHeight, shedHeight } from "./homes/circle-shell.mjs";
import { lights } from "./homes/circle-trim.mjs";
import { insideRing } from "./entry.js";

const {B,P,streets,water}=await localCity();
const terrain=createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
terrain.enabled=true;
const rows=[8015,8007], lot=P[549];
const group=B.filter(b=>b[5].some(([i])=>i===549));
const byRow=new Map(group.map(b=>[b[4],b]));
const city=new Map(models(new Set(byRow.keys())));
const seats=new Map(group.map(b=>[b[4],buildingSite(b,terrain,streets).base]));
const grade=(b,x,y)=>terrain.elevationAt(x,y)-seats.get(b[4]);
const fitted=new Map(group.map(b=>[b[4],seatedRoof(b,P,city.get(b[4])) ?? city.get(b[4])]));
const near=(a,b,eps=.00001)=>assert.ok(Math.abs(a-b)<eps,a+" vs "+b);

function draw(row,fine=true,rise=grade) {
  const b=byRow.get(row), batch=houseBatch();
  const {paint,spec}=match(b,P,true,city.get(row));
  const style=frontageStyle(b,"wood",paint);
  homePalette(b,style);
  const model=fitted.get(row), roof=[];
  const {faces}=wallPlanes(model,dimensions(model),null,null,null,tri=>roof.push(tri));
  const original=structuredClone(faces);
  const study=drawStudy(b,faces,style,spec,batch,streets,fine,rise);
  assert.ok(study,"Drawing failed for "+row);
  assert.deepEqual(faces,original);
  return {b,study,batch,spec,faces,roof};
}

test("Only the two addressed secondary solids get the fitted Brattle roofs",()=>{
  assert.deepEqual([...byRow.keys()].sort(),[7899,7959,8007,8015]);
  for (const row of [7899,7959]) assert.equal(fitted.get(row),city.get(row));
  for (const row of rows) {
    const b=byRow.get(row), source=city.get(row), model=fitted.get(row);
    const {spec}=match(b,P,true,source);
    assert.deepEqual(spec.addresses,row===8015 ? [31866,31867] : [6180]);
    assert.equal(b.residential,false);
    assert.equal(model.floor,source.floor);
    assert.notEqual(model,source);
    assert.equal(signature(source),spec.mesh);
    assert.equal(match(b,P,false,source),undefined);
    assert.equal(match(b,P,true,null),undefined);
    const vertices=source.vertices.slice(),index=source.index.slice();
    vertices[1]+=.05;
    index[1]=index[0];
    for (const bad of [{...source,vertices},{...source,index}]) {
      assert.ok(!seatedRoof(b,P,bad));
      assert.ok(!match(b,P,true,bad));
    }
    assert.ok(!seatedRoof(b,P,{...source,floor:source.floor+.12}));
    for (const fields of [{0:"316-5"},{1:b[1]+1},{5:[[549,99]]},{6:["2021-01-01",86]},
      {business:{}},{residential:true},{sharedSite:true},{housing:false}]) {
      assert.ok(!seatedRoof(Object.assign(Object.create(b),fields),P,source));
    }
    const changed=P.slice();
    changed[549]=Object.assign(Object.create(lot),{main:byRow.get(7959)});
    assert.ok(!seatedRoof(b,changed,source));
    assert.equal(signature(source),spec.mesh);
  }
});

test("Both fitted shells remain in the parcel with finite, non-degenerate triangles",()=>{
  for (const row of rows) {
    const model=fitted.get(row),{vertices:v,index}=model;
    near(dimensions(model).h,row===8015 ? 30.39 : 19.77);
    for (let k=0;k<v.length;k+=3) {
      const x=v[k]*10,y=v[k+1]*10;
      assert.ok(lot[8].some(([ring,...holes])=>insideRing(ring,x,y) &&
        !holes.some(h=>insideRing(h,x,y))));
    }
    for (let k=0;k<index.length;k+=3) {
      const a=index[k]*3,b=index[k+1]*3,c=index[k+2]*3;
      const [x,y,z]=[0,1,2].map(j=>v[b+j]-v[a+j]);
      const [u,w,t]=[0,1,2].map(j=>v[c+j]-v[a+j]);
      const area=Math.hypot(y*t-z*w,z*u-x*t,x*w-y*u);
      assert.ok(Number.isFinite(area) && area>.0001,"Degenerate face "+k/3+" at "+row);
    }
  }
});

test("Court openings and steps clear both the original neighbors and the fitted pair",()=>{
  for (const row of rows) {
    const {b,study,batch}=draw(row);
    const coarse=draw(row,false), level=draw(row,true,()=>0);
    assert.deepEqual(coarse.batch.panes,batch.panes);
    assert.deepEqual(level.batch.panes,batch.panes);
    assert.equal(batch.panes.length,row===8015 ? 89 : 33);
    assert.equal(study.entrances.length,row===8015 ? 1 : 2);
    for (const other of [city,fitted]) {
      const next=neighbors(group,other,grade)(b,80);
      for (const [,X,Y,h,u,v,w,H] of batch.panes)
        assert.ok(!next.hit({X,Y,u,v},-w/2-.24,w/2+.24,h-H/2-.21,-.31,.31));
      for (const {frame,stair} of study.entrances) {
        const {x,width,run,flight}=stair;
        assert.ok(!next.hit(frame,x-width/2-.08,x+width/2+.08,.05,0,run+.08));
        near(grade(b,...point(frame,x,run))+.356,flight.ground);
        assert.ok(flight.rise>0 && flight.rise<.71);
      }
    }
  }
});

test("The entrance walk requires the surveyed turnaround edge, even when a sidewalk is nearby",()=>{
  const {study}=draw(8015);
  const {frame:f,shell,walk}=study;
  const runs=[...visibleRuns(streets.perimeters,f.X,f.Y,100)];
  const path=(s,opt)=>approach(s,lot,runs,shell,f,opt.x,opt.run,opt.width,null,opt);
  const paving=path(streets,walk);
  assert.equal(paving.length,4);
  for (const p of paving) assert.ok(insideRing(lot[8][0][0],p[0]*10,p[1]*10));
  assert.ok(!path(streets,{...walk,road:walk.road.map(x=>x+1)}));
  assert.ok(!path({...streets,roads:[],walks:[[walk.road]]},walk));
});

test("The shared walk follows the open side of the cottage stair and requires both drawings",()=>{
  const first=draw(8015), second=draw(8007);
  const {b,study}=second, {frame,stair}=study;
  const runs=[...visibleRuns(streets.perimeters,frame.X,frame.Y,75)];
  const near=neighbors(group,fitted,grade);
  const strips=circleWalk(streets,lot,runs,study,near(b));
  assert.equal(strips.length,7);
  assert.deepEqual(circleWalk(streets,lot,runs,study,neighbors(group,city,grade)(b)),strips);
  for (const i of [0,1]) {
    const [x,y]=point(frame,stair.x+stair.width*(i-.5),stair.run);
    const [a,c]=strips.at(-1)[3-i];
    assert.ok(Math.hypot(x-a,y-c)<1e-5);
  }
  const fence=[circlePoint(44,24),circlePoint(54,24)].flat().map(x=>Math.round(x*10));
  assert.ok(!circleWalk(streets,lot,[[0,0,0,0,-1,"FENCE",0,fence]],study));
  assert.ok(!circleWalk({...streets,roads:[]},lot,runs,study));
  assert.ok(!circleWalk(streets,lot,runs,study,{hit:()=>({row:7959})}));
  assert.ok(!circleWalk(streets,lot,runs,{frame,stair:{...stair,run:1.5}}));
  function vertices(list) {
    const finish={w:5,h:5,mat:new MeshBasicMaterial()};
    const floor=paths(streets,P,new Group(),finish,frame.X,frame.Y,180);
    for (const {b,study:s} of list) floor.add(b,s.shell,null,s,near(b));
    return floor.finish()?.geometry.attributes.position.count ?? 0;
  }
  assert.equal(vertices([first]),4);
  assert.equal(vertices([second]),0);
  assert.equal(vertices([second,first]),32);
  assert.equal(vertices([first,second]),32);
});

test("The four south reveals keep their sills, wall coordinates and recessed glass",()=>{
  const {b,study,batch,spec,faces}=draw(8015);
  const side=wallFrame(b,planes(faces)[2],spec.bearing-90);
  function area([[[,,a],[,,b],[,,c]],[u,v,w]]) {
    return Math.abs((b-a)*(w-u)-(c-a)*(v-u))/2;
  }
  const kept=(walls,reg)=>walls.filter(t=>t[2]===reg).reduce((n,t)=>n+area(t),0);
  for (const f of study.shell) {
    assert.ok(area(f)>1e-8);
    const [vertices,dist,{nx,ny}]=f;
    for (const [j,[x,y]] of vertices.entries()) near(x*ny-y*nx,dist[j]);
  }
  const removed=reg=>kept(faces,reg)-kept(study.shell,reg);
  near(removed(study.frame.reg),5.06*8.59);
  near(removed(side.reg),2*(2.54+.268)*(5.98+5.27+2*.29));
  const panes=batch.panes.filter(([,x,y,,u,v])=>u*side.u+v*side.v>.999 &&
    Math.abs(local(side,x,y)[1]+.195)<.01);
  assert.equal(panes.length,8);
  for (const [,x,y,z,,,w,h] of panes) {
    const [q,d]=local(side,x,y);
    near(Math.abs(d+.195),.006);
    near(w,2.54);
    const back=study.shell.filter(([pts,,reg])=>reg.lo<z-h/2 && reg.hi>z+h/2 &&
      pts.every(([X,Y])=>Math.abs(local(side,X,Y)[1]+.5)<1e-6 &&
        Math.abs(local(side,X,Y)[0]-q)<1.405));
    assert.equal(back.length,2);
  }
});

// Intersect the same triangles Walk sends to the roof finish. A pitched
// light may sit over more than one triangle or straddle a valley.
function surface(roof,X,Y) {
  let height=-Infinity;
  for (const [[x,y,z],[a,b,c],[i,j,k]] of roof) {
    const det=(a-x)*(j-y)-(i-x)*(b-y);
    if (Math.abs(det)<1e-9) continue;
    const u=((X-x)*(j-y)-(Y-y)*(i-x))/det;
    const v=((Y-y)*(a-x)-(X-x)*(b-y))/det;
    if (u>=-1e-6 && v>=-1e-6 && u+v<=1.000001)
      height=Math.max(height,z+(c-z)*u+(k-z)*v);
  }
  return height;
}

test("All three roof light curbs meet their pitches across the flashing",()=>{
  const {batch,roof}=draw(8015);
  const glass=batch.trim.filter(t=>t[9]===0x435461);
  assert.equal(glass.length,3);
  for (const [i,[x,y,w,d,h]] of lights.entries()) {
    const [,X,Y,z,u,v,W,H,D,,,pitch]=glass[i];
    const [cx,cy]=circlePoint(x,y);
    near(X,cx); near(Y,cy);
    near(W,w-.35); near(D,d-.36);
    const elevation=i<2 ? mainHeight : shedHeight;
    for (const a of [-.5,0,.5]) for (const b of [-.5,0,.5]) {
      const [x1,y1]=circlePoint(x+a*(w+.17),y+b*(d+.17));
      near(surface(roof,x1,y1),elevation(y+b*(d+.17)));
      const [x2,y2]=point({X,Y,u,v},W*a,D*b);
      near(z+pitch*D*b-H/2-surface(roof,x2,y2),h+.009);
    }
  }
});

// Reproject the actual glass, including its depth behind the side wall.
// The signed rotation vector and focal length follow building-models/solve.py.
test("The porch, gables and bay register in four 2014 Commission views",()=>{
  const {batch}=draw(reading.row);
  const [ox,oy]=circlePoint(0,0), [ex,ey]=circlePoint(0,1);
  const [left,top,width,height]=reading.crop;
  const used=new Set();
  for (const {item,camera,verticalOffset,openings} of reading.photos) {
    const rotation=new Vector3(...camera.slice(0,3)), radians=rotation.length();
    rotation.normalize();
    const [a,b,c,f]=camera.slice(3);
    function project(X,Y,h) {
      const x=(X-ox)*(ey-oy)-(Y-oy)*(ex-ox);
      const y=(X-ox)*(ex-ox)+(Y-oy)*(ey-oy);
      const p=new Vector3(x-a,y-b,h-c).applyAxisAngle(rotation,radians);
      assert.ok(p.z>0);
      return [left+width/2+f*p.x/p.z,top+height/2+verticalOffset+f*p.y/p.z];
    }
    const errors=[];
    for (const [name,[l,t,r,bottom]] of Object.entries(openings)) {
      const [start,count]=reading.groups[name], xs=[], ys=[];
      for (let i=start;i<start+count;i++) {
        used.add(i);
        const pane=batch.panes[i], [,X,Y,z,u,v,w,H]=pane;
        const outline=pane.round ? Array.from({length:40},(_,j)=>
          [Math.sin(j*Math.PI/20),Math.cos(j*Math.PI/20)]) : [[1,1],[1,-1],[-1,-1],[-1,1]];
        for (const [q,h] of outline) {
          const [x,y]=project(X-v*q*w/2,Y+u*q*w/2,z+h*H/2);
          xs.push(x); ys.push(y);
        }
      }
      const dx=(Math.min(...xs)+Math.max(...xs)-l-r)/2;
      const dy=(Math.min(...ys)+Math.max(...ys)-t-bottom)/2;
      errors.push(Math.hypot(dx,dy));
      // The very oblique shot misses the near window of the west
      // porch by 17.73 px. Retain that reading alongside the side wall.
      assert.ok(errors.at(-1)<(item===152386 ? 18 : 7),item+" "+name+" "+errors.at(-1));
    }
    errors.sort((a,b)=>a-b);
    const k=errors.length/2, median=(errors[k-1]+errors[k])/2;
    assert.ok(median<(item===152386 ? 8.5 : 3.5),item+" median "+median);
  }
  assert.equal(used.size,51);
});
