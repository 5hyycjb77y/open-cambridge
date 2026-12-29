import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { contactSteps } from "./aerial-surface.mjs";
import { townGround } from "./boston.mjs";
import { neighborSteps } from "./neighbors.mjs";
import { finishNow } from "./slices.mjs";
import { pavingGrain } from "./paving-grain.mjs";

const patch = {
  box:[-140,-140,140,140],
  // Building coordinates store half feet. The tree is in survey feet.
  buildings:[[0,[[28,[[-182,-182,14,-182,14,14,-182,14]]]]]],
  trees:[91,91,37],
};

function shaderFor(material) {
  const shader = {...T.ShaderLib.lambert,uniforms:{}};
  material.onBeforeCompile(shader);
  return shader;
}

test("contact follows the surveyed walls and crown, with south at row zero", () => {
  const sheet = finishNow(contactSteps(patch,false));
  const {width,height,data} = sheet.image;
  assert.equal(width,20);
  assert.equal(height,20);
  assert.equal(sheet.format,T.RedFormat);
  assert.ok(sheet.generateMipmaps);
  assert.ok(data[3*width+6]>200);
  assert.ok(data[16*width+16]>180);
  assert.equal(data[6*width+6],0);
  assert.equal(data[3*width+16],0);
  const compact = finishNow(contactSteps(patch,true));
  assert.ok(compact.image.data.byteLength < data.byteLength/2);
});

test("town materials preserve maps and haze, and release only their own contact field", () => {
  for (const high of [false,true]) for (const map of [null,new T.Texture()]) {
    const air = {value:.0001}, g = new T.BufferGeometry();
    const {material} = finishNow(townGround(g,map,patch,high,false,air));
    const shader = shaderFor(material);
    assert.equal(material.map,map);
    assert.equal(shader.uniforms.bostonHaze,air);
    assert.match(shader.fragmentShader,/bostonHaze \* bostonHaze/);
    if (!high || !map) {
      assert.doesNotMatch(shader.fragmentShader,/townContact|overheadPaving/);
      continue;
    }
    assert.match(shader.fragmentShader,/texture2D\(townContact,vMapUv\)/);
    assert.match(shader.fragmentShader,/mix\(land.*cover,water\)/);
    assert.equal(shader.uniforms.pvBed.value,pavingGrain());
    const freed = [];
    map.addEventListener("dispose",()=>freed.push("map"));
    shader.uniforms.townContact.value.addEventListener("dispose",()=>freed.push("contact"));
    material.dispose();
    assert.deepEqual(freed,["contact"]);
  }
});

test("Allston keeps its mapped roofs and trees while borrowing the skyline and crown atlas", () => {
  const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/neighbors/allston.json.gz",import.meta.url))));
  const build = detailed => finishNow(neighborSteps({data,detailed,map:new T.Texture(),air:{value:.0005}}));
  const high = build(true), standard = build(false);
  assert.equal(high.group.children.length,standard.group.children.length);
  const models = high.group.children.filter(o=>o.geometry?.attributes.frontage);
  assert.ok(models.length);
  assert.match(shaderFor(models[0].material).fragmentShader,/facadeBands/);
  let samples=0;
  for (const [,steps] of data.buildings.slice(0,50)) {
    const ring=steps[0][1][0], x=ring[0]/2, y=ring[1]/2;
    assert.equal(high.roofAt(x,y),standard.roofAt(x,y));
    if (Number.isFinite(high.roofAt(x,y))) samples++;
  }
  assert.ok(samples>0);
  const crowns = view => view.group.children.filter(o=>o.isInstancedMesh);
  const count = view => crowns(view).reduce((sum,o)=>sum+o.count,0);
  assert.ok(count(high)>0);
  assert.equal(count(high),count(standard));
  assert.match(shaderFor(crowns(high)[0].material).fragmentShader,/sampleCanopy/);
  for (const mesh of crowns(high)) {
    assert.equal(mesh.geometry.index.count/3,6);
    assert.equal(mesh.geometry.attributes.crownRoot.count,mesh.count);
    assert.equal(mesh.geometry.attributes.crownType.count,mesh.count);
  }
});
