import test from "node:test";
import assert from "node:assert/strict";
import { RepeatWrapping, SRGBColorSpace } from "three";
import { brickPixels, boardPixels, trialTextures, setWallFinish } from "./oc-materials.js";

test("wall finishes default on independently of lighting and pavement", () => {
  for (const search of ["", "?surfaces=basic", "?light=rain"]) assert.equal(trialTextures(search), true);
  for (const search of ["?textures=0", "?textures=yes"]) {
    assert.equal(trialTextures(search), false);
  }
  assert.equal(trialTextures("?surfaces=basic&textures=1&light=rain"), true);
});

for (const [name, paint, size] of [["brick", brickPixels, 576], ["boards", boardPixels, 512]]) {
  test(name + " has repeatable opaque color and no unexpected seams", () => {
    const data = new Uint8ClampedArray(4 * size * size), copy = data.slice();
    paint(data);
    copy.fill(101);
    paint(copy);
    assert.deepEqual(data, copy);
    // Compare the horizontal closure with ordinary side-by-side pixels. Across
    // the vertical repeat the join must look like the other bed joints or laps.
    let total = 0, closure = 0;
    const rows = [];
    for (let y = 0; y < size; y++) {
      let delta = 0;
      for (let x = 0; x < size; x++) {
        const p = (y * size + x) * 4;
        assert.equal(data[p + 3], 255);
        const next = (y * size + (x + 1) % size) * 4;
        const below = (((y + 1) % size) * size + x) * 4;
        const diff = Math.abs(data[p + 1] - data[next + 1]);
        if (x === size - 1) closure += diff;
        total += diff;
        delta += Math.abs(data[p + 1] - data[below + 1]);
      }
      rows.push(delta / size);
    }
    assert.ok(total > size * size);
    assert.ok(closure * size < 1.5 * total);
    const end = rows.pop();
    const repeats = rows.filter((x) => Math.abs(x - end) < 12);
    assert.ok(end > 10 && repeats.length > 8);
  });
}

// A CPU-only canvas stand-in records what is passed to putImageData. The tests
// below check the material bindings and isolate changes to two texture buffers.
// Browser QA is still needed for the actual canvas paint and the rendered scene.
async function sample(search) {
  const before = { document: globalThis.document, location: globalThis.location };
  try {
    globalThis.location = { search };
    globalThis.document = {
      createElement() {
        const canvas = {};
        const noop = () => {};
        canvas.getContext = () => ({
          createLinearGradient: () => ({ addColorStop: noop }),
          fillRect: noop, beginPath: noop, arc: noop, fill: noop,
          moveTo: noop, lineTo: noop, stroke: noop,
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
          getImageData: (_, __, w, h) => ({ data: canvas.data?.slice() || new Uint8ClampedArray(w * h * 4).fill(110) }),
          putImageData: ({ data }) => { canvas.data = data; },
        });
        return canvas;
      },
    };
    // Separate imports restart the base renderer's shared random sequence.
    const { materials } = await import("./finishes.js" + search);
    const mats = materials();
    setWallFinish(mats, trialTextures(search));
    return mats;
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
}

test("the same shared materials and map settings are used, with only two illustrated albedos changed", async () => {
  const standard = await sample("?textures=0");
  const defaults = await sample("");
  const on = await sample("?textures=1");
  assert.deepEqual(Object.keys(standard), Object.keys(on));
  for (const key of Object.keys(standard)) {
    const a = standard[key], b = on[key];
    assert.deepEqual([a.w, a.h, a.mat.type], [b.w, b.h, b.mat.type]);
    const base = a.mat.map, trial = b.mat.map;
    if (!base) {
      assert.equal(trial, null);
      continue;
    }
    assert.equal(trial.wrapS, RepeatWrapping);
    assert.equal(trial.wrapT, RepeatWrapping);
    assert.equal(trial.colorSpace, SRGBColorSpace);
    for (const k of ["width", "height"]) assert.equal(trial.image[k], base.image[k]);
    assert.deepEqual(trial.image.data, defaults[key].mat.map.image.data);
    if (key === "brick" || key === "boards") assert.notDeepEqual(base.image.data, trial.image.data);
    else assert.deepEqual(base.image.data, trial.image.data);
  }
});

test("turning off the detail restores the same original pixel values and textures", async () => {
  const old = await sample("?textures=0"), mats = await sample("?textures=1");
  const map = mats.brick.mat.map, version = map.version;
  setWallFinish(mats, true);
  assert.equal(map.version, version);
  setWallFinish(mats, false);
  assert.equal(map, mats.brick.mat.map);
  for (const k of ["boards", "brick"]) {
    assert.deepEqual(mats[k].mat.map.image.data, old[k].mat.map.image.data);
  }
});
