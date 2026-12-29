import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { finishNow } from "./slices.mjs";
import { summerPlantingSteps } from "./summer-planting.mjs";
import { blockFinish, crossingView } from "./walk-paving.mjs";
import { streetShadows } from "./walk-visibility.mjs";
import { drawGround } from "./ground.js";
import { rampGrades } from "./ramp-grades.mjs";
import { drawTactile } from "./tactile.mjs";
import { createTerrain, drapeGround } from "./terrain.js";
import elevation from "../data/terrain.json" with { type: "json" };

const sidewalk = "Sidewalks and footpaths";
function patch(name, type, lo = -4, hi = 4) {
  const g = new T.BufferGeometry();
  const points = [];
  for (const [x,z] of [[lo,-4],[hi,-4],[hi,4],[lo,4]])
    points.push(x, 17 + x*.11 - z*.03, z);
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  if (type !== undefined) g.setAttribute("pavingType", new T.Float32BufferAttribute(Array(4).fill(type), 1));
  g.setIndex([0,1,2,2,3,0]);
  const mesh = new T.Mesh(g);
  mesh.name = name;
  return mesh;
}
function plant(group, trees = [[0,0,9]], compact = false, x = 0, y = 0) {
  const n = group.children.length;
  finishNow(summerPlantingSteps(group, trees, x, y, compact));
  return group.children[n];
}
test("without confirmed soil, or without a nearby trunk, no plants appear", () => {
  for (const type of [undefined, 0, 1, 2, 3]) {
    assert.equal(plant(new T.Group().add(patch(sidewalk,type))), undefined);
  }
  for (const points of [[], [[5000,0,18]], [[55,55,13]]])
    assert.equal(plant(new T.Group().add(patch(sidewalk,4)),points), undefined);
  assert.equal(plant(new T.Group().add(patch("Ground and verges",4))), undefined);
});
test("one repeatable batch of tufts follows the draped soil and avoids hard overlaps", () => {
  const kinds = ["Roads, parking and driveways", "Curbs, paint and water",
    "Illustrative cast iron warning panels", "Paths below bridges"];
  for (const name of kinds) {
    const make = () => new T.Group().add(patch(sidewalk,4),patch(name,0,-4,0));
    const group = make();
    const grass = plant(group);
    assert.ok(grass?.count > 0);
    assert.equal(group.children.length, 3);
    assert.equal(plant(group), undefined); // Do not duplicate a published batch.
    assert.deepEqual(grass.instanceMatrix.array,plant(make(),[[0,0,9],[0,0,9]],false,155,0).instanceMatrix.array);
    const m = new T.Matrix4(), point = new T.Vector3();
    for (let i = 0; i < grass.count; i++) {
      grass.getMatrixAt(i,m);
      const [x,y,z] = m.elements.slice(12,15);
      assert.ok(Math.abs(y-(17+x*.11-z*.03)) < .00001);
      assert.ok(Math.hypot(x,z) >= 9/24+.37);
      const pos = grass.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        point.fromBufferAttribute(pos,j).applyMatrix4(m);
        assert.ok(point.x > 0 && point.x < 4 && Math.abs(point.z) < 4);
      }
    }
    streetShadows(group);
    const shader = { ...T.ShaderLib.lambert, uniforms: {} };
    grass.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /instanceMatrix\[3\]/);
    assert.ok(shader.uniforms.walkShadows);
  }
});
test("Antrim at Broadway plants only mapped tree wells after draping on terrain", () => {
  const read = file => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + file + ".json.gz", import.meta.url))));
  const streets = read("streets");
  const {x,y} = crossingView("antrim");
  const finish = blockFinish(streets,read("sidewalks"),read("neighborhood-paint"),x,y,false);
  const mat = new T.MeshStandardMaterial({side:T.DoubleSide});
  const mats = Object.fromEntries(["walk","pave","grass","solid"].map(k=>[k,{mat,w:5,h:5}]));
  const g = new T.Group();
  drawGround(g,streets,[],x,y,mats,null,false,false,false,undefined,finish);
  drawTactile(g,x,y);
  rampGrades(g,x,y);
  drapeGround(g,createTerrain(elevation),x,y);
  const original = g.getObjectByName(sidewalk), pos = original.geometry.attributes.position;
  const before = pos.array.slice();
  const grass = plant(g,streets.trees,false,x,y);
  assert.ok(grass?.count > 0);
  assert.deepEqual(pos.array,before);
  const ray = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const m = new T.Matrix4();
  // Sample the nearest footprint anchors against the actual draped triangles.
  let count = 0;
  for (let i=0;i<grass.count;i++) {
    grass.getMatrixAt(i,m);
    const [east,h,south] = m.elements.slice(12,15);
    if (Math.hypot(east-x, south+y)>45) continue;
    ray.ray.origin.set(east,500,south);
    const hit = ray.intersectObject(original)[0];
    assert.equal(original.geometry.attributes.pavingType.getX(hit.face.a),4);
    assert.ok(Math.abs(hit.point.y-h)<.002);
    count++;
  }
  assert.ok(count>0);
  g.remove(grass);
  const small = plant(g,streets.trees,true,x,y);
  assert.ok(small.count < grass.count);
  assert.ok(small.geometry.index.count < grass.geometry.index.count);
});
