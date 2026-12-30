import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { summerTurfSteps } from "./summer-turf.mjs";
import { finishNow } from "./slices.mjs";
import { drawGround } from "./ground.js";
import { createTerrain, drapeGround } from "./terrain.js";
import { streetShadows } from "./walk-visibility.mjs";
import { dispose } from "./dispose.js";
import elevation from "../data/terrain.json" with { type: "json" };

const flat = { elevationAt: () => 0 };
const lawn = "Ground and verges";
function square(name, height, west=-10, east=10) {
  const g = new T.PlaneGeometry(east-west,20).rotateX(-Math.PI/2);
  g.translate((east+west)/2,height,0);
  const mesh = new T.Mesh(g);
  mesh.name = name;
  return mesh;
}

function grow(g, x=0, y=0, compact=false, terrain=flat, paving) {
  const start = g.children.length;
  finishNow(summerTurfSteps(g, terrain, x, y, compact, paving));
  if (g.children.length === start) return;
  assert.equal(g.children.length, start+1);
  const mesh = g.children[start], geo = mesh.geometry;
  assert.ok(geo.isInstancedBufferGeometry);
  assert.ok(geo.index.count*geo.instanceCount/3 <= (compact ? 27000 : 101000));
  assert.equal(mesh.castShadow, false);
  assert.equal(mesh.receiveShadow, true);
  streetShadows(g);
  const shader = {...T.ShaderLib.lambert, uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert.ok(shader.uniforms.walkShadows && shader.uniforms.turfClock && shader.uniforms.turfTile);
  assert.match(shader.vertexShader,/attribute vec4 turfRoot/);
  const map = shader.uniforms.turfBase.value;
  const {x:west,y:south,z:step,w:period} = shader.uniforms.turfGrid.value;
  const tile = geo.attributes.turfRoot;
  function* roots() {
    const {data,width} = map.image;
    for (let i = 0; i < data.length; i++) {
      if (data[i] < -9000) continue;
      const u = west+i%width, v = south+Math.floor(i/width);
      const a = ((u%period)+period)%period, b = ((v%period)+period)%period;
      const p = b*period+a;
      yield [(u-a+tile.getX(p))*step, data[i], (v-b+tile.getY(p))*step];
    }
  }
  return {map,roots};
}

test("ignore continuous floor, missing lawns and asphalt-only blocks", () => {
  for (const h of [-4.65,-.27,0,.39])
    assert.equal(grow(new T.Group().add(square(lawn,h))),undefined);
  assert.equal(grow(new T.Group().add(square("Roads, parking and driveways",.31))),undefined);
  assert.equal(grow(new T.Group().add(square(lawn,.31),square("Sidewalks and footpaths",.39))),undefined);
});

test("illustrated paths cut only their occupied strips from a measured lawn", () => {
  for (const compact of [false,true]) {
    const g=new T.Group().add(square(lawn,.31),
      square("Illustrated house walks",.356,-8,-6),
      square("Illustrated entrance paving",.34,-2,2),
      square("Illustrated gravel",.325,6,8));
    const {roots}=grow(g,0,0,compact);
    const sides=new Set();
    for (const [x] of roots()) {
      assert.ok(Math.abs(x)>2.349 && Math.abs(Math.abs(x)-7)>1.349);
      sides.add(Math.sign(x)*(Math.abs(x)>7 ? 2 : 1));
    }
    assert.equal(sides.size,4);
    dispose(g);
  }
});

test("packed house paving masks exactly the same roots as a separate walk", () => {
  for (const compact of [false,true]) {
    const path = square("Illustrated house walks", .39, -4, 3);
    const a = new T.Group().add(square(lawn,.31), path);
    const b = new T.Group().add(square(lawn,.31));
    const paving = path.geometry.toNonIndexed();
    const packed = grow(b,0,0,compact,flat,paving.attributes.position.array);
    const separate = grow(a,0,0,compact);
    assert.deepEqual([...packed.roots()], [...separate.roots()]);
    assert.ok([...packed.roots()].every(([x]) => x < -4 || x > 3));
    paving.dispose();
    dispose(a);
    dispose(b);
  }
});

test("a measured turf cell stays put through a block change, leaving room around paths", () => {
  for (const compact of [false,true]) {
    const make = () => new T.Group().add(square(lawn,.31),square("Paths below bridges",.31,-10,0),
      square("Roads, parking and driveways",0,7,10),square("Open water below bridges",-.13,4,5));
    const g = make(), {map,roots} = grow(g,0,0,compact);
    const visible = [...roots()];
    assert.ok(visible.length > 35);
    for (const [x,h,z] of visible) {
      assert.ok(x > .349 && x < 6.651 && Math.abs(x-4.5) > .849);
      assert.ok(Math.abs(z)<10 && Math.abs(h-.31)<.001);
    }
    assert.deepEqual([...grow(make(),-152,0,compact).roots()],visible);
    assert.equal(grow(g),undefined);
    let released = false;
    map.addEventListener("dispose",() => released = true);
    dispose(g);
    assert.equal(released,true);
  }
});

test("actual draped Harvard Yard roots agree with the measured lawn triangles and avoid roads", () => {
  const read = file => JSON.parse(gunzipSync(readFileSync(new URL("../walk/"+file,import.meta.url))));
  const streets = read("streets.json.gz"), {water} = read("sites.dat");
  const x = -1645, y = -1254, g = new T.Group();
  const m = {mat:new T.MeshLambertMaterial({side:T.DoubleSide}),w:1,h:1};
  drawGround(g,streets,water,x,y,{grass:m,walk:m,pave:m,solid:m});
  const terrain = createTerrain(elevation,water);
  drapeGround(g,terrain,x,y);
  const surface = g.getObjectByName(lawn);
  const hard = g.children.filter(o => o.name !== lawn && o.name !== "Street lights");
  const {roots} = grow(g,x,y,false,terrain);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0,-1,0));
  let count = 0;
  for (const [a,h,b] of roots()) {
    if (Math.hypot(a-x,b+y)>16) continue;
    ray.ray.origin.set(a,500,b);
    const hit = ray.intersectObject(surface)[0];
    assert.ok(Math.abs(hit.point.y-h)<.002);
    assert.equal(ray.intersectObjects(hard).length,0);
    if (++count >= 20) break;
  }
  assert.equal(count,20);
});

