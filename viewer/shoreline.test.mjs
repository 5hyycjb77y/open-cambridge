import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { farGround } from "./drone-ground.mjs";
import { isCharles, riverWater, setWaterSurvey } from "./memorial-water.mjs";
import { summerPonds } from "./summer-ground.mjs";
import { visibleWater } from "./summer-mirror.mjs";
import { createTerrain } from "./terrain.js";
import { waterMask } from "./water-recovery.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url));
const { water } = JSON.parse(gunzipSync(read("walk/sites.dat")));
const terrain = createTerrain(JSON.parse(read("data/terrain.json")), water);
const wet = waterMask(water);
const hit = (g, x, y) => new T.Raycaster(new T.Vector3(x, 2000, -y), new T.Vector3(0,-1,0)).intersectObject(g);

test("Fresh Pond and the Charles keep one surface and mirror level across Walk block edges", () => {
  const camera = new T.PerspectiveCamera(60, 1.78, .5, 17000);
  for (const [x,y,bank,points] of [
    [-8348,1750,false,[[-9272,2300],[-9274,2300],[-10100,2000]]],
    [3420,-9250,true,[[3200,-9400],[5700,-8450],[-1200,-7010]]],
  ]) {
    const group = new T.Group();
    assert.deepEqual(summerPonds(group, water, x, y, bank, true, null, terrain), []);
    const vertexCount = group.children.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count, 0);
    assert.equal(vertexCount, water.flat(2).length / 2);
    for (const [a,b] of points) {
      assert.ok(wet(a,b));
      const hits = hit(group,a,b), height = terrain.waterAt(a,b) - (bank ? 4.5 : .13);
      assert.equal(hits.length, 1);
      assert.equal(hits[0].object.name, bank ? "Charles River" : "Open water below bridges");
      assert.equal(hits[0].object.material, riverWater());
      assert.ok(Math.abs(hits[0].point.y - height) < 1e-5);
      camera.position.set(a, 180, -b);
      camera.lookAt(a,0,-b-100);
      const view = visibleWater(group, camera, 2, 1);
      assert.equal(view.mesh, hits[0].object);
      assert.equal(view.height, Math.fround(height));
    }
    // A point on the peninsula lies inside the water bounding rectangle.
    assert.equal(hit(group,-9273,1750).length, 0);
  }
});

test("islands stay dry and Standard uses its original swatch with terrain switched off", () => {
  const island = [[0,0, 0,10000, 10000,10000, 10000,0], [1000,1000, 9000,1000, 9000,9000, 1000,9000]];
  const group = new T.Group(), still = new T.MeshLambertMaterial();
  summerPonds(group, [island], 3000, 3000, false, false, still, { enabled:false });
  const [lake] = group.children;
  assert.equal(lake.material, still);
  assert.equal(hit(group,500,500).length, 0);
  assert.equal(lake.geometry.userData.waterTiles.some(b => b.x0<=500 && b.x1>500 && b.z0<=-500 && b.z1>-500), false);
  assert.ok(Math.abs(hit(group,20,400)[0].point.y + .13) < 1e-6);
  assert.equal(new T.Color().fromBufferAttribute(lake.geometry.attributes.color,0).getHex(), 0x517f93);
});

test("shore optics cover every shoreline and taper away over the open reservoir", () => {
  const material = riverWater();
  setWaterSurvey(water);
  const { shore, shoreBox, cityWater } = material.uniforms;
  assert.equal(cityWater.value, true);
  const [west,top,w,h] = shoreBox.value.toArray();
  const {data,width,height} = shore.value.image;
  const sample = (x,y) => data[2 * (Math.floor((x-west)*width/w) + width*Math.floor((-y-top)*height/h))];
  for (const polygon of water) for (const ring of polygon) {
    for (let i=0; i<ring.length; i+=2) assert.ok(sample(ring[i]/10,ring[i+1]/10) > 120);
  }
  assert.equal(sample(-10100,2000), 0);
});

