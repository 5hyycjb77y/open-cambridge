import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Group,MeshBasicMaterial,Vector3 } from "three";
import { localCity } from "./homes/select.mjs";
import { models } from "./homes/check.mjs";
import { match, drawStudy } from "./homes/index.mjs";
import { houseBatch } from "./homes/batch.mjs";
import { seatedRoof, signature } from "./homes/roof-levels.mjs";
import { neighbors } from "./homes/neighbors.mjs";
import { dimensions, wallPlanes } from "./building-geometry.mjs";
import { frontageStyle } from "./frontage.js";
import { homePalette } from "./residential-finish.mjs";
import { createTerrain, buildingSite } from "./terrain.js";
import { gunzipSync } from "node:zlib";
import { coachPoint,stablePoint,high,south,north,lantern,crest,crossing } from "./homes/elmwood-shell.mjs";
import { elmwoodTrees } from "./homes/elmwood-trees.mjs";
import { elmwoodGarden } from "./homes/elmwood-garden.mjs";
import { paths } from "./homes/paths.mjs";
import { perimeterRadius } from "./homes/streets.mjs";
import { point,local as atWall } from "./homes/frame.mjs";
import { insideRing } from "./entry.js";
import { visibleRuns } from "./perimeters.js";
import { treeShapes } from "./tree-mesh.mjs";
import { generateTrees } from "./green.js";
import readings from "./homes/evidence/elmwood.json" with {type:"json"};

const {B,P,streets,water}=await localCity();
const terrain=createTerrain(JSON.parse(readFileSync("data/terrain.json")),water);
terrain.enabled=true;
const rows=[8045,8086], at=new Map(B.map(b=>[b[4],b]));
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

test("Elmwood keeps the main house separate and the garage unaddressed",()=>{
  assert.equal(P[719].main[4],7965);
  assert.equal(match(at.get(7965),P)?.spec,undefined);
  for (const row of rows) {
    const b=at.get(row), original=city.get(row), model=adjusted.get(row);
    const {spec,source}=match(b,P,true,original);
    assert.deepEqual(spec.addresses,row===8045 ? undefined : [32112]);
    assert.ok(source.url.endsWith("/"+readings[row].photos[0].item));
    assert.match(source.note,row===8045 ? /garage.*cupola/ : /33-A.*stable.*balcony/);
    assert.equal(b[0],readings[row].id);
    assert.equal(signature(original),spec.mesh);
    assert.equal(original.floor,model.floor);
    assert.notEqual(original.vertices,model.vertices);
    assert.equal(match(b,P,false,original),undefined);
    assert.equal(match(b,P,true,null),undefined);
    const vertices=original.vertices.slice(), index=original.index.slice();
    vertices[2]+=.02;
    index[1]=index[0];
    for (const replacement of [{vertices},{index}]) {
      const tile={...original,...replacement};
      assert.equal(match(b,P,true,tile),undefined);
      assert.equal(seatedRoof(b,P,tile),undefined);
    }
    for (const fields of [{0:"other"},{business:true},{5:[[719,99]]}])
      assert.equal(match(Object.assign(Object.create(b),fields),P,true,original),undefined);
    for (const fields of [{main:at.get(8045)},{2:"another lot"}]) {
      const lots=P.slice();
      lots[719]=Object.assign(Object.create(P[719]),fields);
      assert.equal(match(b,lots,true,original),undefined);
      if (row===8045) assert.equal(seatedRoof(b,lots,original),undefined);
    }
  }
});

