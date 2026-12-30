import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import * as T from "three";
import { roofPlan, roofSheet } from "./skyline-finish.mjs";
import { farCitySteps } from "./far-city.mjs";
import { skylineSteps } from "./avenue.mjs";
import { finishNow } from "./slices.mjs";

test("one mipmapped roof sheet contains four distinct finishes with aggregate and weathering", () => {
  const sheet = roofSheet();
  assert.equal(sheet, roofSheet());
  assert.equal(sheet.magFilter, T.LinearFilter);
  assert.equal(sheet.minFilter, T.LinearMipmapLinearFilter);
  assert.ok(sheet.generateMipmaps);
  assert.equal(sheet.wrapS, T.RepeatWrapping);
  assert.equal(sheet.wrapT, T.RepeatWrapping);
  const { width, height, data } = sheet.image;
  assert.equal(data.byteLength, 256 * 256 * 4);
  const prints = new Set();
  for (let k = 0; k < 4; k++) {
    let edge = 0, field = 0, min = 255, max = 0;
    for (let y = 0; y < height; y++) {
      edge += data[4*(y*width+2)+k];
      field += data[4*(y*width+120)+k];
      for (let x = 0; x < width; x++) {
        const sample = data[4*(y*width+x)+k];
        min = Math.min(min, sample);
        max = Math.max(max, sample);
      }
    }
    assert.ok(edge / field < .75);
    assert.ok(max - min > 100);
    prints.add(field);
  }
  assert.equal(prints.size, 4);
});

test("rolls align to the same long edge on either winding of a rotated building", () => {
  const points = [[50,20],[146,92],[110,140],[14,68]];
  for (const corners of [points, points.toReversed()]) {
    const plan = roofPlan(corners.flat().map(p => p*10));
    const [a, b, c, d] = points.map(p => plan(...p));
    const close = (a,b) => Math.abs(a-b) < .0001;
    assert.ok(close(a[0], d[0]) && close(a[1], b[1]));
    assert.ok(close(c[0], b[0]) && close(c[1], d[1]));
    assert.ok(close(c[0] - a[0], 2) && close(c[1] - a[1], 1));
  }
});

function compile(material) {
  const shader = { ...T.ShaderLib.lambert, uniforms: {} };
  material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.ocRoofSheet.value, roofSheet());
  assert.match(shader.fragmentShader, /textureGrad\(ocRoofSheet/);
  assert.match(shader.fragmentShader, /if \(ocOn > .5/);
  assert.match(shader.fragmentShader, /mix\(bay, farTone, blur\)/);
  return shader;
}

test("the actual Binney, Third and Kendall roofs share their draw and keep the detailed block mask", () => {
  const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const buildings = B.filter(b => [14511, 14574, 16899].includes(b[4]));
  assert.equal(buildings.length, 3);
  for (const b of buildings) {
    const xy = b[3][0][0], x = xy.filter((_,i) => !(i%2)), y = xy.filter((_,i) => i%2);
    b.box = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)].map(v => v/10);
  }
  const city = finishNow(farCitySteps({
    buildings, from: [5900, -3000], group: new T.Group(), heightOf: b => b[1],
    colorOf: () => 0x916557, terrain: { elevationAt: () => 0 },
  }));
  city.hide([14511]);
  const seen = new Set(), materials = new Set();
  for (const tile of city.tiles) {
    assert.equal(tile.meshes.length, 1);
    const { geometry, material } = tile.meshes[0];
    materials.add(material);
    const { uv, normal, row, position } = geometry.attributes;
    assert.ok(uv.array.every(Number.isFinite));
    for (let i = 0; i < row.count; i++) {
      if (normal.getY(i) !== 1) continue;
      assert.ok(Math.abs(position.getY(i) - buildings.find(b => b[4] === row.getX(i))[1]) < .001);
      if (uv.getX(i) || uv.getY(i)) seen.add(row.getX(i));
    }
  }
  assert.equal(materials.size, 1);
  assert.deepEqual(seen, new Set([14511, 14574, 16899]));
  const shader = compile([...materials][0]);
  assert.equal(shader.uniforms.drawn.value.image.data[14511], 255);
  assert.equal(shader.uniforms.drawn.value.image.data[14574], 0);
});

test("the intermediate skyline uses the same roof sheet for a loaded survey mesh", () => {
  const b = ["test", 90, "BLDG", [[[0,0,1000,0,1000,600,0,600]]], 91234, []];
  b.box = [0,0,100,60];
  const model = { vertices: [0,0,90,100,0,90,100,60,90,0,60,90,0,0,0], index: [0,1,2,0,2,3,0,4,1], floor: 0 };
  const mesh = finishNow(skylineSteps({ group: new T.Group(), all: [b], near: [], x: 0, y: 0, modelFor: () => model }));
  assert.equal(mesh.geometry.attributes.position.count, model.index.length);
  assert.ok(mesh.geometry.attributes.uv.array.slice(0,12).some(x => x !== 0));
  assert.deepEqual(mesh.userData.modeled, [91234]);
  compile(mesh.material);
});
