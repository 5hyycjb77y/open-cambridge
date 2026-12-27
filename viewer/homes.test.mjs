import assert from "node:assert/strict";
import test from "node:test";
import { Group, Matrix4, MeshBasicMaterial, Vector3 } from "three";
import { houseBatch } from "./homes/batch.mjs";
import { exteriorSource } from "./homes/evidence.mjs";
import { roofFinishes } from "./homes/finishes.mjs";
import { local, point, roundRecess } from "./homes/frame.mjs";
import { flight } from "./homes/grade.mjs";
import { sameHouse, links } from "./homes/identity.mjs";
import { depthUnder } from "./homes/neighbors.mjs";
import { crosses } from "./homes/paths.mjs";
import { fenceClearance } from "./homes/streets.mjs";
import { onBow } from "./homes/terrace.mjs";
import rows from "./homes/rows.json" with { type:"json" };
import { savedModelRows } from "./homes/select.mjs";
import reserved from "./homes/reserved.json" with { type:"json" };
import sources from "./homes/evidence/sources.json" with { type:"json" };
import { studies } from "./homes/studies.mjs";

const f={X:0,Y:0,u:0,v:-1,width:10};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5, a+" vs "+b);

test("No selected rows in the reserve. Each elevation cites its public evidence",()=>{
  const allowed=new Set(rows);
  assert.equal(allowed.size,rows.length);
  for (const row of [...savedModelRows(), ...Object.values(reserved).flat()]) assert.ok(!allowed.has(row));
  assert.deepEqual(Object.keys(studies),Object.keys(sources));
  for (const [row,[kind,id,date,digest]] of Object.entries(sources)) {
    assert.ok(allowed.has(+row));
    assert.match(digest,/^[a-f0-9]{64}$/);
    if (date) assert.match(date,/^\d{4}-\d\d-\d\d$/);
    const record=exteriorSource(row);
    assert.equal(new URL(record.url).protocol,"https:");
    assert.ok(record.note.includes("estimates"));
    if (kind!=="hri") assert.ok(record.url.endsWith("/"+id));
  }
});

test("A duplicate City ID cannot carry an elevation to a different lot or mesh",()=>{
  const b=["10-3",31,"BLDG",[],32,[[0,86],[1,14]],["2010-04-14"]];
  const lots=[[0,"80-9","F_first"],[0,"80-10","F_second"]];
  const saved=links(b,lots);
  assert.ok(sameHouse(b,lots,saved));
  assert.ok(!sameHouse(b,[lots[0],[0,"80-10","F_elsewhere"]],saved));
  b[6][0]="2021-06-03";
  assert.ok(!sameHouse(b,lots,saved));
});

test("A raking roof crosses the sill inside the span even when both endpoints miss",()=>{
  const triangle=[[-1,1,1],[1,1,1],[0,5,9]];
  near(depthUnder(triangle,-3,3,5,0,8),3);
  near(depthUnder(triangle,-3,3,10,0,8),8);
  near(depthUnder(triangle,.8,2,5,0,8),8);
  near(depthUnder(triangle,-1,1,1,2,3),2);
});

test("A diagonal fence with both endpoints outside blocks an approach",()=>{
  const path=[-60,-30,60,-90];
  assert.ok(crosses(f,path,2,0,6));
  assert.ok(!crosses(f,path,2,0,4));
  const clear=fenceClearance(f,()=>12,[[-6,6,-9,-3,4,"GUARDRAIL",0,path]]);
  near(clear(-2,2),6-2.205/2-.205);
  near(clear(7,9),12);
});

test("The last riser lands on the threshold at different grades",()=>{
  for (const bottom of [-.36,.22,1.1]) {
    const {count,rise,tread}=flight(3.91,bottom,5.2);
    near(bottom+(count+1)*rise,3.91);
    near(count*tread,5.2);
    assert.ok(rise<=.71);
  }
  assert.equal(flight(1.1,1.2,4),undefined);
});

test("A sash crossing a bow clears the joint. Disjoint faces are rejected",()=>{
  const right={...f,X:10,u:.6,v:-.8};
  const chord=onBow([f,right],10,4);
  assert.ok(chord.offset>0 && chord.width<4);
  near(local(chord,10,0)[1],0);
  const [x,y]=point(chord,chord.width/2,.25);
  near(local(chord,x,y)[1],.25);
  assert.equal(onBow([f,{...right,X:11}],10,4),undefined);
});

test("A round entrance retains both spandrels and has a real recessed back",()=>{
  const reg={band:10}, front={...f,reg,start:0,sign:1};
  const [a,b,c,d]=[[0,0,0],[10,0,0],[10,0,15],[0,0,15]];
  const solid=[[[a,b,c],[0,-10,-10],reg],[[a,c,d],[0,-10,0],reg]];
  const shell=roundRecess(solid,front,5,2,8,3);
  assert.equal(solid.length,2);
  const back=shell.filter(t=>t[2]!==reg);
  assert.equal(back.length,2);
  assert.ok(back.every(([points])=>points.every(p=>p[1]===3)));
  const area=shell.filter(t=>t[2]===reg).reduce((acc,[[a,b,c]])=>
    acc+Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/2,0);
  near(area,150-4*8-32*Math.sin(Math.PI/16));
});

test("A matched roof finish cannot bleed across a ridge",()=>{
  const finish=roofFinishes(["546-1",0,null,null,17492],[1,1,1]);
  const tri=(x,y)=>[[0,0,0],[10,0,x*10],[0,12,y*12]];
  assert.ok(finish.slope(tri(-.28,.12)).smooth);
  assert.ok(!finish.slope(tri(.29,-.13)).smooth);
  assert.equal(finish.slope(tri(.29,.13)),undefined);
  assert.equal(roofFinishes(["other",0,null,null,17492],[1,1,1]),undefined);
});

test("Batched half steps project outward and retain the correct pick row",()=>{
  const batch=houseBatch(),p=batch.at(77,f);
  p.halfStep(4,0,0,8,1,4,0x928871);
  p.radial(5,7,.2,.45,.6,.18,Math.PI/3,0xa06743);
  const parent=new Group(),solid={mat:new MeshBasicMaterial()};
  Array.from(batch.flush(parent,{solid}));
  assert.equal(parent.children.length,2);
  const step=parent.children.find(c=>c.geometry.type==="CylinderGeometry");
  const matrix=new Matrix4(), pt=new Vector3();
  step.getMatrixAt(0,matrix);
  const verts=step.geometry.getAttribute("position");
  for (let i=0;i<verts.count;i++) {
    pt.fromBufferAttribute(verts,i).applyMatrix4(matrix);
    assert.ok(pt.z>=-1e-4 && pt.z<4.001);
  }
  for (const mesh of parent.children) {
    assert.deepEqual(Array.from(mesh.userData.instances),[77]);
    mesh.geometry.dispose();
  }
  solid.mat.dispose();
});
