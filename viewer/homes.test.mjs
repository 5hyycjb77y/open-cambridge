import assert from "node:assert/strict";
import test from "node:test";
import { Group, Matrix4, MeshBasicMaterial, Vector3 } from "three";
import { houseBatch } from "./homes/batch.mjs";
import { exteriorSource } from "./homes/evidence.mjs";
import { insideRing } from "./entry.js";
import { screenLines } from "./homes/dana.mjs";
import { roofFinishes } from "./homes/finishes.mjs";
import { seatedRoof } from "./homes/roof-levels.mjs";
import { roofDetails } from "./homes/roofs.mjs";
import levels from "./homes/roof-levels.json" with { type:"json" };
import { local, point, roundRecess, planes, supported, wallFrame } from "./homes/frame.mjs";
import { flight } from "./homes/grade.mjs";
import { sameHouse, links } from "./homes/identity.mjs";
import { depthUnder, neighborRange } from "./homes/neighbors.mjs";
import { behindWall, obstructionTop, raiseSill, windowMask } from "./homes/overlap.mjs";
import overlaps from "./homes/overlap.json" with { type:"json" };
import { approach, crosses, paths } from "./homes/paths.mjs";
import { visibleRuns } from "./perimeters.js";
import { fenceClearance, perimeterRadius } from "./homes/streets.mjs";
import { onBow } from "./homes/terrace.mjs";
import rows from "./homes/rows.json" with { type:"json" };
import { availableForDrawing, localCity, savedModelRows } from "./homes/select.mjs";
import { inspect, models } from "./homes/check.mjs";
import { drawStudy, houseOpenings, match } from "./homes/index.mjs";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { residentialRoofs } from "./residential-roofs.mjs";
import { frontageStyle } from "./frontage.js";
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
    if (kind==="plan") assert.equal(record.url,"https://www.cambridgema.gov/specialpermits/pb"+id);
    else if (kind!=="hri") assert.ok(record.url.endsWith("/"+id));
  }
});

