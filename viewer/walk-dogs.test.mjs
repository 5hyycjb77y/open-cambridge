import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { defaultLook, readCharacter, writeCharacter, randomLook, dogOptions, loadWalker, saveWalker } from "./walker.mjs";
import { walkerForm } from "./walker-panel.mjs";
import { dogModel } from "./dog-model.mjs";
import { dogFor, walkerShare, companionAt, dogs } from "./walk-dogs.mjs";
import { figureBatch, streetPose, streetsideLife } from "./streetside-life.mjs";
import tracks from "../walk/streetside-life.json" with { type: "json" };

test("the wardrobe preserves old links, stores companions and leaves a first visit dog-free",()=>{
  const old = "2.3.0.1.1.4.0.1.0.0.0.1.8";
  assert.equal(writeCharacter(defaultLook),old);
  assert.deepEqual(readCharacter(old + ".0"),defaultLook);
  assert.deepEqual(readCharacter(old),defaultLook);
  assert.equal(randomLook().dog,"none");
  let saved;
  const storage=()=>({ getItem:()=>saved, setItem:(_,v)=>{saved=v;} });
  for (const [dog] of dogOptions) {
    const look={...defaultLook,dog};
    assert.deepEqual(readCharacter(writeCharacter(look)),look);
    saveWalker(storage,{view:"third",look});
    assert.deepEqual(loadWalker(storage).look,look);
    assert.ok(walkerForm(look).includes('name="dog" value="'+dog+'" checked'));
  }
});

test("Badger keeps the white bib, belly, right sock and teal collar in both meshes",()=>{
  assert.equal(writeCharacter({...defaultLook,dog:"pitbull"}),writeCharacter(defaultLook)+".5");
  assert.equal(writeCharacter({...defaultLook,dog:"corgi"}),writeCharacter(defaultLook)+".4");
  for(const close of [false,true]) {
    const {geometry:g}=dogModel("pitbull",close);
    const {position:p,color:c}=g.attributes;
    const points=Array.from({length:p.count},(_,i)=>({
      x:p.getX(i),y:p.getY(i),z:p.getZ(i),r:c.getX(i),g:c.getY(i),b:c.getZ(i),
    }));
    const white=points.filter(v=>v.r>.5 && v.g>.5 && v.b>.5);
    assert.ok(white.some(v=>v.z<-.9 && v.y>1.15 && v.y<1.7));
    assert.ok(white.some(v=>Math.abs(v.z)<.3 && v.y<1.15));
    assert.ok(white.some(v=>v.x>0 && v.y>.15 && v.y<.45));
    assert.ok(!white.some(v=>v.x<0 && v.y>.15 && v.y<.45));
    assert.ok(points.some(v=>v.y>1.7 && v.g>v.r*5 && v.b>v.r*5));
    g.dispose();
  }
});

test("dog assignments are stable and limited to walkers",()=>{
  const pick = tracks.routes.map(([,role],id)=>dogFor(id,{role}));
  const owners = pick.filter(Boolean);
  const walkers=tracks.routes.filter(([,role])=>role==="walk");
  assert.equal(owners.length,Math.round(walkers.length*walkerShare));
  assert.equal(new Set(owners).size,4);
  for(const [id,kind] of pick.entries()) {
    assert.equal(dogFor(id,streetPose(id,250)),kind);
    for(const role of ["jog","bike","watch","stand"]) assert.equal(dogFor(id,{role}),undefined);
    assert.equal(dogFor(id,{role:"walk",resident:{kind:"bus"}}),undefined);
  }
});

test("all dog rigs have bounded geometry, a planted paw pair, and a repeatable stride",()=>{
  for(const [kind] of dogOptions.slice(1)) for (const close of [false,true]) {
    const {geometry:g,pose}=dogModel(kind,close);
    const {normal,position}=g.attributes;
    assert.ok(g.index.count/3 < (close ? 6000 : 1350));
    assert.ok(g.index.array.every(i=>i<position.count));
    assert.ok(normal.array.every(Number.isFinite));
    pose(.5,1,1);
    const start=position.array.slice();
    for(let i=0;i<40;i++) {
      pose(i/10,1,i/30);
      const bounds=new T.Box3().setFromBufferAttribute(position);
      assert.ok(bounds.min.y > -.03 && bounds.min.y < .025,kind+" at "+i+": "+bounds.min.y);
      assert.ok(bounds.max.y < 3.1);
      assert.ok(position.array.every(Number.isFinite));
    }
    pose(.5,1,1);
    assert.deepEqual(position.array,start);
    g.dispose();
  }
});

test("a leash uses the animated palm, follows its dog, shortens near walls and resets",()=>{
  const scene=new T.Scene(), draw=figureBatch(scene,true);
  const life=dogs(scene,true), id=68, env={cam:new T.PerspectiveCamera(),height:()=>4,time:0};
  let last;
  for(let frame=0;frame<3;frame++) {
    const p={...streetPose(id,frame*.28),grip:[],ground:4};
    draw.begin();
    assert.equal(draw.add(p,id,true),true);
    draw.finish();
    assert.equal(p.grip.length,3);
    const grip=new T.Vector3(...p.grip);
    assert.ok(grip.y>5.7 && grip.y<9);
    if(last)assert.ok(grip.distanceTo(last)>0);
    last=grip;
    const clear=companionAt(p,()=>1);
    assert.equal(companionAt(p,()=>0),null);
    assert.notDeepEqual(companionAt(p,(_x,_y,dx,dy)=>Math.hypot(dx,dy)>3.2?1:0),clear);
    life.begin();
    life.add(p,id,dogFor(id,p),env);
    life.finish();
    const lead=life.group.getObjectByName("Leashes"), mat=new T.Matrix4();
    assert.equal(lead.count,9);
    lead.getMatrixAt(0,mat);
    const end=new T.Vector3(0,-.5,0).applyMatrix4(mat);
    assert.ok(end.distanceTo(grip)<.01);
    assert.ok(lead.instanceMatrix.array.every(Number.isFinite));
    assert.equal(life.group.children.length,3);
  }
  life.begin();
  life.finish();
  assert.ok(!life.group.visible);
});

test("passing dogs are only offered for visible, drawn walkers",()=>{
  const cam=new T.PerspectiveCamera(65,1.4,.1,900), pose=streetPose(68,0);
  cam.position.set(pose.x,6,-pose.y+20);
  cam.lookAt(pose.x,3,-pose.y);
  const drawn=[];
  const people=streetsideLife(new T.Scene(),false);
  people.update(cam,0,{memorial:true,avenue:true,dogFor,onDog:(p,id,dog)=>drawn.push([p,id,dog])});
  assert.ok(drawn.some(([p,id,dog])=>id===68 && dog===dogFor(id,p) && p.grip.length===3));
  drawn.length=0;
  people.update(cam,0,{dogFor,onDog:()=>drawn.push(true)});
  assert.equal(drawn.length,0);
});
