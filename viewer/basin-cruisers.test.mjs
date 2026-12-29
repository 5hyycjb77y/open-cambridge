import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { cruiser, outing, yachtTraffic } from "./basin-cruisers.mjs";
import { station, piers } from "./harvard-deck.mjs";

const {water} = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat",import.meta.url))));
const charles = water.toSorted((a,b)=>b[0].length-a[0].length)[0];
function wet(x,y) {
  let inside = false;
  x *= 10;
  y *= 10;
  for (const ring of charles) {
    for (let i=0,j=ring.length-2;i<ring.length;j=i,i+=2) {
      if ((ring[i+1]>y)!==(ring[j+1]>y) &&
        x < (ring[j]-ring[i])*(y-ring[i+1])/(ring[j+1]-ring[i+1])+ring[i]) inside=!inside;
    }
  }
  return inside;
}
test("outings stay in the City water polygon and pass through two Harvard Bridge openings", () => {
  const gaps = new Set();
  let last;
  for (let i=0;i<2100;i+=2) {
    const {point:p,yaw} = outing(8*3600-43+i,0);
    if (last) assert.ok(last.distanceTo(p) < 18);
    last=p;
    for (const side of [-6,6]) {
      const x = p.x+side*Math.cos(yaw), y = -p.z+side*Math.sin(yaw);
      assert.ok(wet(x,y), x+","+y);
      const [s,o] = station(x,y);
      if (Math.abs(o) < 55) {
        assert.ok(piers.every(t=>Math.abs(t-s)>19), "clear piers at "+s);
        gaps.add(piers.find(t=>t>s));
      }
    }
  }
  assert.deepEqual([...gaps],[791,1334]);
});
test("boat detail budgets, quiet hours, reuse and wake counts", () => {
  for (const id of [0,1]) {
    const budget = fine => cruiser(id,fine).children.reduce((count,m)=>{
      const p=m.geometry.attributes.position;
      assert.ok(p.array.every(Number.isFinite));
      return count + p.count/3;
    },0);
    assert.ok(budget(true)<6000 && budget(false)<900);
  }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera();
  const boats = yachtTraffic(scene,false);
  cam.position.set(7400,40,6750);
  boats.update(cam,8*3600);
  assert.ok(boats.group.children[0].count>0);
  const count=boats.group.children.length;
  boats.update(cam,8*3600);
  assert.equal(boats.group.children.length,count);
  boats.update(cam,22*3600);
  assert.equal(boats.group.children[0].count,0);
  assert.ok(boats.group.children.slice(1).every(m=>!m.visible));
});

test("a lone cruiser can wake an idle river and resets its distance when out of view", () => {
  for (const mobile of [true, false]) {
    const boats = yachtTraffic(new T.Scene(), mobile);
    const cam = new T.PerspectiveCamera(), start = 8 * 3600;
    assert.equal(boats.nearest, Infinity);
    cam.position.copy(outing(start,0).point);
    boats.update(cam,start);
    assert.ok(boats.nearest < 1);
    boats.update(cam,start + 12);
    assert.ok(boats.nearest > 1 && boats.nearest < 400);
    cam.position.x += 10000;
    boats.update(cam,start + 13);
    assert.equal(boats.nearest, Infinity);
  }
});

test("the launch toggle schedules a draw even while the motion clock is stopped", () => {
  const walk = readFileSync(new URL("./walk.js",import.meta.url),"utf8");
  assert.match(walk,/\$\("launches"\)\.onchange = \(\) => \{ dirty = true;/);
  assert.match(walk,/launches\?\.group\.visible \? launches\.nearest : Infinity/);
});