test("Court drawings keep automatic housing only on matching surveyed sites",async()=>{
  const {B,P}=await localCity();
  const eligible=availableForDrawing(B,P);
  for (const n of [993, 1275, 2979, 3049, 3778, 3841, 3860, 3870, 4078, 4089, 4106, 4132, 4152, 4172, 4186, 4298, 4316, 4340, 4579, 4917, 5536, 5577, 5600, 5634, 5764, 6279, 6609]) {
    const b = B.find(b => b[4]===n);
    assert.ok(rows.includes(n) && !studies[n] && eligible(b));
    for (const changed of [
      b.with(0,"630-6"), b.with(2,"OUTBLDG"), b.with(5,[[8314,99.98]]),
      b.with(1,b[1]+1), b.with(6,b[6].with(0,"2021-03-01")),
    ]) assert.ok(!eligible(changed));
  }
  for (const n of [4591,2811]) assert.ok(!eligible(B.find(b=>b[4]===n)));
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

test("Seated upper roofs retain their triangles, pitch, footprint and source tile",async()=>{
  const {B,P}=await localCity();
  const byRow=new Map(B.map(b=>[b[4],b]));
  const wanted=new Set(Object.keys(levels).map(Number));
  const shapes=new Map(models(wanted));
  assert.equal(shapes.size,wanted.size);
  for (const [row,source] of shapes) {
    const {cut,base,lower,hood,checked,before,after}=levels[row];
    const b=byRow.get(row), original=source.vertices.slice();
    const model=seatedRoof(b,P,source,()=>-1.966);
    assert.ok(model && checked>=60 && before-after>=.75 && after<=.66);
    assert.equal(model.index,source.index);
    assert.equal(dimensions(model).base,base);
    const finish=roofFinishes(b,[1,1,1],model);
    if (row===11232) {
      assert.ok(finish.pitched[0]>finish.pitched[2]*2 && finish.flat[2]>finish.pitched[2]*2);
      assert.ok(finish.cover?.map.generateMipmaps);
      assert.equal(finish.cover,roofFinishes(b,[1,1,1],model).cover);
      assert.equal(roofFinishes(b,[1,1,1]).cover,undefined);
      const parts=houseBatch();
      assert.equal(roofDetails(b,parts,true,model).lights,5);
      assert.equal(parts.trim.filter(t=>t[9]===0x52646c && Math.abs(t[10])===.4).length,4);
    } else assert.equal(finish?.cover,undefined);
    if (row===14285) {
      const parts=houseBatch();
      assert.ok(!roofDetails(b,parts,true,source));
      assert.equal(roofDetails(b,parts,true,model).stacks,1);
      const [body,cap,,left,right]=parts.trim;
      near(body[3]-body[7]/2,31.8-model.lower);
      near(cap[3]+cap[7]/2,34.89-model.lower);
      assert.ok(left[10]>.5 && right[10]<-.5);
      for (const skirt of [left,right]) {
        const peak=skirt[3]-skirt[7]/2+.092+Math.abs(skirt[10])*skirt[6]/2;
        near(peak,33.6-model.lower);
      }
    }
    let count=0;
    for (let k=0;k<original.length;k+=3) {
      for (const i of [k,k+1]) assert.equal(model.vertices[i],original[i]);
      const z=original[k+2], upper=z>=base+cut;
      const porch=hood && !upper && z>=base+hood.source-.02;
      near(model.vertices[k+2],z-(upper ? lower : porch ? hood.source-hood.top : 0));
      if (upper) count++;
    }
    assert.ok(count>0 && count<original.length/3);
    const moved=original.slice(); moved[1]+=.21;
    const index=source.index.slice(); index[1]=index[0];
    assert.ok(!seatedRoof(b,P,{...source,vertices:moved}));
    assert.ok(!seatedRoof(b,P,{...source,index}));
    assert.ok(!seatedRoof(b,P,{...source,floor:base+.12}));
    assert.ok(!seatedRoof({...b,5:[]},P,source));
    if (match(b,P).spec) {
      assert.ok(match(b,P,true).spec.adjusted);
      assert.equal(match(b,P,false),undefined);
    }
    if (hood) {
      const flat=seatedRoof(b,P,source,()=>0);
      const i=original.findIndex((z,k)=>k%3===2 && Math.abs(z-base-hood.source)<.01);
      assert.ok(i>=0 && flat.vertices[i]-base>8.4);
      assert.ok(Math.abs(model.vertices[i]-base-hood.top)<.01);
    }
    assert.deepEqual(source.vertices,original);
  }
});

test("Photo studies retain their wall supports, thresholds and separate flights",async()=>{
  const {B,P,streets}=await localCity();
  const wanted=new Set([5955,5995,14050,14435,5493,5608,7403,7523,7642,
    5369,5403,8890,9733,11269,11318,5668,6225,6532,11876,12396,
    5960,8259,10160,15473,12225,12236,14145,8400,6543,15116,9427,11226,
    3987,11159,13297]);
  const solids=new Map(models(wanted));
  assert.equal(solids.size,wanted.size);
  const lots=new Map(B.map(b=>[b[4],b]));
  // The photo on this parcel faces 267 Norfolk. Keep it off the
  // rear building and retain that building's automatic treatment.
  assert.deepEqual(match(lots.get(5955),P).spec.addresses,[31381]);
  assert.ok(!match(lots.get(15880),P)?.spec);
  for (const [row,source] of solids) {
    const b=lots.get(row), {spec,paint}=match(b,P);
    const model=seatedRoof(b,P,source)??source;
    const panels=[];
    const {faces}=wallPlanes(model,dimensions(model),b[7]?.[2],b[8]?.[2],null,pts=>panels.push(pts));
    const original=structuredClone(faces), roof=structuredClone(panels);
    const style=frontageStyle(b,"wood",paint);
    let output;
    function draw(s,success,building=b,triangles=panels) {
      const batch=houseBatch();
      batch.at(17,f).box(1,1,1,1,1,1,0x987653);
      const made=drawStudy(building,faces,style,s,batch,streets,true,undefined,triangles);
      output=batch;
      assert.equal(!!made,success,"elevation "+row);
      assert.deepEqual(faces,original,"Changed original triangles "+row);
      assert.deepEqual(panels,roof,"Changed original roof "+row);
      if (!made) assert.deepEqual([batch.trim.length,batch.lamps.length,batch.panes.length,
        batch.footings.length,batch.trim[0][0]],[1,0,0,0,17],"Partial detail "+row);
      return made;
    }
    const made=draw(spec,true);
    const invalidTrim=output.trim.filter(t=>typeof t[9]!=="string" && !Number.isFinite(t[9]));
    assert.equal(invalidTrim.length,0,"Invalid trim paint on row "+row);
    if ([3987,11159,13297].includes(row)) {
      const walls=planes(faces), main=wallFrame(b,walls[spec.main],spec.bearing);
      assert.equal(match(b,P,true,source).spec,spec);
      assert.ok(!match(b,P,false,source));
      assert.ok(!match(b,P,true,{...source,index:source.index.slice(3)}));
      const {entrances,stair,walk,shell,relief,plates}=made;
      const sides=row===3987 ? [10,11,12] : row===13297 ? [22,23,24,25] :
        [90,91,92,93,94,95,96,97];
      for (const i of sides) {
        assert.ok(!shell.some(t=>t[2]===walls[i].reg));
        assert.ok(!relief.some(t=>t[2]===walls[i].reg));
      }
      assert.equal(neighborRange(spec),row===3987 ? 26 : 60);
      if (row===3987) {
        assert.deepEqual(entrances.map(e=>e.stair.mapped),[true,true]);
        const [{frame:a},{frame:b}]=entrances;
        near(a.u*b.u+a.v*b.v,-1);
        near(a.u*main.u+a.v*main.v,0);
        for (const {stair:s} of entrances) {
          assert.ok(s.width>=2.15 && s.width<2.5 && s.clear>=s.run && s.run>2.35);
        }
        assert.ok(!relief.some(t=>[walls[18].reg,walls[19].reg].includes(t[2])));
      } else {
        assert.equal(entrances.length,1);
        assert.equal(stair.mapped,row===11159);
        near(walk.x,stair.x);
        near(walk.run,stair.run);
        assert.ok(walk.width<stair.width);
        assert.equal(plates.size,row===11159 ? 11 : 3);
        for (const [tri,kept] of plates) {
          assert.equal(tri,kept);
          const [x,d]=local(main,...tri[0]);
          if (row===13297) assert.ok(Math.abs(tri[0][2]-12.11)<.001);
          else if (tri[0][2]>30) assert.ok(x< -5 && d< -10);
          else assert.ok(tri[0][2]>15 && d>-.02);
        }
      }
      if (row===11159) {
        // A mask starting at the spring instead of the crown would
        // hide the fan even though its recorded pane is still present.
        for (const x of [6.07,6.71]) {
          const y=21.04;
          assert.ok(output.panes.some(([,X,Y,h,,,w,t])=>{
            const [u,d]=local(main,X,Y);
            return Math.abs(x-u)<w/2 && Math.abs(y-h)<t/2 && Math.abs(d-.216)<.001;
          }));
          assert.ok(!output.trim.some(item=>{
            const [,X,Y,h,,,w,t,depth]=item, [u,d]=local(main,X,Y);
            if (d+depth/2<.216 || d-depth/2>.59) return false;
            const c=Math.cos(item.turn??0), s=Math.sin(item.turn??0);
            return Math.abs((x-u)*c+(y-h)*s)<w/2 && Math.abs((y-h)*c-(x-u)*s)<t/2;
          }),"Masked fanlight");
        }
        assert.equal([...made.finishes.values()].filter(t=>t[2]==="brick").length,8);
        assert.equal(output.footings.filter(t=>t[9]==="#815147" && t[7]>1).length,1);
      }
      if (row===13297) {
        const tops=shell.filter(t=>made.finishes.get(t[2])?.[2]==="cedar");
        assert.ok(tops.length && tops.every(t=>t[0].every(p=>p[2]>=21.55-.001)));
        const area=tris=>tris.reduce((sum,[[a,b,c]])=>{
          const [u,v,w]=[a,b,c].map(p=>[local(main,...p)[0],p[2]]);
          return sum+Math.abs((v[0]-u[0])*(w[1]-u[1])-(w[0]-u[0])*(v[1]-u[1]))/2;
        },0);
        const front=shell.filter(t=>t[2]===main.reg || tops.includes(t) &&
          t[0].every(p=>{
            const [x,d]=local(main,...p);
            return x>=-.005 && x<=main.width+.005 && Math.abs(d)<.005;
          }));
        near(area(front),area(main.tris));
        const detail=houseBatch();
        assert.ok(!roofDetails(b,detail,true,source));
        assert.equal(roofDetails(b,detail,true,model).lights,2);
      }
      if (plates) {
        const first=plates.keys().next().value;
        draw(spec,false,b,panels.filter(t=>t!==first));
        draw(spec,false,b,[...panels,structuredClone(first)]);
      }
      if (row!==13297) {
        const changed=Object.assign(Object.create(b),{entryFeatures:{...b.entryFeatures,steps:[]}});
        draw(spec,false,changed);
      }
    }
    if (row===9427 || row===11226) {
      const reservoir=row===9427, walls=planes(faces);
      assert.equal(neighborRange(spec),reservoir ? 60 : 26);
      assert.equal(match(b,P,true,source).spec,spec);
      assert.ok(!match(b,P,true,null));
      assert.ok(!match(b,P,true,{...source,index:source.index.slice(3)}));
      const edges=reservoir ? [38,39,40,41,42,43,44] : [18,19,20];
      for (const i of edges) {
        const {reg}=walls[i];
        const cut=reservoir ? reg.cut : spec.porch.cap;
        assert.ok(made.shell.filter(t=>t[2]===reg).every(([pts])=>
          pts.every(p=>p[2]>=cut-.04)),"Closed porch "+row+" wall "+i);
      }
      assert.equal(made.entrances.length,reservoir ? 2 : 1);
      for (const {stair} of made.entrances) assert.ok(stair.mapped && stair.flight.count>=4);
      const {frame,walk,stair}=made;
      near(walk.run,stair.run);
      assert.ok(Math.abs(walk.x-stair.x)+walk.width/2<stair.width/2);
      if (reservoir) {
        const second=made.entrances[1];
        const [,depth]=local(frame,second.frame.X,second.frame.Y);
        assert.ok(depth< -11.9 && depth> -12.3);
        assert.ok(stair.width>9.8 && second.stair.width<4.5);
      } else {
        assert.equal(made.finishes.get(walls[17].reg)[2],"boards");
      }
      const stacks=output.footings.filter(t=>t[9]==="#bf9283" && t[7]>1);
      assert.equal(stacks.length,reservoir ? 2 : 1);
      // At each corner the roof crosses the brickwork below the cap.
      for (const [,X,Y,z,u,v,w,h,d] of stacks) {
        const facets=panels.map(t=>t.map(([x,y,a])=>[...local({X,Y,u,v},x,y),a]));
        for (const dx of [-w/2,w/2]) for (const dz of [-d/2,d/2]) {
          const above=a=>facets.some(t=>depthUnder(t,dx-.001,dx+.001,a,dz-.001,dz+.001)<dz+.001);
          assert.ok(above(z-h/2) && !above(z+h/2),"Detached stack "+row);
        }
      }
      const changed=Object.assign(Object.create(b),{entryFeatures:{...b.entryFeatures,steps:[]}});
      draw(spec,false,changed);
    }
    if (row===15116) {
      const lights=output.panes.filter(p=>p.round);
      assert.equal(lights.length,1);
      const [,,,height,,,w,h]=lights[0];
      near(height,spec.floors[0]+5.35);
      near(w,h);
      assert.ok(height+h/2+.097<spec.floors[0]+6.97);
      assert.ok(output.trim.some(t=>t[6]>w && t[7]<h && t[9]==="#912b31" &&
        t[3]+t[7]/2>=height && t[3]-t[7]/2<height-h/2));
    }
    if (row===6543) {
      assert.equal(made.entrances.length,0);
      const {frame}=made, {perimeters}=streets;
      assert.equal(screenLines(frame,perimeters)?.length,2);
      assert.ok(!screenLines({...frame,X:frame.X+1},perimeters));
      for (const id of [3234,3292]) {
        const fences=perimeters.fences.filter(([key])=>key!==id);
        assert.ok(!screenLines(frame,{...perimeters,fences}));
      }
      const screens=output.trim.filter(t=>t[9]===0xc8ae91);
      assert.equal(screens.length,8);
      const arch=output.trim.filter(t=>t.turn && t[8]===.427);
      assert.equal(arch.length,24);
      const [X,Y]=point(frame,37.17,4.26);
      const gate={...frame,X,Y};
      const hedge=[...visibleRuns(perimeters,X,Y,25)].find(a=>a[4]===20214);
      const pad=perimeterRadius(...hedge.slice(4,7));
      assert.ok(!crosses(gate,hedge[7],2.16+pad,-.34-pad,.34+pad));
      const drive=streets.drives.find(([ring])=>insideRing(ring,...point(frame,47,5).map(v=>10*v)));
      assert.ok(drive);
      const lot=P[b[5][0][0]][8];
      for (const [,X,Y,,u,v,w] of [...screens,[,gate.X,gate.Y,,gate.u,gate.v,3.77]]) {
        const center={X,Y,u,v}, half=w/2+.28;
        const meets=poly=>poly.some(r=>crosses(center,r,half,-.32,.32,0,true));
        assert.ok(lot.some(poly=>insideRing(poly[0],X*10,Y*10) && !meets(poly)));
        assert.ok(!insideRing(drive[0],X*10,Y*10) && !meets(drive));
      }
      for (const bad of [{axis:2},{belt:10},{columns:[4,13,20,22]},{project:1.5}])
        draw({...spec,dana:{...spec.dana,...bad}},false);
      const detail=houseBatch();
      assert.ok(!roofDetails(b,detail,true,source));
      assert.ok(!roofDetails(b,detail,true,{...model,lower:model.lower+.15}));
      assert.equal(detail.trim.length,0);
      assert.equal(roofDetails(b,detail,true,model).lights,5);
      const curbs=detail.trim.filter(t=>t[9]===0x665f56);
      assert.equal(curbs.length,5);
      // Each corner of the sloped flashing should straddle the actual
      // illustrated surface, including the light on the opposite pitch.
      for (const [,X,Y,h,u,v,w,H,d,,a,c] of curbs) {
        const faces=panels.map(t=>t.map(([x,y,z])=>[...local({X,Y,u,v},x,y),z]));
        for (const dx of [-w/2,w/2]) for (const dz of [-d/2,d/2]) {
          const hit=z=>faces.some(t=>depthUnder(t,dx-.001,dx+.001,z,dz-.001,dz+.001)<dz+.001);
          const center=h+a*dx+c*dz;
          assert.ok(hit(center-H/2) && !hit(center+H/2));
        }
      }
    }
    if (spec.balconies) {
      // The pier and wall material uses true scale even on the short
      // returns and keeps the gap on the lobby axis open.
      assert.equal(made.boundary.courses.length,14*8);
      for (const [tri,uv] of made.boundary.courses) {
        for (let i=0;i<3;i++) {
          const j=(i+1)%3;
          near(Math.hypot(...tri[i].map((x,k)=>x-tri[j][k])),
            8*Math.hypot(...uv[i].map((x,k)=>x-uv[j][k])));
        }
      }
      const {height,deck}=spec.balconies, {plates}=made;
      const level=panels.filter(t=>t.every(p=>Math.abs(p[2]-height)<.027));
      assert.deepEqual([panels.length,level.length,plates.size],[73,17,12]);
      for (const [tri,lower] of plates) {
        assert.ok(level.includes(tri));
        assert.deepEqual(lower,tri.map(([x,y])=>[x,y,deck]));
      }
      // Three balcony fronts and their returns lose the old coping.
      // The five neighbouring roof triangles at this level retain it.
      const trim=p=>residentialRoofs(new Group()).building({...b,homeDetail:true},
        model,dimensions(model),47,style,p);
      const all=trim();
      assert.equal(all.coping,50);
      assert.deepEqual(trim(plates),{...all,coping:41});
      const first=plates.keys().next().value;
      for (const input of [null,[...panels,first],panels.filter(p=>p!==first),
        panels.map(p=>p===first ? [[p[0][0]+.07,...p[0].slice(1)],p[1],p[2]] : p)])
        draw(spec,false,b,input);
      draw(spec,true,b,panels.slice().reverse());
      draw({...spec,balconies:{height,deck:deck-.45}},false);
    }
    if (spec.bolton) {
      assert.equal(made.apron.length,4);
      assert.equal(made.caps.length,14);
      const {axis,inside,court,turn}=spec.bolton;
      const removed=new Set(turn.map(([i])=>planes(faces)[i].reg));
      assert.ok(made.shell.filter(t=>removed.has(t[2])).every(([pts])=>
        pts.every(p=>p[2]>spec.bolton.tower-2.43)));
      for (const point of made.caps.flat()) assert.ok(point.every(Number.isFinite));
      const at=([,x,y])=>local(made.frame,x,y);
      // No horizontal trim may run across the stair light in the
      // centre of the court, even on the wall between storeys.
      const lights=output.panes.filter(p=>Math.abs(at(p)[1]-.171)<.005 &&
        Math.abs(at(p)[0]-made.frame.width/2)<.02);
      assert.equal(lights.length,3);
      for (const p of lights) for (const t of output.trim) {
        const [x,d]=at(t);
        if (d+t[8]/2<.172 || t[6]<made.frame.width/2 || Math.abs(x-at(p)[0])>.08) continue;
        assert.ok(Math.abs(t[3]-p[3])>=(t[7]+p[7])/2-.002,"Blocked court light "+row);
      }
      for (const bad of [{axis:axis+1},{court:[court[1],court[0]]},
        {inside:[[0,0],...inside.slice(1)]},{turn:[turn[1],...turn.slice(1)]}])
        draw({...spec,bolton:{...spec.bolton,...bad}},false);
    }
    if (row===8400) {
      const {frame,walk,stair}=made;
      const {x,run,width}=walk;
      const lines=[...visibleRuns(streets.perimeters,frame.X,frame.Y,90)];
      const path=(barriers,edge=spec.garden.edge,next)=>approach(streets,P[b[5][0][0]],barriers,
        made.shell,frame,x,run,width,next,{...walk,garden:{edge}});
      const pts=path(lines);
      const offsets=pts.map(p=>local(frame,...p));
      const floor=paths(streets,P,new Group(),{w:5,h:5,mat:new MeshBasicMaterial()},frame.X,frame.Y,180);
      floor.add(b,made.shell,null,made);
      const {pavingType,position}=floor.finish().geometry.attributes;
      assert.equal(pavingType.count,position.count);
      assert.deepEqual(Array.from(pavingType.array),[2,1,2,1,2].flatMap(key=>[key,key,key,key]));
      for (const i of [10468,10469]) assert.ok(lines.some(a=>a[4]===i));
      assert.ok(offsets[2][1]>49 && offsets[2][1]<51 && offsets[3][1]<offsets[2][1]);
      const at=(x,z)=>point(frame,x,z).map(v=>Math.round(v*10));
      const fence=[...at(0,43),...at(22,43)];
      assert.ok(!path([...lines,[frame.X+28,frame.X+51,frame.Y-5,frame.Y+24,-1,"FENCE",0,fence]]));
      assert.ok(!path(lines,[1,2,3,4]));
      assert.ok(!path(lines,undefined,{hit:(_f,_l,_r,_h,_d,end)=>end>48}));
      assert.ok(Math.abs(stair.x-spec.arch.x)+stair.width/2<4.32-.77);
      assert.equal(output.trim.filter(t=>t.shaft && t[7]>3).length,2);
      for (const bad of [{x:2},{rise:6.25},{depth:9},{radius:4}])
        draw({...spec,arch:{...spec.arch,...bad}},false);
    }
    if (row===8259) {
      assert.equal(made.caps.length,4);
      assert.equal(output.trim.filter(t=>t.round).length,4);
      assert.equal(output.panes.filter(t=>t.round).length,0);
      for (const bad of [{hoodRise:.4},{ridge:9},{ridge:0}])
        draw({...spec,entry:{...spec.entry,...bad}},false);
    }
    if (row===9733) assert.equal(made.caps.length,3);
    if (row===5960) {
      assert.ok(!made.entrances.length && made.walk.width>8);
      for (const bad of [{hood:[24,25,23]},{x:27},{rails:[11,10,23,35]}])
        draw({...spec,lobby:{...spec.lobby,...bad}},false);
    }
    if (row===10160) assert.equal(made.entrances.length,0);
    if (row===15473) {
      for (const bad of [{depth:4.72},{left:14},{right:7}])
        draw({...spec,unionHouse:{...spec.unionHouse,...bad}},false);
      const path=[32988,-48827,32918,-48923,32845,-48863,32536,-48619,31913,-48143];
      const fallback=()=>null;
      const gate=(group,loaded=true,owner)=>houseOpenings(group,P,()=>loaded,owner,fallback);
      for (const other of [gate([]),gate([b],false),gate([b],true,new Set([row])),
        gate([Object.assign(Object.create(b),{0:"another building"})])])
        assert.equal(other,fallback);
      const split=gate([b]), pieces=split(13908,"FENCE",path);
      assert.deepEqual(pieces,made.walk.gate(13908,"FENCE",path));
      assert.deepEqual(pieces[0].slice(0,-2),path.slice(0,-2));
      assert.deepEqual(pieces[1].slice(2),path.slice(-2));
      const gap=Math.hypot(pieces[1][0]-pieces[0].at(-2),pieces[1][1]-pieces[0].at(-1))/10;
      assert.ok(gap>made.walk.width && gap<8.6);
      assert.equal(split(13908,"WALL",path),null);
      assert.equal(split(13908,"FENCE",[32989,...path.slice(1)]),null);
      assert.equal(split(13907,"FENCE",path),null);
    }
    if (spec.entry?.underHood) {
      const ids=spec.entry.underHood, [front,l,r]=ids, walls=planes(faces);
      for (const i of ids) {
        assert.ok(!made.shell.some(t=>t[2]===walls[i].reg));
        assert.ok(!made.relief.some(t=>t[2]===walls[i].reg));
      }
      assert.ok(supported(made.frame,spec.entry.x,spec.entry.doorWidth,
        spec.floors[0]+.023,spec.entry.hoodHeight-.35));
      for (const underHood of [[front,r,l],[front,l,l],[spec.main,l,r],[front,999,r],true])
        draw({...spec,entry:{...spec.entry,underHood}},false);
    }
    if (row===7523) {
      const [main,side]=made.entrances.map(e=>e.frame);
      assert.ok(Math.abs(main.u*side.u+main.v*side.v)<.015);
      const entry=spec.moreEntries[0];
      for (const bad of [{wall:99},{bearing:spec.bearing}])
        draw({...spec,moreEntries:[{...entry,...bad}]},false);
    }
    if (row===5608) {
      const [low,high]=spec.bays;
      assert.equal(made.caps.length,8);
      // The upper brackets must clear the lower roof. Keep adjacent
      // upper and lower studies atomic if that gap disappears.
      for (const bad of [{bottom:low.top+1.3},{brackets:[12]},{face:high.width+.1}])
        draw({...spec,bays:[low,{...high,...bad}]},false);
    }
    if (row===5369) {
      assert.ok(output.trim.some(t=>t.shaft));
      draw({...spec,porch:{...spec.porch,shared:[]}},false);
    }
    if (row===5403 || row===6225) {
      const height=spec.floors[1];
      // Identify the actual door surround, not a nearby pane at
      // roughly the same height as the threshold.
      const upper=output.trim.filter(t=>t[7]===7.38 && t[8]===.23 && t[3]>height);
      assert.equal(upper.length,1);
      near(upper[0][3]-7.38/2+.06,made.frame.reg.cut);
      draw({...spec,floors:[spec.floors[0],height-.24]},false);
      const off=row===5403 ? {balcony:[.1,.13,14]} : {roofDoor:-1};
      draw({...spec,porch:{...spec.porch,...off}},false);
      if (row===6225) {
        assert.equal(made.caps.length,2);
        draw({...spec,porch:{...spec.porch,piers:[[1,1.6]]}},false);
      }
    }
    if (row===9733) {
      assert.equal(made.caps.length,3);
      draw({...spec,entry:{...spec.entry,projection:.88}},false);
    }
    if (row===11318) {
      draw({...spec,entry:{...spec.entry,screen:[4,9]}},false);
    }
    if (row===5668) {
      assert.equal(made.entrances.length,1);
      assert.equal(output.trim.filter(t=>t[7]===7.38 && t[8]===.23).length,1);
    }
    if (row===6532) {
      assert.equal(made.entrances.length,2);
      for (const {stair,frame} of made.entrances) {
        assert.ok(stair.mapped);
        // Look across the clear opening at handrail height.
        for (const [,x,y,h,,,w,,d] of output.trim) {
          const [along,depth]=local(frame,x,y);
          if (Math.abs(depth+.265)>.05 || Math.abs(h-spec.floors[0]-2.81)>.1 || d!==.249) continue;
          assert.ok(Math.abs(along-stair.x)>=(w+stair.width)/2-.001);
        }
      }
      for (const bad of [{secondSteps:spec.porch.steps},{backEave:15},{notch:1}])
        draw({...spec,porch:{...spec.porch,...bad}},false);
    }
    if (row===12396) {
      const {frame}=made;
      const edge=made.shell.filter(([, ,reg])=>reg===frame.reg)
        .flatMap(([pts])=>pts).filter(p=>p[2]<spec.porch.cap-.05);
      assert.ok(edge.length && edge.every(([x,y])=>local(frame,x,y)[0]<.001));
      draw({...spec,porch:{...spec.porch,partial:8.94}},false);
    }
    if (row===11876) {
      const main=planes(faces)[spec.main].reg;
      assert.ok(made.stair.mapped);
      assert.ok(Math.abs(main.nx*made.frame.u+main.ny*made.frame.v)<.06);
      const changed=Object.assign(Object.create(b),{entryFeatures:{...b.entryFeatures,decks:[]}});
      draw(spec,false,changed);
    }
  }
});

test("An inner wall needs continuous exterior backing before its trim is hidden",()=>{
  const a={...f,width:15,reg:{lo:0,cut:21}};
  const bottom=[[0,0,0],[15,0,0],[0,0,21]],top=[[15,0,21],[0,0,21],[15,0,0]];
  const b={...a,Y:-.16,start:0,sign:-1,tris:[[bottom,[0,15,0]],[top,[15,0,15]]]};
  assert.ok(behindWall(a,b));
  assert.ok(!behindWall(b,a));
  for (const change of [{Y:1},{Y:0},{Y:-1.2},{u:.009,v:-Math.sqrt(1-.009**2),Y:-.08},
    {X:-1},{width:12},{reg:{lo:8,cut:21}},{reg:{lo:0,cut:24}},{tris:b.tris.slice(0,1)}])
    assert.ok(!behindWall(a,{...b,...change}));
});

test("A sloping edge can mask the middle of a pane without covering either jamb",()=>{
  const tri=[[-.9,.54,1],[.9,.54,1],[0,.42,6]];
  near(obstructionTop(tri,1.24,2.8,7),6);
  near(obstructionTop(tri,.4,1,3),3);
  for (const offset of [-1,1.6]) {
    assert.equal(obstructionTop(tri.map(([x,,z])=>[x,offset,z]),1,1,6),-Infinity);
  }
  assert.equal(obstructionTop(tri,1,6,9),-Infinity);
  const crossing=[[-1,-.6,2],[-1,-.6,8],[1,1.8,2]];
  assert.ok(obstructionTop(crossing,.85,2,8)>4);
});

test("A sill can rise above a shallow obstruction without moving the lintel",()=>{
  const glass=[], trim=[];
  const part=(z,h)=>[1,7,4,z,1,0,3,h,.12,0,[6,9,2,0],[0,z-1,3,h]];
  const a=part(4.5,3), b=part(7.5,3), head=part(9.5,1), sill=part(2.72,.56);
  const parts=[[glass,a],[glass,b],[trim,head],[trim,sill]];
  const orig=structuredClone([a,b,head,sill]);
  assert.ok(!raiseSill(parts,glass,3,9,7.18));
  assert.deepEqual([a,b,head,sill],orig);
  assert.ok(raiseSill(parts,glass,3,9,4.6));
  near(a[3]-a[7]/2,4.6);
  near(a[3]+a[7]/2,b[3]-b[7]/2);
  near(b[3]+b[7]/2,9);
  for (const t of [a,b]) {
    near(t[11][1],t[3]-1);
    near(t[11][3],t[7]);
  }
  near(sill[3]+sill[7]/2,4.6);
  near(head[3],9.5);
});

test("A missing tile, another mesh or a changed property link retires the mask",()=>{
  const row=9066, [model]=Array.from(models(new Set([row])),([,m])=>m);
  const [, [id,date,places]]=overlaps[row];
  const lots=[], house=[id,35,"BLDG",[],row,places.map(([i,,,pct])=>[i,pct]),[date]];
  for (const [i,lot,parcel] of places) lots[i]=[0,lot,parcel];
  const source=structuredClone(model);
  assert.ok(windowMask(house,lots,model,[]));
  assert.deepEqual(model,source);
  assert.ok(!windowMask(house,lots,null,[]));
  assert.ok(!windowMask(house,lots,{...model,index:model.index.slice(3)},[]));
  assert.ok(!windowMask(house,lots,{...model,vertices:model.vertices.slice(3)},[]));
  lots[places[0][0]][2]="F_other";
  assert.ok(!windowMask(house,lots,model,[]));
});

// Project one pane onto the other and check depth over the common
// interval. Parallel sets of sashes can interleave without sharing
// centres. Include windows added by the ordinary relief renderer.
function doubled(a,b) {
  const [u,v]=a.n, [l,m]=b.n;
  if (u*l+v*m<.998) return false;
  const dy=Math.min(a.h+a.H/2,b.h+b.H/2)-Math.max(a.h-a.H/2,b.h-b.H/2);
  if (dy<.15) return false;
  const x=b.xy[0]-a.xy[0], y=b.xy[1]-a.xy[1];
  const t=y*u-x*v, d=x*u+y*v;
  const left=Math.max(-b.w/2,-a.w/2-t), right=Math.min(b.w/2,a.w/2-t);
  if ((right-left)*dy<.08*Math.min(a.w*a.H,b.w*b.H)) return false;
  const start=d+left*(l*v-m*u), end=d+right*(l*v-m*u);
  return start*end<=0 || Math.min(Math.abs(start),Math.abs(end))<.75;
}

test("Photo review reports the checked near panes once in Walk feet",async()=>{
  const paneRows=new Map([6225,11876,...Object.keys(overlaps).map(Number)].map(n=>[n,[]]));
  const result=await inspect({paneRows});
  assert.equal(result.length,paneRows.size);
  for (const {row,openingChecks,panes} of result) {
    const emitted=paneRows.get(row);
    assert.equal(emitted.length,openingChecks);
    assert.ok(openingChecks>=panes && openingChecks>0);
    if (overlaps[row]) {
      if (studies[row]) assert.equal(studies[row].mesh,overlaps[row][0]);
      for (let i=0;i<emitted.length;i++) for (let j=0;j<i;j++)
        assert.ok(!doubled(emitted[i],emitted[j]),"Overlapping windows "+row+" "+i+" "+j);
    } else assert.ok(panes>0);
    for (const {row:id,xy,n,h,w,H} of emitted) {
      assert.equal(id,row);
      near(Math.hypot(...n),1);
      assert.ok(w>0 && H>0 && [h,...xy].every(Number.isFinite));
    }
  }
  const {sides,windows}=result.find(b=>b.row===9066);
  assert.deepEqual([sides,windows],[2,20]);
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

test("Distant carpentry can be culled without changing paint, placement or picking", () => {
  function draw(cellSize) {
    const batch = houseBatch(cellSize);
    const parent = new Group(), solid = { mat: new MeshBasicMaterial() };
    for (let i = 0; i < 1024; i++) {
      // Alternate sides, crossing a negative cell boundary with a sloped panel.
      const p = batch.at(1000 + i, { X: i % 2 ? -201 : 201, Y: 22, u: 1, v: 0 });
      p.box(i % 20, i % 13, 0, 2, 1, .5, i % 3 ? 0x886544 : 0xc1aca0, i % 5 / 4, .1, true);
      if (i < 2) {
        p.lamp(2, 9, .6, .3, .8, .2);
        p.halfStep(4, 0, 0, 8, 1, 4, 0x928871);
      }
    }
    Array.from(batch.flush(parent, { solid }));
    const items = [], panels = [];
    for (const m of parent.children) {
      if (m.name === "House carpentry" && m.geometry.attributes.position.count === 24) panels.push(m);
      assert.equal(m.userData.instances.length, m.count);
      assert.equal(m.receiveShadow, true);
      for (let j = 0; j < m.count; j++) {
        items.push([m.userData.instances[j], m.name, m.castShadow, m.geometry.index.count,
          ...m.instanceMatrix.array.subarray(16*j, 16*j+16), ...m.instanceColor.array.subarray(3*j, 3*j+3)]);
      }
    }
    items.sort((a, b) => a[0]-b[0] || a[3]-b[3]);
    return { items, panels, meshes: parent.children.length };
  }
  const single = draw(), cells = draw(200);
  assert.deepEqual(cells.items, single.items);
  assert.equal(single.panels.length, 1);
  assert.equal(cells.panels.length, 2);
  assert.equal(cells.meshes, single.meshes + 1);
  const [left, right] = cells.panels.map(mesh => mesh.geometry);
  assert.notEqual(left, right);
  assert.equal(left.attributes.position, right.attributes.position);
});
