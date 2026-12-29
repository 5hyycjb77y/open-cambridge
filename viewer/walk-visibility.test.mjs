import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { runSlices, finishNow } from "./slices.mjs";
import { housesSteps, shellInputs } from "./houses.js";
import { aimAhead, needsBlock, outsideOverlap, ridingReach, avenueRange, shadowTile, snapShadow, streetShadows, shadowFade, corridorWeight, streetDensity, stride, walkDetail } from "./walk-visibility.mjs";

test("the camera settles into neighborhood haze before a corridor can unload", () => {
  assert.equal(corridorWeight(90), 1);
  assert.equal(corridorWeight(195), .5);
  assert.equal(corridorWeight(avenueRange - stride), 0);
  assert.equal(corridorWeight(Infinity), 0);
  for (const spring of [true, false]) {
    const fog = d => streetDensity(.0037, d, spring);
    assert.equal(fog(0), spring ? .00094 : .00056);
    assert.equal(fog(avenueRange - stride - 50), fog(Infinity));
    assert.equal(fog(525 - stride - 50), fog(Infinity));
    for (let d = 1; d <= avenueRange; d++) {
      assert.ok(fog(d) >= fog(d - 1));
      assert.ok(fog(d) - fog(d - 1) < .000016);
    }
  }
  assert.deepEqual(shadowTile(-97, 331), shadowTile(-100, 330));
});

test("a shadow tile move keeps the same world texels, sunlight direction and room for a tall roof", () => {
  for (const size of [1024, 2048]) for (const offset of [[205,150,90], [-250,87,125]]) {
    const light = new T.DirectionalLight(), ray = new T.Vector3(...offset);
    light.shadow.mapSize.setScalar(size);
    const camera = light.shadow.camera;
    Object.assign(camera, { left: -165, right: 165, bottom: -155, top: 155, near: 1, far: 1000 });
    camera.updateProjectionMatrix();
    const sample = (x, height, z) => {
      light.target.position.set(x, height, z);
      light.position.copy(light.target.position).add(ray);
      snapShadow(light);
      const delta = light.position.clone().sub(light.target.position);
      assert.ok(delta.length() > 600);
      assert.ok(delta.normalize().distanceTo(ray.clone().normalize()) < 1e-12);
      light.updateMatrixWorld();
      light.target.updateMatrixWorld();
      light.shadow.updateMatrices(light);
      return new T.Vector3(9672, 14, 1736).applyMatrix4(light.shadow.matrix).multiplyScalar(size);
    };
    const step = sample(9632, 18, 1792).sub(sample(9632, 21, 1680));
    for (const v of [step.x, step.y]) assert.ok(Math.abs(v - Math.round(v)) < 1e-8);
    light.dispose();
  }
});

test("street shadows taper once on shared materials without changing Three's other viewers", () => {
  const original = T.ShaderChunk.shadowmap_pars_fragment, block = new T.Group();
  const material = new T.MeshLambertMaterial(), geometry = new T.BoxGeometry();
  material.onBeforeCompile = s => { s.uniforms.original = { value: 1 }; };
  for (let i = 0; i < 2; i++) {
    const mesh = new T.Mesh(geometry, material);
    mesh.receiveShadow = true;
    block.add(mesh);
  }
  streetShadows(block);
  const key = material.customProgramCacheKey();
  streetShadows(block);
  const shader = { uniforms: {}, fragmentShader: T.ShaderLib.lambert.fragmentShader };
  material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.original.value, 1);
  assert.equal(shader.uniforms.walkShadows, shadowFade);
  assert.equal(shader.fragmentShader.split("uniform bool walkShadows;").length, 2);
  assert.match(shader.fragmentShader, /shadowIntensity \*=/);
  assert.equal(T.ShaderChunk.shadowmap_pars_fragment, original);
  assert.equal(material.customProgramCacheKey(), key);
  geometry.dispose();
  material.dispose();
});

