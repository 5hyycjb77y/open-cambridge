import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { distantBostonSteps, groundAt } from "./boston-distance.mjs";
import { finishNow } from "./slices.mjs";

const read = file => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + file, import.meta.url))));
const data = read("boston-distance.json.gz");
const scene = finishNow(distantBostonSteps(data, new T.Texture(), new T.FogExp2()));
const [land, ...tiles] = scene.group.children;
const roofs = [];
for (const [i,j,parts] of data.roofs) {
  for (let p=0; p<parts.length; p+=6) roofs.push([i*data.tile+parts[p], j*data.tile+parts[p+1]]);
}

test("neighborhoods beyond the skyline have real roof clusters, with room for the detailed core", () => {
  const near = (x,y,radius) => roofs.filter(([a,b]) => Math.hypot(a-x,b-y) <= radius).length;
  assert.ok(roofs.length > 75000 && roofs.length < 90000);
  for (const [name,x,y] of [
    ["Roxbury",6452,-20731], ["Dorchester",14360,-27980], ["South Boston",17913,-14477],
    ["East Boston",20537,114], ["Hyde Park",-3042,-44827], ["Mattapan",6672,-38222],
    ["Brighton",-10762,-10604], ["West Roxbury",-10121,-35017], ["Jamaica Plain",-426,-24772],
  ]) assert.ok(near(x,y,2000) > 500,name);
  for (const [name,x,y] of [["Cambridge",0,0],["Allston",-3950,-4600],["Back Bay",8000,-10500],["State House",13050,-7090]])
    assert.equal(near(x,y,500), 0, name);
});

test("every instanced block stands on the relief, cannot be picked and has no underside", () => {
  let count = 0;
  for (const mesh of tiles) {
    const {geometry, material} = mesh;
    const {origin, sizeFeet, bearing} = geometry.attributes;
    assert.ok(geometry.isInstancedBufferGeometry && origin.array.every(Number.isFinite));
    assert.ok(sizeFeet.array.every(v => v >= 8) && bearing.array.every(Number.isFinite));
    assert.equal(geometry.index.count, 30);
    assert.equal(material.depthWrite, false);
    assert.ok(mesh.renderOrder > land.renderOrder);
    const hits = [];
    mesh.raycast(null,hits);
    assert.equal(hits.length,0);
    for (let k=0; k<origin.count; ++k) {
      const z = groundAt(data.terrain, origin.getX(k), origin.getZ(k));
      assert.ok(Math.abs(origin.getY(k)-z) < .001);
      count++;
    }
  }
  assert.equal(count, roofs.length);
  // The first vertex of PlaneGeometry is northwest. Check the triangle
  // under an interior point independently with a downward ray.
  const ray = new T.Raycaster(new T.Vector3(6452,2000,20731), new T.Vector3(0,-1,0));
  const [hit] = ray.intersectObject(new T.Mesh(land.geometry, land.material));
  assert.ok(Math.abs(hit.point.y - groundAt(data.terrain,6452,20731)) < .001);
});

test("south-facing flight sees distant neighborhoods beyond both camera limits", () => {
  for (const compact of [false,true]) {
    const cam = new T.PerspectiveCamera(61, 1.6, .25, compact ? 9000 : 17000);
    cam.position.set(0,2000,0);
    cam.lookAt(0,40,23000);
    const projection = cam.projectionMatrix.clone();
    scene.update(cam,2000,compact,0,false,true);
    assert.ok(scene.group.visible && !land.visible);
    assert.ok(cam.projectionMatrix.equals(projection));
    const count = () => tiles.reduce((n,mesh) => n + (mesh.visible ? mesh.geometry.instanceCount : 0),0);
    let far = 0;
    for (const mesh of tiles.filter(m => m.visible)) {
      const origin = mesh.geometry.attributes.origin;
      for (let k=0; k<mesh.geometry.instanceCount; ++k) if (origin.getZ(k) > 40000) far++;
    }
    assert.ok(far > 500 && count() > 9000 && count() < (compact ? 13000 : 32000));
    scene.update(cam,2000,compact,1,true,false);
    assert.ok(land.visible && count() < 5000);
    assert.ok(land.material.uniforms.brightness.value < .2);
    cam.lookAt(0,0,-23000);
    scene.update(cam,2000,compact,0,false,false);
    assert.ok(count() < 100);
    scene.update(cam,0,compact,0,false,false);
    assert.ok(!scene.group.visible);
  }
});

test("no roofs can float while both backdrops are absent", () => {
  const view = finishNow(distantBostonSteps(data, null, new T.FogExp2()));
  view.update(new T.PerspectiveCamera(), 2000, false, 0, false, false);
  assert.ok(!view.group.visible);
});
