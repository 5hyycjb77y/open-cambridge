import { test } from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { facadeBatches } from "./avenue-batches.mjs";

test("lettering keeps its pixel insets and picking rows on compact desktop and mobile sheets", t => {
  const doc = globalThis.document;
  t.after(() => {
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  });
  let canvases = 0, painted = 0;
  const ctx = {
    save() {}, translate() {}, scale() {}, restore() {}, fillRect() {}, strokeRect() {},
    measureText: () => ({ width: 120 }),
    fillText() { painted++; },
  };
  globalThis.document = {
    createElement() {
      canvases++;
      return { getContext: () => ctx };
    },
  };
  for (const mobile of [false, true]) for (const count of [0, 1, 3, 4, 5, 9, 31, 64, 65]) {
    const group = new Group();
    const pens = facadeBatches(group, null, null, mobile);
    const draw = (id, row) => {
      const { sign } = pens.writer({ X: 10, Y: 10, row, u: 1, v: 0 });
      sign(1, 10, 2, 5, 1, "Shop " + id, 0, 0xffffff);
    };
    painted = canvases = 0;
    for (let i = 0; i < count; i++) draw(i, 100 + i);
    // A second face can point at the same label even when the sheet is full.
    if (count) draw(0, 200);
    const maps = pens.finish();
    const labels = Math.min(64, count), perSheet = mobile ? 4 : 64;
    assert.equal(maps.length, Math.ceil(labels / perSheet));
    assert.equal(canvases, maps.length);
    assert.equal(painted, labels);
    assert.equal(group.children.length, maps.length);
    for (const [sheet, map] of maps.entries()) {
      const mesh = group.children[sheet];
      assert.equal(mesh.material.map, map);
      const start = sheet * perSheet, size = Math.min(perSheet, labels - start);
      const { width, height } = map.image;
      assert.equal(width, Math.min(4, size) * 512);
      assert.equal(height, Math.ceil(size / 4) * 96);
      const uv = mesh.geometry.attributes.uv;
      const faces = size + (sheet === 0 ? 1 : 0);
      assert.equal(uv.count, 4 * faces);
      for (let n = 0; n < faces; n++) {
        const i = n % size, x = (i % 4) * 512, y = Math.floor(i / 4) * 96;
        const row = n === size ? 200 : start + n + 100;
        assert.equal(mesh.userData.rows[n * 2], row);
        assert.equal(mesh.userData.rows[n * 2 + 1], row);
        for (const [a, b, k] of [[3, 93, 0], [509, 93, 1], [509, 3, 2], [3, 3, 3]]) {
          assert(Math.abs(width * uv.getX(4 * n + k) - x - a) < .001);
          assert(Math.abs(height * (1 - uv.getY(4 * n + k)) - y - b) < .001);
        }
      }
    }
  }
});

test("splitting a street into trim cells preserves rows, transforms, sill grades and colors", () => {
  function draw(cell) {
    const group = new Group();
    const pens = facadeBatches(group, null, null, true, "District", cell);
    for (const [row, X] of [[42, -205], [43, -194], [75, 8], [88, 400]]) {
      const pen = pens.writer({ X, Y: 3, w: 20, u: 1, v: 0, row, trimGrade: row / 4 });
      pen.box(10, 2, .3, 18, .4, .5, 0x865432);
      pen.box(5, 3, .3, 2, 4, .2, 0x345678);
    }
    pens.finish();
    const seen = [];
    for (const mesh of group.children) {
      assert.ok(mesh.userData.seatTrim);
      assert.ok(mesh.castShadow && mesh.receiveShadow);
      for (let i = 0; i < mesh.count; i++) {
        seen.push([mesh.userData.instances[i], mesh.userData.trimGrades[i],
          ...mesh.instanceMatrix.array.slice(16 * i, 16 * i + 16),
          ...mesh.instanceColor.array.slice(3 * i, 3 * i + 3)]);
      }
    }
    return { seen, count: group.children.length };
  }
  const together = draw(), split = draw(165);
  assert.equal(together.count, 1);
  assert.equal(split.count, 3);
  assert.equal(split.seen.length, 8);
  assert.deepEqual(split.seen, together.seen);
});
