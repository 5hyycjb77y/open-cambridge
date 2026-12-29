import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusFade, parkFade, parkRange, parkWeight } from "./walk-groves.mjs";
import { stride, streetShadows } from "./walk-visibility.mjs";

test("the park arrives before the street camera can see it", () => {
  assert.equal(parkWeight(0), 1);
  assert.equal(parkWeight(Infinity), 0);
  for (let d = 1; d < parkRange; d++) {
    assert.ok(parkWeight(d) <= parkWeight(d - 1));
    assert.ok(parkWeight(d - 1) - parkWeight(d) < .01);
  }
  assert.equal(parkWeight(parkRange - stride - 55), 0);
});

function compile(material) {
  const { vertexShader, fragmentShader } = T.ShaderLib.lambert;
  const shader = { uniforms: {}, vertexShader, fragmentShader };
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /gl_FragCoord/);
  assert.ok(shader.uniforms.walkShadows);
  return shader;
}

test("canopy fades preserve the lighting hook and use a distinct program on small screens", () => {
  const keys = new Set();
  for (const mobile of [false, true]) {
    const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshLambertMaterial());
    mesh.receiveShadow = true;
    mesh.material.onBeforeCompile = shader => { shader.uniforms.bark = { value: true }; };
    campusFade(mesh, mobile);
    streetShadows(mesh);
    const shader = compile(mesh.material);
    assert.equal(shader.uniforms.bark.value, true);
    keys.add(mesh.material.customProgramCacheKey());
  }
  assert.equal(keys.size, 2);
});

test("the park shares seasonal color, blends both ways, and only draws both crowns inside the band", () => {
  const park = new T.Group(), tree = new T.MeshLambertMaterial();
  const season = { value: true };
  tree.onBeforeCompile = shader => { shader.uniforms.autumn = season; };
  park.userData.cellSize = 540;
  const camera = new T.PerspectiveCamera();
  const mesh = () => {
    const crown = new T.InstancedMesh(new T.BoxGeometry(), tree, 1);
    crown.receiveShadow = true;
    return crown;
  };
  for (const x of [270, -270]) {
    const lod = new T.LOD();
    lod.position.set(x, 0, 270);
    lod.addLevel(new T.Group().add(mesh()), 0);
    lod.addLevel(new T.Group().add(mesh()), 838, .05);
    park.add(lod);
  }
  const lamp = mesh();
  lamp.material = new T.MeshLambertMaterial();
  park.add(lamp);
  const opposite = new T.Mesh(new T.BoxGeometry(), new T.MeshLambertMaterial());
  opposite.receiveShadow = true;
  const update = parkFade(park, opposite);
  streetShadows(opposite);
  streetShadows(park);
  const [first, second] = park.children;
  const [{ object: near }, { object: far }] = first.levels;
  assert.equal(first.autoUpdate, false);
  const fine = near.children[0].material, coarse = far.children[0].material;
  assert.equal(coarse, second.levels[1].object.children[0].material);
  assert.notEqual(fine.customProgramCacheKey(), coarse.customProgramCacheKey());
  const a = compile(fine), b = compile(coarse), post = compile(lamp.material);
  for (const shader of [a, b]) {
    assert.equal(shader.uniforms.autumn, season);
    assert.equal(shader.uniforms.parkOpacity, post.uniforms.parkOpacity);
    assert.match(shader.vertexShader, /instanceMatrix/);
  }
  assert.match(a.fragmentShader, /grain < parkOpacity \* vCrown/);
  assert.match(b.fragmentShader, /grain >= parkOpacity \* vCrown/);
  assert.doesNotMatch(post.fragmentShader, /vCrown/);
  update(camera, 0);
  assert.equal(park.visible, false);
  assert.equal(opposite.visible, false);
  const bank = compile(opposite.material);
  assert.equal(bank.uniforms.parkOpacity, post.uniforms.parkOpacity);
  assert.doesNotMatch(bank.vertexShader, /parkEye/);
  for (const [range, n, f] of [[760, true, false], [816, true, true],
    [838, false, true], [816, true, true], [796, true, false]]) {
    camera.zoom = 1.5;
    camera.position.copy(first.position);
    camera.position.x += range * camera.zoom;
    update(camera, .375);
    assert.equal(park.visible, true);
    assert.equal(opposite.visible, true);
    assert.deepEqual([near.visible, far.visible], [n, f]);
    assert.equal(post.uniforms.parkOpacity.value, .375);
    assert.deepEqual(a.uniforms.parkEye.value.toArray(), [...camera.position.toArray(), camera.zoom]);
  }
});

test("river canopy clips complete offscreen runs, keeps compressed depth and restores after a turn", () => {
  const geometry = new T.BufferGeometry();
  const size = 384 * 3, positions = [], indices = [];
  for (const x of [-9000, 0, 9000]) {
    const start = positions.length / 3;
    positions.push(x - 1, 0, -4500, x + 1, 0, -4500, x, 1, -4500);
    for (let j = 0; j < size; j++) indices.push(start + j % 3);
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial());
  const park = new T.Group();
  park.userData.cellSize = 180;
  parkFade(park, mesh);
  const camera = new T.PerspectiveCamera(60, 1, .1, 2200);
  function draw(x, z) {
    camera.lookAt(x, 0, z);
    camera.updateMatrixWorld();
    mesh.onBeforeRender(null, null, camera);
    return { ...geometry.drawRange };
  }
  assert.deepEqual(draw(0, -1), { start: size, count: size });
  assert.deepEqual(draw(2, -1), { start: size * 2, count: size });
  assert.equal(draw(0, 1).count, 0);
  assert.deepEqual(draw(-2, -1), { start: 0, count: size });
  mesh.position.x = -9000;
  mesh.updateMatrixWorld();
  assert.deepEqual(draw(0, -1), { start: size * 2, count: size });
});

test("summer flecks follow both park tree levels and skip untextured objects", () => {
  const park = new T.Group(), cell = new T.LOD();
  park.userData.cellSize = 540;
  park.add(cell);
  const leaves = new T.MeshLambertMaterial({ alphaTest: .435 });
  const bark = new T.MeshLambertMaterial();
  for (const distance of [0, 838]) {
    const group = new T.Group();
    for (const material of [leaves, bark]) {
      const mesh = new T.InstancedMesh(new T.PlaneGeometry(), material, 1);
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    cell.addLevel(group, distance, .05);
  }
  parkFade(park, null, true);
  streetShadows(park);
  for (const { object } of cell.levels) {
    const [crown, trunk] = object.children;
    const shader = compile(crown.material);
    assert.match(shader.vertexShader, /instanceMatrix \* vec4\(transformed/);
    assert.equal(shader.fragmentShader.match(/vec3 summer =/g).length, 1);
    assert.equal(shader.uniforms.summerTime.value, 0);
    assert.equal(compile(trunk.material).uniforms.summerTime, undefined);
  }
});
