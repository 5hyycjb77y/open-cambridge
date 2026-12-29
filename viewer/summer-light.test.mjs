import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { tileAt, unpack } from "./summer-light.mjs";
import { graphicsMode } from "./summer-preview.mjs";
import { performanceBudget } from "./summer-performance.mjs";
const file = name => readFileSync(new URL("../walk/summer/" + name, import.meta.url));

test("Walk defaults to High and respects a saved choice or an explicit link", () => {
  const path = {pathname: "/open-cambridge/walk.html"};
  assert.equal(graphicsMode(path, () => null), "full");
  assert.equal(graphicsMode(path, () => "standard"), "standard");
  assert.equal(graphicsMode({...path, search:"?summer=1"}, () => "standard"), "full");
  assert.equal(graphicsMode({...path, search:"?summer=0"}), "standard");
  assert.equal(graphicsMode({pathname:"/circuit.html"}), "standard");
});

test("Auto ignores idle time and recovers only after three fast windows", () => {
  const auto = performanceBudget();
  let t = 0;
  function sample(dt) {
    for (let i=0;i<=60;i++) auto.sample(t+=dt,true);
  }
  sample(300);
  assert.equal(auto.tier,1);
  auto.sample(t,false);
  sample(40);
  assert.equal(auto.tier,0);
  sample(16); sample(16);
  assert.equal(auto.tier,0);
  sample(16);
  assert.equal(auto.tier,1);
});

test("A light tile works with and without HTTP decompression", async () => {
  const a = file("4-2.bin");
  const data = await unpack(new Response(a));
  assert.deepEqual(await unpack(new Response(data)), data);
  await assert.rejects(unpack(new Response(a.subarray(0,4))));
  assert.equal(tileAt(-14337,0),null);
});

test("Every lighting tile overlaps its neighbors with identical probe values", () => {
  const coverage = JSON.parse(file("coverage.json"));
  assert.equal(Object.values(coverage.cells).reduce((a,b)=>a+b), coverage.primary);
  const row = 320*4;
  const above = [];
  for (let y=0; y<7; y++) {
    let left;
    for (let x=0; x<9; x++) {
      const key = tileAt(x*3072-14336, y*3072-9600).key;
      assert.equal(key,x+"-"+y);
      const d = gunzipSync(file(key+".bin"));
      assert.equal(d.length,320*320*72);
      for (let z=0; z<18; z++) {
        const p = z*320*row;
        if (y) assert.ok(above[x].subarray(p+256*row,p+320*row).equals(d.subarray(p,p+64*row)),key);
        if (x) for (let r=p;r<p+320*row;r+=row)
          assert.ok(left.subarray(r+256*4,r+row).equals(d.subarray(r,r+64*4)),key);
      }
      above[x] = left = d;
    }
  }
});

test("High backs off supersampling on a busy GPU without dropping reflections", () => {
  const high = performanceBudget("full");
  const ratio = () => high.ratio(1280,720,2);
  const first = ratio();
  assert.ok(first > 1.5 && first < 2);
  for(let i=0;i<=60;i++)high.sample(40*i,true);
  assert.ok(ratio() < first && ratio() >= 1.4);
  assert.equal(high.tier,2);
  for(let i=0;i<183;i++)high.sample(2420+16*i,true);
  assert.equal(ratio(),first);
  assert.equal(graphicsMode({pathname:"/walk.html",search:"?quality=standard"}), "standard");
});

import { lightPhase, summerLight } from "./summer-light.mjs";
import { PerspectiveCamera } from "three";

test("Dawn, low sun, dusk and midnight follow the running clock", () => {
  assert.equal(lightPhase("day"),null);
  const phase = (x,y,nightFactor=0) => lightPhase("time",{offset:[x,y,-.1],nightFactor});
  assert.ok(phase(1,.1).x>.9 && phase(-1,.1).x<.1);
  assert.ok(phase(1,.08).z > phase(1,.52).z);
  assert.ok(Math.abs(phase(.0001,1).x-phase(-.0001,1).x)<.001);
  assert.equal(phase(0,-1,1).w,0);
  assert.equal(phase(0,-1,1).y,1);
  assert.ok(lightPhase("blueHourEmber").y>.5);
});

test("Changing family on the same block never applies a stale light volume", async t => {
  const seen=[];
  t.mock.method(globalThis,"fetch",async url=>{
    const path=url.split("?")[0];
    seen.push(path);
    return new Response(readFileSync(new URL("../"+path,import.meta.url)));
  });
  let notify;
  const field=summerLight(()=>notify());
  const camera=new PerspectiveCamera();
  for(const key of ["day","morning","day"]) {
    const ready=new Promise(r=>notify=r);
    field.update(camera,true,key);
    await ready;
    assert.ok(field.update(camera,true,key));
    assert.equal(field.uniforms.twilight.value,Number(key==="morning"));
    if (key==="morning") assert.ok(field.update(camera,true,"golden"));
  }
  assert.deepEqual(seen,["walk/summer/4-3.bin","walk/twilight/4-3.bin"]);
});

test("The five planes of the six-foot field agree across all seams", () => {
  const row=640*4, above=[];
  for(let y=0;y<7;y++){
    let left;
    for(let x=0;x<9;x++){
      const d=gunzipSync(file("../twilight/"+x+"-"+y+".bin"));
      assert.equal(d.length,640*640*20);
      for(let z=0;z<5;z++){
        const p=z*640*row;
        if(y)assert.ok(above[x].subarray(p+512*row,p+640*row).equals(d.subarray(p,p+128*row)));
        if(x)for(let r=p;r<p+640*row;r+=row)
          assert.ok(left.subarray(r+512*4,r+row).equals(d.subarray(r,r+128*4)));
      }
      above[x]=left=d;
    }
  }
});
