import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { finishNow } from "./slices.mjs";
import { landmarks } from "./boston-landmarks.mjs";
import { neighborSteps } from "./neighbors.mjs";

test("High preserves both sign faces and batches the stadium into existing scenery", () => {
  const walls = new T.MeshLambertMaterial();
  const make = detailed => finishNow(landmarks({ walls, groundAt: () => 8, detailed }));
  const basic = make(false), high = make(true);
  const building = g => g.getObjectByName("Landmark buildings");
  const tris = g => building(g).geometry.attributes.position.count / 3;
  assert.equal(high.children.length,basic.children.length);
  assert.ok(tris(high) > tris(basic) && tris(high) - tris(basic) < 5000);
  const boards = high.children.filter(m => m.name === "Citgo sign");
  assert.equal(boards.length,2);
  assert.equal(boards[0].material,boards[1].material);
  assert.equal(high.userData.topAt(4390,-10402),basic.userData.topAt(4390,-10402));
  assert.ok(building(high).geometry.attributes.position.array.every(Number.isFinite));
  // The bowl stays open to the river and the field is visible from above.
  const eye = new T.Vector3(-3450,360,3080), field = new T.Vector3(-3951,8.2,4128);
  const ray = new T.Raycaster(eye,field.clone().sub(eye).normalize());
  assert.ok(ray.intersectObject(building(high))[0]?.point.distanceTo(field)<.1);
});

test("the single granite mesh keeps the surveyed Bunker Hill silhouette and picking behavior", () => {
  const data = JSON.parse(gunzipSync(readFileSync(new URL("../walk/neighbors/charlestown.json.gz",import.meta.url))));
  const town = finishNow(neighborSteps({ data, detailed:true, air:{value:.001} }));
  const [x,y,base,top,width] = data.monuments[0];
  const obelisk = town.group.getObjectByName("Bunker Hill Monument");
  const box = new T.Box3().setFromObject(obelisk);
  assert.deepEqual(box.min.toArray(), [x-width/2,base,-y-width/2]);
  assert.deepEqual(box.max.toArray(), [x+width/2,top,-y+width/2]);
  assert.ok(obelisk.geometry.attributes.position.count<1200);
  const hits=[];
  obelisk.raycast(null,hits);
  assert.equal(hits.length,0);
});
