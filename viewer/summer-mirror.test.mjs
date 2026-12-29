import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { isCharles, riverWater } from "./memorial-water.mjs";
import { Batch } from "./ground.js";
import { createTerrain, drapeGround } from "./terrain.js";
import { reflectCamera, clipBelowStreet } from "./rain.js";
import { visibleWater, cropMirror } from "./summer-mirror.mjs";
import { summerWater } from "./summer-ground.mjs";

function surface(poly,height,name) {
  const g = new T.Group(), batch = new Batch({mat:riverWater(),w:1,h:1});
  batch.plane(poly,height);
  batch.mount(g,name);
  return g;
}

test("opposite bank enters the mirror on a turn, disappears on looking inland, and keeps time", () => {
  const ground = surface([[-350,650, 350,650, 350,900, -350,900]],0,"Open water below bridges");
  const camera = new T.PerspectiveCamera(55,1.6,.1,1200), dome = new T.Object3D();
  camera.position.set(0,12,0);
  const uniforms = riverWater().uniforms;
  const renderer = {
    shadowMap:{needsUpdate:false}, renders:0,
    getDrawingBufferSize(v){v.set(1280,720);},
    getRenderTarget(){return this.target;},
    setRenderTarget(t){this.target=t;},
    render(){
      this.renders++;
      assert.ok(this.target.viewport.z < this.target.width*.8);
      assert.ok(this.target.viewport.w < this.target.height*.35);
    },
  };
  function draw(time) {
    summerWater(renderer,null,camera,true,ground,dome,2,time);
    assert.equal(uniforms.time.value,time);
  }
  draw(1);
  assert.equal(renderer.renders,1);
  assert.equal(uniforms.reflection.value,1);
  camera.lookAt(0,12,100);
  draw(2);
  assert.equal(renderer.renders,1);
  assert.equal(uniforms.reflection.value,0);
  assert.equal(uniforms.mirrored.value,null);
  camera.lookAt(0,12,-100);
  draw(3);
  assert.equal(renderer.renders,2);
  camera.lookAt(0,112,-100);
  draw(4);
  assert.equal(renderer.renders,2);
});

test("a crossing water plane remains visible even with every vertex off screen", () => {
  const g = surface([[-3000,-3000,3000,-3000,3000,3000,-3000,3000]],0,"Charles River");
  const cam = new T.PerspectiveCamera(40,.5,.35,17000);
  cam.position.set(0,8,0);
  cam.lookAt(0,0,-7);
  const crop = visibleWater(g,cam,1,0);
  assert.ok(crop && crop.left<-.99 && crop.right>.99 && crop.top>.99 && crop.bottom<-.99);
});

test("actual Riverside water stays inside a cropped reflection on landscape and portrait turns", () => {
  const read = path => readFileSync(new URL("../"+path,import.meta.url));
  const {water} = JSON.parse(gunzipSync(read("walk/sites.dat")));
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")),water);
  const ground = surface(water.find(isCharles),-4.5,"Charles River");
  drapeGround(ground,terrain,-1010,-7140);
  const vertices = ground.children[0].geometry.attributes.position;
  const eye = new T.PerspectiveCamera(), dir = new T.Vector3(), src = new T.Vector3();
  const target = new T.WebGLRenderTarget(768,432), scale = new T.Vector2();
  let pixels=0, skipped=0, checked=0;
  for (const aspect of [1.78,.46]) {
    const cam = new T.PerspectiveCamera(60,aspect,.35,17000);
    cam.position.set(-1010,12,7140);
    for (let i=0;i<36;i++) {
      const turn = i*Math.PI/18;
      cam.lookAt(-1010+Math.sin(turn),11.92,7140-Math.cos(turn));
      cam.rotateZ(.18*Math.cos(turn));
      const view=visibleWater(ground,cam,2,1);
      if (view) {
        reflectCamera(cam,eye,dir,view.height);
        cropMirror(target,eye,view,scale);
        clipBelowStreet(eye,cam,view.height,undefined,.045);
        pixels+=scale.x*scale.y;
      } else skipped++;
      for (let j=0;j<vertices.count;j+=47) {
        src.fromBufferAttribute(vertices,j).project(cam);
        if (Math.abs(src.x)>1 || Math.abs(src.y)>1 || Math.abs(src.z)>1) continue;
        assert.ok(view);
        src.fromBufferAttribute(vertices,j).project(eye);
        assert.ok(Math.abs(src.x)<.86 && Math.abs(src.y)<.86 && Number.isFinite(src.z));
        checked++;
      }
    }
  }
  assert.ok(skipped>8);
  assert.ok(checked>600);
  assert.ok(pixels<72*.60);
});