test("bluegrass, ryegrass and creeping red fescue share a draw and respect the 0.35 ft edge", () => {
  for (const compact of [true,false]) {
    const g = new T.Group().add(square(lawn,.31));
    grow(g,0,0,compact);
    const mesh = g.children[1], {position,redFescue,ryegrass} = mesh.geometry.attributes;
    // Count distinct rooted leaves and compare cut height in survey feet
    // before wind and patch variation. Geometry is shared across species.
    const {normal} = mesh.geometry.attributes;
    assert.notEqual(normal.getZ(0),normal.getZ(1));
    assert.equal(mesh.geometry.index.count / 3, compact ? 15 : 23);
    const bladeWidth = type => Math.hypot(type.getX(0)-type.getX(1),type.getZ(0)-type.getZ(1));
    assert.ok(bladeWidth(redFescue)<bladeWidth(position));
    assert.ok(bladeWidth(ryegrass)>bladeWidth(position));
    assert.ok(redFescue.getY(2)>redFescue.getY(4),"fine blade turns back down");
    assert.ok(ryegrass.getY(2)<ryegrass.getY(4),"upright rye");
    for (const type of [position,redFescue,ryegrass]) {
      assert.equal(type.count,position.count);
      let bases = 0, tallest = 0;
      for (let i=0; i<type.count; i++) {
        if (type.getY(i)<0) bases++;
        tallest = Math.max(tallest,type.getY(i));
        const reach = Math.hypot(type.getX(i),type.getZ(i));
        const wind = .14*Math.max(0,type.getY(i));
        assert.ok(reach+wind<.35);
      }
      assert.equal(bases/2, compact ? 9 : 13);
      assert.ok(tallest>.24 && tallest<.36);
    }
  }
});
