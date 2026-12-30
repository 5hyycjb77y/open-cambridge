import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import test from "node:test";
import { Group } from "three";
import { aerialRoof } from "./aerial-roof.mjs";
import samples from "../walk/aerial-roofs/colors.json" with { type: "json" };
import { skylineSteps } from "./avenue.mjs";
import { fallback } from "./building-geometry.mjs";
import { farCitySteps } from "./far-city.mjs";
import { finishNow } from "./slices.mjs";

test("every swatch joins one survey row and building ID in the Walk snapshot", () => {
  const { B } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const byRow = new Map(B.map(b => [b[4], b]));
  assert.ok(Object.keys(samples).length > 7000);
  for (const [key, hex] of Object.entries(samples)) {
    const [row, id] = key.split("/");
    const b = byRow.get(+row);
    assert.equal(b[0], id);
    assert.match(hex, /^[0-9a-f]{6}$/);
    assert.ok(b[1] > 0 && aerialRoof(b));
    assert.equal(aerialRoof(["stale", ...b.slice(1)]), undefined);
  }
  assert.equal(aerialRoof(byRow.get(17208)), undefined, "no observed height");
  for (const row of [5753, 5903]) {
    assert.equal(aerialRoof(byRow.get(row)), undefined, "retain the illustrated roof on Elm and Antrim");
  }
  const clay = aerialRoof(byRow.get(14563));
  assert.ok(clay.r > clay.g && clay.g > clay.b);
});

function shape(height) {
  const b = ["350-1", height, "BLDG", [[[0, 0, 400, 0, 400, 300, 0, 300]]], 1, []];
  b.box = [0, 0, 40, 30];
  return b;
}

test("far roofs and hips take the swatch and keep wall colors, positions and row mask", () => {
  for (const height of [26, 70]) {
    const b = shape(height);
    const render = roofColorOf => finishNow(farCitySteps({
      buildings: [b], from: [0, 0], heightOf: b => b[1], colorOf: () => 0xb28368,
      roofColorOf, terrain: { elevationAt: () => 0 }, group: new Group(),
    })).tiles[0].meshes[0].geometry.attributes;
    const base = render(), next = render(aerialRoof);
    for (const key of ["position", "normal", "uv", "row"]) assert.deepEqual(next[key].array, base[key].array);
    let painted = 0;
    for (let i = 0; i < next.color.count; ++i) {
      if (next.normal.getY(i) > 0) {
        assert.ok(Math.abs(next.color.getX(i) - aerialRoof(b).r) < .003);
        ++painted;
      } else assert.equal(next.color.getX(i), base.color.getX(i));
    }
    assert.ok(painted);
  }
});

test("the same swatch reaches upward survey faces on a skyline tile", () => {
  const b = shape(70), model = fallback(b, 70);
  const render = roofColorOf => finishNow(skylineSteps({
    group: new Group(), all: [b], near: [], x: 0, y: 0, modelFor: () => model, displayHeight: () => 70, roofColorOf,
  })).geometry.attributes;
  const base = render(), next = render(aerialRoof);
  assert.deepEqual(next.position.array, base.position.array);
  let painted = 0;
  for (let i = 0; i < next.color.count; ++i) {
    if (next.normal.getY(i) > .99) {
      assert.ok(Math.abs(next.color.getX(i) - aerialRoof(b).r) < .00001);
      ++painted;
    } else assert.equal(next.color.getX(i), base.color.getX(i));
  }
  assert.ok(painted);
});