// Sample the actual triangle diagonal on the two aerial meshes, including
// the moving overlap. A vertex-only test misses rising banks across inlets.
function probe(mesh, under) {
  const { width, height, widthSegments: cols, heightSegments: rows } = mesh.geometry.parameters;
  const p = mesh.geometry.attributes.position, before = new Float32Array(p.count);
  const { x: cx, z } = mesh.position;
  for (let i=0; i<p.count; i++) before[i] = terrain.waterAt(cx+p.getX(i),-z-p.getZ(i)) - under;
  let count = 0, protrusions = 0, clearance = Infinity;
  for (const poly of water) {
    const offset = isCharles(poly) ? 4.5 : .13;
    for (const ring of poly) for (let i=0,j=ring.length-2; i<ring.length; j=i,i+=2) {
      const a=ring[j]/10, b=ring[j+1]/10, dx=ring[i]/10-a, dy=ring[i+1]/10-b;
      const n = Math.ceil(Math.hypot(dx,dy)/3);
      for (let k=0; k<n; k++) {
        const x=a+dx*k/n, y=b+dy*k/n;
        const u=(.5+(x-cx)/width)*cols, v=(.5-(y+z)/height)*rows;
        if (u<0 || v<0 || u>=cols || v>=rows) continue;
        const col=Math.floor(u), row=Math.floor(v), at=row*(cols+1)+col, s=u-col, t=v-row;
        const sample = f => s+t<=1
          ? f(at)*(1-s-t)+s*f(at+1)+t*f(at+cols+1)
          : f(at+cols+2)*(s+t-1)+f(at+1)*(1-t)+f(at+cols+1)*(1-s);
        const h = terrain.waterAt(x,y)-offset;
        count++;
        if (sample(i=>before[i]) >= h) protrusions++;
        clearance = Math.min(clearance, h-sample(i=>p.getY(i)));
      }
    }
  }
  assert.ok(count>3000 && protrusions>0);
  assert.ok(clearance>1, "aerial terrain reaches within one foot of the surface");
  return {count, protrusions, clearance};
}

test("both aerial meshes stay submerged across Fresh Pond, the Charles and the citywide survey", async t => {
  const ctx = { setTransform(){}, fillRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, closePath(){}, fill(){} };
  const original = globalThis.document;
  globalThis.document = {createElement: () => ({ getContext: () => ctx })};
  t.after(() => { if (original) globalThis.document = original; else delete globalThis.document; });
  const aerial = farGround({}, water, terrain), [near,wide] = aerial.group.children;
  const shader = {...T.ShaderLib.lambert, uniforms:{}};
  near.material.onBeforeCompile(shader);
  await aerial.update(-10100,2000);
  assert.equal(shader.uniforms.wideReady.value, false);
  await aerial.update(-10100,2000);
  assert.equal(shader.uniforms.wideReady.value, true);
  assert.equal(shader.uniforms.wideMap.value, wide.material.map);
  t.diagnostic(JSON.stringify(probe(near,5.6)));
  t.diagnostic(JSON.stringify(probe(wide,9)));
  await aerial.update(3420,-9250);
  t.diagnostic(JSON.stringify(probe(near,5.6)));
  const uv = shader.uniforms.wideUV.value;
  assert.ok(Math.abs((uv.x+.5*uv.z-.5)*30000 + wide.position.x - 3420) < .01);
  assert.ok(Math.abs((uv.y+.5*uv.w-.5)*23000 - wide.position.z + 9250) < .01);
  terrain.enabled = false;
  t.after(() => { terrain.enabled = true; });
  await aerial.update(3420,-9250);
  await aerial.update(3420,-9250);
  for (const mesh of [near,wide]) {
    const p = mesh.geometry.attributes.position;
    for (let i=0; i<p.count; i++) assert.ok(p.getY(i)<-5.5);
  }
});
