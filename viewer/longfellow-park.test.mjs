import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { readCity } from "./context.js";
import { createTerrain } from "./terrain.js";
import { createWalls } from "./roam.mjs";
import { stationWork } from "./districts.mjs";
import { bridgeBarriers } from "./bridge-barriers.mjs";
import { benches, fences, walls, longfellowLift, longfellowPark, nearLongfellowPark, place } from "./longfellow-park.mjs";

const read = file => readFileSync(new URL("../"+file,import.meta.url));
const unpack = file => JSON.parse(gunzipSync(read("walk/"+file)));
const survey = unpack("streets.json.gz"), lines = unpack("ancillaries.json.gz");
const terrain = createTerrain(JSON.parse(read("data/terrain.json")));
const plane = {elevationAt:()=>0};
const grass = {w:25,h:25,mat:new T.MeshLambertMaterial({vertexColors:true})};

function draw(land, s = 0, t = -110) {
  const group = new T.Group();
  group.userData.lampHeads = [];
  const park = longfellowPark(group,...place(s,t),land,grass,survey.footpaths);
  group.updateMatrixWorld(true);
  return {group,park};
}
const build = [terrain,plane].map(land => ({land,...draw(land)}));

test("the park only replaces its six wall lines and three matching fence runs", () => {
  const sites = Object.assign(new Map(),{longfellowPark:true});
  for (const [rows,expected] of [[lines.walls,walls],[lines.fences,fences]]) {
    const replaced = [];
    for (const [id,kind,,line] of rows) {
      if (!stationWork(sites,id,kind,line)) continue;
      replaced.push(id);
      assert.equal(stationWork(sites,id,kind,line.with(0,0)),false);
      assert.equal(stationWork(new Map(),id,kind,line),false);
      assert.equal(stationWork(null,id,kind,line),false);
    }
    assert.deepEqual(replaced,[...expected.keys()]);
  }
  assert.equal(walls.size,6);
  assert.equal(fences.size,3);
  assert.equal(stationWork(sites,11516,"FENCE",lines.fences.find(r=>r[0]===11516)[3]),false);
});

test("the lamp heads, surveyed bench centres and paved route stay on the park land", async t => {
  t.mock.method(globalThis,"fetch",async url=>new Response(read(String(url).split("?")[0])));
  const {B} = await readCity();
  const nearby = B.filter(({box:[l,s,r,n]}) => l< -3650 && r> -4540 && s< -700 && n> -1540);
  const homes = createWalls(nearby);
  assert.ok(nearby.some(b=>b[4]===7880));
  const {group} = build[0];
  assert.equal(group.userData.lampHeads.length,2);
  for (const v of group.userData.lampHeads) {
    assert.ok(!homes.inside(v.x,-v.z));
    assert.ok(v.y-terrain.elevationAt(v.x,-v.z)>9);
  }
  const pads = [[-4072.07,-1155.91],[-4116.82,-1208.37],[-4179.66,-1187.61],[-4184.82,-1124.73]];
  for (const [i,[s,t,u,v,w]] of benches.entries()) {
    const [x,y] = place(s,t);
    assert.ok(Math.hypot(x-pads[i][0],y-pads[i][1])<.02);
    assert.ok(Math.abs(Math.hypot(u,v)-1)<.001 && w>5 && w<=6);
    assert.ok(-v*s+u*(t+143)>0,"Faces the lawn");
    assert.ok(!homes.inside(x,y));
  }
  for (const id of [92,474,475]) {
    const [path] = survey.footpaths[id];
    for (let i=0; i<path.length; i+=2) assert.ok(!homes.inside(path[i]/10,path[i+1]/10));
  }
});

test("the local drawing stays bounded and leaves the lawn and gate open", () => {
  assert.ok(nearLongfellowPark(...place(1,-245)));
  assert.equal(draw(terrain,1050,0).group.children.length,0);
  for (const {group,park} of build) {
    let total = 0;
    for (const mesh of group.children) {
      const g = mesh.geometry;
      total += g.index.count/3;
      for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(total<15000 && group.children.length<=9);
    assert.equal(group.getObjectByName("Longfellow Park upper lawn").material,grass.mat);
    for (const t of [-245,-199,-145,-80]) {
      const [x,y] = place(1,t);
      const ray = new T.Raycaster(new T.Vector3(x,35,-y),new T.Vector3(0,-1,0));
      assert.equal(ray.intersectObject(park).length,0);
    }
    const shader = {...T.ShaderLib.lambert,uniforms:{}};
    park.material.onBeforeCompile(shader);
    assert.ok(shader.uniforms.parkGrain.value.isDataTexture);
  }
});

function feet(land,s,t) {
  const [x,y] = place(s,t), z = land.elevationAt(x,y);
  return z + longfellowLift(x,y,land,z) + .36;
}

test("feet meet both stair flights, the terrace and the path back to the street", () => {
  for (const {group,land} of build) {
    for (const [s,start,span,count] of [[-25,-11,1,11],[25,-11,1,11],[0,-36.7,.75,4]]) {
      let last = feet(land,s,start-.05);
      for (let j=0; j<count; j++) {
        const t = start+span*(j+.5), z = feet(land,s,t);
        assert.ok(z>last+.24 && z<last+.76,`${s} ${t} rise ${z-last}`);
        last = z;
      }
    }
    for (const s of [-25,0,25]) for (let t=s ? -10.5 : -36.4; t<(s ? 74 : -5); t+=1) {
      const [x,y] = place(s,t);
      const ray = new T.Raycaster(new T.Vector3(x,60,-y),new T.Vector3(0,-1,0));
      const [hit] = ray.intersectObject(group,true);
      assert.ok(hit && Math.abs(hit.point.y-feet(land,s,t))<.04,`missed ${s}, ${t}`);
    }
    for (const t of [-243,-144,77,98]) assert.equal(longfellowLift(...place(1,t),land,0),0);
  }
});

test("gate and stairs admit movement while ironwork, retaining walls and the monument block it", () => {
  for (const {park,land} of build) {
    const barriers = bridgeBarriers(land,park);
    function miss(s,t,d) {
      const end = place(s,t+d);
      const moved = barriers.move(...place(s,t),end,feet(land,s,t));
      return Math.hypot(moved[0]-end[0],moved[1]-end[1]);
    }
    for (const where of [[1,-254,20],[-25,-20,30],[25,-20,30],[0,-41,26]]) assert.ok(miss(...where)<.01);
    for (const where of [[-22,-269,16],[14,-41,16],[0,-11,15]]) assert.ok(miss(...where)>1);
  }
});
