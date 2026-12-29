import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { enterHabitat, animalClock, sites, population, wildlife, wildlifeStops } from "./wildlife.mjs";
import { animal } from "./wildlife-models.mjs";
import { pointViewLink } from "./links.mjs";
import { isCharles } from "./memorial-water.mjs";

const summer = animalClock("day"), dusk = animalClock("blueHourEmber");
const count = (key, clock) => population(sites.find(s => s.key === key), clock);

test("wildlife follows Cambridge time, with separate West and Harvard seasonality", () => {
  const winter = animalClock("time", new Date("2025-01-01T02:00:00Z"));
  assert.deepEqual(winter, { month:12, hour:21 });
  assert.equal(count("harvard", winter), 0);
  assert.equal(count("hawk", winter), 0);
  assert.equal(count("rat", winter), 1);
  assert.equal(count("rat", summer), 0);
  assert.equal(count("rat", dusk), 1);
  assert.equal(count("harvard", animalClock("autumn")), 6);
  assert.equal(count("west", animalClock("springAfterRain")), 4);
  assert.equal(count("west", summer), 3);
  assert.equal(count("harvard", summer), 3);
  for (const site of sites) for (let month=1;month<=12;month++) for (let hour=0;hour<24;hour++) {
    const n = population(site, {month,hour});
    assert.ok(Number.isInteger(n) && n>=0 && n<=8);
  }
});

test("six species have valid articulated geometry and cheaper distant silhouettes", () => {
  const kinds = new Set(sites.map(s=>s.kind));
  assert.equal(kinds.size, 6);
  for (const kind of kinds) {
    const near = animal(kind,true), far = animal(kind,false);
    assert.equal(far.length,1);
    assert.ok(near.length >= 2 && near.length <= 4);
    assert.ok(near.reduce((sum,p)=>sum+p.geometry.index.count/3,0) < 3800);
    for (const {geometry:g} of [...near,...far]) {
      const {position,normal,color} = g.attributes;
      assert.equal(position.count,normal.count);
      assert.equal(position.count,color.count);
      for (const attr of [position,normal,color]) assert.ok(attr.array.every(Number.isFinite));
      assert.ok(normal.array.some(v=>v>.8));
      assert.ok(g.index.array.every(i=>i<position.count));
      assert.ok(g.boundingSphere.radius > 0 && g.boundingSphere.radius < 3);
    }
    assert.ok(far[0].geometry.index.count/3 < 800);
  }
});

test("animal pools reuse joints, react to light and keep waterfowl out of Geometry", () => {
  const city = new T.Scene(), cam = new T.PerspectiveCamera();
  const life = wildlife(city,true);
  const terrain = { elevationAt:()=>8, waterAt:()=>0 };
  for (const {id,x,y} of wildlifeStops) {
    cam.position.set(x,12,-y);
    const hash = "#wildlife="+id;
    assert.equal(pointViewLink(hash,{plain:true}),hash+"~geometry");
    const clock = id==="rat" ? dusk : summer;
    const n=life.update(cam,0,terrain,clock,true);
    assert.ok(n>0 && n<=14);
    const k=sites.find(s=>s.key===id).kind;
    const body = life.group.children.find(m=>m.name===k+" · body" && m.visible);
    assert.ok(body,id);
    const original = [...body.instanceMatrix.array];
    const len = life.group.children.length;
    life.update(cam,1,terrain,clock,true);
    assert.equal(life.group.children.length,len);
    assert.ok(body.instanceMatrix.array.every(Number.isFinite));
    if (k!=="heron" && k!=="rabbit") assert.notDeepEqual([...body.instanceMatrix.array],original);
    if (k==="heron" || k==="goose") {
      assert.ok(Math.abs(body.instanceMatrix.array[13]+4.5)<.05);
      life.update(cam,1,terrain,clock,false);
      assert.equal(body.count,0);
    }
  }
  cam.position.set(0,5000,0);
  assert.equal(life.update(cam,2,terrain,summer,true),0);
  assert.ok(life.group.children.every(m=>!m.visible));
});

const read = name => JSON.parse(gunzipSync(readFileSync(new URL("../walk/"+name,import.meta.url))));
function inside(x,y,poly) {
  let hit=false;
  for(const ring of poly) for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2) {
    if ((ring[i+1]>y*10)!==(ring[j+1]>y*10) &&
      ring[i]+(ring[j]-ring[i])*(10*y-ring[i+1])/(ring[j+1]-ring[i+1]) > 10*x) hit=!hit;
  }
  return hit;
}
test("illustrative habitats follow mapped lawns, sidewalks and the river", () => {
  const {water,B}=read("sites.dat"), {lawns,walks}=read("streets.json.gz");
  for(const {kind,x,y} of sites) {
    if(kind==="hawk") continue;
    const polys=kind==="rat" ? walks : kind==="goose" || kind==="heron" ? water.filter(isCharles) : lawns;
    assert.ok(polys.some(p=>inside(x,y,p)), [kind,x,y].join());
    assert.ok(!B.some(b=>b[3].some(p=>inside(x,y,p))),[kind,x,y].join());
  }
});

test("explicit goose and heron visits restore the Charles without changing other choices", () => {
  for (const id of ["goose","heron","rabbit","west","unknown"]) {
    const state = {memorial:false};
    const url = new URL("https://example.org/walk.html?memorial=0&light=day#wildlife=" + id);
    const stop = enterHabitat(id,state,url);
    const river = id === "goose" || id === "heron";
    assert.equal(stop?.id, id === "unknown" ? undefined : id);
    assert.equal(state.memorial,river);
    assert.equal(url.searchParams.has("memorial"),!river);
    assert.equal(url.searchParams.get("light"),"day");
    assert.equal(url.hash,"#wildlife=" + id);
  }
});