test("the worker never replaces foreground trim during a 155 foot walk", () => {
  assert.ok(walkDetail.entry >= walkDetail.windows);
  assert.ok(walkDetail.windows >= walkDetail.shop);
  assert.ok(walkDetail.trim >= stride + 80);
  assert.ok(walkDetail.residential >= stride + 140);
  assert.ok(walkDetail.residential <= walkDetail.windows);
  for (const key of ["apartments", "commercial", "finish"]) {
    assert.ok(walkDetail[key] >= stride + 50, key);
    assert.ok(walkDetail[key] <= walkDetail.entry, key);
  }
  const lots = [0, stride, stride + 80, walkDetail.windows - 1, walkDetail.entry].map((x, i) =>
    Object.assign(["lot-" + i, 25, "BLDG", [], i], { box: [x, 0, x + 30, 20] }));
  assert.deepEqual(shellInputs(lots, 0, 0, undefined, walkDetail).houses.map(h => h.row), [4]);
});

test("an aborted build cannot alter the visible building's window count or picking state", async () => {
  const mats = Object.fromEntries(["boards", "shingle", "brick", "solid", "glass"].map(k =>
    [k, { mat: new T.MeshLambertMaterial({ map: new T.Texture() }) }]));
  const b = Object.assign(["house", 24, "BLDG", [[[0,0,300,0,300,200,0,200]]], 90000],
    { box: [0,0,30,20], windows: 42, detailed: true });
  const staged = new Map();
  let current = true;
  const build = () => housesSteps(new T.Group(), [b], new Set(), mats, false, {}, -500, 0,
    null, null, null, null, walkDetail, staged);
  await runSlices(build(), () => current, () => current = false, 0);
  assert.equal(staged.get(b).windows, 0);
  assert.equal(b.windows, 42);
  assert.equal(b.detailed, true);
  finishNow(build());
  Object.assign(b, staged.get(b));
  assert.equal(b.windows, 0);
  assert.equal(b.detailed, false);
});

test("a distant ride waits for its block and a new trip supersedes an old one", () => {
  const walk = [600, -800], bus = [3200, 1000], rail = [-3500, 400];
  assert.ok(needsBlock(bus, walk, null));
  assert.ok(outsideOverlap(bus, walk));
  assert.ok(!needsBlock([bus[0] + 60, bus[1]], walk, bus));
  assert.ok(needsBlock(rail, walk, bus));
  assert.ok(needsBlock(walk, walk, bus), "cancel a ride during the first load");
  assert.ok(!needsBlock(walk, walk, null));
  assert.ok(needsBlock(walk, bus, null));
  assert.ok(!outsideOverlap([walk[0] + stride + 30, walk[1]], walk));
});

// The fastest a visitor can pedal and fly, in feet a second, on a laptop that
// takes `build` seconds for a block.
test("a sprinting bike and a drone always have a finished block around them", () => {
  function sprint(speed, build, reach, aim) {
    let anchor = [0, 0], pending = null, done = 0, blocks = 0, furthest = 0;
    for (let t = 0; t < 120; t += .05) {
      const here = [speed * t, 0], next = aim ? aimAhead(here, [speed, 0], build) : here;
      if (pending && t >= done) { anchor = pending; pending = null; blocks++; }
      if (needsBlock(next, anchor, pending, reach)) { pending = next; done = t + build; }
      furthest = Math.max(furthest, Math.abs(here[0] - anchor[0]));
    }
    return { blocks, furthest };
  }
  assert.equal(sprint(25, 14, undefined, false).blocks, 0, "the case that never published a block");
  assert.ok(sprint(25, 14, ridingReach, true).blocks > 6);
  assert.ok(sprint(25, 6, ridingReach, true).furthest < walkDetail.windows);
  assert.ok(sprint(62, 5, ridingReach, true).furthest < walkDetail.windows);
  assert.deepEqual(aimAhead([600, -800], [0, 0], 8), [600, -800], "a stopped rider is the center");
});
