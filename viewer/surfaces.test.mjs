import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { finishNow } from "./slices.mjs";
import { streetMaterials } from "./surfaces.js";

function street(t) {
  const { document, Path2D } = globalThis;
  t.after(() => {
    if (document === undefined) delete globalThis.document;
    else globalThis.document = document;
    if (Path2D === undefined) delete globalThis.Path2D;
    else globalThis.Path2D = Path2D;
  });
  globalThis.Path2D = class { moveTo() {} lineTo() {} closePath() {} };
  globalThis.document = {
    createElement() {
      const ctx = {
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) }),
        putImageData() {}, save() {}, restore() {}, resetTransform() {}, fillRect() {},
        beginPath() {}, rect() {}, clip() {}, stroke() {},
        setTransform(a, b, c, d, x, y) { this.offset = [x, y]; },
      };
      return { getContext: () => ctx };
    },
  };
  const source = Object.fromEntries(["solid", "boards", "shingle", "brick", "pave", "walk", "grass"]
    .map(k => [k, { mat: new T.MeshLambertMaterial({ map: new T.Texture() }) }]));
  return streetMaterials(source, 64);
}

function block(mats, paved = false) {
  const group = new T.Group();
  group.userData = { paved, localCurbs: [[0, 0, 50, 20]] };
  for (const key of ["pave", "walk", "grass", "curb"])
    group.add(new T.Mesh(new T.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), mats[key].mat));
  return group;
}

function checkBlock(group, field) {
  for (const mesh of group.children.slice(0, 3)) {
    assert.equal(mesh.material.aoMap, field);
    assert.equal(mesh.geometry.attributes.uv1.count, 4);
  }
  assert.equal(group.children[3].geometry.attributes.uv1, undefined, "curbs stay unshaded");
}

test("a cancelled ground upload leaves the visible block intact and the next swap reuses its canvas", t => {
  const surfaces = street(t);
  const { mats, prepare, bake } = surfaces;
  const first = block(mats);
  bake(first, [], 0, 0);
  const front = mats.pave.mat.aoMap, version = front.version;
  const offset = map => map.image.getContext("2d").offset;
  const uploads = [];
  const renderer = { initTexture(map) { uploads.push(map); } };

  const cancelled = prepare(block(mats), [], 20, 30, renderer);
  while (!uploads.length) assert.equal(cancelled.next().done, false, "upload must yield before publication");
  cancelled.return();
  const [back] = uploads;
  assert.notEqual(back.image, front.image);
  assert.deepEqual(offset(back), [30, 35]);
  assert.equal(back.channel, 1);
  assert.equal(back.anisotropy, front.anisotropy);
  checkBlock(first, front);

  const next = block(mats);
  // Entrance paving joins the ground after the UV snapshot. Its independent
  // material still needs to follow the same field as the adjacent sidewalk.
  const slab = new T.Mesh(new T.PlaneGeometry(2, 3), mats.walk.mat.clone());
  const ground = { children: [...next.children, slab] };
  const publish = finishNow(prepare(next, [], 60, -40, renderer, ground));
  assert.equal(uploads.length, 2);
  assert.equal(uploads[1], back);
  assert.deepEqual(offset(back), [26, 28], "the abandoned image was repainted");
  assert.deepEqual(offset(front), [32, 32]);
  assert.equal(front.version, version);
  checkBlock(first, front);
  assert.equal(slab.material.aoMap, front, "the entrance waits for publication");
  const warmed = back.version;
  publish();
  checkBlock(next, back);
  assert.equal(slab.geometry.attributes.uv1, undefined, "only the original pavement receives UVs");
  assert.equal(slab.material.aoMap, back, "late entrance paving shares the published field");
  assert.equal(back.version, warmed, "publish must not trigger a second upload");

  const river = block(surfaces.waterfront, true);
  const swap = finishNow(prepare(river, [], -10, 10, renderer));
  assert.equal(uploads[2], front);
  assert.equal(back.version, warmed);
  checkBlock(next, back);
  swap();
  checkBlock(river, front);
  assert.notEqual(river.children[2].material, mats.grass.mat, "avenue turf has its own material");

  // The regular pavement materials skipped the river block. A forced jump
  // must rebind those materials without painting over the river too early.
  const home = block(mats), before = front.version;
  const jump = finishNow(prepare(home, [], -30, 20, null));
  assert.equal(front.version, before);
  checkBlock(river, front);
  jump();
  checkBlock(home, front);
  assert.equal(front.version, before + 1);
  assert.deepEqual(offset(front), [35, 34]);
  assert.equal(uploads.length, 3);
});
