import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { grainMaps } from "./grain.js";

for (const pavement of [true, false]) {
  test((pavement ? "Sidewalk" : "Asphalt") + " repeats with stable normals and dry roughness", () => {
    const maps = grainMaps(pavement),
      again = grainMaps(pavement);
    for (const [key, map] of Object.entries(maps)) {
      assert.deepEqual(map.image.data, again[key].image.data);
      assert.equal(map.wrapS, T.RepeatWrapping);
      assert.equal(map.wrapT, T.RepeatWrapping);
      assert.equal(map.minFilter, T.LinearMipmapLinearFilter);
      assert.ok(map.generateMipmaps);
      assert.equal(map.colorSpace, T.NoColorSpace);
    }
    const { width, height, data } = maps.normalMap.image;
    let roughness = 0,
      seam = 0;
    for (let k = 0; k < data.length; k += 4) {
      const length = Math.hypot(data[k] - 127.5, data[k + 1] - 127.5, data[k + 2] - 127.5);
      assert.ok(data[k + 2] > 245 && Math.abs(length - 127.5) < 1);
      roughness += maps.roughnessMap.image.data[k + 1];
    }
    for (let y = 0; y < height; y++) {
      const k = 4 * width * y;
      seam += data[k + 4 * (width - 2)] - data[k + 4];
    }
    assert.ok(Math.abs(roughness / (width * height * 255) - 0.8) < 0.025);
    assert.ok(pavement ? seam / height > 25 : Math.abs(seam / height) < 4);
  });
}