function roof(row,x,y,limit=Infinity) {
  const [u,v]=(row===8045 ? coachPoint : stablePoint)(x,y);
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

test("Crossed pitches meet at the garage and the stable retains its earlier survey",()=>{
  for (const y of [1,5,10,crossing,21,28,30]) {
    for (const x of [1,7,10.5,16,crest,28,32,34,41]) {
      const wing=x<crest ? south : north;
      const z=x<10 || x>32.28 ? wing(x,y) : Math.max(wing(x,y),high(x,y));
      close(roof(8045,x,y,27.5),z);
    }
  }
  for (const x of [18.5,19.5,21.17,22,23.8])
    for (const y of [12.56,15,17.85]) close(roof(8045,x,y),lantern(x));
  const old=city.get(8086), retained=adjusted.get(8086);
  assert.equal(retained.index,old.index);
  assert.equal(retained.lower,2.03);
  for (const [i,z] of old.vertices.entries())
    close(retained.vertices[i],i%3===2 && z>=29.258806228637695+8 ? z-2.03 : z);
});

test("Both buildings keep the same windows at both levels and clear the neighbors",()=>{
  for (const row of rows) {
    const {building,batch,study}=draw(row), coarse=draw(row,false);
    assert.deepEqual(coarse.batch.panes,batch.panes);
    assert.deepEqual(study.entrances,[]);
    assert.deepEqual(coarse.study.entrances,[]);
    assert.equal(batch.panes.length,row===8045 ? 11 : 17);
    for (const shapes of [city,adjusted]) {
      const next=neighbors(group,shapes,grade)(building,66);
      for (const [,X,Y,z,u,v,w,h] of batch.panes)
        assert.ok(!next.hit({X,Y,u,v},-w/2-.24,w/2+.24,z-h/2-.23,-.31,.4));
    }
  }
});

// Local x follows the front towards the north. Local y runs into the
// wall. Keep the complete photo coordinates, including the wider view.
function local(row) {
  const point=row===8045 ? coachPoint : stablePoint;
  const [ox,oy]=point(0,0),[ex,ey]=point(0,1);
  return (X,Y,z)=>[(X-ox)*(ey-oy)-(Y-oy)*(ex-ox),
    (X-ox)*(ex-ox)+(Y-oy)*(ey-oy),z];
}

test("Reproject the clear lights and two half-round fanlights in three archival views",()=>{
  const used=new Set(), groups=new Set();
  let comparisons=0;
  for (const row of rows) {
    const {batch}=draw(row), record=readings[row], fromWorld=local(row);
    for (const {item,camera,size:[w,h],marks,openings} of record.photos) {
      const rotation=new Vector3(...camera.slice(0,3)),angle=rotation.length();
      rotation.normalize();
      const [a,b,c,f]=camera.slice(3);
      const project=(x,y,z)=>{
        const p=new Vector3(x-a,y-b,z-c).applyAxisAngle(rotation,angle);
        assert.ok(p.z>0);
        return [w/2+f*p.x/p.z,h/2+f*p.y/p.z];
      };
      for (const [x,y,...point] of marks) {
        const [u,v]=project(...point);
        assert.ok(Math.hypot(u-x,v-y)<({171067:10.6,171066:12.4,171103:4.4})[item]);
      }
      for (const [name,[l,t,r,d]] of Object.entries(openings)) {
        const [first,count]=record.groups[name],xs=[],ys=[];
        groups.add(row+name);
        for (let i=first;i<first+count;i++) {
          const [,X,Y,z,u,v,width,height]=batch.panes[i];
          used.add(row+"-"+i);
          const mark=(x,h)=>{
            const [px,py]=project(...fromWorld(X-v*x,Y+u*x,h));
            xs.push(px);ys.push(py);
          };
          if (name==="fan") {
            for (let j=0;j<=16;j++) {
              const s=j*Math.PI/16;
              mark(width/2*Math.cos(s),z-height/2+height*Math.sin(s));
            }
          } else for (const s of [-1,1]) for (const j of [-1,1])
            mark(s*width/2,z+j*height/2);
        }
        const dx=(Math.min(...xs)+Math.max(...xs)-l-r)/2;
        const dy=(Math.min(...ys)+Math.max(...ys)-t-d)/2;
        // Keep the clear 1964 sighting, including the small light that
        // would otherwise run off its wall. The leaf-on view disagrees
        // at the left link and along the narrower City north wing.
        const limit=item===171103 ? {link:23,small:14,north:11.5,far:17}[name] :
          item===171066 && name==="small" ? 16.5 : null;
        assert.ok(Math.hypot(dx,dy)<(limit ?? 6),item+" "+name+" "+dx+","+dy);
        comparisons++;
      }
    }
  }
  assert.equal(comparisons,22);
  assert.equal(groups.size,16);
  assert.equal(used.size,28);
});

const saved=name=>JSON.parse(gunzipSync(readFileSync("walk/tree-"+name+".json.gz")));
const inv=saved("inventory"), shapes=saved("shapes");
const shape=treeShapes(inv,shapes), fitted=elmwoodTrees(inv,shape);

test("Garden drawings are limited to three exact inventory and survey matches",()=>{
  const changed=[];
  for (let i=0;i<inv.records.length;i++)
    if (shape(i)?.row!==fitted(i)?.row) changed.push(i);
  assert.deepEqual(changed,[27886,27889,27916]);
  assert.equal(elmwoodTrees({...inv,sha256:"new"},shape),shape);
  for (const i of changed) {
    const records=inv.records.slice();
    records[i]=records[i].slice();
    records[i][0]++;
    assert.deepEqual(elmwoodTrees({...inv,records},shape)(i),shape(i));
    for (const override of [{row:[25,14,6]},{near:[4,4,4]}]) {
      const altered=j=>j===i ? {...shape(j),...override} : shape(j);
      assert.deepEqual(elmwoodTrees(inv,altered)(i),altered(i));
    }
  }
  assert.deepEqual(shape(27886).row,[25,12,6]);
  assert.deepEqual(shape(27916).row,[25,12,6]);
  assert.equal(shape(27889).row[2],11);
});

function tree(i,level,src=fitted(i)) {
  const [x,y]=inv.records[i];
  return generateTrees({Vector3},[[x/10,-y/10,11,level===2,"",i,src,level]],0,true,true);
}

test("The estimated lean moves bark and foliage together above a fixed root",()=>{
  const src=fitted(27886), [east,north,rise]=src.lean;
  const start=tree(27886,0,{...src,lean:null}), end=tree(27886,0);
  for (const key of ["wood","leaves"]) {
    const a=start[key].pos,b=end[key].pos;
    assert.ok(a.length && a.length===b.length);
    for (let k=0;k<a.length;k+=3) {
      const t=Math.min(1,Math.max(0,a[k+1]/rise));
      // Positions are packed as floats at a world offset of 7,165 ft.
      close(b[k],a[k]+east*t,.00051);
      close(b[k+1],a[k+1]);
      close(b[k+2],a[k+2]-north*t,.0001);
    }
  }
});

// Clip the large distant cards as well. A triangle can cross a rake
// even when none of its three vertices lie over the roof.
function clipped(p,dist) {
  const q=[];
  for (let k=0;k<p.length;k++) {
    const a=p[k], b=p[(k+1)%p.length], u=dist(a), v=dist(b);
    if (u>=0) q.push(a);
    if (u*v<0) q.push(a.map((x,i)=>x+u*(b[i]-x)/(u-v)));
  }
  return q;
}

test("Wood and leaf triangles clear the eaves, siding and balcony at all three distances",()=>{
  for (const [i,row] of [[27916,8045],[27886,8086],[27889,8086]]) {
    const [e,n]=inv.records[i], base=grade(at.get(row),e/10,n/10), axes=local(row);
    for (const level of [0,1,2]) {
      const {wood,leaves}=tree(i,level);
      for (const {pos,ix} of [wood,leaves]) {
        const v=[];
        for (let k=0;k<pos.length;k+=3) {
          const p=axes(pos[k],-pos[k+2],pos[k+1]+base);
          if (i===27916) assert.ok(p[1]<-.74);
          if (i===27886) assert.ok(p[0]<.42 && p[1]>1 && p[1]<21 && p[2]<9.8);
          v.push(p);
        }
        if (i!==27889) continue;
        for (let j=0;j<ix.length;j+=3) {
          const p=[v[ix[j]],v[ix[j+1]],v[ix[j+2]]];
          const front=clipped(p,([,y])=>y+.54);
          assert.ok(front.every(([,,z])=>z>13.4));
          let high=clipped(front,([x])=>41.35-x);
          for (const s of [-1,1]) high=clipped(high,([x,,z])=>20.3-z+s*.55*(x-31.09));
          assert.equal(high.length,0);
          assert.ok(clipped(p,([,y])=>y+3.2).every(([,,z])=>z>9.2));
        }
      }
    }
  }
});

test("Both recessed garage bays meet the mapped drive on a sloped sill",()=>{
  const {building,study}=draw(8045), {threshold,frame,gardenWalk}=study;
  assert.equal(threshold.length,4);
  const drive=streets.drives[7527][0],ring=threshold.flat().map(x=>x*10);
  for (const x of [10.88,14,19.27,21.42,25.65,29.82])
    for (const y of [-.02,.82]) assert.ok(insideRing(ring,...coachPoint(x,y).map(x=>x*10)));
  for (const x of [12.54,15,19.2,21.7,25,29.71]) {
    const y=-.524+.0185*(x-12.44), p=coachPoint(x,y).map(x=>x*10);
    assert.ok(insideRing(drive,...p) && insideRing(ring,...p));
  }
  const floor=paths(streets,P,new Group(),{w:5,h:5,mat:new MeshBasicMaterial()},frame.X,frame.Y,180);
  floor.add(building,study.shell,null,study);
  const slab=floor.finish();
  assert.equal(slab.name,"Illustrated house walks");
  const {position,pavingType}=slab.geometry.attributes;
  assert.equal(position.count,pavingType.count);
  // Each inner square belongs to the surfaces on both its sides.
  const [path,border,bed]=gardenWalk;
  assert.equal(position.count,threshold.length+path.length+2*(border.length+bed.length));
  assert.deepEqual(new Set(pavingType.array),new Set([1,2,4]));
  for (let i=0;i<position.count;i++) close(position.getY(i),i<4 ? .314 : .356);
  const drives=streets.drives.slice(), fences=streets.perimeters.fences.slice();
  drives[7527]=[drive.slice()];
  drives[7527][0][84]++;
  assert.equal(elmwoodGarden({...streets,drives},frame),undefined);
  fences[22182]=[22195,"HEDGE",0,[-72035,-8613,-72007,-8550]];
  assert.deepEqual(elmwoodGarden({...streets,perimeters:{...streets.perimeters,fences}},frame),{threshold});
});

test("The brick crossing clears the mapped hedges and the two neighboring buildings",()=>{
  const {building,study}=draw(8045), {frame:f,shrubs,gardenWalk:[walk]}=study;
  assert.deepEqual(draw(8045,false).study.shrubs,shrubs);
  assert.equal(draw(8086).study.gardenWalk,undefined);
  const near=neighbors(group,adjusted,grade)(building,82);
  const barriers=[...visibleRuns(streets.perimeters,f.X,f.Y,75)];
  const inside=([x,y])=>P[719][8].some(([r,...holes])=>
    insideRing(r,x*10,y*10) && !holes.some(h=>insideRing(h,x*10,y*10)));
  for (const [x,d,w] of shrubs) {
    assert.ok(inside(point(f,x,d)));
    assert.ok(!near.hit(f,x-w/2,x+w/2,.12,d-w/2,d+w/2));
  }
  for (let j=0;j<walk.length;j++) {
    const [x,y]=walk[j], [a,b]=walk[(j+1)%walk.length];
    // Sample at most 0.08 ft apart and add the maximum half interval.
    const n=Math.ceil(Math.hypot(a-x,b-y)/.08);
    for (let k=0;k<=n;k++) {
      const u=x+(a-x)*k/n, v=y+(b-y)*k/n;
      assert.ok(inside([u,v]));
      const [l,d]=atWall(f,u,v);
      assert.ok(!near.hit(f,l-.05,l+.05,.12,d-.05,d+.05));
      for (const [,,,,id,kind,width,r] of barriers) {
        const pad=perimeterRadius(id,kind,width)+.04;
        for (let i=2;i<r.length;i+=2) {
          const dx=(r[i]-r[i-2])/10,dy=(r[i+1]-r[i-1])/10;
          const X=u-r[i-2]/10,Y=v-r[i-1]/10;
          const t=Math.max(0,Math.min(1,(X*dx+Y*dy)/(dx*dx+dy*dy||1)));
          assert.ok(Math.hypot(X-t*dx,Y-t*dy)>pad,"Crosses "+kind+" "+id);
        }
      }
    }
  }
});

test("The stable thresholds clear Walk's sloping lawn without inventing a drive",()=>{
  const {batch,building}=draw(8086);
  for (const [x,y,width,depth] of [[43.36,0,4.7,.759],[55.36,.66,3.12,.59]]) {
    const sill=batch.trim.find(t=>t[6]===width && t[8]===depth+.04);
    const top=sill[3]+sill[7]/2;
    for (let i=-20;i<=20;i++) for (let j=0;j<=10;j++) {
      const grass=.31+grade(building,...stablePoint(x+width*i/40,y+depth*j/10));
      assert.ok(top>grass+.053 && top<grass+.18);
    }
  }
});
